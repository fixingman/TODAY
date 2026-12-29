// Small opt-in helpers for layout fixtures; performance measurements do not use these.
export const FONT_SPECS = ['300 16px "DM Mono"','400 16px "DM Mono"','500 16px "DM Mono"',
  '400 16px "Syne"','700 16px "Syne"','800 16px "Syne"'];

export async function waitForFonts(page) {
  const state = await page.evaluate(async specs => {
    let timer;
    const work = async () => {
    const loaded = await Promise.all(specs.map(async spec => {
      try { const faces = await document.fonts.load(spec,'TODAY fixture'); return {spec,loaded:faces.length > 0 && faces.every(face=>face.status==='loaded')}; }
      catch { return {spec,loaded:false}; }
    }));
    await document.fonts.ready;
    return loaded;
    };
    try {return await Promise.race([work(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Fixture font preparation timed out')),10000);})]);}
    finally {clearTimeout(timer);}
  },FONT_SPECS);
  if (state.some(font=>!font.loaded)) throw new Error('Fixture fonts failed to load: '+JSON.stringify(state));
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  return state;
}

// Monotonic elapsed time continues advancing, so application/request deadlines
// and polling work normally. Only the calendar origin is fictional.
export async function installFixtureClock(page, epoch) {
  await page.evaluateOnNewDocument(now => {
    const NativeDate = Date, began = performance.now();
    const current = () => now + performance.now() - began;
    function FixtureDate(...args) {
      if (!new.target) return new NativeDate(current()).toString();
      return new NativeDate(...(args.length ? args : [current()]));
    }
    Object.setPrototypeOf(FixtureDate,NativeDate); FixtureDate.prototype=NativeDate.prototype;
    FixtureDate.now=()=>Math.floor(current()); window.Date=FixtureDate;
  },epoch);
}

export async function browserState(page) {
  return page.evaluate(()=>({
    timezone:Intl.DateTimeFormat().resolvedOptions().timeZone,
    now:new Date().toISOString(), userAgent:navigator.userAgent,
    viewport:{width:innerWidth,height:innerHeight,scale:devicePixelRatio},
    input:Object.fromEntries(['(hover: hover)','(hover: none)','(pointer: fine)','(pointer: coarse)','(pointer: none)'].map(query=>[query,matchMedia(query).matches])),
    fonts:[...document.fonts].map(face=>({family:face.family,weight:face.weight,status:face.status})),
    bodyFont:getComputedStyle(document.body).fontFamily,
  }));
}

// Startup/model readiness is not paint readiness: a hidden device tab can stop
// animation-frame polling after the application has completed its MessageChannel yields.
// About's panel loads just after startup. Suites open it at once, so readiness includes it;
// a suite that holds the panel back on purpose passes aboutPanel:false.
export async function waitForAppReady(page, {timeout=15000, label='App fixture', ready, args=[], aboutPanel=true}={}) {
  const deadline=performance.now()+timeout, errors=[];
  const onError=error=>errors.push(error.message);page.on('pageerror',onError);
  try {
    await page.waitForFunction(()=>!!document.body&&!document.body.hasAttribute('data-booting')&&
      performance.getEntriesByName('today:interactive').length>0,{timeout,polling:50});
    if(aboutPanel)await page.waitForFunction(()=>Today.has('about-panel'),{timeout:Math.max(1,deadline-performance.now()),polling:50});
    if(ready)await page.waitForFunction(ready,{timeout:Math.max(1,deadline-performance.now()),polling:50},...args);
  } catch(error) {
    let state;
    try {state=await page.evaluate(()=>({visibility:document.visibilityState,readyState:document.readyState,
      booting:document.body?.hasAttribute('data-booting'),interactive:performance.getEntriesByName('today:interactive').length>0}));}
    catch {state={unavailable:true};}
    throw new Error(label+' startup did not settle: '+JSON.stringify({...state,errors}),{cause:error});
  } finally {page.off('pageerror',onError);}
}

export async function openSidebar(page,id) {
  const deadline=performance.now()+10000;
  // Changing Puppeteer's mobile/touch mode can reload the page. Owners register
  // before init caches DOM nodes; module presence alone cannot permit a mount.
  await waitForAppReady(page,{timeout:Math.max(1,deadline-performance.now()),label:'Sidebar fixture'});
  await page.evaluate(id=>{const sb=Today.use('sidebar');if(!sb.isOpen(id))sb.open(id);},id);
  await page.waitForFunction(id=>Today.use('sidebar').isOpen(id)&&!document.getElementById('sidebarRoot').hidden&&document.querySelector('#sidebarRoot .ex-sheet-scroll'),{timeout:Math.max(1,deadline-performance.now()),polling:50},id);
}

// Runs independent checks two at a time (three gained little more and load the machine). Only for checks that each open their own browser
// context and share no file, server state or variable. The first failure stops new ones from starting.
export async function runSideBySide(checks, width = 2) {
  const queue = [...checks];
  let failed = false;
  await Promise.all(Array.from({ length: Math.min(width, queue.length) }, async () => {
    while (!failed && queue.length) {
      try { await queue.shift()(); } catch (error) { failed = true; throw error; }
    }
  }));
}
