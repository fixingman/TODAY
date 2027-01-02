// TODAY — ai-assist handler contract, offline (provider fetch stubbed).
// Plain-text replies must reach clients whole: every prose surface reads
// data.content || data.message, and message is capped at 200 characters.

import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const { handler } = require(join(ROOT, 'netlify/functions/ai-assist.js'));

const LONG = 'The water under your feet may reflect something familiar that feels less certain right now. '
  + 'The friend who does not know you might point to a past self that feels far away. '
  + 'The quiet sadness could be worth noticing, gently, over the next few days.';
assert.ok(LONG.length > 200, 'fixture must exceed the old cap');

const realFetch = globalThis.fetch;
let lastRequest = null;
const stub = (reply) => {
  globalThis.fetch = async (url, options) => {
    lastRequest = { url: String(url), body: JSON.parse(options.body) };
    return { ok: true, status: 200, text: async () => JSON.stringify(reply) };
  };
};
const run = async (provider, surface, extra = {}) => {
  const res = await handler({ httpMethod: 'POST', body: JSON.stringify({
    provider, apiKey: 'test-key', systemPrompt: 'Be brief.', surface,
    messages: [{ role: 'user', content: 'hi' }], ...extra,
  }) });
  return { status: res.statusCode, body: JSON.parse(res.body) };
};
const ok = message => console.log('  ✓ ' + message);

