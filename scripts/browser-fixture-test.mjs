// Causal controls for missing fonts, day boundaries and effective browser state.
import assert from 'node:assert/strict';
import { chromePath, launchBrowser } from './test-browser.mjs';
import { createServer } from 'node:http';
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, extname } from 'node:path';
import { waitForFonts, installFixtureClock, browserState, openSidebar, waitForAppReady, runSideBySide } from './browser-fixture.mjs';
const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const index=await readFile(join(root,'index.html'),'utf8');
const faces=[...index.matchAll(/@font-face\s*\{[^}]+\}/g)].map(match=>match[0]).join('\n');
const server=createServer(async(req,res)=>{
  try {
    const path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
    res.setHeader('Content-Type',path==='/'||path==='/app-fixture'?'text/html':({'.woff2':'font/woff2','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png'}[extname(path)]||'application/octet-stream'));
    res.end(path==='/app-fixture'?index:path==='/'?`<!doctype html><style>${faces} body{font-family:'DM Mono'} @media(hover:hover){:root{--native-hover:yes}}</style><body>Fictional fixture</body>`:await readFile(join(root,path)));
  } catch {res.writeHead(404);res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
// Side-by-side checks: overlapping, never more than two, none skipped; one failure fails the lot.
{
  const pause = () => new Promise(done => setTimeout(done, 15)), ran = [];
  let now = 0, most = 0;
  await runSideBySide(Array.from({ length: 7 }, (_, i) => async () => { most = Math.max(most, ++now); await pause(); now--; ran.push(i); }));
  assert.deepEqual(ran.sort(), [0, 1, 2, 3, 4, 5, 6]); assert.equal(most, 2);
  const started = [];
  await assert.rejects(runSideBySide(Array.from({ length: 7 }, (_, i) => async () => { started.push(i); await pause(); if (i === 1) throw new Error('check 1 broke'); })), /check 1 broke/);
  await pause(); await pause();
  assert.ok(started.length <= 3, 'no new checks after a failure: ' + started);
  console.log('  ✓ independent checks run two at a time, none is skipped, and one failure fails the suite');
}

try {
  browser=await launchBrowser({executablePath:await chromePath(),
    headless:'new',args:['--no-first-run','--disable-extensions']});
  // A page Chrome takes to be out of view stops drawing: clicks and animations then never finish.
  // launchBrowser keeps it drawing; without that, a failed wait says there were no frames.
  {
    const hide=async page=>{const session=await page.createCDPSession(),{windowId}=await session.send('Browser.getWindowForTarget');
      await session.send('Browser.setWindowBounds',{windowId,bounds:{windowState:'minimized'}});await session.detach();};
    const context=await browser.createBrowserContext(),covered=await context.newPage();
    await covered.setContent('<style>@keyframes k{to{opacity:.5}}.go{animation:k 50ms}</style><button onclick="this.className=\'go\'">Go</button>');
    await hide(covered);
    await covered.click('button');
    await covered.evaluate(()=>Promise.all(document.querySelector('button').getAnimations().map(a=>a.finished)));
    await covered.emulateFocusedPage(false);
    await assert.rejects(covered.waitForFunction(()=>window.never,{timeout:1000}),/"frames":0,"visibility":"hidden"/,'a stopped page is named in the failure');
    await context.close();
    const direct=(await readdir(join(root,'scripts'))).filter(name=>name.endsWith('-test.mjs')&&!['performance-test.mjs','performance-harness-test.mjs','console-probe-test.mjs','browser-fixture-test.mjs'].includes(name));
    for(const name of direct){const calls=(await readFile(join(root,'scripts',name),'utf8')).match(/puppeteer\.launch\(/g)||[];
      assert.equal(calls.length,name==='platform-test.mjs'?1:0,name+' opens its browser with launchBrowser');}
    console.log('  ✓ covered pages keep drawing; a page that stopped is named; suites share one launcher');
  }
  const page=await browser.newPage();
  await page.setRequestInterception(true);
  let missing=true;
  page.on('request',request=>missing&&request.url().endsWith('.woff2')?request.abort():request.continue());
  const url=`http://127.0.0.1:${server.address().port}/`;
  await page.goto(url);
  // document.fonts.ready resolves even after every font has failed: the old
  // readiness check therefore silently measured fallback fonts.
  assert.equal(await page.evaluate(async()=>{await document.fonts.ready;return true;}),true);
  await assert.rejects(waitForFonts(page),/Fixture fonts failed to load/);
  missing=false;await page.reload();
  assert.ok((await waitForFonts(page)).every(face=>face.loaded));
  console.log('  ✓ missing-font control fails; all six real font faces must load before layout checks');

  // A button still sliding when the test reads its place is missed; launchBrowser's click waits for it.
  {
    const sliding=await browser.newPage();
    const slide=()=>sliding.setContent('<style>@keyframes s{from{transform:translateX(0)}to{transform:translateX(600px)}}button{width:40px;animation:s 400ms linear forwards}</style><button onclick="window.hit=true">Go</button>');
    await slide();await Object.getPrototypeOf(sliding).click.call(sliding,'button',{delay:200});
    assert.equal(await sliding.evaluate(()=>!!window.hit),false,'control: a plain click misses a sliding button');
    await slide();await sliding.click('button',{delay:200});
    assert.equal(await sliding.evaluate(()=>!!window.hit),true,'the shared click waits until the button holds still');
    await sliding.close();
    console.log('  ✓ clicks wait for a sliding target; the plain click misses it');
  }

  // One script that fails to load stops startup, which catches its own error. The failed wait
  // must name the file even though the wait began after the page had loaded (run 51178032248).
  // util.js is needed on every device; the Focus files are not needed without a mouse, as on CI.
  {
    const broken=await browser.newPage();await broken.setBypassServiceWorker(true);await broken.setRequestInterception(true);
    broken.on('request',request=>request.url().endsWith('/assets/util.js')?request.abort():request.continue());
    await broken.goto(`http://127.0.0.1:${server.address().port}/app-fixture`,{waitUntil:'load'});
    await broken.waitForFunction(()=>!document.body.hasAttribute('data-booting'),{timeout:10000,polling:50});
    await assert.rejects(waitForAppReady(broken,{timeout:1000}),error=>/"booting":false,"interactive":false/.test(error.message)&&
      /file failed \/assets\/util\.js: net::ERR_FAILED/.test(error.cause.message),'a missing script is named');
    await broken.close();
    console.log('  ✓ a script that failed to load is named when startup never finishes');
  }

  // Reproduce the hosted race: Habits registers before init fills $.configPanel.
  // Hold a real startup yield, not a fixed sleep or a replacement application API.
  async function gatedApp({hover=false}={}) {
    const app=await browser.newPage();await app.setBypassServiceWorker(true);
    // Focus registers only on desktop hover hardware; its suites emulate that predicate, so its proof does too.
    if(hover)await app.evaluateOnNewDocument(()=>{const native=window.matchMedia.bind(window),hardware={'(hover: hover)':true,'(hover: none)':false,'(pointer: fine)':true,'(pointer: coarse)':false,'(pointer: none)':false};
      window.matchMedia=q=>Object.hasOwn(hardware,q)?{matches:hardware[q],media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}:native(q);});
    await app.evaluateOnNewDocument(()=>{
      localStorage.clear();localStorage.setItem('splash_shown_at',String(Date.now()));
      localStorage.setItem('today_habits',JSON.stringify([{id:'habit_boot_fixture',name:'Fictional gated habit'}]));
      const Native=MessageChannel;
      function GatedChannel(){const channel=new Native(),post=channel.port2.postMessage.bind(channel.port2);
        channel.port2.postMessage=(...args)=>{
          let habits=false;try{habits=!!window.Today?.use('habits');}catch{}
          if(habits&&!window.__bootGateHeld){window.__bootGateHeld=true;window.__releaseBoot=()=>{post(...args);};}
          else post(...args);
        };return channel;
      }
      Object.setPrototypeOf(GatedChannel,Native);GatedChannel.prototype=Native.prototype;window.MessageChannel=GatedChannel;
    });
    await app.goto(`http://127.0.0.1:${server.address().port}/app-fixture`,{waitUntil:'domcontentloaded'});
    await app.waitForFunction(()=>typeof window.__releaseBoot==='function',{timeout:10000});return app;
  }
  // Withhold real boot, then finish it with the driver's rAF observer disabled.
  // The old observer misses completion; the timer-based helper must see the
  // successful seal and the eager owning APIs, without permitting an incomplete boot.
  const observing=await gatedApp({hover:true});
  try {
    await assert.rejects(waitForAppReady(observing,{timeout:200,label:'Held fixture'}),/Held fixture startup did not settle:.*"booting":true.*"interactive":false/);
    assert.equal(await observing.$eval('body',node=>node.inert),true,'A timed-out fixture cannot release application startup');
    await observing.mainFrame().mainRealm().evaluate(()=>{window.requestAnimationFrame=()=>0;});
    const oldObserver=observing.waitForFunction(()=>!document.body.hasAttribute('data-booting')&&performance.getEntriesByName('today:interactive').length>0,{timeout:300});
    const missed=assert.rejects(oldObserver,/Waiting failed/);
    await observing.evaluate(()=>{setTimeout(()=>__releaseBoot(),50);});
    for(const [label,ready]of [
      ['Assistant',()=>typeof Today.use('assistant')._aiAnalyzeTask==='function'],
      ['About',()=>typeof Today.use('about').toggleInfo==='function'&&!!$.infoPanel],
      ['Dropbox',()=>typeof dropboxBackup==='function'&&typeof mergeRemoteData==='function'&&Today.use('nudge').memoryReady()],
      ['Explore',undefined],
      ['Sidebar',()=>!!Today.use('sidebar')],
      // December 21: the remaining startup owners, each with its own suite predicate.
      ['Focus',()=>typeof window._focusOnCheck==='function'&&typeof window._tryRestoreFocusSession==='function'&&typeof window._focusReanchor==='function'&&!!document.getElementById('addTaskBar')],
      ['Focus wording',()=>typeof _focusOnCheck==='function'],
      ['Habits and habit tasks',()=>typeof Today.use('habits')._saveHabits==='function'],
      ['Platform, Netlify policy and warm shell',()=>performance.getEntriesByName('today:interactive').length===1],
      ['Visual and smoke add bar',()=>{const bar=document.getElementById('addTaskBar');return bar&&getComputedStyle(bar).opacity==='1'&&getComputedStyle(bar).display!=='none';}],
      ['Task enrich',()=>typeof window._agentEnrichTask==='function'&&getComputedStyle(document.getElementById('addTaskBar')).opacity==='1'],
      ['Reflection feedback',()=>typeof Today.use('reflections').reflectionReflect==='function'],
      ['Insights',()=>typeof window._memoryForAI==='function'&&typeof window._saveMemory==='function'&&!!document.getElementById('addTaskBar')],
      ['Gmail',()=>typeof Today.use('gmail').contentQuery==='function'&&typeof window.addManual==='function'],
      ['Connections',()=>typeof Today.use('connections').renderConnections==='function'&&typeof Today.use('connections').saveAIKey==='function'&&!!$.configPanel],
    ])await waitForAppReady(observing,{timeout:10000,label,ready});
    await missed;
    await assert.rejects(waitForAppReady(observing,{timeout:200,label:'Missing owner fixture',ready:()=>false}),/Missing owner fixture startup did not settle:.*"booting":false.*"interactive":true/);
    assert.equal(await observing.evaluate(()=>performance.getEntriesByName('today:interactive').length),1,'The helper cannot fabricate another startup seal');
  } finally {await observing.close();}
  console.log('  ✓ real boot with suspended frame polling: old observer times out, the startup prerequisites of all nineteen suites become ready; held boot and missing owner still fail within their deadlines');

  const old=await gatedApp();
  // Habits' styles first, so the open runs at once (as after the idle warm-up) and reaches the uncached node.
  await old.evaluate(()=>Today.use('styles').load('habits'));
  await assert.rejects(old.evaluate(()=>Today.use('sidebar').open('habits')),/classList/,'The original module-only entry reaches an uncached DOM reference');
  await old.close();
  const ready=await gatedApp();
  for(const reload of [false,true]) {
    if(reload){await ready.setViewport({width:390,height:844,isMobile:true,hasTouch:true});await ready.waitForFunction(()=>typeof __releaseBoot==='function',{timeout:10000});}
    const opening=openSidebar(ready,'habits');opening.catch(()=>{});
    assert.equal(await ready.$eval('#sidebarRoot',node=>node.hidden),true,'The helper cannot mount a panel during the startup yield');
    await ready.evaluate(()=>__releaseBoot());await opening;
    assert.equal(await ready.$eval('.habit-name',node=>node.textContent),'Fictional gated habit');
  }
  await ready.close();
  console.log('  ✓ old early-mount control fails on real startup; sidebar entry waits for the successful seal, including mobile-mode reload');

  const epoch=Date.UTC(2026,9,28,12);
  const evidence=[];
  for(const timezone of ['UTC','Pacific/Kiritimati','America/Los_Angeles']) {
    const fixture=await browser.newPage();await fixture.emulateTimezone(timezone);
    await installFixtureClock(fixture,epoch);await fixture.goto(url);await waitForFonts(fixture);
    const started=await fixture.evaluate(()=>Date.now());
    await fixture.waitForFunction(at=>Date.now()>at+25,{},started);
    const state=await browserState(fixture);evidence.push(state);
    assert.ok(Math.abs(Date.parse(state.now)-epoch)<15000,'the fixture clock does not depend on the host date');
    const dates=await fixture.evaluate(()=>({constructed:+new Date(),now:Date.now(),explicit:+new Date('2020-01-01T00:00:00Z'),called:Date()}));
    assert.ok(Math.abs(dates.constructed-dates.now)<10);assert.equal(dates.explicit,Date.UTC(2020,0,1));assert.equal(typeof dates.called,'string');
    const cssHover=await fixture.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--native-hover').trim()==='yes');
    assert.equal(cssHover,state.input['(hover: hover)'],'record native CSS/JS input agreement');
    await fixture.close();
  }
  await mkdir(join(root,'.context/ci-test-results'),{recursive:true});
  await writeFile(join(root,'.context/ci-test-results/browser-environment.json'),JSON.stringify({
    browser:await browser.version(),node:process.version,platform:process.platform,timezone:process.env.TZ||'host default',
    policy:'Native input recorded here; Focus explicitly maps JS and CSS hardware predicates per page. Functional clocks may be fictional; benchmark clocks remain real.',
    pages:evidence,
  },null,2)+'\n');
  console.log('  ✓ advancing fictional clock across three timezones; native input/font/viewport evidence retained');
} finally {if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
