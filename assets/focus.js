// TODAY — focus mode: Pomodoro timer, PiP session, AI focus companion.
window._startFocus = (function() {
  let started = false;
  return function() {
    if (started) return; started = true;

  const wordingKey='today_focus_wording_v1', wordingLife=7*86400000;
  let wordingExpiry;
  const wordTag=value=>{let n=2166136261;for(let i=0;i<value.length;i++)n=Math.imul(n^value.charCodeAt(i),16777619);return(n>>>0).toString(16).padStart(8,'0');};
  function wordingOwners(){
    const list=value=>Array.isArray(value)?value:[];
    const tasks=[...list(safeJSON('today_manual',[])),...list(safeJSON('today_trello_cache',{})?.tasks)],storedDone=new Set(list(safeJSON('today_done',[]))),storedHabits=safeJSON('today_habit_completions',{})||{};
    return [...tasks.filter(r=>!doneIds.has(r.id)&&!storedDone.has(r.id)).map(r=>({id:r.id,source:r.text,habit:false})),
      ...list(safeJSON('today_habits',[])).filter(r=>!r.archived&&!(habitCompletions[r.id]||[]).includes(_habitTodayISO())&&!(storedHabits[r.id]||[]).includes(_habitTodayISO())).map(r=>({id:r.id,source:r.name,habit:true}))]
      .filter(r=>typeof r.id==='string'&&typeof r.source==='string');
  }
  const wordTime=value=>typeof value==='string'&&value.length===24&&Number.isFinite(Date.parse(value))&&new Date(Date.parse(value)).toISOString()===value?Date.parse(value):0;
  function wordingRead(input){
    const raw=input===undefined?localStorage.getItem(wordingKey):input;let data;
    try{data=raw&&raw.length<=16384?JSON.parse(raw):null;}catch(_){data=null;}
    const now=Date.now(),clearedAt=wordTime(data?.clearedAt)>0&&wordTime(data?.clearedAt)<=now+60000?data.clearedAt:'';
    const live=wordingOwners().map(r=>[wordTag(JSON.stringify([r.habit,r.id])),wordTag(JSON.stringify([r.habit,r.id,r.source]))]);
    const byOwner=new Map();
    for(const row of Array.isArray(data?.rows)?data.rows:[]){
      if(data.policy!==1||!row||!['owner','source','reading'].every(k=>/^[a-f0-9]{64}$/.test(row[k]||''))||!['ownerTag','sourceTag'].every(k=>/^[a-f0-9]{8}$/.test(row[k]||''))||!['focus-task-v1','focus-habit-v1'].includes(row.writer)||![null,'unclear','formal'].includes(row.concern))continue;
      const at=wordTime(row.at),end=wordTime(row.expiresAt);
      if(!at||at>now+60000||at<=wordTime(clearedAt)||end<=now||end>at+wordingLife||end<=at)continue;
      const clean={owner:row.owner,source:row.source,reading:row.reading,ownerTag:row.ownerTag,sourceTag:row.sourceTag,writer:row.writer,concern:live.some(([id,source])=>id===row.ownerTag&&source===row.sourceTag)?row.concern:null,at:row.at,expiresAt:row.expiresAt};
      const old=byOwner.get(clean.owner);if(!old||clean.at>old.at||clean.at===old.at&&clean.concern===null)byOwner.set(clean.owner,clean);
    }
    return{policy:1,clearedAt,rows:[...byOwner.values()].sort((a,b)=>b.at.localeCompare(a.at)||a.owner.localeCompare(b.owner)).slice(0,20)};
  }
  function wordingWrite(data){
    const text=JSON.stringify(wordingRead(JSON.stringify(data)));if(new TextEncoder().encode(text).length>16384)throw new Error('Focus wording limit');
    localStorage.setItem(wordingKey,text);if(localStorage.getItem(wordingKey)!==text)throw new Error('Focus wording was not saved');
    document.dispatchEvent(new Event('today:focus-wording-change'));
  }
  const wordingStore=Today.define('focus-wording-store',{key:wordingKey,read:wordingRead,write:wordingWrite,owners:wordingOwners,tag:wordTag,supports:request=>wordingOwners().some(r=>r.habit===request.habit&&r.id===request.id&&r.source===request.source),
    clear(){const current=wordingRead();wordingWrite({policy:1,clearedAt:new Date(Math.max(Date.now(),wordTime(current.clearedAt),...current.rows.map(r=>wordTime(r.at)))).toISOString(),rows:[]});}});
  function pruneWording(){
    clearTimeout(wordingExpiry);if(!localStorage.getItem(wordingKey))return;
    const data=wordingRead(),text=JSON.stringify(data);if(localStorage.getItem(wordingKey)!==text)wordingWrite(data);
    if(data.rows.length)wordingExpiry=setTimeout(pruneWording,Math.min(2147483647,Math.max(1,Math.min(...data.rows.map(r=>wordTime(r.expiresAt)))-Date.now())));
  }
  pruneWording();window.addEventListener('storage',pruneWording);document.addEventListener('visibilitychange',pruneWording);
  new MutationObserver(pruneWording).observe(document.getElementById('main-app'),{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});




  if (!window.matchMedia('(hover: hover)').matches) return;

  const TOTAL  = 25 * 60;
  const FocusSession = Today.use('focus-session');
  const appEl  = document.getElementById('main-app');

  function _parseAIText(data) {
    if (data.error) return null;
    return (data.content || data.message || '').trim().replace(/^["']+|["']+$/g, '') || null;
  }





  window._focusOnCheck = function(taskId, keyboardCheck = false) {

    if (taskId !== uiTaskId && (!taskStates[taskId] || taskStates[taskId].rem >= TOTAL)) return false;
    if (taskId !== uiTaskId && !taskStates[taskId]) return false;

    const st = getState(taskId);
    const sessionStarted = st.rem < TOTAL;


    clearTimeout(tickHandle);
    st.running   = false;
    st.paused    = false;
    st.wallStart = null;


    if (sessionStarted) _logSession(taskId);



    const isUiEl = uiTaskEl && (
      uiTaskEl.dataset.taskid  === taskId ||
      uiTaskEl.dataset.habitId === taskId
    );
    if (isUiEl) {
      closeUI(true, keyboardCheck && uiTaskEl.contains(document.activeElement));
    } else {

      _trackFocusTime(taskId);
      clearState(taskId);
      appEl.classList.remove('focusing');
      document.body.style.overflow = '';
    }


    return false;
  };






  window._tryRestoreFocusSession = function() {



    // next render silently re-opens focus mode on it. (BUG-065)
    if (_restoreAttempted) return;
    if (uiTaskId) { _restoreAttempted = true; return; }
    const saved = safeJSON('today_focus_session', null);
    if (!saved || !saved.taskId) { _restoreAttempted = true; return; }

    const { taskId, rem, savedAt, paused } = saved;
    const taskEl = document.querySelector('.task[data-taskid="' + CSS.escape(taskId) + '"]');
    if (!taskEl) return;
    _restoreAttempted = true;

    if (taskEl.classList.contains('done')) {
      localStorage.removeItem('today_focus_session');
      return;
    }

    const restored = FocusSession.restore({ taskId, rem, savedAt, paused });
    if (!restored) {
      localStorage.removeItem('today_focus_session');
      return;
    }
    const adjustedRem = restored.rem;

    if (!paused && adjustedRem <= 0) {

      _recordFocusComplete(taskId);
      return;
    }


    const st = getState(taskId);
    Object.assign(st, restored);

    openUI(taskEl, taskId);
    syncDisplay(taskId, taskEl);
    if (st.running) {
      tickFor(taskId);
    } else {
      setPaused(true);
      _updateBreatheOverlay(true);
    }
  };

  window._focusReanchor = function() {
    if (!uiTaskId || !uiTaskEl) return;
    const newTaskEl = document.querySelector('.task[data-taskid="' + CSS.escape(uiTaskId) + '"]');
    if (!newTaskEl) return;



    const timerDetached = timerEl.previousElementSibling !== newTaskEl;

    if (newTaskEl !== uiTaskEl || timerDetached) {
      newTaskEl.classList.add('focused');
      newTaskEl.after(timerEl);
      timerEl.after(kbdHint);
      uiTaskEl = newTaskEl;
      syncDisplay(uiTaskId, newTaskEl);
    }
  };





  const taskStates = {};

  function getState(taskId) {
    if (!taskStates[taskId]) taskStates[taskId] = FocusSession.create(TOTAL);
    return taskStates[taskId];
  }
  function clearState(taskId) { delete taskStates[taskId]; _focusHelp?.forget(taskId); }


  const kbdHint = document.createElement('div');
  kbdHint.className = 'focus-kbd-hint';
  kbdHint.setAttribute('role', 'listitem');
  kbdHint.hidden = true;
  kbdHint.setAttribute('aria-hidden', 'true');
  kbdHint.innerHTML = '<span class="focus-kbd-hints"><kbd>space</kbd> breathe &nbsp;&nbsp; <kbd>esc</kbd> rest</span>';
  let focusAIBtn;
  let _focusCue = null, _focusSuggestionAttempted = false;
  let _focusAIRequest = null;
  let _focusHelp = null, _focusHelpLoading = null;

  function _focusResetAI(clearHistory = false) {
    const wasFocused = document.activeElement === focusAIBtn;
    _focusHelp?.reset(clearHistory);
    timeEl.inert = false; timeEl.removeAttribute('aria-hidden');
    if (_focusAIRequest) {
      const request = _focusAIRequest;
      _focusAIRequest = null;
      clearTimeout(request.timeout);
      request.controller.abort();
    }
    if (_focusCue) { _focusCue.cancel(); _focusCue = null; }
    timerEl.classList.remove('ai-active', 'ai-preparing', 'ai-ready');
    if (focusAIBtn) {
      focusAIBtn.hidden = true;
      focusAIBtn.classList.remove('loading', 'question-scroll');
      focusAIBtn.textContent = '\u2726\ufe0e ask';
      focusAIBtn.setAttribute('aria-label', 'Ask for focus help');
      if (wasFocused && timerEl.classList.contains('open') && uiTaskEl?.isConnected) timeEl.focus();

      focusAIBtn.style.pointerEvents = 'none';
      requestAnimationFrame(() => { if (focusAIBtn) focusAIBtn.style.pointerEvents = ''; });
    }
  }

  function _focusFailAI(request) {
    if (_focusAIRequest === request) _focusResetAI(true);
  }

  function _focusRequestCurrent(request) {
    if (_focusAIRequest !== request || request.controller.signal.aborted ||
        uiTaskId !== request.id || !uiTaskEl?.isConnected ||
        !uiTaskEl.classList.contains('focused')) return false;
    return _focusSourceCurrent(request);
  }

  function _focusTaskDisplay() {
    const text = uiTaskEl?.querySelector('.task-text')?.cloneNode(true);
    text?.querySelectorAll('.task-tail, .task-link, .gmail-indicator, .agent-indicator').forEach(el => el.remove());
    return text ? text.textContent.trim() : null;
  }

  function _focusSourceCurrent(request) {
    if (request.wordingFrame && !request.delivered && !_focusHelp?.wordingCurrent(request)) return false;
    if (uiTaskId !== request.id || !uiTaskEl?.isConnected || !uiTaskEl.classList.contains('focused') || timerEl.classList.contains('complete') ||
        request.date !== _localISO() || request.day !== (request.habit ? _habitTodayISO() : _localISO())) return false;
    if (Today.use('connections')._aiGetProvider() !== request.provider ||
        Today.use('connections')._aiGetKey() !== request.key) return false;
    if (!request.habit) {
      const task = manualTasks.find(t => t.id === request.id) || trelloTasks.find(t => t.id === request.id);
      return task?.text === request.source && !uiTaskEl.classList.contains('done') && !doneIds.has(request.id) &&
        _focusTaskDisplay() === request.display;
    }
    const habit = habitsList.find(h => h.id === request.id && !h.archived);
    return habit?.name === request.source && habit.name.trim() === request.name && request.day === _habitTodayISO() &&
      !(habitCompletions[request.id] || []).includes(request.day);
  }

  function _syncFocusCue() {
    const ready = timerEl.classList.contains('ai-ready');
    const visible = ready && !pausedEl.classList.contains('show');
    if (ready) focusAIBtn.hidden = !visible;
    if ((!visible || window.matchMedia('(prefers-reduced-motion: reduce)').matches) && _focusCue) {
      _focusCue.cancel(); _focusCue = null;
    }
    if (visible && !_focusCue) _focusCue = _loopPulse(focusAIBtn,
      [{ opacity: 0.55 }, { opacity: 1 }, { opacity: 0.55 }], 2400); // motion-literal: quiet ready-suggestion breath
  }

  function _focusRevealAI() {
    const request = _focusAIRequest;
    if (!request || !_focusRequestCurrent(request)) { _focusResetAI(true); return; }
    if (request.delivered) {
      _focusResetAI(true);
      return;
    }
    if (!request.suggestion || focusAIBtn.hidden) return;
    if (_focusCue) { _focusCue.cancel(); _focusCue = null; }
    timerEl.classList.remove('ai-ready');
    timerEl.classList.add('ai-active');
    timeEl.inert = true; timeEl.setAttribute('aria-hidden','true');
    focusAIBtn.textContent = request.suggestion;
    focusAIBtn.setAttribute('aria-label', request.suggestion);
    if (typeof _memoryRecordSpokenLine === 'function') _memoryRecordSpokenLine('focus question', request.suggestion);
    _focusHelp.offered(request,request.suggestion);
  }

  async function _focusPrepareAI() {
    // One attempt per deliberate entry. Restores, ticks, pauses and re-anchors never call this.
    if (_focusSuggestionAttempted) return;
    _focusSuggestionAttempted = true;
    if (!Today.use('connections')._aiIsConfigured()) return;

    const habitId = uiTaskEl?.dataset.habitId;
    const habit = habitId ? habitsList.find(h => h.id === habitId && !h.archived) : null;
    if (habitId && !habit) return;
    const source = habit ? habit.name : (manualTasks.find(t => t.id === uiTaskId) || trelloTasks.find(t => t.id === uiTaskId))?.text;
    if (typeof source !== 'string' || !source.trim()) return;
    const taskText = source.trim();

    const request = { id: uiTaskId, name: taskText, source, display:habit ? null : _focusTaskDisplay(), habit: !!habit,
      provider: Today.use('connections')._aiGetProvider(), key: Today.use('connections')._aiGetKey(),
      date: _localISO(), day: habit ? _habitTodayISO() : _localISO(), controller: new AbortController() };
    _focusAIRequest = request;
    timerEl.classList.add('ai-preparing');
    if (!_focusRequestCurrent(request)) { _focusResetAI(true); return; }
    request.timeout = setTimeout(() => {
      _focusFailAI(request);
    }, 25000);
    try {
      _focusHelpLoading ||= Promise.all([import('/assets/focus-ask.js'),Promise.race([Promise.all([import('/assets/feedback-policy.js'),import('/assets/focus-wording.js')]).catch(()=>null),new Promise(resolve=>setTimeout(resolve,300))])]).then(() => {
        _focusHelp = Today.use('focus-ask').create(timerEl,focusAIBtn,{
          current:_focusRequestCurrent, sourceCurrent:_focusSourceCurrent,
          invalidate:() => { if (uiTaskEl && !uiTaskEl.isConnected) closeUI(true); else _focusResetAI(true); }
        });
        return _focusHelp;
      }).catch(error => { _focusHelpLoading = null; throw error; });
      const help = await _focusHelpLoading;
      if (!_focusRequestCurrent(request)) return;
      const {messages,systemPrompt} = help.build(request);
      const key      = request.key;
      const provider = request.provider;
      const res = await fetch('/.netlify/functions/ai-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: request.controller.signal,
        body: JSON.stringify({
          provider,
          apiKey: key,
          messages,
          systemPrompt
        })
      });
      if (!_focusRequestCurrent(request)) {
        if (_focusAIRequest === request) _focusResetAI();
        return;
      }
      if (!res.ok) {
        if (!habit) res.json().then(e => console.warn('[focus ask]', res.status, e?.error)).catch(() => {});
        _focusFailAI(request); return;
      }
      const data = await res.json();
      if (!_focusRequestCurrent(request)) {
        if (_focusAIRequest === request) _focusResetAI();
        return;
      }
      const suggestion = help.parseSuggestion(_parseAIText(data),request.habit);
      if (!suggestion) { _focusFailAI(request); return; }
      request.suggestion = suggestion;
      timerEl.classList.remove('ai-preparing');
      timerEl.classList.add('ai-ready');
      focusAIBtn.setAttribute('aria-label', 'Show focus suggestion');
      _syncFocusCue();
    } catch (_) {
      _focusFailAI(request);
    } finally {
      clearTimeout(request.timeout);
    }
  }

  document.body.appendChild(kbdHint);

  const timerEl = document.createElement('div');
  timerEl.className = 'focus-timer';
  timerEl.setAttribute('role', 'listitem');
  timerEl.setAttribute('aria-label', 'Focus timer');
  timerEl.hidden = true;
  timerEl.setAttribute('aria-hidden', 'true');
  timerEl.innerHTML =
    '<div class="focus-timer-inner" role="complementary" aria-label="Focus timer controls">' +
      '<div class="focus-timer-fill" id="focusFill" role="progressbar" aria-label="Focus session progress" aria-valuemin="0" aria-valuemax="1500" aria-valuenow="0"></div>' +
      '<span class="focus-timer-paused" id="focusPaused">paused</span>' +
      '<button hidden data-focus-suggestion class="focus-ai-timer-btn" aria-label="Ask for focus help" aria-live="polite" aria-atomic="true">✦ ask</button>' +
      '<button type="button" class="focus-timer-time" id="focusTime" aria-label="Pause focus timer">25:00</button>' +
    '</div>' +
    '<div class="focus-gmail-block" id="focusGmailBlock" hidden></div>' +
    '<div class="focus-agent-block" id="focusAgentBlock" hidden></div>';
  document.body.appendChild(timerEl);
  focusAIBtn = timerEl.querySelector('.focus-ai-timer-btn');
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', _syncFocusCue);
  focusAIBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    _focusRevealAI();
  });

  const fillEl   = timerEl.querySelector('#focusFill');
  const timeEl   = timerEl.querySelector('#focusTime');
  const pausedEl = timerEl.querySelector('#focusPaused');




  (function() {
    function _wapiWarm() { fillEl.animate([{opacity:1},{opacity:1}], {duration:100, fill:'none'}); } // motion-literal: invisible compositor warm-up
    if (window.requestIdleCallback) {
      requestIdleCallback(_wapiWarm, { timeout: 2000 });
    } else {
      setTimeout(_wapiWarm, 300);
    }
  })();

  timeEl.addEventListener('click', function(e) {
    if (!uiTaskId) return;
    e.stopPropagation();
    const st = getState(uiTaskId);
    if (st.rem <= 0) return;
    toggle();
  });

  // BUG-028 (final): the completed-bar pulse is driven by the Web Animations API,




  function _pulseComplete(el, on) {
    if (!el) return;
    if (el._pulseAnim) {
      if (!on) {

        const cur = parseFloat(getComputedStyle(el).opacity);
        el._pulseAnim.cancel();
        el._pulseAnim = null;
        if (isFinite(cur) && cur < 0.98) {
          el.animate([{ opacity: cur }, { opacity: 1 }], { duration: _motionDuration('--dur-exit'), easing: _motionEasing('--ease-out') });
        }
        return;
      }
      el._pulseAnim.cancel();
      el._pulseAnim = null;
    }
    if (on && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el._pulseAnim = el.animate(
        [{ opacity: 1 }, { opacity: 0.65 }, { opacity: 1 }],
        { duration: 1800, easing: _motionEasing('--ease-in-out'), iterations: Infinity } // motion-literal: completion pulse rhythm
      );
    }
  }

  function _breatheRun(el, on) {
    if (!el) return;
    if (el._breatheAnim) { el._breatheAnim.cancel(); el._breatheAnim = null; }
    if (on && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el._breatheAnim = el.animate(
        [{ opacity: 1 }, { opacity: 0.88 }, { opacity: 1 }],
        { duration: 6000, easing: _motionEasing('--ease-in-out'), iterations: Infinity } // motion-literal: focus breathing rhythm
      );
    }
  }


  timerEl.addEventListener('click', function(e) {
    if (!uiTaskId) return;
    const st = getState(uiTaskId);
    if (st.rem <= 0) {

      e.stopPropagation();
      fillEl.classList.remove('complete');
      _pulseComplete(fillEl, false);
      timeEl.classList.remove('complete');
      timerEl.classList.remove('complete');
      st.rem       = TOTAL;
      st.running   = true;
      st.paused    = false;
      st.wallStart = Date.now();
      setPaused(false);
      syncDisplay(uiTaskId, uiTaskEl);
      playStartSound();



      tickFor(uiTaskId);
    }
  });


  let uiTaskEl = null;
  let uiTaskId = null;
  let tickHandle = null;


  // stale teardown must not rip the timer out from under it. (BUG-065)
  let focusGen = 0;
  let preparePiP;

  // every render. Without this it re-opens focus on any render after you leave. (BUG-065)
  let _restoreAttempted = false;

  function fmt(sec) {
    return String(Math.floor(sec / 60)).padStart(2,'0') + ':' + String(sec % 60).padStart(2,'0');
  }

  function setProgress(p, taskEl) {
    fillEl.style.transform = 'scaleX(' + p + ')';
    fillEl.setAttribute('aria-valuenow', String(Math.round(p * TOTAL)));
    if (taskEl) taskEl.style.setProperty('--progress', p);
  }

  function syncDisplay(taskId, taskEl) {
    const st = getState(taskId);
    const p  = 1 - st.rem / TOTAL;
    setProgress(p, taskEl);
    setPaused(st.paused);
    if (window._pipSync) window._pipSync(st.rem, TOTAL);

    // Do NOT overwrite "again?" with fmt(0)="00:00" here. (BUG-025 extension)
    if (st.rem === 0 && !st.running) {
      fillEl.classList.add('complete');
      _pulseComplete(fillEl, true);
      timeEl.classList.add('complete');
      timerEl.classList.add('complete');
      timeEl.textContent = 'again?';
    } else {
      timeEl.textContent = fmt(st.rem);
    }
  }

  function setPaused(on) {
    timeEl.classList.toggle('paused', on);
    fillEl.classList.toggle('paused', on);
    pausedEl.classList.toggle('show', on);
    _syncFocusCue();
    timeEl.setAttribute('aria-label', on ? 'Resume focus timer' : 'Pause focus timer');
    _breatheRun(fillEl, !on);
  }

  // Blurred UI is unreachable.
  function _setFocusInert(on, row) {
    const g = id => document.getElementById(id), set = (el, v) => { el.inert = v; v ? el.setAttribute('aria-hidden', 'true') : el.removeAttribute('aria-hidden'); el.toggleAttribute('data-focus-off', v); };
    if (!on) return document.querySelectorAll('[data-focus-off]').forEach(el => set(el, false));
    const mark = el => el && !el.inert && ![row, timerEl, kbdHint].some(k => k && el.contains(k)) && set(el, true);
    const app = g('main-app'), stop = app.contains(row) ? app : g('sbContent');
    [g('sticky-header'), g('triageBar'), ...(stop === app ? [g('sidebarRoot')] : app.children)].forEach(mark);
    for (let n = row; n !== stop && stop?.contains(n); n = n.parentElement) [...n.parentElement.children].forEach(mark);
  }

  function _clearFocusWave() {
    document.querySelectorAll('.task,.habit').forEach(row =>
      row.style.removeProperty('--focus-wave-delay'));
  }

  function _stageFocusWave(activeRow) {
    _clearFocusWave();
    if (!activeRow || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const activeRect = activeRow.getBoundingClientRect();
    const activeY = activeRect.top + activeRect.height / 2;
    const rows = [...document.querySelectorAll('.task,.habit')]
      .filter(row => row !== activeRow && row.isConnected && !row.hidden)
      .map(row => {
        const rect = row.getBoundingClientRect();
        if (!rect.width && !rect.height) return null;
        return { row, distance: Math.abs(rect.top + rect.height / 2 - activeY) };
      })
      .filter(Boolean);
    if (!rows.length) return;
    const nearest = Math.min(...rows.map(item => item.distance));
    const farthest = Math.max(...rows.map(item => item.distance));
    const span = farthest - nearest;
    const wave = _motionDuration('--dur-fast');
    rows.forEach(item => {
      const delay = span > 0 ? Math.round(((item.distance - nearest) / span) * wave) : 0;
      item.row.style.setProperty('--focus-wave-delay', delay + 'ms');
    });
  }

  function _resetCopyFeedback(taskEl) {
    const copyButton = taskEl?.querySelector('.task-copy');
    if (!copyButton) return;
    clearTimeout(copyButton._copyFeedbackTimer);
    copyButton._copyFeedbackGeneration = (copyButton._copyFeedbackGeneration || 0) + 1;
    delete copyButton._copyFeedbackTimer;
    copyButton.textContent = 'copy';
    copyButton.classList.remove('copied');
  }


  function fitSidebarTimer(){
    const area=timerEl.closest('.ex-sheet-scroll');
    if(!area)return false;
    area.scrollTop+=Math.max(0,timerEl.getBoundingClientRect().top+timerEl.scrollHeight-area.getBoundingClientRect().bottom+8);
    return true;
  }

  function openUI(taskEl, taskId, prepareSuggestion = false) {

    if (uiTaskEl && uiTaskEl !== taskEl) closeUI(false);
    // Supersede the prior close callback before reusing the timer (BUG-065).
    focusGen++;
    appEl.classList.remove('focus-exiting');
    _clearFocusWave();

    uiTaskEl = taskEl;
    uiTaskId = taskId;
    window._focusUIActive = true;
    _resetCopyFeedback(taskEl);

    // Strip complete state — timerEl is reused; prior .complete bleeds into new session (BUG-022)
    fillEl.classList.remove('complete');
    _pulseComplete(fillEl, false);
    _breatheRun(fillEl, false);
    timeEl.classList.remove('complete');
    timerEl.classList.remove('complete');
    // Reopening a completed session starts fresh (BUG-025).
    const _priorSt = getState(taskId);
    if (_priorSt.rem === 0 && !_priorSt.running) clearState(taskId);


    const originalScrollY = window.scrollY;
    const originalTaskTop = taskEl.getBoundingClientRect().top;


    const rect = taskEl.getBoundingClientRect();
    const viewportH = window.innerHeight;
    const timerHeight = 260;
    const footerH = 70;
    const headerH = 80;
    const GUTTER = 12;
    let _enterDelta = 0;
    if (rect.bottom + timerHeight > viewportH - footerH) {
      _enterDelta = (rect.bottom + timerHeight + GUTTER) - (viewportH - footerH);
    } else if (rect.top < headerH) {
      _enterDelta = rect.top - headerH - GUTTER;
    }
    const _targetScrollY = Math.max(0, originalScrollY + _enterDelta);


    _stageFocusWave(taskEl);


    const _hdr = document.getElementById('sticky-header');
    if (_hdr) {
      // Offscreen chrome must not enter a newly composited blur surface.
      for (const part of [_hdr, ..._hdr.querySelectorAll('.header-left,.header-actions,.subheader')]) {
        part.toggleAttribute('data-focus-outside', part.getBoundingClientRect().bottom <= 0);
      }
      _hdr.style.top = _hdr.getBoundingClientRect().top + 'px';
      _hdr.style.transition = '';
    }
    document.body.classList.add('focus-locked');

    appEl.classList.add('focusing');
    taskEl.closest('#sbContent')?.classList.add('focusing');
    if (!taskEl.closest('#sbContent')) document.getElementById('sidebarRoot')?.classList.add('focusing');
    taskEl.classList.add('focused');
    _setFocusInert(true, taskEl);
    taskEl.after(timerEl);
    timerEl.after(kbdHint);

    syncDisplay(taskId, taskEl);

    const _focusTaskObj  = (typeof manualTasks !== 'undefined' ? manualTasks : []).find(t => t.id === taskId);
    const _focusTaskText = _focusTaskObj ? _focusTaskObj.text : '';
    if (window._gmailRenderFocusBlock) _gmailRenderFocusBlock(taskId, _focusTaskText);
    if (window._agentRenderFocusBlock) _agentRenderFocusBlock(taskId, _focusTaskText);

    timerEl.hidden = false;
    timerEl.setAttribute('aria-hidden', 'false');
    kbdHint.hidden = false;
    kbdHint.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => {
      timerEl.classList.add('open');
      timerEl.style.maxHeight = timerEl.scrollHeight + 'px';
      if(fitSidebarTimer())return;
      if (_enterDelta !== 0 && document.body.style.position === 'fixed') {

        document.body.style.transition = 'top var(--dur-base) var(--ease-out)';
        document.body.style.top = `-${_targetScrollY}px`;
        setTimeout(() => { document.body.style.transition = ''; }, 210);
      } else if (document.body.style.position === 'fixed') {

        const rect = timerEl.getBoundingClientRect();
        const _addRow = document.querySelector('.add-task-row');
        const _footerH = _addRow ? _addRow.getBoundingClientRect().height : 70;
        const overflow = (rect.top + timerEl.scrollHeight) - (window.innerHeight - _footerH - 8);
        if (overflow > 0) {
          const currentTop = parseInt(document.body.style.top || '0', 10);
          document.body.style.top = (currentTop - overflow) + 'px';
        }
      }
    });
    kbdHint.classList.add('show');
    if (window._a11yAnnounce) {
      const focusName = taskEl.querySelector('.task-text,.habit-name')?.textContent?.trim() || 'item';
      _a11yAnnounce(`Focus started for ${focusName}.`);
    }


    document.body.style.position = 'fixed';
    document.body.style.top = `-${originalScrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.dataset.scrollY     = originalScrollY;
    document.body.dataset.focusTaskTop = originalTaskTop;
    // Fixed header plus matching body padding prevents nudge drift (BUG-098).
    if (_hdr) {
      document.body.style.paddingTop = _hdr.getBoundingClientRect().height + 'px';
    }
    preparePiP?.();
    if (prepareSuggestion) _focusPrepareAI();
  }


  function _trackFocusTime(taskId) {
    if (!taskId) return;
    const st = taskStates[taskId];
    if (!st) return;


    if (st.tracked) return;


    const timeSpentSecs = TOTAL - st.rem;
    if (timeSpentSecs <= 0) return;

    const timeSpentMins = Math.floor(timeSpentSecs / 60);
    if (timeSpentMins <= 0) return;


    st.tracked = true;




    // yesterday's history, then start fresh for today. (BUG-063)
    const _tfDate = localStorage.getItem('stat_focus_mins_date') || '';
    if (_tfDate && _tfDate !== _getAppDay()) {
      const _preMidnightMins = parseInt(localStorage.getItem('stat_focus_mins_today') || '0');
      if (_preMidnightMins > 0) localStorage.setItem('stat_focus_mins_yesterday_snapshot', _preMidnightMins);
    }
    const prevMins = _tfDate === _getAppDay() ? parseInt(localStorage.getItem('stat_focus_mins_today') || '0') : 0;
    localStorage.setItem('stat_focus_mins_today', prevMins + timeSpentMins);
    localStorage.setItem('stat_focus_mins_date', _getAppDay());


    _memoryOnFocusComplete(timeSpentMins);

    updateStats();
  }


  function closeUI(doResetState, returnToList = false) {
    const returnList = returnToList ? uiTaskEl?.closest('[role="list"]') : null;
    clearTimeout(tickHandle);
    _resetCopyFeedback(uiTaskEl);
    timerEl.classList.remove('open');
    timerEl.style.maxHeight = '';
    kbdHint.classList.remove('show');
    uiTaskEl?.closest('#sbContent')?.classList.remove('focusing');
    document.getElementById('sidebarRoot')?.classList.remove('focusing');
    _setFocusInert(false, uiTaskEl);
    _focusResetAI(true);
    _focusSuggestionAttempted = false;
    _updateBreatheOverlay(false);
    _breatheRun(fillEl, false);
    const _gmailBlock = document.getElementById('focusGmailBlock');
    if (_gmailBlock) Today.use('gmail').closeFocus();
    const _agentBlock = document.getElementById('focusAgentBlock');
    if (_agentBlock) Today.use('task-enrich').closeFocus();

    if (window._pipClose) window._pipClose();

    if (doResetState) {
      appEl.classList.add('focus-exiting');
      appEl.classList.remove('focusing');
    }


    const scrollY      = parseInt(document.body.dataset.scrollY || '0');
    const lockY        = Math.abs(parseInt(document.body.style.top || '0'));
    const _driftAnchor = uiTaskEl;
    const _savedTaskTop = parseFloat(document.body.dataset.focusTaskTop || '-1');

    function _doUnfix() {
      document.body.style.transition = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.left = '';
      document.body.style.right = '';
      document.body.style.paddingTop = '';
      document.getElementById('sticky-header')?.style.removeProperty('top');
      document.body.classList.remove('focus-locked');
      window.scrollTo(0, lockY);
      if (_savedTaskTop >= 0 && _driftAnchor) {
        const _expectedY = _savedTaskTop - (lockY - scrollY);
        const _drift = _driftAnchor.getBoundingClientRect().top - _expectedY;
        if (Math.abs(_drift) > 2) window.scrollTo(0, lockY + _drift);
      }
      window._focusJustExited = true;
      setTimeout(() => { window._focusJustExited = false; }, 2000);
    }

    _doUnfix();

    // End every session before delayed DOM cleanup (BUG-044/065).
    const closingTask   = uiTaskEl;
    const closingTaskId = uiTaskId;

    if (closingTaskId) {
      const _st      = getState(closingTaskId);
      const _hadTime = _st.rem < TOTAL;
      _trackFocusTime(closingTaskId);
      _st.running   = false;
      _st.paused    = false;
      _st.wallStart = null;
      if (_hadTime && closingTaskId.startsWith('trello_')) {
        const _fm = _getTrelloFocus();
        if (!_fm[closingTaskId]) {
          _fm[closingTaskId] = 1;
          _setTrelloFocus(_fm);
          if (closingTask) delete closingTask.dataset.ageBucket;
        }
        _markTrelloActive(closingTaskId); // persistent un-age (BUG-064)
      } else if (_hadTime && manualTasks.some(t => t.id === closingTaskId)) {
        const _mIdx = manualTasks.findIndex(t => t.id === closingTaskId);
        if (_mIdx !== -1) {
          manualTasks[_mIdx].lastActive = Date.now();
          _saveManual();
          if (closingTask) delete closingTask.dataset.ageBucket;
        }
      }
      if (_hadTime) {
        _setLastLocalChange();
        dropboxAutoSave();
      }
    }

    localStorage.removeItem('today_focus_session');

    const myGen = ++focusGen;
    const closingHeader = document.getElementById('sticky-header');
    Promise.all((closingHeader?.getAnimations() || []).map(a => a.finished.catch(() => {}))).then(() => {
      if (myGen !== focusGen) return;
      closingHeader?.removeAttribute('data-focus-outside');
      closingHeader?.querySelectorAll('[data-focus-outside]').forEach(part => part.removeAttribute('data-focus-outside'));
    });
    setTimeout(() => {
      if (closingTask && closingTask !== uiTaskEl) {
        closingTask.classList.remove('focused');
        if (doResetState) closingTask.style.removeProperty('--progress');
      }
      // A superseded close must not reparent the active timer (BUG-065).
      if (myGen !== focusGen) return;

      if (!doResetState) {
        appEl.classList.add('focus-exiting');
        appEl.classList.remove('focusing');
      }
      document.body.appendChild(timerEl);
      timerEl.hidden = true;
      timerEl.setAttribute('aria-hidden', 'true');
      kbdHint.hidden = true;
      kbdHint.setAttribute('aria-hidden', 'true');

      if (doResetState && closingTaskId) {
        clearState(closingTaskId);
        fillEl.style.transform = 'scaleX(0)';
        fillEl.classList.remove('complete');
        _pulseComplete(fillEl, false);
        timeEl.textContent = fmt(TOTAL);
        timeEl.classList.remove('complete');
        setPaused(false);
      }
    }, 200);

    // 550ms covers max wave delay (--dur-fast) + transition duration (--dur-slow) + exit fraction (--dur-exit*2/3).
    const _exitGen = myGen;
    setTimeout(() => {
      if (_exitGen !== focusGen) return;
      appEl.classList.remove('focus-exiting');
      _clearFocusWave();
    }, 550);

    uiTaskEl = null;
    uiTaskId = null;
    window._focusUIActive = false;
    if (returnList?.isConnected) {
      returnList.tabIndex = -1;
      returnList.setAttribute('data-focus-return', '');
      returnList.focus({preventScroll:true});
    }
    if (closingTaskId && window._a11yAnnounce) _a11yAnnounce('Focus ended.');

  }

  // Called by habits.js renderHabits() after it rebuilds the list, so the
  // timer survives a re-render that happens while a habit session is active.
  window._focusReanchorHabit = function(newEl) {
    if (!uiTaskEl || !newEl || !newEl.isConnected) return;
    uiTaskEl = newEl;
    newEl.classList.add('focused');
    newEl.after(timerEl);
    timerEl.after(kbdHint);
    _setFocusInert(true, newEl);
  };

  window._focusExpandTimer = function() {
    if (!timerEl || !timerEl.classList.contains('open')) return;
    timerEl.style.maxHeight = timerEl.scrollHeight + 'px';
    if(fitSidebarTimer())return;
    if (document.body.style.position === 'fixed') {
      const rect = timerEl.getBoundingClientRect();
      const _addRow = document.querySelector('.add-task-row');
      const _footerH = _addRow ? _addRow.getBoundingClientRect().height : 70;
      const overflow = (rect.top + timerEl.scrollHeight) - (window.innerHeight - _footerH - 8);
      if (overflow > 0) {
        const currentTop = parseInt(document.body.style.top || '0', 10);
        document.body.style.top = (currentTop - overflow) + 'px';
      }
    }
  };


  function start(taskEl) {
    const taskId = taskEl.dataset.taskid || taskEl.dataset.habitId;

    // Warm up the shared AudioContext on this user gesture so it stays

    _primeAudio();


    clearTimeout(tickHandle);


    if (uiTaskId && uiTaskId !== taskId) clearState(uiTaskId);

    const st      = getState(taskId);
    st.rem        = TOTAL;
    st.running    = true;
    st.paused     = false;
    st.wallStart  = Date.now();
    st.tracked    = false;
    playStartSound();

    openUI(taskEl, taskId, true);
    _saveSession(taskId, getState(taskId));
    tickFor(taskId);
  }


  function pause() {
    if (!uiTaskId) return;
    const st = getState(uiTaskId);
    if (!st.running) return;
    clearTimeout(tickHandle);
    st.running   = false;
    st.paused    = true;
    st.wallStart = null;
    _saveSession(uiTaskId, st);
    setPaused(true);
    _updateBreatheOverlay(true);
    if (window._a11yAnnounce) _a11yAnnounce('Focus paused.');
  }


  function resume() {
    if (!uiTaskId) return;
    const st = getState(uiTaskId);
    if (st.running || st.rem <= 0) return;
    st.running   = true;
    st.paused    = false;
    st.wallStart = Date.now();
    setPaused(false);
    _updateBreatheOverlay(false);
    playResumeSound();
    tickFor(uiTaskId);
    if (window._a11yAnnounce) _a11yAnnounce('Focus resumed.');
  }

  function toggle() {
    if (!uiTaskId) return;
    getState(uiTaskId).running ? pause() : resume();
  }

  function _updateBreatheOverlay(paused) {
    const overlay = document.getElementById('breatheOverlay');
    if (overlay) overlay.classList.toggle('active', paused);
  }




  function _saveSession(taskId, st) {
    try {
      localStorage.setItem('today_focus_session', JSON.stringify(FocusSession.serialize(taskId, st)));
    } catch (e) {                    }
  }


  // (background auto-complete). Handles the BUG-063 day-boundary guard.
  function _recordFocusComplete(taskId) {
    const _rDate = localStorage.getItem('stat_focus_mins_date') || '';
    if (_rDate && _rDate !== _getAppDay()) {
      const _rPre = parseInt(localStorage.getItem('stat_focus_mins_today') || '0');
      if (_rPre > 0) localStorage.setItem('stat_focus_mins_yesterday_snapshot', _rPre);
    }
    const _rPrev = _rDate === _getAppDay() ? parseInt(localStorage.getItem('stat_focus_mins_today') || '0') : 0;
    localStorage.setItem('stat_focus_mins_today', _rPrev + 25);
    localStorage.setItem('stat_focus_mins_date', _getAppDay());
    _logSession(taskId);
    _memoryOnFocusComplete(25);
    localStorage.removeItem('today_focus_session');
    _setLastLocalChange();
    dropboxAutoSave();
    updateStats();
  }


  function tickFor(taskId) {
    const st = getState(taskId);
    if (!st.running) return;
    if (st.rem <= 0) { completeFor(taskId); return; }
    st.rem--;
    // Advance wallStart by exactly 1s on each tick.
    // This ensures visibilitychange correction only accounts for the gap
    // since the last tick (throttling gap), not time already counted. (BUG-013)
    if (st.wallStart) st.wallStart += 1000;
    // Reached zero — complete in this same tick. Previously the decrement-to-0
    // tick only drew "00:00" + a full bar and scheduled another tick, so
    // completeFor (which adds .complete + "again?" + pulse) fired ~1s late: the
    // bar sat full and static for a second before it started blinking. (BUG-028)
    if (st.rem <= 0) { completeFor(taskId); return; }
    // Only update DOM if this task is currently showing
    if (taskId === uiTaskId && uiTaskEl) {
      timeEl.textContent = fmt(st.rem);
      setProgress(1 - st.rem / TOTAL, uiTaskEl);
      // Sync PiP widget if open
      if (window._pipSync) window._pipSync(st.rem, TOTAL);
    }
    _saveSession(taskId, st);
    tickHandle = setTimeout(() => tickFor(taskId), 1000);
  }

  // Complete
  function completeFor(taskId) {
    if (taskId === uiTaskId) _focusResetAI(true);
    const st = getState(taskId);
    // Guard against double-call (can happen if PiP RAF and tickFor both hit zero)
    if (!st.running) return;
    st.running   = false;
    st.rem       = 0;
    st.paused    = false;
    st.wallStart = null;
    st.tracked   = true;  // Mark as already tracked to prevent double-counting on closeUI

    // Update DOM if visible — fill turns accent, time shows "again?"
    if (taskId === uiTaskId && uiTaskEl) {
      setProgress(1, uiTaskEl);
      setPaused(false);
      fillEl.classList.add('complete');
      _breatheRun(fillEl, false);
      timeEl.classList.add('complete');
      timerEl.classList.add('complete'); // cursor: pointer
      timeEl.textContent = 'again?';
      // Final exhale: one slow breath resolves the session before the complete pulse begins
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        fillEl.animate(
          [{ opacity: 1 }, { opacity: 0.65 }, { opacity: 1 }],
          { duration: 2500, easing: _motionEasing('--ease-in-out'), fill: 'none' } // motion-literal: timer-complete sweep
        ).onfinish = function() { _pulseComplete(fillEl, true); };
      } else {
        _pulseComplete(fillEl, true);
      }
    }

    _recordFocusComplete(taskId);
    if (window._a11yAnnounce) _a11yAnnounce('Focus session complete.');
    playChime();
    _haptic('success');

    // Stays in complete state — click on timer bar restarts the session
  }

  // Persist a session for habit or task
  function _logSession(taskId) {
    // Habit
    const habitIdx = habitsList.findIndex(h => h.id === taskId);
    if (habitIdx !== -1) {
      habitsList[habitIdx].focusSessions = (parseInt(habitsList[habitIdx].focusSessions) || 0) + 1;
      Today.use('habits')._saveHabits();
      // Update badge if visible
      const habitDom = document.querySelector('.habit[data-habit-id="' + CSS.escape(taskId) + '"]');
      const badge = habitDom ? habitDom.querySelector('.session-count') : null;
      if (badge) { badge.textContent = habitsList[habitIdx].focusSessions + ' 🍅'; badge.classList.add('has-sessions'); }
      return;
    }
    // Manual task
    const manualIdx = manualTasks.findIndex(t => t.id === taskId);
    if (manualIdx !== -1) {
      manualTasks[manualIdx].focusSessions = (parseInt(manualTasks[manualIdx].focusSessions) || 0) + 1;
      manualTasks[manualIdx].lastActive = Date.now(); // Reset age timer
      _saveManual();
      const taskDom = document.querySelector('.task[data-taskid="' + CSS.escape(taskId) + '"]');
      if (taskDom) taskDom.removeAttribute('data-age-bucket'); // Remove visual aging immediately
      const badge = taskDom ? taskDom.querySelector('.session-count') : null;
      if (badge) { badge.textContent = manualTasks[manualIdx].focusSessions + ' 🍅'; badge.classList.add('has-sessions'); }
      return;
    }
    // Trello task — write to daily map (activity/un-dim signal) AND total map (display)
    const focusMap = _getTrelloFocus();
    focusMap[taskId] = (focusMap[taskId] || 0) + 1;
    _setTrelloFocus(focusMap);
    const totalMap = _getTrelloFocusTotal();
    totalMap[taskId] = (totalMap[taskId] || 0) + 1;
    _setTrelloFocusTotal(totalMap);
    _markTrelloActive(taskId); // persistent un-age (BUG-064)
    const taskDom = document.querySelector('.task[data-taskid="' + CSS.escape(taskId) + '"]');
    const badge = taskDom ? taskDom.querySelector('.session-count') : null;
    if (badge) { badge.textContent = totalMap[taskId] + ' 🍅'; badge.classList.add('has-sessions'); }
  }

  // Tab visibility correction
  // On returning to tab: compute wall-clock elapsed, jump rem forward.
  document.addEventListener('visibilitychange', function() {
    if (document.hidden) return;
    // Find any running task state and correct for elapsed time
    Object.keys(taskStates).forEach(function(taskId) {
      const st = taskStates[taskId];
      if (!st.running || !st.wallStart) return;
      const elapsed = FocusSession.wallElapsed(st);
      st.wallStart  = Date.now();
      st.rem        = Math.max(0, st.rem - elapsed);
      clearTimeout(tickHandle);
      if (st.rem <= 0) {
        completeFor(taskId);
      } else {
        // Sync display if this is the visible task
        if (taskId === uiTaskId && uiTaskEl) syncDisplay(taskId, uiTaskEl);
        tickFor(taskId);
      }
    });
    // Recreate a completed timer's compositor layer on visibility restore (BUG-004).
    const fill = document.getElementById('focusFill');
    if (fill && fill._pulseAnim) {
      fill._pulseAnim.pause();
      requestAnimationFrame(() => { if (fill._pulseAnim) fill._pulseAnim.play(); });
    }
  });

  document.addEventListener('today:sidebar-unmount',event=>{if(uiTaskEl&&event.detail?.contains(uiTaskEl))closeUI(false);});

  // Click handler
  document.addEventListener('click', function(e) {
    // Header and recording buttons: button's own onclick already fires the panel toggle
    // (bubbling order: element onclick first, document listener second). We just need to
    // close focus here and bail — the panel is already opening.
    if (uiTaskId && e.target.closest('#todayLogo, #habitsBtn, #trelloBtn, #infoBtn, #voiceNoteBtn, #meetingBtn, [data-today-click="exploration.open"]')) {
      closeUI(false);
      return;
    }
    if (e.target.closest('.task-delete')) return;
    if (e.target.closest('[data-today-click="exploration.open"]')) return;
    if (e.target.closest('.task-check'))  return;
    if (e.target.closest('.task-copy'))   return;
    if (e.target.closest('.task-copy'))   return;  // copy button — handled by event delegation
    if (e.target.closest('.zone-badge'))  return;  // pull button in SOON/PAST
    if (e.target.closest('.zone-list'))   return;  // don't focus tasks in SOON/PAST zones
    if (e.target.closest('.habit-check')) return;
    if (e.target.closest('.task-link')) return;
    if (e.target.closest('.focus-timer')) return;
    if (e.target.closest('.habit-edit-input')) return;
    if (e.target.closest('.habit-edit-delete')) return;
    if (e.target.closest('.habit-daily-link')) return;
    if (e.target.closest('#habitAddRow')) return;
    if (e.target.closest('#habitEditBtn')) return;
    if (e.target.closest('#habitNewBtn')) return;

    // Recognise both task rows and habit rows
    const task    = e.target.closest('.task');
    const habitEl = !task ? e.target.closest('.habit[data-habit-id]') : null;
    const focusEl = task || habitEl;
    const focusId = task ? task.dataset.taskid
                  : habitEl ? habitEl.dataset.habitId
                  : null;

    if (!focusEl) {
      // Outside all tasks/habits — dismiss UI and pause timer
      if (uiTaskEl) {
        const st = getState(uiTaskId);
        if (st.running) {
          clearTimeout(tickHandle);
          st.running   = false;
          st.paused    = false;
          st.wallStart = null;
        }
        closeUI(false);
      }
      return;
    }

    if (task && task.classList.contains('done')) return;

    const taskId = focusId;

    if (focusEl === uiTaskEl) {
      // Clicked the currently visible task
      const st = getState(taskId);
      if (st.rem <= 0) {
        // Timer complete — one click restarts the session and logs the new one
        fillEl.classList.remove('complete');
        _pulseComplete(fillEl, false);
        timeEl.classList.remove('complete');
        st.rem       = TOTAL;
        st.running   = true;
        st.paused    = false;
        st.wallStart = Date.now();
        setPaused(false);
        syncDisplay(taskId, uiTaskEl);
        playStartSound();
        tickFor(taskId);
        return;
      }
      // Only resume if user explicitly paused (space) — not just running normally
      if (!st.running && st.paused && st.rem > 0) resume();
      return;
    }

    // Clicked a task/habit that has an in-progress session (UI was dismissed).
    // rem must be > 0: a *completed* session (rem === 0) is not resumable — it must
    // fall through to start() so one click begins a fresh countdown, like any other
    // task. Without the `> 0`, a completed-then-dismissed task re-opened idle at 25:00
    // and needed an extra click to start. (BUG-027)
    if (taskStates[taskId] && taskStates[taskId].rem > 0 && taskStates[taskId].rem < TOTAL) {
      const st = getState(taskId);
      // Stop any background tick for this task — openUI + tickFor will restart it
      clearTimeout(tickHandle);
      st.running = false; // temporarily so tickFor doesn't double-fire
      openUI(focusEl, taskId, true);
      // openUI's internal close cleared the persisted session; re-assert it here so a
      // re-opened paused task still survives an iOS kill. tickFor overwrites this a
      // moment later in the auto-resume branch, which is harmless. (BUG-065)
      _saveSession(taskId, st);
      if (!st.paused && st.rem > 0) {
        // Was running (or should be) — auto-resume
        st.running   = true;
        st.paused    = false;
        st.wallStart = Date.now();
        setPaused(false);
        playResumeSound();
        tickFor(taskId);
      }
      // If st.paused=true: show paused label, wait for click/space
      return;
    }

    // Fresh start on a new task/habit
    start(focusEl);
  }, false);

  // Tapping the add bar exits focus mode
  const _addInput = document.getElementById('newTask');
  if (_addInput) {
    _addInput.addEventListener('focus', function() {
      if (uiTaskId) closeUI(false);
    });
  }

  // Keyboard — guarded against accidental input-field triggers
  document.addEventListener('keydown', function(e) {
    if (e.defaultPrevented) return;
    // Allow native OS shortcuts (Cmd+H to hide, Cmd+Q to quit, etc.)
    if (e.metaKey || e.ctrlKey) return;

    if (!uiTaskId) return;
    const active  = document.activeElement;
    const inInput = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA');
    const onRow = active?.matches?.('.task[data-taskid],.habit[data-habit-id]');
    const onControl = active?.closest?.('button,a,[role="button"]');
    if (e.code === 'Space' && !e.shiftKey && !e.altKey && !inInput &&
        (!onRow || active === uiTaskEl) && !onControl) {
      e.preventDefault();
      if (!e.repeat) toggle();
    }
    if (e.code === 'Escape') { closeUI(false, true); }
  });

  //
  // Picture-in-Picture Focus Widget
  // Canvas stream -> video element PiP — no browser toolbar, smaller minimum size.
  // Auto-opens on tab hide while a user gesture is still active; Float opens it directly.
  //
  (function initPiP() {
    if (!document.pictureInPictureEnabled ||
        typeof HTMLVideoElement.prototype.requestPictureInPicture !== 'function' ||
        typeof HTMLCanvasElement.prototype.captureStream !== 'function') return;

    const W = 300, H = 155, BAR_H = 24;

    // Hidden canvas drives the stream; hidden video requests PiP.
    const canvas = document.createElement('canvas');
    canvas.width  = W;
    canvas.height = H;
    canvas.style.cssText = 'position:absolute;left:-9999px;pointer-events:none;';
    document.body.appendChild(canvas);

    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.style.cssText = 'position:absolute;left:-9999px;pointer-events:none;';
    document.body.appendChild(video);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'focus-pip-btn';
    button.textContent = 'Float';
    button.setAttribute('aria-label', 'Floating focus timer');
    button.disabled = true;
    timeEl.before(button);

    const ctx = canvas.getContext('2d');
    let _drawInterval = null;
    let opening = false;
    const isOpen = () => document.pictureInPictureElement === video;

    preparePiP = function() {
      if (!video.srcObject) video.srcObject = canvas.captureStream(10);
      // The canvas capture stream needs a drawn frame before play can resolve.
      _drawPiP();
      video.play().catch(() => {});
    };

    function _drawPiP() {
      if (!uiTaskId) return;
      const st  = getState(uiTaskId);
      if (!st) return;
      const rem    = Math.max(0, st.rem);
      const done   = rem === 0;
      const pip = _pipTokens();
      const name   = getTaskName(uiTaskId);

      ctx.fillStyle = pip.bg;
      ctx.fillRect(0, 0, W, H);

      // Task name
      ctx.font         = '300 11px "DM Mono","SF Mono",Monaco,monospace';
      ctx.fillStyle    = pip.label;
      ctx.textAlign    = 'center';
      ctx.textBaseline = 'top';
      let label = name;
      const maxW = W - 40;
      if (ctx.measureText(label).width > maxW) {
        while (label.length > 0 && ctx.measureText(label + '…').width > maxW)
          label = label.slice(0, -1);
        label += '…';
      }
      ctx.fillText(label, W / 2, 18);

      // Timer
      ctx.font         = 'bold 56px "Syne",system-ui,sans-serif';
      ctx.fillStyle    = done ? pip.muted : pip.accent;
      ctx.textAlign    = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(fmt(rem), W / 2, (H - BAR_H) / 2 + 6);

      // Progress bar
      const barY = H - BAR_H;
      ctx.fillStyle = pip.fillTrack;
      ctx.fillRect(0, barY, W, BAR_H);
      const pct = TOTAL > 0 ? (1 - rem / TOTAL) : 1;
      ctx.fillStyle = pip.fillBar;
      ctx.fillRect(0, barY, W * pct, BAR_H);
    }

    function _startDrawLoop() {
      if (_drawInterval) clearInterval(_drawInterval);
      _drawPiP();
      _drawInterval = setInterval(function() { if (isOpen()) _drawPiP(); }, 500);
    }

    function _stopDrawLoop() {
      if (_drawInterval) { clearInterval(_drawInterval); _drawInterval = null; }
    }

    async function openPiP() {
      if (!uiTaskId || getState(uiTaskId).rem <= 0 || opening ||
          document.pictureInPictureElement || video.readyState < HTMLMediaElement.HAVE_METADATA ||
          navigator.userActivation?.isActive === false) return;
      const generation = focusGen;
      opening = true;
      try {
        await video.requestPictureInPicture();
        if (generation !== focusGen || !uiTaskId) {
          if (isOpen()) await document.exitPictureInPicture();
          return;
        }
      } catch {
        return;
      } finally {
        opening = false;
      }

      button.setAttribute('aria-pressed', 'true');
      navigator.mediaSession?.setActionHandler('play', function() {
        if (!uiTaskId) return;
        const st = getState(uiTaskId);
        if (st && (st.paused || !st.running)) toggle();
      });
      navigator.mediaSession?.setActionHandler('pause', function() {
        if (!uiTaskId) return;
        const st = getState(uiTaskId);
        if (st && st.running && !st.paused) toggle();
      });
      _startDrawLoop();
    }

    button.addEventListener('click', function(e) {
      e.stopPropagation();
      if (isOpen()) document.exitPictureInPicture().catch(() => {});
      else openPiP();
    });
    button.setAttribute('aria-pressed', 'false');

    video.addEventListener('loadedmetadata', function() {
      button.disabled = false;
      if (document.hidden) openPiP();
    });
    video.addEventListener('leavepictureinpicture', function() {
      button.setAttribute('aria-pressed', 'false');
      _stopDrawLoop();
      navigator.mediaSession?.setActionHandler('play', null);
      navigator.mediaSession?.setActionHandler('pause', null);
    });

    document.addEventListener('visibilitychange', function() {
      if (document.hidden) openPiP();
    });

    function getTaskName(taskId) {
      const manual = manualTasks.find(function(t) { return t.id === taskId; });
      if (manual) return manual.text;
      const habit = habitsList.find(function(h) { return h.id === taskId; });
      if (habit) return habit.name;
      const taskEl = document.querySelector('.task[data-taskid="' + CSS.escape(taskId) + '"]');
      if (taskEl) {
        const textEl = taskEl.querySelector('.task-text');
        if (textEl) return textEl.textContent;
      }
      return 'Focus';
    }

    window._pipSync = function() {
      if (isOpen()) _drawPiP();
    };

    window._pipClose = function() {
      _stopDrawLoop();
      if (isOpen()) document.exitPictureInPicture().catch(() => {});
      video.pause();
    };
  })();
  };
}());