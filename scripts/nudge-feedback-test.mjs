// Real startup + UI/wake integration. Never calls checkDayNudge, _onWake,
// _setMemoryReady or renderInfoStats to manufacture delivery. Fictional input only.
import assert from 'node:assert/strict';
import { chromePath, launchBrowser } from './test-browser.mjs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LINE = 'Choosing a library book leaves the choice of what comes next with you.';
const MIME = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json',
  '.png':'image/png', '.woff2':'font/woff2', '.css':'text/css' };
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://fixture').pathname);
    res.setHeader('Content-Type', MIME[extname(path)] || 'text/html');
    res.end(await readFile(join(ROOT, path === '/' ? 'index.html' : path)));
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
let browser;

async function fixture(mobile, { hour = 9, seed = {}, expectRequests = 1, feedbackHelper = 'normal' } = {}) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.stack || error.message));
  await page.setViewport(mobile
    ? { width:390, height:844, isMobile:true, hasTouch:true }
    : { width:1200, height:900 });
  await page.emulateMediaFeatures([{ name:'prefers-reduced-motion', value:'reduce' }]);
  await page.evaluateOnNewDocument(({ hour, seed }) => {
    const NativeDate = Date;
    let now = Number(sessionStorage.getItem('delivery_fixture_now')) || new NativeDate(2026, 9, 18, hour, 0).getTime();
    window.Date = class extends NativeDate {
      constructor(...args) { super(...(args.length ? args : [now])); }
      static now() { return now; }
    };
    window.__advance = ms => { now += ms; sessionStorage.setItem('delivery_fixture_now', String(now)); };
    // Poem rendering has its own rollover suite; keep this multi-day feedback fixture focused.
    localStorage.setItem('splash_shown_at',String(now));
    // Observe the real post-sync startup hook; never invoke it to manufacture readiness.
    let loadDone;
    Object.defineProperty(window, '_onAppLoadDone', {
      configurable: true,
      get: () => loadDone,
      set: fn => { loadDone = (...args) => { window.__initialSyncSettled = true; return fn(...args); }; },
    });
    // Retain accepted cache/spoken/dismissal state across an actual reload.
    if (!localStorage.getItem('delivery_fixture_seeded')) {
      localStorage.clear();
      localStorage.setItem('delivery_fixture_seeded', '1');
      localStorage.setItem('splash_shown_at', String(now));
      localStorage.setItem('today_manual', JSON.stringify([{ id:'manual_' + (now - 4 * 86400000), text:'Choose a library book' }]));
      localStorage.setItem('today_done', '[]');
      localStorage.setItem('today_ai_provider', 'claude');
      localStorage.setItem('today_ai_key_claude', 'fictional-offline-key');
      for (const [key, value] of Object.entries(seed)) localStorage.setItem(key, value);
    }
    const nativeTimeout = window.setTimeout.bind(window);
    const nativeClear = window.clearTimeout.bind(window);
    const caps = new Map();
    // Control the 5s display deadline, not arbitrary polling/sleeps or request order.
    window.setTimeout = (fn, ms, ...args) => {
      if (ms !== 5000) return nativeTimeout(fn, ms, ...args);
      const id = nativeTimeout(() => {}, 60000);
      caps.set(id, () => fn(...args));
      return id;
    };
    window.clearTimeout = id => { caps.delete(id); nativeClear(id); };
    window.__expireDisplayWait = () => {
      if (!caps.size) throw Error('No display deadline scheduled');
      for (const [id, fn] of [...caps]) { caps.delete(id); nativeClear(id); fn(); }
    };
    window.__dailyRequests = [];
    const realFetch = window.fetch.bind(window);
    window.fetch = (url, options) => {
      if (!String(url).includes('/.netlify/functions/ai-assist')) return realFetch(url, options);
      const body = JSON.parse(options.body);
      if (body.surface !== 'daily-nudge') return Promise.resolve({ ok:true, json:async () => ({ content:'none' }) });
      return new Promise((resolve, reject) => {
        window.__dailyRequests.push({ body, resolve });
        const automatic=sessionStorage.getItem('feedback_fixture_reply');
        if(automatic) resolve({ok:true,json:async()=>({content:automatic})});
        options.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')), { once:true });
      });
    };
    window.__reply = text => {
      const request = window.__dailyRequests.at(-1);
      if (!request) throw Error('No real startup request');
      request.resolve({ ok:true, json:async () => ({ content:text }) });
    };
    window.__replyHeaders = () => window.__dailyRequests.at(-1).resolve({ ok:true,
      json:() => new Promise(resolve => { window.__replyBody = text => resolve({ content:text }); }) });
  }, { hour, seed });
  if (feedbackHelper === 'slow') {
    // Through the network, not the service worker's cache, so the delay applies.
    await page.setBypassServiceWorker(true);
    await page.setRequestInterception(true);
    // A slow load of the vote helper on the next morning (the first load stays fast).
    let loads = 0;
    page.on('request', request => request.url().endsWith('/assets/feedback-policy.js') && ++loads > 1
      ? void setTimeout(() => request.continue(), 1500) : void request.continue());
  } else if (feedbackHelper !== 'normal') {
    await page.setRequestInterception(true);
    page.on('request', request => {
      if (!request.url().endsWith('/assets/feedback-policy.js')) return void request.continue();
      if (feedbackHelper === 'missing') void request.respond({ status:404,body:'' });
      if (feedbackHelper === 'broken') void request.respond({status:200,contentType:'text/javascript',
        body:"Today.define('feedback-policy',{taskReadingFeedback(){throw Error('Fictional unavailable context');},feedbackText(){return '';}});"});
      // In the hanging case leave the import pending until the isolated context closes.
    });
  }
  await page.goto(base, { waitUntil:'load' });
  await page.waitForFunction(count => _appReady && window.__initialSyncSettled
    && window.__dailyRequests.length === count, { timeout: 5000 }, expectRequests);
  return { context, page, errors };
}

