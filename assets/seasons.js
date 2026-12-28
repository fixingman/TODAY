// TODAY — season pictures, note and week line (Backlog 2b)
//
// Loaded after the app by splash.js together with season-data.js and seasons.css, so none
// of it counts toward startup. Without these files the app keeps its plain splash.
//   paint()  splash: the season's deep colour, then its picture if it arrives in time
//   about()  About: the week line, and the Season line opening its note
//   keep()   stores only the picture in view and the next one for offline use
(function() {
  'use strict';
  const CACHE = 'today-seasons'; // sw.js serves /assets/seasons/ from it and keeps it across versions
  const PICTURE_WAIT = 4000;     // ms; later than this the colour stays alone
  const STEPS = 24;
  const ease = t => t * t * (3 - 2 * t);
  // Many small steps: a two-stop fade to transparent shows a visible edge on dark colours.
  const blend = (deep, angle, from, to, alpha) => `linear-gradient(${angle}, ${Array.from({ length: STEPS + 1 }, (_, i) =>
    `rgb(${deep} / ${alpha(ease(i / STEPS)).toFixed(3)}) ${(from + (to - from) * i / STEPS).toFixed(1)}%`).join()})`;

  // A solar term has its day to itself; the micro-season follows (season-data.js).
  const on = iso => seasonOn(iso, _isSouthernTimezone());
  const shape = () => innerWidth < innerHeight ? 'tall' : 'wide';
  const pictureUrl = today => `/assets/seasons/${today.picture}-${shape()}.webp`;
  const termOf = today => Today.use('noticed-model').seasonMoments[Math.floor(today.index / 3)];
  const nameOf = today => today.term ? termOf(today).term : Today.use('noticed-model').microSeasons[today.index].ko;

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
    const today = on(iso), season = today.shown, url = pictureUrl(today), tall = shape() === 'tall';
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
    const today = on(_localISO()), season = today.shown;
    block.style.backgroundColor = open ? `rgb(${season.deep})` : '';
    if (!open) return;
    const more = document.createElement('div');
    more.className = 'season-more';
    more.id = 'seasonMore';
    more.innerHTML = '<div class="season-print" aria-hidden="true"></div><p>' + esc(season.note) + '</p>' +
      (today.term ? '' : '<a class="season-read" href="https://72seasons.maikojapan.com/en/' + season.page + '/" target="_blank" rel="noopener noreferrer"' +
      ' aria-label="Read more about this season on 72 Seasons with Ukiyo-e, opens a new tab">Read more</a>') +
      (season.credit ? '<div class="season-credit">Picture: ' + esc(season.credit[0]) + '. <a href="' + esc(season.credit[2]) +
        '" target="_blank" rel="noopener noreferrer">' + esc(season.credit[1]) + '</a></div>' : '');
    const url = pictureUrl(today), print = more.firstChild;
    print.style.backgroundImage = blend(season.deep, 'to top', 0, 58, t => 1 - t) + `, url("${url}")`;
    block.append(more);
    loadPicture(url).then(ok => { if (!ok) print.remove(); }); // offline or slow: colour and words
  }

  // `show` is About's own entrance, so the block keeps its place in the stagger.
  function about(show) {
    const iso = _localISO(), today = on(iso);
    const grid = document.getElementById('weekGrid');
    if (grid) {
      let line = grid.parentNode.querySelector('.week-season');
      if (!line) {
        line = Object.assign(document.createElement('div'), { className: 'week-season' });
        grid.before(line);
      }
      line.textContent = nameOf(today);
    }
    // A term on its day, a micro-season on its first: its own block, not Noticed (Components.md).
    const block = document.getElementById('seasonBlock');
    if (!block) return;
    if (!today.first) { block.style.display = 'none'; return; }
    // Same day: leave it alone, so an open note and keyboard focus survive a refresh.
    if (block.dataset.day !== iso || !block.firstChild) {
      block.dataset.day = iso;
      block.innerHTML = '<button type="button" class="season-toggle" aria-controls="seasonMore" data-today-click="season.note">' +
        '<div class="week-label">' + esc(termOf(today).term) + '</div>' +
        '<div class="week-summary">' + esc(today.term ? termOf(today).line : nameOf(today)) + '</div></button>';
      renderNote(block);
    }
    show(block);
  }

  async function keep() {
    if (!window.caches || !navigator.serviceWorker?.controller) return;
    const now = Date.parse(_localISO()), wanted = [];
    for (let day = 0; wanted.length < 2; day++) {
      const url = pictureUrl(on(new Date(now + day * 864e5).toISOString().slice(0, 10)));
      if (!wanted.includes(url)) wanted.push(url);
    }
    const cache = await caches.open(CACHE);
    for (const url of wanted) if (!await cache.match(url)) await cache.add(url);
    // Only once both are safely stored may the older ones go.
    for (const request of await cache.keys())
      if (!wanted.includes(new URL(request.url).pathname)) await cache.delete(request);
  }

  Today.define('seasons', { paint, about });
  Today.ui.register('click', 'season.note', toggleNote);
  // The season poem arrives with this file: refresh the places already showing the daily one.
  Today.ready('boot', () => {
    if (!_seasonPoem(new Date())) return;
    Today.use('about').renderDailyPoem();
    updateManualEmptyState();
  });
  Today.ready('load', () => setTimeout(() => keep().catch(() => {}), 5000)); // offline: next open tries again
})();
