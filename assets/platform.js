// TODAY — browser platform integration (Roadmap #3 module extraction)
//
// Inert until the main script calls window._startPlatform().
(function() {
  let _platformStarted = false;

  window._startPlatform = function() {
    if (_platformStarted) return;
    _platformStarted = true;

// ─── External links → system browser in standalone PWA ───────────────────────────────
// In standalone/window-controls-overlay mode, external link clicks open within the PWA
// window. Intercept them and use window.open so Chrome routes them to the system browser.
(function() {
  const _standalone = window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: window-controls-overlay)').matches ||
    !!window.navigator.standalone;
  if (!_standalone) return;
  document.addEventListener('click', function(e) {
    const a = e.target.closest('a[href]');
    if (!a) return;
    try {
      const url = new URL(a.href);
      if (url.origin === location.origin || !/^https?:$/.test(url.protocol)) return; // mail/phone links go straight to their app
      e.preventDefault();
      window.open(url.href, '_blank', 'noopener,noreferrer');
    } catch {}
  }, true);
})();

// ─── Service Worker registration + background updates ────────────────────────────────
// Only register SW on actual deployment domains, skip preview iframes and local dev
const SW_ALLOWED_HOSTS = ['today-here.netlify.app', 'dev--today-here.netlify.app', 'localhost', '127.0.0.1'];
const canRegisterSW = SW_ALLOWED_HOSTS.some(h => location.hostname === h || location.hostname.endsWith('.' + h));
if ('serviceWorker' in navigator && canRegisterSW) {
  Today.ready('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(reg => {
        // Poll for updates every 5 minutes; also check on focus/visibility.
        // Debounced to avoid duplicate inflight checks on rapid focus changes.
        let _lastUpdateCheck = 0;
        const _checkUpdate = () => {
          const now = Date.now();
          if (now - _lastUpdateCheck < 10_000) return;
          _lastUpdateCheck = now;
          reg.update().catch(() => {});
        };
        setInterval(_checkUpdate, 5 * 60 * 1000);
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') _checkUpdate();
        });
        window.addEventListener('focus', _checkUpdate);

        // Let updates wait until the last controlled window closes. Never
        // restart an open session, including a fresh network load or manual refresh.
        console.log('[SW] Registered, version:', APP_VERSION);
        _watchForUpdate(reg);
      })
      .catch(err => { console.log('[SW] Registration failed:', err); });
  });
}

// ─── New-version card (desktop, the only window) ───────────────────────────────────
// A downloaded update otherwise waits until every window closes (BUG-156). On a
// desktop with one TODAY window, a quiet card under the morning note offers the
// restart; the reload hands over to the waiting worker (sw.js, reloadIntoUpdate).
// Never with a second window open: that window would keep the old version.
const UPDATE_LATER_KEY = 'today_update_later';
function _windowCount() {
  const active = navigator.serviceWorker.controller;
  if (!active) return Promise.resolve(0);
  return new Promise(resolve => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => resolve(0), 1500);
    channel.port1.onmessage = event => { clearTimeout(timer); resolve(Number(event.data?.windows) || 0); };
    active.postMessage({ type: 'TODAY_WINDOW_COUNT' }, [channel.port2]);
  });
}
function _updateCard() { return document.getElementById('updateNudge'); }
function _hideUpdateCard() { _updateCard()?.remove(); }
async function _offerUpdate(reg) {
  if (!reg.waiting || !navigator.serviceWorker.controller || _updateCard()) return;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  try { if (sessionStorage.getItem(UPDATE_LATER_KEY)) return; } catch {}
  if (await _windowCount() !== 1 || !reg.waiting || _updateCard()) return;
  const anchor = document.getElementById('dayNudgeReact');
  if (!anchor) return;
  anchor.insertAdjacentHTML('afterend',
    '<div class="morning-nudge update-nudge show visible" id="updateNudge" data-today-click="platform.update-toggle">' +
      '<button type="button" class="update-nudge-line" aria-expanded="false" aria-controls="updateNudgeReact">' +
        '<span>A new version of TODAY is ready.</span></button>' +
      '<div class="nudge-react" id="updateNudgeReact">' +
        '<button type="button" class="nudge-react-btn on" data-today-click="platform.update-restart" tabindex="-1">restart</button>' +
        '<button type="button" class="nudge-react-btn" data-today-click="platform.update-later" tabindex="-1">later</button>' +
      '</div></div>');
}
function _toggleUpdate() {
  const card = _updateCard();
  if (!card) return;
  const open = !card.querySelector('.nudge-react').classList.contains('open');
  card.querySelector('.nudge-react').classList.toggle('open', open);
  card.querySelector('.update-nudge-line').setAttribute('aria-expanded', String(open));
  card.querySelectorAll('.nudge-react-btn').forEach(button => { button.tabIndex = open ? 0 : -1; });
}
async function _restartIntoUpdate() {
  // A second window may have opened since the card appeared; the takeover would
  // refuse anyway, so the card steps aside instead of reloading into the old build.
  if (await _windowCount() !== 1) { _hideUpdateCard(); return; }
  location.reload();
}
function _updateLater() {
  try { sessionStorage.setItem(UPDATE_LATER_KEY, '1'); } catch {}
  _hideUpdateCard();
}
function _watchForUpdate(reg) {
  const check = () => _offerUpdate(reg).catch(() => {});
  reg.addEventListener('updatefound', () => {
    const worker = reg.installing;
    worker?.addEventListener('statechange', () => { if (worker.state === 'installed') check(); });
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !_updateCard()) { check(); return; }
    _windowCount().then(count => { if (count !== 1) _hideUpdateCard(); });
  });
  check();
}