async function state(page) {
  await page.waitForFunction(()=>Today.has('about-panel'));
  await page.evaluate(()=>{if(!Today.use('sidebar').isOpen('about'))Today.use('sidebar').open('about');});
  return page.evaluate(() => {
    const date = _localISO();
    const strip = document.getElementById('dayNudge');
    const about = document.getElementById('todayNudgeBlock');
    return { text:strip.querySelector('.nudge-text')?.textContent || '',
      shown:strip.classList.contains('show'), visible:strip.classList.contains('visible'),
      about:about.textContent, aboutShown:about.style.display !== 'none',
      cached:localStorage.getItem('day_nudge_ai_' + date),
      spoken:appMemory.spokenLines.filter(line => line.surface === 'morning nudge' && line.date === date).map(line => line.text),
      calls:window.__dailyRequests.length,
      feedback:!!document.querySelector('#dayNudgeReact [data-react="landed"]') };
  });
}
async function resolve(page, text=LINE) {
  await page.evaluate(line => window.__reply(line), text);
  try { await page.waitForFunction(line => localStorage.getItem('day_nudge_ai_' + _localISO()) === line, {timeout:5000}, text); }
  catch (_) { throw Error('Feedback fixture response did not settle: '+JSON.stringify(await page.evaluate(()=>({date:_localISO(),audit:Today.use('nudge').generationAudit(),calls:__dailyRequests.length,cached:localStorage.getItem('day_nudge_ai_'+_localISO())})))); }
}
async function press(page, mobile, selector) {
  // Cached delivery on reload can precede the startup entrance finishing.
  // A visible child alone does not mean a pointer can reach its current center.
  await page.waitForFunction(selector=>{
    const button=document.querySelector(selector);
    if(!button||button.closest('[inert]')||!button.checkVisibility())return false;
    for(let el=button;el;el=el.parentElement){
      if(el.getAnimations().some(animation=>animation.playState==='running'))return false;
    }
    const rect=button.getBoundingClientRect();
    return button.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2));
  },{timeout:5000},selector);
  if (mobile) await page.tap(selector);
  else await page.click(selector);
}

