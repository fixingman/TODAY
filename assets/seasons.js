// TODAY — season pictures, note and week line (Backlog 2b)
//
// Loaded after the app by splash.js together with season-data.js and seasons.css, so none
// of it counts toward startup. Without these files the app keeps its plain splash.
//   paint()  splash: the season's deep colour, then its picture if it arrives in time
//   about()  About: the week line, and the Season line opening its note
//   keep()   stores only this season's picture and the next one for offline use
(function() {
  'use strict';
  const CACHE = 'today-seasons'; // sw.js serves /assets/seasons/ from it and keeps it across versions
  const PICTURE_WAIT = 4000;     // ms; later than this the colour stays alone
  const STEPS = 24;
  const ease = t => t * t * (3 - 2 * t);
  // Many small steps: a two-stop fade to transparent shows a visible edge on dark colours.
  const blend = (deep, angle, from, to, alpha) => `linear-gradient(${angle}, ${Array.from({ length: STEPS + 1 }, (_, i) =>
    `rgb(${deep} / ${alpha(ease(i / STEPS)).toFixed(3)}) ${(from + (to - from) * i / STEPS).toFixed(1)}%`).join()})`;

  // Position in SEASONS for a local day; the Southern Hemisphere is half a year on.
  function indexFor(iso) {
    const day = iso.slice(5);
    let at = 0;
    SEASONS.forEach((season, i) => {
      if (season.day <= day && (SEASONS[at].day > day || season.day > SEASONS[at].day)) at = i;
    });
    return (at + (_isSouthernTimezone() ? 36 : 0)) % SEASONS.length;
  }
  const shape = () => innerWidth < innerHeight ? 'tall' : 'wide';
  const pictureUrl = i => `/assets/seasons/${String(i % SEASONS.length + 1).padStart(2, '0')}-${shape()}.webp`;
  const nameOf = i => Today.use('noticed-model').microSeasons[i].ko;

  function loadPicture(url) {
    const image = new Image();
    image.src = url;
    return Promise.race([
      image.decode().then(() => true, () => false),
      new Promise(resolve => setTimeout(resolve, PICTURE_WAIT, false)),
    ]);
  }

  // `started`: the logo is already showing, so nothing may move any more. Before that a tall
  // screen lowers the words to leave the picture its room. The picture fades in on arrival.
  async function paint(iso, started) {
    const splash = document.getElementById('splash');
    const inner = document.getElementById('splash-inner');
    if (!splash || !inner) return;
    const i = indexFor(iso), season = SEASONS[i], url = pictureUrl(i), tall = shape() === 'tall';
    const deep = `rgb(${season.deep})`;
    splash.style.backgroundColor = deep;
    // The grey date and author are too faint on a coloured ground.
    for (const el of [document.getElementById('splash-date'), inner.querySelector('.poem-author')]) el.style.color = 'var(--text)';
    const art = document.createElement('div');
    art.className = 'season-art';
    art.style.backgroundColor = deep; // the cover it fades out of (seasons.css)
    art.style.backgroundImage = `url("${url}")`;
    if (tall) {
      // The logo sits at most two thirds down; the picture runs on 52px behind it.
      const height = splash.clientHeight, padding = parseFloat(getComputedStyle(inner).paddingTop);
      const top = started ? inner.getBoundingClientRect().top
        : Math.round(Math.min(height * 0.665 - padding, height - inner.offsetHeight));
      if (top < height * 0.25) return; // too little left for a picture
      if (!started) inner.style.marginTop = top + 'px';
      art.style.height = top + padding + 52 + 'px';
    }
    const [angle, alpha, from, to] = season.fade || (season.soft ? [68, 0.86, 22, 66] : [68, 0.97, 30, 76]);
    const shade = document.createElement('div');
    shade.className = 'season-shade';
    shade.style.background = tall
      ? blend(season.deep, 'to top', 4, 46, t => 1 - t)
      : blend(season.deep, angle + 'deg', from, to, t => alpha * (1 - t));
    art.append(shade);
    // Not while the splash is already leaving (it fades by inline opacity).
    if (await loadPicture(url) && splash.isConnected && !splash.style.opacity) splash.prepend(art);
  }

  let _open = '';

  function toggleNote(event, button) {
    _open = button.getAttribute('aria-expanded') === 'true' ? '' : _localISO();
    renderNote(button.closest('#seasonBlock'));
  }

  function renderNote(block) {
    const open = _open === _localISO();
    block.querySelector('.season-toggle').setAttribute('aria-expanded', String(open));
    block.classList.toggle('season-open', open);
    block.querySelector('.season-more')?.remove();
    const i = indexFor(_localISO()), season = SEASONS[i];
    block.style.backgroundColor = open ? `rgb(${season.deep})` : '';
    if (!open) return;
    const more = document.createElement('div');
    more.className = 'season-more';
    more.id = 'seasonMore';
    more.innerHTML = '<div class="season-print" aria-hidden="true"></div><p>' + esc(season.note) + '</p>' +
      '<a class="season-read" href="https://72seasons.maikojapan.com/en/' + season.page + '/" target="_blank" rel="noopener noreferrer"' +
      ' aria-label="Read more about this season on 72 Seasons with Ukiyo-e, opens a new tab">Read more</a>' +
      (season.credit ? '<div class="season-credit">Picture: ' + esc(season.credit[0]) + '. <a href="' + esc(season.credit[2]) +
        '" target="_blank" rel="noopener noreferrer">' + esc(season.credit[1]) + '</a></div>' : '');
    const url = pictureUrl(i), print = more.firstChild;
    print.style.backgroundImage = blend(season.deep, 'to top', 0, 58, t => 1 - t) + `, url("${url}")`;
    block.append(more);
    loadPicture(url).then(ok => { if (!ok) print.remove(); }); // offline or slow: colour and words
  }

  // `show` is About's own entrance, so the block keeps its place in the stagger.
  function about(show) {
    const today = _localISO();
    const grid = document.getElementById('weekGrid');
    if (grid) {
      let line = grid.parentNode.querySelector('.week-season');
      if (!line) {
        line = Object.assign(document.createElement('div'), { className: 'week-season' });
        grid.before(line);
      }
      line.textContent = nameOf(indexFor(today));
    }
    // Solar term and micro-season: its own block, not Noticed (Components.md).
    const block = document.getElementById('seasonBlock');
    if (!block) return;
    const moment = _seasonMomentForDate(today);
    if (!moment) { block.style.display = 'none'; return; }
    // Same day: leave it alone, so an open note and keyboard focus survive a refresh.
    if (block.dataset.day !== today || !block.firstChild) {
      block.dataset.day = today;
      block.innerHTML = '<button type="button" class="season-toggle" aria-controls="seasonMore" data-today-click="season.note">' +
        '<div class="week-label">' + esc(moment.term) + '</div>' +
        (moment.line ? '<div class="season-ko">' + esc(moment.ko) + '</div>' : '') +
        '<div class="week-summary">' + esc(moment.line || moment.ko) + '</div></button>';
      renderNote(block);
    }
    show(block);
  }

  async function keep() {
    if (!window.caches || !navigator.serviceWorker?.controller) return;
    const i = indexFor(_localISO()), wanted = [pictureUrl(i), pictureUrl(i + 1)];
    const cache = await caches.open(CACHE);
    for (const url of wanted) if (!await cache.match(url)) await cache.add(url);
    // Only once both are safely stored may the older ones go.
    for (const request of await cache.keys())
      if (!wanted.includes(new URL(request.url).pathname)) await cache.delete(request);
  }

  Today.define('seasons', { indexFor, paint, about });
  Today.ui.register('click', 'season.note', toggleNote);
  // The season poem arrives with this file: refresh the places already showing the daily one.
  Today.ready('boot', () => {
    if (!_seasonPoem(new Date())) return;
    Today.use('about').renderDailyPoem();
    updateManualEmptyState();
  });
  Today.ready('load', () => setTimeout(() => keep().catch(() => {}), 5000)); // offline: next open tries again
})();
