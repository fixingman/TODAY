// TODAY — DreamBank. Persist capture before AI; summaries sync without retellings.
// dream-core helpers load immediately; start() activates the local queue before Meeting.
(function() {
  'use strict';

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

  // Lexical support does not prove meaning.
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
  const _imageStem = (word, length) => [...word].slice(0, length).map(ch => SOFTEN[ch] || ch).join('');
  const _shortImageQualifiers = new Set(['red', 'big', 'new', 'old', 'hot', 'dry', 'wet', 'icy']);
  function _shortImageMatch(a, b, lang) {
    if (a === b) return true;
    if (lang !== 'tr') return false;
    const x = _imageStem(a, 99), y = _imageStem(b, 99);
    const short = x.length < y.length ? x : y, long = x.length < y.length ? y : x;
    if (short.length < 2 || short.length > 3 || !long.startsWith(short)) return false;
    return /^(?:ı|i|u|ü|a|e|ın|in|un|ün|ım|im|um|üm|ımız|imiz|umuz|ümüz|ımızda|imizde|umuzda|ümüzde|lar|ler|da|de|dan|den)$/.test(long.slice(short.length));
  }

  function groundImages(images, retelling, lang) {
    const told = _words(retelling, lang);
    const colours = ' red blue green yellow white black orange purple pink brown grey gray kırmızı mavi yeşil sarı beyaz siyah turuncu mor pembe kahverengi gri ';
    const source = String(retelling || ''), tokens = [...source.matchAll(/[\p{L}\p{M}]+/gu)];
    const matches = (word, sourceWord) => {
      if (!sourceWord) return false;
      if (word.length < 4) return _shortImageMatch(word, sourceWord, lang);
      const length = word.length >= 5 && sourceWord.length >= 5 ? 5 : 4;
      return _imageStem(word, length) === _imageStem(sourceWord, length);
    };

    return (Array.isArray(images) ? images : [])
      .map(img => String(img || '').trim())
      .map(img => {
        const words = _words(img, lang);
        if ((lang && lang !== 'en') || words.length !== 1) return img;
        const hits = tokens.filter(token => token[0].toLowerCase() === words[0]);
        return hits.length && hits.every(hit => /(?:^|[^\p{L}\p{M}])no\s+$/iu.test(source.slice(0, hit.index))) ? 'no ' + img : img;
      })
      .filter(img => {
        if (!img) return false;
        const words = _words(img, lang);
        if ((!lang || lang === 'en') && words.length === 2 && words[0] === 'no') {
          const exact = new RegExp('(^|[^\\p{L}\\p{M}])no\\s+' + words[1] + '(?![\\p{L}\\p{M}])', 'iu');
          if (!exact.test(String(retelling || ''))) return false;
        }
        if (words.length === 2 && colours.includes(' ' + words[0] + ' ')) {
          const adjacent = tokens.some((token, i) => {
            if (!matches(words[0], told[i])) return false;
            const next = ['a', 'an', 'bir'].includes(told[i + 1]) ? i + 2 : i + 1;
            return matches(words[1], told[next]) && /^\s+(?:(?:a|an|bir)\s+)?$/iu.test(source.slice(token.index + token[0].length, tokens[next].index));
          });
          if (!adjacent) return false;
        }
        const substantive = words.filter(w => !STOPWORDS.has(w) && ([...w].length >= 4 || _shortImageQualifiers.has(w)));
        if (!substantive.length) return words.length > 0 && told.some((_, i) =>
          words.every((word, j) => told[i+j] && _shortImageMatch(word, told[i+j], lang)));
        return substantive.every(word => told.some(sourceWord => matches(word, sourceWord)));
      })
      .slice(0, 5);
  }

  // A role is optional metadata; keep only a complete source phrase.
  function groundRole(role, retelling, lang) {
    const value = String(role || '').trim();
    if (!value || value.length > 80 || ((!lang || lang === 'en') && !_words(value, 'en').includes('i'))) return '';
    // Implicit Turkish subjects remain in the retelling but are not stored as roles.
    if (lang === 'tr' && !/^ben(?:\s|$)/iu.test(value)) return '';
    let source, phrase;
    try { source = String(retelling || '').toLocaleLowerCase(lang || undefined); phrase = value.toLocaleLowerCase(lang || undefined); }
    catch (_) { source = String(retelling || '').toLowerCase(); phrase = value.toLowerCase(); }
    for (let i = source.indexOf(phrase); i >= 0; i = source.indexOf(phrase, i + 1)) {
      if (!/[\p{L}\p{M}]/u.test(source[i - 1] || '') && !/[\p{L}\p{M}]/u.test(source[i + phrase.length] || '')) return value;
    }
    return '';
  }

  // People must be mentioned in the retelling. A lone pronoun is retained as
  // wording, not expanded into an age, identity, or a recurring person.
  function groundPeople(people, retelling, lang) {
    const told = _words(retelling, lang), result = [];
    const mentioned = words => words.length > 0 && told.some((_, i) => words.every((word, j) => told[i+j] === word));
    const fallbackPronouns = new Set((!lang || lang === 'en') ? ['he', 'him', 'she', 'her', 'they', 'them'] : []);
    const kin = new Set(['mother', 'father', 'grandmother', 'grandfather', 'sister', 'brother', 'aunt', 'uncle', 'cousin', 'teacher', 'friend', 'partner', 'wife', 'husband']);
    const literalPrefix = prefix => {
      let source, needle;
      try { source = String(retelling || '').toLocaleLowerCase(lang || undefined); needle = prefix.toLocaleLowerCase(lang || undefined); }
      catch (_) { source = String(retelling || '').toLowerCase(); needle = prefix.toLowerCase(); }
      for (let at = source.indexOf(needle); at >= 0; at = source.indexOf(needle, at + 1)) {
        const before = source[at - 1] || '', after = source[at + needle.length] || '';
        const suffix = source.slice(at + needle.length);
        if (!/[\p{L}\p{M}-]/u.test(before) && !/[\p{L}\p{M}-]/u.test(after) && !/^\s+(?:in[\s-]+law|figure)\b/u.test(suffix)) return true;
      }
      return false;
    };
    for (const raw of Array.isArray(people) ? people : []) {
      let phrase = String(raw || '').trim().slice(0, 60), words = _words(phrase, lang);
      if (/^(?:i|me|ben|beni|bana)(?:\s|$)/iu.test(phrase)) continue;
      if (lang === 'tr' && /^kim olduğunu (?:göremedim|bilmiyordum)$/iu.test(phrase)) continue;
      const noNamedException = !/\b(?:but|except)\b/i.test(phrase) && !/(?:hariç|dışında)/i.test(phrase);
      if (noNamedException && (/^(?:no one|nobody)(?:\s|$)/i.test(phrase) || /^(?:sokakta )?(?:hiç )?kimse(?:\s|$)/i.test(phrase))) continue;
      if (words.length === 2 && words[0] === 'my' && kin.has(words[1]) && !literalPrefix(phrase)) continue;
      if (!mentioned(words)) {
        // When a model adds a non-verbatim clause, keep only an explicitly
        // mentioned pronoun or close relationship; never infer an identity.
        const prefix = phrase.split(/[,;(]/, 1)[0].trim(), parts = _words(prefix, lang);
        const eligible = parts.length === 1 && fallbackPronouns.has(parts[0]) ||
          parts.length === 2 && (!lang || lang === 'en') && parts[0] === 'my' && kin.has(parts[1]);
        if (!eligible || !literalPrefix(prefix)) continue;
        phrase = prefix; words = parts;
      }
      if (!result.some(item => item.toLocaleLowerCase() === phrase.toLocaleLowerCase())) result.push(phrase);
    }
    if ((!lang || lang === 'en') && result.length === 0) {
      const pronoun = told.find(word => word === 'she' || word === 'her');
      if (pronoun) result.push(pronoun);
    }
    return result.slice(0, 6);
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
  function recurringImages(rows, limit = 5) {
    const byKey = new Map();
    for (const row of Array.isArray(rows) ? rows : []) {
      if (!row || row.deleted || !row.id) continue;
      const seen = new Set();
      for (const phrase of [...(row.images || []), ...(row.people || [])]) {
        const parts = _words(phrase, row.lang), tokens = [...String(phrase).matchAll(/[\p{L}\p{M}]+/gu)];
        for (const [i, word] of parts.entries()) {
          if ([...word].length < 3 || STOPWORDS.has(word) || LEXICON_STOP.has(word)) continue;
          const explicitAbsence = (!row.lang || row.lang === 'en') && parts[i - 1] === 'no' && /^\s+$/.test(String(phrase).slice(tokens[i - 1].index + tokens[i - 1][0].length, tokens[i].index));
          const key = (explicitAbsence ? 'absent:' : '') + _stem(word);
          if (seen.has(key)) continue;
          seen.add(key);
          const item = byKey.get(key) || { key, ids: [], days: [], forms: new Map(), last: '' };
          if (item.ids.includes(row.id)) continue; // distinct dreams, including duplicated sync rows
          item.ids.push(row.id);
          if (row.night) item.days.push(row.night);
          const label = explicitAbsence ? 'no ' + word : word;
          item.forms.set(label, (item.forms.get(label) || 0) + 1);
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
  function withReading(markdown, id, reading, expectedRetelling) {
    const kept = fromMarkdown(markdown, id), text = String(reading || '').replace(/^#+\s*/gm, '').trim();
    if (!kept || kept.reading || !text || (expectedRetelling != null && kept.retelling !== expectedRetelling)) return null;
    const source = String(markdown).replace(/\r\n?/g, '\n'), head = '\n## Reading\n';
    const at = source.indexOf(head, source.indexOf('## Retelling\n')) + head.length;
    const thought = source.indexOf('\n## My thought\n', at - 1);
    return source.slice(0, at) + '\n' + text + '\n' + (thought < 0 ? '' : source.slice(thought));
  }
  // Prepare a correction without changing unrelated frontmatter or a legacy thought.
  // Derived metadata and the old interpretation belong to the previous text.
  function withRetelling(markdown, id, retelling, expectedRetelling) {
    const source = String(markdown || '').replace(/\r\n?/g, '\n');
    const kept = fromMarkdown(source, id), text = String(retelling || '').trim();
    if (!kept || !text || text === kept.retelling || kept.retelling !== expectedRetelling ||
        /^##\s+(?:Retelling|Reading|My thought)\s*$/m.test(text)) return null;
    const end = source.indexOf('\n---\n', 4);
    if (end < 0) return null;
    let front = source.slice(0, end);
    for (const [field, value] of [['images', '[]'], ['people', '[]'], ['role', '""']]) {
      const regex = new RegExp('^' + field + ':.*$', 'gm');
      if ((front.match(regex) || []).length !== 1) return null;
      front = front.replace(regex, field + ': ' + value);
    }
    const readingAt = source.indexOf('\n## Reading\n', end);
    const thoughtAt = source.indexOf('\n## My thought\n', readingAt);
    const oldReading = source.slice(readingAt + '\n## Reading\n'.length, thoughtAt < 0 ? undefined : thoughtAt);
    if (/^##\s+/m.test(oldReading)) return null; // unknown sections may contain personal notes
    return front + '\n---\n\n## Retelling\n\n' + text + '\n\n## Reading\n\n' +
      (thoughtAt < 0 ? '\n' : '\n' + source.slice(thoughtAt));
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

  const EXTRACT_SYSTEM = "You will read the retelling of a dream and list what it is made of for a private record. Reply only with JSON: {\"images\":[],\"people\":[],\"role\":\"\"}. Write in the retelling's language. Each image and person must be a short continuous excerpt copied from the retelling, not a paraphrase or interpretation. Preserve the words that express absence, uncertainty or searching when they matter; never drop them to make something seem present. Keep descriptions attached to the right thing. Include up to five concrete things, places or situations and up to six people or pronouns actually mentioned. Do not invent identity, relationships, emotions or meaning. For role, copy a short continuous excerpt describing what the dreamer explicitly does or fails to do, including who acts; use an empty string if no such action is clear. Never write another person's action as the dreamer's. Keep the excerpts short and useful; fewer items are fine.";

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
    let _editing = null;         // One unsaved correction, held only while this page is open
    let _conflictReview = null;  // A transient second version for an explicit choice
    let _history = null;         // User-requested Dropbox versions, kept only while open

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
        const changed = text !== existing.retelling;
        if (changed) {
          fields.retellingVersion = (existing.retellingVersion || 0) + 1;
          if (existing.settled) Object.assign(fields, {
            reading: '', readingState: 'pending', readingTries: 0, readingNextAt: 0,
            images: [], people: [], role: '', extraction: 'pending', extractionTries: 0, extractionNextAt: 0,
          });
        }
        if (lang && !existing.lang) fields.lang = lang;
        _update(existing.id, fields);
        if (changed && existing.settled) {
          _indexClear(existing);
          _runJobs(existing, true);
        }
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
      if (_history?.id === id) _history = null;
      if (_editing?.id === id) _editing = null;
      if (_conflictReview?.id === id) _conflictReview = null;
      e.deleted = true;
      e.retelling = ''; e.reading = ''; e.thought = '';
      delete e.pendingWrite; delete e.remoteRev; delete e.writeConflict;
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
      if (_history?.id === id) _history = null;
      if (_editing?.id === id) _editing = null;
      if (_conflictReview?.id === id) _conflictReview = null;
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
      if (e.writeConflict) return 'Kept on this device — the Dropbox dream changed';
      if (e.uploadedRev && e.uploadedRev === e.rev) return 'Kept in your Dropbox';
      if (!localStorage.getItem('dropbox_token')) return 'Kept on this phone';
      if (!navigator.onLine || e.uploadTries > 0) return 'Kept on this phone until you’re online';
      return 'Saving to your Dropbox';
    }

    // Accept top-level JSON or wrapped content; missing expected fields fail.
    async function _ask(systemPrompt, content, { json = false } = {}) {
      const connections = Today.use('connections');
      const res = await _askAgainWhenBusy(() => fetch('/.netlify/functions/ai-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: connections._aiGetProvider(),
          apiKey: connections._aiGetKey(),
          surface: json ? 'dream-extraction' : 'dream-reading',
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
      const version = e.retellingVersion || 0;
      const retelling = e.retelling;
      const current = () => { const cur = get(e.id); return cur && (cur.retellingVersion || 0) === version ? cur : null; };
      try {
        if (job === 'reading') {
          const reading = await _ask(DREAM_SYSTEM, retelling);
          if (!current()) return; // discarded or retelling changed while waiting
          _update(e.id, { reading, readingState: 'done' });
        } else {
          const out = await _ask(EXTRACT_SYSTEM, retelling, { json: true });
          const cur = current();
          if (!cur) return;
          _update(e.id, {
            images: groundImages(out.images, cur.retelling, cur.lang),
            people: groundPeople(out.people, cur.retelling, cur.lang),
            role: groundRole(out.role, cur.retelling, cur.lang),
            extraction: 'done',
          });
          _indexPut(_find(e.id));
        }
      } catch (_) {
        const cur = current();
        if (!cur) return;
        const tries = (cur[triesKey] || 0) + 1;
        _update(e.id, tries >= JOB_MAX_TRIES
          ? { [triesKey]: tries, [stateKey]: 'failed' }
          : { [triesKey]: tries, [nextKey]: Date.now() + JOB_BACKOFF[Math.min(tries - 1, JOB_BACKOFF.length - 1)] });
      } finally {
        _running.delete(key);
        const cur = get(e.id);
        if (cur && (cur.retellingVersion || 0) !== version) _runJob(cur, job, true);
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
    function _nextIndexAt(previous) {
      const last = Date.parse(previous || '');
      return new Date(Math.max(Date.now(), Number.isFinite(last) ? last + 1 : 0)).toISOString();
    }
    function _indexPut(e) {
      if (!e || e.deleted || e.extraction !== 'done') return;
      const rows = _indexRows();
      const i = rows.findIndex(r => r.id === e.id);
      const row = {
        id: e.id, night: e.night, recordedAt: e.recordedAt,
        updatedAt: _nextIndexAt(rows[i]?.updatedAt), lang: e.lang || '', images: e.images || [],
        people: e.people || [], role: e.role || '',
      };
      if (i >= 0) rows[i] = row; else rows.push(row);
      _indexSave();
    }
    function _indexClear(e) {
      const rows = _indexRows();
      const i = rows.findIndex(r => r.id === e.id && !r.deleted);
      if (i < 0) return;
      rows[i] = { ...rows[i], updatedAt: _nextIndexAt(rows[i].updatedAt), images: [], people: [], role: '' };
      _indexSave();
    }
    // Tombstone prevents remote resurrection.
    function _indexRemove(e) {
      const rows = _indexRows();
      const i = rows.findIndex(r => r.id === e.id);
      const tomb = { id: e.id, deleted: true, recordedAt: e.recordedAt || '', updatedAt: _nextIndexAt(rows[i]?.updatedAt) };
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

    async function _writeDigest(text) {
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return [...new Uint8Array(digest)].map(n => n.toString(16).padStart(2, '0')).join('');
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
      if (e.writeConflict) return;
      let pending = e.pendingWrite, text;
      if (pending && pending.path !== path) {
        e.writeConflict = true; _save(); _emit(e.id); return;
      }
      if (pending) {
        // A previous response may have been lost. Only acknowledge content we can
        // read back; never sample a later revision and pretend it was our write.
        const remote = await files.download(path);
        if (e.deleted) return;
        const remoteDigest = remote.ok ? await _writeDigest(remote.text) : '';
        if (e.deleted) return;
        if (remote.ok && remote.rev && remoteDigest === pending.digest) {
          e.remoteRev = remote.rev;
          e.uploadedRev = Math.max(e.uploadedRev || 0, pending.localRev);
          delete e.pendingWrite;
          e.uploadTries = 0; e.uploadNextAt = 0;
          _save(); _emit(e.id);
          return;
        }
        if (!remote.ok && !remote.notFound) return _backoff(e);
        if (remote.ok && !remote.rev) return _backoff(e);
        if ((remote.ok && (!pending.baseRev || remote.rev !== pending.baseRev)) ||
            (!remote.ok && remote.notFound && pending.baseRev)) {
          e.writeConflict = true; _save(); _emit(e.id); return;
        }
        // The old request did not change Dropbox. Replace it with the latest
        // local snapshot without retaining an extra copy of the dream text.
        delete e.pendingWrite;
      }
      text = toMarkdown(e);
      const localRev = e.rev, baseRev = e.remoteRev || '';
      const digest = await _writeDigest(text);
      if (e.deleted) return;
      pending = { path, digest, localRev, baseRev };
      e.pendingWrite = pending;
      _save(); // persist before the network call, including an uncertain response
      const res = pending.baseRev
        ? await files.update(path, text, pending.baseRev)
        : await files.create(path, text);
      const cur = _find(e.id);
      if (!cur || cur.deleted) return;
      if (!res.ok || !res.rev) return _backoff(cur);
      cur.remoteRev = res.rev;
      cur.uploadedRev = Math.max(cur.uploadedRev || 0, pending.localRev);
      delete cur.pendingWrite;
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
      delete e.pendingWrite;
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
          if (!e.writeConflict && e.rev > (e.uploadedRev || 0) && now >= (e.uploadNextAt || 0) && _canReachDropbox()) {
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
      _remoteRead = { id, content, markdown: content ? result.text : '', rev: content ? result.rev : null, error: content ? ''
        : !navigator.onLine ? 'you’re offline — try again when connected'
        : !localStorage.getItem('dropbox_token') || localStorage.getItem('dropbox_token_expired') ? 'reconnect Dropbox to read this dream'
        : result.notFound ? 'this dream file is missing from Dropbox'
        : result.ok ? 'this dream file could not be read here'
        : 'can’t read it right now — try again' };
      _rerenderMemory();
    }

    async function _saveCorrection(id) {
      const edit = _editing;
      if (!edit || edit.id !== id || edit.busy) return;
      const text = edit.draft.trim();
      if (!text) { edit.error = 'write your dream before saving'; _rerenderMemory(); document.getElementById('dreamEditText')?.focus(); return; }
      if (text === edit.original) { _editing = null; _rerenderMemory(); _focusDreamAction('dream.edit', id); return; }
      const e = get(id);
      if (edit.local) {
        if (!e || e.pruned || e.writeConflict || e.retelling !== edit.original) {
          edit.error = 'this dream changed — copy your wording and reopen it'; _rerenderMemory(); document.getElementById('dreamEditText')?.focus(); return;
        }
        _editing = null;
        capture({id, retelling:text});
        _rerenderMemory();
        _focusDreamAction('dream.edit', id);
        return;
      }
      const files = _files(), record = e || _indexRows().find(r => r.id === id && !r.deleted);
      const next = withRetelling(edit.markdown, id, text, edit.original);
      if (!record || !files || !edit.rev || !next) {
        edit.error = 'this wording cannot be saved here — copy it and try again'; _rerenderMemory(); document.getElementById('dreamEditText')?.focus(); return;
      }
      const path = record.remotePath || `${files.dreamsDir}/${fileName(record)}`;
      edit.busy = true; edit.error = ''; _rerenderMemory();
      const result = await files.update(path, next, edit.rev);
      // The update may have landed even if its response was lost. Read back the
      // exact text before declaring success; never overwrite on a conflict.
      let verified = result.ok, rev = result.rev;
      let latest = null;
      if (!verified || !rev) {
        const remote = await files.download(path);
        verified = !!(remote.ok && remote.rev && remote.text === next);
        if (verified) rev = remote.rev;
        else if (remote.ok && remote.rev && fromMarkdown(remote.text, id)) latest = {markdown:remote.text, rev:remote.rev, content:fromMarkdown(remote.text, id)};
      }
      if (verified) {
        const current = get(id);
        if (current?.pruned) { current.images = []; current.people = []; current.role = ''; current.remoteRev = rev; _save(); }
        if (_rows().some(x => (x.e || x.r).id === id)) _indexClear(record);
        if (_remoteRead?.id === id) _remoteRead = {id, content:fromMarkdown(next, id), markdown:next, rev, error:''};
        _asked.delete(id);
        if (_editing === edit) _editing = null;
      } else if (_editing === edit) {
        edit.busy = false;
        edit.latest = latest;
        edit.error = result.conflict ? 'Dropbox changed while you were editing. Review both versions before choosing.'
          : 'couldn’t confirm the save. Your wording is still here; copy it before closing.';
      }
      _rerenderMemory();
      if (_openId === id) {
        if (_editing === edit && edit.latest) _focusDreamAction('dream.edit-replace', id);
        else if (_editing === edit) document.getElementById('dreamEditText')?.focus();
        else _focusDreamAction('dream.edit', id);
      }
    }

    async function _reviewConflict(id) {
      if (!await _loadDreamDetails()) return;
      const e = get(id), files = _files();
      if (!e?.writeConflict || !e.remotePath || !files || _openId !== id) return;
      const review = {id, busy:true, error:'', content:null, rev:'', choice:''};
      _conflictReview = review; _rerenderMemory();
      const result = await files.download(e.remotePath);
      if (_conflictReview !== review || _openId !== id || !get(id)?.writeConflict) return;
      review.busy = false;
      review.content = result.ok ? fromMarkdown(result.text, id) : null;
      review.rev = result.rev || '';
      review.localRev = get(id)?.rev;
      review.markdown = review.content ? result.text : '';
      if (!review.content || !review.rev) review.error = 'can’t read the Dropbox version right now';
      _rerenderMemory();
      _focusDreamAction(review.content && review.rev ? 'dream.conflict-remote' : 'dream.conflict-review', id);
    }

    let _dreamDetails = null, _dreamDetailsLoading = null;
    async function _loadDreamDetails() {
      try {
        _dreamDetailsLoading ||= import('/assets/dream-detail-view.js').then(() => Today.use('dream-detail-view'));
        _dreamDetails = await _dreamDetailsLoading;
        return true;
      } catch (_) {
        _dreamDetailsLoading = null;
        if (typeof showStatus === 'function') showStatus('Dream details could not open. Try again.', 'error');
        return false;
      }
    }

    async function _openHistory(id) {
      if (!await _loadDreamDetails()) return;
      const e = get(id), record = e || _indexRows().find(r => r.id === id && !r.deleted), files = _files();
      if (_openId !== id || !record || !files || typeof files.revisions !== 'function' || (e && !e.pruned) || !_remoteRead?.content || _remoteRead.id !== id) return;
      const grant = localStorage.getItem('dropbox_refresh_token') || localStorage.getItem('dropbox_token') || '';
      const history = {id, grant, busy:true, error:'', entries:[], selected:null};
      _history = history; _rerenderMemory();
      const path = record.remotePath || `${files.dreamsDir}/${fileName(record)}`;
      const result = await files.revisions(path);
      if (_history !== history || _openId !== id || !_rows().some(x => (x.e || x.r).id === id)) return;
      if (grant !== (localStorage.getItem('dropbox_refresh_token') || localStorage.getItem('dropbox_token') || '')) { _historyGrantChanged(history); return; }
      let data = null;
      try { data = result.ok ? JSON.parse(result.text) : null; } catch (_) {}
      history.busy = false;
      if (!data || data.is_deleted !== false || !Array.isArray(data.entries)) history.error = 'can’t open version history right now';
      else history.entries = data.entries.slice(0, 10).filter(item => typeof item.rev === 'string' && /^[0-9a-f]{9,}$/i.test(item.rev))
        .map(item => ({rev:item.rev, at:typeof item.server_modified === 'string' ? item.server_modified : ''}));
      _rerenderMemory();
    }

    function _historyGrantChanged(history) {
      if (_history !== history) return;
      _history = null; _readEpoch++;
      _remoteRead = {id:history.id, content:null, error:'Dropbox connection changed — reopen this dream'};
      _rerenderMemory();
    }

    async function _openHistoryVersion(id, revision) {
      const history = _history, e = get(id), record = e || _indexRows().find(r => r.id === id && !r.deleted), files = _files();
      if (!history || history.id !== id || history.busy || !history.entries.some(x => x.rev === revision) || !record || !files) return;
      const grant = () => localStorage.getItem('dropbox_refresh_token') || localStorage.getItem('dropbox_token') || '';
      if (history.grant !== grant()) { _historyGrantChanged(history); return; }
      history.busy = true; history.error = ''; history.selected = null; _rerenderMemory();
      const path = record.remotePath || `${files.dreamsDir}/${fileName(record)}`;
      // Do not reopen history when the current dream has been deleted remotely.
      const current = await files.download(path);
      if (history.grant !== grant()) { _historyGrantChanged(history); return; }
      if (!current.ok || !fromMarkdown(current.text, id)) {
        if (_history === history) { history.busy = false; history.error = 'the current dream is unavailable; reopen it before viewing history'; _rerenderMemory(); }
        return;
      }
      const result = await files.download('rev:' + revision);
      if (_history !== history || _openId !== id || !_rows().some(x => (x.e || x.r).id === id)) return;
      if (history.grant !== grant()) { _historyGrantChanged(history); return; }
      const stillCurrent = await files.download(path);
      if (_history !== history || _openId !== id || !_rows().some(x => (x.e || x.r).id === id)) return;
      if (history.grant !== grant()) { _historyGrantChanged(history); return; }
      if (!stillCurrent.ok || !fromMarkdown(stillCurrent.text, id)) {
        history.busy = false; history.error = 'the current dream is unavailable; reopen it before viewing history'; _rerenderMemory(); return;
      }
      history.busy = false;
      const content = result.ok ? fromMarkdown(result.text, id) : null;
      if (!content) history.error = 'that version is unavailable';
      else history.selected = {rev:revision, content};
      _rerenderMemory();
    }

    async function _resolveConflict(id) {
      const review = _conflictReview, e = get(id), files = _files();
      if (!review || review.id !== id || review.busy || !review.choice || !e?.writeConflict || !files) return;
      if (e.rev !== review.localRev) {
        review.choice = ''; review.error = 'the device version changed. Compare again before choosing.'; _rerenderMemory(); return;
      }
      review.busy = true; review.error = ''; _rerenderMemory();
      if (review.choice === 'remote') {
        const latest = await files.download(e.remotePath);
        if (_conflictReview !== review || !get(id)?.writeConflict) return;
        if (e.rev !== review.localRev) {
          review.busy = false; review.choice = ''; review.error = 'the device version changed. Compare again before choosing.'; _rerenderMemory(); return;
        }
        const content = latest.ok ? fromMarkdown(latest.text, id) : null;
        if (!content || !latest.rev || latest.rev !== review.rev) {
          review.busy = false; review.choice = ''; review.error = 'Dropbox changed again. Compare the latest version before choosing.';
          if (content && latest.rev) { review.content = content; review.rev = latest.rev; review.markdown = latest.text; }
          _rerenderMemory(); return;
        }
        e.retellingVersion = (e.retellingVersion || 0) + 1;
        e.retelling = ''; e.reading = ''; e.thought = ''; e.images = []; e.people = []; e.role = '';
        e.readingState = 'failed'; e.extraction = 'done'; e.pruned = true; e.prunedAt = new Date().toISOString();
        e.rev = (e.rev || 0) + 1; e.uploadedRev = e.rev; e.remoteRev = latest.rev;
        delete e.pendingWrite; delete e.writeConflict; _save(); _indexClear(e);
        _remoteRead = {id, content, markdown:latest.text, rev:latest.rev, error:''};
        _conflictReview = null; _emit(id); _rerenderMemory(); _focusDreamAction('dream.edit', id); return;
      }
      const text = toMarkdown(e), localRev = e.rev;
      const saved = await files.update(e.remotePath, text, review.rev);
      let verified = saved.ok, rev = saved.rev;
      if (!verified || !rev) {
        const latest = await files.download(e.remotePath);
        verified = !!(latest.ok && latest.rev && latest.text === text);
        if (verified) rev = latest.rev;
      }
      if (_conflictReview !== review || !get(id)?.writeConflict) return;
      if (verified) {
        e.remoteRev = rev; e.uploadedRev = Math.max(e.uploadedRev || 0, localRev);
        delete e.pendingWrite; delete e.writeConflict; e.uploadTries = 0; e.uploadNextAt = 0;
        _save(); _conflictReview = null; _emit(id); if (e.rev > e.uploadedRev) _kick(0);
      } else {
        review.busy = false; review.choice = '';
        review.error = 'the save could not be confirmed. Your device version is still here; compare Dropbox again.';
      }
      _rerenderMemory();
      if (!_conflictReview) _focusDreamAction('dream.edit', id);
      else if (!_conflictReview.busy) _focusDreamAction('dream.conflict-review', id);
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
        const latest = file.ok ? fromMarkdown(file.text, id) : null;
        const next = file.ok ? withReading(file.text, id, reading, kept.retelling) : null;
        const there = _rows().some(x => (x.e || x.r).id === id); // not deleted while asking
        if (there && latest && (latest.retelling !== kept.retelling || latest.reading)) {
          problem = 'this dream changed — close and reopen it to see the latest';
        } else if (there && next && file.rev) {
          const saved = await files.update(path, next, file.rev);
          if (saved.ok) {
            problem = '';
            if (_remoteRead && _remoteRead.id === id) _remoteRead = {id, content:fromMarkdown(next, id), markdown:next, rev:saved.rev, error:''};
          } else if (saved.conflict) problem = 'this dream changed while saving — close and reopen it to see the latest';
        }
      } catch (_) {}
      if (problem) _asked.set(id, problem); else _asked.delete(id);
      _rerenderMemory();
    }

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
      if (!_dreamDetails) return html + '<p role="status">opening dream…</p>';
      return html + _dreamDetails.renderOpenDream({e, r, id, where, esc, groundPeople, _conflictReview, _remoteRead, _editing, _history, _confirmDeleteId, problem:_asked.get(id)});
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
      const version = active?.dataset.dreamRev;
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
          button.dataset.dreamId === identity && (!version || button.dataset.dreamRev === version));
        (replacement || block.querySelector('[data-today-click="dream.memory-manage"]'))?.focus();
      }
    }
    function _rerenderMemory() {
      const el = document.getElementById('dreamMemoryBlock');
      if (el) renderMemory(el.parentElement);
    }
    function _focusDreamAction(action, id) {
      const block = document.getElementById('dreamMemoryBlock');
      [...(block?.querySelectorAll('button') || [])].find(button => button.dataset.todayClick === action && button.dataset.dreamId === id)?.focus();
    }

    if (window.Today) {
      Today.define('dreambank', {
        capture, settle, keep, discard, readAgain, get, onChange, flush,
        statusText, renderMemory,
        exploreContent: id => {
          if (_openId !== id) return null;
          const e = get(id);
          const content = e?.retelling ? e : _remoteRead?.id === id ? _remoteRead.content : null;
          return content?.retelling ? {retelling:content.retelling,reading:content.reading || ''} : null;
        },
        _list: () => _queue.slice(),
      });
      Today.ui.register('click', 'dream.copy', async (_event, button) => {
        const content = Today.use('dreambank').exploreContent(button.dataset.dreamId);
        const text = button.dataset.copyPart === 'reading' ? content?.reading : content?.retelling;
        if (!text) return;
        try { await navigator.clipboard.writeText(text); if (window._a11yAnnounce) window._a11yAnnounce('Copied.'); }
        catch (_) { if (typeof showStatus === 'function') showStatus('Could not copy. Select the text to copy it.', 'error'); }
      });
      Today.ui.register('click', 'dream.edit', async (_event, button) => {
        const id = button.dataset.dreamId;
        if (!await _loadDreamDetails()) return;
        const e = get(id);
        if (_openId !== id || _editing || e?.writeConflict) return;
        const local = !!(e && !e.pruned && e.retelling);
        const source = local ? e : _remoteRead?.id === id ? _remoteRead.content : null;
        if (!source?.retelling || (!local && !_remoteRead?.rev)) return;
        _history = null;
        _editing = {id, local, original:source.retelling, draft:source.retelling,
          markdown:local ? '' : _remoteRead.markdown, rev:local ? '' : _remoteRead.rev, busy:false, error:''};
        _rerenderMemory();
        document.getElementById('dreamEditText')?.focus();
      });
      Today.ui.register('input', 'dream.edit-input', (_event, input) => { if (_editing && !_editing.busy) _editing.draft = input.value; });
      Today.ui.register('click', 'dream.edit-save', (_event, button) => _saveCorrection(button.dataset.dreamId));
      Today.ui.register('click', 'dream.edit-replace', (_event, button) => {
        const edit = _editing;
        if (!edit || edit.busy || !edit.latest || edit.id !== button.dataset.dreamId) return;
        edit.original = edit.latest.content.retelling; edit.markdown = edit.latest.markdown; edit.rev = edit.latest.rev; edit.latest = null;
        _saveCorrection(edit.id);
      });
      function _cancelEdit() {
        const edit = _editing;
        if (!edit || edit.busy) return;
        if (edit.latest) {
          _remoteRead = {id:edit.id, content:edit.latest.content, markdown:edit.latest.markdown, rev:edit.latest.rev, error:''};
          const record = get(edit.id) || _indexRows().find(r => r.id === edit.id && !r.deleted);
          if (record?.pruned) { record.images = []; record.people = []; record.role = ''; _save(); }
          if (record) _indexClear(record);
        }
        _editing = null; _rerenderMemory(); _focusDreamAction('dream.edit', edit.id);
      }
      Today.ui.register('click', 'dream.edit-use-remote', _cancelEdit);
      Today.ui.register('click', 'dream.edit-cancel', _cancelEdit);
      Today.ui.register('click', 'dream.conflict-review', (_event, button) => _reviewConflict(button.dataset.dreamId));
      Today.ui.register('click', 'dream.conflict-local', (_event, button) => { if (_conflictReview?.id === button.dataset.dreamId && !_conflictReview.busy) { _conflictReview.choice = 'local'; _rerenderMemory(); _focusDreamAction('dream.conflict-confirm', button.dataset.dreamId); } });
      Today.ui.register('click', 'dream.conflict-remote', (_event, button) => { if (_conflictReview?.id === button.dataset.dreamId && !_conflictReview.busy) { _conflictReview.choice = 'remote'; _rerenderMemory(); _focusDreamAction('dream.conflict-confirm', button.dataset.dreamId); } });
      Today.ui.register('click', 'dream.conflict-cancel', () => { if (_conflictReview && !_conflictReview.busy) { const id = _conflictReview.id; _conflictReview.choice = ''; _rerenderMemory(); _focusDreamAction('dream.conflict-remote', id); } });
      Today.ui.register('click', 'dream.conflict-confirm', (_event, button) => _resolveConflict(button.dataset.dreamId));
      Today.ui.register('click', 'dream.history-open', (_event, button) => _openHistory(button.dataset.dreamId));
      Today.ui.register('click', 'dream.history-version', (_event, button) => _openHistoryVersion(button.dataset.dreamId, button.dataset.dreamRev));
      Today.ui.register('click', 'dream.history-close', () => { const id = _history?.id; _history = null; _rerenderMemory(); if (id) _focusDreamAction('dream.history-open', id); });
      Today.ui.register('click', 'dream.history-copy', async (_event, button) => {
        const content = _history?.selected?.content;
        const text = button.dataset.copyPart === 'reading' ? content?.reading : content?.retelling;
        if (!text) return;
        try { await navigator.clipboard.writeText(text); if (window._a11yAnnounce) window._a11yAnnounce('Copied.'); }
        catch (_) { if (typeof showStatus === 'function') showStatus('Could not copy. Select the text to copy it.', 'error'); }
      });
      Today.ui.register('click', 'dream.memory-manage', () => {
        if (_editing) return;
        _readEpoch++; _remoteRead = null; _conflictReview = null; _history = null;
        _listOpen = !_listOpen;
        _openId = null; _confirmDeleteId = null;
        _rerenderMemory();
      });
      Today.ui.register('click', 'dream.memory-open', async (_e, el) => {
        if (_editing) return;
        const id = el.dataset.dreamId;
        _readEpoch++; _remoteRead = null; _conflictReview = null; _history = null;
        _openId = _openId === id ? null : id;
        if (_openId && _asked.get(id) !== '') _asked.delete(id);
        _confirmDeleteId = null;
        _rerenderMemory();
        if (_openId !== id) return;
        const epoch = _readEpoch;
        if (!_dreamDetails && !await _loadDreamDetails()) {
          if (_openId === id && epoch === _readEpoch) { _openId = null; _rerenderMemory(); }
          return;
        }
        if (_openId !== id || epoch !== _readEpoch) return;
        _rerenderMemory();
        if (!_find(id)?.retelling) _readFromDropbox(id, epoch);
      });
      Today.ui.register('click', 'dream.memory-retry', (_e, el) => {
        const id = el.dataset.dreamId;
        if (_openId !== id) return;
        _readEpoch++; _remoteRead = null;
        _rerenderMemory();
        _readFromDropbox(id, _readEpoch);
      });
      onChange(id => { if (_openId === id && !(_editing?.id === id && document.activeElement?.id === 'dreamEditText')) _rerenderMemory(); }); // do not interrupt typing
      Today.ui.register('click', 'dream.memory-ask', (_e, el) => _readKept(el.dataset.dreamId));
      Today.ui.register('click', 'dream.memory-delete', (_e, el) => { _confirmDeleteId = el.dataset.dreamId; _rerenderMemory(); });
      Today.ui.register('click', 'dream.memory-delete-cancel', () => { _confirmDeleteId = null; _rerenderMemory(); });
      Today.ui.register('click', 'dream.memory-delete-confirm', (_e, el) => {
        _history = null;
        discardIndexed(el.dataset.dreamId);
        _confirmDeleteId = null; _openId = null;
        _rerenderMemory();
      });
      const _sidebarRoot = typeof document === 'undefined' ? null : document.getElementById('sidebarRoot');
      if (_sidebarRoot) document.addEventListener('today:sidebar-unmount',()=>{if (_editing) return; _readEpoch++;_remoteRead=null;_conflictReview=null;_history=null;_openId=null;_confirmDeleteId=null;_listOpen=false;_rerenderMemory();});
      if (_sidebarRoot && typeof MutationObserver !== 'undefined') {
        new MutationObserver(() => {
          if (Today.use('sidebar').isOpen('memory') || _editing) return;
          _readEpoch++; _remoteRead = null; _conflictReview = null; _history = null; _openId = null; _confirmDeleteId = null; _listOpen = false;
          _rerenderMemory();
        }).observe(_sidebarRoot, { attributes: true, attributeFilter: ['hidden', 'aria-busy'] });
      }
    }

    _kick(0);
  }

  const core = { dayLabel, groundImages, groundPeople, groundRole, recurringImages, fileName, toMarkdown, fromMarkdown, withReading, withRetelling, DREAM_SYSTEM, EXTRACT_SYSTEM, start };
  if (window.Today) window.Today.define('dream-core', core);
})();