// Mobile keyboard: preserve scroll while the fixed input follows visualViewport.
(function() {
  const bar = document.getElementById('addTaskBar');
  const input = document.getElementById('newTask');
  if (!bar || !input) return;

  // Only on touch devices
  if (!window.matchMedia('(pointer: coarse)').matches) return;

  // Check for visualViewport support
  const vv = window.visualViewport;
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let rafId = null;
  let tapAnchor = null;
  let scrollAnchor = null;
  let anchorTimer = null;
  let pollRaf = null;

  function clearScrollAnchor() {
    if (anchorTimer) clearTimeout(anchorTimer);
    anchorTimer = null;
    scrollAnchor = null;
  }

  function preserveListDuringKeyboardOpen() {
    if (!isIOS || !scrollAnchor || scrollAnchor.userScrolled || !vv) return;
    // Rotation invalidates the saved scroll anchor.
    if (window.innerWidth !== scrollAnchor.viewportWidth) {
      clearScrollAnchor();
      return;
    }
    // Correct only actual keyboard opening.
    if (scrollAnchor.viewportHeight - vv.height < 100) return;
    if (Math.abs(window.scrollY - scrollAnchor.y) > 2) {
      window.scrollTo(window.scrollX, scrollAnchor.y);
    }
  }

  function positionBar() {
    if (!bar.classList.contains('keyboard-open')) return;
    if (!vv) return;

    // Cancel any pending frame to prevent stacking
    if (rafId) cancelAnimationFrame(rafId);

    rafId = requestAnimationFrame(() => {
      // Calculate where bottom of visual viewport is
      const keyboardTop = vv.offsetTop + vv.height;

      const targetTop = keyboardTop - bar.offsetHeight;
      bar.style.transform = `translateY(${targetTop}px)`;
      bar.style.position = 'fixed';
      bar.style.top = '0';
      bar.style.bottom = 'auto';
      // Undo WebKit keyboard scroll after positioning the fixed bar.
      preserveListDuringKeyboardOpen();
    });
  }

  function resetBar() {
    if (rafId) cancelAnimationFrame(rafId);
    if (pollRaf) cancelAnimationFrame(pollRaf);
    rafId = null; pollRaf = null;
    bar.style.transform = '';
    bar.style.position = '';
    bar.style.top = '';
    bar.style.bottom = '';
  }

  // Anchor before native focus scrolling; programmatic focus uses current Y.
  input.addEventListener('pointerdown', () => {
    tapAnchor = { y: window.scrollY, viewportHeight: vv?.height, at: performance.now() };
  }, { passive: true });

  input.addEventListener('focus', () => {
    const tapped = tapAnchor && performance.now() - tapAnchor.at < 500;
    scrollAnchor = {
      y: tapped ? tapAnchor.y : window.scrollY,
      viewportHeight: tapped ? tapAnchor.viewportHeight : vv?.height,
      viewportWidth: window.innerWidth,
      userScrolled: false,
    };
    tapAnchor = null;
    // Bound correction to keyboard opening; preserve later scrolls.
    if (anchorTimer) clearTimeout(anchorTimer);
    anchorTimer = setTimeout(clearScrollAnchor, 1200);
    bar.classList.add('keyboard-open');
    // Position above the keyboard without scrolling the input into view.
    setTimeout(positionBar, 100);
    // Fallback: iOS PWA standalone mode may suppress vv.resize when the
    // keyboard opens. Poll vv.height via RAF so the bar tracks the keyboard
    // even when the resize event is not dispatched.
    if (vv) {
      let lastPollHeight = vv.height;
      const deadline = performance.now() + 1500;
      const poll = () => {
        if (!bar.classList.contains('keyboard-open')) return;
        if (performance.now() > deadline) return;
        if (vv.height !== lastPollHeight) { lastPollHeight = vv.height; positionBar(); }
        pollRaf = requestAnimationFrame(poll);
      };
      pollRaf = requestAnimationFrame(poll);
    }
  });

  input.addEventListener('blur', () => {
    clearScrollAnchor();
    bar.classList.remove('keyboard-open');
    resetBar();
  });

  // A deliberate gesture takes precedence over the temporary focus anchor.
  const markUserScroll = event => {
    if (scrollAnchor && !bar.contains(event.target)) scrollAnchor.userScrolled = true;
  };
  document.addEventListener('touchstart', markUserScroll, { capture: true, passive: true });
  document.addEventListener('wheel', markUserScroll, { capture: true, passive: true });
  window.addEventListener('scroll', () => {
    if (scrollAnchor) positionBar();
  }, { passive: true });

  // Reposition on viewport resize (keyboard animation)
  if (vv) {
    vv.addEventListener('resize', positionBar);
    vv.addEventListener('scroll', positionBar);
  }
})();

