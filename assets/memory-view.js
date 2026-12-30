// Native Memory presentation, loaded ahead of use. All rows come from the existing records.
(function(){
'use strict';
let hooks, freshVisit=true, chosen=null, keptWatch=null;
const h=value=>esc(String(value??''));
function model(retained = new Set()) {
 const m=appMemory;
 if(!m)return {known:[],waiting:[],patterns:[],readings:[]};
      const allDailyHistory = safeJSON('today_daily_history', []);
      if (allDailyHistory.length > 0 && !allDailyHistory[0].tasksAddedFixed) {
        allDailyHistory.sort((a, b) => a.date.localeCompare(b.date));
        for (let _i = allDailyHistory.length - 1; _i >= 0; _i--) {
          const _prev = _i > 0 ? allDailyHistory[_i - 1].tasksAdded : 0;
          const _raw  = allDailyHistory[_i].tasksAdded || 0;
          const _delta = Math.max(0, _raw - _prev);
          allDailyHistory[_i].tasksAdded = _delta;
          allDailyHistory[_i].tasksAddedFixed = true;
        }
        localStorage.setItem('today_daily_history', JSON.stringify(allDailyHistory));
      }
      if (!localStorage.getItem('today_tasksAdded_v2')) {
        let _dirty = false;
        for (const _e of allDailyHistory) {
          if (_e.tasksAddedFixed) { _e.tasksAdded = 0; _dirty = true; }
          _e.tasksAddedFixed = true;
        }
        if (_dirty) localStorage.setItem('today_daily_history', JSON.stringify(allDailyHistory));
        localStorage.setItem('today_tasksAdded_v2', '1');
      }
      const semanticItems = [];
      const peakHour = m.preferences?.peakHour;
      if (peakHour !== null && peakHour !== undefined) {
        const _fmtH = h => h === 0 ? 'midnight' : h < 12 ? `${h}am` : h === 12 ? '12pm' : `${h-12}pm`;
        const _hourCounts = typeof _memoryHourCounts === 'function' ? _memoryHourCounts() : (m.patterns?.completionsByHour || {});
        const _peakCount = _hourCounts[String(peakHour)] || 1;
        const _thresh = _peakCount * 0.5;
        const _activeHours = Object.entries(_hourCounts)
          .filter(([, c]) => c >= _thresh).map(([h]) => parseInt(h)).sort((a, b) => a - b);
        const _runs = []; let _run = [_activeHours[0]];
        for (let i = 1; i < _activeHours.length; i++) {
          if (_activeHours[i] - _activeHours[i-1] <= 1) { _run.push(_activeHours[i]); }
          else { _runs.push(_run); _run = [_activeHours[i]]; }
        }
        _runs.push(_run);
        const _peakRun = _runs.find(r => r.includes(parseInt(peakHour))) || [parseInt(peakHour)];
        if (_peakRun.length >= 2) {
          const _s = _peakRun[0], _e = _peakRun[_peakRun.length - 1];
          semanticItems.push({ record_id:'fact:peak-hour',semantic_basis:_hourCounts,text: `most tasks done between ${_fmtH(_s)}–${_fmtH(_e)}` });
        } else {
          const h = parseInt(peakHour);
          semanticItems.push({ record_id:'fact:peak-hour',semantic_basis:_hourCounts,text: `most tasks done around ${_fmtH(h)}` });
        }
      }
      const samples = m.patterns?.taskLifespanSamples || [];
      if (samples.length >= 5) {
        const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
        let lifespanText;
        if (avg < 0.5) lifespanText = 'most tasks close the same day';
        else if (avg < 1.5) lifespanText = 'tasks typically take about a day to close';
        else lifespanText = `tasks typically close in about ${Math.round(avg)} day${Math.round(avg) === 1 ? '' : 's'}`;
        semanticItems.push({ record_id:'fact:lifespan',semantic_basis:[...samples].sort((a,b)=>a-b),text: lifespanText });
      }
      const best = m.patterns?.bestStreak || 0;
      const _curStreak = parseInt(localStorage.getItem('stat_streak') || '0');
      if (best >= 3 && best > _curStreak) semanticItems.push({ record_id:'fact:streak',semantic_basis:[best,_curStreak],text: `longest streak: ${best} day${best === 1 ? '' : 's'}` });

      const readings = [];
      semanticItems.push(...hooks.outcomes(m).map(row=>({...row,semantic_basis:row.text.startsWith('most common')?m.patterns?.letgoReasons:(m.taskOutcomes||[]).slice(-300).map(e=>[e.key||e.id,e.date,e.outcome,e.obligation]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))),record_id:row.text.startsWith('most common')?'fact:letgo-reason':row.text.startsWith('obligation')?'fact:obligation-outcomes':'fact:returns'})));
      hooks.computed(semanticItems.map(i => i.text));
      for (const i of hooks.inferences()) {
        const row = { text: i.text, seen: `Seen in ${i.seenWeeks.length} week${i.seenWeeks.length === 1 ? '' : 's'}`, rejectKey: `${i.type}:${i.id}`, basis: [i.lastSeen,i.seenWeeks], semantic_basis:meaning(i), source: `TODAY’s reading · recurred in ${i.seenWeeks.length} weeks · unconfirmed by you` };
        semanticItems.push(row); readings.push(row);
      }
      (m.memory?.episodic || []).filter(i => hooks.live(i)).forEach(i => readings.push({ text: i.text, seen: 'This week', rejectKey: `episodic:${i.id}` }));

      const _fmtDay = iso => {
        const d = new Date(String(iso).slice(0, 10) + 'T00:00:00');
        return isNaN(d.getTime()) ? String(iso) : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      };
      const _strip = t => (typeof _stripTag === 'function' ? _stripTag(t || '') : String(t || '')).trim();
      const knownItems = [];

      const _revoked = m.revokedKnownItems || {};
      const _returning = Object.entries(m.returningTasks || {})
        .filter(([id, t]) => t && t.text && !_revoked['rt:' + id])
        .sort(([, a], [, b]) => Number((parseInt(b.focusSessions) || 0) > 0) - Number((parseInt(a.focusSessions) || 0) > 0)
          || (b.dayCount || 0) - (a.dayCount || 0));
      for (const [index, [_rtId, t]] of _returning.entries()) {
        if (index >= 5 && !retained.has('known:rt:' + _rtId)) continue;
        const n = parseInt(t.focusSessions) || 0;
        knownItems.push({ text: `returning · "${_strip(t.text)}" — on the list ${t.dayCount} days, ` +
          (n > 0 ? `${n} focus session${n > 1 ? 's' : ''}` : 'no focus sessions recorded'),
          revokeKey: 'rt:' + _rtId, supportOnly: index >= 5 });
      }

      const _soonList = typeof soonTasks !== 'undefined' && Array.isArray(soonTasks) ? soonTasks : [];
      const _soonWaiting = _soonList
        .filter(t => t && t.id && t.text && t.zoneChangedAt && !_revoked['sn:' + t.id])
        .map(t => ({ t, days: Math.floor((Date.now() - new Date(t.zoneChangedAt).getTime()) / 86400000) }))
        .filter(e => e.days >= 7)
        .sort((a, b) => b.days - a.days);
      const waitingItems = _soonWaiting.flatMap(({ t, days }, index) => index < 5 || retained.has('known:sn:' + t.id) ? [{
        text: `in Soon · "${_strip(t.text)}" — kept here ${days} days`, revokeKey: 'sn:' + t.id, supportOnly: index >= 5,
      }] : []);

      const _pendingObl = (m.obligationHistory || [])
        .filter(e => e && e.text && !e.done && !e.letgo)
        .filter(e => !_revoked['oh:' + e.date + '|' + (e.text || '').slice(0, 40)])
        .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
      for (const [index, e] of _pendingObl.entries()) {
        if (index >= 5 && !retained.has('known:oh:' + e.date + '|' + e.text.slice(0, 40))) continue;
        knownItems.push({ text: `obligation · "${_strip(e.text)}" — added ${_fmtDay(e.date)}, still open`,
          revokeKey: 'oh:' + e.date + '|' + (e.text || '').slice(0, 40), supportOnly: index >= 5 });
      }

 return {known:knownItems,waiting:waitingItems,patterns:semanticItems,readings};
}
function records(supportIds = []) {
 const m=model(new Set(supportIds.slice(0,96)));
 const rows=[...m.known,...m.waiting,...m.patterns];
 return [...rows.filter(row=>!row.supportOnly),...rows.filter(row=>row.supportOnly)].map(row=>({
   id:row.rejectKey?'memory:'+row.rejectKey:row.revokeKey?'known:'+row.revokeKey:row.record_id||'fact:'+row.text,
   signature_text:row.revokeKey?row.text.replace(/on the list \d+ days|kept here \d+ days|\d+ focus sessions?/g,'recorded activity'):row.text,
   text:row.text,source_type:row.source || (row.rejectKey?'AI reading · unconfirmed':row.revokeKey?'task record':'counted from tasks'),
   evidence_kind:row.rejectKey?'AI interpretation':row.revokeKey?'task record':'counted fact',basis:row.basis || [],cleared_at:appMemory?.clearedAt || '',
   semantic_basis:row.semantic_basis??row.basis??[],
   ...(row.supportOnly?{selectable:false}:{})
 }));
}
// Re-observation and display flags are housekeeping. Retain all other stored
// provenance, including actual supporting weeks, status and supplied evidence.
function meaning(item){const {lastSeen,isNew,...rest}=item;return {...rest,seenWeeks:[...(rest.seenWeeks||[])].sort()};}

