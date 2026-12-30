// Actual bootstrap under bounded synthetic cold work: coalescing is the before control.
import assert from 'node:assert/strict';
import { chromePath, launchBrowser } from './test-browser.mjs';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {dirname,extname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT=join(dirname(fileURLToPath(import.meta.url)),'..');
const names=['_startDrag','_startDropbox','_startGmail','_startAccessibility','_startConnections','_startAbout','_startHabits','_startZones','_startReflections','_startTriage','_startMemoryPanel','_startDayLifecycle','_startNudge','_startTaskActions','_startAssistant','_startMeeting','_startVoiceCapture','init','_startSplash','_startFocus','_startPlatform'];
let control=false;
const server=createServer(async(req,res)=>{try{const path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname),file=path==='/'?'index.html':path;let body=await readFile(join(ROOT,file));if(file==='index.html'){
 const probe=`window.__bootOrder=[];for(const name of ${JSON.stringify(names)}){const fn=window[name];window[name]=function(...args){__bootOrder.push(name);if(['_startGmail','_startAbout','_startReflections'].includes(name)){const t=performance.now();while(performance.now()-t<90){}}return fn.apply(this,args);};}`;
 body=Buffer.from(body.toString().replace('// Focus mode moved to assets/focus.js;',probe+'\n// Focus mode moved to assets/focus.js;'));
 }res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2','.json':'application/json'})[extname(file)]||'application/octet-stream');res.end(body);}catch{res.writeHead(404);res.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await launchBrowser({executablePath:await chromePath(),headless:'new',pipe:true,args:['--no-first-run','--disable-extensions','--blink-settings=availableHoverTypes=2,primaryHoverType=2,availablePointerTypes=4,primaryPointerType=4']});
async function sample(coalesced){const context=await browser.createBrowserContext(),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.evaluateOnNewDocument(coalesced=>{localStorage.setItem('splash_shown_at',String(Date.now()));localStorage.setItem('today_manual',JSON.stringify([{id:'manual_boot',text:'Review the draft'}]));window.__blocking=[];new PerformanceObserver(list=>__blocking.push(...list.getEntries().map(e=>Math.max(0,e.duration-50)))).observe({type:'longtask',buffered:true});
 if(coalesced)window.MessageChannel=class{constructor(){this.port1={close(){}};this.port2={close(){},postMessage:()=>queueMicrotask(()=>this.port1.onmessage())};}};
 },coalesced);
 await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'load'});await page.waitForFunction(()=>performance.getEntriesByName('today:interactive').length&&!document.body.hasAttribute('data-booting'));
 await page.evaluate(()=>new Promise(r=>setTimeout(r,50)));
 const result=await page.evaluate(()=>({order:__bootOrder,blocking:__blocking.reduce((a,b)=>a+b,0),inert:document.body.inert,task:document.querySelector('#manualList .task-text')?.textContent,ready:_appReady}));
 assert.deepEqual(result.order,names);assert.equal(result.inert,false);assert.ok(result.task.includes('Review the draft'));assert.equal(result.ready,true);assert.deepEqual(errors,[]);
 const late=await page.evaluate(async()=>{let load=0,dom=0,boot=0;Today.ready('load',()=>load++);Today.ready('DOMContentLoaded',()=>dom++);Today.ready('boot',()=>boot++);await Promise.resolve();return{load,dom,boot};});assert.deepEqual(late,{load:1,dom:1,boot:1});
 await context.close();return result;
}
// Which files, not how many requests: with the service worker bypassed, as here, the browser may
// report a preload and its script separately. A normal load fetches each once.
// A phone never downloads Focus, and About's panel is asked for only once the app is usable.
async function downloads(phone){const context=await browser.createBrowserContext(),page=await context.newPage(),files=[],errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setBypassServiceWorker(true);if(phone)await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
 await page.evaluateOnNewDocument(()=>{localStorage.setItem('splash_shown_at',String(Date.now()));document.addEventListener('today:boot-ready',()=>{window.__panelEarly=Today.has('about-panel')||performance.getEntriesByName(location.origin+'/assets/about-panel.js').length>0;});});
 page.on('request',request=>files.push(new URL(request.url()).pathname));
 await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'load'});await page.waitForFunction(()=>Today.has('about-panel'));
 const early=await page.evaluate(()=>__panelEarly);await context.close();assert.deepEqual(errors,[]);
 return {early,focus:[...new Set(files.filter(f=>/\/focus/.test(f)))].sort()};}
// One startup file cut off (net::ERR_ABORTED from the service worker): one reload starts the app.
// A file that stays missing reloads once and stops; a missing late import never reloads.
async function interrupted(brokenLoads){const context=await browser.createBrowserContext(),page=await context.newPage();let documents=0;
 await page.setBypassServiceWorker(true);await page.evaluateOnNewDocument(()=>localStorage.setItem('splash_shown_at',String(Date.now())));await page.setRequestInterception(true);
 page.on('request',request=>{const path=new URL(request.url()).pathname;if(path==='/')documents++;if(path==='/assets/util.js'&&documents<=brokenLoads)request.abort('aborted');else request.continue();});
 await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'load'}).catch(()=>{});
 await new Promise(r=>setTimeout(r,2000));
 const started=await page.evaluate(()=>performance.getEntriesByName('today:interactive').length===1);
 await page.evaluate(()=>{const late=document.createElement('script');late.src='/assets/not-there.js';document.head.append(late);return new Promise(r=>late.onerror=()=>setTimeout(r,200));});
 await context.close();return {documents,started};}
// A busy machine only ever adds time, so the best of three counts; work that no longer yields stays above 200 every time.
try{const before=await sample(true);let after=await sample(false);for(let i=0;i<2&&after.blocking>=200;i++)after=await sample(false);assert.ok(before.blocking>200,JSON.stringify(before));assert.ok(after.blocking<200,JSON.stringify(after));console.log('✓ actual ordered startup under injected work: coalesced blocking '+Math.round(before.blocking)+'ms fails200; yielded '+Math.round(after.blocking)+'ms passes; readiness, late hooks and first rendering survive');
 const [phone,desktop]=await Promise.all([downloads(true),downloads(false)]);
 assert.deepEqual(phone,{early:false,focus:[]});assert.deepEqual(desktop,{early:false,focus:['/assets/focus-session.js','/assets/focus.js']});
 console.log('✓ a phone never downloads Focus; About\'s panel arrives after the first screen');
 const [once,always,never]=await Promise.all([interrupted(1),interrupted(Infinity),interrupted(0)]);
 assert.deepEqual(once,{documents:2,started:true},'a cut-off startup file recovers with one reload');assert.deepEqual(always,{documents:2,started:false},'a missing startup file does not loop');assert.deepEqual(never,{documents:1,started:true},'a healthy start never reloads');
 console.log('✓ a startup file that was cut off recovers with one reload; a missing one does not loop; late files never reload');}finally{await browser.close();server.close();}
