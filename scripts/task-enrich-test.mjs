import nodeAssert from 'node:assert/strict';
import { chromePath, launchBrowser } from './test-browser.mjs';
import { waitForFonts, waitForAppReady } from './browser-fixture.mjs';
import { runProbe, validResult, parseArgs, LOOKUP } from './task-enrich-live-test.mjs';
// Client and Netlify task-enrichment regression tests. No live provider calls.
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
await mkdir(join(ROOT, '.context/phase4-15e'), { recursive:true });
const CHROME = await chromePath();
const MIME = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json',
  '.png':'image/png', '.woff2':'font/woff2', '.css':'text/css' };
const require = createRequire(import.meta.url);
const { handler } = require('../netlify/functions/task-enrich.js');

let passed = 0;
const ok = message => { console.log('  ✓ ' + message); passed++; };
const assert = (condition, message, detail) => {
  if (condition) return ok(message);
  console.error('✗ FAIL — ' + message);
  if (detail !== undefined) console.error(JSON.stringify(detail, null, 2));
  throw new Error(message);
};
const event = (body, method = 'POST') => ({ httpMethod: method, body: typeof body === 'string' ? body : JSON.stringify(body) });

// Exercise the deployed probe offline: ordinary CI must never make a paid call.
{
  const version='3.15.1',html=`const CHANGELOG = { "${version}": "Fictional" };`;
  const card={icon:'↗',headline:'Fictional museum',body:'Visitor information',cta:{label:'Visit',href:'https://example.com/visit'}};
  nodeAssert.equal(validResult({card:null}),'no-result');
  nodeAssert.equal(validResult({card}),'card');
  for(const data of [{},{error:'failed',card:null},{card:{}},{card:{...card,cta:{label:'Go',href:'https://secret@example.com'}}}])nodeAssert.equal(validResult(data),null);
  nodeAssert.throws(()=>parseArgs(['--target','https://untrusted.invalid']),/invalid-target/);
  nodeAssert.throws(()=>parseArgs(['--key=PRIVATE_KEY']),/invalid-options/);
  nodeAssert.throws(()=>parseArgs(['--live','--live']),/invalid-options/);
  let forbiddenCalls=0;
  await nodeAssert.rejects(()=>runProbe({target:'dev',live:false},{expectedVersion:version,fetcher:()=>{forbiddenCalls++;}}),/live-opt-in/);
  await nodeAssert.rejects(()=>runProbe({target:'constructor',live:true},{expectedVersion:version,fetcher:()=>{forbiddenCalls++;}}),/invalid-target/);
  nodeAssert.equal(forbiddenCalls,0);
  for(const fixture of [
    {name:'card',status:200,data:{card},expected:'pass'},
    {name:'no-result',status:200,data:{card:null},expected:'pass'},
    {name:'missing-card',status:200,data:{},expected:'fail'},
    {name:'error-at-200',status:200,data:{error:'PRIVATE_ERROR',card:null},expected:'fail'},
    {name:'502',status:502,data:{error:'PRIVATE_ERROR',reason:'output-limit'},expected:'fail'},
    {name:'private-reason',status:502,data:{reason:'PRIVATE_REASON',upstreamStatus:'PRIVATE_STATUS'},expected:'fail'},
    {name:'provider-http',status:502,data:{reason:'provider-http',upstreamStatus:401},expected:'fail'},
    {name:'missing-credential',status:400,data:{error:'No API key — add your Claude key in Connections'},expected:'blocked'},
    {name:'html-gateway',status:502,raw:'PRIVATE_HTML',expected:'fail'},
    {name:'oversized',status:502,raw:'PRIVATE_LARGE'.repeat(6000),expected:'fail'},
    {name:'network',network:true,expected:'fail'},
    {name:'timeout',timeout:true,expected:'fail'},
    {name:'held-body-timeout',held:true,expected:'fail'},
    {name:'wrong-version',wrongVersion:true,expected:'blocked'},
  ]){
    const calls=[];
    const fetcher=async(url,options)=>{
      calls.push({url,method:options.method||'GET'});
      nodeAssert.equal(options.redirect,'error');
      if(!options.method)return new Response(fixture.wrongVersion?html.replace(version,'0.0.0'):html);
      const sent=JSON.parse(options.body);
      nodeAssert.deepEqual(Object.keys(sent).sort(),['apiKey','taskText']);
      nodeAssert.equal(sent.taskText,LOOKUP);nodeAssert.equal(sent.apiKey,'PRIVATE_TEST_KEY');
      if(fixture.network)throw Error('PRIVATE_NETWORK_ERROR');
      if(fixture.timeout)return new Promise(()=>{});
      if(fixture.held)return new Response(new ReadableStream({start(){}}));
      return new Response(fixture.raw??JSON.stringify(fixture.data),{status:fixture.status});
    };
    const report=await runProbe({target:'dev',live:true},{fetcher,key:'PRIVATE_TEST_KEY',expectedVersion:version,timeoutMs:20});
    nodeAssert.equal(report.status,fixture.expected,fixture.name);
    nodeAssert.equal(report.lookupRequests,fixture.wrongVersion?0:1,fixture.name);
    nodeAssert.equal(calls.filter(call=>call.method==='POST').length,fixture.wrongVersion?0:1,fixture.name);
    nodeAssert.ok(!JSON.stringify(report).includes('PRIVATE_'),fixture.name);
    if(fixture.timeout||fixture.held)nodeAssert.equal(report.result,'request-timeout');
    if(fixture.name==='oversized')nodeAssert.equal(report.result,'response-too-large');
  }
  // No environment key means no credential field; deployment configuration owns auth.
  let credentialFreePosts=0;
  const noKey=await runProbe({target:'dev',live:true},{expectedVersion:version,fetcher:async(url,options)=>{
    if(!options.method)return new Response(html);
    credentialFreePosts++;
    nodeAssert.deepEqual(JSON.parse(options.body),{taskText:LOOKUP});
    return new Response(JSON.stringify({error:'No API key — add your Claude key in Connections'}),{status:400});
  }});
  nodeAssert.equal(noKey.status,'blocked');nodeAssert.equal(noKey.result,'credential-required');
  nodeAssert.equal(noKey.credentialSource,'deployment-only');nodeAssert.equal(credentialFreePosts,1);
  const preflightFailure=await runProbe({target:'dev',live:true},{expectedVersion:version,fetcher:async()=>{throw Error('PRIVATE_PREFLIGHT');}});
  nodeAssert.equal(preflightFailure.status,'blocked');nodeAssert.equal(preflightFailure.lookupRequests,0);
  nodeAssert.ok(!JSON.stringify(preflightFailure).includes('PRIVATE_'));
  ok('live probe: explicit opt-in/pinned targets, valid card or no-result, 502/auth/body/network/timeouts fail safely with one lookup and no private output');
}

