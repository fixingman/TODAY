// Actual shared panel lifecycle; fictional local state, no account or AI calls.
import assert from 'node:assert/strict';
import { chromePath, launchBrowser } from './test-browser.mjs';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {dirname,join,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {PNG} from 'pngjs';
import {waitForFonts,openSidebar,waitForAppReady} from './browser-fixture.mjs';
const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{try{let path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);if(path==='/')path='/index.html';res.setHeader('Content-Type',mime[extname(path)]||'application/octet-stream');res.end(await readFile(join(root,path)));}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await launchBrowser({executablePath:await chromePath(),headless:'new',args:['--no-first-run','--disable-extensions']});
try{
 const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewport({width:1280,height:900});
 await page.evaluateOnNewDocument(()=>{const native=matchMedia.bind(window),hardware={'(hover: hover)':true,'(hover: none)':false,'(pointer: fine)':true,'(pointer: coarse)':false};window.matchMedia=query=>Object.hasOwn(hardware,query)?{matches:hardware[query],media:query,addEventListener(){},removeEventListener(){}}:native(query);localStorage.clear();localStorage.setItem('splash_shown_at',String(Date.now()));localStorage.setItem('today_manual',JSON.stringify([{id:'manual_sidebar',text:'Fictional focus task'}]));localStorage.setItem('today_habits',JSON.stringify([{id:'habit_fixture',name:'Fictional habit'}]));localStorage.setItem('today_ai_key_claude','stub');});
 await page.goto(`http://127.0.0.1:${server.address().port}/`,{waitUntil:'load'});await waitForFonts(page);
 await mkdir(join(root,'.context/ci-test-results/sidebar'),{recursive:true});
 // Installed report: screen874, exposed viewport812, top safe inset62.
 // Chromium checks our layout and document backing; physical iOS paint remains an installed check.
 await waitForAppReady(page,{timeout:30000,label:'Sidebar fixture'});
 await page.setViewport({width:402,height:812,isMobile:true,hasTouch:true});
 // Turning touch on reloads the page.
 await waitForAppReady(page,{timeout:30000,label:'Sidebar fixture on a phone'});
 const mobileCDP=await page.createCDPSession();
 await mobileCDP.send('Emulation.setDeviceMetricsOverride',{width:402,height:812,deviceScaleFactor:1,mobile:true,screenWidth:402,screenHeight:874});
 await mobileCDP.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:62,bottom:34,left:0,right:0}});
 assert.equal(await page.evaluate(()=>screen.height),874);
 const theme=await page.$eval('meta[name="theme-color"]',node=>node.content);
 const pageBacking=await page.evaluate(()=>[document.documentElement,document.body].map(node=>getComputedStyle(node).backgroundColor));
 const settleShell=()=>page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>Number.isFinite(a.effect.getTiming().iterations)).map(a=>a.finished.catch(()=>{}))));
 const shellBounds=()=>page.evaluate(()=>{
  const panel=document.getElementById('sidebarRoot'),head=panel.querySelector('.ex-sheet-head'),scroll=panel.querySelector('.ex-sheet-scroll');
  const r=panel.getBoundingClientRect(),h=head.getBoundingClientRect(),s=scroll.getBoundingClientRect();
  return {top:r.top,bottom:r.bottom,headOffset:h.top-r.top,padding:parseFloat(getComputedStyle(head).paddingTop),contentBelow:s.top>=h.bottom-1,noPanelNav:!panel.querySelector('.sb-panel-nav,.sb-panel-btn,[aria-label="Sections"]'),background:[document.documentElement,document.body].map(node=>getComputedStyle(node).backgroundColor),surface:getComputedStyle(panel).backgroundColor};
 });
 const checkPhoneShell=async label=>{
  await settleShell();const state=await shellBounds();
  assert.equal(state.headOffset,0,label+' puts the header first, without the old61px navigation offset');
  assert.equal(state.padding,74,label+' applies the62px safe inset once, with existing12px spacing');
  assert.ok(state.noPanelNav&&state.contentBelow,label+' has no added section-icon row between its header and content');
  assert.deepEqual(state.background,[state.surface,state.surface],label+' paints both page backings in the sidebar surface');
  return state;
 };
 for(const id of ['about','memory','explore']){
  if(id==='explore'){
   await page.click('#trelloBtn');
   await page.waitForSelector('#exConnections',{visible:true,timeout:10000});
  }
  await openSidebar(page,id);const state=await checkPhoneShell(id);
  assert.equal(state.top,0);assert.equal(state.bottom,812,'The shell fits the exposed viewport rather than inventing screen height');
  await page.screenshot({path:join(root,`.context/ci-test-results/sidebar/${id}-safe62.png`)});
  if(id==='explore'){
   await page.click('#exConnections');await checkPhoneShell('Connections redraw');
   await page.click('[aria-label="Back to Explore"]');await checkPhoneShell('Explore redraw');
  }
  for(const [height,offset]of [[500,20],[812,0]]){
   await page.evaluate(({height,offset})=>{Object.defineProperty(visualViewport,'height',{configurable:true,value:height});Object.defineProperty(visualViewport,'offsetTop',{configurable:true,value:offset});visualViewport.dispatchEvent(new Event('resize'));},{height,offset});
   await page.waitForFunction(({height,offset})=>{const r=document.getElementById('sidebarRoot').getBoundingClientRect();return Math.abs(r.top-offset)<1&&Math.abs(r.height-height)<1;},{}, {height,offset});
   await checkPhoneShell(id+' viewport '+height);
  }
  await page.click('#sidebarRoot [data-sidebar-close], #sidebarRoot [data-ex-action="hide"]');
  await page.waitForFunction(()=>document.getElementById('sidebarRoot').hidden);
  assert.deepEqual(await page.evaluate(()=>[document.documentElement,document.body].map(node=>getComputedStyle(node).backgroundColor)),pageBacking,'Closing restores both original inline page backgrounds');
  assert.equal(await page.$eval('meta[name="theme-color"]',node=>node.content),theme,'Mobile panel paint does not change native theme metadata');
 }
 // Another panel remains reachable through the existing Today header after closing.
 await openSidebar(page,'explore');await page.click('#sidebarRoot [data-ex-action="hide"]');
 await page.waitForFunction(()=>document.getElementById('sidebarRoot').hidden);
 await page.click('#habitsBtn');await settleShell();
 const inlineState=await page.evaluate(()=>({parent:document.getElementById('sidebarRoot').parentElement.id,
  inert:document.getElementById('main-app').inert,locked:document.body.style.position,role:document.getElementById('sidebarRoot').getAttribute('role')}));
 assert.deepEqual(inlineState,{parent:'habitsPanel',inert:false,locked:'',role:'complementary'},'Only mobile Habits uses page flow below TODAY');
 await page.focus('#sidebarRoot .habit-check');await page.keyboard.press('Tab');
 assert.ok(await page.evaluate(()=>!document.getElementById('sidebarRoot').contains(document.activeElement)),'Inline Habits does not trap Tab');
 await page.evaluate(()=>Today.use('sidebar').open('about'));await checkPhoneShell('Habits to About');
 assert.equal(await page.$eval('#habitsPanel',n=>n.hidden),true,'Changing panels unmounts the inline host');
 await page.evaluate(()=>Today.use('sidebar').close(true));
 await page.evaluate(()=>{document.getElementById('main-app').style.minHeight='2000px';scrollTo(0,280);});
 const entryScroll=await page.evaluate(()=>scrollY);assert.ok(entryScroll>0);
 await openSidebar(page,'habits');await settleShell();
 await page.waitForFunction(()=>scrollY===0);
 assert.equal(await page.evaluate(()=>scrollY),0,'Opening inline mobile Habits starts at the top');
 assert.equal(await page.evaluate(()=>document.body.style.position),'','Inline Habits keeps ordinary page scrolling unlocked');
 await page.evaluate(()=>scrollTo(0,180));
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 assert.equal(await page.evaluate(()=>scrollY),180,'Opening reset does not pin subsequent reading to the top');
 await page.evaluate(()=>Today.use('sidebar').close(true));
 assert.equal(await page.evaluate(()=>scrollY),180,'Closing inline Habits preserves the current reading position');
 await page.evaluate(()=>{document.getElementById('main-app').style.minHeight='';scrollTo(0,0);delete visualViewport.height;delete visualViewport.offsetTop;});
 await mobileCDP.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:0,bottom:0,left:0,right:0}});
 await mobileCDP.send('Emulation.clearDeviceMetricsOverride');
 await mobileCDP.detach();
 for(const width of [1280,736,390,320]){
  await page.setViewport({width,height:900});
  for(const id of ['habits','about','memory']){
   await openSidebar(page,id);
   await page.waitForFunction(()=>document.getElementById('sidebarRoot').getAnimations({subtree:true}).every(a=>!Number.isFinite(a.effect.getTiming().iterations)||a.playState!=='running'));
   const state=await page.evaluate(()=>{
    const panel=document.getElementById('sidebarRoot'),close=panel.querySelector('[data-sidebar-close]'),r=close.getBoundingClientRect();
    return {noPanelNav:!panel.querySelector('.sb-panel-nav,.sb-panel-btn,[aria-label="Sections"]'),role:panel.getAttribute('role'),named:!!panel.getAttribute('aria-label'),inert:document.getElementById('main-app').inert,visible:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===close,overflow:panel.scrollWidth>panel.clientWidth+1,chevron:close.querySelector('path').getAttribute('d')};
   });
   assert.ok(state.noPanelNav,'No panel-switching icon row at '+width+'px');assert.equal(state.role,width>600||id==='habits'?'complementary':'dialog');assert.ok(state.named&&state.visible&&!state.overflow);assert.equal(state.inert,width<=600&&id!=='habits');
   assert.equal(state.chevron,width>600?'M8 5l5 5-5 5':id==='habits'?'M5 12l5-5 5 5':'M5 8l5 5 5-5','Only inline phone Habits collapses upward');
   if(width>600)assert.deepEqual(await page.evaluate(()=>[document.documentElement,document.body].map(node=>getComputedStyle(node).backgroundColor)),pageBacking,'Desktop panes retain the original page backing');
   await page.screenshot({path:join(root,`.context/ci-test-results/sidebar/${id}-${width}.png`)});
  }
 }
 // Closing on a phone: a full-screen panel leaves whole, with the list ready behind it; Habits
 // folds up in the page. Neither may vanish in one frame.
 await page.setViewport({width:390,height:900});
 await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}]);
 for(const id of ['memory','about','connections','habits']){
  await openSidebar(page,id);
  await page.waitForFunction(()=>!document.getElementById('sidebarRoot').classList.contains('entering'));
  const leaving=await page.evaluate(async()=>{
   const sb=Today.use('sidebar'),root=document.getElementById('sidebarRoot'),host=document.getElementById('habitsPanel');
   const closed=sb.close(),moving=document.getAnimations().find(a=>a.animationName==='exSheetOut'||(a.effect.target===host&&!a.animationName));
   if(!moving)return {moving:false};
   moving.pause();moving.currentTime=moving.effect.getTiming().duration/2;
   const target=moving.effect.target,css=getComputedStyle(target),half={moving:true,visible:!root.hidden,fading:+css.opacity>0&&+css.opacity<1,pageReady:!document.body.classList.contains('ex-open')&&document.body.style.position===''};
   moving.play();await closed;
   return {...half,gone:root.hidden&&!host.getAnimations().length&&(target!==host||host.hidden)};
  });
  assert.deepEqual(leaving,{moving:true,visible:true,fading:true,pageReady:true,gone:true},id+' leaves with motion on a phone');
 }
 await page.setViewport({width:1280,height:900});
 await page.evaluate(()=>{const sb=Today.use('sidebar');sb.open('habits');window.__oldClose=sb.close();sb.open('about');});
 await page.evaluate(()=>__oldClose);assert.equal(await page.evaluate(()=>Today.use('sidebar').isOpen('about')),true,'An old close must not unmount a new panel');
 await page.evaluate(()=>Today.use('sidebar').close(true));
 await page.click('#habitsBtn');
 await page.waitForSelector('#sidebarRoot [data-sidebar-close]',{visible:true});
 await page.click('#sidebarRoot [data-sidebar-close]');
 await page.waitForFunction(()=>document.getElementById('sidebarRoot').hidden);
 assert.equal(await page.evaluate(()=>document.activeElement.id),'habitsBtn','Close returns focus to the opener');
 // Openers sit on the Today side of the boundary. On every panel, including Explore, the
 // side under the cursor owns input from the moment the panel opens: capture stays without
 // any detour through the panel, and moving within the list never loses it.
 for(const width of [1280,736]){
  await page.setViewport({width,height:900});
  for(const [id,opener]of [['habits','#habitsBtn'],['about','#infoBtn'],['memory','#todayLogo'],['explore','#trelloBtn']]){
   await page.mouse.move(80,220);await page.click(opener);
   await page.waitForFunction(id=>Today.use('sidebar').isOpen(id)&&!document.getElementById('sidebarRoot').classList.contains('entering'),{},id);
   await page.mouse.move(80,240);await page.mouse.move(90,250);
   await page.waitForFunction(()=>{const bar=document.getElementById('addTaskBar'),s=getComputedStyle(bar);return s.visibility==='visible'&&s.opacity==='1'&&!bar.inert;});
   if(id==='habits')await page.screenshot({path:join(root,`.context/ci-test-results/sidebar/habits-capture-${width}.png`)});
   const input=await page.$('#newTask'),box=await input.boundingBox();
   assert.ok(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id==='newTask',{x:box.x+box.width/2,y:box.y+box.height/2}),id+' restores a usable task input');
   await input.click();await page.keyboard.type('Fictional capture draft');
   await page.mouse.move(width-20,250);
   assert.equal(await page.evaluate(()=>document.activeElement.id),'newTask','Hover cannot steal an active capture draft');
   await page.click('#sidebarRoot .ex-sheet-head');
   assert.equal(await page.$eval('#newTask',node=>node.value),'Fictional capture draft','Explicit pane selection retains the draft');
   await page.$eval('#newTask',node=>{node.value='';node.dispatchEvent(new Event('input',{bubbles:true}));});
   await page.evaluate(()=>Today.use('sidebar').close(true));
  }
 }
 // Memory opened from About's week goes back to About, where it was left; opened on its own it hides.
 const star=await page.evaluate(()=>{const mid=n=>{const r=n.getBoundingClientRect();return [(r.left+r.right)/2,(r.top+r.bottom)/2];},b=document.getElementById('trelloBtn'),[x,y]=mid(b),[u,v]=mid(b.querySelector('.ai-star'));return Math.max(Math.abs(x-u),Math.abs(y-v));});
 assert.ok(star<0.5,'The Explore star sits in the middle of its button: '+star);
 for(const width of [1280,390]){
  await page.setViewport({width,height:500});
  const control=()=>page.$eval('#sidebarRoot [data-sidebar-close]',node=>[node.getAttribute('aria-label'),node.querySelector('path').getAttribute('d')]);
  const fromWeek=async()=>{await page.evaluate(()=>{const v=document.querySelector('#sidebarRoot .ex-sheet-scroll');v.scrollTop=40;window.__left=v.scrollTop;document.getElementById('weekMoreBtn').click();});await page.waitForFunction(()=>Today.use('sidebar').isOpen('memory'));};
  const returned=()=>page.evaluate(()=>({open:Today.use('sidebar').isOpen('about'),place:document.querySelector('#sidebarRoot .ex-sheet-scroll').scrollTop===__left,focus:document.activeElement.id}));
  await openSidebar(page,'about');await fromWeek();
  assert.deepEqual(await control(),['Back to About','M12 5l-5 5 5 5']);
  await page.click('#sidebarRoot [data-sidebar-close]');
  assert.deepEqual(await returned(),{open:true,place:true,focus:'weekMoreBtn'},'Back returns to About at '+width);
  assert.equal((await control())[0],'Hide About');
  if(width<=600){
   await fromWeek();await page.evaluate(()=>history.back());await page.waitForFunction(()=>Today.use('sidebar').isOpen('about'));
   assert.deepEqual(await returned(),{open:true,place:true,focus:'weekMoreBtn'},'The phone back gesture returns to About too');
  }
  await page.evaluate(()=>Today.use('sidebar').open('memory'));assert.equal((await control())[0],'Hide Memory','Any other way into Memory keeps Hide');
  await page.click('#sidebarRoot [data-sidebar-close]');await page.waitForFunction(()=>document.getElementById('sidebarRoot').hidden);
 }
 await page.setViewport({width:1280,height:900});
 await page.click('#habitsBtn');
 await page.waitForFunction(()=>!document.getElementById('sidebarRoot').classList.contains('entering'));
 await page.click('#habitNewBtn');
 await page.waitForFunction(()=>document.activeElement.id==='habitInput');
 await page.waitForFunction(()=>getComputedStyle(document.getElementById('addTaskBar')).visibility==='hidden');
 await page.keyboard.type('Fictional habit draft');await page.mouse.move(80,250);
 assert.equal(await page.evaluate(()=>document.activeElement.id),'habitInput','Hover cannot interrupt naming a habit');
 assert.equal(await page.$eval('#addTaskBar',node=>getComputedStyle(node).visibility),'hidden');
 await page.click('.task-text');
 assert.equal(await page.$eval('#habitInput',node=>node.value),'Fictional habit draft','Explicit task selection preserves the habit draft');
 await page.keyboard.press('Escape');await page.evaluate(()=>Today.use('sidebar').close(true));
 // A cold Explore entry replaces content inside the existing frame. Observe the
 // whole transition: a settled screenshot cannot detect a replayed entrance.
 await openSidebar(page,'about');
 await page.waitForFunction(()=>!document.getElementById('sidebarRoot').getAnimations().some(a=>a.playState==='running'));
 await page.evaluate(()=>{const root=document.getElementById('sidebarRoot');window.__switchClasses=[];window.__switchObserver=new MutationObserver(records=>{for(const record of records)__switchClasses.push(record.oldValue||'',root.className);});__switchObserver.observe(root,{attributes:true,attributeFilter:['class'],attributeOldValue:true});window.__frame=root;});
 await page.click('#trelloBtn');
 await page.waitForFunction(()=>{try{return Today.use('exploration').isOpen();}catch{return false;}});
 await page.mouse.move(80,220);await page.waitForFunction(()=>document.body.classList.contains('ex-task-active'));assert.ok(true,'Explore follows the pointer like every panel: over the list, capture owns input (the owner, November 8)');
 assert.ok(await page.evaluate(()=>__frame===document.getElementById('sidebarRoot')&&!__switchClasses.some(value=>/\b(entering|leaving)\b/.test(value))),'Cold Explore switches content without replaying shell motion');
 await page.click('#trelloBtn');await page.waitForFunction(()=>document.getElementById('sidebarRoot').hidden);
 assert.equal(await page.$eval('#trelloBtn',node=>node.getAttribute('aria-expanded')),'false','Explore repeats the same toggle-close contract as other header buttons');
 for(const id of ['habits','about','memory']){
  await openSidebar(page,id);await page.waitForFunction(()=>!document.getElementById('sidebarRoot').getAnimations().some(a=>a.playState==='running'));
  await page.evaluate(()=>__switchClasses=[]);await page.click('#trelloBtn');await page.waitForFunction(()=>Today.use('sidebar').isOpen('explore'));
  assert.ok(await page.evaluate(()=>__frame===document.getElementById('sidebarRoot')&&!__switchClasses.some(value=>/\b(entering|leaving)\b/.test(value))),'Warm '+id+' → Explore preserves the frame');
 }
 await page.evaluate(()=>__switchObserver.disconnect());await page.click('#trelloBtn');await page.waitForFunction(()=>document.getElementById('sidebarRoot').hidden);
 await page.setViewport({width:390,height:900});await openSidebar(page,'about');
 await page.focus('#sidebarRoot [data-sidebar-close]');await page.keyboard.down('Shift');await page.keyboard.press('Tab');await page.keyboard.up('Shift');
 assert.ok(await page.evaluate(()=>document.getElementById('sidebarRoot').contains(document.activeElement)&&!document.activeElement.matches('[data-sidebar-close]')),'Shift+Tab from Hide wraps to the last panel control');
 await page.keyboard.press('Tab');
 assert.ok(await page.evaluate(()=>document.activeElement.matches('#sidebarRoot [data-sidebar-close]')),'Tab from the last control wraps back to Hide');
 await page.evaluate(()=>Today.use('sidebar').close(true));
 assert.deepEqual(await page.evaluate(()=>['main-app','sticky-header','addTaskBar'].map(id=>document.getElementById(id).inert)),[false,false,false]);
 // A held real fadeIn must fence paint sampling; the old fadeInPlain-only wait misses it.
 await page.evaluate(()=>{
  Today.use('sidebar').open('about');
  window.__paintFade=document.getElementById('sidebarRoot').getAnimations({subtree:true}).find(a=>a.animationName==='fadeIn');
  if(!__paintFade)throw Error('Phone entrance must expose its actual fadeIn');
  __paintFade.pause();__paintFade.currentTime=__paintFade.effect.getTiming().duration/2;
 });
 let paintSettled=false;
 const heldPaint=settleShell().then(()=>{paintSettled=true;});
 await page.evaluate(()=>Promise.all(document.getElementById('sidebarRoot').getAnimations({subtree:true}).filter(a=>/^(ex|fadeInPlain)/.test(a.animationName||'')).map(a=>a.finished.catch(()=>{}))));
 assert.equal(paintSettled,false,'A partial fade remains outside the paint acceptance window');
 await page.evaluate(()=>__paintFade.finish());await heldPaint;
 assert.equal(paintSettled,true,'Paint sampling is released after the real fade finishes');
 await page.evaluate(()=>Today.use('sidebar').close(true));
 // The visual viewport may shrink before/during keyboard display. Its composer
 // stays fitted while the same surface paints through the layout viewport bottom.
 for(const width of [320,390]){
  await page.setViewport({width,height:900});
  for(const id of ['about','memory','explore']){
   await openSidebar(page,id);
   // Sample settled paint: a partial view fade can round premultiplied surface
   // channels down by one on Linux. Keep exact color/alpha assertions below.
   await settleShell();
   for(const height of [710,900]){
    await page.evaluate(height=>{Object.defineProperty(visualViewport,'height',{configurable:true,value:height});visualViewport.dispatchEvent(new Event('resize'));},height);
    await page.waitForFunction(height=>Math.abs(document.getElementById('sidebarRoot').getBoundingClientRect().height-height)<1,{},height);
    // fitViewport uses rAF; layout is updated but paint may not have flushed. One
    // extra frame ensures the compositor has painted before the pixel assertion.
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(r)));
    const bg=await page.$eval('#sidebarRoot',node=>getComputedStyle(node).backgroundColor.match(/\d+/g).slice(0,3).map(Number));
    const bytes=await page.screenshot({fullPage:false}),image=PNG.sync.read(bytes);
    await writeFile(join(root,`.context/ci-test-results/sidebar/${id}-${width}-${height}-bottom.png`),bytes);
    // x=0..7: leftmost sidebar margin; avoids content card borders that anti-alias at x≈15.
    for(let y=892;y<900;y++)for(let x=0;x<8;x++){const i=(y*image.width+x)*4;assert.ok(image.data[i+3]===255&&bg.every((channel,n)=>image.data[i+n]===channel),'Mobile '+id+' paints through the bottom edge at '+width+'/'+height);}
   }
  }
  await page.evaluate(()=>Today.use('sidebar').close(true));
 }
 // Desktop Focus recedes every peer panel and remains dim on hover; closing
 // Focus restores ordinary pane dimming. Reduced motion keeps the same state.
 await page.setViewport({width:1280,height:900});
 await page.evaluate(()=>document.addEventListener('click',e=>window.__lastFocusClick={tag:e.target.tagName,cls:e.target.className,id:e.target.id},true));
 const settlePanes=()=>new Promise(r=>setTimeout(r,450));
 const panes=()=>page.evaluate(()=>{const scrim=document.getElementById('exScrim'),bar=document.getElementById('addTaskBar'),s=getComputedStyle(bar);
  return {dimmed:!scrim.hidden&&parseFloat(getComputedStyle(scrim).opacity)>.01,capture:s.visibility==='visible'&&parseFloat(s.opacity)>.9&&!bar.inert};});
 for(const reduced of [false,true]){
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]);
  for(const id of ['habits','about','memory','explore']){
   if(id==='explore'){await page.click('#trelloBtn');await page.waitForFunction(()=>Today.use('sidebar').isOpen('explore'));}else await openSidebar(page,id);
   await page.waitForFunction(()=>!document.getElementById('sidebarRoot').classList.contains('entering'));
   await page.click('.task-text');
   assert.ok(await page.evaluate(()=>window._focusUIActive),'Focus click '+id+' '+JSON.stringify(await page.evaluate(()=>window.__lastFocusClick)));
   await page.waitForFunction(()=>document.body.classList.contains('focus-locked')&&parseFloat(getComputedStyle(document.getElementById('sidebarRoot'),'::after').opacity)>.9);
   await page.mouse.move(1260,200);
   assert.ok(await page.evaluate(()=>parseFloat(getComputedStyle(document.getElementById('sidebarRoot'),'::after').opacity)>.9),'Focus keeps '+id+' dim when hovered');
   // Capture follows the pointer in Focus, but the task never dims.
   await settlePanes();assert.deepEqual(await panes(),{dimmed:false,capture:false},'hovering '+id+' in Focus hides the input bar without dimming the task');
   await page.mouse.move(300,500);
   await settlePanes();assert.deepEqual(await panes(),{dimmed:false,capture:true},'back over the tasks from '+id+', the input bar returns');
   await page.keyboard.press('Escape');
   await page.waitForFunction(()=>!document.body.classList.contains('focus-locked')&&document.querySelector('.focus-timer').hidden&&!document.getElementById('main-app').classList.contains('focus-exiting')&&parseFloat(getComputedStyle(document.getElementById('sidebarRoot'),'::after').opacity)<.5);
  }
 }
 // Leaving Focus with the pointer still on the sidebar brings ordinary dimming back.
 await openSidebar(page,'about');await page.click('.task-text');await page.waitForFunction(()=>document.body.classList.contains('focus-locked'));
 await page.mouse.move(1260,200);await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.getElementById('sidebarRoot').inert&&!document.body.classList.contains('focus-locked'));
 await page.mouse.move(1255,210);await settlePanes();assert.deepEqual(await panes(),{dimmed:true,capture:false},'ordinary dimming returns after Focus');
 // A habit in Focus lives in the sidebar: capture still appears over the list, and its timer never dims.
 await page.evaluate(()=>{habitsList=[{id:'habit_a',name:'Read'}];localStorage.setItem('today_habits',JSON.stringify(habitsList));});
 await openSidebar(page,'habits');await page.waitForSelector('#sidebarRoot .habit');
 await page.evaluate(()=>(document.querySelector('#sidebarRoot .habit .habit-name')||document.querySelector('#sidebarRoot .habit')).click());
 await page.waitForSelector('#sidebarRoot .habit.focused');
 for(const [x,capture]of [[1200,false],[300,true]]){
  await page.mouse.move(x,500);await page.mouse.move(x+4,504);await settlePanes();
  assert.deepEqual(await panes(),{dimmed:false,capture},'habit Focus at '+x);
  assert.equal(await page.evaluate(()=>parseFloat(getComputedStyle(document.getElementById('sidebarRoot'),'::after').opacity)),0,'the habit timer stays bright at '+x);
 }
 await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.querySelector('.habit.focused'));
 assert.deepEqual(errors,[]);console.log('✓ Sidebar: all panels, phone/desktop layout, native controls, close/reopen races and focus restoration');
}finally{await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
