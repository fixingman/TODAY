// TODAY — Meeting mode + Voice Note regression test
//
// Runs the media controllers against the real app DOM with browser media, wake-lock,
// PiP, and Netlify calls replaced by deterministic in-page fakes.
//
// Run from repo root:
//   node scripts/meeting-test.mjs --pre-extraction
//   node scripts/meeting-test.mjs

import { createServer } from 'node:http';
import { chromePath, launchBrowser } from './test-browser.mjs';
import { readFile } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { waitForAppReady } from './browser-fixture.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = await chromePath();
const PRE_EXTRACTION = process.argv.includes('--pre-extraction');
const MIME = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json',
  '.png':'image/png', '.woff2':'font/woff2', '.css':'text/css' };


const server = createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path === '/') path = '/index.html';
  try {
    const body = await readFile(join(ROOT, path));
    res.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(resolve => server.listen(0, resolve));
const URL_BASE = `http://localhost:${server.address().port}`;

let browser;
const ok = message => console.log('  ✓ ' + message);
const fail = async (message, detail) => {
  console.error('✗ FAIL — ' + message);
  if (detail !== undefined) console.error(JSON.stringify(detail, null, 2));
  if (browser) await browser.close();
  server.close();
  process.exit(1);
};
const expectAll = async (label, result) => {
  const failed = Object.entries(result).filter(([, value]) => !value);
  if (failed.length) await fail(label, result);
};

browser = await launchBrowser({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-first-run', '--disable-extensions'],
});

async function openPage(options = {}) {
  const page = await browser.newPage();
  await page.setViewport(options.viewport || { width: 1200, height: 900,
    isMobile: !!options.touch, hasTouch: !!options.touch });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  if (options.blockReview) {
    const held = [];
    let released = false;
    await page.setBypassServiceWorker(true);
    await page.setRequestInterception(true);
    page.on('request', request => {
      if (!request.url().endsWith('/assets/meeting-review.js') || released) return request.continue();
      if (options.blockReview === 'gone') return request.abort('failed');
      held.push(request);
    });
    await page.exposeFunction('__reviewGate', async () => {
      if (options.blockReview === 'gone') return true;
      released = true;
      await Promise.all(held.map(request => request.continue()));
      return held.length > 0;
    });
  }
  await page.evaluateOnNewDocument(opts => {
    localStorage.clear();
    localStorage.setItem('splash_shown_at', String(Date.now()));
    if (opts.seedQueue) localStorage.setItem('today-dream-queue', JSON.stringify(opts.seedQueue));
    if (opts.claude) { localStorage.setItem('today_ai_provider', 'claude'); localStorage.setItem('today_ai_key_claude', 'claude-key'); }
    if (opts.gemini !== false) localStorage.setItem('today_ai_key_gemini', 'test-gemini-key');
    if (opts.names !== false) {
      localStorage.setItem('today_user_names', JSON.stringify(opts.names || ['Alex']));
      localStorage.setItem('today_user_name', (opts.names || ['Alex'])[0]);
    }
    if (opts.touch) Object.defineProperty(window, 'ontouchstart', { configurable: true, value: null });

    const state = window.__meetingTest = {
      supported: opts.supported || ['audio/webm;codecs=opus', 'audio/mp4'],
      getUserMediaCalls: 0, deferGetUserMedia: false, rejectGetUserMedia: false,
      streams: [], recorders: [], wakeRequests: 0, wakeReleases: 0,
      meetingResponses: [], voiceResponses: [], meetingRequests: [], voiceRequests: [],
      aiResponses: [], aiRequests: [],
      errors: [], pipRequests: 0, pipWindows: [], nextBlobSize: 16,
    };
    if(opts.holdStartupObserver){
      const Native=MessageChannel;
      window.MessageChannel=function(){
        const channel=new Native(),post=channel.port2.postMessage.bind(channel.port2);
        channel.port2.postMessage=(...args)=>{
          if(!state.releaseBoot)state.releaseBoot=()=>post(...args);else post(...args);
        };
        return channel;
      };
    }
    state.until = async predicate => {
      const deadline = performance.now() + 5000;
      while (!predicate()) {
        if (performance.now() > deadline) throw new Error('Media fixture did not settle: '
          + state.recorders.map(rec => rec.state).join(',') + ' requests='
          + state.meetingRequests.length + '/' + state.voiceRequests.length);
        await new Promise(resolve => setTimeout(resolve, 10));
      }
    };

    class FakeTrack {
      constructor() { this.readyState = 'live'; this.muted = false; this.stops = 0; }
      stop() { this.readyState = 'ended'; this.stops++; }
    }
    class FakeStream {
      constructor() { this.track = new FakeTrack(); }
      getTracks() { return [this.track]; }
      getAudioTracks() { return [this.track]; }
    }
    state.makeStream = () => { const stream = new FakeStream(); state.streams.push(stream); return stream; };
    state.resolveGetUserMedia = () => {
      const stream = state.makeStream();
      if (state._gumResolve) state._gumResolve(stream);
      state._gumResolve = null;
      return stream;
    };

    class FakeMediaRecorder {
      static isTypeSupported(type) { return state.supported.includes(type); }
      constructor(stream, recorderOptions = {}) {
        this.stream = stream; this.options = recorderOptions; this.mimeType = recorderOptions.mimeType || '';
        this.state = 'inactive'; this.listeners = {}; this.ondataavailable = null;
        this.onstop = null; this.onerror = null; this.starts = 0; this.stops = 0;
        state.recorders.push(this);
      }
      addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
      _emit(type, event = {}) {
        const handler = this['on' + type];
        if (typeof handler === 'function') handler(event);
        (this.listeners[type] || []).forEach(fn => fn(event));
      }
      start() { this.state = 'recording'; this.starts++; }
      pause() { this.state = 'paused'; }
      stop() {
        if (this.state === 'inactive') return;
        this.state = 'inactive'; this.stops++;
        const size = state.nextBlobSize;
        if (size > 0) this._emit('dataavailable', { data: new Blob([new Uint8Array(size)], { type: this.mimeType }) });
        queueMicrotask(() => this._emit('stop'));
      }
      fail() { this._emit('error', { error: new Error('recorder failed') }); }
    }
    window.MediaRecorder = FakeMediaRecorder;
    // _micGlow consumes the real Web Audio surface. Keep the lifecycle test
    // deterministic while still exercising its setup/stop contract.
    class FakeAudioContext {
      createMediaStreamSource() { return { connect() {} }; }
      createAnalyser() {
        return {
          fftSize: 0,
          smoothingTimeConstant: 0,
          frequencyBinCount: 128,
          getByteTimeDomainData(buffer) { buffer.fill(128); },
        };
      }
      close() { return Promise.resolve(); }
    }
    window.AudioContext = FakeAudioContext;

    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: {
      getUserMedia: () => {
        state.getUserMediaCalls++;
        if (state.rejectGetUserMedia) return Promise.reject(new Error('denied'));
        if (state.deferGetUserMedia) return new Promise(resolve => { state._gumResolve = resolve; });
        return Promise.resolve(state.makeStream());
      },
    } });
    Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: {
      request: async () => {
        state.wakeRequests++;
        return { release: async () => { state.wakeReleases++; } };
      },
    } });

    let visibility = 'visible';
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => visibility });
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => visibility === 'hidden' });
    state.setVisibility = value => { visibility = value; document.dispatchEvent(new Event('visibilitychange')); };

    if (opts.pip) {
      Object.defineProperty(window, 'documentPictureInPicture', { configurable: true, value: {
        _meetingTestMock: true,
        requestWindow: async () => {
          state.pipRequests++;
          const pipDoc = document.implementation.createHTMLDocument('TODAY');
          const listeners = {};
          const pip = {
            document: pipDoc, closed: false, focusCalls: 0,
            focus() { this.focusCalls++; },
            close() { this.closed = true; (listeners.pagehide || []).forEach(fn => fn()); },
            addEventListener(type, fn) { (listeners[type] ||= []).push(fn); },
          };
          state.pipWindows.push(pip);
          return pip;
        },
      } });
    }

    const originalFetch = window.fetch.bind(window);
    window.fetch = async (url, fetchOptions = {}) => {
      if (String(url).includes('/.netlify/functions/meeting-extract')) {
        const body = JSON.parse(fetchOptions.body || '{}');
        state.meetingRequests.push(body);
        const response = state.meetingResponses.shift() || { actionItems: [], updatedContext: body.rollingContext || '' };
        if (response.gate) await response.gate;
        if (response.throw) throw new Error(response.throw);
        const raw = response.raw !== undefined ? response.raw : JSON.stringify(response.body || response);
        return { ok: response.ok !== false, status: response.status || 200, text: async () => {
          if (response.delayMs) await new Promise(resolve => setTimeout(resolve, response.delayMs));
          state.meetingRepliesRead = (state.meetingRepliesRead || 0) + 1;
          return raw;
        } };
      }
      if (String(url).includes('/.netlify/functions/ai-assist')) {
        const body = JSON.parse(fetchOptions.body || '{}');
        state.aiRequests.push(body);
        const response = state.aiResponses.shift() || { content: '' };
        if (response.gate) await response.gate;
        return { ok: response.ok !== false, status: response.status || 200, json: async () => response.body || response };
      }
      if (String(url).includes('/.netlify/functions/transcribe')) {
        const body = JSON.parse(fetchOptions.body || '{}');
        state.voiceRequests.push(body);
        const response = state.voiceResponses.shift() || { text: '' };
        if (response.throw) throw new Error(response.throw);
        return { ok: true, status: 200, json: async () => response.body || response };
      }
      return originalFetch(url, fetchOptions);
    };
  }, options);

  await page.goto(URL_BASE, { waitUntil: 'domcontentloaded', timeout: 15000 });
  if(options.holdStartupObserver){
    await page.waitForFunction(()=>typeof __meetingTest.releaseBoot==='function',{timeout:15000,polling:50});
    await page.mainFrame().mainRealm().evaluate(()=>{window.__meetingFramePoll=requestAnimationFrame;window.requestAnimationFrame=()=>0;});
    await page.evaluate(()=>setTimeout(()=>__meetingTest.releaseBoot(),0));
  }
  await waitForAppReady(page,{timeout:15000,label:'Meeting fixture',ready:()=>typeof Today?.use('meeting').toggleMeeting==='function'&&!!document.getElementById('meetingBtn')});
  if(options.holdStartupObserver){
    await page.mainFrame().mainRealm().evaluate(()=>{window.requestAnimationFrame=window.__meetingFramePoll;delete window.__meetingFramePoll;});
    ok('meeting fixture observes real completed boot while frame polling is suspended');
  }
  await page.evaluate(() => {
    window.__meetingTest.autosaves = 0;
    window.__meetingTest.attribution = null;
    window.__meetingTest.haptics = [];
    dropboxAutoSave = () => { window.__meetingTest.autosaves++; };
    _memoryOnMeetingAttribution = stats => { window.__meetingTest.attribution = stats; };
    _logSyncError = (where, message) => { window.__meetingTest.errors.push({ where, message }); };
    window._haptic = preset => { window.__meetingTest.haptics.push(preset); };
  });
  await page.evaluate(()=>Today.use('memory').prepare());
  return { page, errors };
}

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