// ═══════════════════════════════════════════════════════════════════════════
// PWA Install Prompt (Android only)
// ═══════════════════════════════════════════════════════════════════════════
let _deferredInstallPrompt = null;

// Capture the beforeinstallprompt event (fires on Android Chrome when installable)
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  _deferredInstallPrompt = e;

  // Show install button in About panel
  const btn = document.getElementById('installBtn');
  if (btn) btn.style.display = 'inline-flex';

  // Show install row in Connections panel
  const section = document.getElementById('pwaInstallSection');
  if (section) {
    section.innerHTML = `<div class="connection-row">
      <div class="connection-row-info">
        <span class="connection-row-title">Install app</span>
        <span class="connection-row-status">Add TODAY to your home screen</span>
      </div>
      <div class="connection-row-actions">
        <button class="btn-sm primary" data-today-click="platform.install">Install</button>
      </div>
    </div>`;
    section.style.display = 'block';
  }

  console.log('[PWA] Install prompt captured — ready to install');
});

function refreshInstall(){
  const btn=document.getElementById('installBtn');
  if(btn)btn.style.display=_deferredInstallPrompt&&!matchMedia('(display-mode: standalone)').matches&&!matchMedia('(display-mode: window-controls-overlay)').matches&&!navigator.standalone?'inline-flex':'none';
}

// Handle install button click
function installPWA() {
  if (!_deferredInstallPrompt) {
    console.log('[PWA] No install prompt available');
    return;
  }

  // Trigger native install dialog
  _deferredInstallPrompt.prompt();

  // Wait for user choice
  _deferredInstallPrompt.userChoice.then((result) => {
    console.log('[PWA] User choice:', result.outcome);
    if (result.outcome === 'accepted') {
      const btn = document.getElementById('installBtn');
      if (btn) btn.style.display = 'none';
      const section = document.getElementById('pwaInstallSection');
      if (section) section.style.display = 'none';
    }
    _deferredInstallPrompt = null;
  });
}

// Hide install UI if already running as installed PWA
window.addEventListener('appinstalled', () => {
  console.log('[PWA] App installed successfully');
  _deferredInstallPrompt = null;
  const btn = document.getElementById('installBtn');
  if (btn) btn.style.display = 'none';
  const section = document.getElementById('pwaInstallSection');
  if (section) section.style.display = 'none';
});

// Also hide install button if already in standalone mode (already installed)
if (window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: window-controls-overlay)').matches || window.navigator.standalone) {
  console.log('[PWA] Running in standalone mode — already installed');
  Today.ready('DOMContentLoaded', () => {
    const btn = document.getElementById('installBtn');
    if (btn) btn.style.display = 'none';
  });
}