const oldEnvKey = process.env.ANTHROPIC_API_KEY;
const oldFetch = global.fetch;
delete process.env.ANTHROPIC_API_KEY;
try {
  const method = await handler(event({}, 'GET'));
  const invalid = await handler(event('{'));
  const noKey = await handler(event({ taskText: 'Find paint' }));
  assert(method.statusCode === 405 && invalid.statusCode === 400 && noKey.statusCode === 400,
    'function rejects wrong methods, malformed JSON, and missing keys');

  let providerRequest;
  global.fetch = async (_url, options) => {
    providerRequest = options;
    return { ok: true, json: async () => ({
      stop_reason: 'end_turn',
      content: [{ type: 'text', text: JSON.stringify({
        icon: '↗', headline: 'A'.repeat(60), body: 'B'.repeat(100),
        cta: { label: 'Reveal details', href: 'https://example.com/item' },
      }) }],
    }) };
  };
  const success = await handler(event({ taskText: 'Find paint price', apiKey: ' client-key\n' }));
  const card = JSON.parse(success.body).card;
  const sent = JSON.parse(providerRequest.body);
  assert(success.statusCode === 200 && providerRequest.headers['x-api-key'] === 'client-key'
      && sent.model === 'claude-haiku-5-5' && sent.max_tokens >= 2048 && !('temperature' in sent) && sent.tools[0].type === 'web_search_20250305',
    'function forwards the sanitized client key; Haiku 5.5 gets room to think before a short card');
  assert(card.headline.length === 40 && card.body.length === 80 && card.cta.label.length === 10
      && card.cta.href === 'https://example.com/item',
    'provider cards are length-bounded and retain HTTPS actions', card);

  global.fetch = async () => ({ ok: true, json: async () => ({
    stop_reason: 'end_turn',
    content: [{ type: 'text', text: '{"headline":"Unsafe","cta":{"href":"http://example.com"}}' }],
  }) });
  const unsafe = JSON.parse((await handler(event({ taskText: 'Find a thing', apiKey: 'key' }))).body).card;
  assert(unsafe.headline === 'Unsafe' && unsafe.cta === null, 'function rejects non-HTTPS actions without discarding useful text', unsafe);

  // Location: only a country from the device's time zone reaches the search and the prompt.
  const located = [];
  const answerWith = content => async (_url, options) => { located.push(JSON.parse(options.body)); return { ok: true, json: async () => ({ stop_reason: 'end_turn', content }) }; };
  global.fetch = answerWith([{ type: 'text', text: '{"card":null}' }]);
  await handler(event({ taskText: 'Find paint price', apiKey: 'key', timeZone: 'Europe/Stockholm' }));
  await handler(event({ taskText: 'Find paint price', apiKey: 'key', timeZone: 'Asia/Kolkata' }));
  for (const timeZone of [undefined, 'UTC', 'Nowhere/PRIVATE_TOWN', 'Europe/Stockholm\nPRIVATE', 7]) await handler(event({ taskText: 'Find paint price', apiKey: 'key', timeZone }));
  assert(JSON.stringify(located[0].tools[0].user_location) === '{"type":"approximate","country":"SE","timezone":"Europe/Stockholm"}'
      && located[0].system.includes('Sweden') && located[1].tools[0].user_location.country === 'IN' && located[1].system.includes('India'),
    'the device time zone becomes a country for the search and the writer', located[0].tools);
  assert(located.slice(2).length === 5 && located.slice(2).every(body => body.system === sent.system && !body.tools[0].user_location && !JSON.stringify(body).includes('PRIVATE')),
    'a missing, country-less or invalid time zone leaves the request without a location');
  const uncovered = [];
  global.fetch = async (_url, options) => {
    const body = JSON.parse(options.body); uncovered.push(body);
    return body.tools[0].user_location ? { ok: false, status: 400 } : { ok: true, json: async () => ({ stop_reason: 'end_turn', content: [{ type: 'text', text: '{"card":null}' }] }) };
  };
  const fallback = await handler(event({ taskText: 'Find paint price', apiKey: 'key', timeZone: 'Europe/Stockholm' }));
  assert(fallback.statusCode === 200 && uncovered.length === 2 && uncovered[1].system.includes('Sweden'),
    'a country the search does not cover is looked up once more without the hint', fallback);
  global.fetch = answerWith([{ type: 'thinking', thinking: '', signature: 'x' }, { type: 'text', text: 'Let me look.' }, { type: 'server_tool_use', id: 'a', name: 'web_search', input: {} },
    { type: 'web_search_tool_result', tool_use_id: 'a', content: [] },
    { type: 'text', text: 'Here it is: {"headline":"Fictional lamp","body":"' }, { type: 'text', text: '499 kr' }, { type: 'text', text: '","cta":{"label":"Open","href":"https://example.com/lamp"}}' }]);
  const split = JSON.parse((await handler(event({ taskText: 'Buy table lamp', apiKey: 'key' }))).body).card;
  assert(split?.headline === 'Fictional lamp' && split.body === '499 kr', 'a card after a remark, a search and cited text split into blocks is still read', split);

  global.fetch = async () => ({ ok: false, status: 500, text: async () => 'provider down' });
  const degraded = await handler(event({ taskText: 'Find a thing', apiKey: 'key' }));
  assert(degraded.statusCode === 502 && JSON.parse(degraded.body).card === undefined,
    'provider failure is reported as an error, not a "nothing found" card the client would cache', degraded);

  global.fetch = async () => ({ ok: false, status: 400, text: async () => 'tool type not supported for this model' });
  const rejected = await handler(event({ taskText: 'Find a thing', apiKey: 'key' }));
  assert(rejected.statusCode === 502, 'a rejected request (e.g. unsupported tool version) is not reported as no result', rejected);
  for (const [label, response] of [
    ['network failure', () => { throw new Error('network'); }],
    ['missing answer', async () => ({ok:true, json:async () => ({stop_reason:'end_turn',content:[]})})],
    ['malformed answer', async () => ({ok:true, json:async () => ({stop_reason:'end_turn',content:[{type:'text',text:'broken'}]})})],
  ]) {
    global.fetch = response;
    const failed = await handler(event({taskText:'Find paint',apiKey:'key'}));
    assert(failed.statusCode === 502, label + ' is retryable rather than permanently cached as no result', failed);
  }
  global.fetch = async () => ({ok:true,json:async () => ({stop_reason:'end_turn',content:[{type:'text',text:'{"card":null}'}]})});
  const empty = await handler(event({taskText:'Find paint',apiKey:'key'}));
  assert(empty.statusCode === 200 && JSON.parse(empty.body).card === null, 'explicit no-result remains cacheable');

  for (const [reason,response] of [
    ['request-failed',async()=>{throw new Error('PRIVATE_PROVIDER_FAILURE');}],
    ['provider-response',async()=>({ok:true,json:async()=>{throw new Error('PRIVATE_RESPONSE');}})],
    ['provider-response',async()=>({ok:true,json:async()=>null})],
    ['missing-answer',async()=>({ok:true,json:async()=>({stop_reason:'end_turn',content:[]})})],
    ['invalid-card-json',async()=>({ok:true,json:async()=>({stop_reason:'end_turn',content:[{type:'text',text:'PRIVATE_MALFORMED_CARD'}]})})],
    ['invalid-card',async()=>({ok:true,json:async()=>({stop_reason:'end_turn',content:[{type:'text',text:'{}'}]})})],
    ['output-limit',async()=>({ok:true,json:async()=>({stop_reason:'max_tokens',content:[]})})],
    ['invalid-tool-response',async()=>({ok:true,json:async()=>({stop_reason:'tool_use',content:[]})})],
    ['unsupported-stop',async()=>({ok:true,json:async()=>({stop_reason:'unexpected',content:[]})})],
    ['tool-limit',async()=>({ok:true,json:async()=>({stop_reason:'pause_turn',content:[]})})],
  ]) {
    let calls=0;global.fetch=async(...args)=>{calls++;return response(...args);};
    const result=await handler(event({taskText:'Fictional lookup',apiKey:'fictional-key'}));
    const detail=JSON.parse(result.body);
    assert(result.statusCode===502&&detail.reason===reason&&!Object.hasOwn(detail,'card')
      &&!result.body.includes('PRIVATE_')&&calls===(reason==='tool-limit'?3:1),
      'safe reason distinguishes '+reason+' without retry or private response data',detail);
  }
  global.fetch=async()=>({ok:false,status:401,text:async()=>{throw new Error('Error bodies must not be read');}});
  const auth=JSON.parse((await handler(event({taskText:'Fictional lookup',apiKey:'fictional-key'}))).body);
  assert(auth.reason==='provider-http'&&auth.upstreamStatus===401,'upstream HTTP status remains categorical',auth);

  const realNow=Date.now;let clockCalls=0,deadlineCalls=0;
  try {
    Date.now=()=>clockCalls++===0?0:25000;
    global.fetch=async()=>{deadlineCalls++;throw new Error('Deadline must stop before calling provider');};
    const deadline=JSON.parse((await handler(event({taskText:'Fictional lookup',apiKey:'fictional-key'}))).body);
    assert(deadline.reason==='deadline'&&deadlineCalls===0,'existing deadline has its own safe reason without another request',deadline);
  }finally{Date.now=realNow;}

  const providerBodies = [];
  const answer = {headline:'Paint shop',body:'Open until 18:00',cta:{label:'Visit',href:'https://example.com/paint'}};
  global.fetch = async (_url,options) => {
    providerBodies.push(JSON.parse(options.body));
    return {ok:true,json:async()=>({stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify(answer)}]})};
  };
  await handler(event({taskText:'Find paint price',apiKey:'key',wordingConcerns:['hard_to_follow','too_formal','PRIVATE_INSTRUCTION'],history:'PRIVATE_CARD_HISTORY'}));
  const guided = providerBodies.at(-1);
  assert(guided.system.includes('easy-to-follow') && guided.system.includes('everyday words')
    && guided.system.includes('Preserve source-supported') && !JSON.stringify(guided).includes('PRIVATE_')
    && JSON.stringify(guided.messages) === JSON.stringify(sent.messages)
    && JSON.stringify(guided.tools) === JSON.stringify(sent.tools) && guided.model === sent.model && guided.max_tokens === sent.max_tokens,
    'only supported wording concerns enter the existing writer; facts, tools, model and request budget remain unchanged');
  await handler(event({taskText:'Find paint price',apiKey:'key',wordingConcerns:['hard_to_follow\nPRIVATE_INSTRUCTION'],avoidSource:'javascript:PRIVATE_INSTRUCTION'}));
  assert(providerBodies.at(-1).system === sent.system && JSON.stringify(providerBodies.at(-1).messages) === JSON.stringify(sent.messages),
    'unknown concerns and unsafe source exclusions leave the baseline prompt unchanged');
  const beforeAlternative = providerBodies.length;
  const sameSource = await handler(event({taskText:'Find paint',apiKey:'key',avoidSource:'https://user:password@example.com/paint?secret=token#fragment'}));
  const otherRequest = providerBodies.at(-1);
  assert(JSON.parse(sameSource.body).card === null && providerBodies.length === beforeAlternative + 1
    && otherRequest.messages[0].content.includes('https://example.com/paint')
    && !JSON.stringify(otherRequest).includes('password') && !JSON.stringify(otherRequest).includes('secret=')
    && otherRequest.system.includes('Abstain'),
    'explicit alternative excludes the previous canonical source, strips URL secrets and abstains without another model call');
  const otherSource = await handler(event({taskText:'Find paint',apiKey:'key',avoidSource:'https://example.com/old'}));
  assert(JSON.parse(otherSource.body).card.cta.href === answer.cta.href,
    'a different supported source remains eligible under the existing response contract');
  let turns = 0, trelloRequests = 0, synthesis;
  global.fetch = async (url,options) => {
    if (String(url).startsWith('https://api.trello.com/')) {
      trelloRequests++;
      return {ok:true,json:async()=>({cards:[{name:'OLD_PRIVATE_MATCH',shortUrl:'https://trello.com/c/oldid/other-title'},
        {name:'New fixture match',shortUrl:'https://trello.com/c/newid/current'}]})};
    }
    turns++;
    if (turns === 1) return {ok:true,json:async()=>({stop_reason:'tool_use',content:[{type:'tool_use',id:'fictional-search',name:'search_trello',input:{query:'paint shop'}}]})};
    synthesis = JSON.parse(options.body);
    return {ok:true,json:async()=>({stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify({...answer,cta:{label:'Open',href:'https://trello.com/c/newid/current'}})}]})};
  };
  const trelloAlternative = await handler(event({taskText:'Find paint',apiKey:'key',trelloToken:'fictional-token',trelloBoardId:'fictionalboard',avoidSource:'https://trello.com/c/oldid/original-title'}));
  assert(turns === 2 && trelloRequests === 1 && !JSON.stringify(synthesis).includes('OLD_PRIVATE_MATCH')
    && JSON.stringify(synthesis).includes('New fixture match') && JSON.parse(trelloAlternative.body).card.cta.href.includes('newid'),
    'Trello results exclude the rejected card identity across title changes and retain the existing bounded tool flow');
  global.fetch = async () => ({ok:true,json:async()=>({stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify({
    ...answer,cta:{label:'Call',href:'https://trello.com/c/sourcecard/current'},
  })}]})});
  const trelloAction = JSON.parse((await handler(event({taskText:'Find the booking phone',apiKey:'key'}))).body).card;
  assert(trelloAction.cta.label === 'Open' && trelloAction.cta.href === 'https://trello.com/c/sourcecard/current',
    'a Trello source opens its card instead of claiming a Call action, including the live-comparison regression');
} finally {
  global.fetch = oldFetch;
  if (oldEnvKey === undefined) delete process.env.ANTHROPIC_API_KEY;
  else process.env.ANTHROPIC_API_KEY = oldEnvKey;
}