try {
  // Capability and provider gates, including the mobile Voice Note fallback.
  for (const testCase of [
    { label: 'Gemini absent', options: { gemini: false }, meeting: false, voice: false },
    { label: 'unsupported media', options: { supported: [], touch: false }, meeting: false, voice: false },
    { label: 'WebM meeting', options: { supported: ['audio/webm;codecs=opus'], holdStartupObserver:true }, meeting: true, voice: false },
    { label: 'iOS MP4 meeting', options: { supported: ['audio/mp4'], touch: true }, meeting: true, voice: false },
    { label: 'mobile voice fallback', options: { supported: [], touch: true }, meeting: false, voice: true },
  ]) {
    const { page, errors } = await openPage(testCase.options);
    const result = await page.evaluate(() => ({
      meeting: getComputedStyle(document.getElementById('meetingBtn')).display !== 'none',
      voice: getComputedStyle(document.getElementById('voiceNoteBtn')).display !== 'none',
    }));
    await expectAll(`${testCase.label} capability gate`, {
      meeting: result.meeting === testCase.meeting,
      voice: result.voice === testCase.voice,
      noErrors: errors.length === 0,
    });
    await page.close();
  }
  ok('provider, WebM, MP4, unsupported-media, and Voice Note gates');

  // Enter keeps the cursor for the next name; leaving the field adds the name and lets focus go.
  {
    const { page } = await openPage({ names: false });
    await page.evaluate(() => {
      Today.use('meeting').renderMeetingNames();
      const list = document.getElementById('nameChipList');
      document.body.innerHTML = ''; document.body.append(list);
      document.body.insertAdjacentHTML('beforeend', '<button id="elsewhere">Elsewhere</button>');
    });
    await page.type('#meetingNameInput', 'Alex'); await page.keyboard.press('Enter');
    const entered = await page.evaluate(() => document.activeElement.id === 'meetingNameInput');
    await page.type('#meetingNameInput', 'Robin'); await page.click('#elsewhere');
    const left = await page.evaluate(() => ({ focus: document.activeElement.id === 'elsewhere',
      added: Today.use('meeting')._getUserNames().join() === 'Alex,Robin' }));
    await expectAll('name field focus', { entered, ...left });
    ok('Enter keeps the name field focused; leaving it adds the name without taking focus back');
    await page.close();
  }

  // Name migration, exact normalization/deduplication, removal, prompt Escape/Enter.
  {
    const { page, errors } = await openPage({ names: false });
    const result = await page.evaluate(async () => {
      localStorage.setItem('today_user_name', 'Legacy');
      Today.use('meeting').renderMeetingNames();
      const migratedRead = Today.use('meeting')._getUserNames();
      const input = document.getElementById('meetingNameInput');
      input.value = '  Alex,  ';
      Today.use('meeting').addMeetingName();
      document.getElementById('meetingNameInput').value = 'Alex';
      Today.use('meeting').addMeetingName();
      const afterAdd = Today.use('meeting')._getUserNames();
      Today.use('meeting').removeMeetingName(0);
      const afterRemove = Today.use('meeting')._getUserNames();

      localStorage.removeItem('today_user_names');
      localStorage.removeItem('today_user_name');
      window.__meetingTest.rejectGetUserMedia = true;
      Today.use('meeting').toggleMeeting();
      const promptShown = document.getElementById('meetingNamePrompt').classList.contains('show');
      Today.use('meeting')._meetingNamePromptKey({ key: 'Escape', preventDefault() {} });
      await new Promise(resolve => setTimeout(resolve, 320));
      const escapeClosed = !document.getElementById('meetingNamePrompt').classList.contains('show');
      Today.use('meeting').toggleMeeting();
      document.getElementById('meetingNamePromptInput').value = 'Robin';
      Today.use('meeting')._meetingNamePromptKey({ key: 'Enter', preventDefault() {} });
      await new Promise(resolve => setTimeout(resolve, 0));
      return {
        migratedRead: migratedRead.join('|') === 'Legacy',
        addAndDedupe: afterAdd.join('|') === 'Legacy|Alex',
        remove: afterRemove.join('|') === 'Alex',
        primarySynced: localStorage.getItem('today_user_name') === 'Robin',
        namesSynced: JSON.parse(localStorage.getItem('today_user_names')).join('|') === 'Robin',
        timestamped: !Number.isNaN(Date.parse(localStorage.getItem('user_names_at'))),
        promptShown, escapeClosed,
        enterStartedOnce: window.__meetingTest.getUserMediaCalls === 1,
        autosaved: window.__meetingTest.autosaves === 3,
      };
    });
    await expectAll('meeting names and first-use prompt', { ...result, noErrors: errors.length === 0 });
    ok('meeting names migrate, normalize, deduplicate, remove, and gate first use');
    await page.close();
  }

  // Start/stop, double-start guard, recorder policy, review, attribution, acceptance, teardown.
  {
    const { page, errors } = await openPage({ supported: ['audio/webm;codecs=opus'], pip: true });
    const result = await page.evaluate(async () => {
      window.__meetingTest.deferGetUserMedia = true;
      Today.use('meeting').toggleMeeting(); Today.use('meeting').toggleMeeting();
      const guarded = window.__meetingTest.getUserMediaCalls === 1;
      window.__meetingTest.resolveGetUserMedia();
      await new Promise(resolve => setTimeout(resolve, 20));
      const rec = window.__meetingTest.recorders[0];
      const started = rec?.state === 'recording'
        && document.getElementById('meetingPill').classList.contains('show')
        && document.getElementById('meetingBtn').classList.contains('live');
      const policy = rec?.options.audioBitsPerSecond === 32000
        && rec?.options.mimeType === 'audio/webm;codecs=opus';

      window.__meetingTest.meetingResponses.push({ updatedContext: 'kept context', actionItems: [
        { text: 'Send the notes', owner: 'Alex', mine: true },
        { text: 'Book the room', owner: 'Robin', mine: false },
      ] });
      Today.use('meeting').toggleMeeting();
      // FileReader + mocked fetch + final render cross several async queues.
      // Wait for the observable review state instead of assuming 40ms is enough.
      for (let i = 0; i < 30 && document.querySelectorAll('#meetingItems .meeting-item').length < 2; i++) {
        await new Promise(resolve => setTimeout(resolve, 10));
      }
      const rows = [...document.querySelectorAll('#meetingItems .meeting-item')];
      const review = !document.getElementById('meetingOverlay').classList.contains('hidden')
        && rows.length === 2 && rows[0].classList.contains('selected') && !rows[1].classList.contains('selected');
      const ephemeralBeforeAccept = ![...Array(localStorage.length).keys()]
        .map(i => localStorage.getItem(localStorage.key(i)) || '')
        .some(value => value.includes('Send the notes') || value.includes('kept context'));
      if (rows[1]) rows[1].click();
      const count = document.getElementById('meetingAddBtn').textContent.trim() === 'Add 2 tasks';
      Today.use('meeting')._meetingAccept();
      const stored = JSON.parse(localStorage.getItem('today_manual') || '[]');
      return {
        guarded, started, policy,
        webmChunk: window.__meetingTest.meetingRequests[0]?.mimeType === 'audio/webm;codecs=opus',
        namesSent: window.__meetingTest.meetingRequests[0]?.userName === 'Alex',
        wakeAcquired: window.__meetingTest.wakeRequests >= 1,
        wakeReleased: window.__meetingTest.wakeReleases >= 1,
        streamStopped: window.__meetingTest.streams[0].track.stops === 1,
        review, count, ephemeralBeforeAccept,
        accepted: stored.some(x => x.text === 'Send the notes') && stored.some(x => x.text === 'Book the room'),
        attribution: JSON.stringify(window.__meetingTest.attribution) === JSON.stringify({
          mineShown: 1, mineKept: 1, othersShown: 1, othersSelected: 1,
        }),
        autosaved: window.__meetingTest.autosaves === 1,
        pipClosed: !window.__meetingTest.pipWindows.length || window.__meetingTest.pipWindows.every(x => x.closed),
      };
    });
    await expectAll('meeting lifecycle and acceptance', { ...result, noErrors: errors.length === 0 });
    ok('meeting lifecycle, review attribution, acceptance, sync, and teardown');
    await page.close();
  }

  // DreamBank (v2.93.0): a recounted dream is kept from its first chunk — one queue
  // entry before any Claude call — then read and extracted in parallel. The reading
  // leads, the retelling sits below; Done keeps it. Invented images never reach memory.
  {
    const { page, errors } = await openPage({ supported: ['audio/webm;codecs=opus'] });
    const result = await page.evaluate(async () => {
      const t = window.__meetingTest;
      const until = async fn => { for (let i = 0; i < 80 && !fn(); i++) await new Promise(r => setTimeout(r, 10)); };
      localStorage.setItem('today_ai_provider', 'claude');
      localStorage.setItem('today_ai_key_claude', 'claude-key');
      Today.use('meeting').toggleMeeting();
      await new Promise(r => setTimeout(r, 20));
      const dream = 'I was in my grandmother\'s kitchen and the floor was water. I felt calm.';
      t.meetingResponses.push({ updatedContext: '', actionItems: [], dream, lang: 'en' });
      let release; t.aiResponses.push({ gate: new Promise(r => { release = r; }), content: 'The water floor may point to something that feels unsettled yet safe.' });
      t.aiResponses.push({ body: { images: ['grandmother\'s kitchen', 'floor was water', 'kitchen full of Martian soldiers'], people: ['grandmother'], role: 'stands calmly on water' } });
      Today.use('meeting').toggleMeeting();
      await until(() => t.aiRequests.length === 2);
      const queue = () => JSON.parse(localStorage.getItem('today-dream-queue') || '[]');
      const keptBeforeReading = queue().length === 1 && queue()[0].retelling === dream;
      const todayTitle = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
      const loading = document.getElementById('meetingReviewTitle').textContent === todayTitle
        && !!document.querySelector('#meetingItems .loading-dots');
      release();
      await until(() => !!document.querySelector('#meetingItems .dream-reading'));
      const [readReq, extractReq] = t.aiRequests;
      const dropBtn = document.getElementById('meetingDropBtn');
      const reviewText = document.getElementById('meetingItems').textContent;
      const entry = queue()[0];
      const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
      const shown = {
        readingFirst: document.querySelector('#meetingItems .dream-reading').textContent.startsWith('The water floor'),
        toldShown: reviewText.includes('grandmother'),
        noTaskRows: !document.querySelector('#meetingItems .meeting-item'),
        keepPrimary: document.getElementById('meetingAddBtn').style.display !== 'none'
          && document.getElementById('meetingAddBtn').textContent === 'Keep'
          && document.querySelector('.meeting-review-discard').style.display === 'none',
        dontKeepShown: !dropBtn.hidden && dropBtn.textContent === 'Don’t keep',

        header: document.querySelector('#meetingPanel .meeting-eyebrow').textContent === 'Dream'
          && document.getElementById('meetingReviewTitle').textContent === todayTitle
          && document.getElementById('meetingReviewSub').textContent === 'Kept on this phone'
          && document.getElementById('meetingReviewSub').style.display !== 'none',
        noNightOrThought: !document.querySelector('#meetingItems select, #meetingItems textarea, #dreamCtas')
          && !/add a thought|change night/.test(document.getElementById('meetingItems').textContent),
        noBackfillInSheet: !document.querySelector('#meetingItems .memory-pending'),
      };
      // Only the queue holds the retelling; memory holds grounded images, never the dream text.
      const holders = [...Array(localStorage.length).keys()].map(i => localStorage.key(i))
        .filter(k => (localStorage.getItem(k) || '').includes('grandmother'));
      const memoryText = localStorage.getItem('today_memory') || '';
      document.getElementById('meetingAddBtn').click(); // Keep
      await new Promise(r => setTimeout(r, 350));
      const row = (JSON.parse(memoryText || '{}').dreams || { index: [] }).index[0] || {};
      return {
        keptBeforeReading, loading, ...shown,
        onlyQueueAndIndex: holders.every(k => k === 'today-dream-queue' || k === 'today_memory'),
        noRetellingInMemory: !memoryText.includes('floor was water. I felt calm'),
        twoRequests: t.aiRequests.length === 2,
        readingRequest: readReq.messages?.[0]?.content === dream
          && readReq.provider === 'claude' && readReq.apiKey === 'claude-key',
        readingTracksFeelings: /emotional tone/.test(readReq.systemPrompt)
          && /feelings in the dream separate from feelings on waking/.test(readReq.systemPrompt),
        readingStaysTentative: /possible feeling tentatively/.test(readReq.systemPrompt)
          && /avoid fixed symbol meanings, diagnoses, or guesses about their waking circumstances/.test(readReq.systemPrompt),
        readingFormat: /At most 80 words/.test(readReq.systemPrompt)
          && /exactly one open question, as your last sentence and with no label/.test(readReq.systemPrompt),
        extractPrompt: /Reply only with JSON/.test(extractReq.systemPrompt) && extractReq.messages?.[0]?.content === dream,
        datedToday: entry.night === _localISO() && entry.lang === 'en' && !('nightCertainty' in entry),
        grounded: JSON.stringify(row.images) === JSON.stringify(['grandmother\'s kitchen', 'floor was water']) && row.role === '',
        indexSynced: t.autosaves >= 1,
        keptOnDone: queue()[0].ready === true,
        noTasks: JSON.parse(localStorage.getItem('today_manual') || '[]').length === 0,
        clearedOnClose: document.getElementById('meetingItems').innerHTML === '',
      };
    });
    const meetingChrome = await page.evaluate(async () => {
      const t = window.__meetingTest;
      Today.use('meeting').toggleMeeting();
      await new Promise(r => setTimeout(r, 20));
      t.meetingResponses.push({ updatedContext: '', actionItems: [{ text: 'Send the notes', owner: '', mine: true }] });
      Today.use('meeting').toggleMeeting();
      for (let i = 0; i < 60 && !document.querySelector('#meetingItems .meeting-item'); i++) await new Promise(r => setTimeout(r, 10));
      return {
        meetingEyebrowRestored: document.querySelector('#meetingPanel .meeting-eyebrow').textContent === 'Tasks'
          && document.getElementById('meetingReviewTitle').textContent === 'From what you said',
        dontKeepHiddenAgain: document.getElementById('meetingDropBtn').hidden,
        discardRestored: document.querySelector('.meeting-review-discard').textContent === 'Discard'
          && document.querySelector('.meeting-review-discard').style.display !== 'none',
        subRestored: document.getElementById('meetingReviewSub').textContent.startsWith('Yours are pre-selected'),
        noExtraAiCall: t.aiRequests.length === 2,
        stillOneDream: JSON.parse(localStorage.getItem('today-dream-queue') || '[]').length === 1,
      };
    });
    await expectAll('dream kept', { ...result, ...meetingChrome, noErrors: errors.length === 0 });
    ok('a recounted dream is kept before any reading, read and extracted in parallel, grounded, and kept on Done');
    await page.close();
  }

  // BUG-110: an empty result Gemini did not mean (blocked, unreadable) is reported, not
  // passed off as "Nothing came up" in silence.
  {
    const { page, errors } = await openPage({ supported: ['audio/webm;codecs=opus'] });
    const result = await page.evaluate(async () => {
      const t = window.__meetingTest;
      Today.use('meeting').toggleMeeting();
      await new Promise(r => setTimeout(r, 20));
      t.meetingResponses.push({ updatedContext: '', actionItems: [], dream: '', note: 'empty: safety' });
      Today.use('meeting').toggleMeeting();
      for (let i = 0; i < 60 && !document.querySelector('.meeting-review-empty'); i++) await new Promise(r => setTimeout(r, 10));
      return {
        reported: t.errors.some(e => e.where === 'Meeting' && /nothing usable — empty: safety/.test(e.message)),
        emptyShown: !!document.querySelector('.meeting-review-empty'),
      };
    });
    await expectAll('empty reply reported', { ...result, noErrors: errors.length === 0 });
    ok('a blocked or unreadable Gemini reply is reported instead of a silent "Nothing came up"');
    await page.close();
  }

  // Dream + a real task in one capture: the task is still offered, nothing but the dream
  // is stored before acceptance, and Add tasks keeps the dream.
  {
    const { page, errors } = await openPage({ supported: ['audio/webm;codecs=opus'] });
    const result = await page.evaluate(async () => {
      const t = window.__meetingTest;
      const until = async fn => { for (let i = 0; i < 80 && !fn(); i++) await new Promise(r => setTimeout(r, 10)); };
      Today.use('meeting').toggleMeeting();
      await new Promise(r => setTimeout(r, 20));
      t.meetingResponses.push({ updatedContext: '', dream: 'I missed a flight at an airport that kept moving.',
        actionItems: [{ text: 'Call mum', owner: '', mine: true }] });
      Today.use('meeting').toggleMeeting();
      await until(() => !!document.querySelector('#meetingItems .meeting-item'));
      const stored = [...Array(localStorage.length).keys()].map(i => localStorage.getItem(localStorage.key(i)) || '');
      const offered = document.querySelector('#meetingItems .meeting-item-text').textContent === 'Call mum'
        && document.getElementById('meetingAddBtn').style.display !== 'none';
      const onlyDreamStored = !stored.some(v => v.includes('Call mum')) && stored.some(v => v.includes('airport that kept moving'));
      Today.use('meeting')._meetingAccept();
      await new Promise(r => setTimeout(r, 350));
      const q = JSON.parse(localStorage.getItem('today-dream-queue') || '[]');
      return {
        offered, onlyDreamStored,
        taskAdded: JSON.parse(localStorage.getItem('today_manual') || '[]').some(x => x.text === 'Call mum'),
        dreamKept: q.length === 1 && q[0].ready === true && q[0].night === _localISO(),
      };
    });
    await expectAll('dream plus task', { ...result, noErrors: errors.length === 0 });
    ok('a dream and a real task in one capture: task offered, only the dream stored first, both kept');
    await page.close();
  }

  // The sheet is patched, not rebuilt: a reading that lands later replaces only its slot,
  // and "Don't keep this one" removes the dream everywhere.
  {
    const { page, errors } = await openPage({ supported: ['audio/webm;codecs=opus'] });
    const result = await page.evaluate(async () => {
      const t = window.__meetingTest;
      const until = async fn => { for (let i = 0; i < 80 && !fn(); i++) await new Promise(r => setTimeout(r, 10)); };
      Today.use('meeting').toggleMeeting();
      await new Promise(r => setTimeout(r, 20));
      t.meetingResponses.push({ updatedContext: '', actionItems: [], dream: 'The stairs never ended and the house kept growing.' });
      let release; t.aiResponses.push({ gate: new Promise(r => { release = r; }), content: 'The stairs keep going.' });
      Today.use('meeting').toggleMeeting();
      await until(() => !!document.querySelector('#meetingItems .dream-told'));
      const told = document.querySelector('#meetingItems .dream-told');
      release();
      await until(() => !!document.querySelector('#meetingItems .dream-reading'));
      const q = () => JSON.parse(localStorage.getItem('today-dream-queue') || '[]');
      const patched = document.querySelector('#meetingItems .dream-told') === told;
      document.getElementById('meetingDropBtn').click();
      await until(() => q().length === 0);
      await new Promise(r => setTimeout(r, 350));
      // Touch scroll must stay inside the sheet: the backdrop takes no pans, and the
      // sheet's list contains its own overscroll instead of chaining to the task list.
      const ovl = getComputedStyle(document.getElementById('meetingOverlay'));
      const items = getComputedStyle(document.getElementById('meetingItems'));
      const backgroundScrollBlocked = ovl.touchAction === 'none'
        && items.touchAction === 'pan-y' && items.overscrollBehaviorY === 'contain';
      return {
        patched, backgroundScrollBlocked,
        dropped: q().length === 0,
        closed: document.getElementById('meetingOverlay').classList.contains('hidden'),
        goneFromStorage: ![...Array(localStorage.length).keys()].some(i => (localStorage.getItem(localStorage.key(i)) || '').includes('stairs never ended')),
      };
    });
    await expectAll('dream sheet patching and discard', { ...result, noErrors: errors.length === 0 });
    ok('a late reading patches only its slot; touch scroll stays in the sheet; "Don\'t keep" removes the dream everywhere');
    await page.close();
  }

  // DreamBank M2: Memory → Dreams lists what comes back across dreams, under the
  // summary line, with no hide control or explanation under manage.
  {
    const index = [
      { id: 'dream_a1', night: '2026-10-01', recordedAt: '2026-10-01T07:00:00Z', updatedAt: '2026-10-01T07:01:00Z', images: ['endless stairs', 'a garden'], people: ['grandmother'], role: '' },
      { id: 'dream_b2', night: '2026-10-04', recordedAt: '2026-10-04T07:00:00Z', updatedAt: '2026-10-04T07:01:00Z', images: ['a staircase'], people: ['grandmother'], role: '' },
      { id: 'dream_c3', night: '2026-10-09', recordedAt: '2026-10-09T07:00:00Z', updatedAt: '2026-10-09T07:01:00Z', images: ['stairs again', 'a lake'], people: [], role: '' },
    ];
    const { page, errors } = await openPage({ supported: ['audio/webm;codecs=opus'] });
    const result = await page.evaluate(async (index) => {
      appMemory.dreams = { index, dismissed: {} };
      _saveMemory();
      Today.use('memory').toggle();
      const block = () => document.getElementById('dreamMemoryBlock');
      const lines = () => [...block().querySelectorAll('.memory-item')].map(el => {
        const text = el.querySelector('.memory-item-text').cloneNode(true);
        text.querySelectorAll('.visually-hidden, button').forEach(node => node.remove());
        return text.textContent;
      });
      const before = lines();
      const firstIsSummary = /^3 dreams kept in your Dropbox/.test(before[0]);
      const oneLine = before[1] === 'comes back: stairs (3) · grandmother (2)' && before.length === 2;
      const noOnce = !/garden|lake/.test(before.join(' '));
      block().querySelector('[data-today-click="dream.memory-manage"]').click();
      const managed = lines();
      const stairs = managed.filter(line => line.includes('stairs (3)')).length === 1;
      const grandmother = managed.filter(line => line.includes('grandmother (2)')).length === 1;
      const noHide = !block().querySelector('[data-today-click="dream.image-dismiss"], [data-image-key]');
      const noHelp = !block().querySelector('#dreamRecurrenceHelp') && !/two new dreams/.test(block().textContent);
      const manageLabel = block().querySelector('[data-today-click="dream.memory-manage"]').textContent;
      return {
        firstIsSummary, oneLine, stairs, grandmother, noOnce, noHide, noHelp,
        lessNotClose: manageLabel === 'less',
      };
    }, index);
    await expectAll('dream images that come back', { ...result, noErrors: errors.length === 0 });
    ok('Memory → Dreams: one recurrence line with counts; manage adds no hide or explanation');
    // Actual keyboard events, retained focus, expanded labels and narrow wrapping.
    await page.setViewport({ width: 320, height: 760 });
    await page.evaluate(() => {
      appMemory.dreams.index.push(...['wrap_a', 'wrap_b'].map(id => ({
        id, night: '2026-10-11', recordedAt: '2026-10-11T10:00:00Z',
        images: ['company', 'extraordinarilylongrecurrencewordthatmustwrapatphonewidth'], people: [],
      })));
      Today.use('memory').render();
      document.getElementById('memoryDreams').open = true;
      document.querySelector('[data-today-click="dream.memory-manage"]').focus();
    });
    await page.keyboard.press('Enter');
    const collapsed = await page.evaluate(() => document.activeElement.dataset.todayClick === 'dream.memory-manage');
    await page.keyboard.press('Enter');
    const narrow = await page.evaluate(() => {
      const block = document.getElementById('dreamMemoryBlock');
      const rect = block.getBoundingClientRect();
      return {
        focusedManage: document.activeElement.dataset.todayClick === 'dream.memory-manage',
        spokenCounts: [...block.querySelectorAll('.dream-recurrence .visually-hidden')].every(el => /in \d+ dreams/.test(el.textContent)),
        wraps: [...block.querySelectorAll('.dream-recurrence')].every(el => {
          const item = el.getBoundingClientRect(); return item.left >= rect.left && item.right <= rect.right + 1;
        }),
        noOverflow: document.documentElement.scrollWidth <= 320,
      };
    });
    await expectAll('Dreams keyboard, labels and 320px wrapping', { collapsed, ...narrow });
    ok('Dreams keyboard manage retains focus; spoken counts; long recurrence wraps at 320px');

    await page.close();
  }

  // Chunk barrier: an earlier chunk that answers after the final one still lands, in
  // order, and nothing is read until every chunk has answered.
  {
    const { page, errors } = await openPage({ supported: ['audio/webm;codecs=opus'], claude: true });
    const result = await page.evaluate(async () => {
      const t = window.__meetingTest;
      const until = async fn => { for (let i = 0; i < 80 && !fn(); i++) await new Promise(r => setTimeout(r, 10)); };
      Today.use('meeting').toggleMeeting();
      await new Promise(r => setTimeout(r, 20));
      let releaseFirst;
      t.meetingResponses.push(
        { gate: new Promise(r => { releaseFirst = r; }), updatedContext: '', actionItems: [], dream: 'Part one by the sea.' },
        { updatedContext: '', actionItems: [], dream: 'Part two in the lighthouse.' },
      );
      t.recorders[0].stop(); // chunk 1 (live) — its reply is held
      await new Promise(r => setTimeout(r, 30));
      Today.use('meeting').toggleMeeting(); // chunk 2 (final) answers first
      await new Promise(r => setTimeout(r, 80));
      const waited = t.aiRequests.length === 0;
      releaseFirst();
      await until(() => t.aiRequests.length >= 1);
      const q = JSON.parse(localStorage.getItem('today-dream-queue') || '[]');
      return {
        waited,
        ordered: q.length === 1 && q[0].retelling === 'Part one by the sea.\n\nPart two in the lighthouse.',
        readFinal: t.aiRequests[0].messages[0].content === 'Part one by the sea.\n\nPart two in the lighthouse.',
      };
    });
    await expectAll('chunk barrier and order', { ...result, noErrors: errors.length === 0 });
    ok('late earlier chunks assemble in order and the reading waits for every chunk');
    await page.close();
  }

  // Dropbox: uploads from capture, re-uploads on edits, renames on a night correction,
  // and says "Kept in Dropbox" live.
  {
    const { page, errors } = await openPage({ supported: ['audio/webm;codecs=opus'] });
    const result = await page.evaluate(async () => {
      const t = window.__meetingTest;
      const until = async fn => { for (let i = 0; i < 300 && !fn(); i++) await new Promise(r => setTimeout(r, 10)); };
      localStorage.setItem('dropbox_token', 'dbx');
      t.uploads = []; t.moves = [];
      // dropbox-files is a frozen component; patch its functions through their owners' contract instead.
      const files = Today.use('dropbox-files');
      window.__origFetch = window.fetch;
      const inner = window.fetch;
      window.fetch = async (url, opts = {}) => {
        const u = String(url);
        if (u.endsWith('/2/files/upload')) {
          t.uploads.push({ path: JSON.parse(opts.headers['Dropbox-API-Arg']).path, text: opts.body });
          return new Response(JSON.stringify({rev:'dream-rev-' + t.uploads.length}), { status: 200 });
        }
        if (u.endsWith('/2/files/move_v2')) {
          const a = JSON.parse(opts.body); t.moves.push({ from: a.from_path, to: a.to_path });
          return new Response('{}', { status: 200 });
        }
        return inner(url, opts);
      };
      const dreamsDir = files.dreamsDir;
      Today.use('meeting').toggleMeeting();
      await new Promise(r => setTimeout(r, 20));
      t.meetingResponses.push({ updatedContext: '', actionItems: [], dream: 'A red door in a white field.' });
      t.aiResponses.push({ content: 'The door waits.' });
      Today.use('meeting').toggleMeeting();
      await until(() => document.getElementById('meetingReviewSub').textContent === 'Kept in your Dropbox');
      const first = t.uploads[t.uploads.length - 1] || { path: '', text: '' };
      return {
        status: true,
        path: new RegExp('^' + dreamsDir + '/' + _localISO() + '_dream_[a-z0-9]+\\.md$').test(first.path),
        format: /^---\nid: "dream_/.test(first.text) && first.text.includes('## Retelling\n\nA red door in a white field.')
          && !first.text.includes('night_certainty') && !first.text.includes('## My thought'),
        datedToday: first.text.includes('night: "' + _localISO() + '"'),
        noRename: t.moves.length === 0,
      };
    });
    await expectAll('dream upload and rename', { ...result, noErrors: errors.length === 0 });
    ok('dreams upload from capture, dated by the day told, and show "Kept in Dropbox"');
    await page.close();
  }

  // Opening and immediately closing while the on-demand dream view loads must not reopen it.
  {
    const { page, errors } = await openPage();
    let releaseRequest;
    const requested = new Promise(resolve => { releaseRequest = resolve; });
    await page.setCacheEnabled(false);
    await page.setBypassServiceWorker(true);
    await page.setRequestInterception(true);
    page.on('request', request => {
      if (request.url().endsWith('/assets/dream-detail-view.js')) releaseRequest(request);
      else request.continue();
    });
    await page.evaluate(async () => {
      Today.use('dreambank').capture({retelling:'A fictional paper boat.'});
      await Today.use('memory').prepare(); Today.use('memory').toggle();
      const block = () => document.getElementById('dreamMemoryBlock');
      block().querySelector('[data-today-click="dream.memory-manage"]').click();
      block().querySelector('[data-today-click="dream.memory-open"]').click();
      block().querySelector('[data-today-click="dream.memory-open"]').click();
    });
    const request = await Promise.race([requested, new Promise((_, reject) => setTimeout(() => reject(Error('dream view request not observed')), 5000))]);
    await request.continue();
    const result = await page.evaluate(async () => {
      await import('/assets/dream-detail-view.js');
      await Promise.resolve();
      const block = () => document.getElementById('dreamMemoryBlock');
      const button = block().querySelector('[data-today-click="dream.memory-open"]');
      const stayedClosed = button?.getAttribute('aria-expanded') === 'false' && !block().querySelector('.dream-told');
      button.click();
      await window.__meetingTest.until(() => !!block().querySelector('.dream-told'));
      return {stayedClosed, reopened:block().querySelector('.dream-told')?.textContent === 'A fictional paper boat.'};
    });
    await expectAll('dream view load race', {...result, noErrors:errors.length === 0});
    ok('closing a dream during detail loading does not reopen it');
    await page.close();
  }

  // A dream left by a previous session (app killed before Done) is kept, gets its reading,
  // and can be opened and deleted from the Memory panel.
  {
    const now = new Date().toISOString();
    const seed = [{ id: 'dream_seed1', retelling: 'A whale sang under the bridge.', hint: '', night: '2026-09-01',
      nightCertainty: 'approx', nightByUser: false, lang: 'en', reading: '', readingState: 'pending', readingTries: 0,
      readingNextAt: 0, images: [], people: [], role: '', extraction: 'pending', extractionTries: 0, extractionNextAt: 0,
      thought: '', recordedAt: now, updatedAt: now, rev: 1, uploadedRev: 0, remotePath: '', uploadTries: 0,
      uploadNextAt: 0, settled: false, ready: false, deleted: false, pruned: false, prunedAt: '' }];
    const { page, errors } = await openPage({ supported: ['audio/webm;codecs=opus'], seedQueue: seed, claude: true });
    const result = await page.evaluate(async () => {
      const t = window.__meetingTest;
      const until = async fn => { for (let i = 0; i < 300 && !fn(); i++) await new Promise(r => setTimeout(r, 10)); };
      const q = () => JSON.parse(localStorage.getItem('today-dream-queue') || '[]');
      await until(() => t.aiRequests.length >= 1);
      const keptAfterReload = q()[0].ready === true && q()[0].settled === true;
      const readRequested = t.aiRequests[0].messages[0].content === 'A whale sang under the bridge.';
      Today.use('memory').toggle();
      const block = () => document.getElementById('dreamMemoryBlock');
      const line = block().querySelector('.memory-item');
      const collapsed = /^1 dream kept in your Dropbox$/.test(line.querySelector('.memory-item-text').textContent)
        && block().querySelector('[data-today-click="dream.memory-manage"]').textContent === 'manage'
        && !block().querySelector('[data-today-click="dream.memory-open"]');
      block().querySelector('[data-today-click="dream.memory-manage"]').click();
      const row = block().querySelector('[data-today-click="dream.memory-open"]').closest('.memory-item');
      const listed = !!row && row.querySelector('.memory-item-text').textContent.startsWith('Sep 1 — A whale sang')
        && row.querySelector('.memory-item-btn').textContent === 'read';
      row.querySelector('[data-today-click="dream.memory-open"]').click();
      await until(() => !!block().querySelector('.dream-told'));
      const opened = block().querySelector('.dream-told')?.textContent === 'A whale sang under the bridge.';
      const items = [...block().querySelectorAll('.memory-item')];
      const foot = items[items.length - 1];
      const quietFoot = foot.querySelector('.memory-item-text').textContent === 'kept on this phone'
        && [...foot.querySelectorAll('.memory-item-btn')].map(b => b.textContent).join('|') === 'delete'
        && !block().querySelector('select');
      const noBackfillHint = !/older dreams count too|say roughly when/.test(block().textContent);
      document.querySelector('[data-today-click="dream.memory-delete"]').click();
      document.querySelector('[data-today-click="dream.memory-delete-confirm"]').click();
      await until(() => q().length === 0);
      return {
        keptAfterReload, readRequested, collapsed, listed, opened, quietFoot, noBackfillHint,
        deleted: q().length === 0 && !document.querySelector('#dreamMemoryBlock [data-today-click="dream.memory-open"]'),
      };
    });
    await expectAll('dream from a previous session', { ...result, noErrors: errors.length === 0 });
    ok('a dream from a killed session is kept, read, summarised on one Memory line, listed under manage, and deletable');
    await page.close();
  }

  // A second device has only the synced index. Read the saved Markdown on demand;
  // never put its body into appMemory, localStorage, or the backup.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      const id = 'dream_remote1';
      const marker = 'A paper moon would not open.';
      const files = Today.use('dropbox-files');
      const file = Today.use('dream-core').toMarkdown({ id, night: '2026-09-29',
        recordedAt: '2026-09-29T07:00:00Z', lang: 'en', images: ['paper moon'], people: [], role: 'watched',
        retelling: '<img src=x onerror="window.__dreamReadInjected=1"> ' + marker,
        reading: 'The paper moon stayed closed.', thought: 'A note from the older sheet.' })
        .replace('recorded_at:', 'night_certainty: "exact"\nrecorded_at:');
      appMemory.dreams = { index: [{ id, night: '2026-09-29', recordedAt: '2026-09-29T07:00:00Z',
        updatedAt: '2026-09-29T07:01:00Z', images: ['paper moon'], people: [], role: 'watched' }] };
      localStorage.setItem('dropbox_token', 'test-token');
      const originalFetch = window.fetch;
      let status = 200;
      const requests = [];
      window.fetch = async (url, opts = {}) => {
        if (!String(url).endsWith('/2/files/download')||!JSON.parse(opts.headers['Dropbox-API-Arg']).path.startsWith(files.dreamsDir+'/')) return originalFetch(url, opts);
        requests.push({ method: opts.method, path: JSON.parse(opts.headers['Dropbox-API-Arg']).path });
        return new Response(status === 200 ? file : '{"error_summary":"path_lookup/not_found/"}', { status });
      };
      const until = async fn => { for (let i = 0; i < 100 && !fn(); i++) await new Promise(r => setTimeout(r, 10)); };
      const block = () => document.getElementById('dreamMemoryBlock');
      const action = name => block().querySelector(`[data-today-click="dream.memory-${name}"]`).click();
      Today.use('memory').toggle();
      action('manage'); action('open');
      await until(() => !!block()?.querySelector('.dream-reading'));
      const opened = block().textContent.includes('The paper moon stayed closed.')
        && block().textContent.includes(marker)
        && block().textContent.includes('A note from the older sheet.')
        && !block().querySelector('img') && !window.__dreamReadInjected;
      const path = requests[0]?.path === files.dreamsDir + '/2026-09-29_' + id + '.md'
        && requests[0]?.method === 'POST';
      const stored = [...Array(localStorage.length).keys()].map(i => localStorage.getItem(localStorage.key(i)));
      const privateOnly = !stored.some(value => String(value).includes(marker))
        && !JSON.stringify(appMemory).includes(marker);

      Today.use('memory').toggle();
      await until(() => !block()?.textContent.includes(marker));
      const clearedOnClose = !block()?.textContent.includes(marker);
      status = 409;
      Today.use('memory').toggle();
      action('manage'); action('open');
      await until(() => block().textContent.includes('missing from Dropbox'));
      const missing = block().textContent.includes('missing from Dropbox')
        && !!block().querySelector('[data-today-click="dream.memory-retry"]');
      status = 200;
      action('retry');
      await until(() => !!block()?.querySelector('.dream-reading'));
      const retried = block().textContent.includes('The paper moon stayed closed.') && requests.length === 3;

      action('open');
      Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
      action('open');
      await until(() => block().textContent.includes('you’re offline'));
      const offline = block().textContent.includes('you’re offline') && requests.length === 3;
      Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
      action('open');
      let release;
      const fetchBeforeDelay = window.fetch;
      window.fetch = async (url, opts) => {
        if (String(url).endsWith('/2/files/download')&&JSON.parse(opts.headers['Dropbox-API-Arg']).path.startsWith(files.dreamsDir+'/')) await new Promise(resolve => { release = resolve; });
        return fetchBeforeDelay(url, opts);
      };
      action('open');
      await until(() => !!release);
      Today.use('memory').toggle();
      release();
      await new Promise(r => setTimeout(r, 20));
      const lateIgnored = !block()?.textContent.includes(marker) && !block()?.querySelector('.dream-reading');
      return { opened, path, privateOnly, clearedOnClose, missing, retried, offline, lateIgnored };
    });
    await expectAll('saved dream read on a second device', { ...result, noErrors: errors.length === 0 });
    ok('Memory reads a saved dream from Dropbox on demand, preserves old notes, retries failures, and keeps raw text out of sync');
    await page.close();
  }

  // Correction of one saved dream: no AI call on save; a conflicting remote write keeps the draft.
  {
    const { page, errors } = await openPage({ supported: ['audio/webm;codecs=opus'] });
    await page.setViewport({width:320,height:900});
    const result = await page.evaluate(async () => {
      const files = Today.use('dropbox-files'), core = Today.use('dream-core'), id = 'dream_edit1', until = window.__meetingTest.until;
      const row = { id, night:'2026-09-29', recordedAt:'2026-09-29T07:00:00Z', updatedAt:'2026-09-29T07:01:00Z', images:['door'], people:[], role:'' };
      let file = core.toMarkdown({...row, lang:'en', retelling:'A door opened.', reading:'An old reading.', thought:'My older note.'});
      let revision = 'r1', aiCalls = 0;
      appMemory.dreams = {index:[row], dismissed:{}};
      localStorage.setItem('dropbox_token', 'test-token');
      const base = window.fetch;
      window.fetch = async (url, opts = {}) => {
        if (String(url).includes('/ai-assist')) { aiCalls++; return base(url, opts); }
        const path = /\/2\/files\/(down|up)load$/.test(String(url)) ? JSON.parse(opts.headers['Dropbox-API-Arg']).path : '';
        if (!path.startsWith(files.dreamsDir + '/')) return base(url, opts);
        if (String(url).endsWith('download')) return new Response(file, {status:200, headers:{'Dropbox-API-Result':JSON.stringify({rev:revision})}});
        const arg = JSON.parse(opts.headers['Dropbox-API-Arg']);
        if (arg.mode?.['.tag'] !== 'update' || arg.mode.update !== revision) return new Response('{}', {status:409});
        file = opts.body; revision = 'r' + (Number(revision.slice(1)) + 1);
        return new Response(JSON.stringify({rev:revision}), {status:200});
      };
      await Today.use('memory').prepare(); Today.use('memory').toggle(); document.getElementById('memoryDreams').open = true;
      const block = () => document.getElementById('dreamMemoryBlock');
      const press = name => block().querySelector(`[data-today-click="dream.${name}"]`)?.click();
      const says = text => block().textContent.includes(text);
      const enter = value => { const input = document.getElementById('dreamEditText'); input.value = value; input.dispatchEvent(new Event('input',{bubbles:true})); };
      press('memory-manage'); press('memory-open'); await until(() => says('correct dream'));
      press('edit'); await until(() => !!document.getElementById('dreamEditText')); const focused = document.activeElement?.id === 'dreamEditText';
      enter('A window opened.'); press('edit-save'); await until(() => says('A window opened.') && !document.getElementById('dreamEditText'));
      const kept = core.fromMarkdown(file, id);
      const saved = kept?.retelling === 'A window opened.' && kept.reading === '' && kept.thought === 'My older note.'
        && appMemory.dreams.index[0].images.length === 0 && aiCalls === 0;
      press('edit'); await until(() => !!document.getElementById('dreamEditText')); enter('A green window opened.');
      const beforeConflict = file.replace('A window opened.', 'A blue window opened.'); file = beforeConflict; revision = 'r99';
      press('edit-save'); await until(() => says('Dropbox changed while you were editing'));
      const conflict = file === beforeConflict && document.getElementById('dreamEditText')?.value === 'A green window opened.'
        && says('Dropbox version') && says('A blue window opened.') && aiCalls === 0;
      const conflictFocus = document.activeElement?.dataset.todayClick === 'dream.edit-replace';
      press('edit-replace'); await until(() => says('A green window opened.') && !document.getElementById('dreamEditText'));
      const resolved = core.fromMarkdown(file, id)?.retelling === 'A green window opened.' && aiCalls === 0;
      const returnFocus = document.activeElement?.dataset.todayClick === 'dream.edit';
      press('edit'); await until(() => !!document.getElementById('dreamEditText'));
      return {focused, saved, conflict, conflictFocus, resolved, returnFocus, reopened:!!document.getElementById('dreamEditText')};
    });
    await page.addScriptTag({content:await readFile(join(ROOT,'scripts/node_modules/axe-core/axe.min.js'),'utf8')});
    const accessibility = await page.evaluate(async () => ({
      violations:(await axe.run(document.querySelector('.dream-edit'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id, nodes:v.nodes.map(n=>n.target)})),
      fits:document.getElementById('dreamEditText').getBoundingClientRect().right <= innerWidth + 1,
    }));
    if (accessibility.violations.length) console.error('Dream editor accessibility:', JSON.stringify(accessibility.violations));
    await expectAll('dream correction and conflict', {...result, noViolations:accessibility.violations.length === 0, fits:accessibility.fits, noErrors:errors.length === 0});
    ok('saved dream correction preserves notes, clears the old reading, spends no AI call and retains a conflicting draft');
    await page.close();
  }

  // Version history is explicit and read-only; a deleted current dream is not reopened.
  {
    const { page, errors } = await openPage({ supported:['audio/webm;codecs=opus'] });
    await page.setViewport({width:320,height:900});
    await page.addScriptTag({content:await readFile(join(ROOT,'scripts/node_modules/axe-core/axe.min.js'),'utf8')});
    const result = await page.evaluate(async () => {
      const files = Today.use('dropbox-files'), core = Today.use('dream-core'), id = 'dream_history1', until = window.__meetingTest.until;
      const row = {id, night:'2026-09-29', recordedAt:'2026-09-29T07:00:00Z', updatedAt:'2026-09-29T07:01:00Z', images:[], people:['a dog'], role:''};
      const current = core.toMarkdown({...row, retelling:'Current fictional dream. A dog followed me.', reading:'Current reading.'});
      const older = core.toMarkdown({...row, retelling:'Earlier fictional dream.', reading:'Earlier reading.'});
      const other = core.toMarkdown({...row, id:'dream_other', retelling:'Other dream.', reading:''});
      let deleted = false, historyDeleted = false, historyCalls = 0, oldReads = 0, writes = 0, ai = 0, copied = '', historyGate = null, oldGate = null;
      appMemory.dreams = {index:[row], dismissed:{}}; localStorage.setItem('dropbox_token', 'fictional-token');
      Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{copied=text;}}});
      const base = window.fetch;
      window.fetch = async (url, opts = {}) => {
        const u = String(url);
        if (u.includes('/ai-assist')) { ai++; return base(url, opts); }
        if (u.endsWith('/2/files/list_revisions')) {
          historyCalls++;
          if (historyGate) await historyGate;
          return new Response(JSON.stringify({is_deleted:historyDeleted,entries:[
            {rev:'aaaaaaaaa',server_modified:'2026-09-28T07:00:00Z'},
            {rev:'bbbbbbbbb',server_modified:'2026-09-29T07:00:00Z'},
            {rev:'ccccccccc',server_modified:'2026-09-27T07:00:00Z'},
          ]}),{status:200});
        }
        if (u.endsWith('/2/files/upload')) { writes++; return new Response('{}',{status:200}); }
        if (u.endsWith('/2/files/download')) {
          const path = JSON.parse(opts.headers['Dropbox-API-Arg']).path;
          if (path === 'rev:aaaaaaaaa' || path === 'rev:ccccccccc') {
            oldReads++; if (oldGate) await oldGate;
            return new Response(path === 'rev:aaaaaaaaa' ? older : other,{status:200,headers:{'Dropbox-API-Result':JSON.stringify({rev:path.slice(4)})}});
          }
          if (path.startsWith(files.dreamsDir + '/')) return deleted ? new Response('{"error_summary":"path/not_found/"}',{status:409})
            : new Response(current,{status:200,headers:{'Dropbox-API-Result':JSON.stringify({rev:'bbbbbbbbb'})}});
        }
        return base(url, opts);
      };
      await Today.use('memory').prepare(); Today.use('memory').toggle(); document.getElementById('memoryDreams').open = true;
      const block=()=>document.getElementById('dreamMemoryBlock'), says=text=>block().textContent.includes(text);
      const click=name=>block().querySelector(`[data-today-click="dream.${name}"]`)?.click();
      click('memory-manage'); click('memory-open'); await until(()=>says('earlier versions'));
      const explicit = historyCalls === 0;
      const neutralMention = says('mentioned · a dog') && !says('people mentioned · a dog');
      click('history-open'); await until(()=>historyCalls===1 && !!block().querySelector('[data-dream-rev="aaaaaaaaa"]'));
      block().querySelector('[data-dream-rev="aaaaaaaaa"]').click(); await until(()=>says('Earlier fictional dream.'));
      await new Promise(resolve=>setTimeout(resolve,600));
      const historyA11y = (await axe.run(block().querySelector('.dream-edit'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.length === 0;
      const selectedState = block().querySelector('[data-dream-rev="aaaaaaaaa"]')?.getAttribute('aria-pressed') === 'true';
      click('history-copy'); await until(()=>!!copied);
      const viewed = copied === 'Earlier fictional dream.' && writes === 0 && ai === 0;
      const privateOnly = !JSON.stringify(appMemory).includes('Earlier fictional dream.') && !JSON.stringify({...localStorage}).includes('Earlier fictional dream.');
      block().querySelector('[data-dream-rev="ccccccccc"]').click(); await until(()=>says('that version is unavailable'));
      const wrongIdRejected = !says('Other dream.');
      click('history-close'); click('history-open'); await until(()=>!!block().querySelector('[data-dream-rev="aaaaaaaaa"]'));
      deleted = true; const before = oldReads;
      block().querySelector('[data-dream-rev="aaaaaaaaa"]').click(); await until(()=>says('current dream is unavailable'));
      const deleteProtected = oldReads === before && !says('Earlier fictional dream.') && writes === 0;
      deleted = false; click('history-close'); click('history-open'); await until(()=>!!block().querySelector('[data-dream-rev="aaaaaaaaa"]'));
      let releaseOld; oldGate = new Promise(resolve=>{releaseOld=resolve;}); const readsBefore = oldReads;
      block().querySelector('[data-dream-rev="aaaaaaaaa"]').click(); await until(()=>oldReads > readsBefore);
      deleted = true; releaseOld(); await until(()=>says('current dream is unavailable')); oldGate = null;
      const deleteDuringReadProtected = !says('Earlier fictional dream.') && writes === 0;
      deleted = false; historyDeleted = true; click('history-close'); click('history-open'); await until(()=>says('can’t open version history right now'));
      const deletedHistoryBlocked = !block().querySelector('[data-dream-rev]');
      historyDeleted = false; click('history-close');
      let release; historyGate = new Promise(resolve=>{release=resolve;}); const callsBefore = historyCalls;
      click('history-open'); await until(()=>historyCalls > callsBefore);
      localStorage.setItem('dropbox_token', 'different-fictional-token'); release();
      await until(()=>says('Dropbox connection changed'));
      const accountChangeProtected = !says('Current fictional dream.') && !block().querySelector('[data-dream-rev]');
      historyGate = null; localStorage.setItem('dropbox_token', 'fictional-token'); click('memory-retry');
      await until(()=>says('earlier versions')); click('history-open'); await until(()=>!!block().querySelector('[data-dream-rev="aaaaaaaaa"]'));
      block().querySelector('[data-dream-rev="aaaaaaaaa"]').click(); await until(()=>says('Earlier fictional dream.'));
      click('memory-delete'); click('memory-delete-confirm'); await until(()=>!says('Earlier fictional dream.'));
      const localDeleteCleared = !block().querySelector('[data-dream-rev]') && !JSON.stringify(appMemory).includes('Earlier fictional dream.');
      return {explicit, neutralMention, viewed, historyA11y, selectedState, privateOnly, wrongIdRejected, deleteProtected, deleteDuringReadProtected, deletedHistoryBlocked, accountChangeProtected, localDeleteCleared};
    });
    await expectAll('dream version history', {...result, noErrors:errors.length===0});
    ok('dream history is explicit, read-only, scoped to the dream and does not reopen a deleted file');
    await page.close();
  }

  // Compare a locally retained conflict with Dropbox and choose deliberately.
  {
    const { page, errors } = await openPage({ supported:['audio/webm;codecs=opus'] });
    await page.setViewport({width:320,height:900});
    await page.addScriptTag({content:await readFile(join(ROOT,'scripts/node_modules/axe-core/axe.min.js'),'utf8')});
    const result = await page.evaluate(async () => {
      const bank = Today.use('dreambank'), files = Today.use('dropbox-files'), core = Today.use('dream-core'), until = window.__meetingTest.until;
      localStorage.setItem('dropbox_token', 'test-token');
      let file = '', revision = 'r1', writes = 0;
      const base = window.fetch;
      window.fetch = async (url, opts = {}) => {
        const path = /\/2\/files\/(down|up)load$/.test(String(url)) ? JSON.parse(opts.headers['Dropbox-API-Arg']).path : '';
        if (!path.startsWith(files.dreamsDir + '/')) return base(url, opts);
        if (String(url).endsWith('download')) return new Response(file, {status:200, headers:{'Dropbox-API-Result':JSON.stringify({rev:revision})}});
        const arg = JSON.parse(opts.headers['Dropbox-API-Arg']);
        if (arg.mode?.['.tag'] !== 'update' || arg.mode.update !== revision) return new Response('{}', {status:409});
        writes++; file = opts.body; revision = 'r' + (Number(revision.slice(1)) + 1);
        return new Response(JSON.stringify({rev:revision}), {status:200});
      };
      function addConflict(local, remote) {
        const id = bank.capture({retelling:local}), e = bank.get(id);
        e.readingState = 'done'; e.extraction = 'done'; e.settled = false; e.writeConflict = true;
        e.remotePath = files.dreamsDir + '/' + core.fileName(e);
        file = core.toMarkdown({...e, retelling:remote, reading:'Dropbox reading.'});
        revision = 'r1'; return id;
      }
      const id = addConflict('A local door.', 'A remote door.');
      await Today.use('memory').prepare(); Today.use('memory').toggle(); document.getElementById('memoryDreams').open = true;
      const block = () => document.getElementById('dreamMemoryBlock'), says = text => block().textContent.includes(text);
      const press = (name, target = id) => block().querySelector(`[data-today-click="dream.${name}"]${target ? `[data-dream-id="${target}"]` : ''}`)?.click();
      press('memory-manage', null); press('memory-open'); await until(() => !!block().querySelector('[data-today-click="dream.conflict-review"]')); press('conflict-review'); await until(() => says('A remote door.'));
      const compared = says('A local door.') && says('A remote door.');
      await new Promise(resolve => setTimeout(resolve, 600)); // assess final colors after the disclosure animation
      const violations = (await axe.run(block(),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id, nodes:v.nodes.map(n=>n.target)}));
      press('conflict-remote');
      file = file.replace('A remote door.', 'A newer remote door.'); revision = 'r2';
      press('conflict-confirm'); await until(() => says('Dropbox changed again'));
      const raced = bank.get(id)?.retelling === 'A local door.' && says('A newer remote door.');
      press('conflict-remote'); press('conflict-confirm'); await until(() => bank.get(id)?.pruned);
      const remoteChosen = bank.get(id)?.retelling === '' && file.includes('A newer remote door.') && writes === 0;
      press('memory-open');
      const id2 = addConflict('A local window.', 'A remote window.');
      bank.renderMemory(block().parentElement);
      press('memory-open', id2); press('conflict-review', id2); await until(() => says('A remote window.'));
      press('conflict-local', id2); press('conflict-confirm', id2);
      await until(() => !bank.get(id2)?.writeConflict);
      const localChosen = file.includes('A local window.') && writes === 1 && !bank.get(id2)?.writeConflict;
      return {compared, violations, raced, remoteChosen, localChosen};
    });
    if (result.violations.length) console.error('Dream conflict accessibility:', JSON.stringify(result.violations));
    const {violations, ...checks} = result;
    await expectAll('dream conflict review', {...checks, conflictA11y:violations.length === 0, noErrors:errors.length === 0});
    ok('dream conflicts show both versions and protect a newer Dropbox change until an explicit choice');
    await page.close();
  }

  // A dream kept without a reading: Memory asks for one, keeps the rest of the file, says when it
  // cannot, and never writes back a dream deleted in the meantime.
  {
    const { page, errors } = await openPage({ supported: ['audio/webm;codecs=opus'] });
    const result = await page.evaluate(async () => {
      const files = Today.use('dropbox-files'), core = Today.use('dream-core'), id = 'dream_later1', until = window.__meetingTest.until;
      const row = { id, night: '2026-09-29', recordedAt: '2026-09-29T07:00:00Z', updatedAt: '2026-09-29T07:01:00Z', images: ['paper boat'], people: [], role: '' };
      let file = core.toMarkdown({ ...row, lang: 'en', retelling: 'A paper boat sank.', reading: '', thought: 'An older note.' }).replace('recorded_at:', 'night_certainty: "exact"\nrecorded_at:');
      const before = file, puts = []; let mode = 'busy', gate = null, uploadGate = null, uploadWaiting = false, revision = 'r1';
      appMemory.dreams = { index: [row], dismissed: {} };
      localStorage.setItem('dropbox_token', 'test-token'); localStorage.setItem('today_ai_provider', 'claude'); localStorage.setItem('today_ai_key_claude', 'fictional');
      const st = window.setTimeout; window.setTimeout = (fn, ms, ...rest) => st(fn, [1500, 5000].includes(ms) ? 5 : ms, ...rest);
      const base = window.fetch; window.fetch = async (url, options) => {
        const path = /\/2\/files\/(down|up)load$/.test(String(url)) ? JSON.parse(options.headers['Dropbox-API-Arg']).path : '';
        if (path.startsWith(files.dreamsDir + '/')) {
          if (String(url).endsWith('download')) return new Response(file, { status: 200, headers: { 'Dropbox-API-Result': JSON.stringify({rev:revision}) } });
          const arg = JSON.parse(options.headers['Dropbox-API-Arg']);
          if (uploadGate) { uploadWaiting = true; await uploadGate; }
          if (arg.mode?.['.tag'] !== 'update' || arg.mode.update !== revision) return new Response('{}', { status: 409 });
          puts.push(path); file = typeof options.body === 'string' ? options.body : await new Response(options.body).text();
          revision = 'r' + (Number(revision.slice(1)) + 1);
          return new Response('{}', { status: 200 });
        }
        if (!String(url).includes('/ai-assist')) return base(url, options);
        if (gate) await gate;
        return mode === 'busy' ? { ok: false, status: 503, json: async () => ({}) } : { ok: true, status: 200, json: async () => ({ content: '## The boat was yours.' }) };
      };
      await Today.use('memory').prepare(); Today.use('memory').toggle(); document.getElementById('memoryDreams').open = true;
      const block = () => document.getElementById('dreamMemoryBlock'), press = name => block().querySelector(`[data-today-click="dream.memory-${name}"]`)?.click(), says = text => block().textContent.includes(text);
      press('manage'); press('open'); await until(() => says('ask for one'));
      press('ask'); const asking = says('reading…');
      await until(() => says('can’t read it right now')); const untouched = file === before && !puts.length;
      mode = 'up'; press('ask'); await until(() => says('The boat was yours.'));
      const kept = file === before.replace('## Reading\n\n\n\n', '## Reading\n\nThe boat was yours.\n\n');
      // Another device corrects the retelling while the model is working.
      file = before; press('open'); press('open'); await until(() => says('ask for one'));
      let releaseChanged; gate = new Promise(r => { releaseChanged = r; }); const beforeChanged = puts.length; press('ask');
      file = before.replace('A paper boat sank.', 'A paper boat floated.'); revision = 'r100';
      releaseChanged(); await until(() => says('this dream changed — close and reopen'));
      const changedRetellingProtected = puts.length === beforeChanged && file.includes('A paper boat floated.')
        && !block().querySelector('[data-today-click="dream.memory-ask"]');
      // Another edit lands after our download but before Dropbox accepts the upload.
      gate = null; file = before; press('open'); press('open'); await until(() => says('ask for one'));
      let releaseUpload; uploadGate = new Promise(r => { releaseUpload = r; }); const beforeConflict = puts.length;
      press('ask'); await until(() => says('reading…'));
      await until(() => uploadWaiting);
      file = before.replace('A paper boat sank.', 'A blue boat sank.'); revision = 'r101';
      releaseUpload(); await until(() => says('this dream changed while saving — close and reopen'));
      const revisionConflictProtected = puts.length === beforeConflict && file.includes('A blue boat sank.')
        && !block().querySelector('[data-today-click="dream.memory-ask"]');
      uploadGate = null;
      // Asked, then deleted before the answer.
      gate = null; file = before; press('open'); press('open'); await until(() => says('ask for one'));
      let release; gate = new Promise(r => { release = r; }); const had = puts.length; press('ask');
      appMemory.dreams.index = [{ ...row, deleted: true }]; release(); await new Promise(r => st(r, 60));
      return { asking, untouched, kept, changedRetellingProtected, revisionConflictProtected, ownFile: puts[0] === files.dreamsDir + '/2026-09-29_' + id + '.md', deletedStaysGone: puts.length === had && file === before };
    });
    await expectAll('a reading asked for later', { ...result, noErrors: errors.length === 0 });
    ok('Memory asks for a missing dream reading, changes only that part of the file, and respects a delete');
    await page.close();
  }

  // The review screen is a separate file. Arriving late, the sheet fills in when it lands; never
  // arriving, the tasks still show and can be added, and the failure is reported.
  for (const late of [true, false]) {
    const opened = await openPage({ blockReview: late ? 'late' : 'gone' });
    const result = await opened.page.evaluate(async () => {
      const state = window.__meetingTest, meeting = Today.use('meeting');
      const list = document.getElementById('meetingItems');
      state.meetingResponses.push({ actionItems: [{ text: 'Call the framer', owner: '', mine: true }], updatedContext: '' });
      meeting.toggleMeeting(); await state.until(() => state.recorders.length === 1);
      meeting._meetingStop();
      const opensAtOnce = !document.getElementById('meetingOverlay').hidden;
      await state.until(() => state.meetingRequests.length === 1);
      const waited = await window.__reviewGate();
      await state.until(() => list.querySelector('.meeting-item.selected'));
      await new Promise(resolve => setTimeout(resolve, 50));
      const once = list.querySelectorAll('.meeting-item').length === 1, title = document.getElementById('meetingReviewTitle').textContent;
      const full = !!list.querySelector('.meeting-review-rule'), reported = state.errors.some(e => /full review/.test(e.message));
      meeting._meetingAccept();
      return { opensAtOnce, waited, once, added: manualTasks.some(t => t.text === 'Call the framer'), title, full, reported };
    });
    const { title, full, reported, ...checks } = result;
    await expectAll(late ? 'late review file' : 'missing review file', { ...checks, full: full === late, reported: reported === !late,
      title: !late || title === 'From what you said', noErrors: !opened.errors.length });
    await opened.page.close();
  }
  ok('a late review file fills the open sheet; a missing one still lets every task be added');

  // Chunk rollover keeps rolling context, deduplicates actions, and preserves chronology.
  {
    const { page, errors } = await openPage({ supported: ['audio/mp4'], touch: true });
    const result = await page.evaluate(async () => {
      window.__meetingTest.meetingResponses.push(
        { delayMs: 150, updatedContext: 'after one', actionItems: [{ text: 'First action', owner: 'Alex', mine: true }] },
        { delayMs: 150, updatedContext: 'after two', actionItems: [
          { text: 'First action!', owner: 'Alex', mine: true },
          { text: 'Second action', owner: 'Alex', mine: true },
        ] },
        { delayMs: 150, updatedContext: 'final', actionItems: [] },
      );
      const until = window.__meetingTest.until;
      Today.use('meeting').toggleMeeting();
      await until(() => window.__meetingTest.recorders[0]?.state === 'recording');
      const first = window.__meetingTest.recorders[0];
      const iosPolicy = first.options.audioBitsPerSecond === 32000 && first.options.mimeType === 'audio/mp4';
      first.stop();
      await until(() => window.__meetingTest.recorders[1]?.state === 'recording' && window.__meetingTest.meetingRepliesRead === 1);
      const second = window.__meetingTest.recorders[1];
      second.stop();
      await until(() => window.__meetingTest.recorders[2]?.state === 'recording' && window.__meetingTest.meetingRepliesRead === 2);
      const third = window.__meetingTest.recorders[2];
      Today.use('meeting').toggleMeeting();
      await until(() => window.__meetingTest.meetingRepliesRead === 3
        && document.querySelectorAll('#meetingItems .meeting-item').length === 2);
      const texts = [...document.querySelectorAll('#meetingItems .meeting-item .meeting-item-text')]
        .map(el => el.textContent.trim());
      return {
        iosPolicy,
        rolledTwice: !!second && !!third && window.__meetingTest.recorders.length === 3,
        contextRolled: window.__meetingTest.meetingRequests[1]?.rollingContext === 'after one'
          && window.__meetingTest.meetingRequests[2]?.rollingContext === 'after two',
        capturedMineRolled: window.__meetingTest.meetingRequests[1]?.capturedMine?.join('|') === 'First action',
        chronologicalAndDeduped: texts.join('|') === 'First action|Second action',
        allMp4: window.__meetingTest.meetingRequests.every(x => x.mimeType === 'audio/mp4'),
      };
    });
    await expectAll('meeting chunk rollover', { ...result, noErrors: errors.length === 0 });
    ok('AAC rollover preserves context, chronology, and normalized deduplication');
    await page.close();
  }

  // A busy AI: the last piece is tried four times, then kept for "Try again"; a piece it was too
  // busy for earlier is read when listening ends. Taps on tasks survive the redraw.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      const t = window.__meetingTest, real = window.setTimeout;
      window.setTimeout = (fn, ms, ...rest) => real(fn, [1000, 5000, 15000].includes(ms) ? 5 : ms, ...rest);
      const busy = { error: 'This model is currently experiencing high demand.' }, say = (text, mine = true) => ({ actionItems: [{ text, owner: '', mine }] });
      t.meetingResponses.push(busy, busy, busy, busy, say('Early task'), say('Late task', false), busy, busy, busy, busy);
      Today.use('meeting').toggleMeeting();
      await t.until(() => t.recorders[0]?.state === 'recording');
      t.recorders[0].stop(); // refused four times while listening goes on
      await t.until(() => t.recorders[1]?.state === 'recording' && t.meetingRequests.length === 4 && t.errors.length === 1);
      t.recorders[1].stop(); // read at once
      await t.until(() => t.recorders[2]?.state === 'recording' && t.meetingRequests.length === 5);
      await new Promise(r => real(r, 40));
      Today.use('meeting').toggleMeeting();
      await t.until(() => document.querySelector('.meeting-unread'));
      return { texts: [...document.querySelectorAll('.meeting-item-text')].map(el => el.textContent).join('|'), requests: t.meetingRequests.length, unread: document.querySelector('.meeting-unread').textContent };
    });
    const again = await page.evaluate(async () => {
      const t = window.__meetingTest, before = t.meetingRequests.length;
      document.querySelector('.meeting-item').click(); // unpick the first task
      const picked = () => [...document.querySelectorAll('.meeting-item')].map(el => el.classList.contains('selected')).join();
      const chosen = picked();
      t.meetingResponses.length = 0; t.meetingResponses.push({ actionItems: [{ text: 'Saved task', owner: '', mine: true }] });
      [...document.querySelectorAll('.meeting-unread button')][0].click();
      await t.until(() => !document.querySelector('.meeting-unread') && [...document.querySelectorAll('.meeting-item-text')].some(el => el.textContent === 'Saved task'));
      return { asked: t.meetingRequests.length === before + 1, picksKept: picked().startsWith(chosen) };
    });
    await expectAll('busy AI keeps the recording', { ...again, bothRead: result.texts.includes('Early task') || result.texts.includes('Late task'), requests: result.requests === 10,
      says: /The AI is busy\. About 1 min of what you said isn’t read yet/.test(result.unread), noErrors: errors.length === 0 });
    ok('busy AI: pieces are tried again, kept for "Try again", and nothing tapped is undone');
    await page.close();
  }

  // Add tasks while audio is unread: the tasks are added once, the sheet stays, the rest can be read.
  // A dream whose reading gave up can be asked for again.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      const t = window.__meetingTest, real = window.setTimeout;
      window.setTimeout = (fn, ms, ...rest) => real(fn, [1000, 1500, 5000, 15000].includes(ms) ? 5 : ms, ...rest);
      const busy = { error: 'high demand' };
      t.meetingResponses.push({ actionItems: [{ text: 'Mine now', owner: '', mine: true }, { text: 'Not mine', owner: 'Alex', mine: false }] }, busy, busy, busy, busy);
      Today.use('meeting').toggleMeeting();
      await t.until(() => t.recorders[0]?.state === 'recording');
      t.recorders[0].stop();
      await t.until(() => t.recorders[1]?.state === 'recording' && t.meetingRepliesRead === 1);
      Today.use('meeting').toggleMeeting();
      await t.until(() => document.querySelector('.meeting-unread'));
      const added = () => manualTasks.filter(task => task.text === 'Mine now').length, shown = () => [...document.querySelectorAll('.meeting-item-text')].map(el => el.textContent).join('|');
      document.getElementById('meetingAddBtn').click();
      const stays = added() === 1 && !document.getElementById('meetingOverlay').hidden && !!document.querySelector('.meeting-unread') && shown() === 'Not mine';
      t.meetingResponses.length = 0; t.meetingResponses.push({ actionItems: [{ text: 'Mine now', owner: '', mine: true }, { text: 'From the rest', owner: '', mine: true }] });
      document.querySelector('.meeting-unread button').click();
      await t.until(() => !document.querySelector('.meeting-unread') && shown().includes('From the rest'));
      const notTwice = shown() === 'Not mine|From the rest';
      document.getElementById('meetingAddBtn').click();
      await t.until(() => document.getElementById('meetingOverlay').hidden);
      return { stays, notTwice, once: added() === 1, rest: manualTasks.some(task => task.text === 'From the rest'), closes: true };
    });
    const dream = await page.evaluate(async () => {
      const bank = Today.use('dreambank'), base = window.fetch; let calls = 0, down = true;
      window.fetch = async (url, options) => {
        if (!String(url).includes('/ai-assist')) return base(url, options);
        calls++;
        return down ? { ok: false, status: 503, json: async () => ({}) } : { ok: true, status: 200, json: async () => ({ content: 'A fictional reading.' }) };
      };
      localStorage.setItem('today_ai_key_claude', 'fictional'); localStorage.setItem('today_ai_provider', 'claude');
      const id = bank.capture({ id: null, retelling: 'I dreamt of a paper boat.', lang: 'en' });
      const host = document.createElement('div'); host.innerHTML = `<div id="meetingItems" data-dream-view="${id}"><div id="dreamReadingSlot"></div></div>`;
      document.getElementById('meetingItems').replaceWith(host.firstChild);
      bank.settle(id);
      await window.__meetingTest.until(() => bank.get(id).readingTries === 1);
      const redraw = () => Today.use('meeting-review').patchDream(id); redraw(); // no recording is open here, so nothing else redraws
      const slot = () => document.getElementById('dreamReadingSlot'), patient = calls >= 3 && slot().textContent.includes('tries again by itself');
      const queue = bank._list().find(e => e.id === id); queue.readingState = 'failed'; redraw();
      const offered = !!slot().querySelector('button');
      down = false; slot().querySelector('button').click();
      await window.__meetingTest.until(() => bank.get(id).readingState === 'done'); redraw();
      return { patient, offered, read: slot().textContent.includes('A fictional reading.') };
    });
    await expectAll('unread audio and dream reading', { ...result, ...dream, noErrors: errors.length === 0 });
    ok('Add tasks keeps the sheet while audio is unread, adds nothing twice; a failed dream reading can be asked for again');
    await page.close();
  }

  // Quick retry, quota kept without retrying, oversize rejection, and permission denial.
  for (const testCase of [
    { label: 'single retry', responses: [{ throw: 'network' }, { actionItems: [] }], blobSize: 16,
      requests: 2, error: false },
    { label: 'quota', responses: [{ error: '429 quota exceeded' }], blobSize: 16,
      requests: 1, error: true },
    { label: 'oversize', responses: [], blobSize: 4300001,
      requests: 0, error: true },
  ]) {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async cfg => {
      window.__meetingTest.meetingResponses.push(...cfg.responses);
      window.__meetingTest.nextBlobSize = cfg.blobSize;
      Today.use('meeting').toggleMeeting();
      await window.__meetingTest.until(() => window.__meetingTest.recorders[0]?.state === 'recording');
      Today.use('meeting').toggleMeeting();
      await window.__meetingTest.until(() => !!document.querySelector('.meeting-review-empty, .meeting-unread'));
      return {
        requests: window.__meetingTest.meetingRequests.length,
        logged: window.__meetingTest.errors.length > 0,
        kept: !!document.querySelector('.meeting-unread'),
        trackStopped: window.__meetingTest.streams[0].track.readyState === 'ended',
      };
    }, testCase);
    await expectAll(`meeting ${testCase.label}`, {
      requestPolicy: result.requests === testCase.requests,
      errorPolicy: result.logged === testCase.error,
      keptPolicy: result.kept === (testCase.label === 'quota'),
      trackStopped: result.trackStopped,
      noErrors: errors.length === 0,
    });
    ok(`meeting ${testCase.label} policy`);
    await page.close();
  }
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      window.__meetingTest.rejectGetUserMedia = true;
      Today.use('meeting').toggleMeeting();
      await new Promise(resolve => setTimeout(resolve, 0));
      Today.use('meeting').toggleMeeting();
      await new Promise(resolve => setTimeout(resolve, 0));
      return {
        retriable: window.__meetingTest.getUserMediaCalls === 2,
        honestError: window.__meetingTest.errors.every(x => x.where === 'Meeting'
          && x.message.includes('Mic access declined')),
        notLive: !document.getElementById('meetingBtn').classList.contains('live'),
      };
    });
    await expectAll('meeting permission denial', { ...result, noErrors: errors.length === 0 });
    ok('permission denial resets the start guard and remains retriable');
    await page.close();
  }

  // Visibility recovery: surviving capture stays live; paused capture restarts; dead track ends honestly.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      Today.use('meeting').toggleMeeting();
      await window.__meetingTest.until(() => window.__meetingTest.recorders[0]?.state === 'recording');
      const first = window.__meetingTest.recorders[0];
      window.__meetingTest.setVisibility('hidden');
      window.__meetingTest.setVisibility('visible');
      await window.__meetingTest.until(() => window.__meetingTest.wakeRequests >= 2);
      const survived = first.state === 'recording' && window.__meetingTest.recorders.length === 1;

      first.pause();
      window.__meetingTest.setVisibility('hidden');
      window.__meetingTest.setVisibility('visible');
      await window.__meetingTest.until(() => window.__meetingTest.recorders[1]?.state === 'recording');
      const restarted = window.__meetingTest.recorders.length === 2
        && window.__meetingTest.recorders[1].state === 'recording';

      window.__meetingTest.streams[0].track.readyState = 'ended';
      window.__meetingTest.setVisibility('hidden');
      window.__meetingTest.setVisibility('visible');
      await window.__meetingTest.until(() => !document.getElementById('meetingBtn').classList.contains('live'));
      return {
        survived, restarted,
        noFalseLive: !document.getElementById('meetingBtn').classList.contains('live'),
        reviewShown: !document.getElementById('meetingOverlay').classList.contains('hidden'),
        honestNote: document.querySelector('.meeting-suspend-note')?.textContent.includes('Listening stopped when the screen locked'),
        wakeReacquired: window.__meetingTest.wakeRequests >= 3,
      };
    });
    await expectAll('meeting suspension recovery', { ...result, noErrors: errors.length === 0 });
    ok('visibility recovery never leaves a dead recorder falsely live');
    await page.close();
  }

  // Document PiP opens on tab leave, mirrors state, and can stop capture.
  {
    const { page, errors } = await openPage({ pip: true });
    const result = await page.evaluate(async () => {
      Today.use('meeting').toggleMeeting();
      await window.__meetingTest.until(() => window.__meetingTest.recorders[0]?.state === 'recording');
      window.__meetingTest.setVisibility('hidden');
      await window.__meetingTest.until(() => !!window.__meetingTest.pipWindows[0]?.document.getElementById('mpBtn'));
      const pip = window.__meetingTest.pipWindows[0];
      const button = pip?.document.getElementById('mpBtn');
      const live = pip?.document.getElementById('mpDot')?.classList.contains('live')
        && button?.textContent === 'stop';
      button?.click();
      await window.__meetingTest.until(() => pip?.closed === true);
      return {
        openedOnce: window.__meetingTest.pipRequests === 1,
        live,
        stopped: !document.getElementById('meetingBtn').classList.contains('live'),
        closed: pip?.closed === true,
      };
    });
    await expectAll('meeting Document PiP', { ...result, noErrors: errors.length === 0 });
    ok('Document PiP auto-opens, mirrors capture, and stops cleanly');
    await page.close();
  }

  // Voice Note success, failure restoration, media cleanup, and 90-second cap.
  for (const testCase of [
    { label: 'success', response: { text: 'Call the dentist' }, expected: 'Call the dentist' },
    { label: 'failure', response: { throw: 'offline' }, expected: 'draft task' },
  ]) {
    const { page, errors } = await openPage({ supported: [], touch: true });
    const result = await page.evaluate(async cfg => {
      const input = document.getElementById('newTask');
      input.value = 'draft task';
      window.__meetingTest.voiceResponses.push(cfg.response);
      Today.use('meeting').toggleVoiceNote();
      await window.__meetingTest.until(() => window.__meetingTest.recorders[0]?.state === 'recording');
      const rec = window.__meetingTest.recorders[0];
      const started = rec?.state === 'recording'
        && document.getElementById('voicePill').classList.contains('show')
        && document.getElementById('voiceNoteBtn').classList.contains('live');
      Today.use('meeting').toggleVoiceNote();
      await window.__meetingTest.until(() => window.__meetingTest.voiceRequests.length === 1
        && input.value === cfg.expected && !input.disabled);
      return {
        started,
        requestMime: window.__meetingTest.voiceRequests[0]?.mimeType === 'audio/webm',
        restored: input.value === cfg.expected && !input.disabled,
        trackStopped: window.__meetingTest.streams[0].track.readyState === 'ended',
        buttonClean: !document.getElementById('voiceNoteBtn').classList.contains('live'),
      };
    }, testCase);
    await expectAll(`Voice Note ${testCase.label}`, { ...result, noErrors: errors.length === 0 });
    ok(`Voice Note ${testCase.label} restores input and tears down media`);
    await page.close();
  }
  {
    const { page, errors } = await openPage({ supported: [], touch: true });
    const result = await page.evaluate(async () => {
      const realNow = Date.now;
      Today.use('meeting').toggleVoiceNote();
      await window.__meetingTest.until(() => window.__meetingTest.recorders[0]?.state === 'recording');
      const base = realNow();
      Date.now = () => base + 91000;
      await window.__meetingTest.until(() => window.__meetingTest.recorders[0].state === 'inactive');
      Date.now = realNow;
      await window.__meetingTest.until(() => window.__meetingTest.voiceRequests.length === 1);
      return {
        stopped: window.__meetingTest.recorders[0].state === 'inactive',
        sent: window.__meetingTest.voiceRequests.length === 1,
        cleaned: window.__meetingTest.streams[0].track.readyState === 'ended'
          && !document.getElementById('voiceNoteBtn').classList.contains('live'),
      };
    });
    await expectAll('Voice Note 90-second cap', { ...result, noErrors: errors.length === 0 });
    ok('Voice Note stops automatically at the 90-second cap');
    await page.close();
  }

  // Static ownership checks differ only while establishing the inline baseline.
  {
    const indexSrc = await readFile(join(ROOT, 'index.html'), 'utf8');
    const swSrc = await readFile(join(ROOT, 'sw.js'), 'utf8');
    if (PRE_EXTRACTION) {
      await expectAll('inline Meeting baseline wiring', {
        inlineController: indexSrc.includes('// ── Meeting mode (v2.22.0 desktop, v2.28.0 mobile)'),
        noModuleLoad: !indexSrc.includes('<script src="assets/meeting.js"></script>'),
        noPrecache: !swSrc.includes("'/assets/meeting.js'"),
      });
      ok('inline Meeting/Voice ownership baseline');
    } else {
      const meetingSrc = await readFile(join(ROOT, 'assets/meeting.js'), 'utf8');
      await expectAll('extracted Meeting module wiring', {
        moduleLoad: indexSrc.includes('<script src="assets/meeting.js"></script>'),
        initializer: indexSrc.includes('window._startMeeting();'),
        inlineRemoved: !indexSrc.includes('// ── Meeting mode (v2.22.0 desktop, v2.28.0 mobile)'),
        moduleInitializer: meetingSrc.includes('window._startMeeting = function()'),
        api: meetingSrc.includes("Today.define('meeting'"),
        privateState: !indexSrc.includes('let _mtg =') && !indexSrc.includes('let _vn ='),
        precached: swSrc.includes("'/assets/meeting.js'"),
        reviewOnDemand: swSrc.includes("'/assets/meeting-review.js'") && !indexSrc.includes('meeting-review.js'),
      });
      const dreambankSrc = await readFile(join(ROOT, 'assets/dreambank.js'), 'utf8');
      const extractSrc = await readFile(join(ROOT, 'netlify/functions/meeting-extract.js'), 'utf8');
      await expectAll('DreamBank module wiring', {
        dreambankLoad: indexSrc.includes('<script src="assets/dreambank.js"></script>\n<script src="assets/meeting.js"></script>'),
        dreambankInit: indexSrc.includes("Today.use('dream-core').start();\nwindow._startMeeting();"),
        dreambankPrecached: swSrc.includes("'/assets/dreambank.js'"),
        promptMoved: !meetingSrc.includes('_DREAM_SYSTEM') && dreambankSrc.includes('const DREAM_SYSTEM ='),
        noNightGuessing: !dreambankSrc.includes('NIGHT_HINT') && !extractSrc.includes('night_hint'),
      });
      ok('extracted Meeting/Voice wiring, globals, private state, and precache');
    }
  }

  console.log(`\nMeeting + Voice Note tests passed (${PRE_EXTRACTION ? 'inline baseline' : 'extracted module'}).`);
} finally {
  if (browser) await browser.close();
  server.close();
}