// ── The screen: three patterns, what TODAY noticed, dreams and days ─
const clock=n=>`${(n+11)%12+1}${n%24<12?'am':'pm'}`;
const span=(a,b)=>(a<12)===(b%24<12)?`${(a+11)%12+1}–${clock(b)}`:`${clock(a)}–${clock(b)}`;
const between=(a,b)=>`between ${span(a,b).replace('–',' and ')}`;
const SHARES=[[.2,'a fifth'],[.25,'a quarter'],[1/3,'a third'],[.5,'half'],[2/3,'two thirds'],[.75,'three quarters'],[.9,'nine in ten']];
const share=x=>x>.95?'Nearly all':'About '+SHARES.reduce((a,b)=>Math.abs(b[0]-x)<Math.abs(a[0]-x)?b:a)[1];
const say=(text,meta)=>`<div class="memory-say"><p>${h(text)}</p>${meta?`<p class="memory-meta">${h(meta)}</p>`:''}</div>`;
const plural=(n,word)=>`${n} ${word}${n===1?'':'s'}`;

// Bars: [label, count]. hot marks what the sentence is about; axis thins the labels of a long scale.
function chart(rows,hot,label,axis=1) {
 const top=Math.max(1,...rows.map(row=>row[1]));
 return `<div class="memory-chart${axis>1?' memory-chart--scale':''}" role="img" aria-label="${h(label)}">${rows.map(([name,count],index)=>
  `<span class="memory-bar${hot.includes(index)?' hot':''}" data-tip="${h(name)}: ${count}"><span class="memory-bar-count">${axis>1?'':count}</span><span class="memory-bar-track"><i style="height:${count?Math.max(4,Math.round(count/top*100)):0}%"></i></span><span class="memory-bar-name">${index%axis?'':h(name)}</span></span>`).join('')}</div>`;
}

