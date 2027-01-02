// Lazy entry coordination; the main app only registers the open action.
(function(){
'use strict';
let explorationLoading=null,explorationUI=null,baseLoading=null;
function base(){return baseLoading ||= import('/assets/exploration-core.js').then(()=>import('/assets/exploration-files.js')).then(()=>import('/assets/exploration-context.js')).catch(error=>{baseLoading=null;throw error;});}
    async function openExploration(event, button, place, isCurrent = ()=>true) {
      event.stopPropagation();
      const kind = button.dataset.exOrigin || 'memory';
      const clickedReading = button.dataset.exNudgeText;
      const recordedReading = kind === 'nudge' && typeof _memoryLineFor === 'function' ? _memoryLineFor('morning nudge',_localISO()) : null;
      const context = kind === 'dream' && place?.dream ? [
        {source_type:'Dream retelling',text:place.dream.retelling},
        ...(place.dream.reading ? [{source_type:'AI dream reading',text:place.dream.reading}] : [])
      ] : clickedReading && recordedReading?.text === clickedReading && Today.use('nudge').currentLine() === clickedReading
        ? {source_type:'AI reading',text:clickedReading} : null;
      if (kind === 'dream' && place) delete place.dream;
      place ||= {kind,button,wasOpen:kind === 'memory' && Today.use('sidebar').isOpen('memory'),label:kind === 'memory' ? '← memory' : '← today'};
      if (!explorationLoading) explorationLoading = base().then(()=>import('/assets/exploration.js')).then(()=>Today.use('exploration')).catch(error=>{explorationLoading=null;throw error;});
      try {
        explorationUI = await explorationLoading;
        if(!isCurrent())return;
        await explorationUI.open({
          // Explore sits beside Memory and the list, so closing it leaves both exactly as they were.
          restore(from){
            // Return focus to the opener; if it has gone (e.g. Memory closed meanwhile), the
            // always-present list entry.
            const visible = node => node?.isConnected && node.getClientRects().length;
            const target = [from.button, document.querySelector('#explorationEntry button')].find(visible);
            target?.focus();
          },
          sources:supportIds=>Today.use('exploration-context').collect(supportIds),
          addTask(text){
            const existing = manualTasks.find(task=>task.text === text && !doneIds.has(task.id));
            return existing?.id || Today.use('task-actions').addTaskFromText(text);
          }
        },place,context);
      } catch (error) { explorationLoading=null;throw error; }
    }
    const explorationObserver = new MutationObserver(()=>{
      explorationUI?.refreshSources();
    });
    explorationObserver.observe(document.getElementById('manualList'),{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
    explorationObserver.observe(document.getElementById('dayNudge'),{attributes:true,attributeFilter:['class'],childList:true,subtree:true});
    explorationObserver.observe(document.getElementById('sidebarRoot'),{childList:true});

Today.define('exploration-entry',{open:openExploration,hide:()=>explorationUI?.hide(),isOpen:()=>!!explorationUI?.isOpen?.(),clearInfluence:()=>explorationUI?.clearInfluence()});
})();
