// TODAY — About, the part the app needs from the start: today's poem, wording feedback, and
// opening the panel. The panel itself (about-panel.js) arrives right after the first screen.
// Inert until index.html calls window._startAbout() before init().
(function() {
  'use strict';
  // Policy-stamp accepted Sunday caches so stale backups cannot restore older wording.
  const WEEK_REFLECTION_POLICY = 'earned-v5';
  window._weekReflectionPolicy = WEEK_REFLECTION_POLICY;
  let started = false;
  window._startAbout = function() {
    if (started) return;
    started = true;

    let sundayReady = !localStorage.getItem('dropbox_token');
    document.addEventListener('today:memory-ready', event => {
      sundayReady = !!event.detail?.ready;
      if (sundayReady && Today.use('sidebar')?.isOpen?.('about')) panel?.renderInfoStats();
    });

    let _poolWordingUI, _poolWordingLoading;
    function _poolWordingLoad() {
      return _poolWordingLoading ||= Promise.all([import('./feedback-policy.js'),import('./pool-wording.js')])
        .then(() => _poolWordingUI = Today.use('pool-wording-ui').create({
          memory:() => appMemory,today:_localISO,save:() => {_saveMemory();if (localStorage.getItem('today_memory')!==JSON.stringify(appMemory)) throw new Error('Wording feedback was not saved');try {dropboxAutoSave();} catch (_) {}},
        })).catch(error => {_poolWordingLoading = null;throw error;});
    }
    const _poolWordingAPI = Today.define('pool-wording', {
      button(line) {
        const source=Today.use('sync-merge').poolReadingKey(line);
        return source ? '<button type="button" class="pool-wording-btn" data-today-click="pool-wording.open" data-pool-source="' + esc(source) + '" aria-expanded="false" aria-label="Wording feedback on this ' + (line.surface === 'Sunday reflection' ? 'Sunday reading' : 'morning observation') + '">wording</button>' : '';
      },
      source(surface) {
        return JSON.stringify([_localISO(),appMemory.clearedAt,appMemory.poolWordingClearedAt,
          (appMemory.taskOutcomes || []).slice(-300).map(row => JSON.stringify(row)).sort(),
          (appMemory.spokenLines || []).slice(-120).filter(row => row?.kind)
            .map(row => JSON.stringify([row.date,row.surface,row.kind,row.policy,row.surface===surface ? row.text : null,row.reaction,row.reactedAt,row.surface===surface ? row.wording : null])).sort(),
          Object.entries(appMemory.kindVerdicts || {}).sort(),
          Today.use('connections')._aiGetProvider(),Today.use('connections')._aiGetKey()]);
      },
      async prepare(surface) {
        if (!(appMemory.spokenLines || []).some(row => row.surface===surface && row.wording?.concern)) return '';
        let timer;
        try { return await Promise.race([_poolWordingLoad().then(ui => ui.guidance(surface)),
          new Promise(resolve => {timer=setTimeout(() => resolve(''),300);})]); }
        catch (_) {return '';}
        finally {clearTimeout(timer);}
      },
      retain(block,text) {return !!_poolWordingUI?.retain(block,text);},
      clear(persist = true) {
        const before=appMemory.spokenLines,oldClear=appMemory.poolWordingClearedAt;
        const clock=Today.use('sync-merge').poolWordingTime;
        const previous=Math.max(0,clock(appMemory.poolWordingClearedAt),...(appMemory.spokenLines || []).slice(-120).map(row => clock(row?.wording?.at)));
        appMemory.poolWordingClearedAt=new Date(Math.max(Date.now(),previous)).toISOString();
        appMemory.spokenLines=(appMemory.spokenLines || []).map(({wording,...row}) => row);
        if (persist) {
          try {_saveMemory();if (localStorage.getItem('today_memory')!==JSON.stringify(appMemory)) throw new Error('Wording feedback was not cleared');}
          catch (error) {appMemory.spokenLines=before;if (oldClear) appMemory.poolWordingClearedAt=oldClear;else delete appMemory.poolWordingClearedAt;throw error;}
          dropboxAutoSave();document.dispatchEvent(new Event('today:pool-wording-change'));
        }
      },
    });
    Today.ui.register('click','pool-wording.open',(event,button) => {
      event.preventDefault();event.stopPropagation();
      _poolWordingLoad().then(ui => ui.open(button)).catch(() => window._a11yAnnounce?.('Wording feedback is unavailable.'));
    });

    function _copyToClipboard(text, onCopied) {
      const _ta = () => {
        try {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none;';
          document.body.appendChild(ta);
          ta.focus(); ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          if (onCopied) onCopied();
        } catch (_) {}
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => { if (onCopied) onCopied(); }).catch(_ta);
      } else { _ta(); }
    }

    function _poemOfTheDay() { return _poemForDate(); }

    const head = '<div class="ex-sheet-head"><h2 class="config-title" id="aboutTitle" tabindex="-1">ℹ&#xFE0E; About</h2><button type="button" class="ex-hide" data-sidebar-close aria-label="Hide About"></button></div>';
    let panel = null, loading = null, visit = 0;
    const booted = new Promise(done => Today.ready('boot', done));
    function load() {
      // A script tag, not import(): the browser remembers a failed import and would never ask again.
      return loading ||= booted.then(() => new Promise((done, failed) => {
        const file = document.createElement('script');
        file.src = '/assets/about-panel.js'; file.onload = done;
        file.onerror = () => { file.remove(); failed(new Error('about-panel.js did not load')); };
        document.head.append(file);
      }))
        .then(() => panel = Today.use('about-panel').create({ head, policy: WEEK_REFLECTION_POLICY, poolWording: _poolWordingAPI,
          sundayReady: () => sundayReady, poemOfTheDay: _poemOfTheDay, copyToClipboard: _copyToClipboard }))
        .catch(error => { loading = null; throw error; });
    }
    load().catch(() => {}); // The next open tries again.

    function toggleInfo() {
      if (Today.use('sidebar').isOpen('about')) { Today.use('sidebar').close(); return; }
      Today.use('sidebar').open('about');
    }
    function _mountAbout(container) {
      const mine = ++visit;
      if (panel) { panel.mount(container); return; }
      // Opened before the panel arrived: the sheet and its title show at once, the rest follows.
      container.innerHTML = head + '<div class="ex-sheet-scroll"></div>';
      Today.use('sidebar').setCloseIcon(container.querySelector('[data-sidebar-close]'));
      document.getElementById('aboutTitle').focus({ preventScroll: true });
      load().then(() => { if (mine === visit) panel.mount(container); }, () => {
        if (mine === visit) container.querySelector('.ex-sheet-scroll').innerHTML = '<div class="panel-section" role="status">About could not load. Check your connection and open it again.</div>';
      });
    }
    // Sunday's check runs during startup, so it waits for the panel's file.
    const whenLoaded = name => (...args) => panel ? panel[name](...args)
      : load().then(() => panel[name](...args)).catch(error => { console.warn('[about]', error?.message); return null; });

    Today.define('about', {
      toggleInfo,
      _poemOfTheDay,
      _copyToClipboard,
      // Nothing is on screen to refresh until the panel has been drawn once.
      renderDailyPoem: () => panel?.renderDailyPoem(),
      renderInfoStats: () => panel?.renderInfoStats(),
      _onPoemTap: whenLoaded('_onPoemTap'),
      _shareDailyPoem: whenLoaded('_shareDailyPoem'),
      _fetchWeekReflection: whenLoaded('_fetchWeekReflection'),
      _pickSundayInsight: whenLoaded('_pickSundayInsight'),
      _debugSundayAudit: whenLoaded('_debugSundayAudit'),
      _reactionHTML: whenLoaded('_reactionHTML'),
    });
    Today.use('sidebar').register('about', {
      mount: _mountAbout,
      unmount() { visit++; if (typeof checkDayNudge === 'function') checkDayNudge(false); Today.use('connections').syncActiveButtons(); },
      label: 'About', icon: 'ℹ', order: 4,
    });
    Today.ui.register('click', 'about.toggle', toggleInfo);
    window._copyToClipboard = _copyToClipboard;
  };
})();
