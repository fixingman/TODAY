// TODAY — DreamBank. Persist capture before AI; summaries sync without retellings.
// dream-core helpers load immediately; start() activates the local queue before Meeting.
(function() {
  'use strict';

  // Pure core
  // Local calendar dates; standalone core tests cannot import util.js.
  function _iso(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function _shift(d, days) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days); }
  function _fromISO(iso) { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); }

  // night is the day told; keep the field for existing files/indexes.
  function dayLabel(day, now) {
    if (!day) return 'undated';
    const today = new Date(now == null ? Date.now() : now);
    const days = Math.round((_shift(today, 0) - _fromISO(day)) / 86400000);
    if (days === 0) return 'today';
    if (days === 1) return 'yesterday';
    const d = _fromISO(day);
    if (days > 1 && days < 7) return d.toLocaleDateString('en-US', { weekday: 'long' });
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  // Ground every content word with softened four-letter stems, including Turkish inflection.
  const STOPWORDS = new Set([
    'about', 'also', 'around', 'away', 'back', 'been', 'each', 'even', 'from', 'full', 'have',
    'into', 'just', 'like', 'more', 'most', 'much', 'only', 'onto', 'over', 'some', 'still',
    'that', 'their', 'them', 'then', 'there', 'they', 'this', 'through', 'upon', 'very', 'were',
    'what', 'when', 'where', 'which', 'while', 'with',
    'gibi', 'olan', 'için', 'daha', 'sonra', 'kadar', 'bana', 'beni', 'benim', 'onun', 'bütün',
  ]);
  const SOFTEN = { b: 'p', c: 'ç', d: 't', ğ: 'k' };

  function _words(text, lang) {
    let lower;
    try { lower = String(text || '').toLocaleLowerCase(lang || undefined); }
    catch (_) { lower = String(text || '').toLowerCase(); }
    return lower.match(/[\p{L}\p{M}]+/gu) || [];
  }
  function _stem(word) { return [...word].slice(0, 4).map(ch => SOFTEN[ch] || ch).join(''); }

  function groundImages(images, retelling, lang) {
    const told = _words(retelling, lang);
    const stems = new Set(told.filter(w => [...w].length >= 4).map(_stem));
    const joined = told.join(' ');
    return (Array.isArray(images) ? images : [])
      .map(img => String(img || '').trim())
      .filter(Boolean)
      .filter(img => {
        const words = _words(img, lang);
        const substantive = words.filter(w => [...w].length >= 4 && !STOPWORDS.has(w));
        if (!substantive.length) return words.length > 0 && joined.includes(words.join(' '));
        return substantive.every(w => stems.has(_stem(w)));
      })
      .slice(0, 5);
  }

  // On-device recurrence: shared content stems in two distinct dreams.
  const LEXICON_STOP = new Set([
    'the', 'and', 'but', 'for', 'nor', 'not', 'was', 'her', 'his', 'its', 'our', 'you', 'she',
    'him', 'all', 'one', 'two', 'any', 'who', 'has', 'had', 'are', 'out', 'off', 'too', 'own',
    'big', 'old', 'new', 'red', 'way', 'day', 'end', 'top', 'man', 'men', 'lot',
    'room', 'place', 'thing', 'things', 'people', 'person', 'someone', 'something', 'time',
    'night', 'side', 'part', 'front', 'inside', 'outside', 'small', 'little', 'large', 'other',
    'same', 'dream', 'dreams', 'many', 'very', 'long', 'kept', 'keeps', 'trying', 'being',
    'bir', 'iki', 'çok', 'hep', 'her', 'yer', 'şey', 'eski', 'yeni', 'büyük', 'küçük', 'rüya', 'rüyamda',
  ]);
  function _lexiconWords(text, lang) {
    return _words(text, lang).filter(w => [...w].length >= 3 && !STOPWORDS.has(w) && !LEXICON_STOP.has(w));
  }

  function recurringImages(rows, limit = 5) {
    const byKey = new Map();
    for (const row of Array.isArray(rows) ? rows : []) {
      if (!row || row.deleted || !row.id) continue;
      const seen = new Set();
      for (const phrase of [...(row.images || []), ...(row.people || [])]) {
        for (const word of _lexiconWords(phrase, row.lang)) {
          const key = _stem(word);
          if (seen.has(key)) continue;
          seen.add(key);
          const item = byKey.get(key) || { key, ids: [], days: [], forms: new Map(), last: '' };
          if (item.ids.includes(row.id)) continue; // distinct dreams, including duplicated sync rows
          item.ids.push(row.id);
          if (row.night) item.days.push(row.night);
          item.forms.set(word, (item.forms.get(word) || 0) + 1);
          if (String(row.recordedAt || '') > item.last) item.last = String(row.recordedAt || '');
          byKey.set(key, item);
        }
      }
    }
    return [...byKey.values()]
      .filter(item => item.ids.length >= 2)
      .sort((a, b) => b.ids.length - a.ids.length || b.last.localeCompare(a.last))
      .slice(0, limit)
      .map(item => ({
        key: item.key,
        // The word as it was most often said; ties go to the shorter form.
        label: [...item.forms.entries()].sort((a, b) => b[1] - a[1] || [...a[0]].length - [...b[0]].length)[0][0],
        count: item.ids.length,
        days: [...new Set(item.days)].sort(),
      }));
  }

  function fileName(entry) {
    return `${entry.night || 'undated'}_${entry.id}.md`;
  }

  // Plain Markdown with JSON-compatible frontmatter; README owns the file contract.
  function toMarkdown(entry) {
    const q = v => JSON.stringify(v == null ? '' : v);
    const list = a => '[' + (Array.isArray(a) ? a : []).map(q).join(', ') + ']';
    return [
      '---',
      `id: ${q(entry.id)}`,
      `night: ${entry.night ? q(entry.night) : 'null'}`,
      `recorded_at: ${q(entry.recordedAt)}`,
      `lang: ${q(entry.lang || '')}`,
      `images: ${list(entry.images)}`,
      `people: ${list(entry.people)}`,
      `role: ${q(entry.role || '')}`,
      '---',
      '',
      '## Retelling',
      '',
      String(entry.retelling || '').trim(),
      '',
      '## Reading',
      '',
      String(entry.reading || '').trim(),
      '',
      // Preserve legacy thoughts in their files.
      ...(String(entry.thought || '').trim() ? ['## My thought', '', String(entry.thought).trim(), ''] : []),
    ].join('\n');
  }

  // Parse our format only; selected index/file IDs must match. Legacy thoughts stay read-only.
  // Puts a reading into a saved file that has none, leaving every other line as it was.
  function withReading(markdown, id, reading) {
    const kept = fromMarkdown(markdown, id), text = String(reading || '').replace(/^#+\s*/gm, '').trim();
    if (!kept || kept.reading || !text) return null;
    const source = String(markdown).replace(/\r\n?/g, '\n'), head = '\n## Reading\n';
    const at = source.indexOf(head, source.indexOf('## Retelling\n')) + head.length;
    const thought = source.indexOf('\n## My thought\n', at - 1);
    return source.slice(0, at) + '\n' + text + '\n' + (thought < 0 ? '' : source.slice(thought));
  }
  function fromMarkdown(markdown, expectedId) {
    const source = String(markdown || '').replace(/\r\n?/g, '\n');
    const front = source.match(/^---\n([\s\S]*?)\n---\n/);
    if (!front) return null;
    const idLine = front[1].match(/^id:\s*(.+)$/m);
    let id;
    try { id = JSON.parse(idLine && idLine[1]); } catch (_) { return null; }
    if (id !== expectedId) return null;
    const body = source.slice(front[0].length).replace(/^\n+/, '');
    const toldAt = body.indexOf('## Retelling\n');
    const readAt = body.indexOf('\n## Reading\n', toldAt);
    if (toldAt !== 0 || readAt < 0) return null;
    const retelling = body.slice('## Retelling\n'.length, readAt).trim();
    if (!retelling) return null;
    const afterReading = body.slice(readAt + '\n## Reading\n'.length);
    const thoughtAt = afterReading.indexOf('\n## My thought\n');
    return {
      retelling,
      reading: (thoughtAt < 0 ? afterReading : afterReading.slice(0, thoughtAt)).trim(),
      thought: thoughtAt < 0 ? '' : afterReading.slice(thoughtAt + '\n## My thought\n'.length).trim(),
    };
  }

  // Prompt quality evidence: scripts/dream-reading-eval.mjs.
  const DREAM_SYSTEM =
    'Someone has told you a dream they had. Give them a short reading grounded in their account. ' +
    'Notice the emotional tone, especially any change, mixed feelings, or a feeling that surprises ' +
    'you given what happens. Name feelings the dreamer reports in their words and tie them to the ' +
    'moment they felt them. Keep feelings in the dream separate from feelings on waking, and keep ' +
    'other characters\' feelings separate from the dreamer\'s. If no ' +
    'feeling is named, describe the scene or a specific cue; offer a possible feeling tentatively ' +
    'only when that cue supports it. Leave the feeling open if the account gives no cue. ' +
    'Follow one or two threads. An image or action can evoke a feeling, or a feeling can be the ' +
    'thread itself. Explore the dreamer\'s own associations; avoid fixed symbol meanings, diagnoses, ' +
    'or guesses about their waking circumstances. End with exactly one open question, as your last ' +
    'sentence and with no label or lead-in, that they could reflect on or bring to a conversation. ' +
    'Ask about a specific feeling, shift, or image in the dream\'s own terms without assuming an ' +
    'answer. Speak directly, plainly and warmly. Answer in the ' +
    'language the dream was told in. At most 80 words, no headings or lists, no exclamation marks.';

  const EXTRACT_SYSTEM =
    'You will read the retelling of a dream and list what it is made of, for a private record the ' +
    'dreamer keeps. Use only what the retelling says, in its own words and language; never add a ' +
    'detail, merge in something new, or interpret. Reply only with JSON: ' +
    '{"images":[],"people":[],"role":""}. images: three to five concrete things, places, or ' +
    'situations from the dream, each a short phrase. Keep images concrete; an emotion by itself is ' +
    'not an image. people: the people who appear, as the retelling ' +
    'names or describes them. role: at most eight words on what the dreamer does or fails to do.';

  // Stateful queue
  let started = false;
  function start() {
    if (started) return;
    started = true;

    const QUEUE_KEY = 'today-dream-queue';
    const CONTENT = ['retelling', 'reading', 'night', 'lang', 'images', 'people', 'role'];
    const PRUNED_TTL_MS = 7 * 86400000;
    // Per-entry backoff prevents every sync tick retrying an outage.
    const UPLOAD_BACKOFF = [30e3, 120e3, 600e3, 3600e3];
    const JOB_BACKOFF = [60e3, 3600e3];
    const JOB_MAX_TRIES = 3;

    const _listeners = new Set();
    const _running = new Set(); // `${id}:${job}` in flight this session
    let _flushing = false;
    let _kickTimer = null;
    let _openId = null;          // Memory panel: which dream row is expanded
    let _confirmDeleteId = null; // Memory panel: which row is asking "delete?"
    let _listOpen = false;       // Memory panel: per-dream list shown under the one-line summary
    let _listRenderedOpen = false; // true after at least one render in open state; reset when closed
    let _remoteRead = null;      // One transient Dropbox body; never saved or synced
    let _readEpoch = 0;          // Ignore a download after collapse, deletion, or switching rows

    function _load() {
      const q = safeJSON(QUEUE_KEY, []);
      return Array.isArray(q) ? q.filter(e => e && e.id) : [];
    }
    let _queue = _load();
    function _save() { localStorage.setItem(QUEUE_KEY, JSON.stringify(_queue)); }
    function _find(id) { return _queue.find(e => e.id === id) || null; }
    function _emit(id) { _listeners.forEach(fn => { try { fn(id); } catch (_) {} }); }

    // Content changes bump rev; bookkeeping does not.
    function _update(id, fields) {
      const e = _find(id);
      if (!e || e.deleted) return null;
      const content = CONTENT.some(k => k in fields && JSON.stringify(fields[k]) !== JSON.stringify(e[k]));
      Object.assign(e, fields);
      if (content) { e.rev = (e.rev || 0) + 1; e.updatedAt = new Date().toISOString(); }
      _save();
      _emit(id);
      if (content) _kick();
      return e;
    }

    function _kick(delay = 1200) {
      clearTimeout(_kickTimer);
      _kickTimer = setTimeout(flush, delay);
    }

    function _newId() {
      return 'dream_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    }

    // Persist first chunk; later chunks replace the assembled retelling.
    function capture({ id, retelling, lang } = {}) {
      const text = String(retelling || '').trim();
      if (!text) return id || null;
      const existing = id ? _find(id) : null;
      if (existing) {
        if (existing.deleted) return existing.id;
        const fields = { retelling: text };
        if (lang && !existing.lang) fields.lang = lang;
        _update(existing.id, fields);
        return existing.id;
      }
      const now = new Date();
      const recordedAt = now.toISOString();
      const e = {
        id: _newId(), retelling: text, night: _iso(now), lang: lang || '', reading: '',
        readingState: 'pending', readingTries: 0, readingNextAt: 0, images: [], people: [], role: '',
        extraction: 'pending', extractionTries: 0, extractionNextAt: 0, recordedAt,
        updatedAt: recordedAt, rev: 1, uploadedRev: 0, remotePath: '', uploadTries: 0,
        uploadNextAt: 0, settled: false, ready: false, deleted: false, pruned: false, prunedAt: '',
      };
      _queue.push(e);
      _save();
      _emit(e.id);
      _kick(0);
      return e.id;
    }

    // All chunks answered: reading and extraction may start together.
    function settle(id) {
      const e = _find(id);
      if (!e || e.deleted || e.settled) return;
      e.settled = true;
      _save();
      _runJobs(e, true);
    }

    // Every sheet exit keeps the dream except explicit Don’t keep.
    function keep(id) {
      const e = _find(id);
      if (!e || e.deleted) return;
      e.ready = true;
      _save();
      _kick(0);
    }

    // Tombstones fence late jobs; retry deletion when a lost upload reply leaves its fate unknown.
    function discard(id) {
      const e = _find(id);
      if (!e) return;
      e.deleted = true;
      e.retelling = ''; e.reading = ''; e.thought = '';
      e.uploadTries = 0; e.uploadNextAt = 0;
      if (_remoteRead && _remoteRead.id === id) { _remoteRead = null; _readEpoch++; }
      _save();
      _indexRemove(e);
      _emit(id);
      _kick(0);
    }

    // Rebuild a tombstone from the index to delete a pruned remote file.
    function discardIndexed(id) {
      if (_find(id)) return discard(id);
      const row = _indexRows().find(r => r.id === id);
      if (!row) return;
      if (_remoteRead && _remoteRead.id === id) { _remoteRead = null; _readEpoch++; }
      const dir = _files() ? _files().dreamsDir : '';
      _queue.push({ id, deleted: true, night: row.night || null, remotePath: dir ? `${dir}/${fileName(row)}` : '',
        uploadTries: 0, uploadNextAt: 0, recordedAt: row.recordedAt || '' });
      _save();
      _indexRemove(row);
      _kick(0);
    }

    function get(id) { const e = _find(id); return e && !e.deleted ? e : null; }
    function onChange(fn) { _listeners.add(fn); return () => _listeners.delete(fn); }

    function statusText(id) {
      const e = _find(id);
      if (!e || e.deleted) return '';
      if (e.uploadedRev && e.uploadedRev === e.rev) return 'Kept in your Dropbox';
      if (!localStorage.getItem('dropbox_token')) return 'Kept on this phone';
      if (!navigator.onLine || e.uploadTries > 0) return 'Kept on this phone until you’re online';
      return 'Saving to your Dropbox';
    }

    // AI jobs
    // Accept top-level JSON or wrapped content; missing expected fields fail.
    async function _ask(systemPrompt, content, { json = false } = {}) {
      const connections = Today.use('connections');
      const res = await _askAgainWhenBusy(() => fetch('/.netlify/functions/ai-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: connections._aiGetProvider(),
          apiKey: connections._aiGetKey(),
          systemPrompt,
          messages: [{ role: 'user', content }],
        }),
      }));
      if (!res.ok) throw new Error('ai-assist ' + res.status);
      const data = await res.json();
      if (data.error) throw new Error(String(data.error));
      if (!json) {
        const text = String(data.content || data.message || '').trim();
        if (!text) throw new Error('empty reading');
        return text;
      }
      let obj = Array.isArray(data.images) ? data : null;
      if (!obj && typeof data.content === 'string') {
        const m = data.content.match(/\{[\s\S]*\}/);
        try { obj = m ? JSON.parse(m[0]) : null; } catch (_) { obj = null; }
      }
      if (!obj || !Array.isArray(obj.images) || typeof obj.role !== 'string') throw new Error('bad extraction');
      return obj;
    }

    function _runJobs(e, force) {
      if (!e.settled || e.deleted) return;
      _runJob(e, 'reading', force);
      _runJob(e, 'extraction', force);
    }

    async function _runJob(e, job, force) {
      const stateKey = job === 'reading' ? 'readingState' : 'extraction';
      const triesKey = job + 'Tries';
      const nextKey = job + 'NextAt';
      const key = e.id + ':' + job;
      if (e[stateKey] !== 'pending' || _running.has(key)) return;
      if (!force && Date.now() < (e[nextKey] || 0)) return;
      if (!Today.use('connections')._aiIsConfigured()) {
        _update(e.id, { [stateKey]: 'failed' });
        _maybePrune(_find(e.id));
        return;
      }
      _running.add(key);
      try {
        if (job === 'reading') {
          const reading = await _ask(DREAM_SYSTEM, e.retelling);
          if (!get(e.id)) return; // discarded while waiting
          _update(e.id, { reading, readingState: 'done' });
        } else {
          const out = await _ask(EXTRACT_SYSTEM, e.retelling, { json: true });
          const cur = get(e.id);
          if (!cur) return;
          const clip = (s, n) => String(s || '').trim().slice(0, n);
          _update(e.id, {
            images: groundImages(out.images, cur.retelling, cur.lang),
            people: (Array.isArray(out.people) ? out.people : []).map(p => clip(p, 60)).filter(Boolean).slice(0, 6),
            role: clip(out.role, 80),
            extraction: 'done',
          });
          _indexPut(_find(e.id));
        }
      } catch (_) {
        const cur = get(e.id);
        if (!cur) return;
        const tries = (cur[triesKey] || 0) + 1;
        _update(e.id, tries >= JOB_MAX_TRIES
          ? { [triesKey]: tries, [stateKey]: 'failed' }
          : { [triesKey]: tries, [nextKey]: Date.now() + JOB_BACKOFF[Math.min(tries - 1, JOB_BACKOFF.length - 1)] });
      } finally {
        _running.delete(key);
        _maybePrune(_find(e.id));
      }
    }

    // "Try again" on a reading that gave up: a fresh set of tries, starting now.
    function readAgain(id) {
      const e = _find(id);
      if (!e || e.deleted || !e.retelling || e.readingState !== 'failed') return;
      _update(id, { readingState: 'pending', readingTries: 0, readingNextAt: 0 });
      _runJob(e, 'reading', true);
    }

    // Synced index (appMemory.dreams.index)
    function _indexRows() {
      if (typeof appMemory === 'undefined' || !appMemory) return [];
      if (!appMemory.dreams || !Array.isArray(appMemory.dreams.index)) appMemory.dreams = { index: [], dismissed: {} };
      return appMemory.dreams.index;
    }
    function _indexSave() {
      if (typeof _saveMemory === 'function') _saveMemory();
      // Save locally and autosave for other devices.
      if (typeof _setLastLocalChange === 'function') _setLastLocalChange();
      if (typeof dropboxAutoSave === 'function') dropboxAutoSave();
    }
    function _indexPut(e) {
      if (!e || e.deleted || e.extraction !== 'done') return;
      const rows = _indexRows();
      const row = {
        id: e.id, night: e.night, recordedAt: e.recordedAt,
        updatedAt: new Date().toISOString(), lang: e.lang || '', images: e.images || [],
        people: e.people || [], role: e.role || '',
      };
      const i = rows.findIndex(r => r.id === e.id);
      if (i >= 0) rows[i] = row; else rows.push(row);
      _indexSave();
    }
    // Tombstone prevents remote resurrection.
    function _indexRemove(e) {
      const rows = _indexRows();
      const i = rows.findIndex(r => r.id === e.id);
      const tomb = { id: e.id, deleted: true, recordedAt: e.recordedAt || '', updatedAt: new Date().toISOString() };
      if (i >= 0) rows[i] = tomb; else rows.push(tomb);
      _indexSave();
    }

    // Upload, rename, delete
    // Dropbox I/O can be absent in standalone harnesses.
    function _files() {
      try { return Today.use('dropbox-files'); } catch (_) { return null; }
    }
    function _canReachDropbox() {
      return navigator.onLine && !!localStorage.getItem('dropbox_token') && !!_files();
    }

    function _backoff(e) {
      e.uploadTries = (e.uploadTries || 0) + 1;
      e.uploadNextAt = Date.now() + UPLOAD_BACKOFF[Math.min(e.uploadTries - 1, UPLOAD_BACKOFF.length - 1)];
      _save();
      _emit(e.id);
    }

    async function _upload(e) {
      const files = _files();
      const path = `${files.dreamsDir}/${fileName(e)}`;
      // Move renamed files; do not duplicate legacy re-dated dreams.
      if (e.remotePath && e.remotePath !== path) {
        const moved = await files.move(e.remotePath, path);
        if (!moved.ok && !moved.notFound) return _backoff(e);
      }
      if (e.deleted) return;
      e.remotePath = path; // recorded before the write, so a delete can find a file whose upload reply was lost
      _save();
      const rev = e.rev;
      const res = await files.upload(path, toMarkdown(e));
      const cur = _find(e.id);
      if (!cur || cur.deleted) return;
      if (!res.ok) return _backoff(cur);
      cur.uploadedRev = Math.max(cur.uploadedRev || 0, rev);
      cur.uploadTries = 0; cur.uploadNextAt = 0;
      _save();
      _emit(cur.id);
    }

    async function _deleteRemote(e) {
      if (e.remotePath) {
        if (!_canReachDropbox()) return;
        const res = await _files().remove(e.remotePath);
        if (!res.ok && !res.notFound) return _backoff(e);
      }
      _queue = _queue.filter(x => x.id !== e.id);
      _save();
    }

    // Prune only after sheet close, AI settlement and latest upload acknowledgement.
    function _maybePrune(e) {
      if (!e || e.deleted || e.pruned || !e.ready) return;
      if (e.readingState === 'pending' || e.extraction === 'pending') return;
      if (!e.uploadedRev || e.uploadedRev !== e.rev) return;
      e.retelling = ''; e.reading = ''; e.thought = '';
      e.pruned = true; e.prunedAt = new Date().toISOString();
      _save();
      _emit(e.id);
    }

    // Single-flight flush on sync/settle/edit; empty queue stays cheap.
    async function flush() {
      if (_flushing || !_queue.length) return;
      _flushing = true;
      try {
        const now = Date.now();
        for (const e of [..._queue]) {
          if (e.deleted) {
            if (now >= (e.uploadNextAt || 0)) await _deleteRemote(e);
            continue;
          }
          if (e.pruned) {
            if (now - Date.parse(e.prunedAt || 0) > PRUNED_TTL_MS) _queue = _queue.filter(x => x.id !== e.id);
            continue;
          }
          _runJobs(e, false);
          if (e.rev > (e.uploadedRev || 0) && now >= (e.uploadNextAt || 0) && _canReachDropbox()) {
            try { await _upload(e); } catch (_) { _backoff(e); }
          }
          _maybePrune(_find(e.id));
        }
        _save();
      } finally {
        _flushing = false;
      }
    }

    // A killed session’s dream is kept and capture is complete.
    for (const e of _queue) {
      if (!e.deleted && !e.pruned) { e.settled = true; e.ready = true; }
    }
    _save();

    // Memory panel block
    function _rows() {
      const live = _queue.filter(e => !e.deleted);
      const ids = new Set(live.map(e => e.id));
      const indexed = _indexRows().filter(r => !r.deleted && !ids.has(r.id));
      return [...live.map(e => ({ e })), ...indexed.map(r => ({ r }))]
        .sort((a, b) => String((b.e || b.r).recordedAt).localeCompare(String((a.e || a.r).recordedAt)));
    }

    function _memoryBody(content, id) {
      const problem = _asked.get(id), waiting = content.readingState === 'pending';
      const line = problem === '' ? 'reading…' : waiting && content.readingTries ? 'the AI is busy — TODAY tries again by itself' : waiting ? 'reading…' : problem || 'no reading was kept';
      const ask = problem !== '' && !waiting && Today.use('connections')._aiIsConfigured()
        ? ` <button type="button" class="memory-item-btn" data-today-click="dream.memory-ask" data-dream-id="${esc(id)}">${problem ? 'try again' : 'ask for one'}</button>` : '';
      return (content.reading
        ? `<p class="dream-reading">${esc(content.reading)}</p>`
        : `<div class="memory-pending" role="status">${line}${ask}</div>`) +
        `<p class="dream-told">${esc(content.retelling)}</p>` +
        (content.thought ? `<p class="dream-told">earlier note · ${esc(content.thought)}</p>` : '');
    }

    async function _readFromDropbox(id, epoch) {
      const e = _find(id);
      const row = _indexRows().find(r => r.id === id && !r.deleted);
      const files = _files();
      const record = e && !e.deleted ? e : row;
      const safeId = /^dream_[a-z0-9]+$/.test(id);
      const safeDay = record && (record.night == null || /^\d{4}-\d{2}-\d{2}$/.test(record.night));
      let result = { ok: false, notFound: false };
      if (safeId && safeDay && files && files.download && navigator.onLine && localStorage.getItem('dropbox_token')) {
        const path = (e && e.remotePath) || `${files.dreamsDir}/${fileName(record)}`;
        result = await files.download(path);
      }
      if (epoch !== _readEpoch || _openId !== id || !_rows().some(x => (x.e || x.r).id === id)) return;
      const content = result.ok ? fromMarkdown(result.text, id) : null;
      _remoteRead = { id, content, error: content ? ''
        : !navigator.onLine ? 'you’re offline — try again when connected'
        : !localStorage.getItem('dropbox_token') || localStorage.getItem('dropbox_token_expired') ? 'reconnect Dropbox to read this dream'
        : result.notFound ? 'this dream file is missing from Dropbox'
        : result.ok ? 'this dream file could not be read here'
        : 'can’t read it right now — try again' };
      _rerenderMemory();
    }

    // A reading for a dream that was kept without one. It goes into the newest copy of the file.
    const _asked = new Map(); // id → '' while asking, else what went wrong
    async function _readKept(id) {
      if (_asked.get(id) === '') return;
      const e = get(id);
      if (e && !e.pruned) { readAgain(id); return; }
      const kept = _remoteRead && _remoteRead.id === id ? _remoteRead.content : null, files = _files();
      const record = e || _indexRows().find(r => r.id === id && !r.deleted);
      if (!kept || kept.reading || !record || !files) return;
      _asked.set(id, ''); _rerenderMemory();
      const path = record.remotePath || `${files.dreamsDir}/${fileName(record)}`;
      let problem = 'can’t read it right now';
      try {
        const reading = await _ask(DREAM_SYSTEM, kept.retelling);
        problem = 'can’t save it right now';
        const file = await files.download(path);
        const next = file.ok ? withReading(file.text, id, reading) : null;
        const there = _rows().some(x => (x.e || x.r).id === id); // not deleted while asking
        if (there && next && (await files.upload(path, next)).ok) {
          problem = '';
          if (_remoteRead && _remoteRead.id === id) _remoteRead.content = fromMarkdown(next, id);
        }
      } catch (_) {}
      if (problem) _asked.set(id, problem); else _asked.delete(id);
      _rerenderMemory();
    }

    // Opened dream: reading, retelling, storage location and delete.
    function _memoryRow({ e, r }, reveal = false) {
      const id = (e || r).id;
      const day = dayLabel((e || r).night);
      const where = e && !e.pruned && !(e.uploadedRev && e.uploadedRev === e.rev) ? 'kept on this phone' : 'kept in your Dropbox';
      const first = e && e.retelling ? e.retelling.split(/\s+/).slice(0, 9).join(' ') + '…'
        : ((e || r).images || []).slice(0, 3).join(' · ') || 'kept';
      const open = _openId === id;
      let html = `<div class="memory-item${reveal ? ' memory-item--extra' : ''}"><span class="memory-item-text">${esc(day)} — ${esc(first)}</span>` +
        `<button type="button" class="memory-item-btn" data-today-click="dream.memory-open" data-dream-id="${esc(id)}" aria-expanded="${open}">${open ? 'less' : 'read'}</button></div>`;
      if (!open) return html;
      const content = e && e.retelling ? e : _remoteRead && _remoteRead.id === id ? _remoteRead.content : null;
      html += content ? _memoryBody(content, id)
        : `<div class="memory-pending" role="status">${_remoteRead && _remoteRead.id === id && _remoteRead.error
          ? esc(_remoteRead.error) + ' <button type="button" class="memory-item-btn" data-today-click="dream.memory-retry" data-dream-id="' + esc(id) + '">retry</button>'
          : 'opening from Dropbox…'}</div>`;
      if (_confirmDeleteId === id) {
        return html + `<div class="memory-item"><span class="memory-confirm-msg">delete this dream and its file?</span>` +
          `<button type="button" class="memory-clear-btn memory-clear-confirm" data-today-click="dream.memory-delete-confirm" data-dream-id="${esc(id)}">yes, delete</button>` +
          `<span class="memory-confirm-actions"><button type="button" class="btn-ghost memory-conn-link" data-today-click="dream.memory-delete-cancel">cancel</button></span></div>`;
      }
      return html + `<div class="memory-item"><span class="memory-item-text">${esc(where)}</span>` +
        `<button type="button" class="memory-item-btn" data-today-click="dream.memory-delete" data-dream-id="${esc(id)}">delete</button></div>`;
    }

    function _recurrence(item) {
      return `<span class="dream-recurrence"><span class="dream-recurrence-label">` +
        `<span aria-hidden="true">${esc(item.label)} (${item.count})</span>` +
        `<span class="visually-hidden">${esc(item.label)}, in ${item.count} dreams</span></span></span>`;
    }

    function renderMemory(container) {
      if (!container) return;
      const old = document.getElementById('dreamMemoryBlock');
      const reveal = _listOpen && !_listRenderedOpen;
      _listRenderedOpen = _listOpen;
      const active = old?.contains(document.activeElement) ? document.activeElement : null;
      const action = active?.dataset.todayClick;
      const identity = active?.dataset.dreamId;
      const rows = _rows();
      const n = rows.length;
      const images = recurringImages(_indexRows());
      const summary = n
        ? `${n} dream${n === 1 ? '' : 's'} kept in your Dropbox`
        : 'a dream you tell the mic lands here';
      const html = `<div class="memory-type-block dream-memory-block" id="dreamMemoryBlock">` +
        `<div class="memory-type-header"><span class="memory-type-name">DREAMS</span>` +
        (n ? `<button type="button" class="memory-item-btn" data-today-click="dream.memory-manage" aria-expanded="${_listOpen}">${_listOpen ? 'less' : 'manage'}</button>` : '') +
        `</div>` +
        `<div class="memory-item"><span class="memory-item-text">${esc(summary)}</span></div>` +
        (images.length ? `<div class="memory-item"><span class="memory-item-text">comes back: ${images.map(_recurrence).join(' · ')}</span></div>` : '') +
        (n && _listOpen ? rows.map(row => _memoryRow(row, reveal)).join('') : '') +
        `</div>`;
      if (old) old.outerHTML = html;
      else container.insertAdjacentHTML('beforeend', html);
      if (action) {
        const block = document.getElementById('dreamMemoryBlock');
        const replacement = [...block.querySelectorAll('button')].find(button =>
          button.dataset.todayClick === action &&
          button.dataset.dreamId === identity);
        (replacement || block.querySelector('[data-today-click="dream.memory-manage"]'))?.focus();
      }
    }
    function _rerenderMemory() {
      const el = document.getElementById('dreamMemoryBlock');
      if (el) renderMemory(el.parentElement);
    }

    if (window.Today) {
      Today.define('dreambank', {
        capture, settle, keep, discard, readAgain, get, onChange, flush,
        statusText, renderMemory,
        _list: () => _queue.slice(),
      });
      Today.ui.register('click', 'dream.memory-manage', () => {
        _readEpoch++; _remoteRead = null;
        _listOpen = !_listOpen;
        _openId = null; _confirmDeleteId = null;
        _rerenderMemory();
      });
      Today.ui.register('click', 'dream.memory-open', (_e, el) => {
        const id = el.dataset.dreamId;
        _readEpoch++; _remoteRead = null;
        _openId = _openId === id ? null : id;
        _confirmDeleteId = null;
        _rerenderMemory();
        if (_openId === id && !_find(id)?.retelling) _readFromDropbox(id, _readEpoch);
      });
      Today.ui.register('click', 'dream.memory-retry', (_e, el) => {
        const id = el.dataset.dreamId;
        if (_openId !== id) return;
        _readEpoch++; _remoteRead = null;
        _rerenderMemory();
        _readFromDropbox(id, _readEpoch);
      });
      onChange(id => { if (_openId === id) _rerenderMemory(); }); // a reading may arrive while the row is open
      Today.ui.register('click', 'dream.memory-ask', (_e, el) => _readKept(el.dataset.dreamId));
      Today.ui.register('click', 'dream.memory-delete', (_e, el) => { _confirmDeleteId = el.dataset.dreamId; _rerenderMemory(); });
      Today.ui.register('click', 'dream.memory-delete-cancel', () => { _confirmDeleteId = null; _rerenderMemory(); });
      Today.ui.register('click', 'dream.memory-delete-confirm', (_e, el) => {
        discardIndexed(el.dataset.dreamId);
        _confirmDeleteId = null; _openId = null;
        _rerenderMemory();
      });
      const _sidebarRoot = typeof document === 'undefined' ? null : document.getElementById('sidebarRoot');
      if (_sidebarRoot) document.addEventListener('today:sidebar-unmount',()=>{_readEpoch++;_remoteRead=null;_openId=null;_confirmDeleteId=null;_listOpen=false;_rerenderMemory();});
      if (_sidebarRoot && typeof MutationObserver !== 'undefined') {
        new MutationObserver(() => {
          if (Today.use('sidebar').isOpen('memory')) return;
          _readEpoch++; _remoteRead = null; _openId = null; _confirmDeleteId = null; _listOpen = false;
          _rerenderMemory();
        }).observe(_sidebarRoot, { attributes: true, attributeFilter: ['hidden', 'aria-busy'] });
      }
    }

    _kick(0);
  }

  const core = { dayLabel, groundImages, recurringImages, fileName, toMarkdown, fromMarkdown, withReading, DREAM_SYSTEM, EXTRACT_SYSTEM, start };
  if (window.Today) window.Today.define('dream-core', core);
})();