// Every pattern reads the same 30 days, said once under the heading.
const PERIOD='Last 30 days';
const dayBack=n=>{const d=new Date();d.setDate(d.getDate()-n);return _localISO(d);};
const outcomes=m=>{const since=dayBack(30);return (m.taskOutcomes||[]).filter(e=>e?.date&&e.outcome&&String(e.date)>=since);};
// A task finished, reopened and finished again counts once, by its last row.
const lastOf=(rows,id)=>[...rows.reduce((all,e)=>{const prev=all.get(id(e));return !prev||String(e.date)>=String(prev.date)?all.set(id(e),e):all;},new Map()).values()];

// Tasks done on a typical day of each weekday. The middle one, so a single big Sunday changes
// nothing, and no bar is singled out: the days are shown, not ranked. Four of each at least.
const WEEK=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
function weekdays(m) {
 const days=m.patterns?.completionHourDays||{},first=Object.keys(days).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)).sort()[0];
 if(!first)return '';
 const by=WEEK.map(()=>[]);
 // Today is still going; days without a finished task count as none.
 for(let n=1;n<=90;n++){const iso=dayBack(n);if(iso<first)break;by[(new Date(iso+'T12:00:00').getDay()+6)%7].push(Object.values(days[iso]||{}).reduce((sum,c)=>sum+(parseInt(c)||0),0));}
 if(by.some(list=>list.length<4))return '';
 const rows=by.map((list,i)=>{list.sort((a,b)=>a-b);return [WEEK[i],Math.round((list[(list.length-1)>>1]+list[list.length>>1])/2)];});
 if(rows.every(row=>!row[1]))return '';
 return `<div class="memory-more">${say('Tasks done on a typical day','Last 90 days')}${chart(rows,[],'Tasks done on a typical day. '+rows.map(row=>row.join(': ')).join(', ')+'.')}</div>`;
}
function whenPattern(m) {
 const counts=_memoryRecentHours();if(!counts)return null;
 const at=n=>parseInt(counts[n])||0,hours=Array.from({length:24},(_,n)=>n),total=hours.reduce((sum,n)=>sum+at(n),0);
 // The peak hour, the one About names, with its busier neighbour: two hours, never "9am to 6pm".
 const peak=_memoryDerivePeakHour(),start=peak===23||(peak>0&&at(peak-1)>at(peak+1))?peak-1:peak;
 const used=hours.filter(n=>at(n)),first=Math.min(6,used[0]),last=Math.max(21,used.at(-1));
 const shown=hours.slice(first,last+1),both=at(start)+at(start+1);
 return {id:'when',value:span(start,start+2),label:'best time',
  body:chart(shown.map(n=>[clock(n),at(n)]),[start-first,start+1-first],`Tasks done by hour. Most ${between(start,start+2)}.`,3)+
   say(`${share(both/total)} of your tasks get done ${between(start,start+2)}.`)+weekdays(m)};
}
function speedPattern(m) {
 // Tasks typed here carry the moment they were added in their id.
 const added=e=>/^manual_(\d{13})/.exec(e.id||'')?.[1],noon=iso=>new Date(iso+'T12:00:00').getTime();
 const days=lastOf(outcomes(m).filter(e=>e.outcome==='done'&&added(e)),e=>e.id)
  .map(e=>Math.round((noon(e.date)-noon(_localISO(new Date(+added(e)))))/86400000)).filter(n=>n>=0&&n<=365).sort((a,b)=>a-b),n=days.length;
 if(n<5)return null;
 // The middle task, not the average: a few old ones would make every task look slow.
 const middle=Math.round((days[(n-1)>>1]+days[n>>1])/2),count=(from,to)=>days.filter(d=>d>=from&&d<to).length;
 const bars=[['Same day',count(0,1)],['1–2 days',count(1,3)],['3–6 days',count(3,7)],['A week +',count(7,Infinity)]];
 const top=bars.reduce((best,row,index)=>row[1]>bars[best][1]?index:best,0),late=bars[3][1];
 return {id:'speed',value:middle<1?'<1d':`${middle}d`,label:'to finish',
  body:chart(bars,[top],'Tasks by days to finish. '+bars.map(row=>row.join(': ')).join(', ')+'.')+
   say([`${share(bars[0][1]/n)} are done the same day.`,'Most take a day or two.','Most take three to six days.','Most take a week or more.'][top])+
   (top<3&&late>bars[2][1]?say(`The rest often wait: ${late} took a week or more.`):'')};
}
const REASONS={not_relevant:'it stopped being relevant',no_energy:'you had no energy for it',lost_interest:'you lost interest',replaced:'something else replaced it'};
// Tasks moved from Soon to Today two weeks to three months ago: how many got done since.
// Each once, by its last move; two weeks give it time to be finished.
function soonLine(m) {
 const log=(m.taskOutcomes||[]).filter(e=>e?.date&&e.key),from=dayBack(90),until=dayBack(14);
 const moved=lastOf(log.filter(e=>e.outcome==='soon_pull'),e=>e.key).filter(e=>e.date>=from&&e.date<=until),n=moved.length;
 if(n<8)return '';
 const done=moved.filter(e=>log.some(x=>x.key===e.key&&x.outcome==='done'&&x.date>=e.date)).length,rate=done/n;
 const how=rate>=.85?'it almost always gets done':rate>=.6?'it usually gets done':rate<=.4?'it often stays undone':'';
 return how&&say(`When you move a task from Soon to Today, ${how}: ${done} of ${n}.`,'Moved two weeks to three months ago');
}
function letgoPattern(m,rows) {
 const log=outcomes(m),count=k=>log.filter(e=>e.outcome===k).length,done=count('done'),letgo=count('letgo');
 if(done+letgo<5)return null;
 const bars=[['Done',done],['Let go',letgo],['From Soon',count('soon_pull')],['Brought back',count('revive')]];
 // Why: at least five picked reasons, the top one over a third; ties are named together.
 const why=Object.entries(log.reduce((all,e)=>{if(e.outcome==='letgo'&&REASONS[e.reason])all[e.reason]=(all[e.reason]||0)+1;return all;},{}));
 const picked=why.reduce((sum,row)=>sum+row[1],0),most=Math.max(0,...why.map(row=>row[1]));
 const reasons=picked>=5&&most/picked>=.35?why.filter(row=>row[1]===most).map(row=>REASONS[row[0]]):[];
 // Have-tos against the rest: each task by its last result, eight or more on both sides.
 const ended=lastOf(log.filter(e=>['done','letgo'].includes(e.outcome)&&typeof e.obligation==='boolean'),e=>e.key||e.id);
 const rate=duty=>{const side=ended.filter(e=>e.obligation===duty);return side.length>=8?Math.round(side.filter(e=>e.outcome==='done').length/side.length*100):null;};
 const must=rate(true),rest=rate(false),{returns}=rows.find(row=>row.returns)||{};
 return {id:'letgo',value:String(letgo),label:'let go',
  body:chart(bars,[1],'What happened to tasks. '+bars.map(row=>row.join(': ')).join(', ')+'.')+
   say(letgo?`You finished ${done} and let ${letgo} go.`:`You finished ${done} and let none go.`)+
   (reasons.length?say(`When you let go, it is most often because ${reasons.join(' or ')}.`):'')+
   (must!==null&&rest!==null&&Math.abs(must-rest)>=15?say(`Things you have to do get done ${must<rest?'less':'more'} often: ${must}%, against ${rest}% for the rest.`):'')+
   soonLine(m)+
   // These two look further back: a task needs time to be done, or to come back.
   (returns?say(returns>1?`1 in ${returns} tasks you let go comes back within a month.`:'Most tasks you let go come back within a month.','Tasks let go one to three months ago'):'')};
}
function patternsHTML(m,rows) {
 const tiles=m?[whenPattern(m),speedPattern(m),letgoPattern(m,rows)].filter(Boolean):[];
 if(!tiles.length)return '<p class="memory-empty">Your best time, your pace and what you let go show up here after a few days of tasks.</p>';
 const open=tiles.find(tile=>tile.id===chosen)||tiles[0];
 return `<p class="memory-meta">${PERIOD}</p><div class="memory-tiles" role="tablist" aria-label="Your patterns">${tiles.map(tile=>`<button type="button" class="info-stat" role="tab" id="memoryTab-${tile.id}" aria-controls="memoryPattern" aria-selected="${tile===open}" tabindex="${tile===open?0:-1}" data-today-click="memory.pattern" data-today-keydown="memory.pattern-key" data-pattern="${tile.id}"><span class="info-stat-val">${h(tile.value)}</span><span class="info-stat-label">${tile.label}</span></button>`).join('')}</div>`+
  `<div class="memory-box" role="tabpanel" id="memoryPattern" aria-labelledby="memoryTab-${open.id}">${open.body}</div>`;
}

