// TODAY — pure threshold and calendar model for the About panel's Noticed and Season surfaces.
// Season: 24 solar terms and their 72 Japanese micro-seasons (七十二候, 1874 略本暦).
// English: plain renderings of the almanac meanings; reference: Nippon.com, 2015.
(function initNoticedModel(global) {
  'use strict';

  const seasonMoments = Object.freeze([
    { date: '01-06', ko: ['芹乃栄 · Parsley thrives', '水泉動 · Frozen springs start to stir', '雉始雊 · Pheasants start to call'], next: ['01-10', '01-15'], term: '小寒 · Minor Cold', line: 'The light is back — a minute more each day.' },
    { date: '01-20', ko: ['款冬華 · Butterbur buds', '水沢腹堅 · Ice thickens on the marshes', '鶏始乳 · Hens start to lay'], next: ['01-25', '01-30'], term: '大寒 · Major Cold', line: 'Coldest weeks. The world is very still.' },
    { date: '02-04', ko: ['東風解凍 · East wind starts to melt the ice', '黄鶯睍睆 · Warblers sing in the hills', '魚上氷 · Fish leap through cracked ice'], next: ['02-09', '02-14'], term: '立春 · Start of Spring', line: 'Halfway between solstice and equinox. Spring is on its way.' },
    { date: '02-19', ko: ['土脉潤起 · Rain dampens the soil', '霞始靆 · Mist starts to trail', '草木萌動 · Plants start to bud'], next: ['02-24', '03-01'], term: '雨水 · Rain Water', line: 'The thaw begins.' },
    { date: '03-06', ko: ['蟄虫啓戸 · Wintering insects come out', '桃始笑 · Peach blossoms open', '菜虫化蝶 · Caterpillars become butterflies'], next: ['03-11', '03-16'], term: '啓蟄 · Awakening of Insects', line: 'Something is waking underground.' },
    { date: '03-21', ko: ['雀始巣 · Sparrows start to nest', '桜始開 · Cherry blossoms open', '雷乃発声 · Distant thunder starts'], next: ['03-26', '03-31'], term: '春分 · Spring Equinox', line: 'Day and night in balance. The year tips into light.' },
    { date: '04-05', ko: ['玄鳥至 · Swallows arrive from the south', '鴻雁北 · Wild geese fly north', '虹始見 · Rainbows appear after rain'], next: ['04-10', '04-15'], term: '清明 · Clear and Bright', line: 'The air is clear. Light is landing differently now.' },
    { date: '04-20', ko: ['葭始生 · Reeds start to sprout', '霜止出苗 · Frost ends, rice seedlings grow', '牡丹華 · Peonies bloom'], next: ['04-25', '04-30'], term: '穀雨 · Grain Rain', line: 'April rain, the long kind.' },
    { date: '05-06', ko: ['蛙始鳴 · Frogs start to sing', '蚯蚓出 · Earthworms surface', '竹笋生 · Bamboo shoots come up'], next: ['05-10', '05-15'], term: '立夏 · Start of Summer', line: 'Summer starts by the old measure. Trees are finally green.' },
    { date: '05-21', ko: ['蚕起食桑 · Silkworms feast on mulberry', '紅花栄 · Safflowers bloom in full', '麦秋至 · Wheat ripens'], next: ['05-26', '05-31'], term: '小満 · Grain Buds', line: 'Long evenings now. Light stays past dinner.' },
    { date: '06-06', ko: ['螳螂生 · Mantises hatch', '腐草為蛍 · Fireflies rise from damp grass', '梅子黄 · Plums turn yellow'], next: ['06-11', '06-16'], term: '芒種 · Grain in Ear', line: 'The longest light before the solstice.' },
    { date: '06-21', ko: ['乃東枯 · Self-heal withers', '菖蒲華 · Irises bloom', '半夏生 · Crow-dipper sprouts'], next: ['06-27', '07-02'], term: '夏至 · Summer Solstice', line: "Midsummer — the year's longest day." },
    { date: '07-07', ko: ['温風至 · Warm winds blow', '蓮始開 · Lotuses start to open', '鷹乃学習 · Young hawks learn to fly'], next: ['07-12', '07-17'], term: '小暑 · Minor Heat', line: 'The warmest weeks. Summer at its fullest.' },
    { date: '07-23', ko: ['桐始結花 · Paulownia sets its buds', '土潤溽暑 · Damp earth, humid heat', '大雨時行 · Sudden downpours'], next: ['07-29', '08-03'], term: '大暑 · Major Heat', line: 'Peak summer. The days are already shortening.' },
    { date: '08-07', ko: ['涼風至 · Cool winds blow', '寒蝉鳴 · Evening cicadas sing', '蒙霧升降 · Thick fog settles'], next: ['08-13', '08-18'], term: '立秋 · Start of Autumn', line: 'The sun pulls back. Autumn is on its way.' },
    { date: '08-23', ko: ['綿柎開 · Cotton bolls open', '天地始粛 · The heat finally eases', '禾乃登 · Rice ripens'], next: ['08-28', '09-02'], term: '処暑 · End of Heat', line: 'Mornings have an edge to them now.' },
    { date: '09-08', ko: ['草露白 · Dew glistens white on grass', '鶺鴒鳴 · Wagtails start to sing', '玄鳥去 · Swallows leave for the south'], next: ['09-13', '09-18'], term: '白露 · White Dew', line: 'Dew on the grass. The year is cooling.' },
    { date: '09-23', ko: ['雷乃収声 · Thunder falls quiet', '蟄虫坏戸 · Insects seal their burrows', '水始涸 · Fields are drained'], next: ['09-28', '10-03'], term: '秋分 · Autumnal Equinox', line: 'Day and night equal again. The year tips toward dark.' },
    { date: '10-08', ko: ['鴻雁来 · Wild geese return', '菊花開 · Chrysanthemums bloom', '蟋蟀在戸 · Crickets sing at the door'], next: ['10-13', '10-18'], term: '寒露 · Cold Dew', line: 'The leaves are turning. Cold mornings.' },
    { date: '10-23', ko: ['霜始降 · Frost starts to fall', '霎時施 · Light rain, on and off', '楓蔦黄 · Maples and ivy turn'], next: ['10-28', '11-02'], term: "霜降 · Frost's Descent", line: 'First frosts. The year is giving in to winter.' },
    { date: '11-07', ko: ['山茶始開 · Sasanquas start to bloom', '地始凍 · The ground starts to freeze', '金盞香 · Daffodils bloom'], next: ['11-12', '11-17'], term: '立冬 · Start of Winter', line: 'The light is leaving quickly. Winter is here.' },
    { date: '11-22', ko: ['虹蔵不見 · Rainbows hide', '朔風払葉 · North wind strips the leaves', '橘始黄 · Tachibana oranges turn yellow'], next: ['11-27', '12-02'], term: '小雪 · Minor Snow', line: 'Snow possible any morning now.' },
    { date: '12-07', ko: ['閉塞成冬 · Cold sets in, winter begins', '熊蟄穴 · Bears hide in their dens', '鱖魚群 · Salmon gather and swim upstream'], next: ['12-12', '12-17'], term: '大雪 · Major Snow', line: 'Dark midwinter. Almost at the stillest point of the year.' },
    { date: '12-21', ko: ['乃東生 · Self-heal sprouts', '麋角解 · Deer shed their antlers', '雪下出麦 · Wheat sprouts under the snow'], next: ['12-27', '01-01'], term: '冬至 · Winter Solstice', line: "The year's shortest day. The light turns back tomorrow." },
  ]);

  // All 72 micro-seasons, in year order; a term's first one starts on the term's day.
  const microSeasons = Object.freeze(seasonMoments.flatMap((moment, term) =>
    moment.ko.map((ko, i) => ({ date: i ? moment.next[i - 1] : moment.date, ko, term, first: !i }))));

  // Southern Hemisphere: the same day shows the micro-season half a year on.
  function seasonMomentForDate(todayISO, southern = false) {
    const index = microSeasons.findIndex(micro => micro.date === String(todayISO).slice(5));
    if (index < 0) return null;
    const micro = microSeasons[(index + (southern ? 36 : 0)) % microSeasons.length];
    const moment = seasonMoments[micro.term];
    return { term: moment.term, ko: micro.ko, line: micro.first ? moment.line : null };
  }

  function habitMilestone(run) {
    return run >= 100 ? Math.floor(run / 50) * 50 : [50, 30, 14, 7].find(value => run >= value);
  }

  function focusMilestone(hours) {
    return hours >= 100 ? Math.floor(hours / 100) * 100 : [50, 25, 10].find(value => hours >= value);
  }

  function formatHour(hour) {
    return (hour > 12 ? hour - 12 : hour) + (hour >= 12 ? 'pm' : 'am');
  }

  if (global.Today) global.Today.define('noticed-model', {
    seasonMoments,
    microSeasons,
    seasonMomentForDate,
    habitMilestone,
    focusMilestone,
    formatHour,
  });
})(window);