// ── PWA install promotion for non-Chrome browsers ────────────────────────────
const _PWA_STEPS = {
  mac: 'File → Add to Dock',
  ios: 'Share ↑ → Add to Home Screen',
};
function _pwaShowSteps(btn, key) {
  btn.textContent = _PWA_STEPS[key] || '';
  btn.classList.add('_pwa-revealed');
  btn.disabled = true;
  if (!btn._pulse) btn._pulse = _loopPulse(btn, [{ opacity: 0.45 }, { opacity: 1 }, { opacity: 0.45 }], 2500);
}
function _pwaCopyLink(btn) {
  navigator.clipboard.writeText(window.location.href).then(() => {
    const orig = btn.textContent;
    btn.textContent = 'Copied';
    setTimeout(() => { btn.textContent = orig; }, 2000);
  });
}
(function () {
  const _isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: window-controls-overlay)').matches ||
                        window.navigator.standalone;
  if (_isStandalone) return;
  const ua = navigator.userAgent;
  const _isIOS = /iPad|iPhone|iPod/.test(ua) ||
                 (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // Exclude CriOS (Chrome iOS) and FxiOS (Firefox iOS) — they embed Safari UA but aren't Safari
  const _isIOSSafari = _isIOS && !ua.includes('CriOS') && !ua.includes('FxiOS') &&
                       /^((?!chrome|android).)*safari/i.test(ua);
  const _isMacSafari = !_isIOS && /Mac/.test(navigator.platform) &&
                       /^((?!chrome|android).)*safari/i.test(ua);
  const _isIOSNonSafari = _isIOS && !_isIOSSafari; // Chrome/Firefox/Edge on iOS
  const _isFirefox = !_isIOS && (ua.includes('Firefox'));

  let _row = '';
  if (_isIOSSafari) {
    _row = `<div class="connection-row">
      <div class="connection-row-info">
        <span class="connection-row-title">Install app</span>
        <span class="connection-row-status">Add TODAY to your home screen</span>
      </div>
      <div class="connection-row-actions">
        <button class="btn-sm primary" data-today-click="platform.steps" data-platform="ios">How to add ↓</button>
      </div>
    </div>`;
  } else if (_isMacSafari) {
    _row = `<div class="connection-row">
      <div class="connection-row-info">
        <span class="connection-row-title">Install app</span>
        <span class="connection-row-status">Install TODAY as a desktop app</span>
      </div>
      <div class="connection-row-actions">
        <button class="btn-sm primary" data-today-click="platform.steps" data-platform="mac">How to add ↓</button>
      </div>
    </div>`;
  } else if (_isIOSNonSafari) {
    _row = `<div class="connection-row">
      <div class="connection-row-info">
        <span class="connection-row-title">Install app</span>
        <span class="connection-row-status">Open in Safari to add to your home screen</span>
      </div>
      <div class="connection-row-actions">
        <button class="btn-sm" data-today-click="platform.copy-link">Copy link</button>
      </div>
    </div>`;
  } else if (_isFirefox) {
    _row = `<div class="connection-row">
      <div class="connection-row-info">
        <span class="connection-row-title">Install app</span>
        <span class="connection-row-status">Open in Chrome or Edge to install</span>
      </div>
      <div class="connection-row-actions">
        <button class="btn-sm" data-today-click="platform.copy-link">Copy link</button>
      </div>
    </div>`;
  }

  if (!_row) return;
  const section = document.getElementById('pwaInstallSection');
  if (!section) return;
  section.innerHTML = _row;
  section.style.display = 'block';
})();

// bfcache can restore stale focus CSS after JS state resets; run wake recovery.
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    // bfcache restore — run full wake sequence
    if (window._onWake) window._onWake();
  }
});

    if (window.Today) {
      Today.define('platform', {
        install: installPWA,
        refreshInstall,
        showSteps: _pwaShowSteps,
        copyLink: _pwaCopyLink,
      });
      Today.ui.register('click', 'platform.install', installPWA);
      Today.ui.register('click', 'platform.steps', (_event, button) => _pwaShowSteps(button, button.dataset.platform));
      Today.ui.register('click', 'platform.copy-link', (_event, button) => _pwaCopyLink(button));
      Today.ui.register('click', 'platform.update-toggle', _toggleUpdate);
      Today.ui.register('click', 'platform.update-restart', () => { _restartIntoUpdate(); });
      Today.ui.register('click', 'platform.update-later', _updateLater);
    }

  };
})();