// The model writes lower case without a full stop; on screen a reading is a sentence.
const sentence=text=>{const t=String(text||'').trim();return t.charAt(0).toUpperCase()+t.slice(1)+(/[.!?…]$/.test(t)?'':'.');};
function readingRow(item) {
 const text=sentence(item.text),cut=text.lastIndexOf(' ')+1; // the star never wraps alone
 return `<div class="memory-item"><span class="memory-item-text"><span class="memory-item-body">${h(text.slice(0,cut))}<span class="memory-last-word">${h(text.slice(cut))} ${_AI_STAR}</span></span><span class="memory-source">${h(item.seen)}</span></span>`+
  `<button type="button" class="memory-item-btn" data-today-click="memory.hypothesis-reject" data-hypothesis="${h(item.rejectKey)}" aria-label="Not true about me: ${h(text)}">not me</button></div>`;
}
const CHEVRON='<svg class="memory-chevron" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5 8l5 5 5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// The line under a heading is the same open or closed.
function fold(id,name,line,body,open) {
 return `<details class="memory-section memory-fold" id="${id}"${open?' open':''}><summary id="${id}Title"><span class="memory-fold-name"><h3 class="memory-heading">${name}</h3><span class="memory-meta" id="${id}Line">${h(line)}</span></span>${CHEVRON}</summary><div class="memory-box">${body}</div></details>`;
}
// Dreams and feelings draw themselves, some of it late: read the line from what is on screen.
function keptLine(kept) {
 const feeling=kept.querySelector('.reflection-reading')?.textContent.trim();
 const image=kept.querySelector('.dream-recurrence-label [aria-hidden]')?.textContent.replace(/ \(\d+\)$/,'');
 const dreams=kept.querySelector('#dreamMemoryBlock .memory-item-text')?.textContent.match(/^\d+ dreams?/)?.[0];
 const text=image?`Keeps coming back: ${image}`:feeling?'How your days felt':dreams?dreams+' kept':'Nothing kept yet';
 const line=document.getElementById('memoryDreamsLine');if(line&&line.textContent!==text)line.textContent=text;
}
function learnedFrom(m) {
 if(!m?.firstSeen)return '';
 const since=new Date(m.firstSeen+'T12:00:00');if(isNaN(since))return '';
 const days=Math.min(m.totalDaysActive||0,Math.max(1,Math.round((Date.now()-since)/86400000)));
 const year=since.getFullYear()===new Date().getFullYear()?{}:{year:'numeric'};
 return days>0?`<p class="memory-meta memory-learned">Learned from ${plural(days,'active day')} since ${since.toLocaleDateString('en-US',{month:'short',day:'numeric',...year})}.</p>`:'';
}
function render(options) {
 hooks=options;
 const el=document.getElementById('memoryContent');if(!el)return;
 if(freshVisit)chosen=null;
 const was=id=>document.getElementById(id)?.open,noticedOpen=freshVisit||was('memoryNoticed')!==false,dreamsOpen=!freshVisit&&!!was('memoryDreams');
 freshVisit=false;
 const {patterns,readings}=model(),n=readings.length;
 el.innerHTML=`<section class="memory-section" aria-labelledby="memoryPatternsTitle"><h3 class="memory-heading" id="memoryPatternsTitle">Your patterns</h3>${patternsHTML(appMemory,patterns)}</section>`+
  fold('memoryNoticed','What TODAY noticed',n?`${n} guess${n===1?'':'es'} so far`:'Nothing yet',n?readings.map(readingRow).join(''):'<p class="memory-empty">A guess shows up here once it holds for three weeks.</p>',noticedOpen)+
  fold('memoryDreams','Dreams and days','','<div id="memoryKept"></div>',dreamsOpen);
 const kept=document.getElementById('memoryKept');
 Today.use('reflections')._reflectionRenderMemory(kept);Today.use('dreambank').renderMemory(kept);
 const dreams=document.getElementById('memoryDreams');let opened=dreams.open;
 dreams.addEventListener('toggle',()=>{const now=dreams.open&&!opened;opened=dreams.open;if(now&&kept.querySelector('.reflection-reading'))Today.use('reflections').readingShown();});
 keptWatch?.disconnect();keptWatch=new MutationObserver(()=>keptLine(kept));keptWatch.observe(kept,{childList:true,subtree:true,characterData:true});keptLine(kept);
 const footer=document.getElementById('memoryFooter');
 if(footer)footer.innerHTML=hooks.clearPending?'<div class="memory-footer"><span class="memory-confirm-msg">erase app records? Dropbox files stay.</span><span class="memory-confirm-actions"><button class="memory-clear-btn memory-clear-confirm" data-today-click="memory.clear-confirm">yes, clear</button><button class="btn-ghost memory-conn-link" data-today-click="memory.clear-cancel">cancel</button></span></div><p class="memory-empty">Dependent exploration readings are withheld. Their history stays in Dropbox until you forget the exploration.</p>':learnedFrom(appMemory)+'<div class="memory-footer"><button class="memory-clear-btn" data-today-click="memory.clear-request">clear all memory</button></div>';
 Today.use('reflections').renderFeedbackFooter();
}
function choose(id,focus) {
 chosen=id;
 const section=document.querySelector('#memoryContent > .memory-section');if(!section||!appMemory)return;
 const heading=section.querySelector('.memory-heading').outerHTML;
 section.innerHTML=heading+patternsHTML(appMemory,model().patterns);
 if(focus)document.getElementById('memoryTab-'+id)?.focus({preventScroll:true});
}
function patternKey(event,tab) {
 const step={ArrowRight:1,ArrowLeft:-1}[event.key];
 if(!step)return;
 const tabs=[...tab.parentElement.children];event.preventDefault();
 choose(tabs[(tabs.indexOf(tab)+step+tabs.length)%tabs.length].dataset.pattern,true);
}
function configure(options){hooks=options;}
function begin(){freshVisit=true;}
Today.define('memory-view',{render,records,configure,begin,choose,patternKey});
})();