try {
  stub({ content: [{ type: 'text', text: LONG }] });
  let r = await run('claude');
  assert.equal(r.status, 200);
  assert.equal(r.body.content, LONG, 'Claude plain text must arrive whole in content');
  assert.equal(r.body.message.length, 200, 'message keeps its 200-char shape for the suggestion chip');
  assert.deepEqual(lastRequest.body.thinking, { type: 'disabled' }, 'unmarked callers retain their current thinking policy');
  assert.equal(lastRequest.body.max_tokens, 512);
  ok('Claude plain-text reply arrives whole; unmarked callers stay unchanged');

  for (const surface of ['dream-reading', 'dream-extraction']) {
    const dream = await run('claude', surface, {model:'override', max_tokens:999999});
    assert.equal(dream.status, 200);
    assert.equal(lastRequest.body.model, 'claude-sonnet-5-5');
    assert.deepEqual(lastRequest.body.thinking, {type:'between_tools'});
    assert.deepEqual(lastRequest.body.output_config, {effort:'low'});
    assert.equal(lastRequest.body.max_tokens, 512);
    assert.ok(!('surface' in lastRequest.body));
  }
  ok('dream reading and extraction use Sonnet 5.5 with its supported bounded configuration');

  stub({ content: [{ type: 'thinking', thinking: 'PRIVATE_THINKING' },
    { type: 'redacted_thinking', data: 'PRIVATE_REDACTED' },
    { type: 'text', text: 'An appointment needs a morning window.' }], stop_reason: 'end_turn' });
  r = await run('claude', 'daily-nudge', { max_tokens: 999999, thinking: { type: 'disabled' }, model: 'override' });
  assert.equal(r.status, 200);
  assert.deepEqual(lastRequest.body.thinking, { type: 'adaptive' });
  assert.equal(lastRequest.body.max_tokens, 2048, 'daily policy reserves room for reasoning and text, with a fixed ceiling');
  assert.equal(lastRequest.body.model, 'claude-opus-5-6', 'the morning line has its own writer; callers cannot choose it');
  assert.deepEqual(lastRequest.body.output_config, { effort: 'low' });
  assert.equal(r.body.content, 'An appointment needs a morning window.');
  assert.ok(!JSON.stringify(r.body).includes('PRIVATE_'), 'thinking must never reach the client');
  assert.ok(!('surface' in lastRequest.body), 'routing marker is not sent to Claude');
  ok('daily nudges use adaptive thinking; only the final text reaches the client');

  // The stronger writer refused: the same request goes once to Sonnet, for the morning line only.
  for (const [surface, status, expected] of [['daily-nudge', 404, 'claude-opus-5-6,claude-sonnet-5'], ['daily-nudge', 400, 'claude-opus-5-6,claude-sonnet-5'],
    ['daily-nudge', 429, 'claude-opus-5-6'], ['daily-nudge', 401, 'claude-opus-5-6'], ['focus', 404, 'claude-sonnet-5'],
    ['exploration', 404, 'claude-sonnet-5-6,claude-sonnet-5'], ['exploration', 429, 'claude-sonnet-5-6'],
    ['dream-reading', 404, 'claude-sonnet-5-5'], ['dream-extraction', 429, 'claude-sonnet-5-5']]) {
    const models = [], realFetch = globalThis.fetch;
    globalThis.fetch = async (_url, options) => {
      const sent = JSON.parse(options.body), { model } = sent; models.push(model);
      if (surface === 'exploration') assert.deepEqual([sent.thinking.type, sent.max_tokens, sent.output_config?.effort],
        model === 'claude-sonnet-5' ? ['disabled', 2048, undefined] : ['adaptive', 4096, 'low'], 'each Explore writer gets settings it accepts');
      const refused = models.length === 1;
      return { ok: !refused, status: refused ? status : 200, text: async () => JSON.stringify(refused ? { error: { message: 'refused' } }
        : { content: [{ type: 'text', text: 'A line all the same.' }], stop_reason: 'end_turn' }) };
    };
    try { r = await run('claude', surface); } finally { globalThis.fetch = realFetch; }
    assert.equal(models.join(), expected);
    assert.equal(r.status, models.length === 2 ? 200 : status);
  }
  ok('a refused morning or Explore writer falls back to Sonnet 5 once; limits, bad keys and other surfaces do not');

  for (const surface of ['focus', 'sunday', 'DAILY-NUDGE', 'EXPLORATION', null, { type: 'daily-nudge' }, { type: 'exploration' }]) {
    await run('claude', surface);
    assert.deepEqual(lastRequest.body.thinking, { type: 'disabled' });
    assert.equal(lastRequest.body.max_tokens, 512);
    assert.equal(lastRequest.body.model, 'claude-sonnet-5');
    assert.ok(!('output_config' in lastRequest.body));
  }
  ok('ordinary and invalid surface markers retain their existing thinking and budget');

  for (const content of [[{ type: 'thinking', thinking: 'PRIVATE_THINKING' }],
    [{ type: 'text', text: 'An unfinished sentence' }]]) {
    stub({ content, stop_reason: 'max_tokens' });
    r = await run('claude', 'daily-nudge');
    assert.equal(r.status, 502, 'a capped daily reply must use the existing bounded failure recovery, not cache partial prose');
    assert.deepEqual(r.body, { error: 'Daily nudge response incomplete' });
  }
  ok('thinking-only and partial replies at the token ceiling are not accepted');

  stub({ content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: 'First part. ' }, { type: 'text', text: 'Second part.' }] });
  r = await run('claude');
  assert.equal(r.body.content, 'First part. Second part.', 'text is read from every text block, not content[0]');
  ok('text is joined from all text blocks, skipping non-text blocks');

  stub({ content: [{ type: 'text', text: '{"suggest":true,"type":"break_down","message":"Two steps"}' }] });
  r = await run('claude');
  assert.equal(r.body.suggest, true);
  assert.equal(r.body.message, 'Two steps', 'structured JSON replies are still passed through as-is');
  ok('structured JSON replies are unchanged');

  stub({ candidates: [{ content: { parts: [{ text: LONG }] } }] });
  r = await run('gemini');
  assert.equal(r.body.content, LONG, 'Gemini plain text must arrive whole too');
  r = await run('gemini', 'daily-nudge');
  assert.equal(r.body.content, LONG);
  assert.equal(lastRequest.body.generationConfig.maxOutputTokens, 1024);
  assert.deepEqual(lastRequest.body.generationConfig.thinkingConfig, { thinkingLevel: 'MINIMAL' });
  assert.ok(!('temperature' in lastRequest.body.generationConfig) && lastRequest.url.includes('/gemini-3.5-flash-lite:'), 'the current model takes no sampling settings');
  stub({ candidates: [{ content: { parts: [{ text: 'PRIVATE_THOUGHT', thought: true }, { text: LONG.slice(0, 40) }, { text: LONG.slice(40) }] } }] });
  r = await run('gemini');
  assert.equal(r.body.content, LONG, 'thoughts are left out and every text part is kept');
  ok('Gemini plain-text reply arrives whole');

  // A structured Explore result must be complete before the client may save it.
  // Even parseable JSON is incomplete when the provider reports its token cap.
  const exploration = JSON.stringify({reply:'Fictional reply',summary:'Still uncertain.',next_question:'',evidence_ids:[],experiment:null});
  for (const provider of ['claude','gemini']) {
    for (const capped of [false,true]) {
      stub(provider === 'claude'
        ? {content:[{type:'text',text:exploration}],stop_reason:capped?'max_tokens':'end_turn'}
        : {candidates:[{content:{parts:[{text:exploration}]},finishReason:capped?'MAX_TOKENS':'STOP'}]});
      r = await run(provider,'exploration',{max_tokens:999999,maxOutputTokens:999999,thinking:{type:'adaptive'},model:'override'});
      assert.equal(r.status,capped?502:200,provider+' Explore completion fence');
      if(capped)assert.deepEqual(r.body,{error:'Exploration response incomplete',code:'exploration-incomplete'},'Do not return partial/private model text');
      else assert.equal(r.body.reply,'Fictional reply');
      assert.equal(provider==='claude'?lastRequest.body.max_tokens:lastRequest.body.generationConfig.maxOutputTokens,provider==='claude'?4096:2560,'Explore reserves bounded room for reply, cumulative summary, evidence IDs and six experiment fields');
      assert.deepEqual(provider==='claude'?lastRequest.body.thinking:lastRequest.body.generationConfig.thinkingConfig,provider==='claude'?{type:'adaptive'}:{thinkingLevel:'MINIMAL'});
      if(capped){
        const unmarked=await run(provider);
        assert.equal(unmarked.status,200,'Other callers keep their existing behavior');
      }
    }
  }
  // A complete multi-field result must reach the client intact, including the
  // final experiment bound and all selected evidence, without a second call.
  const experiment = {question:'Does a smaller setup make starting easier?',action:'Put one fictional material on the desk and try it for two minutes.',signal:'Notice whether beginning feels easier; stopping is also useful information.',effort:'Two minutes, once.',review:'Discuss what happened when returning; no scheduled reminder.',stop:'Stop if it feels burdensome or the setting is unsuitable.'};
  const complete = {reply:'Try a brief setup and notice what changes, without treating completion as success.',summary:'A quieter setting and having materials ready remain competing possibilities. The earlier experience does not establish which mattered. This small test changes setup while leaving room for uncertainty.',next_question:'What changes when only setup is easier?',evidence_ids:Array.from({length:20},(_,i)=>'fictional-evidence-'+i),experiment};
  for (const provider of ['claude','gemini']) {
    let calls=0;
    globalThis.fetch=async (url,options)=>{
      calls++;lastRequest={url:String(url),body:JSON.parse(options.body)};
      return {ok:true,status:200,text:async()=>JSON.stringify(provider==='claude'
        ? {content:[{type:'text',text:JSON.stringify(complete)}],stop_reason:'end_turn'}
        : {candidates:[{content:{parts:[{text:JSON.stringify(complete)}]},finishReason:'STOP'}]})};
    };
    r=await run(provider,'exploration');
    assert.equal(r.status,200);assert.deepEqual(r.body,complete);assert.equal(calls,1);
    assert.equal(provider==='claude'?lastRequest.body.max_tokens:lastRequest.body.generationConfig.maxOutputTokens,provider==='claude'?4096:2560);
    if(provider==='claude'){assert.equal(lastRequest.body.model,'claude-sonnet-5-6');assert.deepEqual(lastRequest.body.output_config,{effort:'low'});}
    else assert.ok(lastRequest.url.includes('/gemini-3.5-flash-lite:generateContent'));
    await run(provider,'EXPLORATION');
    assert.equal(provider==='claude'?lastRequest.body.max_tokens:lastRequest.body.generationConfig.maxOutputTokens,provider==='claude'?512:1024,'Only the exact Explore marker gets the larger allowance');
  }
  ok('Explore reserves a fixed ceiling with room for thinking, passes complete six-bound results in one call, and still rejects capped results');
  for(const provider of ['claude','gemini']){
    for(const failure of [
      {status:400,error:{type:'invalid_request_error',message:'Your credit balance is too low to access this API.'},code:'ai-credits'},
      {status:402,error:{type:'billing_error',message:'Fictional payment problem'},code:'ai-billing'},
      {status:400,error:{message:'Organization spend limit reached'},code:'ai-quota'},
      {status:429,error:{message:'Daily quota exceeded'},code:'ai-quota'},
      {status:429,error:{status:'RESOURCE_EXHAUSTED',message:'Resource has been exhausted'},code:'ai-limit'},
      {status:401,error:{message:'Fictional rejected key'},code:'ai-credentials'},
      {status:500,error:{message:'Unknown upstream error'},code:'reply-unavailable'},
      {status:400,error:{message:'Invalid maximum token count'},code:'reply-unavailable'},
    ]){
      globalThis.fetch=async()=>({ok:false,status:failure.status,text:async()=>JSON.stringify({error:failure.error})});
      const explore=await run(provider,'exploration');assert.equal(explore.status,failure.status);assert.equal(explore.body.code,failure.code);
      const ordinary=await run(provider,'focus');assert.deepEqual(ordinary.body,{error:failure.error.message},'Other surfaces retain their error contract');
    }
  }
  ok('Explore categorizes explicit credit/billing/quota failures without guessing a balance from 429 or token wording; other surfaces are unchanged');
} finally {
  globalThis.fetch = realFetch;
}
console.log('✓ AI-ASSIST UNIT TEST PASSED');
