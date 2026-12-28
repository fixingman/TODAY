import { waitForFonts, installFixtureClock, waitForAppReady } from './browser-fixture.mjs';
import { chromePath, launchBrowser } from './test-browser.mjs';
// TODAY — focus mode module regression test
//
// Tests: mobile guard, desktop exports, task click opens timer, session persist,
//        space-to-pause, escape-to-close, _focusOnCheck (no-session + active-session),
//        session restore, _focusReanchor no-throw, Document PiP lifecycle, static wiring.
//
// Run from repo root:
//   node scripts/focus-test.mjs --pre-extraction
//   node scripts/focus-test.mjs

import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = await chromePath();
const PRE_EXTRACTION = process.argv.includes('--pre-extraction');
const MIME = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json',
  '.png':'image/png', '.woff2':'font/woff2', '.css':'text/css' };


const server = createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path === '/') path = '/index.html';
  try {
    const body = await readFile(join(ROOT, path));
    res.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(resolve => server.listen(0, resolve));
const URL_BASE = `http://localhost:${server.address().port}`;

let browser;
const ok   = msg => console.log('  ✓ ' + msg);
const fail = async (label, detail) => {
  console.error('✗ FAIL — ' + label);
  if (detail !== undefined) console.error(JSON.stringify(detail, null, 2));
  if (browser) await browser.close();
  server.close();
  process.exit(1);
};
const expectAll = async (label, result) => {
  const failed = Object.entries(result).filter(([, v]) => !v);
  if (failed.length) await fail(label, result);
};

// Hardware media predicates need the same explicit input model in JS and CSS.
// Launch flags and CDP media emulation do not reliably override native hover.
browser = await launchBrowser({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-first-run', '--disable-extensions'],
});

// openPage — emulates a desktop (hover:hover) or mobile (no hover) environment.
// Seeds localStorage with a single manual task so the task list renders.
// Page start-up on a shared CI runner can pass 15 s under load (dev CI 48652220439,
// the 21st page in a loop); 30 s still fails a real start-up stall.
const STARTUP_MS = 30000;
async function openPage({ hoverHover = true, extraSeed = {}, pip = false, nativeTouch = false, clock } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900, hasTouch: nativeTouch });
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  if (clock !== undefined) await installFixtureClock(page, clock);
  await page.evaluateOnNewDocument(({ seed, hoverHover, pip }) => {
    // Stub matchMedia so the hover:hover guard is deterministic in headless Chrome.
    const _orig = window.matchMedia.bind(window);
    window.__focusNativeHover = _orig('(hover: hover)').matches;
    window.matchMedia = (query) => {
      const hardware={'(hover: hover)':hoverHover,'(hover: none)':!hoverHover,'(pointer: fine)':hoverHover,'(pointer: coarse)':!hoverHover,'(pointer: none)':false};
      if (Object.hasOwn(hardware,query)) {
        return { matches: hardware[query], media: query,
          addEventListener: () => {}, removeEventListener: () => {},
          addListener: () => {}, removeListener: () => {},
          dispatchEvent: () => false, onchange: null };
      }
      return _orig(query);
    };
    if (pip) {
      const state = window.__focusPipTest = {
        requests: [],
        windows: [],
        openerFocusCalls: 0,
      };
      let visibility = 'visible';
      Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        get: () => visibility,
      });
      Object.defineProperty(document, 'hidden', {
        configurable: true,
        get: () => visibility === 'hidden',
      });
      state.setVisibility = value => {
        visibility = value;
        document.dispatchEvent(new Event('visibilitychange'));
      };
      window.focus = () => { state.openerFocusCalls++; };
      Object.defineProperty(window, 'documentPictureInPicture', {
        configurable: true,
        value: {
          requestWindow: async options => {
            state.requests.push(options);
            const listeners = {};
            const pipDocument = document.implementation.createHTMLDocument('TODAY');
            const pipWindow = {
              document: pipDocument,
              closed: false,
              addEventListener(type, fn) { (listeners[type] ||= []).push(fn); },
              requestAnimationFrame(fn) { return window.requestAnimationFrame(fn); },
              cancelAnimationFrame(id) { window.cancelAnimationFrame(id); },
              close() {
                if (this.closed) return;
                this.closed = true;
                (listeners.pagehide || []).forEach(fn => fn());
              },
            };
            state.windows.push(pipWindow);
            return pipWindow;
          },
        },
      });
    }
    localStorage.clear();
    localStorage.setItem('splash_shown_at', String(Date.now()));
    localStorage.setItem('today_manual', JSON.stringify([
      { id: 'manual_t1', text: 'Write the tests', addedAt: '' }
    ]));
    for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, v);
  }, { seed: extraSeed, hoverHover, pip });
  await page.goto(URL_BASE, { waitUntil: 'domcontentloaded', timeout: STARTUP_MS });
  await waitForFonts(page);
  // Change only hardware predicates in this test page's real stylesheet rules.
  // Width, motion, selectors and declarations remain production CSS.
  const input = await page.evaluate(hoverHover=>{
    const probe=document.createElement('style');
    probe.textContent='@media (hover: hover) and (pointer: fine) {:root {--focus-fixture-desktop: 1}} @media (hover: none) {:root {--focus-fixture-touch: 1}}';
    document.head.append(probe);
    let mapped=0;const before=[],after=[];
    function visit(rules){for(const rule of rules){
      if(rule.type===CSSRule.STYLE_RULE)before.push(rule.cssText);
      if(rule.type===CSSRule.MEDIA_RULE)rule.media.mediaText=rule.conditionText.replace(/\((hover|pointer):\s*(hover|none|fine|coarse)\)/g,(_,kind,value)=>{
        mapped++;const matches=kind==='hover'?(value==='hover'?hoverHover:!hoverHover):(value==='fine'?hoverHover:value==='coarse'?!hoverHover:false);
        return matches?'(min-width: 0px)':'(max-width: 0px)';
      });
      if(rule.cssRules)visit(rule.cssRules);
      if(rule.type===CSSRule.STYLE_RULE)after.push(rule.cssText);
    }}
    for(const sheet of document.styleSheets)visit(sheet.cssRules);
    const style=getComputedStyle(document.documentElement);
    return {mapped:mapped>2,intact:JSON.stringify(before)===JSON.stringify(after),
      desktop:style.getPropertyValue('--focus-fixture-desktop').trim()===(hoverHover?'1':''),
      touch:style.getPropertyValue('--focus-fixture-touch').trim()===(hoverHover?'':'1')};
  },hoverHover);
  await expectAll('JS/CSS input fixture agrees without changing declarations',input);
  if (hoverHover) {
    await waitForAppReady(page, { timeout: STARTUP_MS, label: 'Focus fixture',
      ready: () => typeof window._focusOnCheck === 'function' &&
            typeof window._tryRestoreFocusSession === 'function' &&
            typeof window._focusReanchor === 'function' &&
            !!document.getElementById('addTaskBar') });
  } else {
    await waitForAppReady(page, { timeout: STARTUP_MS, label: 'Focus touch fixture',
      ready: () => !!document.getElementById('addTaskBar') });
  }
  await page.evaluate(() => {
    window.dropboxBackup          = () => {};
    window.dropboxAutoSave        = () => {};
    window._haptic                = () => {};
    window.playStartSound         = () => {};
    window.playResumeSound        = () => {};
    window.playChime              = () => {};
    window._primeAudio            = () => {};
    window._saveManual            = () => {};
    window._saveHabits            = () => {};
    window._memoryOnFocusComplete = () => {};
    window.updateStats            = () => {};
    window._markTrelloActive      = () => {};
  });
  return { page, errors };
}

