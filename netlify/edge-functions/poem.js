// Edge function: pre-render OG meta for /poem.html?date=YYYY-MM-DD
// Runs at the CDN edge before the static file is served.
// Crawlers (Slack, iMessage, Twitter) don't execute JS — this gives them
// the actual poem text in og:description and the author in og:title.
export default async function handler(request, context) {
  const url       = new URL(request.url);
  const dateParam = url.searchParams.get('date'); // 'YYYY-MM-DD' or null

  // Load poems from the static asset (same-origin CDN hit — fast)
  let POEMS = [], SEASONS = [];
  try {
    [POEMS, SEASONS] = await Promise.all([loadList(url, 'poems', 'POEMS'),
      loadList(url, 'season-data', 'SEASONS').catch(() => [])]); // without it: the daily poem
  } catch (_) {
    return context.next(); // poems unavailable — serve static page as-is
  }

  const poem = seasonPoem(SEASONS, dateParam) || poemForDate(POEMS, dateParam);
  if (!poem) return context.next();

  // Fetch the base poem.html (our own static file)
  const response = await context.next();
  if (!response.ok) return response;

  const html = await response.text();

  const title = poem.author + ' · TODAY';
  const desc  = truncate(poem.text.replace(/\n/g, ' ') + ' — ' + poem.author, 200);

  // The day's splash without its poem (scripts/share-cards.mjs); without the season file, the generic picture.
  const picture = seasonPicture(SEASONS, dateParam);
  const image = picture && ea(url.origin + '/assets/share/' + picture + '.jpg');

  // Replace the placeholder OG tags written in poem.html <head>
  let injected = html
    .replace(/(<meta property="og:title" content=")[^"]*(")/,        `$1${ea(title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/,  `$1${ea(desc)}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/,       `$1${ea(title)}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/,  `$1${ea(desc)}$2`);

  if (image) injected = injected
    .replace(/(<meta property="og:image" content=")[^"]*(")/,  `$1${image}$2`)
    .replace(/(<meta name="twitter:image" content=")[^"]*(")/, `$1${image}$2`);

  const headers = new Headers(response.headers);
  // Body changed, so origin byte-length/encoding headers are no longer valid.
  headers.delete('content-length');
  headers.delete('content-encoding');
  headers.set('content-type', 'text/html; charset=utf-8');
  return new Response(injected, { status: response.status, headers });
}

async function loadList(url, file, name) {
  const resp = await fetch(new URL('/assets/' + file + '.js', url));
  if (!resp.ok) throw new Error('Poem corpus unavailable');
  // Strip the header comments plus `const NAME =`, then evaluate only the array literal.
  // The old start-anchored replacement missed those comments, turning `return // TODAY...`
  // into an automatic-semicolon return of undefined.
  const arrayText = (await resp.text()).replace(new RegExp('^[\\s\\S]*?\\bconst\\s+' + name + '\\s*=\\s*'), '').replace(/;\s*$/, '');
  const parsed = new Function('return (' + arrayText + ')')();
  if (!Array.isArray(parsed)) throw new Error('Invalid poem corpus');
  return parsed;
}

// Mirror _seasonPoem(): a solar term's poem on its day, the season's own the day after;
// a season without a term has its poem on its first day.
function seasonPoem(SEASONS, dateParam) {
  const start = dateParam ? new Date(dateParam + 'T12:00:00Z') : new Date();
  if (isNaN(start)) return null;
  const on = back => {
    const date = new Date(start);
    date.setUTCDate(date.getUTCDate() - back);
    return SEASONS.find(season => season.day === date.toISOString().slice(5, 10));
  };
  const today = on(0), yesterday = on(1);
  return (today ? (today.term || today).poem : yesterday?.term && yesterday.poem) || null;
}

// Mirror seasonOn().picture in season-data.js, northern hemisphere (the server has no viewer timezone).
function seasonPicture(SEASONS, dateParam) {
  const date = dateParam ? new Date(dateParam + 'T12:00:00Z') : new Date();
  if (isNaN(date) || !SEASONS.length) return null;
  const day = date.toISOString().slice(5, 10);
  let at = 0;
  SEASONS.forEach((season, i) => { if (season.day <= day && (SEASONS[at].day > day || season.day > SEASONS[at].day)) at = i; });
  const term = SEASONS[at].term && SEASONS[at].day === day;
  const year = date.getUTCFullYear() - (SEASONS[at].day > day);
  const later = SEASONS[at].later && date - Date.parse(year + '-' + SEASONS[at].day + 'T12:00:00Z') >= 3 * 864e5;
  return (term ? 't' : '') + String(term ? at / 3 + 1 : at + 1).padStart(2, '0') + (later ? 'b' : '');
}

// Mirror _poemOfTheDay() — no southern-hemisphere flip (server has no viewer TZ)
function poemForDate(POEMS, dateParam) {
  if (!Array.isArray(POEMS) || !POEMS.length) return null;
  const date   = dateParam ? new Date(dateParam + 'T12:00:00') : new Date();
  const m      = date.getMonth();
  const season = m >= 2 && m <= 4 ? 'spring'
               : m >= 5 && m <= 7 ? 'summer'
               : m >= 8 && m <= 10 ? 'autumn' : 'winter';
  const pool   = POEMS.filter(p => !p.season || p.season === season);
  if (!pool.length) return null;
  const days = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return pool[days % pool.length];
}

function truncate(s, max) {
  return s.length > max ? s.slice(0, max - 1) + '…' : s;
}

function ea(s) {
  return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
