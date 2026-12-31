// TODAY — pure leaf utilities (Roadmap #3, first module extraction)
//
// Loaded as a classic script before the main inline script, so these globals are
// visible everywhere. safeJSON must exist before the state-init runs.

// Safe JSON parsing with fallback — avoids try/catch boilerplate everywhere
function safeJSON(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); }
  catch(e) { return fallback; }
}

// App day boundary — tasks / triage / streak / focus roll over at midnight.
// Habits roll over at 3am instead (see _habitTodayISO / _habitNow) — a deliberate,
// consistent grace window, not the v2.12.74 lag bug (that was an *unintended*
// mismatch where the strip refreshed on a different boundary than checking).
function _getAppDay(d) {
  return new Date(d == null ? Date.now() : d).toDateString();
}

// Unified local date helper — returns YYYY-MM-DD in local timezone.
// NEVER use toISOString().slice(0,10) for date logic — that returns UTC,
// which diverges from local time near midnight (BUG-010). All date strings
// stored in habits, AI memory, and moments must use this function.
function _localISO(d) {
  if (!d) d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

// Daily task-add counts feed completion-rate memory. Historical cumulative values
// can be marked as per-day deltas and restored by sync, so treat anything outside
// the observed plausible range as missing data rather than letting one corrupt day
// dominate the rate. Shared by sync normalization and Memory's two read paths.
const MAX_DAILY_TASKS_ADDED = 30;
function _sanitizeDailyTasksAdded(value) {
  const count = Number(value);
  return Number.isFinite(count) && count >= 0 && count <= MAX_DAILY_TASKS_ADDED
    ? count
    : 0;
}

// Habits roll over at 3am — a late-night check counts toward the day that's ending.
// Keep _habitNow() as the single source for habit-day reads so the strip refreshes
// in lockstep with check eligibility (v2.12.74 lesson).
// Let-go / revive reason count helper — same per-day pattern.
// Legacy values are plain numbers; new values are { days: { "YYYY-MM-DD": N } }.
function _lrCount(v) {
  if (v && typeof v === 'object' && v.days) return Object.values(v.days).reduce((s, c) => s + c, 0);
  return typeof v === 'number' ? v : 0;
}

const HABIT_ROLLOVER_HOURS = 3;
function _habitNow(d) {
  const shifted = new Date(d == null ? Date.now() : d);
  // Shift in local wall-clock hours, not elapsed milliseconds. An absolute
  // three-hour subtraction makes the boundary 4am after spring-forward and
  // 2am after fall-back; setHours keeps the promised local 3am boundary.
  shifted.setHours(shifted.getHours() - HABIT_ROLLOVER_HOURS);
  return shifted;
}
function _habitTodayISO(d) {
  return _localISO(_habitNow(d));
}

// Remove all localStorage keys with a given prefix except one — used by the
// per-day nudge dismiss/AI-cache keys (`<prefix>YYYY-MM-DD`) to drop stale days
// when writing today's (BUG-040). Backward iteration: removeItem shifts indices.
function _pruneLS(prefix, exceptKey) {
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const k = localStorage.key(i);
    if (k && k.startsWith(prefix) && k !== exceptKey) localStorage.removeItem(k);
  }
}

// ── AI surfaces registry ─────────────────────────────────────────────────────
// Declarative catalog of every dated AI-generated text field. Adding a new
// surface is one entry here; cache read/write and Dropbox sync follow the same
// helpers automatically. Adding a surface without an entry here is the smell
// that triggers the T1 ticket — the registry IS the gate.
//
// expiry:        'daily'   → suffix is YYYY-MM-DD (_localISO)
//                'weekly'  → suffix is YYYY-MM-W  (_aiWeekKey)
//                'session' → no localStorage cache (prefix: null)
// syncField:     field name in the Dropbox payload; null = not synced
// syncDateField: a companion date-guard sent alongside (day_nudge_ai only); null = none
// syncMerge:     'remote-wins' | false
// spokenSurface: the string passed to _memoryRecordSpokenLine
// fallback:      'rule-based' | 'hidden' | 'silent'
const _AI_SURFACES = [
  {
    key:           'day_nudge_ai',
    prefix:        'day_nudge_ai_',
    expiry:        'daily',
    syncField:     'day_nudge_ai',
    syncDateField: 'day_nudge_ai_date',
    syncMerge:     'remote-wins',
    spokenSurface: 'morning nudge',
    fallback:      'rule-based',
  },
  {
    key:           'week_reflection',
    prefix:        'week_reflection_',
    expiry:        'daily',
    syncField:     'week_reflection',
    syncDateField: null,
    syncMerge:     'remote-wins',
    spokenSurface: 'Sunday reflection',
    fallback:      'hidden',
  },
  {
    // Legacy sync slot only. New week is paused; About ignores this cache and
    // generates no new line. Keep the field while older devices may still write it.
    key:           'monday_intention',
    prefix:        'monday_intention_',
    expiry:        'daily',
    syncField:     'monday_intention',
    syncDateField: null,
    syncMerge:     'remote-wins',
    spokenSurface: 'Monday intention',
    fallback:      'hidden',
  },
  {
    key:           'week_theme_ai',
    prefix:        'week_theme_ai_',
    expiry:        'weekly',
    syncField:     'week_theme_ai',
    syncDateField: null,
    syncMerge:     'remote-wins',
    spokenSurface: 'week theme',
    fallback:      'hidden',
  },
  {
    key:           'focus_question',
    prefix:        null,
    expiry:        'session',
    syncField:     null,
    syncDateField: null,
    syncMerge:     false,
    spokenSurface: 'focus question',
    fallback:      'silent',
  },
];