const server = createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path === '/') path = '/index.html';
  try {
    const body = await readFile(join(ROOT, path));
    res.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));

let browser;
try {
  const desktopInput = '--blink-settings=availableHoverTypes=2,primaryHoverType=2,availablePointerTypes=4,primaryPointerType=4';
  browser = await launchBrowser({ executablePath: CHROME, headless: 'new', args: ['--no-first-run', '--disable-extensions', desktopInput] });
  const page = await browser.newPage();
  await page.evaluateOnNewDocument(() => {
    window.__nativeEnrichmentFetch = window.fetch.bind(window);
    localStorage.setItem('splash_shown_at',String(Date.now()));
  });
  await page.goto(`http://127.0.0.1:${server.address().port}`, { waitUntil: 'domcontentloaded' });
  await waitForAppReady(page, { timeout: 30000, label: 'Task enrich fixture',
    ready: () => typeof window._agentEnrichTask === 'function' && getComputedStyle(document.getElementById('addTaskBar')).opacity === '1' });

  await page.evaluate(() => {
    window.__agentSeed = (id, text) => {
      manualTasks = manualTasks.filter(t => t.id !== id);
      manualTasks.push({ id, text });
      doneIds.delete(id);
    };
  });
  const renamedCache = await page.evaluate(async () => {
    __agentSeed('agent_renamed', 'Find blue paint');
    const row = document.createElement('div');
    row.className = 'task focused'; row.dataset.taskid = 'agent_renamed'; document.body.appendChild(row);
    localStorage.setItem('agent_enrichment_agent_renamed', JSON.stringify({
      v:2, state:'success', taskText:'Find white paint', fetchedAt:Date.now(),
      card:{ headline:'Old white paint', body:'Wrong task', cta:null },
    }));
    window.fetch = async () => ({ ok:true, status:200, json:async () => ({card:null}) });
    _agentRenderFocusBlock('agent_renamed', 'Find blue paint');
    const text = document.getElementById('focusAgentBlock').textContent;
    Today.use('task-enrich').closeFocus(); row.remove();
    return text;
  });
  assert(!renamedCache.includes('Old white paint'), 'renamed task does not reuse another task-text card', renamedCache);

  const client = await page.evaluate(async () => {
    const calls = [];
    localStorage.setItem('today_ai_key_claude', 'browser-key');
    localStorage.setItem('today_ai_provider', 'claude');
    window.fetch = async (_url, options = {}) => {
      calls.push(JSON.parse(options.body || '{}'));
      return { ok: true, status: 200, json: async () => ({ card: {
        icon: '↗', headline: 'Paint shop', body: 'Open until 18:00',
        cta: { label: 'Visit', href: 'https://example.com/paint' },
      } }) };
    };
    const row = document.createElement('div');
    row.className = 'task'; row.dataset.taskid = 'agent_success';
    row.innerHTML = '<span class="task-text"><span class="task-tail"></span></span>';
    document.body.appendChild(row);
    __agentSeed('agent_success', 'Find white paint replacement');
    await _agentEnrichTask('agent_success', 'Find white paint replacement');
    const cached = JSON.parse(localStorage.getItem('agent_enrichment_agent_success'));
    const indicator = row.querySelector('.agent-indicator');
    return { calls, cached, label: indicator?.getAttribute('aria-label') };
  });
  assert(client.calls.length === 1 && client.calls[0].apiKey === 'browser-key'
      && client.cached.state === 'success' && client.label === 'Something is ready in Focus',
    'client sends its key, caches a successful card, and renders a named indicator', client);

  // BUG-116: use both real indicator owners inside the app's repaint boundary.
  // A display toggle while the arrival is playing must not restart it; after
  // completion the same toggle must not announce already-cached context again.
  const arrival = await page.evaluate(async () => {
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
    const app = document.getElementById('main-app');
    app.style.opacity = '1';
    const row = document.querySelector('[data-taskid="agent_success"]');
    document.getElementById('manualList').appendChild(row);
    localStorage.setItem('gmail_access_token', 'mock-access');
    localStorage.setItem('gmail_refresh_token', 'mock-refresh');
    await _gmailEnrichTask('agent_success', 'Find white paint replacement');
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(location.origin + '\0mock-refresh'));
    const connectionKey = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem('gmail_enrichment_agent_success', JSON.stringify({ subject:'Synthetic context', matchPolicy:'judge-v1',
      taskText:'Find white paint replacement', ownerPolicy:'owner-v2', connectionKey, fetchedAt:Date.now() }));
    _agentUpdateIndicator('agent_success', true);
    _gmailUpdateIndicator('agent_success', true);
    await frame(); await frame();
    const indicators = [...row.querySelectorAll('.agent-indicator,.gmail-indicator')];
    const animations = indicators.map(el => el.getAnimations()[0]);
    if (animations.some(a => !a)) return { started: false };
    const repaint = () => { app.style.display = 'none'; void app.offsetHeight; app.style.display = ''; };
    animations.forEach(a => { a.currentTime = a.effect.getTiming().duration * 0.4; });
    const bright = indicators.every(el => Number(getComputedStyle(el).opacity) > 0.9);
    repaint(); await frame(); await frame();
    const survived = indicators.every((el, i) => el.getAnimations()[0] === animations[i]
      && animations[i].currentTime >= animations[i].effect.getTiming().duration * 0.4);
    if (!survived) return { started: true, bright, survived, samples: [] };
    await Promise.race([
      Promise.all(animations.map(a => a.finished.catch(() => {}))),
      new Promise((_, reject) => setTimeout(() => reject(new Error('arrival did not finish')), 3000)),
    ]);
    await frame();
    window._onWake();
    const samples = [];
    for (let pass = 0; pass < 3; pass++) {
      repaint(); await new Promise(resolve => setTimeout(resolve, 120));
      samples.push(...indicators.map(el => ({ gmail: el.classList.contains('gmail-indicator'), color: getComputedStyle(el).color, running: el.getAnimations().length })));
    }
    return { started: true, bright, survived, samples };
  });
  assert(arrival.started && arrival.bright && arrival.survived
      && arrival.samples.every(s => s.color === 'rgb(196, 196, 204)' && s.running === 0),
    'both enrichment stars announce new context once, survive wake repaints, and settle in their quiet colour', arrival);

  // White while unopened, grey once its card was shown; a different answer is new again.
  const seen = await page.evaluate(() => {
    const cls = () => ['.agent-indicator', '.gmail-indicator'].map(s => document.querySelector('[data-taskid="agent_success"] ' + s).classList.contains('seen')).join();
    const draw = () => { _agentUpdateIndicator('agent_success'); _gmailUpdateIndicator('agent_success'); return cls(); };
    const mail = JSON.parse(localStorage.getItem('gmail_enrichment_agent_success'));
    localStorage.setItem('gmail_enrichment_agent_success', JSON.stringify({ ...mail, messageId: 'mail-one' }));
    const fresh = draw();
    _aiMarkSeen('w:agent_success', 'https://example.com/paint'); _aiMarkSeen('m:agent_success', 'mail-one');
    const opened = draw(), raw = localStorage.getItem('today_ai_seen');
    localStorage.setItem('gmail_enrichment_agent_success', JSON.stringify({ ...mail, messageId: 'mail-two' }));
    const newer = draw();
    localStorage.setItem('gmail_enrichment_agent_success', JSON.stringify(mail)); draw();
    const one = [...document.querySelectorAll('[data-taskid="agent_success"] :is(.agent-indicator,.gmail-indicator)')].filter(el => el.getClientRects().length).length;
    return { fresh, opened, newer, one, bare: !/mail-one|example/.test(raw) };
  });
  assert(seen.fresh === 'false,false' && seen.opened === 'true,true' && seen.newer === 'true,false' && seen.one === 1 && seen.bare,
    'a star is white until opened, white again for a different answer, one per row, and stores no id or link', seen);

  await page.hover('[data-taskid="agent_success"]');
  await new Promise(resolve => setTimeout(resolve, 200));
  const hover = await page.evaluate(() => [...document.querySelectorAll('[data-taskid="agent_success"] .agent-indicator,[data-taskid="agent_success"] .gmail-indicator')]
    .map(el => ({ opacity: getComputedStyle(el).opacity })));
  assert(hover.length === 2 && hover.every(h => Number(h.opacity) > 0),
    'settled enrichment stars remain visible on desktop hover', hover);
  await page.mouse.move(0, 0);
  const restored = await page.evaluate(() => {
    _agentRestoreAllIndicators(); _gmailRestoreAllIndicators();
    return [...document.querySelectorAll('[data-taskid="agent_success"] .agent-indicator,[data-taskid="agent_success"] .gmail-indicator')]
      .every(el => el.getAnimations().length === 0);
  });
  assert(restored, 'cache restoration does not announce existing enrichment again');
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const reduced = await page.evaluate(() => {
    _agentUpdateIndicator('agent_success', true);
    _gmailUpdateIndicator('agent_success', true);
    return [...document.querySelectorAll('[data-taskid="agent_success"] .agent-indicator,[data-taskid="agent_success"] .gmail-indicator')]
      .every(el => el.getAnimations().length === 0);
  });
  assert(reduced, 'reduced motion skips enrichment arrival flashes');
  await page.emulateMediaFeatures([]);

  const noResult = await page.evaluate(async () => {
    let calls = 0;
    window.fetch = async () => { calls++; return { ok: true, status: 200, json: async () => ({ card: null }) }; };
    __agentSeed('agent_none', 'Research paint brands');
    await _agentEnrichTask('agent_none', 'Research paint brands');
    await _agentEnrichTask('agent_none', 'Research paint brands');
    return { calls, cached: JSON.parse(localStorage.getItem('agent_enrichment_agent_none')) };
  });
  assert(noResult.calls === 1 && noResult.cached.state === 'no_result',
    'no-result responses are cached and not requested repeatedly', noResult);

  const poisoned = await page.evaluate(async () => {
    let calls = 0;
    window.fetch = async () => { calls++; return { ok: true, status: 200, json: async () => ({ card: null }) }; };
    localStorage.setItem('agent_enrichment_agent_old', JSON.stringify({ state: 'no_result', card: null, fetchedAt: Date.UTC(2026, 8, 20) }));
    __agentSeed('agent_old', 'Book a table for Friday');
    await _agentEnrichTask('agent_old', 'Book a table for Friday');
    return { calls, refreshed: JSON.parse(localStorage.getItem('agent_enrichment_agent_old')).v === 4 };
  });
  assert(poisoned.calls === 1 && poisoned.refreshed,
    'no-result entries written while every lookup failed (before v2.90.52) are retried once', poisoned);

  const transient = await page.evaluate(async () => {
    let calls = 0;const warnings=[],warn=console.warn;console.warn=(...args)=>{if(args[0]==='[task context]')warnings.push(args);warn(...args);};
    window.fetch = async () => { calls++; return { ok: false, status: 503, json: async () => ({}) }; };
    __agentSeed('agent_retry', 'Find paint hours');
    await _agentEnrichTask('agent_retry', 'Find paint hours');
    await _agentEnrichTask('agent_retry', 'Find paint hours');
    console.warn=warn;return { calls, cached: localStorage.getItem('agent_enrichment_agent_retry'),warnings };
  });
  assert(transient.calls === 2 && transient.cached === null && transient.warnings.length===2 && transient.warnings.every(row=>row[1].stage==='http'&&row[1].status===503) && !JSON.stringify(transient.warnings).includes('Find paint hours') && !JSON.stringify(transient.warnings).includes('browser-key'),
    'transient failures remain retryable and are not cached', transient);

  const safeDiagnostic=await page.evaluate(async()=>{
    const warnings=[],warn=console.warn;console.warn=(...args)=>{warnings.push(args);};
    try {
      for(const [id,detail] of Object.entries({
        known:{reason:'provider-http',upstreamStatus:401,error:'PRIVATE_SERVER_ERROR'},
        unknown:{reason:'PRIVATE_REASON',upstreamStatus:'PRIVATE_STATUS',error:'PRIVATE_SERVER_ERROR'},
      })){
        __agentSeed('diagnostic_'+id,'Find fictional hours');
        window.fetch=async()=>({ok:false,status:502,json:async()=>detail});
        await _agentEnrichTask('diagnostic_'+id,'Find fictional hours');
      }
      let release;__agentSeed('diagnostic_stale','Find fictional hours');
      window.fetch=async()=>({ok:false,status:502,json:()=>new Promise(resolve=>{release=resolve;})});
      const request=_agentEnrichTask('diagnostic_stale','Find fictional hours');
      for(let i=0;!release&&i<200;i++)await new Promise(resolve=>setTimeout(resolve,10));
      if(!release)throw new Error('Error body was not requested');
      manualTasks.find(task=>task.id==='diagnostic_stale').text='Changed fictional task';
      release({reason:'provider-http',upstreamStatus:401});await request;
      return {warnings,cached:localStorage.getItem('agent_enrichment_diagnostic_known')};
    }finally{console.warn=warn;}
  });
  assert(safeDiagnostic.warnings.length===2&&safeDiagnostic.warnings[0][1].reason==='provider-http'
    &&safeDiagnostic.warnings[0][1].upstreamStatus===401
    &&!Object.hasOwn(safeDiagnostic.warnings[1][1],'reason')&&!Object.hasOwn(safeDiagnostic.warnings[1][1],'upstreamStatus')
    &&!JSON.stringify(safeDiagnostic).includes('PRIVATE_')&&safeDiagnostic.cached===null,
    'client prints only allowed reasons/statuses, fences late error bodies and never caches failures',safeDiagnostic);

  const plainCalls = await page.evaluate(async () => {
    let calls = 0;
    window.fetch = async () => { calls++; return { ok: true, status: 200, json: async () => ({ card: null }) }; };
    __agentSeed('agent_plain', 'Buy milk');
    await _agentEnrichTask('agent_plain', 'Buy milk');
    return calls;
  });
  assert(plainCalls === 0, 'plain tasks do not trigger enrichment requests', plainCalls);

  const eligibility = await page.evaluate(async () => {
    const positives=['Check flight options','Check out train ticket prices','Track my parcel delivery','View store opening hours','Buy a headphone case','Shop for a portable speaker','Search for replacement filters','Look into museum accessibility'];
    const negatives=['Exercise','Check my posture','Check my options','Check prices','Buy milk','Buy some groceries','Buy milk and eggs','Buy a new bike','Stretch for five minutes'];
    const rows=[];let calls=0;window.fetch=async()=>{calls++;return{ok:true,json:async()=>({card:null})};};
    for(const [allowed,texts] of [[true,positives],[false,negatives]]) for(const [i,text] of texts.entries()){
      const before=calls,id='eligibility_'+allowed+'_'+i;__agentSeed(id,text);await _agentEnrichTask(id,text);rows.push({text,allowed,called:calls>before});
    }
    return rows;
  });
  assert(eligibility.every(row=>row.allowed===row.called),'natural lookup/shopping wording reaches enrichment while routine and underspecified tasks stay quiet',eligibility);

  const deadline=await page.evaluate(async()=>{
    __agentSeed('agent_deadline','Find paint');
    const native=window.setTimeout; let calls=0;
    window.setTimeout=(fn,ms,...args)=>native(fn,ms===26000?10:ms,...args);
    try {
      window.fetch=async (_url,{signal})=>{
        calls++;
        return new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError'))));
      };
      await _agentEnrichTask('agent_deadline','Find paint');
      const absent=!localStorage.getItem('agent_enrichment_agent_deadline');
      window.fetch=async()=>{calls++;return {ok:true,status:200,json:async()=>({card:null})};};
      await _agentEnrichTask('agent_deadline','Find paint');
      return {absent,calls,state:JSON.parse(localStorage.getItem('agent_enrichment_agent_deadline')).state};
    } finally {window.setTimeout=native;}
  });
  assert(deadline.absent && deadline.calls===2 && deadline.state==='no_result',
    'a hanging lookup aborts at its client deadline, leaves no false cache and can be explicitly retried',deadline);

  const ownership = await page.evaluate(async () => {
    const card = { headline:'Current context', body:'Verified fixture', cta:{label:'Visit',href:'https://example.com/current'} };
    const results = [];
    for (const change of ['rename','delete','board','credential','adopted-cache']) {
      const id = 'race_' + change;
      __agentSeed(id, 'Find current paint');
      let release, reached;
      const bodyReady = new Promise(resolve => {reached = resolve;});
      window.fetch = async () => ({ok:true,status:200,json:() => new Promise(resolve => { release = () => resolve({card}); reached(); })});
      const request = _agentEnrichTask(id, 'Find current paint');
      await bodyReady;
      if (change === 'rename') __agentSeed(id, 'Find different paint');
      if (change === 'delete') manualTasks = manualTasks.filter(t => t.id !== id);
      if (change === 'board') { localStorage.setItem('trello_token','fictional-token'); localStorage.setItem('trello_config',JSON.stringify({boardId:'new-board'})); }
      if (change === 'credential') localStorage.setItem('today_ai_key_claude','rotated');
      if (change === 'adopted-cache') localStorage.setItem('agent_enrichment_' + id, 'adopted');
      release(); await request;
      results.push({change, cached:localStorage.getItem('agent_enrichment_' + id)});
      localStorage.removeItem('trello_token'); localStorage.removeItem('trello_config');
      localStorage.setItem('today_ai_key_claude','browser-key');
      localStorage.removeItem('agent_enrichment_' + id);
    }
    let calls = 0, reached; const releases = [];
    let bodyReady = new Promise(resolve => {reached = resolve;});
    const id = 'race_replacement'; __agentSeed(id, 'Find first paint');
    window.fetch = async () => { calls++; return {ok:true,status:200,json:() => new Promise(resolve => {releases.push(() => resolve({card})); reached();}) }; };
    const old = _agentEnrichTask(id, 'Find first paint'); await bodyReady;
    __agentSeed(id, 'Find second paint');
    bodyReady = new Promise(resolve => {reached = resolve;});
    const next = _agentEnrichTask(id, 'Find second paint'); await bodyReady;
    releases[0](); await old;
    const shared = _agentEnrichTask(id, 'Find second paint');
    releases[1](); await next; await shared;
    return {results,calls,replacement:JSON.parse(localStorage.getItem('agent_enrichment_' + id))};
  });
  assert(ownership.results.every(r => r.cached === (r.change === 'adopted-cache' ? 'adopted' : null)),
    'late bodies cannot save after rename, deletion, board/key change or adopted cache', ownership);
  assert(ownership.calls === 2 && ownership.replacement.taskText === 'Find second paint',
    'replacement requests survive old completion and share only their own matching in-flight work', ownership);

  const cacheRules = await page.evaluate(async () => {
    const id='cache_rules', text='Find paint'; __agentSeed(id,text);
    const key='agent_enrichment_'+id;
    const entry={v:4,state:'success',taskText:text,boardId:'',card:{headline:'Paint shop',body:'Open now',cta:null},fetchedAt:Date.now()};
    const rejected=[];
    for (const [label, value] of [
      ['old policy',{...entry,v:3}], ['different text',{...entry,taskText:'Find old paint'}],
      ['different board',{...entry,boardId:'old-board'}], ['expired',{...entry,fetchedAt:Date.now()-31*86400000}],
    ]) {
      localStorage.setItem(key,JSON.stringify(value)); _agentCleanupCache();
      rejected.push({label,removed:!localStorage.getItem(key)});
    }
    const aged=(body,state,days)=>{localStorage.setItem(key,JSON.stringify({...entry,state,card:{...entry.card,body},fetchedAt:Date.now()-days*86400000}));_agentCleanupCache();return !!localStorage.getItem(key);};
    rejected.push({label:'price life',removed:['1 299 kr at a shop','From $20','59:- each','€32 entry'].every(b=>aged(b,'success',2)&&!aged(b,'success',4)&&aged(b,'hidden',4))
      &&['Open until 18:00','Krukmakargatan 4','2 km away'].every(b=>aged(b,'success',29))});
    for (let i=0;i<65;i++) {
      __agentSeed('cap_'+i,'Find paint');
      localStorage.setItem('agent_enrichment_cap_'+i,JSON.stringify({...entry,fetchedAt:Date.now()-i}));
    }
    _agentCleanupCache();
    const keys=Object.keys(localStorage).filter(k=>k.startsWith('agent_enrichment_'));
    const bounded=keys.length<=60 && keys.reduce((n,k)=>n+k.length+localStorage.getItem(k).length,0)<=200000;
    return {rejected,bounded,count:keys.length};
  });
  assert(cacheRules.rejected.every(r=>r.removed) && cacheRules.bounded,
    'policy/text/source/expiry invalidate caches and total local retention stays bounded',cacheRules);

  const zoneRetention=await page.evaluate(async()=>{
    const id='agent_zone_owner',text='Find paint';__agentSeed(id,text);
    const key='agent_enrichment_'+id;
    localStorage.setItem(key,JSON.stringify({v:4,state:'hidden',taskText:text,boardId:'',fetchedAt:Date.now(),
      card:{headline:'Hidden card',body:'Fixture',cta:null}}));
    Today.use('connections').renderManual();
    // Zone moves as triage performs them (the only product path out of Today).
    const leave=(zone,list,save)=>{const t=manualTasks.find(x=>x.id===id);manualTasks=manualTasks.filter(x=>x.id!==id);_saveManual();Object.assign(t,{zone,zoneChangedAt:new Date().toISOString()},zone==='past'?{status:'let_go'}:{});list.unshift(t);save();Today.use('connections').renderManual();};
    leave('soon',soonTasks,_saveSoon);
    await Promise.resolve();
    const soon=!!localStorage.getItem(key);
    Today.use('zones').pullFromSoon(id);
    leave('past',pastTasks,_savePast);
    await Promise.resolve();
    const past=!!localStorage.getItem(key);
    Today.use('zones').reviveFromPast(id);
    await Promise.resolve();
    Today.use('zones').pullFromSoon(id);
    await Promise.resolve();
    const returned=JSON.parse(localStorage.getItem(key))?.state==='hidden';
    manualTasks=manualTasks.filter(t=>t.id!==id);_saveManual();
    await Promise.resolve();
    return {soon,past,returned,deleted:!localStorage.getItem(key)};
  });
  assert(Object.values(zoneRetention).every(Boolean),
    'unchanged owner keeps its exact-card hide through Soon/Past/return; true deletion clears it',zoneRetention);

  // A cached phone card must be actionable without a new lookup or a real call.
  await page.evaluate(()=>{
    manualTasks=[];doneIds.clear();__agentSeed('manual_phone','Call fictional customer service Sweden');
    window.__phoneLookups=0;window.fetch=async(url)=>{if(String(url).includes('/task-enrich'))__phoneLookups++;return{ok:true,status:200,json:async()=>({card:null,threads:[],content:'{"kind":"none","text":""}'})};};
    window.__phoneCard=(body,cta=null)=>{localStorage.setItem('agent_enrichment_manual_phone',JSON.stringify({v:4,state:'success',taskText:'Call fictional customer service Sweden',boardId:'',fetchedAt:Date.now(),card:{headline:'Fictional customer service',body,cta}}));};
    __phoneCard('Call +46 70 123 45 67 or 020-123 456 (Mon–Fri 07:00–19:00)');Today.use('connections').renderManual();
  });
  await page.click('[data-taskid="manual_phone"] .task-text');
  await page.waitForFunction(()=>!document.getElementById('focusAgentBlock').hidden);
  const phone=await page.$eval('[data-today-click="enrichment.call"]',a=>({href:a.getAttribute('href'),label:a.textContent,name:a.getAttribute('aria-label'),target:a.target}));
  assert(phone.href==='tel:+46701234567'&&phone.label==='☎ Call'&&phone.name.includes('+46701234567')&&!phone.target,'cached international phone text gets a named native Call action',phone);
  await page.evaluate(()=>{window.__phoneActivations=[];document.addEventListener('click',e=>{const a=e.target.closest('[data-today-click="enrichment.call"]');if(a){e.preventDefault();__phoneActivations.push(a.getAttribute('href'));}},true);});
  await page.focus('[data-today-click="enrichment.call"]');await page.keyboard.press('Enter');
  assert(await page.evaluate(()=>__phoneActivations[0]==='tel:+46701234567'&&__phoneLookups===0),'keyboard Call activates the phone URL without another lookup (native dialer intercepted)');
  for(const body of ['Hours 07:00–19:00; booking 2026-11-26','Order +1234567890123456','Call 020-123 456','Call +46 (0)70 123 45 67','Call javascript:alert(1)','Call '+'x'.repeat(61)+' +46701234567890123']){
    await page.evaluate(body=>{__phoneCard(body);_agentRenderFocusBlock('manual_phone','Call fictional customer service Sweden');},body);
    assert(!await page.$('[data-today-click="enrichment.call"]'),'ambiguous/local/unsafe text does not invent a dial target: '+body);
  }
  await page.evaluate(()=>{__phoneCard('See https://example.com/a, then https://example.org/b.');_agentRenderFocusBlock('manual_phone','Call fictional customer service Sweden');});
  const inlineLinks = await page.$$eval('#focusAgentBlock .focus-agent-body a', links => links.map(a => ({href:a.getAttribute('href'), text:a.textContent, rel:a.rel})));
  assert(inlineLinks.length === 2 && inlineLinks[0].href === 'https://example.com/a' && inlineLinks[1].href === 'https://example.org/b' && inlineLinks.every(a => a.text === 'link ↗︎' && a.rel === 'noopener'), 'context URLs render as short usable links', inlineLinks);
  assert(await page.$eval('#focusAgentBlock .focus-agent-body', el => el.textContent === 'See link ↗︎, then link ↗︎.'), 'context keeps surrounding text and punctuation');
  await page.evaluate(()=>{__phoneCard('Call +46 70 123 45 67',{label:'Call',href:'https://example.com/contact'});_agentRenderFocusBlock('manual_phone','Call fictional customer service Sweden');});
  assert(await page.$eval('#focusAgentBlock a[href^="https:"]',a=>a.textContent==='Website ↗'),'phone action retains the separate HTTPS source with a distinct label');
  await page.setViewport({width:320,height:800});await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const fits=await page.$eval('[data-today-click="enrichment.call"]',a=>{const r=a.getBoundingClientRect();return r.height>=24&&r.left>=0&&r.right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth;});assert(fits,'Call action retains a 24px target and fits at320px');
  await page.addScriptTag({content:await readFile(join(ROOT,'scripts/node_modules/axe-core/axe.min.js'),'utf8')});
  await waitForFonts(page);
  await page.evaluate(async()=>{await Promise.allSettled(document.querySelector('.focus-timer').getAnimations({subtree:true})
    .filter(a=>Number.isFinite(a.effect.getTiming().iterations)).map(a=>a.finished));});
  const phoneA11y=await page.evaluate(async()=> (await axe.run(document.getElementById('focusAgentBlock'))).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})));
  assert(!phoneA11y.length,'phone card passes axe',phoneA11y);
  await page.screenshot({path:join(ROOT,'.context/phase4-15e/call-action-320.png')});
  await page.setViewport({width:1280,height:900});await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  await page.screenshot({path:join(ROOT,'.context/phase4-15e/call-action-desktop.png')});
  await page.click('[data-today-click="enrichment.feedback"]');assert(!await page.$('[data-today-click="enrichment.call"]'),'hiding a phone card removes the call action');
  await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.querySelector('.task.focused'));

  // Exercise the actual focus component, and delegated controls after hide.
  await page.evaluate(async () => {
    manualTasks=[]; doneIds.clear(); _agentCleanupCache();
    __agentSeed('manual_agent_focus','Find white paint');
    window.__enrichCalls=0;
    window.fetch=async (_url,options={}) => { if(JSON.parse(options.body||'{}').systemPrompt?.startsWith('Prepare at most one optional focus suggestion'))return {ok:true,status:200,json:async()=>({content:JSON.stringify({kind:'none',text:''})})};
      // Count web/Trello context requests only; Focus may also run its own Gmail lookup.
      if(!String(_url).includes('/task-enrich'))return {ok:true,status:200,json:async()=>({threads:[]})}; __enrichCalls++; return {ok:true,status:200,json:async () => ({card:{
      icon:'↗',headline:'Paint shop',body:'Open until 18:00',cta:{label:'Visit',href:'https://example.com/paint'},
    }})}; };
    await _agentEnrichTask('manual_agent_focus','Find white paint');
    Today.use('connections').renderManual();
  });
  await page.click('[data-taskid="manual_agent_focus"] .task-text');
  await page.waitForFunction(()=>!document.getElementById('focusAgentBlock').hidden);
  await new Promise(resolve=>setTimeout(resolve,350));
  await page.screenshot({path:join(ROOT,'.context/phase4-15e/focus-before-hide.png')});
  await (await page.$('#focusAgentBlock')).screenshot({path:join(ROOT,'.context/phase4-15e/enrichment-card.png')});
  await page.addScriptTag({content:await readFile(join(ROOT,'scripts/node_modules/axe-core/axe.min.js'),'utf8')});
  const cardA11y=await page.evaluate(async()=>{
    const result=await axe.run(document.getElementById('focusAgentBlock'),{
      runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']},
    });
    return result.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}));
  });
  assert(!cardA11y.length,'populated context card and controls pass WCAG A/AA axe checks',cardA11y);

  const hideButton = await page.$('#focusAgentBlock .focus-agent-feedback');
  await hideButton.focus(); await page.keyboard.press('Enter');
  const hidden = await page.evaluate(()=>({
    text:document.getElementById('focusAgentBlock').textContent,
    noLink:!document.querySelector('#focusAgentBlock a'),
    noArrow:!document.querySelector('[data-taskid="manual_agent_focus"] .agent-indicator'),
    stored:JSON.parse(localStorage.getItem('agent_enrichment_manual_agent_focus')).state==='hidden',
    noTimestamp:!Object.hasOwn(JSON.parse(localStorage.getItem('agent_enrichment_manual_agent_focus')),'hiddenAt'),
    state:JSON.parse(localStorage.getItem('agent_enrichment_manual_agent_focus')).state,
    focused:document.activeElement.textContent.slice(0,100), calls:__enrichCalls,
  }));
  assert(hidden.noLink && hidden.noArrow && hidden.stored && hidden.focused==='undo'
    && hidden.calls===1 && hidden.state==='hidden' && hidden.noTimestamp,
    'keyboard hide withholds the exact card, removes the star and focuses Undo without a call',hidden);
  const interleaved=await page.evaluate(()=>{
    const undo=document.activeElement;
    Today.use('connections').renderManual();
    window.dispatchEvent(new StorageEvent('storage',{key:'agent_enrichment_manual_agent_focus'}));
    return {same:document.activeElement===undo, label:document.activeElement.textContent.slice(0,100),
      name:document.activeElement.getAttribute('aria-label')};
  });
  assert(interleaved.same && interleaved.label==='undo' && interleaved.name.toLowerCase().includes('undo'),
    'background list/storage refresh preserves the live Undo node, keyboard focus and label-in-name',interleaved);
  await page.screenshot({path:join(ROOT,'.context/phase4-15e/focus-hidden.png')});
  await page.keyboard.press('Enter');
  const undo = await page.evaluate(()=>({
    link:!!document.querySelector('#focusAgentBlock a'),hidden:JSON.parse(localStorage.getItem('agent_enrichment_manual_agent_focus')).hiddenAt,
    calls:__enrichCalls, focus:document.activeElement.textContent,
  }));
  assert(undo.link && !undo.hidden && undo.calls===1 && undo.focus==='not useful', 'Undo restores the same card and indicator without a request',undo);
  // Undo just resized the card. Activate its focused native control without
  // racing pointer coordinates through that transition, then assert the write.
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('agent_enrichment_manual_agent_focus')).state==='hidden');
  await page.keyboard.press('Escape');
  await new Promise(resolve=>setTimeout(resolve,250));
  await page.click('[data-taskid="manual_agent_focus"] .task-text');
  const reopened = await page.evaluate(()=>({
    button:document.querySelector('#focusAgentBlock button')?.textContent,
    link:!!document.querySelector('#focusAgentBlock a'),calls:__enrichCalls,
  }));
  assert(reopened.button==='show context' && !reopened.link && reopened.calls===1,
    'a later focus visit keeps the exact card hidden and offers a persistent clear action',reopened);
  const stateOnly=await page.evaluate(()=>{
    const key='agent_enrichment_manual_agent_focus',entry=JSON.parse(localStorage.getItem(key));
    delete entry.hiddenAt; localStorage.setItem(key,JSON.stringify(entry));
    _agentRenderFocusBlock('manual_agent_focus','Find white paint');
    _agentUpdateIndicator('manual_agent_focus');
    return {noLink:!document.querySelector('#focusAgentBlock a'),
      noArrow:!document.querySelector('[data-taskid="manual_agent_focus"] .agent-indicator'),
      button:document.querySelector('#focusAgentBlock button')?.textContent};
  });
  assert(stateOnly.noLink && stateOnly.noArrow && stateOnly.button==='show context',
    'hidden state remains authoritative when optional hiddenAt metadata is absent',stateOnly);
  await page.focus('#focusAgentBlock .focus-agent-feedback');
  await page.keyboard.press('Space');
  const restoredBySpace=await page.evaluate(()=>({
    link:!!document.querySelector('#focusAgentBlock a'),
    hidden:!!JSON.parse(localStorage.getItem('agent_enrichment_manual_agent_focus')).hiddenAt,
    session:JSON.parse(localStorage.getItem('today_focus_session')),
  }));
  assert(restoredBySpace.link && !restoredBySpace.hidden && restoredBySpace.session,
    'Space activates the restore control without toggling or exiting the timer',restoredBySpace);
  // At 320px, test the existing component geometry without changing desktop-only Focus eligibility.
  await page.setViewport({width:320,height:780});
  const narrow = await page.evaluate(()=>{
    const block=document.getElementById('focusAgentBlock'), b=block.getBoundingClientRect();
    return {blockWidth:b.width,overflow:block.scrollWidth>block.clientWidth,
      labels:[...block.querySelectorAll('a,button')].map(el=>el.getAttribute('aria-label')||el.textContent),
      buttonHeight:block.querySelector('button').getBoundingClientRect().height};
  });
  await new Promise(resolve=>setTimeout(resolve,350));
  await page.screenshot({path:join(ROOT,'.context/phase4-15e/focus-320.png')});
  assert(!narrow.overflow && narrow.buttonHeight>=24 && narrow.labels.every(Boolean), 'card controls wrap at 320px with named keyboard targets',narrow);
  const longWrap=await page.evaluate(()=>{
    const key='agent_enrichment_manual_agent_focus', entry=JSON.parse(localStorage.getItem(key));
    entry.card.headline='W'.repeat(40); entry.card.body='W'.repeat(80);
    localStorage.setItem(key,JSON.stringify(entry));
    _agentRenderFocusBlock('manual_agent_focus','Find white paint');
    const block=document.getElementById('focusAgentBlock');
    return block.scrollWidth<=block.clientWidth;
  });
  assert(longWrap,'maximum unbroken card text wraps inside the 320px component');
  const exactCard=await page.evaluate(()=>{
    const button=document.querySelector('#focusAgentBlock .focus-agent-feedback');
    const key='agent_enrichment_manual_agent_focus',entry=JSON.parse(localStorage.getItem(key));
    entry.card.headline='Newer card';entry.fetchedAt++;
    localStorage.setItem(key,JSON.stringify(entry));
    button.click();
    const untouched=JSON.parse(localStorage.getItem(key)).state==='success';
    window.dispatchEvent(new StorageEvent('storage',{key}));
    return {untouched,shown:document.getElementById('focusAgentBlock').textContent.includes('Newer card')};
  });
  assert(exactCard.untouched && exactCard.shown,'a stale displayed-card action cannot hide a newer cache result',exactCard);
  await page.setViewport({width:800,height:900});
  await page.keyboard.press('Escape'); await new Promise(resolve=>setTimeout(resolve,250));
  const lateView = await page.evaluate(async()=>{
    localStorage.removeItem('agent_enrichment_manual_agent_focus');
    let release;
    window.fetch=async()=>({ok:true,status:200,json:()=>new Promise(resolve=>{release=()=>resolve({card:{headline:'Late context'}});})});
    window.__releaseAgent=()=>release();
  });
  await page.click('[data-taskid="manual_agent_focus"] .task-text');
  await page.waitForFunction(()=>typeof window.__releaseAgent==='function');
  await page.keyboard.press('Escape');
  await page.evaluate(()=>__releaseAgent());
  await new Promise(resolve=>setTimeout(resolve,250));
  const lateHidden=await page.evaluate(()=>{
    const block=document.getElementById('focusAgentBlock');
    return block.hidden && !block.textContent;
  });
  assert(lateHidden,'late focus delivery after Escape cannot repaint or resurrect the closed block');

  // Explicit device-local wording guidance: real controls, ordinary next task lookup.
  await page.setViewport({width:1280,height:900});
  await page.evaluate(() => {
    manualTasks = []; doneIds.clear();
    Object.keys(localStorage).filter(key => key.startsWith('agent_enrichment_')).forEach(key => localStorage.removeItem(key));
    localStorage.removeItem('trello_token'); localStorage.removeItem('trello_config');
    localStorage.setItem('today_ai_key_claude','browser-key');
    window.__writingRequests = []; window.__writingMode = 'success'; window.__writingRelease = null;
    window.__supportId = 'manual_wording_support';
    __agentSeed(__supportId,'Find North Quay Workshop opening hours');
    window.__supportEntry = {v:4,state:'success',taskText:'Find North Quay Workshop opening hours',boardId:'',fetchedAt:Date.now(),
      card:{icon:'↗',headline:'PRIVATE_OLD_CARD',body:'PRIVATE_OLD_BODY',cta:{label:'Visit',href:'https://example.com/old'}}};
    localStorage.setItem('agent_enrichment_'+__supportId,JSON.stringify(__supportEntry));
    window.fetch = (url,options) => {
      if (!String(url).includes('/task-enrich')) return __nativeEnrichmentFetch(url,options);
      __writingRequests.push(JSON.parse(options.body));
      const result = {card:{icon:'↗',headline:'Other workshop',body:'Open until 18:00',cta:{label:'Visit',href:'https://example.com/other'}}};
      if (__writingMode === 'error') return Promise.resolve({ok:false,status:503});
      if (__writingMode === 'empty') result.card = null;
      const response={ok:true,status:200,json:() => __writingMode === 'hold'
        ? new Promise(resolve => {__writingRelease = () => resolve(result);}) : Promise.resolve(result)};
      return __writingMode==='hold_headers' ? new Promise(resolve=>{__writingRelease=()=>resolve(response);}) : Promise.resolve(response);
    };
    Today.use('connections').renderManual();
  });
  await page.click('[data-taskid="manual_wording_support"] .task-text');
  await page.waitForFunction(()=>!document.getElementById('focusAgentBlock').hidden && document.body.style.transition==='');
  const activate = async selector => { await page.focus(selector); await page.keyboard.press('Space'); };
  await activate('#focusAgentBlock [data-today-click="enrichment.wording"]');
  await activate('#focusAgentBlock [data-concern="hard_to_follow"]');
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('agent_enrichment_'+__supportId)).wording?.concern === 'hard_to_follow');
  const firstGuide = await page.evaluate(()=>{
    const entry = JSON.parse(localStorage.getItem('agent_enrichment_'+__supportId));
    window.__savedSupport = entry;
    return {calls:__writingRequests.length,w:entry.wording,limit:entry.fetchedAt+30*86400000,
      unchanged:document.getElementById('focusAgentBlock').textContent.includes('PRIVATE_OLD_BODY'),
      paused:JSON.parse(localStorage.getItem('today_focus_session')).paused,
      focused:document.activeElement.dataset.concern};
  });
  assert(firstGuide.calls === 0 && firstGuide.unchanged && !firstGuide.paused && firstGuide.focused === 'hard_to_follow'
    && /^[a-f0-9]{64}$/.test(firstGuide.w.cardId) && firstGuide.w.expiresAt <= firstGuide.limit,
    'wording feedback saves only a bounded exact-card concern, with no request, rewrite or timer pause',firstGuide);
  const nextLookup = async suffix => page.evaluate(async suffix => {
    const id = 'manual_guided_'+suffix, text = 'Find the address for the other workshop '+suffix;
    __agentSeed(id,text); await _agentEnrichTask(id,text);
    return __writingRequests.at(-1);
  },suffix);
  const guidedNext = await nextLookup('first');
  assert(JSON.stringify(guidedNext.wordingConcerns) === '["hard_to_follow"]'
    && !JSON.stringify(guidedNext).includes('PRIVATE_OLD_') && !JSON.stringify(guidedNext).includes('North Quay')
    && !JSON.stringify(guidedNext).includes(firstGuide.w.cardId)
    && !JSON.stringify(guidedNext).includes('manual_wording_support'),
    'the next ordinary other-task lookup receives only a fixed concern, never supporting task/card text, identity or history',guidedNext);
  const cachedUnchanged = await page.evaluate(async()=>{
    const before = __writingRequests.length;
    await _agentEnrichTask('manual_guided_first','Find the address for the other workshop first');
    return __writingRequests.length === before;
  });
  assert(cachedUnchanged,'new feedback does not regenerate already accepted cached cards');
  await activate('#focusAgentBlock [data-concern="too_formal"]');
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('agent_enrichment_'+__supportId)).wording?.concern === 'too_formal');
  assert(JSON.stringify((await nextLookup('revised')).wordingConcerns) === '["too_formal"]',
    'revising an explicit concern replaces its next-use influence');
  await activate('#focusAgentBlock [data-today-click="enrichment.wording-clear"]');
  assert(!(await nextLookup('cleared')).wordingConcerns,'clear removes the supporting wording concern from the next lookup');
  await activate('#focusAgentBlock [data-today-click="enrichment.wording-undo"]');
  assert(JSON.stringify((await nextLookup('undone')).wordingConcerns) === '["too_formal"]',
    'Undo restores only the prior valid concern without a generation request of its own');
  await page.evaluate(()=>{
    const key='agent_enrichment_manual_guided_first',entry=JSON.parse(localStorage.getItem(key));
    entry.wording={...__savedSupport.wording,concern:'hard_to_follow'};localStorage.setItem(key,JSON.stringify(entry));
    _agentRestoreAllIndicators();
  });
  assert(JSON.stringify((await nextLookup('two-concerns')).wordingConcerns)==='["hard_to_follow","too_formal"]',
    'multiple supporting cards project at most the two fixed concerns without counts or history');
  if (await page.$eval('#enrichmentWording',e=>e.hidden)) await activate('#focusAgentBlock [data-today-click="enrichment.wording"]');
  await activate('#focusAgentBlock [data-today-click="enrichment.wording-clear"]');
  assert(!(await nextLookup('all-cleared')).wordingConcerns,'clear all removes influence from every card on this device');
  await page.evaluate(()=>{manualTasks=manualTasks.filter(t=>t.id!=='manual_guided_first');_agentCleanupCache();});
  await activate('#focusAgentBlock [data-today-click="enrichment.wording-undo"]');
  assert(JSON.stringify((await nextLookup('eligible-restored')).wordingConcerns)==='["too_formal"]',
    'Undo of clear all cannot resurrect a deleted supporting owner');

  await page.setViewport({width:320,height:780});
  const wordingA11y = await page.evaluate(async()=>{
    await document.fonts.ready;
    await Promise.allSettled(document.querySelector('.focus-timer').getAnimations({subtree:true})
      .filter(a=>Number.isFinite(a.effect.getTiming().iterations)).map(a=>a.finished));
    const block=document.getElementById('focusAgentBlock');
    const violations=(await axe.run(block,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations;
    const timerBottom=block.closest('.focus-timer').getBoundingClientRect().bottom;
    return {violations:violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.failureSummary)})),fit:block.scrollWidth<=block.clientWidth,
      unclipped:[...block.querySelectorAll('button')].filter(b=>b.getClientRects().length).every(b=>b.getBoundingClientRect().bottom<=timerBottom+1),
      targets:[...block.querySelectorAll('button')].filter(b=>b.getClientRects().length).every(b=>b.getBoundingClientRect().height>=24)};
  });
  assert(!wordingA11y.violations.length && wordingA11y.fit && wordingA11y.targets && wordingA11y.unclipped,
    'expanded wording controls pass settled axe, native keyboard use and 320px targets/reflow',wordingA11y);
  await mkdir(join(ROOT,'.context/15e-adaptation'),{recursive:true});
  await page.screenshot({path:join(ROOT,'.context/15e-adaptation/implemented-wording-320.png')});
  await (await page.$('#focusAgentBlock')).screenshot({path:join(ROOT,'.context/15e-adaptation/implemented-wording-card-320.png')});
  await page.setViewport({width:1280,height:900});

  // Held real request bodies must lose withdrawn supporting feedback.
  for (const withdrawal of ['clear','storage','expiry','delete','clear-headers','memory-sync']) {
    await page.evaluate(withdrawal=>{
      __agentSeed(__supportId,__savedSupport.taskText);
      localStorage.setItem('agent_enrichment_'+__supportId,JSON.stringify(__savedSupport));
      const id='manual_held_'+withdrawal,text='Find another workshop address '+withdrawal;
      __agentSeed(id,text);__writingMode=withdrawal==='clear-headers'?'hold_headers':'hold';__writingRelease=null;
      window.__heldWriting = _agentEnrichTask(id,text);
      window.__previousMemoryClear = appMemory.clearedAt;
    },withdrawal);
    await page.waitForFunction(()=>typeof __writingRelease==='function');
    const fenced = await page.evaluate(async withdrawal=>{
      const key='agent_enrichment_'+__supportId;
      if (withdrawal.startsWith('clear')) Today.use('task-enrich').clearFeedback();
      if (withdrawal==='storage') {
        const entry=JSON.parse(localStorage.getItem(key));delete entry.wording;localStorage.setItem(key,JSON.stringify(entry));
        window.dispatchEvent(new StorageEvent('storage',{key}));
      }
      if (withdrawal==='expiry') {
        const entry=JSON.parse(localStorage.getItem(key));entry.wording.expiresAt=Date.now()-1;localStorage.setItem(key,JSON.stringify(entry));
      }
      if (withdrawal==='delete') {manualTasks=manualTasks.filter(t=>t.id!==__supportId);_agentCleanupCache();}
      if (withdrawal==='memory-sync') appMemory.clearedAt=new Date().toISOString();
      __writingRelease();await __heldWriting;__writingMode='success';
      const absent=!localStorage.getItem('agent_enrichment_manual_held_'+withdrawal);
      if (withdrawal==='memory-sync') {
        localStorage.setItem(key,JSON.stringify(__savedSupport));
        const id='manual_stale_clear',text='Find another workshop after memory clear';__agentSeed(id,text);
        await _agentEnrichTask(id,text);
        const replayBlocked=!__writingRequests.at(-1).wordingConcerns && !JSON.parse(localStorage.getItem(key)).wording;
        appMemory.clearedAt=__previousMemoryClear;
        return absent&&replayBlocked;
      }
      return absent;
    },withdrawal);
    assert(fenced,'a late guided body cannot save after supporting feedback '+withdrawal);
  }
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>!document.querySelector('.task.focused'));
  const invalidSupport = await page.evaluate(async()=>{
    const results=[];
    for (const change of ['rename','expired','board','invalid-concern','invalid-policy']) {
      __agentSeed(__supportId,__savedSupport.taskText);
      const entry=JSON.parse(JSON.stringify(__savedSupport));
      localStorage.removeItem('trello_token');localStorage.removeItem('trello_config');
      if(change==='rename') __agentSeed(__supportId,'Find a renamed workshop');
      if(change==='expired') entry.wording.expiresAt=Date.now()-1;
      if(change==='invalid-concern') entry.wording.concern='PRIVATE_INSTRUCTION';
      if(change==='invalid-policy') entry.wording.policy=999;
      localStorage.setItem('agent_enrichment_'+__supportId,JSON.stringify(entry));
      if(change==='board') {localStorage.setItem('trello_token','fictional-token');localStorage.setItem('trello_config',JSON.stringify({boardId:'other-board'}));}
      const id='manual_invalid_'+change,text='Find another workshop '+change;__agentSeed(id,text);
      await _agentEnrichTask(id,text);results.push({change,clear:!__writingRequests.at(-1).wordingConcerns});
    }
    localStorage.removeItem('trello_token');localStorage.removeItem('trello_config');
    return results;
  });
  assert(invalidSupport.every(row=>row.clear),'renamed, expired, other-board and malformed support never reaches the writer',invalidSupport);

  // Relevance recovery is an explicit one-per-visit lookup; legacy hides stay quiet.
  await page.evaluate(()=>{
    manualTasks=[];doneIds.clear();_agentCleanupCache();
    __agentSeed(__supportId,__savedSupport.taskText);
    const entry={...__savedSupport,state:'hidden'};delete entry.wording;
    localStorage.setItem('agent_enrichment_'+__supportId,JSON.stringify(entry));
    __writingRequests=[];__writingMode='empty';Today.use('connections').renderManual();
  });
  await page.click('[data-taskid="manual_wording_support"] .task-text');
  await page.waitForFunction(()=>!document.getElementById('focusAgentBlock').hidden && document.body.style.transition==='');
  assert(await page.evaluate(()=>__writingRequests.length===0),'a legacy hidden-card visit does not automatically look again');
  await activate('#focusAgentBlock [data-today-click="enrichment.retry"]');
  await page.waitForFunction(()=>document.getElementById('focusAgentBlock').textContent.includes('No other context found.'));
  assert(await page.evaluate(()=>__writingRequests[0].timeZone===Intl.DateTimeFormat().resolvedOptions().timeZone),'the lookup carries the device time zone');
  const noOther=await page.evaluate(()=>({calls:__writingRequests.length,request:__writingRequests[0],
    stored:JSON.parse(localStorage.getItem('agent_enrichment_'+__supportId)),
    disabled:document.querySelector('[data-today-click="enrichment.retry"]').disabled}));
  assert(noOther.calls===1 && noOther.disabled && noOther.stored.state==='hidden'
    && noOther.stored.card.headline==='PRIVATE_OLD_CARD' && noOther.request.avoidSource==='https://example.com/old'
    && !JSON.stringify(noOther.request).includes('PRIVATE_OLD_'),
    'explicit alternative sends only its canonical old link, spends one request and preserves the recoverable hidden card on no result',noOther);
  await activate('#focusAgentBlock [data-today-click="enrichment.feedback"]');
  assert(await page.evaluate(()=>document.getElementById('focusAgentBlock').textContent.includes('PRIVATE_OLD_CARD')&&__writingRequests.length===1),
    'show context restores the original after an empty replacement without another request');

  for (const outcome of ['success','error','late-exit','late-clear']) {
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!document.querySelector('.task.focused'));
    await page.evaluate(outcome=>{
      const entry={...__savedSupport,state:'hidden'};
      localStorage.setItem('agent_enrichment_'+__supportId,JSON.stringify(entry));
      __writingRequests=[];__writingMode=outcome.startsWith('late-')?'hold':outcome==='error'?'error':'success';__writingRelease=null;
      Today.use('connections').renderManual();
    },outcome);
    await page.click('[data-taskid="manual_wording_support"] .task-text');
    await page.waitForFunction(()=>!document.getElementById('focusAgentBlock').hidden && document.body.style.transition==='');
    await activate('#focusAgentBlock [data-today-click="enrichment.retry"]');
    if (outcome.startsWith('late-')) {
      await page.waitForFunction(()=>typeof __writingRelease==='function');
      if (outcome==='late-exit') await page.keyboard.press('Escape');
      else await page.evaluate(()=>Today.use('task-enrich').clearFeedback());
      await page.evaluate(()=>__writingRelease());
      await page.waitForFunction(()=>!document.querySelector('[data-today-click="enrichment.retry"]')
        || document.querySelector('[data-today-click="enrichment.retry"]').textContent!=='looking…');
    } else await page.waitForFunction(outcome=>document.getElementById('focusAgentBlock').textContent
      .includes(outcome==='success'?'Other workshop':'Can’t look again'),{},outcome);
    const replacement=await page.evaluate(()=>({calls:__writingRequests.length,entry:JSON.parse(localStorage.getItem('agent_enrichment_'+__supportId)),
      originalExpiry:__savedSupport.wording.expiresAt,hidden:document.getElementById('focusAgentBlock').hidden}));
    if (outcome==='success') assert(replacement.calls===1 && replacement.entry.state==='success'
      && replacement.entry.card.headline==='Other workshop' && replacement.entry.wording.expiresAt===replacement.originalExpiry,
      'one explicit successful replacement keeps wording support within its original expiry',replacement);
    else assert(replacement.calls===1 && replacement.entry.state==='hidden' && replacement.entry.card.headline==='PRIVATE_OLD_CARD'
      && (outcome!=='late-exit'||replacement.hidden) && (outcome!=='late-clear'||!replacement.entry.wording),
      'failed/late replacement preserves the old hidden card and respects '+outcome,replacement);
  }

  const clearHooks=await page.evaluate(()=>{
    localStorage.setItem('agent_enrichment_'+__supportId,JSON.stringify(__savedSupport));
    Today.use('memory').confirmClear();
    const memoryCleared=!JSON.parse(localStorage.getItem('agent_enrichment_'+__supportId)).wording;
    localStorage.setItem('agent_enrichment_'+__supportId,JSON.stringify(__savedSupport));
    Today.use('connections')._aiRenderConfig();
    document.querySelector('[data-today-click="connections.ai-clear"][data-provider="claude"]').click();
    const forgotten=!JSON.parse(localStorage.getItem('agent_enrichment_'+__supportId)).wording;
    localStorage.setItem('today_ai_key_claude','browser-key');
    Today.use('connections')._aiRenderConfig();
    _agentRenderFocusBlock(__supportId,__savedSupport.taskText);
    document.querySelector('[data-today-click="connections.ai-clear"][data-provider="claude"]').click();
    return {memoryCleared,forgotten,noStaleControls:document.getElementById('focusAgentBlock').hidden};
  });
  assert(clearHooks.memoryCleared&&clearHooks.forgotten&&clearHooks.noStaleControls,
    'clear all memory and Claude Forget remove wording influence and stale source controls, including an already-clear cache',clearHooks);

  console.log(`\nTask-enrichment tests passed (${passed} checks).`);
} finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.close(resolve));
}