try {
  if (PRE_EXTRACTION) {
    const src = await readFile(join(ROOT, 'index.html'), 'utf8');
    await expectAll('pre-extraction baseline', {
      focusIIFEInline: src.includes('// FOCUS MODE (Pomodoro)'),
      noModule:        !existsSync(join(ROOT, 'assets/focus.js')),
    });
    ok('pre-extraction: focus IIFE inline; assets/focus.js absent');
    console.log('\nFocus tests passed (pre-extraction baseline, 1 check).');
  } else {
    // 1. Mobile guard — exports absent on hover:none devices.
    {
      const { page, errors } = await openPage({ hoverHover: false });
      const r = await page.evaluate(() => ({
        noFocusOnCheck:        typeof window._focusOnCheck === 'undefined',
        noTryRestore:          typeof window._tryRestoreFocusSession === 'undefined',
        noReanchor:            typeof window._focusReanchor === 'undefined',
      }));
      await expectAll('mobile guard', { ...r, noErrors: !errors.length });
      ok('mobile guard: focus exports absent on hover:none');
      await page.close();
    }

    // 2. Desktop — all three exports defined.
    {
      const { page, errors } = await openPage();
      const r = await page.evaluate(() => ({
        hasFocusOnCheck: typeof window._focusOnCheck === 'function',
        hasTryRestore:   typeof window._tryRestoreFocusSession === 'function',
        hasReanchor:     typeof window._focusReanchor === 'function',
      }));
      await expectAll('desktop exports', { ...r, noErrors: !errors.length });
      ok('desktop exports: _focusOnCheck, _tryRestoreFocusSession, _focusReanchor all defined');
      await page.close();
    }

    // BUG-pomodoro-line-breaks: a session count, hover or Focus never moves a word of the title.
    {
      const { page, errors } = await openPage();
      const r = await page.evaluate(async () => {
        manualTasks = ['Reply to Nora about the lease and ask', 'Wash the winter duvet and the pillows too', 'Hours for the tile shop near the old station']
          .map((text, i) => ({ id: 'manual_wrap' + i, text }));
        Today.use('connections').renderManual();
        const list = document.getElementById('manualList');
        const words = () => [...list.querySelectorAll('.task .task-text')].map(el => {
          const node = el.firstChild, top = el.getBoundingClientRect().top;
          return [...node.data.matchAll(/\S+/g)].map(m => { const r = document.createRange(); r.setStart(node, m.index); r.setEnd(node, m.index + m[0].length);
            const box = r.getBoundingClientRect(); return Math.round(box.left) + ',' + Math.round(box.top - top); }).join(' ');
        }).join('|');
        let moved = 0, layouts = new Set(), overlap = 0, untidy = 0;
        for (let width = 300; width <= 620; width += 10) {
          list.style.width = width + 'px';
          list.querySelectorAll('.session-count').forEach(el => { el.textContent = ''; el.classList.remove('has-sessions'); });
          const before = words(); layouts.add(before);
          list.querySelectorAll('.session-count').forEach(el => { el.textContent = '12 🍅'; el.classList.add('has-sessions'); });
          if (words() !== before) moved++;
          list.querySelectorAll('.task').forEach(row => {
            const count = row.querySelector('.session-count').getBoundingClientRect(), text = document.createRange();
            text.selectNodeContents(row.querySelector('.task-text').firstChild);
            const copy = row.querySelector('.task-copy').getBoundingClientRect(), mid = b => (b.top + b.bottom) / 2, first = mid(text.getClientRects()[0]);
            if (count.width && (copy.left - count.right < 6 || [copy, count].some(b => Math.abs(mid(b) - first) > 1))) untidy++;
            if ([...text.getClientRects()].some(b => b.right > count.left) || count.right > row.querySelector('.task-delete').getBoundingClientRect().right) overlap++;
          });
          document.body.classList.add('focusing'); list.firstElementChild.classList.add('focused');
          if (words() !== before) moved++;
          document.body.classList.remove('focusing'); list.firstElementChild.classList.remove('focused');
        }
        return { still: moved === 0, clear: overlap === 0, copyLevelAndApart: untidy === 0, wrapped: layouts.size > 3 };
      });
      await expectAll('titles keep their line breaks', { ...r, noErrors: !errors.length });
      ok('a Pomodoro count or Focus never changes where a task title breaks');
      await page.close();
    }

    // Completed and partial focus progress must queue sync without another task edit.
    {
      // Keep both synthetic sessions on one day; rollover has separate coverage.
      const { page, errors } = await openPage({clock:new Date(2026,9,24,12).getTime()});
      await page.evaluate(() => {
        window.__focusSaves = [];
        localStorage.removeItem('last_local_change');
        window.dropboxAutoSave = () => window.__focusSaves.push({
          sessions:manualTasks[0].focusSessions || 0,
          minutes:Number(localStorage.getItem('stat_focus_mins_today') || 0),
          changed:!!localStorage.getItem('last_local_change'),
        });
      });
      await page.click('.task[data-taskid="manual_t1"] .task-text');
      await page.waitForSelector('.focus-timer.open', { visible:true });
      const completed = await page.evaluate(() => {
        const original = Date.now;
        const now = original();
        Date.now = () => now + 1501000;
        try { document.dispatchEvent(new Event('visibilitychange')); }
        finally { Date.now = original; }
        return window.__focusSaves.some(s => s.sessions === 1 && s.minutes === 25 && s.changed);
      });
      await expectAll('completed focus queues sync', { completed, noErrors:!errors.length });
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('.focus-timer.open'));
      await page.click('.task[data-taskid="manual_t1"] .task-text');
      await page.waitForSelector('.focus-timer.open', { visible:true });
      await page.evaluate(() => {
        window.__focusSaves = [];
        localStorage.removeItem('last_local_change');
        const original = Date.now;
        const now = original();
        Date.now = () => now + 61000;
        try { document.dispatchEvent(new Event('visibilitychange')); }
        finally { Date.now = original; }
      });
      await page.keyboard.press('Escape');
      const partial = await page.evaluate(() => window.__focusSaves.some(s => s.sessions === 1 && s.minutes === 26 && s.changed));
      if (!partial) console.error('Partial focus fixture state:', await page.evaluate(() => ({
        saves:window.__focusSaves, minutes:localStorage.getItem('stat_focus_mins_today'),
        date:localStorage.getItem('stat_focus_mins_date'), day:_getAppDay(),
        session:localStorage.getItem('today_focus_session'), timer:document.querySelector('.focus-timer')?.textContent,
        active:window._focusUIActive,
      })));
      await expectAll('partial focus queues sync', { partial, noErrors:!errors.length });
      ok('completed and partial sessions queue Dropbox sync and mark an offline change without another edit');
      await page.close();
    }

    // 3. Task click opens timer UI (.focus-timer.open).
    {
      const { page, errors } = await openPage();
      await page.click('.task-text');
      await page.waitForFunction(
        () => document.querySelector('.focus-timer.open') !== null,
        { timeout: 3000 }
      );
      const r = await page.evaluate(() => ({
        timerOpen: !!document.querySelector('.focus-timer.open'),
      }));
      if (errors.length) await fail('task click opens timer — browser errors', errors);
      await expectAll('task click opens timer', { ...r, noErrors: !errors.length });
      ok('task click opens timer: .focus-timer.open present');
      await page.close();
    }

    // 3b. BUG-098: the header is pinned for the lock and released on exit, and the
    //     chrome around the task recedes while the add bar stays crisp.
    {
      const { page, errors } = await openPage();
      await page.click('.task-text');
      await page.waitForFunction(
        () => document.querySelector('.focus-timer.open') !== null,
        { timeout: 3000 }
      );
      // The CSS opacity recede transition takes 120ms; wait for it to settle
      // before sampling — especially important on headless Linux where frame
      // timing differs from macOS.
      await page.waitForFunction(
        () => parseFloat(getComputedStyle(document.getElementById('sticky-header')).opacity) < 0.2,
        { timeout: 500 }
      );
      // Blurred chrome is out of reach: header controls are inert; capture stays usable.
      const reach = await page.evaluate(() => ({
        headerInert: ['#todayLogo','#habitsBtn','#infoBtn'].every(sel => !document.querySelector(sel) || !!document.querySelector(sel).closest('[inert]')),
        captureUsable: !document.getElementById('newTask').closest('[inert]'),
      }));
      await expectAll('Focus keeps blurred chrome out of reach', reach);
      const on = await page.evaluate(() => {
        const hdr = document.getElementById('sticky-header');
        const bar = document.getElementById('addTaskBar');
        return {
          bodyLocked:     document.body.classList.contains('focus-locked'),
          bodyFixed:      document.body.style.position === 'fixed',
          headerPinned:   getComputedStyle(hdr).position === 'fixed',
          headerAtTop:    Math.abs(hdr.getBoundingClientRect().top) < 1,
          bodyPadded:     Math.abs(parseFloat(document.body.style.paddingTop) - hdr.getBoundingClientRect().height) < 1,
          headerReceded:  parseFloat(getComputedStyle(hdr).opacity) < 0.2,
          headerBlurred:  getComputedStyle(hdr).filter.includes('blur'),
          headerClickable: getComputedStyle(hdr).pointerEvents !== 'none',
          addBarCrisp:    getComputedStyle(bar).filter === 'none' && parseFloat(getComputedStyle(bar).opacity) === 1,
        };
      });
      await page.keyboard.press('Escape');
      await page.waitForFunction(
        () => !document.body.classList.contains('focus-locked') && document.body.style.position === '',
        { timeout: 3000 }
      );
      const off = await page.evaluate(() => {
        const hdr = document.getElementById('sticky-header');
        return {
          bodyUnlocked:   !document.body.classList.contains('focus-locked'),
          bodyUnpadded:   document.body.style.paddingTop === '',
          headerSticky:   getComputedStyle(hdr).position === 'sticky',
        };
      });
      await expectAll('BUG-098 header pin + chrome recede', { ...on, ...off, noErrors: !errors.length });
      ok('BUG-098: header pinned, receded and clickable during focus; add bar crisp; everything released on exit');
      await page.close();
    }

    // BUG-160: focusing a Today task with a sidebar open locks that sidebar too —
    // inert (no clicks or scroll) and blurred — and releases it on exit.
    {
      const { page, errors } = await openPage();
      await page.evaluate(() => Today.use('sidebar').open('habits'));
      await page.waitForFunction(() => !document.getElementById('sidebarRoot').hidden);
      await page.click('#manualList .task-text');
      await page.waitForFunction(() => document.querySelector('.focus-timer.open') !== null, { timeout: 3000 });
      const during = await page.evaluate(() => {
        const root = document.getElementById('sidebarRoot');
        return { sidebarInert: !!root.closest('[inert]'), sidebarBlurred: root.classList.contains('focusing') };
      });
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.body.classList.contains('focus-locked'), { timeout: 3000 });
      await page.waitForFunction(() => !document.getElementById('sidebarRoot').closest('[inert]'), { timeout: 3000 });
      const after = await page.evaluate(() => ({ sidebarReleased: !document.getElementById('sidebarRoot').classList.contains('focusing') }));
      await expectAll('BUG-160 sidebar locked during Focus', { ...during, ...after, noErrors: !errors.length });
      ok('BUG-160: an open sidebar is inert and blurred during Focus on a Today task, released on exit');
      await page.close();
    }

    // BUG-151 follow-up: the header must dim before blurring. SVG reference
    // filters snap on instead of interpolating, creating a bright hazy logo.
    {
      const {page,errors}=await openPage();
      await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}]);
      await page.click('.task-text');
      const transition=await page.evaluate(async()=>{
        const header=document.getElementById('sticky-header');
        const animations=header.getAnimations();
        animations.forEach(a=>a.pause());
        const samples=[];
        for(const time of [0,60,120,150,180]){
          animations.forEach(a=>a.currentTime=time);
          await new Promise(resolve=>requestAnimationFrame(resolve));
          const style=getComputedStyle(header);
          samples.push({time,opacity:Number(style.opacity),filter:style.filter});
        }
        animations.forEach(a=>a.play());
        return {hasBlurTransition:animations.some(a=>a.transitionProperty==='filter'),samples};
      });
      await mkdir(join(ROOT,'.context/ci-test-results/focus-header'),{recursive:true});
      await writeFile(join(ROOT,'.context/ci-test-results/focus-header/blur-sequence.json'),JSON.stringify(transition,null,2));
      const blur=sample=>Number(sample.filter.match(/blur\(([\d.]+)px\)/)?.[1]||0);
      await expectAll('Header dims before its blur grows',{
        animated:transition.hasBlurTransition,
        clearWhileFading:transition.samples.filter(s=>s.time<=120).every(s=>blur(s)<0.01&&!s.filter.includes('url(')),
        dimBeforeBlur:transition.samples.find(s=>s.time===120).opacity<0.1,
        gradualBlur:blur(transition.samples[3])>0&&blur(transition.samples[3])<6,
        settledBlur:Math.abs(blur(transition.samples[4])-6)<0.01,
        noErrors:!errors.length,
      });
      await page.keyboard.press('Escape');
      await page.close();
    }

    // Locking focus may soften the header, but cannot reflow its logo/navigation.
    for(const {docked,width,deep,count=42} of [{docked:false,width:1280},...[736,1024,1440].map(width=>({docked:true,width})),{docked:false,width:1280,deep:true},{docked:true,width:1024,deep:true},... [false,true].map(docked=>({docked,width:1280,deep:true,count:120}))]) {
      const {page,errors}=await openPage(deep?{extraSeed:{today_manual:JSON.stringify(Array.from({length:count},(_,i)=>({id:'manual_motion_'+i,text:'Fictional focus task number '+i})))}}:{});
      await page.setViewport({width,height:900});
      await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}]);
      if(docked){
        await page.click('#trelloBtn');
        await page.waitForFunction(()=>document.body.classList.contains('ex-open')&&document.getElementById('sidebarRoot')&&!document.getElementById('sidebarRoot').hidden);
        await page.waitForFunction(()=>Math.abs(parseFloat(getComputedStyle(document.body).paddingRight)-document.getElementById('sidebarRoot').getBoundingClientRect().width)<1&&!document.body.getAnimations().some(a=>a.playState==='running'));
      }
      const target=deep?`.task[data-taskid="manual_motion_${count===120?88:28}"] .task-text`:'.task-text';
      if(deep){
        await page.$eval(target,node=>scrollBy(0,node.getBoundingClientRect().top-(innerHeight-180)));
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      }
      for(const phase of ['entry','exit']){
        await page.evaluate(phase=>{
          const rects=()=>Object.fromEntries(['sticky-header','todayLogo','infoBtn','habitsBtn','trelloBtn'].map(id=>{const r=document.getElementById(id).getBoundingClientRect();return [id,{x:r.x,y:r.y,width:r.width,height:r.height}];}));
          // Native click preparation can scroll before dispatch. Compare Focus against
          // the geometry at its actual input event, before application handlers run.
          window.__headerMotion={prepared:rects(),before:null,frames:[],done:false,lockedScroll:0};
          document.addEventListener(phase==='entry'?'click':'keydown',event=>{
            if(phase==='entry')window.__focusInputOrigin={scroll:scrollY,top:event.target.closest('.task,.habit').getBoundingClientRect().top};
            __headerMotion.origin=window.__focusInputOrigin;
            __headerMotion.before=rects();
            __headerMotion.lockedScroll=Math.abs(parseInt(document.body.style.top||'0'));
            const start=performance.now();
            function sample(){__headerMotion.frames.push({ms:performance.now()-start,rects:rects(),paint:Object.fromEntries(['sticky-header','todayLogo','infoBtn','habitsBtn','trelloBtn'].map(id=>[id,getComputedStyle(document.getElementById(id)).visibility])),filter:getComputedStyle(document.getElementById('sticky-header')).filter});if(performance.now()-start<550)requestAnimationFrame(sample);else __headerMotion.done=true;}
            requestAnimationFrame(sample);
          },{once:true,capture:true});
        },phase);
        if(phase==='entry')await page.click(target);else await page.keyboard.press('Escape');
        await page.waitForFunction(()=>window.__headerMotion.done);
        const motion=await page.evaluate(()=>__headerMotion);
        await mkdir(join(ROOT,'.context/ci-test-results/focus-header'),{recursive:true});
        await writeFile(join(ROOT,`.context/ci-test-results/focus-header/${docked?'docked':'closed'}-${width}-${deep?'scrolled-'+count+'-':''}${phase}.json`),JSON.stringify(motion,null,2));
        const drift=motion.frames.flatMap(frame=>Object.entries(frame.rects).flatMap(([id,r])=>Object.entries(r).filter(([axis])=>!(deep&&phase==='exit'&&axis==='y')).map(([axis,value])=>({id,axis,delta:Math.abs(value-motion.before[id][axis]),ms:frame.ms})))).sort((a,b)=>b.delta-a.delta)[0];
        if(drift.delta>1)await fail(`Focus ${phase} keeps header geometry (${docked?'docked':'closed'}, ${width}px${deep?', scrolled list':''})`,drift);
        if(deep){
          if(count===120&&phase==='entry'&&motion.before['sticky-header'].y+motion.before['sticky-header'].height>0)await fail('Long-list fixture requires the whole header offscreen');
          for(const id of ['todayLogo','infoBtn','habitsBtn','trelloBtn']){
            const before=motion.before[id];
            if(before.y+before.height<=0&&motion.frames.some(f=>f.filter!=='none'&&f.paint[id]==='visible'))await fail('Focus cannot paint an offscreen logo/control into its blur layer',{id,width,docked,count,phase});
          }
          const header=motion.before['sticky-header'];
          if(phase==='entry'&&header.y+header.height<=0&&motion.frames.some(f=>f.filter!=='none'))await fail('Fully offscreen header never creates a blur layer',{width,docked,count});
        }
        if(deep&&phase==='exit'){
          // Unlock restores the nudged document scroll position. Offscreen chrome
          // may move farther out of view; it must never flash back into view.
          for(const id of ['todayLogo','infoBtn','habitsBtn','trelloBtn']){
            const before=motion.before[id];
            if(before.y+before.height<=0&&motion.frames.some(f=>f.rects[id].y+f.rects[id].height>0))await fail('Unlock cannot reveal offscreen chrome',{id,width,docked});
          }
          const restored=await page.$eval(target,node=>({scroll:scrollY,bodyTop:document.body.style.top,position:document.body.style.position,taskTop:node.closest('.task,.habit').getBoundingClientRect().top,timerHidden:document.querySelector('.focus-timer')?.hidden}));
          // Focus may correct the scroll offset to preserve the original task anchor.
          // Assert that visible result, not the pre-correction window scroll number.
          const expectedTop=motion.origin.top-(motion.lockedScroll-motion.origin.scroll);
          if(Math.abs(restored.taskTop-expectedTop)>2||restored.position==='fixed'||restored.bodyTop||!restored.timerHidden)await fail('Unlock restores the nudged task position',{width,docked,expectedTop,lockedScroll:motion.lockedScroll,actual:restored});
        }
        if(phase==='exit'&&await page.$('[data-focus-outside]'))await fail('Focus exit restores normal header painting');
        await expectAll('Focus '+phase+' state',{expectedLock:await page.evaluate(phase=>document.body.classList.contains('focus-locked')===(phase==='entry'),phase),noErrors:!errors.length});
        if(docked)await expectAll('Focus keeps Explore open',{stillOpen:await page.$eval('#sidebarRoot',node=>!node.hidden)});
      }
      if(deep&&count===42){
        await page.$eval(target,node=>scrollBy(0,node.getBoundingClientRect().top-(innerHeight-180)));
        await page.click(target);
        await page.keyboard.press('Escape');
        // Where the exit restores the scroll decides whether the logo is off screen at re-entry
        // (1280px: fully above) or partly visible (1024px docked: header 24px above the top). Off-screen
        // chrome must stay unpainted; visible chrome must not move (BUG-151). Both are the real invariant.
        const beforeLogo=await page.evaluate(()=>{window.__closingHeaderPaint=Promise.all(document.getElementById('sticky-header').getAnimations().map(a=>a.finished.catch(()=>{})));return document.getElementById('todayLogo').getBoundingClientRect().bottom;});
        await page.click(target);
        await page.evaluate(async()=>{await __closingHeaderPaint;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));});
        const reentry=await page.evaluate(()=>{const logo=document.getElementById('todayLogo');return {locked:document.body.classList.contains('focus-locked'),bottom:logo.getBoundingClientRect().bottom,unpainted:getComputedStyle(logo).visibility==='hidden'};});
        await expectAll('An older exit cannot expose the new Focus header',beforeLogo<=0
          ?{locked:reentry.locked,offscreenStaysHidden:reentry.bottom<=0||reentry.unpainted}
          :{locked:reentry.locked,visibleLogoHoldsStill:Math.abs(reentry.bottom-beforeLogo)<1});
        await page.keyboard.press('Escape');
        await page.waitForFunction(()=>!document.querySelector('[data-focus-outside]'));
      }
      await page.close();
    }
    ok('Focus entrance preserves header geometry and excludes offscreen chrome from blur, including long lists and rapid re-entry');

    // 3c. Focus starts as an outward row wave, derived from existing motion tokens.
    {
      const { page, errors } = await openPage();
      await page.evaluate(() => {
        const list = document.getElementById('manualList');
        const first = list.querySelector('.task[data-taskid="manual_t1"]');
        ['manual_t2', 'manual_t3'].forEach((id, index) => {
          const row = first.cloneNode(true);
          row.dataset.taskid = id;
          row.querySelector('.task-text').textContent = index ? 'Third task' : 'Second task';
          list.appendChild(row);
        });
        const hidden = first.cloneNode(true);
        hidden.dataset.taskid = 'manual_hidden';
        hidden.style.display = 'none';
        hidden.querySelector('.task-text').textContent = 'Hidden task';
        list.appendChild(hidden);
      });
      await page.click('.task-text');
      const on = await page.evaluate(() => {
        const rows = [...document.querySelectorAll('#manualList .task:not(.focused)')]
          .filter(row => row.getClientRects().length);
        const delays = rows.map(row => parseFloat(row.style.getPropertyValue('--focus-wave-delay')));
        return {
          twoRecedingRows: delays.length === 2,
          nearestStartsFirst: delays[0] === 0 && delays[1] > delays[0],
          farthestUsesFastToken: delays[1] === _motionDuration('--dur-fast'),
          cssUsesWaveDelay: getComputedStyle(rows[1]).transitionDelay.includes((delays[1] / 1000) + 's'),
          hiddenRowIgnored: !document.querySelector('[data-taskid="manual_hidden"]')
            .style.getPropertyValue('--focus-wave-delay'),
        };
      });
      await page.keyboard.press('Escape');
      await new Promise(resolve => setTimeout(resolve, 600));
      const cleared = await page.evaluate(() => ({
        waveCleared: ![...document.querySelectorAll('.task,.habit')]
          .some(row => row.style.getPropertyValue('--focus-wave-delay')),
      }));
      await expectAll('focus outward wave', { ...on, ...cleared, noErrors: !errors.length });
      ok('focus entry: nearby rows recede before farther rows on the existing fast/out easing clock');
      await page.close();
    }

    // 3d. Reduced motion keeps the focus state change immediate and unstaggered.
    {
      const { page, errors } = await openPage();
      const r = await page.evaluate(() => {
        const list = document.getElementById('manualList');
        const first = list.querySelector('.task[data-taskid="manual_t1"]');
        const second = first.cloneNode(true);
        second.dataset.taskid = 'manual_t2';
        second.querySelector('.task-text').textContent = 'Second task';
        list.appendChild(second);
        const original = window.matchMedia;
        window.matchMedia = query => query === '(prefers-reduced-motion: reduce)'
          ? { matches: true, media: query }
          : original.call(window, query);
        first.querySelector('.task-text').click();
        return {
          focusStarted: document.getElementById('main-app').classList.contains('focusing'),
          noWaveDelay: !second.style.getPropertyValue('--focus-wave-delay'),
        };
      });
      await expectAll('focus wave reduced motion', { ...r, noErrors: !errors.length });
      ok('focus entry: reduced motion skips the outward stagger');
      await page.close();
    }

    // 4. Session persisted to localStorage on timer open.
    {
      const { page, errors } = await openPage();
      await page.click('.task-text');
      await page.waitForFunction(
        () => document.querySelector('.focus-timer.open') !== null,
        { timeout: 3000 }
      );
      const r = await page.evaluate(() => {
        const raw = localStorage.getItem('today_focus_session');
        if (!raw) return { sessionSaved: false };
        const s = JSON.parse(raw);
        return { sessionSaved: s.taskId === 'manual_t1' && typeof s.rem === 'number' };
      });
      await expectAll('session saved on open', { ...r, noErrors: !errors.length });
      ok('session saved: today_focus_session written with taskId=manual_t1');
      await page.close();
    }

    // 5. Space to pause — #focusPaused gets class 'show'.
    {
      const { page, errors } = await openPage({extraSeed:{today_manual:JSON.stringify([
        {id:'manual_t1',text:'Write the tests'},
        {id:'manual_t2',text:'Review the tests'},
      ])}});
      await page.click('.task-text');
      await page.waitForFunction(
        () => document.querySelector('.focus-timer.open') !== null,
        { timeout: 3000 }
      );
      await page.focus('.task.focused');
      await page.keyboard.press('Space');
      // Allow one frame for setPaused to update the DOM
      await page.waitForFunction(
        () => document.getElementById('focusPaused')?.classList.contains('show'),
        { timeout: 2000 }
      );
      const r = await page.evaluate(() => ({
        pausedLabelVisible: document.getElementById('focusPaused')?.classList.contains('show') === true,
        taskStillOpen: !doneIds.has('manual_t1') && document.querySelector('.focus-timer.open') !== null,
      }));
      await expectAll('space to pause', { ...r, noErrors: !errors.length });
      await page.focus('#focusTime');
      await page.keyboard.press('Space');
      await page.waitForFunction(()=>!document.getElementById('focusPaused')?.classList.contains('show'));
      await page.focus('.task.focused .task-check');
      await page.keyboard.press('Space');
      await page.waitForFunction(()=>doneIds.has('manual_t1'));
      await page.waitForFunction(()=>{
        const complete = document.querySelector('.task.done[data-taskid="manual_t1"]');
        return complete && !complete.classList.contains('focused') && !complete.contains(document.activeElement)
          && document.activeElement.id === 'manualList'
          && getComputedStyle(document.activeElement).outlineStyle === 'none';
      });
      await page.keyboard.press('Space');
      await expectAll('Space after Focus leaves the next task open', {nextOpen:await page.evaluate(()=>!doneIds.has('manual_t2'))});
      await page.keyboard.press('Tab');
      await page.waitForFunction(()=>document.querySelector('#manualList').contains(document.activeElement) &&
        document.activeElement.id!=='manualList' && document.activeElement.matches(':focus-visible'));
      await page.focus('.task[data-taskid="manual_t2"]');
      await page.keyboard.press('Space');
      await page.waitForFunction(()=>doneIds.has('manual_t2') && document.activeElement.id==='newTask');
      ok('Space pauses and resumes Focus, then a keyboard check returns to the list without a highlight');
      await page.close();
    }

    // 6. Escape closes timer and clears today_focus_session.
    {
      const { page, errors } = await openPage();
      await page.click('.task-text');
      await page.waitForFunction(
        () => document.querySelector('.focus-timer.open') !== null,
        { timeout: 3000 }
      );
      await page.keyboard.press('Escape');
      // Wait for CSS open class to be removed (closeUI runs synchronously, RAF schedules DOM cleanup)
      await page.waitForFunction(
        () => !document.querySelector('.focus-timer.open'),
        { timeout: 2000 }
      );
      // Brief wait for deferred 200ms cleanup to settle
      await new Promise(r => setTimeout(r, 300));
      const r = await page.evaluate(() => ({
        timerClosed:    !document.querySelector('.focus-timer.open'),
        sessionCleared: localStorage.getItem('today_focus_session') === null,
        neutralFocus: document.activeElement.id==='manualList' && getComputedStyle(document.activeElement).outlineStyle==='none',
      }));
      await expectAll('escape closes timer', { ...r, noErrors: !errors.length });
      ok('escape closes timer: .focus-timer.open gone, today_focus_session cleared');
      await page.close();
    }

    // 7. Copy feedback is session-scoped and cannot leak through exit/re-entry.
    {
      const { page, errors } = await openPage();
      await page.evaluate(() => { window._copyToClipboard = (_text, done) => done(); });
      await page.click('.task-text');
      await page.waitForFunction(
        () => document.querySelector('.focus-timer.open') !== null,
        { timeout: 3000 }
      );
      await page.click('.task-copy');
      const copied = await page.evaluate(() => {
        const btn = document.querySelector('.task.focused .task-copy');
        return btn?.textContent === 'copied' && btn.classList.contains('copied');
      });
      await page.keyboard.press('Escape');
      const resetOnExit = await page.evaluate(() => {
        const btn = document.querySelector('.task-copy');
        return btn?.textContent === 'copy' && !btn.classList.contains('copied') && !btn._copyFeedbackTimer;
      });
      await page.waitForFunction(() => document.querySelector('.focus-timer').hidden, { timeout: 2000 });
      await page.click('.task-text');
      await page.waitForFunction(
        () => document.querySelector('.focus-timer.open') !== null,
        { timeout: 3000 }
      );
      const cleanOnReentry = await page.evaluate(() => {
        const btn = document.querySelector('.task.focused .task-copy');
        return btn?.textContent === 'copy' && !btn.classList.contains('copied');
      });
      await page.evaluate(() => {
        window._copyToClipboard = (_text, done) => { window.__delayedCopyDone = done; };
      });
      await page.click('.task-copy');
      await page.keyboard.press('Escape');
      await page.evaluate(() => window.__delayedCopyDone?.());
      const delayedCallbackIgnored = await page.evaluate(() => {
        const btn = document.querySelector('.task-copy');
        return btn?.textContent === 'copy' && !btn.classList.contains('copied');
      });
      await expectAll('copy feedback reset', {
        copied, resetOnExit, cleanOnReentry, delayedCallbackIgnored, noErrors: !errors.length,
      });
      ok('copy feedback resets on exit, stays clean on re-entry, and ignores a late clipboard callback');
      await page.close();
    }

    // 8. _focusOnCheck with no active session returns falsy (no-op path).
    {
      const { page, errors } = await openPage();
      const r = await page.evaluate(() => {
        const ret = window._focusOnCheck('nonexistent');
        return { returnedFalsy: !ret };
      });
      await expectAll('_focusOnCheck no-session', { ...r, noErrors: !errors.length });
      ok('_focusOnCheck: returns falsy when no active session');
      await page.close();
    }

    // 9. _focusOnCheck closes active timer.
    {
      const { page, errors } = await openPage();
      await page.click('.task-text');
      await page.waitForFunction(
        () => document.querySelector('.focus-timer.open') !== null,
        { timeout: 3000 }
      );
      await page.evaluate(() => window._focusOnCheck('manual_t1'));
      await page.waitForFunction(
        () => !document.querySelector('.focus-timer.open'),
        { timeout: 2000 }
      );
      const r = await page.evaluate(() => ({
        timerClosed: !document.querySelector('.focus-timer.open'),
      }));
      await expectAll('_focusOnCheck closes active timer', { ...r, noErrors: !errors.length });
      ok('_focusOnCheck: closes timer when session is active');
      await page.close();
    }

    // 10. Session restore — seed today_focus_session, call _tryRestoreFocusSession().
    {
      const { page, errors } = await openPage({
        extraSeed: {
          'today_focus_session': JSON.stringify({
            taskId: 'manual_t1', rem: 1200, savedAt: Date.now(), paused: false
          }),
        },
      });
      await page.evaluate(() => window._tryRestoreFocusSession());
      await page.waitForFunction(
        () => document.querySelector('.focus-timer.open') !== null,
        { timeout: 3000 }
      );
      const r = await page.evaluate(() => ({
        timerRestored: !!document.querySelector('.focus-timer.open'),
      }));
      await expectAll('session restore', { ...r, noErrors: !errors.length });
      ok('session restore: _tryRestoreFocusSession() opens timer from today_focus_session');
      await page.close();
    }

    // 11. _focusReanchor no-throw with no active session.
    {
      const { page, errors } = await openPage();
      const r = await page.evaluate(() => {
        try { window._focusReanchor(); return { noThrow: true }; }
        catch (e) { return { noThrow: false, error: e.message }; }
      });
      await expectAll('_focusReanchor no-throw', { ...r, noErrors: !errors.length });
      ok('_focusReanchor: no-throw with no active session');
      await page.close();
    }

    // 12. Document PiP: real focus state drives the floating document and all
    //     three controls feed back into the main session lifecycle.
    {
      const { page, errors } = await openPage({ pip: true });
      await page.click('.task-text');
      await page.waitForFunction(
        () => document.querySelector('.focus-timer.open') !== null,
        { timeout: 3000 }
      );
      const result = await page.evaluate(async () => {
        const state = window.__focusPipTest;
        state.setVisibility('hidden');
        await new Promise(resolve => setTimeout(resolve, 150));
        const pip = state.windows[0];
        const doc = pip?.document;
        const open = doc?.getElementById('pipOpen');
        const pause = doc?.getElementById('pipPause');
        const rest = doc?.getElementById('pipClose');
        const initial = {
          openedOnce: state.requests.length === 1,
          requestedSize: state.requests[0]?.width === 300 && state.requests[0]?.height === 200,
          taskMirrored: doc?.getElementById('pipTask')?.textContent === 'Write the tests',
          timerMirrored: doc?.getElementById('pipTime')?.textContent === '25:00',
          controlsNamed: open?.getAttribute('aria-label') === 'Open TODAY'
            && pause?.getAttribute('aria-label') === 'Pause focus timer'
            && rest?.getAttribute('aria-label') === 'End focus session',
        };

        open.click();
        pause.click();
        const paused = pause.textContent === 'Resume'
          && pause.getAttribute('aria-pressed') === 'true'
          && document.getElementById('focusPaused')?.classList.contains('show');
        pause.click();
        const resumed = pause.textContent === 'Breathe'
          && pause.getAttribute('aria-pressed') === 'false'
          && !document.getElementById('focusPaused')?.classList.contains('show');

        window._pipSync(0, 1500);
        const complete = doc.getElementById('pipTime')?.textContent === '00:00'
          && pause.textContent === 'Again'
          && doc.querySelector('.pip-bar')?.classList.contains('complete')
          && doc.getElementById('pipFill')?.getAttribute('aria-valuenow') === '1500';
        pause.click();
        await new Promise(resolve => setTimeout(resolve, 100));
        const restarted = doc.getElementById('pipTime')?.textContent === '25:00'
          && pause.textContent === 'Breathe'
          && !doc.querySelector('.pip-bar')?.classList.contains('complete');

        rest.click();
        await new Promise(resolve => setTimeout(resolve, 260));
        return {
          ...initial,
          openReturnsToApp: state.openerFocusCalls === 1,
          paused,
          resumed,
          complete,
          restarted,
          pipClosed: pip.closed === true,
          focusClosed: !document.querySelector('.focus-timer.open'),
          sessionCleared: localStorage.getItem('today_focus_session') === null,
        };
      });
      await expectAll('focus Document PiP lifecycle', { ...result, noErrors: !errors.length });
      ok('focus Document PiP mirrors state and Open/Breathe/Again/Rest preserve the session lifecycle');
      await page.close();
    }

    // 13. Static wiring — file reads only.
    {
      const indexSrc = await readFile(join(ROOT, 'index.html'), 'utf8');
      const swSrc    = await readFile(join(ROOT, 'sw.js'), 'utf8');
      const modSrc   = await readFile(join(ROOT, 'assets/focus.js'), 'utf8');
      const composition = indexSrc;
      const splashIdx = composition.indexOf('window._startSplash();');
      const focusIdx  = composition.indexOf('window._startFocus?.();');
      const initIdx   = composition.indexOf('\ninit();');
      await expectAll('static wiring', {
        mouseOnly:           /if \(matchMedia\('\(hover: hover\)'\)\.matches\) document\.write\('<script src="\/assets\/focus-session\.js"><\\\/script><script src="\/assets\/focus\.js"><\\\/script>'\)/.test(indexSrc),
        startupCall:         focusIdx !== -1,
        // _startFocus() must come after _startSplash() (preserves current load order)
        afterSplash:         splashIdx !== -1 && focusIdx !== -1 && focusIdx > splashIdx,
        // _startFocus() must come after init() — matches current inline IIFE position
        afterInit:           initIdx !== -1 && focusIdx !== -1 && focusIdx > initIdx,
        focusIIFERemoved:    !indexSrc.includes('const TOTAL  = 25 * 60;'),
        tombstonePresent:    indexSrc.includes('moved to assets/focus.js'),
        moduleWrapper:       modSrc.includes('window._startFocus = '),
        exportFocusOnCheck:  modSrc.includes('window._focusOnCheck '),
        exportTryRestore:    modSrc.includes('window._tryRestoreFocusSession '),
        exportReanchor:      modSrc.includes('window._focusReanchor '),
        exportPipSync:       modSrc.includes('window._pipSync '),
        exportPipClose:      modSrc.includes('window._pipClose '),
        precached:           swSrc.includes("'/assets/focus.js'"),
      });
      ok('static wiring: script tag, startup call, IIFE removed, all exports present, precached');
    }

    // 14. _focusExpandTimer overflow correction: when the timer's projected bottom
    //     exceeds (viewport - footer - 8px) during scroll-lock, body.top shifts up.
    {
      const { page, errors } = await openPage();
      await page.click('.task-text');
      await page.waitForFunction(
        () => document.querySelector('.focus-timer.open') !== null,
        { timeout: 3000 }
      );
      // Simulate scroll-lock (focus.js sets this during start()) and place the
      // timer so its bottom overflows the footer boundary.
      const r = await page.evaluate(() => {
        const timerEl = document.querySelector('.focus-timer');
        if (!timerEl) return { overflowCorrected: false, reason: 'no timer' };

        // Install a fake fixed-footer so _focusExpandTimer can measure it.
        let fakeFooter = document.querySelector('.add-task-row');
        let createdFakeFooter = false;
        if (!fakeFooter) {
          fakeFooter = document.createElement('div');
          fakeFooter.className = 'add-task-row';
          Object.assign(fakeFooter.style, { position: 'fixed', bottom: '0', height: '70px', width: '100%' });
          document.body.appendChild(fakeFooter);
          createdFakeFooter = true;
        }

        // Apply scroll-lock styling (mirrors what focus.js does in start()).
        const lockScrollY = 200;
        document.body.style.position = 'fixed';
        document.body.style.top      = -lockScrollY + 'px';
        document.body.style.width    = '100%';

        // Force the timer to appear near the bottom of the viewport so it overflows.
        const vh = window.innerHeight;
        Object.assign(timerEl.style, { position: 'fixed', top: (vh - 60) + 'px' });

        // Stub scrollHeight so _focusExpandTimer sees a tall timer (200px).
        Object.defineProperty(timerEl, 'scrollHeight', { get: () => 200, configurable: true });

        const topBefore = parseInt(document.body.style.top || '0', 10);
        window._focusExpandTimer();
        const topAfter = parseInt(document.body.style.top || '0', 10);

        if (createdFakeFooter) fakeFooter.remove();

        return { overflowCorrected: topAfter < topBefore };
      });
      await expectAll('_focusExpandTimer overflow correction', { ...r, noErrors: !errors.length });
      ok('_focusExpandTimer: shifts body.top up when timer overflows footer boundary');
      await page.close();
    }

    console.log('\nFocus tests passed (timer/PiP checks).');

  }
} finally {
  if (browser) await browser.close();
  server.close();
}
