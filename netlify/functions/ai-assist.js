// netlify/functions/ai-assist.js
// Provider-agnostic AI assistant proxy for TODAY.
// Supports Gemini 3.5 Flash-Lite (default, free) and Claude.

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': process.env.ALLOWED_ORIGIN || 'https://today-here.netlify.app',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// Fixed Explore error categories only; never expose provider payloads as UI copy.
function explorationFailureCode(status, error) {
  const message = typeof error?.message === 'string' ? error.message : '';
  if (/credit balance (?:is )?too low|insufficient credits?|credit balance.*exhausted/i.test(message)) return 'ai-credits';
  if (status === 402 || error?.type === 'billing_error') return 'ai-billing';
  if (/spend(?:ing)? limit|monthly.*(?:cap|limit)|daily quota|quota.*per.?day/i.test(message)) return 'ai-quota';
  if (status === 401 || status === 403) return 'ai-credentials';
  if (status === 429) return 'ai-limit';
  return 'reply-unavailable';
}

exports.handler = async function(event) {
  // Handle CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS_HEADERS, body: '' };
  }
  
  if (event.httpMethod !== 'POST') {
    return { 
      statusCode: 405, 
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Method Not Allowed' })
    };
  }

  let body;
  try { 
    body = JSON.parse(event.body); 
  } catch(e) { 
    return { 
      statusCode: 400, 
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Invalid JSON in request body' })
    };
  }

  const { provider = 'gemini', messages, systemPrompt, apiKey: rawClientKey, surface } = body;
  // Explore returns a reply, cumulative note, evidence and optional six-part step
  // together. Short helper replies keep their existing allowance.
  const outputTokens = surface === 'exploration' ? 2048 : 512;
  if (!messages || !Array.isArray(messages)) {
    return { 
      statusCode: 400, 
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Missing messages array' })
    };
  }

  // Strip any non-ASCII characters that would cause ByteString errors
  const clientKey = rawClientKey
    ? rawClientKey.replace(/[^\x20-\x7E]/g, '').trim()
    : '';

  try {
    let responseText;

    // ── Gemini Flash-Lite ─────────────────────────────────────────────────────
    if (provider === 'gemini') {
      const apiKey = process.env.GEMINI_API_KEY || clientKey;
      if (!apiKey) {
        return { 
          statusCode: 400, 
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: 'No API key — enter your Gemini key in Connections' })
        };
      }

      const geminiMessages = messages.map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

      const geminiBody = {
        contents: geminiMessages,
        generationConfig: {
          maxOutputTokens: outputTokens + 512, // any thinking counts toward this
          thinkingConfig: { thinkingLevel: 'MINIMAL' }, // the least this model offers — keeps clear of the Netlify timeout
        },
      };
      if (systemPrompt) {
        geminiBody.systemInstruction = { parts: [{ text: systemPrompt }] };
      }

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(geminiBody),
        }
      );

      const rawText = await res.text();
      
      if (!res.ok) {
        // Try to parse as JSON error
        let errorMsg = `Gemini API error (${res.status})`, providerError = null;
        try {
          const errData = JSON.parse(rawText);
          providerError = errData?.error;
          errorMsg = errData?.error?.message || errorMsg;
        } catch(e) {
          // If response is HTML, give a clear message
          if (rawText.includes('<!DOCTYPE') || rawText.includes('<html')) {
            errorMsg = 'Invalid API key or model not available';
          }
        }
        return { 
          statusCode: res.status, 
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: errorMsg, ...(surface === 'exploration' ? {code: explorationFailureCode(res.status, providerError)} : {}) })
        };
      }

      // Parse successful response
      let data;
      try {
        data = JSON.parse(rawText);
      } catch(e) {
        return { 
          statusCode: 500, 
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: 'Invalid JSON from Gemini API' })
        };
      }
      
      if (surface === 'exploration' && data?.candidates?.[0]?.finishReason === 'MAX_TOKENS') {
        return {
          statusCode: 502,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: 'Exploration response incomplete', code: 'exploration-incomplete' }),
        };
      }
      responseText = (data?.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('');
      if (!responseText) {
        // Check for blocked content
        const blockReason = data?.candidates?.[0]?.finishReason;
        if (blockReason === 'SAFETY') {
          responseText = '{"message":"Content filtered by safety settings","actions":[{"label":"Dismiss","type":"dismiss","payload":{}}]}';
        } else {
          return { 
            statusCode: 500, 
            headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
            body: JSON.stringify({ error: 'Empty response from Gemini' })
          };
        }
      }
    }

    // ── Claude ─────────────────────────────────────────────────────────
    else if (provider === 'claude') {
      const dailyNudge = surface === 'daily-nudge';
      const exploring = surface === 'exploration';
      const dreaming = surface === 'dream-reading' || surface === 'dream-extraction';
      const apiKey = process.env.ANTHROPIC_API_KEY || clientKey;
      if (!apiKey) {
        return { 
          statusCode: 400, 
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: 'No API key — enter your Claude key in Connections' })
        };
      }

      // The writers that always think need an effort level and room for the thinking.
      const thinks = model => dailyNudge || model === 'claude-sonnet-5-6';
      const ask = model => fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          // The morning line is one short request a day and lives on its wording, so it
          // gets the stronger writer (thinking cannot be off there; low effort keeps it
          // quick). Surface fixes model, effort and allowance; callers cannot override.
          // Explore has its own writer too, picked by the owner from blind samples.
          model,
          ...(thinks(model) || dreaming ? { output_config: { effort: 'low' } } : {}),
          max_tokens: dailyNudge ? 2048 : thinks(model) ? 4096 : outputTokens,
          thinking: { type: dreaming ? 'between_tools' : thinks(model) ? 'adaptive' : 'disabled' },
          system: systemPrompt || '',
          messages: messages.map(m => ({ role: m.role, content: m.content })),
        }),
      });
      let res = await ask(dailyNudge ? 'claude-opus-5-6' : exploring ? 'claude-sonnet-5-6' : dreaming ? 'claude-sonnet-5-5' : 'claude-sonnet-5');
      // An account without access to the newer writer still gets its answer. Limits,
      // outages and bad keys keep their own status: another model would not help there.
      if ((dailyNudge || exploring) && [400, 403, 404].includes(res.status)) res = await ask('claude-sonnet-5');

      const rawText = await res.text();

      if (!res.ok) {
        let errorMsg = `Claude API error (${res.status})`, providerError = null;
        try {
          const errData = JSON.parse(rawText);
          providerError = errData?.error;
          errorMsg = errData?.error?.message || errorMsg;
        } catch(e) {
          if (rawText.includes('<!DOCTYPE') || rawText.includes('<html')) {
            errorMsg = 'Invalid API key or service unavailable';
          }
        }
        return { 
          statusCode: res.status, 
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: errorMsg, ...(surface === 'exploration' ? {code: explorationFailureCode(res.status, providerError)} : {}) })
        };
      }

      let data;
      try {
        data = JSON.parse(rawText);
      } catch(e) {
        return { 
          statusCode: 500, 
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: 'Invalid JSON from Claude API' })
        };
      }
      
      // Never cache an incomplete daily line if thinking used up the token ceiling.
      if (dailyNudge && data.stop_reason === 'max_tokens') {
        return {
          statusCode: 502,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: 'Daily nudge response incomplete' }),
        };
      }
      if (surface === 'exploration' && data.stop_reason === 'max_tokens') {
        return {
          statusCode: 502,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: 'Exploration response incomplete', code: 'exploration-incomplete' }),
        };
      }
      responseText = (data?.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
    }

    else {
      return { 
        statusCode: 400, 
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: `Unknown provider: ${provider}` })
      };
    }

    // Parse structured JSON response from AI
    let parsed;
    try {
      const clean = responseText.replace(/^```(?:json)?\n?/m, '').replace(/\n?```$/m, '').trim();
      parsed = JSON.parse(clean);
    } catch(e) {
      // If AI didn't return valid JSON, wrap the text
      // content is the full reply; every plain-text surface reads content first.
      // message keeps its old 200-char shape for the suggestion chip.
      parsed = { content: responseText, message: responseText.slice(0, 200), actions: [{ label: 'Dismiss', type: 'dismiss', payload: {} }] };
    }

    return {
      statusCode: 200,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed),
    };

  } catch(e) {
    return { 
      statusCode: 500, 
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Server error: ' + (e.message || 'unknown') })
    };
  }
};