try {
  browser = await launchBrowser({executablePath:await chromePath(),
    headless:'new',args:['--no-first-run','--disable-extensions'],pipe:true});
  let initialMemory;
  // A miss saves immediately, then offers an optional reason where the person voted.
  for(const mobile of [false,true]){
    for(const [followup,interrupt] of [['not_useful',false],['close',false],['not_useful',true],['close',true]]){
      const {context,page,errors}=await fixture(mobile);
      try{
        await resolve(page);
        await page.waitForFunction(line=>document.querySelector('#dayNudge .nudge-text')?.textContent===line,{},LINE);
        await press(page,mobile,'#dayNudge');
        await page.waitForFunction(()=>!document.getElementById('dayNudgeReact').getAnimations().length);
        await press(page,mobile,'#dayNudgeReact [data-react="missed"]');
        assert.ok(await page.evaluate(()=>{
          const strip=document.getElementById('dayNudge'),tray=document.getElementById('dayNudgeReact');
          const reasons=tray.querySelector('.nudge-reason');
          return strip.classList.contains('visible')&&tray.classList.contains('open')&&!tray.inert
            &&!reasons.hidden&&reasons.querySelectorAll('.nudge-reason-btn').length===4
            &&reasons.querySelectorAll('button').length===4
            &&[...reasons.querySelectorAll('button')].every(b=>b.checkVisibility());
        }),'not really keeps the optional reason choices visible and usable in the task list');
        assert.equal(await page.evaluate(()=>_memoryLineFor('morning nudge',_localISO()).reaction),'missed','vote saves before an optional reason');
        if(interrupt){
          // Interrupt before choosing a reason or completing dismissal. Readiness
          // and cached delivery come from real startup again, without re-voting.
          await page.reload({waitUntil:'load'});
          await page.waitForFunction(()=>_appReady&&__initialSyncSettled);
          assert.deepEqual(await page.evaluate(()=>{
            const line=_memoryLineFor('morning nudge',_localISO());
            return {reaction:line?.reaction,reason:line?.reactionReason??null,
              cache:localStorage.getItem('day_nudge_ai_'+_localISO()),
              dismissed:!!localStorage.getItem('day_nudge_dismissed_'+_localISO()),
              requests:__dailyRequests.length};
          }),{reaction:'missed',reason:null,cache:LINE,dismissed:false,requests:0},'unfinished feedback survives reload without a replacement request');
          await page.waitForFunction(()=>document.getElementById('dayNudge').classList.contains('visible'));
          await press(page,mobile,'#dayNudge');
          await page.waitForFunction(()=>!document.getElementById('dayNudgeReact').getAnimations().length);
          assert.ok(await page.evaluate(()=>{
            const tray=document.getElementById('dayNudgeReact');
            const reasons=tray.querySelector('.nudge-reason');
            return !tray.inert&&tray.classList.contains('open')&&!reasons.hidden
              &&tray.querySelector('[data-react="missed"]').getAttribute('aria-pressed')==='true'
              &&reasons.querySelectorAll('button').length===4
              &&[...reasons.querySelectorAll('button')].every(b=>b.checkVisibility());
          }),'reopening after interruption restores the saved vote and usable reasons without voting again');
        }
        await page.waitForFunction(()=>!document.getElementById('dayNudgeReact').getAnimations().length);
        await press(page,mobile,followup==='close'?'#dayNudge':'#dayNudgeReact [data-reason="not_useful"]');
        assert.deepEqual(await page.evaluate(()=>({reason:_memoryLineFor('morning nudge',_localISO()).reactionReason??null,
          dismissed:!!localStorage.getItem('day_nudge_dismissed_'+_localISO())})),
          {reason:followup==='close'?null:followup,dismissed:true},`feedback completion reached its handler (mobile=${mobile}, interrupted=${interrupt}, followup=${followup})`);
        await page.waitForFunction(()=>!document.getElementById('dayNudge').classList.contains('show')&&!document.getElementById('dayNudgeReact').classList.contains('open'),{timeout:5000});
        assert.equal(await page.evaluate(()=>_memoryLineFor('morning nudge',_localISO()).reaction),'missed');
        assert.equal(await page.evaluate(()=>_memoryLineFor('morning nudge',_localISO()).reactionReason),followup==='close'?undefined:followup);
        assert.equal((await state(page)).cached,LINE,'dismissing keeps the accepted sentence');
        assert.equal(await page.evaluate(()=>__dailyRequests.length),interrupt?0:1,'voting makes no replacement request');
        await page.reload({waitUntil:'load'});
        await page.waitForFunction(()=>_appReady&&__initialSyncSettled);
        assert.ok(await page.evaluate(()=>!!localStorage.getItem('day_nudge_dismissed_'+_localISO())&&!document.getElementById('dayNudge').classList.contains('show')),'same-day reload keeps the strip dismissed');
        assert.deepEqual(errors,[]);
      }finally{await context.close();}
    }
  }

  // Mid-motion, with animation on: every other case here reduces motion or waits for it to end,
  // so a row that left the card only while folding was never seen (BUG-203).
  for(const mobile of [false,true]){
    const {context,page,errors}=await fixture(mobile);
    try{
      await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}]);
      await resolve(page);
      await page.waitForFunction(line=>document.querySelector('#dayNudge .nudge-text')?.textContent===line,{},LINE);
      await page.waitForFunction(()=>!document.getElementById('dayNudge').getAnimations().length);
      for(const step of ['opening','closing']){
        const seen=await page.evaluate(()=>{
          const card=document.getElementById('dayNudge'),row=document.getElementById('dayNudgeReact');
          const total=()=>row.getBoundingClientRect().bottom+parseFloat(getComputedStyle(row).marginBottom)-card.getBoundingClientRect().top;
          const rest=total();card.click();
          const moves=[...card.getAnimations(),...row.getAnimations()];
          const at=ms=>{moves.forEach(move=>{move.pause();move.currentTime=ms;});
            const a=card.getBoundingClientRect(),b=row.getBoundingClientRect();
            return {gap:Math.abs(b.top-a.bottom),height:b.height,opacity:+getComputedStyle(row).opacity,
              square:getComputedStyle(card).borderBottomLeftRadius==='0px',total:total()};};
          const frames=[1,40,75,110].map(at);
          moves.forEach(move=>move.finish());
          return {rest,frames,end:total(),moving:moves.length};
        });
        assert.ok(seen.moving>0,step+' is animated');
        for(const frame of seen.frames){
          assert.ok(frame.gap<0.5&&frame.square,`${step}: the row stays joined to the card (mobile=${mobile}) `+JSON.stringify(seen));
          assert.ok(frame.total>=Math.min(seen.rest,seen.end)-0.5&&frame.total<=Math.max(seen.rest,seen.end)+0.5,`${step}: the list below never overshoots (mobile=${mobile}) `+JSON.stringify(seen));
        }
        if(step==='opening'&&!mobile){
          await page.hover('#dayNudge');
          await page.waitForFunction(()=>!document.getElementById('dayNudge').getAnimations().length);
          assert.equal(await page.$eval('#dayNudge',card=>getComputedStyle(card).borderBottomColor),'rgba(0, 0, 0, 0)','an open card draws no hover outline that leaves its buttons outside');
        }
        assert.ok(seen.frames.some(frame=>frame.height>2&&frame.opacity>0.05&&frame.opacity<0.95),step+' was checked mid-motion '+JSON.stringify(seen));
      }
      assert.deepEqual(errors,[]);
    }finally{await context.close();}
  }

  // About votes dismiss the matching strip, while About keeps its own reason flow.
  for(const mobile of [false,true]){
    for(const reaction of ['landed','missed']){
      const {context,page,errors}=await fixture(mobile);
      try{
        await resolve(page);
        await page.waitForFunction(()=>document.getElementById('dayNudge').classList.contains('visible'));
        if(!mobile&&reaction==='landed'){
          assert.ok(await page.evaluate(()=>{
            const date=_localISO();
            _memoryRecordSpokenLine('Sunday reflection','A separate fictional Sunday reading.');
            _memoryReactToLine('Sunday reflection',date,'landed');
            appMemory.spokenLines.push({surface:'morning nudge',date:'2026-10-17',text:'An older fictional reading.'});
            _memoryReactToLine('morning nudge','2026-10-17','missed');
            _memoryReactToLine('morning nudge',date,null);
            return document.getElementById('dayNudge').classList.contains('visible')
              &&!localStorage.getItem('day_nudge_dismissed_'+date);
          }),'other surfaces, dates and an absent vote do not dismiss today');
        }
        await page.waitForFunction(()=>Today.has('about-panel'));
        await press(page,mobile,'#infoBtn');
        await page.waitForFunction(()=>Today.use('sidebar').isOpen('about')&&!document.getElementById('sidebarRoot').classList.contains('entering'));
        await page.waitForFunction(()=>!document.getElementById('todayNudgeBlock').getAnimations({subtree:true}).length);
        await press(page,mobile,'#todayNudgeBlock .week-summary');
        await page.waitForFunction(()=>!document.querySelector('#todayNudgeBlock .nudge-react').getAnimations().length);
        await press(page,mobile,'#todayNudgeBlock [data-react="'+reaction+'"]');
        assert.equal(await page.evaluate(()=>_memoryLineFor('morning nudge',_localISO()).reaction),reaction,'About button saves its vote');
        await page.waitForFunction(()=>!document.getElementById('dayNudge').classList.contains('show'),{timeout:5000});
        assert.ok(await page.evaluate(()=>{
          const strip=document.getElementById('dayNudge'),tray=document.getElementById('dayNudgeReact');
          return !!localStorage.getItem('day_nudge_dismissed_'+_localISO())&&strip.inert&&tray.inert
            &&!tray.classList.contains('open')&&document.getElementById('todayNudgeBlock').contains(document.activeElement);
        }),'About vote dismisses task-list controls without stealing About focus');
        if(reaction==='missed'){
          await press(page,mobile,'#todayNudgeBlock [data-reason="already_knew"]');
          assert.equal(await page.evaluate(()=>_memoryLineFor('morning nudge',_localISO()).reactionReason),'already_knew','About reason remains usable after the strip closes');
        }
        assert.equal((await state(page)).cached,LINE);
        assert.equal(await page.evaluate(()=>__dailyRequests.length),1,'About voting makes no replacement request');
        await page.reload({waitUntil:'load'});
        await page.waitForFunction(()=>_appReady&&__initialSyncSettled);
        assert.ok(await page.evaluate(()=>!!localStorage.getItem('day_nudge_dismissed_'+_localISO())&&!document.getElementById('dayNudge').classList.contains('show')),'About vote dismissal survives reload');
        assert.deepEqual(errors,[]);
      }finally{await context.close();}
    }
  }

  // A note still on screen after midnight takes its own vote and reason, and closing it
  // does not dismiss the new day's note.
  await Promise.all([false,true].flatMap(mobile=>['strip','about'].map(async where=>{
    const {context,page,errors}=await fixture(mobile);
    try{
      await resolve(page);
      await page.waitForFunction(()=>document.getElementById('dayNudge').classList.contains('visible'));
      const root=where==='strip'?'#dayNudgeReact':'#todayNudgeBlock';
      if(where==='about'){await page.waitForFunction(()=>Today.has('about-panel'));await page.evaluate(()=>Today.use('sidebar').open('about'));}
      await press(page,mobile,where==='strip'?'#dayNudge':'#todayNudgeBlock .week-summary');
      await page.evaluate(()=>__advance(15.5*3600000));
      await press(page,mobile,root+' [data-react="missed"]');
      assert.ok(await page.evaluate(root=>document.querySelector(root+' [data-react="missed"]').classList.contains('on'),root),'the tapped vote shows as selected');
      await press(page,mobile,root+' [data-reason="already_knew"]');
      assert.deepEqual(await page.evaluate(()=>({today:_localISO(),dismissed:!!localStorage.getItem('day_nudge_dismissed_'+_localISO()),
        votes:appMemory.spokenLines.map(l=>[l.date,l.reaction,l.reactionReason])})),
        {today:'2026-10-19',dismissed:false,votes:[['2026-10-18','missed','already_knew']]},`vote after midnight (${where}, mobile=${mobile})`);
      assert.deepEqual(errors,[]);
    }finally{await context.close();}
  })));
  console.log('  ✓ a note left open past midnight keeps its vote and reason; the new day is not dismissed');
  // Natural generation consumes persisted reactions; a vote never rewrites today.
  for (const mobile of [false, true]) {
    const { context, page, errors } = await fixture(mobile, mobile ? {} : { feedbackHelper:'slow' });
    try {
      await resolve(page);
      initialMemory=await page.evaluate(()=>JSON.parse(localStorage.getItem('today_memory')));
      await page.waitForFunction(line => document.querySelector('#dayNudge .nudge-text')?.textContent === line, {}, LINE);
      await page.click('#dayNudge');
      await page.waitForFunction(() => !document.getElementById('dayNudgeReact').getAnimations().length);
      await page.click('#dayNudgeReact [data-react="landed"]');
      await page.waitForFunction(() => !document.getElementById('dayNudge').classList.contains('show')&&!document.getElementById('dayNudgeReact').classList.contains('open'),{timeout:5000});
      assert.equal(await page.evaluate(() => __dailyRequests.length), 1, 'voting does not request a replacement');
      assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('today_memory')).spokenLines.find(r => r.surface === 'morning nudge').reaction), 'landed');
      assert.equal((await state(page)).cached, LINE, 'an accepted sentence survives its vote');
      await page.evaluate(line => {sessionStorage.setItem('feedback_fixture_reply',line);__advance(86400000);},LINE);
      await page.reload({waitUntil:'load'});
      await page.waitForFunction(() => _appReady && __initialSyncSettled && __dailyRequests.length === 1);
      const request = () => page.evaluate(() => __dailyRequests[0].body.messages[0].content);
      let sent = await request();
      assert.ok(sent.includes('Recent morning lines the person marked "landed":\n- '+LINE), 'next morning automatically labels the saved positive');
      assert.ok(sent.includes('Use recent feedback to vary the angle') && !sent.includes('A missed reading does not reject its task'), 'recent misses guide wording rather than excluding a topic');
      await resolve(page);
      // A newer revision from another device is adopted through the real merge path.
      await page.evaluate(() => {
        const previous=appMemory.spokenLines.find(r=>r.surface==='morning nudge'&&r.date==='2026-10-18');
        mergeRemoteData({manual_tasks:manualTasks,done_ids:[...doneIds],deleted_ids:[],unchecked_ids:[],checked_ids:[],soon_tasks:[],past_tasks:[],habits:[],
          memory:{spokenLines:[{...previous,reaction:'missed',reactedAt:new Date(Date.now()+1000).toISOString()}]}});
      });
      assert.equal(await page.evaluate(() => __dailyRequests.length), 1, 'synced revision does not regenerate an accepted line');
      const alternate = 'Choosing the narrow shelf still leaves you room to sort the smaller items.';
      await page.evaluate(line => {sessionStorage.setItem('feedback_fixture_reply',line);__advance(86400000);},alternate);
      await page.reload({waitUntil:'load'});
      await page.waitForFunction(() => _appReady && __initialSyncSettled && __dailyRequests.length === 1);
      sent = await request();
      assert.ok(sent.includes('Recent morning lines the person marked "not really":\n- '+LINE), 'a synced revision steers the next generation');
      assert.ok(!sent.includes('Recent morning lines the person marked "landed":'), 'the former positive is not retained as a positive');
      await resolve(page,alternate);
      await page.evaluate(() => {
        const previous=appMemory.spokenLines.find(r=>r.surface==='morning nudge'&&r.date==='2026-10-18');
        const cleared={...previous,reactedAt:new Date(Date.now()+1000).toISOString()};delete cleared.reaction;
        mergeRemoteData({manual_tasks:manualTasks,done_ids:[...doneIds],deleted_ids:[],unchecked_ids:[],checked_ids:[],soon_tasks:[],past_tasks:[],habits:[],memory:{spokenLines:[cleared]}});
      });
      assert.equal(await page.evaluate(() => __dailyRequests.length), 1);
      await page.evaluate(() => __advance(86400000));
      await page.reload({waitUntil:'load'});
      await page.waitForFunction(() => _appReady && __initialSyncSettled && __dailyRequests.length === 1);
      sent = await request();
      assert.ok(!sent.includes('Recent morning lines the person marked'), 'a newer cleared vote disappears from both labelled groups');
      await resolve(page,alternate);
      assert.deepEqual(errors,[]);
      console.log(`  ✓ ${mobile?'mobile':'desktop'} automatic feedback cycle: vote, next day, synced revision and clear; accepted lines retained`);
    } finally { await context.close(); }
  }
  for (const feedbackHelper of ['missing','hanging','broken']) {
    const memory={...initialMemory,spokenLines:[
      ...['2026-10-17','2026-10-16','2026-10-15'].map((date,i)=>({surface:'morning nudge',date,text:'Fictional miss '+i,reaction:'missed'})),
      {surface:'morning nudge',date:'2026-10-17',text:'Fictional landed reading',reaction:'landed'},
    ]};
    const {context,page,errors}=await fixture(false,{feedbackHelper,seed:{today_memory:JSON.stringify(memory)}});
    try {
      await resolve(page);
      await page.waitForFunction(line=>localStorage.getItem('day_nudge_ai_'+_localISO())===line,{},LINE);
      assert.equal(await page.evaluate(()=>__dailyRequests.length),1,'helper failure does not add an AI call');
      const sent=await page.evaluate(()=>__dailyRequests[0].body.messages[0].content);
      const misses=sent.split('Recent morning lines the person marked "not really":\n')[1]?.split('\n\n')[0] || '';
      for(let i=0;i<3;i++)assert.ok(misses.includes('Fictional miss '+i),'fallback retains the legacy recent misses');
      assert.ok(!sent.includes('Recent morning lines the person marked "landed":'),'unavailable helper uses the legacy context');
      assert.deepEqual(errors,[]);
      console.log(`  ✓ ${feedbackHelper} feedback helper: ordinary generation survives`);
    } finally {await context.close();}
  }
  console.log('Automatic nudge feedback cycle and helper-failure checks passed. Fictional data; no live model calls.');
} finally {
  if(browser) await browser.close();
  await new Promise(resolve=>server.close(resolve));
}
