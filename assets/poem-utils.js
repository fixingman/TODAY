// poem-utils.js — shared poem selection and rendering
// Loaded by index.html and poem.html. POEMS must be defined before _poemForDate is called.

const _SOUTHERN_TZ = [
  'Australia/', 'Pacific/Auckland', 'Pacific/Fiji',
  'Pacific/Port_Moresby', 'America/Sao_Paulo', 'America/Argentina',
  'America/Santiago', 'America/Montevideo', 'America/Asuncion', 'America/Lima',
  'America/La_Paz', 'Africa/Johannesburg', 'Africa/Windhoek', 'Africa/Maputo',
  'Africa/Lusaka', 'Africa/Harare', 'Indian/Antananarivo',
];

function _isSouthernTimezone() {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  return _SOUTHERN_TZ.some(prefix => tz.startsWith(prefix));
}

// A micro-season's own poem, on its first day only (season-data.js, loaded separately).
function _seasonPoem(date) {
  if (typeof SEASONS === 'undefined') return null;
  const day = [date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  const i = SEASONS.findIndex(s => s.day === day);
  return i < 0 ? null : SEASONS[(i + (_isSouthernTimezone() ? 36 : 0)) % SEASONS.length].poem || null;
}

// Returns the poem for a given YYYY-MM-DD string, or today if omitted.
// Applies southern-hemisphere season flip via viewer timezone.
function _poemForDate(dateStr) {
  if (typeof POEMS === 'undefined' || !POEMS.length) return null;
  const date = dateStr ? new Date(dateStr + 'T12:00:00') : new Date();
  const own = _seasonPoem(date);
  if (own) return own;
  let m = date.getMonth();
  if (_isSouthernTimezone()) m = (m + 6) % 12;
  const season = m >= 2 && m <= 4 ? 'spring'
               : m >= 5 && m <= 7 ? 'summer'
               : m >= 8 && m <= 10 ? 'autumn' : 'winter';
  const pool = POEMS.filter(p => !p.season || p.season === season);
  if (!pool.length) return null;
  // Use UTC-noon day count from local date components so edge function (UTC) and
  // client (any TZ) agree: new Date(toDateString()) parses as local midnight,
  // which is UTC-offset from edge UTC midnight → different day index.
  const days = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return pool[days % pool.length];
}

// HTML-safe escape for poem output.
function _escPoem(s) {
  return String(s || '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Converts raw poem text to HTML: \n → <br>, with a widow guard
// (non-breaking space before the last word of each line) to prevent orphans.
function _poemHTML(text) {
  return text.split('\n').map(line => {
    const e = _escPoem(line);
    const i = e.lastIndexOf(' ');
    return i > 0 ? e.slice(0, i) + ' ' + e.slice(i + 1) : e;
  }).join('<br>');
}