// Week key formula: YYYY-MM-W (e.g. "2026-09-3"). Week 1–5 of the month,
// derived from getDate() rather than ISO week number so it stays stable
// across timezone boundaries without UTC conversion. Centralised here to
// replace three previously divergent copies in about.js and dropbox.js.
function _aiWeekKey(d) {
  const dd = d || new Date();
  return _localISO(dd).slice(0, 8) + Math.ceil(dd.getDate() / 7);
}

// Compute the full localStorage key for a surface (prefix + date suffix).
// Returns null for session-only surfaces (prefix: null).
function _aiCacheKey(key) {
  const s = _AI_SURFACES.find(e => e.key === key);
  if (!s || !s.prefix) return null;
  return s.prefix + (s.expiry === 'weekly' ? _aiWeekKey() : _localISO());
}

// Read the current cached value for a surface ('') when absent or session-only.
function _aiSurfaceGet(key) {
  const k = _aiCacheKey(key);
  return k ? (localStorage.getItem(k) || '') : '';
}

// Write a value and prune stale keys for the same prefix.
function _aiSurfaceSet(key, value) {
  const s = _AI_SURFACES.find(e => e.key === key);
  if (!s || !s.prefix) return;
  const k = _aiCacheKey(key);
  _pruneLS(s.prefix, k);
  localStorage.setItem(k, value);
}

// Minutes → compact "Hh Mm" / "Hh" / "Mm"
function _formatFocusTime(mins) {
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }
  return `${mins}m`;
}

