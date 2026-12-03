/* ==========================================================================
   Word drops — Drops-style picture vocabulary
   Short timed sessions · pictures instead of translations · swipe away words
   you know · picture pick, word pick, listening, letter blocks, pair matching.
   Learned words go into the shared spaced-repetition deck (store.d.srs).
   ========================================================================== */
(window.KG_PLUGINS = window.KG_PLUGINS || []).push(function (A) {
  'use strict';
  const D = window.DROPS;
  if (!D) return;
  const { store, $, $$, esc, tl, shuffle } = A;
  const KG = window.KG;
  const lowerK = (x) => String(x || '').toLowerCase();
  const typedAs = (ch) => { ch = lowerK(ch); const c = KG.latinToCyr ? lowerK(KG.latinToCyr(ch)) : ''; return c && c !== ch ? [ch, c] : [ch]; };
  const INTERVALS = [0, 1, 3, 7, 16, 35, 90];
  const LENGTHS = [3, 5, 10];
  const isBubbleLetter = (ch) => /[а-яёөүң]/i.test(ch);
  const bubbleLetters = (k) => [...String(k).toLowerCase()].filter(isBubbleLetter);
  // A random path of n touching cells (sideways or diagonal) on a size×size grid, never visiting a cell twice.
  function gridPath(size, n) {
    const cells = size * size;
    const nb = (c) => { const x = c % size, y = Math.floor(c / size), out = [];
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if ((dx || dy) && X >= 0 && Y >= 0 && X < size && Y < size) out.push(Y * size + X); }
      return out; };
    let budget = 20000;
    const walk = (p, seen) => {
      if (p.length === n) return p;
      if (--budget < 0) return null;
      const opts = nb(p[p.length - 1]).filter((c) => !seen.has(c)).sort(() => Math.random() - 0.5);
      for (const c of opts) { seen.add(c); p.push(c); const r = walk(p, seen); if (r) return r; p.pop(); seen.delete(c); }
      return null;
    };
    for (const start of shuffle([...Array(cells).keys()])) { const r = walk([start], new Set([start])); if (r) return r; if (budget < 0) break; }
    return null;
  }
  const SPELL_RE = /^[а-яёөүң-]{2,16}(?: [а-яёөүң-]{1,16}){0,2}$/i; // single Kyrgyz words and short phrases
  const bareWord = (k) => String(k);

  ['drops', 'drop'].forEach((k) => { if (!A.NAV_GROUPS.review.includes(k)) A.NAV_GROUPS.review.push(k); });

  /* ------------------------------- Words ---------------------------------- */
  const EXTRA = new Map(D.extra.map((x) => [x[0], { k: x[0], en: x[1], pic: x[2], extra: true }]));
  let WORDS = null;
  function words() {
    if (WORDS) return WORDS;
    const course = new Map();
    A.allVocab().forEach((v) => { if (!course.has(v.k)) course.set(v.k, v.en); });
    WORDS = new Map();
    D.topics.forEach((t) => t.words.forEach((k) => {
      if (WORDS.has(k)) { WORDS.get(k).topics.push(t.id); return; }
      const ex = EXTRA.get(k);
      const en = ex ? ex.en : (course.get(k) || '');
      if (!en) return;
      WORDS.set(k, { k, en: en.replace(/\s+—\s.*$/, ''), pic: ex ? ex.pic : (D.pics[k] || ''), extra: !!ex, topics: [t.id] });
    }));
    return WORDS;
  }
  const GROUPS = Array.isArray(D.groups) && D.groups.length
    ? D.groups
    : [['a1', 'A1 Essentials'], ['beg', 'Beginner'], ['int', 'Intermediate'], ['adv', 'Advanced']];
  const FALLBACK_COLORS = ['#00B894', '#0984E3', '#6C5CE7', '#FF5E62', '#ED7E0E', '#0AB1B4'];
  // English names for decks, units and categories (js/data/drops-en.js); the French ones stay as subtitles.
  const EN = window.DROPS_EN || {};
  const enOf = (map, s) => (s && map && (map[s] || map[String(s).replace(/\u00a0/g, ' ')])) || '';
  GROUPS.forEach((g) => { const e = enOf(EN.groups, g[1]); if (e) { g[2] = g[1]; g[1] = e; } });
  D.topics.forEach((t) => {
    t.nameFr = t.name; t.name = enOf(EN.names, t.name) || t.name;
    if (t.unit) { t.unitFr = t.unit; t.unit = enOf(EN.units, t.unit) || t.unit; }
  });
  D.topics.forEach((t, idx) => {
    if (!t.group) t.group = GROUPS[0][0];
    if (!t.color) t.color = FALLBACK_COLORS[idx % FALLBACK_COLORS.length];
    if (!t.color2) t.color2 = t.color;
  });
  const topicWords = (t) => t.words.map((k) => words().get(k)).filter(Boolean);
  const topicById = (id) => D.topics.find((t) => t.id === id);

  // Words learned only through drops join the main review deck (flashcards, smart review).
  const prevExtra = A.HOOKS.extraVocab;
  const DROP_LESSON = { id: 'drops', num: '💧', title: 'Word drops', stage: { n: 'drops' } };
  A.HOOKS.extraVocab = () => (prevExtra ? prevExtra() : []).concat(
    D.extra.filter((x) => store.d.srs[x[0]]).map((x) => ({ k: x[0], en: x[1], mine: true, drop: true, lesson: DROP_LESSON })));

  /* --------------------------- Memory (SRS) ------------------------------- */
  const srs = (k) => store.d.srs[k];
  function grade(k, ok) {
    const s = store.d.srs[k] || { box: 0, due: 0 };
    if (ok) { s.box = Math.min(6, (s.box || 0) + 1); s.due = Date.now() + INTERVALS[s.box] * 864e5 - 36e5; }
    else { s.box = 1; s.due = Date.now() + 10 * 60e3; }
    s.t = Date.now(); store.d.srs[k] = s;
  }
  function markKnown(k) { store.d.srs[k] = { box: 5, due: Date.now() + INTERVALS[5] * 864e5, t: Date.now() }; }
  const isDue = (w) => { const s = srs(w.k); return s && s.due <= Date.now(); };
  function progress(list) {
    let seen = 0, strong = 0, due = 0;
    list.forEach((w) => { const s = srs(w.k); if (!s) return; seen++; if (s.box >= 3) strong++; if (s.due <= Date.now()) due++; });
    return { seen, strong, due, total: list.length };
  }
  const strengthOf = (w) => { const s = srs(w.k); return !s ? 0 : s.box <= 2 ? 1 : s.box <= 4 ? 2 : 3; };

  /* ------------------------------ Pictures -------------------------------- */
  const stillOf = (en) => String(en || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') + '.svg';
  function pic(w, cls) {
    const p = w.pic || '';
    if (p.startsWith('anim:')) {
      // Animated words also have a still picture named after the English word (woof → woof.svg).
      // The still shows straight away; it is swapped for the animation only if the Lottie player has loaded.
      return `<span class="pic pic-img pic-lottie ${cls || ''}" data-lottie="assets/wordAnimations/word_animation_${esc(p.slice(5))}.json" role="img" aria-label="${esc(w.en)}"><img src="assets/drops/${esc(stillOf(w.en))}" alt="${esc(w.en)}" loading="lazy" data-miss="pic"></span>`;
    }
    if (p.startsWith('img:')) {
      return `<span class="pic pic-img ${cls || ''}" role="img" aria-label="${esc(w.en)}"><img src="assets/drops/${esc(p.slice(4))}" alt="${esc(w.en)}" loading="lazy" data-miss="pic"></span>`;
    }
    if (p.startsWith('c:')) return `<span class="pic pic-sw ${cls || ''}" style="--sw:${esc(p.slice(2))}" role="img" aria-label="${esc(w.en)}"></span>`;
    if (p.startsWith('n:')) return `<span class="pic pic-num ${cls || ''}" role="img" aria-label="${esc(w.en)}">${esc(p.slice(2))}</span>`;
    // No illustration: a plain badge with the word's first letter (never an emoji).
    return `<span class="pic pic-img pic-mono ${cls || ''}" role="img" aria-label="${esc(w.en)}">${esc([...String(w.k || '?').replace(/^[^\p{L}]+/u, '')][0] || '?')}</span>`;
  }

  function topicIconHtml(icon, cls) {
    const p = icon || '';
    if (p.startsWith('img:')) {
      return `<span class="${cls} topic-svg-icon" aria-hidden="true"><img src="assets/drops/${esc(p.slice(4))}" alt="" loading="lazy" data-miss="icon"></span>`;
    }
    return `<span class="${cls}" aria-hidden="true"></span>`;
  }

  // Missing pictures: the site's security policy forbids inline onerror handlers, so one capture listener handles them.
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (!img || img.tagName !== 'IMG' || !img.dataset.miss) return;
    if (img.dataset.miss === 'pic' && img.parentElement) img.parentElement.classList.add('img-miss');
    img.remove();
  }, true);

  function mountLottie(root) {
    if (!window.lottie) return;
    $$('[data-lottie]', root).forEach((el) => {
      if (el.dataset.mounted) return;
      el.dataset.mounted = '1';
      // Keep the still picture until the animation has actually loaded, so a failed load never leaves a blank.
      const still = el.querySelector('img');
      const anim = window.lottie.loadAnimation({ container: el, renderer: 'svg', loop: true, autoplay: true, path: el.dataset.lottie });
      // The animations are drawn in white like the stills, so they stay on the coloured badge.
      anim.addEventListener('DOMLoaded', () => { if (still) still.remove(); });
      anim.addEventListener('data_failed', () => { $$('svg', el).forEach((x) => x.remove()); });
    });
  }

  const VFX_PATHS = {
    tick: 'assets/vfx/tick.json',
    cross: 'assets/vfx/cross.json',
    sparkles: 'assets/vfx/sparkles.json',
    confetti: 'assets/vfx/confetti.json'
  };
  function playVfx(type, host) {
    if (!window.lottie || !VFX_PATHS[type] || !host) return;
    const el = document.createElement('div');
    el.className = 'drop-vfx vfx-' + type;
    el.setAttribute('aria-hidden', 'true');
    // The tick and cross are drawn in white, so they sit on a coloured badge to show up on the white card.
    const box = document.createElement('div');
    box.className = 'vfx-box';
    el.appendChild(box);
    host.appendChild(el);
    const anim = window.lottie.loadAnimation({
      container: box,
      renderer: 'svg',
      loop: false,
      autoplay: true,
      path: VFX_PATHS[type]
    });
    const done = () => { anim.destroy(); el.remove(); };
    anim.addEventListener('complete', () => setTimeout(done, type === 'confetti' ? 0 : 160));
    setTimeout(() => { if (el.isConnected) done(); }, 2200);
  }

  /* ------------------------- Sound and haptics ---------------------------- */
  const soundOn = () => (store.d.settings || {}).dropsSound !== false;
  const SFX_MAP = {
    ok: 'assets/sfx/tick_normal_001.mp3',
    streak: 'assets/sfx/tick_five_row_001.mp3',
    bad: 'assets/sfx/fail_boop_001.mp3',
    newWord: 'assets/sfx/effect_new_word.mp3',
    tap: 'assets/sfx/bubble_tap_001.mp3',
    untap: 'assets/sfx/bubble_untap_001.mp3',
    match: 'assets/sfx/bubble_correct_001.mp3',
    miss: 'assets/sfx/bubble_incorrect_001.mp3',
    spell: 'assets/sfx/spelling_bubble_correct_001.mp3',
    win: 'assets/sfx/topic_celebration_rank_1_001.mp3',
    in: 'assets/sfx/image_in_001.mp3'
  };
  // Sound effects play through Web Audio: decoded once, then instant and reliable on phones.
  // Plain <audio> is the fallback while a sound is still loading or where Web Audio is missing.
  let actx = null;
  const SFX_BUF = {}, SFX_LOAD = {};
  function audioCtx() {
    if (!actx) { const C = window.AudioContext || window.webkitAudioContext; if (C) { try { actx = new C(); } catch (e) { actx = null; } } }
    if (actx && actx.state !== 'running') actx.resume().catch(() => {});
    return actx;
  }
  function loadSfx(src) {
    if (SFX_BUF[src] || SFX_LOAD[src]) return;
    const c = audioCtx(); if (!c) return;
    SFX_LOAD[src] = fetch(src)
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then((ab) => new Promise((res, rej) => c.decodeAudioData(ab, res, rej)))
      .then((b) => { SFX_BUF[src] = b; })
      .catch(() => { delete SFX_LOAD[src]; });
  }
  function preloadSfx() { if (soundOn()) Object.values(SFX_MAP).forEach(loadSfx); }
  // Phones only start audio after a tap: wake the audio engine on the first one.
  const unlock = () => {
    const c = audioCtx(); if (!c) return;
    try { const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); } catch (e) { /* ignore */ }
    if (c.state === 'running') ['pointerdown', 'touchend', 'keydown'].forEach((ev) => document.removeEventListener(ev, unlock, true));
  };
  ['pointerdown', 'touchend', 'keydown'].forEach((ev) => document.addEventListener(ev, unlock, true));
  function sfx(name) {
    if (!soundOn()) return;
    const src = SFX_MAP[name];
    if (!src) return;
    const c = audioCtx();
    if (c && SFX_BUF[src]) {
      try {
        const node = c.createBufferSource(), gain = c.createGain();
        node.buffer = SFX_BUF[src]; gain.gain.value = 0.7;
        node.connect(gain); gain.connect(c.destination); node.start(0);
        return;
      } catch (e) { /* fall back below */ }
    }
    if (c) loadSfx(src);
    try { const a = new Audio(src); a.volume = 0.7; a.play().catch(() => {}); } catch (e) { /* ignore */ }
  }
  function blip(ok) {
    if (navigator.vibrate) { try { navigator.vibrate(ok ? 12 : [30, 40, 30]); } catch (e) { /* ignore */ } }
    if (!soundOn()) return;
    sfx(ok ? 'ok' : 'bad');
  }
  const say = (k, opts) => A.say(k, opts);
  const ICON_MUTE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="m16 9 6 6M22 9l-6 6"/></svg>';
  const sndIcon = (on) => (on ? A.ICON_SAY : ICON_MUTE);

  /* ------------------------------ Settings -------------------------------- */
  const minutes = () => { const m = (store.d.settings || {}).dropsMin; return LENGTHS.includes(m) ? m : 5; };
  const setSetting = (k, v) => { store.d.settings = Object.assign({}, store.d.settings, { [k]: v }); store.save(); };
  const lengthPicker = () => `<div class="seg drop-len" role="group" aria-label="Session length">${LENGTHS.map((m) => `<button type="button" data-min="${m}" aria-pressed="${m === minutes()}">${m} min</button>`).join('')}</div>`;
  function bindLength(root) {
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-min]'); if (!b) return;
      setSetting('dropsMin', +b.dataset.min);
      $$('[data-min]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    });
  }

  /* --------------------------------- Hub ---------------------------------- */
  const unfinished = (t) => { const p = progress(topicWords(t)); return p.seen < p.total; };
  function nextTopic() {
    const last = topicById((store.d.settings || {}).dropsLast);
    return (last && unfinished(last) ? last : D.topics.find(unfinished)) || D.topics[0];
  }
  function quickPlan() {
    const all = [...words().values()];
    const due = all.filter(isDue).length, t = nextTopic();
    return { due, t, fresh: topicWords(t).filter((w) => !srs(w.k)).length };
  }

  A.ROUTES.drops = function hub() {
    const main = A.main(), q = quickPlan(), all = [...words().values()], p = progress(all);
    const st = store.d.stats || {};
    // The saved skill-level tab is needed by the template below, so it must be set before it.
    const firstGrp = (GROUPS[0] && GROUPS[0][0]) || 'all';
    let activeGrp = (store.d.settings || {}).dropsGrp || 'all';
    if (activeGrp !== 'all' && !GROUPS.some((g) => g[0] === activeGrp)) activeGrp = firstGrp;
    main.innerHTML = `<header class="page-head"><div class="wrap"><h1>Word drops</h1><div class="kgt">Тамчы</div>
      <p>A few minutes, a handful of words, pictures instead of translations. Your brain remembers images faster than lists, and short daily sessions stick better than long ones.</p></div></header>
      <div class="wrap drops-hub">
        <div class="drops-today">
          <div class="dt-main">
            <span class="dt-lab">Today’s drop</span>
            <b class="dt-title">${q.due ? `${q.due} word${q.due > 1 ? 's' : ''} to refresh, then new words` : `${esc(q.t.name)}`}</b>
            <span class="dt-sub">${q.due ? `New words come from <b>${esc(q.t.name)}</b>.` : `${q.fresh} new word${q.fresh === 1 ? '' : 's'} waiting in this topic.`}</span>
            <div class="dt-row">${lengthPicker()}<button class="btn btn-gold dt-go" data-start="quick">Start</button></div>
          </div>
          <dl class="dt-stats">
            <div><dt>Words learned</dt><dd>${p.seen}<small> / ${p.total}</small></dd></div>
            <div><dt>Strong</dt><dd>${p.strong}</dd></div>
            <div><dt>Minutes spent</dt><dd>${Math.round(st.dropsMin || 0)}</dd></div>
          </dl>
        </div>
        <div class="drops-bar">
          <h2 class="drops-h" style="margin:0">Topics <small>${D.topics.length} decks · ${p.total.toLocaleString()} words</small></h2>
          <input type="search" class="search drops-find" placeholder="Search any Kyrgyz or English word…" aria-label="Search decks and words">
        </div>
        <div class="seg drops-tabs" role="tablist" aria-label="Skill level">
          ${GROUPS.map(([gid, gname], idx) => `<button type="button" data-grp="${gid}" aria-pressed="${activeGrp === gid}">${esc(gname)} <small>(${D.topics.filter((t) => t.group === gid).length})</small></button>`).join('')}
          <button type="button" data-grp="all" aria-pressed="false">All decks</button>
        </div>
        <div class="drops-decks"></div>
        <section class="drops-how">
          <h2 class="drops-h">How a drop works</h2>
          <ul>
            <li><b>Meet the word.</b> A picture, the Kyrgyz word and its sound. Already know it? Swipe it up (or press ↑) and it’s never asked.</li>
            <li><b>Play with it.</b> Tap the right picture, pick the word, listen, then build it from letter blocks. Every few words, match pairs.</li>
            <li><b>Beat the clock.</b> When time runs out you finish the current word. Words you learn come back in Smart review just before you’d forget them.</li>
          </ul>
        </section>
      </div>`;
    bindLength(main);
    const decksEl = $('.drops-decks', main);
    const findEl = $('.drops-find', main);
    const renderDecks = () => {
      const qtxt = (findEl.value || '').trim().toLowerCase();
      $$('[data-grp]', main).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.grp === activeGrp)));
      const matchesTopic = (t) => {
        if (!qtxt) return activeGrp === 'all' || t.group === activeGrp;
        if ([t.name, t.nameFr, t.unit, t.unitFr, t.kg].some((x) => x && x.toLowerCase().includes(qtxt))) return true;
        return topicWords(t).some((w) => w.k.toLowerCase().includes(qtxt) || w.en.toLowerCase().includes(qtxt));
      };
      const grps = qtxt || activeGrp === 'all' ? GROUPS : GROUPS.filter((g) => g[0] === activeGrp);
      const html = grps.map(([gid, gname]) => {
        const list = D.topics.filter((t) => t.group === gid && matchesTopic(t));
        if (!list.length) return '';
        return `<h3 class="drops-g">${esc(gname)} <small>(${list.length} deck${list.length === 1 ? '' : 's'})</small></h3>
        <div class="topic-grid">${list.map((t) => { const tp = progress(topicWords(t)); return `
          <a class="topic" href="#drops-${t.id}" style="--tc:${t.color}">
            ${topicIconHtml(t.icon, 'topic-icon')}
            <span class="topic-name">${esc(t.name)}</span>${t.kg ? `<span class="topic-kg" lang="ky">${esc(t.kg)}</span>` : ''}${t.unit ? `<span class="topic-unit">${esc(t.unit)}</span>` : ''}
            <span class="topic-bar" aria-hidden="true"><i style="width:${(tp.seen / tp.total) * 100}%"></i></span>
            <span class="topic-meta">${tp.seen === tp.total ? 'All learned' : `${tp.seen} of ${tp.total} words`}${tp.due ? ` · <b>${tp.due} to refresh</b>` : ''}</span>
          </a>`; }).join('')}</div>`;
      }).join('');
      decksEl.innerHTML = html || '<p class="empty">No matching decks or words found.</p>';
    };
    renderDecks();
    findEl.addEventListener('input', renderDecks);
    main.addEventListener('click', (e) => {
      const g = e.target.closest('[data-grp]');
      if (g) { activeGrp = g.dataset.grp; setSetting('dropsGrp', activeGrp); renderDecks(); return; }
      const s = e.target.closest('[data-start]');
      if (s) start({ mode: s.dataset.start });
    });
  };
  A.TITLES.drops = 'Word drops';

  /* ------------------------------ Topic page ------------------------------ */
  A.PREFIXES.push(['drops-', (id) => {
    const t = topicById(id), main = A.main();
    if (!t) { location.hash = '#drops'; return; }
    const list = topicWords(t), tp = progress(list), complete = tp.seen === tp.total;
    document.title = 'Кыргызча — ' + t.name;
    const dots = (n) => `<span class="str s${n}" aria-label="${['new', 'learning', 'good', 'strong'][n]}"><i></i><i></i><i></i></span>`;
    main.innerHTML = `<header class="topic-head" style="--tc:${t.color}"><div class="wrap">
        <div class="crumbs"><a href="#drops">Word drops</a></div>
        <div class="th-row">${topicIconHtml(t.icon, 'th-icon')}<div><h1>${esc(t.name)}</h1><div class="kgt" lang="ky">${esc(t.nameFr && t.nameFr !== t.name ? t.nameFr : t.kg)}</div></div></div>
        <div class="th-progress"><span class="topic-bar"><i style="width:${(tp.seen / tp.total) * 100}%"></i></span><span>${tp.seen} of ${tp.total} learned · ${tp.strong} strong${tp.due ? ` · ${tp.due} to refresh` : ''}</span></div>
        <div class="dt-row">${lengthPicker()}<button class="btn btn-gold" data-start="topic">${complete ? (tp.due ? 'Refresh this topic' : 'Practise again') : tp.seen ? 'Continue' : 'Start this topic'}</button></div>
      </div></header>
      <div class="wrap"><ul class="wordlist" style="--tc:${t.color}">${list.map((w) => `<li><button type="button" class="wl-say" data-say="${esc(w.k)}" aria-label="Listen to ${esc(w.k)}">${pic(w, 'sm')}</button>
        <div class="wl-text"><span class="wl-kg" lang="ky">${esc(w.k)}</span>${tl(w.k)}<span class="wl-en">${esc(w.en)}</span></div>${dots(strengthOf(w))}</li>`).join('')}</ul></div>`;
    bindLength(main);
    mountLottie(main);
    main.addEventListener('click', (e) => { if (e.target.closest('[data-start]')) start({ mode: 'topic', topic: t.id }); });
  }]);

  /* ------------------------------- Session -------------------------------- */
  let PENDING = null;
  function start(opts) { if (opts.topic) setSetting('dropsLast', opts.topic); PENDING = opts; if (location.hash === '#drop') A.route(); else location.hash = '#drop'; }

  function buildPool(opts) {
    const all = [...words().values()];
    let topic = opts.topic ? topicById(opts.topic) : null, cands;
    if (opts.mode === 'topic' && topic) cands = topicWords(topic);
    else { topic = nextTopic(); cands = all.filter(isDue).concat(topicWords(topic)); }
    const uniq = [...new Map(cands.map((w) => [w.k, w])).values()];
    const reviews = uniq.filter(isDue).sort((a, b) => srs(a.k).box - srs(b.k).box).slice(0, 10);
    const fresh = uniq.filter((w) => !srs(w.k));
    let practice = [];
    if (!reviews.length && !fresh.length) practice = shuffle(uniq.slice()).sort((a, b) => srs(a.k).box - srs(b.k).box).slice(0, 8);
    return { topic, reviews: reviews.concat(practice), fresh, cands: uniq };
  }

  A.ROUTES.drop = function session() {
    const main = A.main();
    if (!PENDING) { location.replace('#drops'); return; }
    const opts = PENDING; PENDING = null; preloadSfx();
    const pool = buildPool(opts);
    const color = (opts.mode === 'topic' && pool.topic) ? pool.topic.color : '#1f2a5c';
    const S = {
      step: 0, active: [], reviews: pool.reviews.slice(), fresh: pool.fresh.slice(), mastered: [], known: [], seen: [],
      right: 0, wrong: 0, xp: 0, sinceP: 0, last: null, timeUp: false, ended: false,
      total: minutes() * 60e3, left: minutes() * 60e3, lastTick: Date.now(), busy: false
    };
    const distractPool = pool.cands.length >= 6 ? pool.cands : [...words().values()];

    main.innerHTML = `<section class="drop-stage" style="--tc:${color}">
      <div class="drop-top">
        <button type="button" class="drop-icon drop-x" aria-label="End session">✕</button>
        <div class="drop-timer" role="progressbar" aria-label="Time left" aria-valuemin="0" aria-valuemax="100"><i></i></div>
        <span class="drop-count" aria-live="polite"></span>
        <button type="button" class="drop-icon drop-snd" aria-label="Sound effects" aria-pressed="${soundOn()}">${sndIcon(soundOn())}</button>
      </div>
      <div class="drop-body"></div>
    </section>`;
    const body = $('.drop-body', main), bar = $('.drop-timer i', main), barWrap = $('.drop-timer', main), count = $('.drop-count', main);
    const setCount = () => { count.textContent = `${S.mastered.length + S.known.length} word${S.mastered.length + S.known.length === 1 ? '' : 's'}`; };
    setCount();

    // Timer (pauses while the tab is hidden)
    const timer = setInterval(() => {
      if (!main.isConnected) { clearInterval(timer); return; }
      const now = Date.now(), dt = now - S.lastTick; S.lastTick = now;
      if (document.visibilityState !== 'visible' || S.ended) return;
      S.left = Math.max(0, S.left - dt);
      const pct = (S.left / S.total) * 100;
      bar.style.width = pct + '%'; barWrap.setAttribute('aria-valuenow', String(Math.round(pct)));
      if (!S.left && !S.timeUp) { S.timeUp = true; barWrap.classList.add('up'); count.textContent = 'Last one!'; }
    }, 200);

    const spent = () => (S.total - S.left) / 60e3;
    const pickWord = (w) => { if (!S.seen.includes(w)) S.seen.push(w); };
    function distractors(w, n, needPic) {
      const ok = (x) => x.k !== w.k && x.en !== w.en && (!needPic || (x.pic && x.pic !== w.pic));
      let c = shuffle(distractPool.filter(ok));
      if (c.length < n) c = c.concat(shuffle([...words().values()].filter((x) => ok(x) && !c.includes(x))));
      const out = [];
      for (const x of c) { if (out.length >= n) break; if (!needPic || !out.some((o) => o.pic === x.pic)) out.push(x); }
      return out;
    }

    /* ---- scheduler ---- */
    function next() {
      if (S.ended) return;
      if (S.timeUp) return finish('time');
      const pairable = S.seen.filter((w) => w.pic);
      if (S.sinceP >= 6 && pairable.length >= 4) { S.sinceP = 0; return pairs(pairable); }
      const ready = S.active.filter((i) => i.next <= S.step && i !== S.last);
      if (S.active.length < 3 || (!ready.length && S.active.length < 5)) {
        if (S.reviews.length) { const it = { w: S.reviews.shift(), lv: 1, next: 0, miss: false, review: true }; S.active.push(it); return exercise(it); }
        if (S.fresh.length) return intro(S.fresh.shift());
      }
      const cand = (ready.length ? ready : S.active.filter((i) => i !== S.last)).sort((a, b) => a.next - b.next)[0] || S.active[0];
      if (cand) return exercise(cand);
      return finish('done');
    }
    function exercise(it) {
      S.last = it; pickWord(it.w);
      const w = it.w, canListen = KG.speech.available();
      if (it.lv <= 0) return pickPic(it, 2);
      if (it.lv === 1) return canListen && Math.random() < 0.4 ? listen(it) : pickKg(it);
      if (SPELL_RE.test(w.k)) return bubbleLetters(w.k).length <= 16 && Math.random() < 0.55 ? bubbles(it) : spell(it);
      return Math.random() < 0.5 || !canListen ? pickPic(it, 4) : listen(it);
    }
    function answered(it, ok) {
      S.step++; S.sinceP++;
      if (ok) {
        S.right++; S.xp++; store.addXP(1, 'drops'); it.lv++; it.next = S.step + 2;
        if (it.lv >= 3) {
          S.active = S.active.filter((x) => x !== it);
          grade(it.w.k, !it.miss); store.save();
          S.mastered.push(it); S.xp += 2; store.addXP(2, 'drops'); setCount();
        }
      } else { S.wrong++; it.miss = true; it.lv = Math.max(0, it.lv - 1); it.next = S.step + 1; }
    }

    /* ---- feedback helpers ---- */
    let onEnter = null;
    function success(after) { blip(true); playVfx('tick', body); S.busy = true; setTimeout(() => { S.busy = false; after(); }, 780); }
    function failure(w) {
      blip(false); playVfx('cross', body); say(w.k);
      const fb = document.createElement('div'); fb.className = 'drop-fb'; fb.setAttribute('role', 'status');
      fb.innerHTML = `${pic(w, 'xs')}<div><b lang="ky">${esc(w.k)}</b> ${tl(w.k)}<span>${esc(w.en)}</span></div><button type="button" class="btn btn-ink">Continue</button>`;
      body.appendChild(fb);
      const go = () => { onEnter = null; next(); };
      $('button', fb).addEventListener('click', go); $('button', fb).focus({ preventScroll: true }); onEnter = go;
    }
    const toTop = () => { if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'instant' }); };
    const render = (html, cls) => { body.innerHTML = `<div class="drop-card ${cls || ''}">${html}</div>`; mountLottie(body); onEnter = null; toTop(); return $('.drop-card', body); };
    const optsHtml = (list, mode) => `<div class="dopts n${list.length}">${list.map((o, i) => `<button type="button" class="dopt ${mode}" data-i="${i}"><span class="key" aria-hidden="true">${i + 1}</span>${mode === 'kg' ? `<span class="dopt-kg" lang="ky">${esc(o.k)}</span>${tl(o.k)}` : `${pic(o, 'md')}<span class="dopt-en">${esc(o.en)}</span>`}</button>`).join('')}</div>`;
    function bindOpts(card, list, it, onRight) {
      card.addEventListener('click', (e) => {
        const b = e.target.closest('.dopt'); if (!b || S.busy || card.dataset.done) return;
        card.dataset.done = '1';
        const o = list[+b.dataset.i], ok = o.k === it.w.k;
        $$('.dopt', card).forEach((x) => { x.disabled = true; if (list[+x.dataset.i].k === it.w.k) x.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        answered(it, ok);
        if (ok) { if (onRight) onRight(); success(next); } else failure(it.w);
      });
    }

    /* ---- 1. meet the word ---- */
    function intro(w) {
      pickWord(w);
      const card = render(`<span class="drop-tag">New word</span>
        <div class="intro-pic">${pic(w, 'xl')}</div>
        <div class="intro-kg" lang="ky">${esc(w.k)}</div>${tl(w.k)}
        <div class="intro-en">${esc(w.en)}</div>${A.arHint(w.k)}
        <button type="button" class="drop-say" data-say="${esc(w.k)}" aria-label="Listen again">${A.ICON_SAY}</button>
        <div class="intro-actions"><button type="button" class="btn btn-line know">I know this <span aria-hidden="true">↑</span></button><button type="button" class="btn btn-ink got">Got it</button></div>
        <p class="intro-hint">Swipe up if you know it · Swipe down to learn</p>`, 'intro');
      sfx('newWord'); say(w.k);
      const know = () => {
        if (card.dataset.done) return; card.dataset.done = '1';
        markKnown(w.k); store.save(); S.known.push(w); setCount(); card.classList.add('fly'); S.step++;
        setTimeout(next, 280);
      };
      const got = () => {
        if (card.dataset.done) return; card.dataset.done = '1';
        S.active.push({ w, lv: 0, next: S.step + 1, miss: false }); S.step++; next();
      };
      $('.know', card).addEventListener('click', know);
      $('.got', card).addEventListener('click', got);
      onEnter = got; S.onUp = know;
      let y0 = null;
      card.addEventListener('pointerdown', (e) => {
        if (!e.target.closest('button')) { y0 = e.clientY; card.setPointerCapture(e.pointerId); card.classList.add('dragging'); }
      });
      card.addEventListener('pointermove', (e) => {
        if (y0 == null) return;
        const dy = e.clientY - y0;
        card.style.transform = `translateY(${dy}px) rotate(${dy * 0.03}deg)`;
        card.style.opacity = String(Math.max(0.35, 1 - Math.abs(dy) / 360));
        card.classList.toggle('swipe-up', dy < -35);
        card.classList.toggle('swipe-down', dy > 35);
      });
      const end = (e) => {
        if (y0 == null) return;
        const dy = e.clientY - y0;
        y0 = null;
        card.classList.remove('dragging', 'swipe-up', 'swipe-down');
        card.style.transform = '';
        card.style.opacity = '';
        if (dy < -80) { sfx('untap'); know(); }
        else if (dy > 80) { sfx('tap'); got(); }
      };
      card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
    }

    /* ---- 2. see the word, tap its picture ---- */
    function pickPic(it, n) {
      const list = shuffle([it.w].concat(distractors(it.w, n - 1, true)));
      const card = render(`<span class="drop-tag">Tap the picture</span>
        <div class="prompt-kg" lang="ky">${esc(it.w.k)}</div>${tl(it.w.k)}
        <button type="button" class="drop-say" data-say="${esc(it.w.k)}" aria-label="Listen">${A.ICON_SAY}</button>
        ${optsHtml(list, 'pic')}`);
      say(it.w.k); bindOpts(card, list, it);
    }
    /* ---- 3. see the picture, pick the word ---- */
    function pickKg(it) {
      const list = shuffle([it.w].concat(distractors(it.w, 2, false)));
      const card = render(`<span class="drop-tag">Which word is it?</span>
        <div class="prompt-pic">${pic(it.w, 'lg')}</div><div class="prompt-en">${esc(it.w.en)}</div>
        ${optsHtml(list, 'kg')}`);
      bindOpts(card, list, it, () => say(it.w.k));
    }
    /* ---- 4. hear it, tap the picture ---- */
    function listen(it) {
      const list = shuffle([it.w].concat(distractors(it.w, 3, true)));
      const card = render(`<span class="drop-tag">What did you hear?</span>
        <button type="button" class="listen-big" data-say="${esc(it.w.k)}" aria-label="Play the word again">${A.ICON_SAY}</button>
        ${optsHtml(list, 'pic')}`);
      setTimeout(() => say(it.w.k), 30);
      bindOpts(card, list, it, () => { const r = document.createElement('div'); r.className = 'reveal'; r.innerHTML = `<span lang="ky">${esc(it.w.k)}</span>`; card.insertBefore(r, $('.dopts', card)); });
    }
    /* ---- 5. build it from letter blocks ---- */
    function chunksOf(word) {
      const ch = [...word];
      if (ch.length <= 5) return ch;
      const out = []; let i = 0;
      while (i < ch.length) { const left = ch.length - i, n = left === 3 ? 3 : Math.min(2, left); out.push(ch.slice(i, i + n).join('')); i += n; }
      return out;
    }
    function spell(it) {
      const w = it.w, target = bareWord(w.k), parts = chunksOf(target);
      let order = shuffle(parts.map((p, i) => ({ p, i })));
      if (parts.length > 1 && order.every((o, i) => o.i === i)) order = order.slice(1).concat(order[0]);
      const card = render(`<span class="drop-tag">Build the word</span>
        <div class="prompt-pic">${pic(w, 'lg')}</div><div class="prompt-en">${esc(w.en)}</div>
        <div class="spell-slot" aria-live="polite" aria-label="Your answer"></div>
        <div class="spell-pool">${order.map((o, j) => `<button type="button" class="dchunk" data-j="${j}" lang="ky">${esc(o.p)}</button>`).join('')}</div>
        <button type="button" class="linkish spell-skip">I don’t know</button>`, 'spell');
      const slot = $('.spell-slot', card), poolEl = $('.spell-pool', card);
      const check = () => {
        const got = $$('.dchunk', slot).map((b) => b.textContent).join('');
        if ($$('.dchunk', slot).length < parts.length || card.dataset.done) return;
        card.dataset.done = '1'; $$('.dchunk', card).forEach((b) => { b.disabled = true; });
        const ok = got === target; slot.classList.add(ok ? 'right' : 'wrong'); answered(it, ok);
        if (ok) { say(w.k); success(next); } else failure(w);
      };
      card.addEventListener('click', (e) => {
        const b = e.target.closest('.dchunk'); if (!b || card.dataset.done) return;
        const toSlot = b.parentElement === poolEl; sfx(toSlot ? 'tap' : 'untap'); (toSlot ? slot : poolEl).appendChild(b); check();
      });
      $('.spell-skip', card).addEventListener('click', () => { if (card.dataset.done) return; card.dataset.done = '1'; answered(it, false); failure(w); });
      S.keys = (e) => { // type letters to pick blocks
        const ch = e.key && e.key.length === 1 ? e.key.toLowerCase() : '';
        if (!ch) return false;
        const want = typedAs(ch);
        const b = $$('.dchunk', poolEl).find((x) => want.some((c) => lowerK(x.textContent).startsWith(c)));
        if (b) { b.click(); return true; } return false;
      };
    }
    /* ---- 5b. spell it on a letter grid: tap or swipe through the bubbles in order ---- */
    function bubbles(it) {
      const w = it.w, full = w.k, letters = bubbleLetters(full), n = letters.length;
      const size = n <= 9 ? 3 : 4, cells = size * size;
      const path = gridPath(size, n);
      if (!path) return spell(it);
      // Grid: the word's letters along a path of touching cells; decoys (letters not in the word) and blanks fill the rest.
      const grid = new Array(cells).fill('');
      path.forEach((c, i) => { grid[c] = letters[i]; });
      const used = new Set(letters);
      const pool = shuffle('аоуыэиеөүнлркстмдбжчйзгшпяю'.split('').filter((l) => !used.has(l)));
      let blanks = cells - n > 2 ? 1 : 0;
      for (let c = 0, k = 0; c < cells; c++) if (!grid[c]) { if (blanks && Math.random() < 0.5) { blanks--; continue; } grid[c] = pool[k++ % pool.length] || ''; }
      const card = render(`<span class="drop-tag">Spell it</span>
        <div class="prompt-pic">${pic(w, 'lg')}</div>
        <div class="bub-word" aria-live="polite" lang="ky"><span class="bub-done"></span><span class="bub-caret"></span></div>
        <div class="bub-wrap"><svg class="bub-lines" aria-hidden="true"></svg>
          <div class="bub-grid s${size}" role="group" aria-label="Letters: tap them in order to spell the word">${grid.map((l, c) => `<button type="button" class="bub" data-c="${c}" ${l ? '' : 'disabled aria-hidden="true"'} lang="ky">${esc(l)}</button>`).join('')}</div></div>
        <div class="prompt-en">${esc(w.en)}</div>
        <button type="button" class="linkish spell-skip">I don’t know</button>`, 'spell bubbles');
      const gridEl = $('.bub-grid', card), lines = $('.bub-lines', card), doneEl = $('.bub-done', card);
      const btn = (c) => $(`.bub[data-c="${c}"]`, gridEl);
      let pos = 0, mistakes = 0, last = -1, dragging = false;
      const picked = []; // cells in the order the learner chose them (the line follows this)
      const near = (a, b) => a >= 0 && b >= 0 && Math.abs((a % size) - (b % size)) <= 1 && Math.abs(Math.floor(a / size) - Math.floor(b / size)) <= 1;
      // The word as typed so far, with spaces and apostrophes filled in automatically.
      const shown = () => { let k = 0, out = ''; for (const ch of full) { if (k >= pos) break; out += ch; if (isBubbleLetter(ch)) k++; } return out; };
      const paint = () => {
        doneEl.textContent = shown();
        $$('.bub', gridEl).forEach((b) => { const c = +b.dataset.c; b.classList.toggle('near', pos > 0 && !b.classList.contains('on') && near(c, last) && !b.disabled); });
        const r = gridEl.getBoundingClientRect(), pts = picked.map((c) => { const q = btn(c).getBoundingClientRect(); return `${q.left - r.left + q.width / 2},${q.top - r.top + q.height / 2}`; });
        lines.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
        lines.innerHTML = pts.length > 1 ? `<polyline points="${pts.join(' ')}"/>` : '';
      };
      const finish = (skipped) => {
        card.dataset.done = '1'; dragging = false;
        const caret = $('.bub-caret', card); if (caret) caret.remove();
        if (skipped) doneEl.textContent = full;
        $$('.bub', gridEl).forEach((b) => { b.disabled = true; });
        const ok = !skipped && mistakes < 3;
        answered(it, ok);
        if (ok) { gridEl.classList.add('right'); say(full); success(next); } else failure(w);
      };
      // Next bubble to suggest: the planned cell if still free, otherwise any free bubble with the needed letter.
      const nextCell = () => {
        const want = letters[pos];
        if (!picked.includes(path[pos]) && grid[path[pos]] === want) return path[pos];
        return grid.findIndex((l, c) => l === want && !picked.includes(c));
      };
      const choose = (b, viaDrag) => {
        if (!b || b.disabled || card.dataset.done || b.classList.contains('on')) return;
        const c = +b.dataset.c;
        if (b.textContent === letters[pos]) {
          $$('.bub.hint', gridEl).forEach((x) => x.classList.remove('hint'));
          b.classList.add('on'); picked.push(c); pos++; last = c; sfx(pos === n ? 'spell' : 'tap'); paint();
          if (pos === n) finish(false);
          return;
        }
        // Sliding a finger across the grid brushes past other letters: only a deliberate tap counts as a mistake.
        if (viaDrag) return;
        mistakes++; b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); setTimeout(() => b.classList.remove('nope'), 600); sfx('miss');
        if (mistakes >= 2) { const h = btn(nextCell()); if (h) h.classList.add('hint'); }
      };
      gridEl.addEventListener('pointerdown', (e) => { const b = e.target.closest('.bub'); if (!b) return; e.preventDefault(); dragging = true; gridEl.setPointerCapture(e.pointerId); choose(b); });
      gridEl.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const b = document.elementFromPoint(e.clientX, e.clientY); const bb = b && b.closest && b.closest('.bub');
        if (bb && !bb.classList.contains('on') && gridEl.contains(bb)) {
          const q = bb.getBoundingClientRect(), dx = e.clientX - (q.left + q.width / 2), dy = e.clientY - (q.top + q.height / 2);
          if (dx * dx + dy * dy < (q.width * 0.38) ** 2) choose(bb, true); // only the bubble's centre counts, so diagonal swipes don't clip neighbours
        }
      });
      const up = () => { dragging = false; };
      gridEl.addEventListener('pointerup', up); gridEl.addEventListener('pointercancel', up);
      gridEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(e.target.closest('.bub')); } });
      $('.spell-skip', card).addEventListener('click', () => { if (!card.dataset.done) finish(true); });
      S.keys = (e) => { // type the letters
        const ch = e.key && e.key.length === 1 ? e.key.toLowerCase() : '';
        if (!ch || card.dataset.done) return false;
        const want2 = typedAs(ch);
        const cand = $$('.bub', gridEl).filter((b) => !b.disabled && !b.classList.contains('on') && want2.includes(lowerK(b.textContent)));
        if (!cand.length) return false;
        const want = cand.find((b) => b.textContent === letters[pos]);
        choose(want || cand[0]); return true;
      };
      requestAnimationFrame(paint);
    }
    /* ---- 6. match pairs ---- */
    function pairs(seen) {
      const uniq = []; shuffle(seen.slice()).forEach((w) => { if (uniq.length < 5 && !uniq.some((u) => u.pic === w.pic)) uniq.push(w); });
      const set = uniq.slice(0, Math.min(5, uniq.length));
      if (set.length < 3) return next();
      const L = shuffle(set.slice()), R = shuffle(set.slice());
      const card = render(`<span class="drop-tag">Match the pairs</span>
        <div class="pairs"><div class="pcol">${L.map((w) => `<button type="button" class="pcell kg" data-k="${esc(w.k)}" lang="ky">${esc(w.k)}</button>`).join('')}</div>
        <div class="pcol">${R.map((w) => `<button type="button" class="pcell pc" data-k="${esc(w.k)}" aria-label="${esc(w.en)}">${pic(w, 'md')}</button>`).join('')}</div></div>`, 'pairs-card');
      let sel = null, left = set.length, missed = false;
      card.addEventListener('click', (e) => {
        const b = e.target.closest('.pcell'); if (!b || b.disabled) return;
        if (!sel || sel === b) { $$('.pcell.sel', card).forEach((x) => x.classList.remove('sel')); sel = sel === b ? null : b; if (sel) sel.classList.add('sel'); if (sel && sel.classList.contains('kg')) say(sel.dataset.k, { tap: true }); return; }
        if (sel.classList.contains('kg') === b.classList.contains('kg')) { sel.classList.remove('sel'); sel = b; b.classList.add('sel'); if (b.classList.contains('kg')) say(b.dataset.k, { tap: true }); return; }
        const a = sel; sel = null; a.classList.remove('sel');
        if (a.dataset.k === b.dataset.k) {
          [a, b].forEach((x) => { x.classList.add('matched'); x.disabled = true; });
          blip(true); say(a.dataset.k); left--;
          if (!left) { S.step++; S.xp += 2; store.addXP(2, 'drops'); if (!missed) S.right++; setTimeout(next, 650); }
        } else {
          missed = true; S.wrong++; blip(false);
          [a, b].forEach((x) => { x.classList.add('nope'); setTimeout(() => x.classList.remove('nope'), 420); });
          [a.dataset.k, b.dataset.k].forEach((k) => { const it = S.active.find((i) => i.w.k === k); if (it) it.miss = true; });
        }
      });
    }

    /* ---- summary ---- */
    function finish(why) {
      if (S.ended) return; S.ended = true; clearInterval(timer);
      // words still in progress count as seen, not mastered
      S.active.forEach((it) => { if (!srs(it.w.k)) { store.d.srs[it.w.k] = { box: 1, due: Date.now() + 10 * 60e3, t: Date.now() }; } });
      const st = store.d.stats = Object.assign({}, store.d.stats);
      st.dropsMin = (st.dropsMin || 0) + spent(); st.dropsSessions = (st.dropsSessions || 0) + 1;
      store.save();
      const tries = S.right + S.wrong, acc = tries ? Math.round((S.right / tries) * 100) : 100;
      const learned = S.mastered.filter((i) => !i.review), refreshed = S.mastered.filter((i) => i.review);
      const row = (w, tag) => `<li>${pic(w, 'xs')}<span lang="ky">${esc(w.k)}</span><span class="en">${esc(w.en)}</span>${tag ? `<span class="tag">${tag}</span>` : ''}</li>`;
      body.innerHTML = `<div class="drop-card summary">
        <span class="drop-tag">${why === 'done' ? 'Nothing left for now' : why === 'time' ? 'Time’s up' : 'Session ended'}</span>
        <h2>${S.mastered.length + S.known.length ? 'Bravo ! Nice work.' : 'Good start.'}</h2>
        <dl class="sum-stats"><div><dt>Learned</dt><dd>${learned.length}</dd></div><div><dt>Refreshed</dt><dd>${refreshed.length}</dd></div><div><dt>Accuracy</dt><dd>${acc}%</dd></div><div><dt>XP</dt><dd>+${S.xp}</dd></div></dl>
        ${S.mastered.length || S.known.length ? `<ul class="sum-words">${learned.map((i) => row(i.w, i.miss ? 'tricky' : '')).join('')}${refreshed.map((i) => row(i.w, 'refreshed')).join('')}${S.known.map((w) => row(w, 'known')).join('')}</ul>` : '<p class="sum-note">No word made it all the way yet. They’ll be waiting next time.</p>'}
        <p class="sum-note">${learned.length ? 'These words are now in Smart review and will come back just before you’d forget them.' : ''}</p>
        <div class="sum-actions"><button type="button" class="btn btn-ink again">Another ${minutes()} minutes</button><a class="btn btn-line" href="${opts.topic ? '#drops-' + esc(opts.topic) : '#drops'}">Done</a></div>
      </div>`;
      $('.again', body).addEventListener('click', () => start(opts));
      $('.again', body).focus({ preventScroll: true });
      onEnter = () => start(opts);
      if (S.mastered.length + S.known.length > 0) { sfx('win'); playVfx('confetti', body); }
      count.textContent = ''; bar.style.width = '0%'; toTop();
    }

    /* ---- controls ---- */
    $('.drop-x', main).addEventListener('click', () => { if (S.ended) location.hash = opts.topic ? '#drops-' + opts.topic : '#drops'; else finish('quit'); });
    $('.drop-snd', main).addEventListener('click', (e) => {
      const on = !soundOn(); setSetting('dropsSound', on); if (on) { preloadSfx(); sfx('ok'); }
      e.currentTarget.setAttribute('aria-pressed', String(on)); e.currentTarget.innerHTML = sndIcon(on);
    });
    document.onkeydown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') { $('.drop-x', main).click(); return; }
      if (e.key === 'Enter' && onEnter) { if (document.activeElement && document.activeElement.tagName === 'BUTTON' && !document.activeElement.closest('.drop-fb, .summary')) return; e.preventDefault(); onEnter(); return; }
      if (e.key === 'ArrowUp' && S.onUp && $('.drop-card.intro', body)) { e.preventDefault(); S.onUp(); return; }
      if (/^[1-5]$/.test(e.key)) { const b = $(`.dopt[data-i="${+e.key - 1}"]`, body); if (b && !b.disabled) { b.click(); return; } }
      if ($('.drop-card.spell', body) && S.keys && S.keys(e)) return;
      if (e.key === 'Backspace' && $('.drop-card.spell', body)) { const s = $$('.spell-slot .dchunk', body).pop(); if (s && !s.disabled) s.click(); return; }
      if (e.key === ' ' || e.key.toLowerCase() === 'r') { const s = $('.drop-say, .listen-big', body); if (s && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); s.click(); } }
    };

    if (!S.reviews.length && !S.fresh.length) { body.innerHTML = '<div class="drop-card"><p>Nothing to practise here yet.</p></div>'; return; }
    next();
  };
  A.TITLES.drop = 'Word drop';

  /* ----------------------- Entry points elsewhere ------------------------- */
  A.dropsPlan = quickPlan;
});