// HTML-escape untrusted text before innerHTML
function esc(s) {
  if (!s) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// Resolve the authoritative CSS palette for canvas and isolated PiP documents.
// Node-only utility tests do not have a document and never consume these values.
function _cssToken(name) {
  if (typeof document === 'undefined' || typeof getComputedStyle !== 'function') return '';
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (!value) throw new Error(`Missing required CSS token: ${name}`);
  return value;
}

// WAAPI cannot consume CSS time tokens directly. Keep JavaScript motion on the
// same clock as CSS by resolving the canonical token at the moment motion starts.
function _motionDuration(name) {
  const value = _cssToken(name);
  const amount = parseFloat(value);
  if (!Number.isFinite(amount)) throw new Error(`Invalid motion duration token: ${name}`);
  return value.endsWith('ms') ? amount : amount * 1000;
}

function _motionEasing(name) {
  return _cssToken(name);
}

function _pipTokens() {
  return {
    bg:             _cssToken('--color-bg'),
    accent:         _cssToken('--color-accent'),
    text:           _cssToken('--color-text'),
    muted:          _cssToken('--color-pip-muted'),
    fillTrack:      _cssToken('--color-accent-timer-fill'),
    fillBar:        _cssToken('--color-pip-fill-bar'),
    overlay:        _cssToken('--color-pip-overlay'),
    btnBg:          _cssToken('--color-pip-btn-bg'),
    btnBorder:      _cssToken('--color-pip-btn-border'),
    btnHoverBg:     _cssToken('--color-pip-btn-hover-bg'),
    btnHoverBorder: _cssToken('--color-pip-btn-hover-border'),
  };
}

const COLOR_ACCENT = _cssToken('--color-accent');
const COLOR_BG     = _cssToken('--color-bg');
const COLOR_MUTED  = _cssToken('--color-art-muted');
const COLOR_BORDER = _cssToken('--color-border');

// ✦ means AI, and only AI (Design.md → The AI mark). One drawn shape, coloured by its place.
const _AI_STAR = '<i class="ai-star" aria-hidden="true"></i>';
// Which ready answers were already opened on this device: a short hash per task and
// source, never an id or text. A different answer hashes differently, so it is new again.
const _aiSeenSig = value => { let h = 5381; for (const c of String(value)) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
const _aiSeen = (key, value) => safeJSON('today_ai_seen', {})?.[key] === _aiSeenSig(value);
function _aiMarkSeen(key, value) {
  const { [key]: _, ...rest } = safeJSON('today_ai_seen', {}) || {};
  try { localStorage.setItem('today_ai_seen', JSON.stringify(Object.fromEntries([...Object.entries(rest), [key, _aiSeenSig(value)]].slice(-200)))); } catch (_) {}
}

// A newly found enrichment gets one arrival cue. WAAPI survives the PWA's
// display-toggle repaints; no CSS class remains to replay on the next wake.
function _playEnrichmentArrival(el) {
  if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const accent = _cssToken('--color-accent');
  const easing = _motionEasing('--ease-out');
  // One green flash, then the mark's own resting colour: green never stays in the list.
  const { color, opacity } = getComputedStyle(el);
  const animation = el.animate([
    { opacity: 0, color, easing },
    { opacity: 1, color: accent, offset: 0.15, easing },
    { opacity: 1, color: accent, offset: 0.65, easing },
    { opacity, color },
  ], {
    // Seven mid-duration beats preserve the established 1.4s arrival cue.
    duration: _motionDuration('--dur-base') * 7,
  });
  animation.finished.then(() => animation.cancel(), () => {});
}

// One vocabulary for list rows (Motion.md → Rows). Entry fades in while rising
// --motion-rise; exit fades while height, padding and margin close, so the rows
// below glide up. WAAPI: the PWA's wake repaints neither replay nor cancel them,
// and removal follows the animation's own finish instead of a copied duration.
function _motionReduced() {
  return typeof Element === 'undefined' || typeof Element.prototype.animate !== 'function'
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
function _rowEnter(el) {
  if (!el || _motionReduced()) return;
  el.animate([
    { opacity: 0, transform: 'translateY(' + _cssToken('--motion-rise') + ')' },
    { opacity: 1, transform: 'translateY(0)' },
  ], { duration: _motionDuration('--dur-slow'), easing: _motionEasing('--ease-out') });
}
// Marks the row .removing at once (callers and tests skip leaving rows), removes it
// when the exit finishes, then calls `then`. Reduced motion removes immediately.
// Put a row's ✦ before the badges, joined to the title's
// last word so a wrap moves them together instead of leaving the star alone.
// A short code for a task, the same on every device: how an assistant names one task and no other.
const _CODE_SIGNS = 'abcdefghjkmnpqrstuvwxyz23456789';
function _taskCode(id, sign = '#') {
  let value = 2166136261, code = sign;
  for (const ch of String(id)) value = Math.imul(value ^ ch.charCodeAt(0), 16777619);
  value >>>= 0;
  for (let i = 0; i < 5; i++) { code += _CODE_SIGNS[value % 31]; value = Math.floor(value / 31); }
  return code;
}
// Which words of a note someone has read: every change to the note gives another one.
const _noteCode = task => _taskCode(task.id + ' ' + task.noteAt, '~');

function _attachRowIndicator(textEl, indicator) {
  if (!textEl || !indicator) return;
  const tail = textEl.querySelector(':scope > .task-tail');
  let end = textEl.querySelector(':scope > .task-end');
  if (!end) {
    end = document.createElement('span');
    end.className = 'task-end';
    let last = tail ? tail.previousSibling : textEl.lastChild;
    while (last && last.nodeType === Node.ELEMENT_NODE && /\b(?:gmail|agent|note)-indicator\b/.test(last.className)) last = last.previousSibling;
    if (last?.nodeType === Node.TEXT_NODE && /\S/.test(last.data)) {
      const at = last.data.search(/\S+\s*$/);
      const word = last.splitText(at);
      textEl.insertBefore(end, word);
      end.appendChild(word);
    } else textEl.insertBefore(end, tail || null);
  }
  end.appendChild(indicator);
}

function _rowExit(el, then) {
  let finished = false;
  const done = () => { if (finished) return; finished = true; el?.remove(); if (then) then(); };
  if (!el) { done(); return; }
  el.classList.add('removing');
  if (_motionReduced() || !el.isConnected) { done(); return; }
  const cs = getComputedStyle(el);
  el.style.overflow = 'hidden';
  el.animate([
    { opacity: cs.opacity, height: el.getBoundingClientRect().height + 'px',
      paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, marginTop: cs.marginTop, marginBottom: cs.marginBottom },
    { opacity: 0, height: '0px', paddingTop: '0px', paddingBottom: '0px', marginTop: '0px', marginBottom: '0px' },
  ], { duration: _motionDuration('--dur-slow'), easing: _motionEasing('--ease-out'), fill: 'forwards' })
    .finished.then(done, done);
}

// Attention/status pulses: the CSS keyframe shape (ease-in-out between each step),
// on a WAAPI timeline so display-toggling repaints cannot restart it.
function _loopPulse(el, keyframes, duration) {
  if (!el || typeof el.animate !== 'function' || _motionReduced()) return null;
  const frames = keyframes.map((f, i) => (i < keyframes.length - 1 ? { ...f, easing: _motionEasing('--ease-in-out') } : f));
  return el.animate(frames, { duration, iterations: Infinity });
}
// The header buttons pulse while they carry an attention class. Several modules
// toggle those classes; one observer keeps the pulse in step with them.
const _ATTENTION_CLASSES = ['btn-icon-week', 'btn-icon-habits', 'btn-icon-version', 'btn-icon-attention'];
function _syncAttentionPulse(btn) {
  const on = _ATTENTION_CLASSES.some(c => btn.classList.contains(c));
  if (on && !btn._attentionPulse) {
    btn._attentionPulse = _loopPulse(btn,
      [{ color: _cssToken('--color-muted') }, { color: _cssToken('--color-accent') }, { color: _cssToken('--color-muted') }], 2400);
  } else if (!on && btn._attentionPulse) {
    btn._attentionPulse.cancel();
    btn._attentionPulse = null;
  }
}
if (typeof MutationObserver === 'function' && typeof document !== 'undefined') {
  const observer = new MutationObserver(records => records.forEach(r => _syncAttentionPulse(r.target)));
  ['habitsBtn', 'trelloBtn', 'infoBtn'].forEach(id => {
    const btn = document.getElementById(id);
    if (!btn) return;
    _syncAttentionPulse(btn);
    observer.observe(btn, { attributes: true, attributeFilter: ['class'] });
  });
}

// Looping animations must be WAAPI, never CSS: _forceRepaint's display toggles
// restart CSS animations from keyframe 0 (visible flash), a WAAPI timeline is
// unaffected (BUG-028 lesson; same pattern as _pulseComplete in the focus module).
// No cancel handle — every caller's element is removed/innerHTML-replaced when
// its state ends, which discards the animation with it. (_pulseComplete itself stays
// in the focus IIFE — it's a closure there, not a leaf.)
function _breathe(el, keyframes, duration, delay) {
  if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  el.animate(keyframes, { duration, delay: delay || 0, easing: _motionEasing('--ease-in-out'), iterations: Infinity });
}
const _KF_BLINK = [{ opacity: 0.2 }, { opacity: 1, offset: 0.4 }, { opacity: 0.2, offset: 0.8 }, { opacity: 0.2 }];
// Small-element breathe (Motion.md: elements ≤ ~10px pair opacity with scale — opacity
// alone doesn't read at that size). Shared by the nudge dots and the AI badge @2400ms;
// the done-star intentionally uses its own gentler values (0.6 / scale 0.92).
const _KF_BREATHE_SMALL = [
  { opacity: 1, transform: 'scale(1)' },
  { opacity: 0.5, transform: 'scale(0.85)' },
  { opacity: 1, transform: 'scale(1)' },
];

// ── mailto draft link (BUG-089) ─────────────────────────────────────────────
// Pure: builds the href for "Open in Mail" (unit-tested in mailto-test).
// - '@' stays literal: %40 is not the correct form and not every client decodes it.
// - Handlers cut mailto near 2 KB, so trim the RAW draft, never the encoded string
//   (that can split a %XX escape), and trim by grapheme: encodeURIComponent throws
//   on half a surrogate pair (BUG-087).
// - Lone surrogates in the input are dropped by a plain scan; a lookbehind regex is
//   a parse error on older Safari and would take this whole file down.
function _mailtoDraftHref(to, subject, draft, maxLen) {
  const cap = (typeof maxLen === 'number' && maxLen > 0) ? maxLen : 1900;
  const src = String(draft == null ? '' : draft);
  let clean = '';
  for (let i = 0; i < src.length; i++) {
    const c = src.charCodeAt(i);
    if (c >= 0xD800 && c <= 0xDBFF) {
      const d = i + 1 < src.length ? src.charCodeAt(i + 1) : 0;
      if (d >= 0xDC00 && d <= 0xDFFF) { clean += src[i] + src[i + 1]; i++; }
    } else if (!(c >= 0xDC00 && c <= 0xDFFF)) {
      clean += src[i];
    }
  }
  const addr = encodeURIComponent(String(to == null ? '' : to)).replace(/%40/g, '@');
  const head = 'mailto:' + addr
    + '?subject=' + encodeURIComponent(String(subject == null ? '' : subject))
    + '&body=';
  const units = (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function')
    ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(clean), u => u.segment)
    : Array.from(clean);
  let kept = units;
  while (kept.length > 20 && head.length + encodeURIComponent(kept.join('')).length > cap) {
    kept = kept.slice(0, -20);
  }
  return head + encodeURIComponent(kept.join(''));
}

// ── Status bar helper — used by gmail.js, dropbox.js, connections.js, and others.
// Guarded: the only top-level DOM write in this file, and the one thing that kept
// it from loading in Node for unit tests.
if (typeof window !== 'undefined') {
  window.showStatus = function(msg, type) {
    const el = document.getElementById('statusMsg');
    if (!el) return;
    el.textContent = msg;
    el.className   = 'status-msg ' + type;
  };
}

// Node only (unit tests). A classic <script> never sees `module`.
if (typeof module === 'object' && module.exports) module.exports = {
  _getAppDay,
  _localISO,
  _habitNow,
  _habitTodayISO,
  _mailtoDraftHref,
  _aiWeekKey,
  _aiCacheKey,
  _AI_SURFACES,
};

// One loader for every lazily loaded stylesheet (CSS architecture review, 2026-11-30).
// load('capture') → /assets/capture.css, link id captureStyles. One promise per file;
// on failure it rejects and forgets, so the next call retries. Callers must not show
// the styled UI unless the promise resolved. ready(name) is the synchronous check
// a screen that opens instantly uses: open now if true, otherwise await load() first
// (never open unstyled).
(() => {
  const loads = new Map(), done = new Set();
  // Cascade order of the lazy files, fixed regardless of which loads first: a file that
  // overrides another screen's styles at equal specificity (Explore restyling the
  // Connections panel it mounts) must come after it. Unlisted files go last.
  const ORDER = ['connections', 'habits', 'memory-view', 'triage', 'capture', 'exploration'];
  const rank = name => { const i = ORDER.indexOf(name); return i < 0 ? ORDER.length : i; };
  const id = name => name.replace(/-([a-z])/g, (_, c) => c.toUpperCase()) + 'Styles';
  function load(name) {
    if (!/^[a-z][a-z-]*$/.test(name)) return Promise.reject(new Error('bad stylesheet name'));
    if (loads.has(name)) return loads.get(name);
    const promise = new Promise((resolve, reject) => {
      const existing = document.getElementById(id(name));
      if (existing?.sheet) { done.add(name); resolve(); return; }
      const link = existing || Object.assign(document.createElement('link'), { id: id(name), rel: 'stylesheet', href: `/assets/${name}.css` });
      link.dataset.todayStyles = name;
      link.addEventListener('load', () => { done.add(name); resolve(); }, { once: true });
      link.addEventListener('error', () => { done.delete(name); link.remove(); loads.delete(name); reject(new Error(name + '-styles')); }, { once: true });
      if (!existing) {
        const after = [...document.head.querySelectorAll('link[data-today-styles]')].find(l => rank(l.dataset.todayStyles) > rank(name));
        document.head.insertBefore(link, after || null);
      }
    });
    loads.set(name, promise);
    return promise;
  }
  // util.js is also loaded outside the app (unit tests in Node), where Today does not exist.
  const ready = name => done.has(name);
  if (typeof Today === 'object') Today.define('styles', { load, ready });
})();

// A busy AI (5xx) usually answers a little later: ask again after each wait, then give the last answer.
async function _askAgainWhenBusy(ask, waits = [1500, 5000]) {
  for (let i = 0; ; i++) {
    const res = await ask();
    if (!(res.status >= 500) || i >= waits.length) return res;
    await new Promise(resolve => setTimeout(resolve, waits[i]));
  }
}
