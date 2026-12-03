/* ==========================================================================
   Library & interactive reader (LingQ-style, with the LingQ 7 reader features)
   - Words: new (blue) → learning 1–4 (yellow) → known. Tapping a blue word saves it as a LingQ (status 1).
   - First tap: a quick popup with the meaning; second tap (or More): the full panel with ending
     analysis, your note, where you’ve seen the word before, Arabic origin and external dictionaries.
   - Phrases: common phrases are underlined; tap a word in one to see the phrase. Make your own with
     “Make a phrase” (or Shift-click the last word). Phrases in 1–4 go to review like words.
   - Listening: sentence-by-sentence audio that highlights and scrolls, speed, loop, sleep timer.
   - Pages: long texts are split into pages; finishing a page asks what to do with its blue words.
   - Themes, text size, line spacing; library search, filters, new-word counts; .txt/.srt import.
   ========================================================================== */
(window.KG_PLUGINS = window.KG_PLUGINS || []).push(function (A) {
  'use strict';
  const { store, $, $$, esc, kgSpan, sayBtn, tl, toast } = A;
  const KG = window.KG;
  const LETTERS = 'А-Яа-яЁёӨөҮүҢң';
  const TOKEN = new RegExp(`([${LETTERS}]+(?:-[${LETTERS}]+)*)`, 'g');
  const norm = (w) => String(w).toLowerCase().replace(/ё/g, 'ё').replace(/[^а-яёөүң-]/g, '').replace(/^-+|-+$/g, '');
  const STATUS = { 1: 'New-ish', 2: 'Recognised', 3: 'Familiar', 4: 'Almost known', 5: 'Known', '-1': 'Ignored' };

  /* ------------------------------ Dictionary ------------------------------ */
  const DICT = new Map();
  const addDict = (k, en, src) => {
    const key = norm(String(k).replace(/\|/g, '').replace(/-$/, ''));
    if (!key || key.includes(' ')) return;
    const list = DICT.get(key) || [];
    const clean = String(en).replace(/\[\[|\]\]/g, '').replace(/<[^>]+>/g, '');
    if (!list.some((x) => x.en === clean)) list.push({ en: clean, src });
    DICT.set(key, list);
  };
  A.LESSONS.forEach((l) => (l.blocks || []).forEach((b) => {
    if (b.t === 'vocab') b.items.forEach((v) => {
      const k = String(v[0]).replace(/[.!?]/g, '').trim();
      if (!k.includes(' ')) addDict(k, v[1], l.num);
      else k.split(/\s*[—/]\s*/).forEach((part, i, arr) => { if (!part.includes(' ') && arr.length > 1) addDict(part, String(v[1]).split(/\s*—\s*/)[i] || v[1], l.num); });
    });
  }));
  (window.READERS || []).forEach((r) => (r.glossary || []).forEach((g) => String(g[0]).split(/\s*\/\s*/).forEach((p, i, arr) => addDict(p, arr.length > 1 ? (String(g[1]).split(/\s*\/\s*/)[i] || g[1]) : g[1], 'reader'))));
  (window.READ_DRILL || []).forEach((w) => addDict(w[0], w[1], 'alphabet'));
  [['мен', 'I'], ['сен', 'you (friendly)'], ['сиз', 'you (polite)'], ['ал', 'he, she, it; that'], ['биз', 'we'], ['силер', 'you all'], ['алар', 'they'], ['бул', 'this'], ['ошол', 'that'], ['жана', 'and'], ['менен', 'with; and'], ['үчүн', 'for'], ['да', 'too, also'], ['бирок', 'but'], ['эле', 'just; was'], ['деп', 'saying (quote marker)'], ['экен', 'it turns out'], ['бол', 'be, become'], ['кыл', 'do'], ['де', 'say'], ['бер', 'give'], ['ал', 'take'], ['кел', 'come'], ['бар', 'go; there is'], ['жок', 'no; there isn’t'], ['эмес', 'not'], ['керек', 'needed'], ['абдан', 'very'], ['көп', 'many, a lot'], ['чоң', 'big'], ['жаңы', 'new'], ['жыл', 'year'], ['күн', 'day; sun'], ['адам', 'person'], ['эл', 'people, nation'], ['өлкө', 'country'], ['шаар', 'city'], ['тил', 'language'], ['иш', 'work'], ['жер', 'place, land'], ['убакыт', 'time'], ['сөз', 'word'], ['дагы', 'also; more'], ['илгери', 'long ago, in the old days'], ['хан', 'khan, ruler'], ['ошондо', 'then, at that time'], ['ошентип', 'and so, thus'], ['анан', 'then, and then'], ['эртеси', 'the next day'], ['баягы', 'that same (one mentioned before)']].forEach(([k, v]) => addDict(k, v, 'core'));
  // Bigger dictionary: Word drops picture words, then the lexicon (Wiktionary, Peace Corps manual, course lists).
  ((window.DROPS && window.DROPS.extra) || []).forEach((x) => addDict(x[0], x[1], 'Word drops'));
  const BACKV = 'аоуыяёю', VOW = 'аоуыяёюеэиөү';
  function verbStems(lemma) { // Wiktionary lists verbs as verbal nouns: иштөө → иште-, сыйлоо → сыйла-, салуу → сал-
    const b = lemma.toLowerCase(), base = b.slice(0, -2), end = b.slice(-2), out = new Set();
    let lastV = ''; for (const ch of base) if (VOW.includes(ch)) lastV = ch;
    const back = BACKV.includes(lastV);
    if (end === 'уу' || end === 'үү') { out.add(base); out.add(b.slice(0, -1)); }
    else { (back ? ['а', 'о'] : ['е', 'ө']).forEach((v) => out.add(base + v)); out.add(b.slice(0, -1)); }
    return [...out].filter((x) => x.length >= 3);
  }
  const LEX_LABEL = { wk: 'Wiktionary', pc: 'Peace Corps manual', kc: 'Кыргызча' };
  ((window.LEXICON && window.LEXICON.rows) || []).forEach(([w, en, pos, src]) => {
    const label = LEX_LABEL[String(src).split(',')[0]] || 'dictionary';
    addDict(w, en, label);
    if (pos === 'v' && /(уу|үү|оо|өө)$/.test(w) && !w.includes(' ')) verbStems(w).forEach((st) => addDict(st, en, label));
  });
  A.DICT = DICT;
  A.verbStems = verbStems;

  /* ------------------------------ Lemmatizer ------------------------------ */
  // Peel endings off the right, keep only stems found in the dictionary.
  const Av = '[аеоө]', Iv = '[ыиуү]';
  const SUF = [
    `[нтд]${Iv}н`, `[гк]${Av}`, `н${Av}`, `[нтд]${Iv}`, `[дт]${Av}`, `нд${Av}`, `[дт]${Av}н`, `нд${Av}н`, `[дт]${Av}г${Iv}`, `нд${Av}г${Iv}`,
    `[лдт]${Av}р`, `${Iv}?м`, `${Iv}?ң`, `${Iv}?ң${Iv}з`, `с${Iv}`, `${Iv}`, `${Iv}?б${Iv}з`, `${Iv}?ң${Av}р`, `${Iv}?ң${Iv}зд${Av}р`, `н`,
    `м${Iv}н`, `с${Iv}ң`, `с${Iv}з`, `[бп]${Iv}з`, `с${Iv}ң${Av}р`, `с${Iv}зд${Av}р`, `[бп]${Iv}`, `ч${Av}`, `[лдт]${Iv}к`, `[лдт]${Iv}${Iv}`, `с${Iv}з`,
    `${Av}`, `й`, `т`, `[дт]${Iv}`, `к`, `${Iv}?ш`, `[бп]${Av}`, `${Iv}?п`, `[гк]${Av}н`, `${Iv}${Iv}`, `с${Av}`, `[гк]${Iv}`, `ч${Iv}`, `${Iv}?пт${Iv}р`, `м${Av}к`, `${Av}л${Iv}`, `й${Iv}н`, `[гк]${Iv}л${Av}`, `с${Iv}н`, `${Av}р`, `[бп]${Av}с`, `ч${Iv}`, `уучу`, `үүчү`
  ].map((s) => new RegExp(`^(.{2,}?)(${s})$`));
  const expandYot = (w) => w.replace(/ю/g, 'йу').replace(/я/g, 'йа').replace(/ё/g, 'йо');
  function analyze(form) {
    const w = norm(form);
    const out = [];
    if (!w) return out;
    const seen = new Set([w]); let layer = [w];
    if (expandYot(w) !== w) { seen.add(expandYot(w)); layer.push(expandYot(w)); }
    for (let depth = 0; depth < 6 && layer.length; depth++) {
      const next = [];
      layer.forEach((cand) => SUF.forEach((re) => {
        const m = cand.match(re); if (!m) return;
        [m[1], m[1].replace(/б$/, 'п'), m[1].replace(/г$/, 'к')].forEach((st) => { if (st.length >= 2 && !seen.has(st)) { seen.add(st); next.push(st); } });
      }));
      layer = next.slice(0, 400);
    }
    seen.forEach((st) => { if (st !== w && DICT.has(st)) out.push({ stem: st, en: DICT.get(st), rest: w.length > st.length ? w.slice(st.length) : '' }); });
    out.sort((a, b) => b.stem.length - a.stem.length);
    return out.slice(0, 3);
  }
  A.analyze = analyze;


  /* ------------------------------ Word status ----------------------------- */
  const W = () => store.d.words || (store.d.words = {});
  const P = () => store.d.phrases || (store.d.phrases = {});
  const statusOf = (k) => { const e = W()[k]; return e ? e.s : 0; };
  const today = () => new Date().toISOString().slice(0, 10);
  function daily(field, n) { // LingQ-style daily activity: words read, LingQs created, words newly known
    const d = store.d.daily || (store.d.daily = {}), t = today();
    const e = d[t] || (d[t] = { r: 0, l: 0, k: 0 }); e[field] += n;
    const keys = Object.keys(d).sort(); while (keys.length > 60) delete d[keys.shift()];
  }
  function bump(was, s) { if (was === 0 && s >= 1 && s <= 4) daily('l', 1); if (was !== 5 && s === 5) daily('k', 1); }
  function setStatus(k, s, extra) {
    const was = statusOf(k);
    const e = Object.assign(W()[k] || {}, extra || {}, { s, t: Date.now() });
    W()[k] = e; bump(was, s); store.save();
  }
  function setPhrase(k, s, extra) {
    const was = P()[k] ? P()[k].s : 0;
    P()[k] = Object.assign(P()[k] || {}, extra || {}, { s, t: Date.now() }); bump(was, s); store.save();
  }
  A.wordStatus = statusOf;
  const cls = (s) => (s === 0 ? 'st-new' : s >= 1 && s <= 4 ? 'st-' + s : '');
  function wordStats() {
    let known = 0, learning = 0;
    Object.values(W()).forEach((e) => { if (e.s === 5) known++; else if (e.s >= 1 && e.s <= 4) learning++; });
    Object.values(P()).forEach((e) => { if (e.s >= 1 && e.s <= 4) learning++; });
    return { known, learning };
  }
  A.wordStats = wordStats;
  const meaningOf = (k) => { const d = DICT.get(k) || (analyze(k)[0] || {}).en; return d && d[0] && d[0].en; };

  /* --------------------- Suggested meanings (missing words) --------------------- */
  // Only for words and phrases the course dictionary has no meaning for at all. The server asks a free
  // machine-translation service (MyMemory) and caches the answer for everyone. Shown as a suggestion only.
  const SUG = new Map();
  function suggestion(text) {
    const k = String(text).toLowerCase().replace(/\s+/g, ' ').trim();
    if (SUG.has(k)) return SUG.get(k);
    const pr = fetch('/api/meaning?w=' + encodeURIComponent(k), { headers: { Accept: 'application/json' } })
      .then(async (r) => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'No suggestion right now.'); return j.en || ''; });
    SUG.set(k, pr); pr.catch(() => SUG.delete(k));
    return pr;
  }
  function mountSuggestion(box, text, onUse) {
    if (!box) return;
    if (!navigator.onLine) { box.innerHTML = '<span class="voice-note">You’re offline: add your own meaning.</span>'; return; }
    box.innerHTML = '<span class="voice-note sugg-wait">Looking for a suggested meaning…</span>';
    suggestion(text).then((en) => {
      if (!box.isConnected) return;
      box.innerHTML = en
        ? `<div class="sugg"><span class="sugg-tag">Suggestion · machine translation, may be wrong</span><b>${esc(en)}</b><button class="linkish" data-use>Use as my meaning</button></div>`
        : '<span class="voice-note">No suggestion found: add your own meaning.</span>';
      const b = $('[data-use]', box); if (b) b.addEventListener('click', (ev) => { ev.stopPropagation(); onUse(en.split(';')[0].trim()); });
    }).catch((err) => { if (box.isConnected) box.innerHTML = `<span class="voice-note">${esc(err.message)}</span>`; });
  }

  // Learning words and phrases feed the review deck (flashcards + smart review).
  A.HOOKS.extraVocab = () => {
    const lesson = { id: 'my-words', num: '★', title: 'My words', stage: { n: 'mine' } };
    const words = Object.entries(W()).filter(([, e]) => e.s >= 1 && e.s <= 4).map(([k, e]) => ({ k, en: e.m || meaningOf(k) || '(add a meaning in the reader)', mine: true, ctx: e.c, lesson }));
    const phr = Object.entries(P()).filter(([, e]) => e.s >= 1 && e.s <= 4).map(([k, e]) => ({ k: e.text || k, en: e.m || ((PHR.get(k) || [])[0] || {}).en || '(add a meaning in the reader)', mine: true, ctx: e.c, lesson }));
    return words.concat(phr);
  };

  /* ------------------------------- Phrases -------------------------------- */
  // Common phrases from the course, the stories, Word drops and the lexicon; underlined in the reader.
  const PHR = new Map();
  const phraseKey = (s) => (String(s).replace(/\|/g, '').match(TOKEN) || []).map(norm).filter(Boolean).join(' ');
  const addPhrase = (k, en, src) => {
    const key = phraseKey(k); const n = key.split(' ').length;
    if (n < 2 || n > 5) return;
    const list = PHR.get(key) || []; const clean = String(en).replace(/\[\[|\]\]/g, '').replace(/<[^>]+>/g, '');
    if (!list.some((x) => x.en === clean)) list.push({ en: clean, src });
    PHR.set(key, list);
  };
  A.LESSONS.forEach((l) => (l.blocks || []).forEach((b) => { if (b.t === 'vocab') b.items.forEach((v) => { if (/\s/.test(String(v[0]).trim()) && !/[—/]/.test(v[0])) addPhrase(v[0], v[1], 'Lesson ' + l.num); }); }));
  (window.READERS || []).forEach((r) => (r.glossary || []).forEach((g) => String(g[0]).split(/\s*\/\s*/).forEach((p, i, arr) => addPhrase(p, arr.length > 1 ? (String(g[1]).split(/\s*\/\s*/)[i] || g[1]) : g[1], 'story'))));
  ((window.DROPS && window.DROPS.extra) || []).forEach((x) => { if (/\s/.test(x[0])) addPhrase(x[0], x[1], 'Word drops'); });
  ((window.LEXICON && window.LEXICON.rows) || []).forEach(([w, en]) => { if (/\s/.test(w)) addPhrase(w, en, 'dictionary'); });
  const phraseOn = () => rd().phrases !== false;

  /* ------------------------------- Settings -------------------------------- */
  const rd = () => store.d.settings.rd || (store.d.settings.rd = {});
  const THEMES = [['light', 'Light'], ['sepia', 'Warm'], ['dark', 'Dark'], ['contrast', 'High contrast']];

  /* -------------------------------- Texts --------------------------------- */
  const LOCAL_KEY = 'kyrgyzcha-texts';
  const localTexts = () => { try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]'); } catch (e) { return []; } };
  const saveLocalTexts = (list) => { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(list)); return true; } catch (e) { toast('This device is out of space for texts.'); return false; } };
  const signed = () => A.cloud && A.cloud.user;
  async function listTexts() {
    if (signed()) { try { return (await A.cloud.api('/api/texts')).texts; } catch (e) { toast(e.message); } }
    return localTexts().map((t) => ({ id: t.id, title: t.title, level: t.level, created: t.created, len: t.text.length, local: true, text: t.text }));
  }
  async function getText(id) {
    const loc = localTexts().find((t) => t.id === id);
    if (loc) return loc;
    if (signed()) return (await A.cloud.api('/api/texts?id=' + encodeURIComponent(id))).text;
    throw new Error('Text not found on this device. Sign in to see texts from your account.');
  }
  async function saveText(t) {
    if (signed()) return (await A.cloud.api('/api/texts', { method: 'POST', body: t })).text;
    const list = localTexts(); t.id = t.id || 'l' + Date.now().toString(36); t.created = Date.now();
    list.unshift(t); if (!saveLocalTexts(list)) throw new Error('Not saved.'); return t;
  }
  async function deleteText(id) {
    const list = localTexts(); if (list.some((t) => t.id === id)) { saveLocalTexts(list.filter((t) => t.id !== id)); return; }
    if (signed()) await A.cloud.api('/api/texts?id=' + encodeURIComponent(id), { method: 'DELETE' });
  }
  // After signing in, move texts saved on this device into the account.
  document.addEventListener('kg-auth', async () => {
    const list = localTexts(); if (!list.length) return;
    let moved = 0;
    for (const t of list) { try { await A.cloud.api('/api/texts', { method: 'POST', body: t }); moved++; } catch (e) { break; } }
    if (moved === list.length) { saveLocalTexts([]); toast(`${moved} text${moved > 1 ? 's' : ''} moved into your account library.`); }
  });

  const splitSentences = (text) => String(text).replace(/\r/g, '').split(/\n\s*\n|\n/).map((p) => p.trim()).filter(Boolean).map((p) => (p.match(/[^.!?…]+[.!?…]*[»”"]?\s*/g) || [p]).map((s) => [s.trim(), null]).filter((s) => s[0]));
  const tokensIn = (s) => (s.match(TOKEN) || []).length;
  const uniqueWords = (paras) => { const set = new Set(); paras.forEach((p) => p.forEach((s) => (s[0].match(TOKEN) || []).forEach((w) => set.add(norm(w))))); set.delete(''); return set; };
  function knownPct(paras) {
    const u = uniqueWords(paras); if (!u.size) return { pct: 0, newN: 0, total: 0 };
    let known = 0, newN = 0; u.forEach((w) => { const s = statusOf(w); if (s === 5 || s === -1) known++; else if (s === 0) newN++; });
    return { pct: Math.round((known / u.size) * 100), newN, total: u.size };
  }
  // Long texts become pages of about 180 words (whole paragraphs; very long paragraphs split by sentence).
  function paginate(paras) {
    const total = paras.reduce((a, p) => a + p.reduce((b, s) => b + tokensIn(s[0]), 0), 0);
    if (total <= 260) return [paras];
    const pages = []; let cur = [], n = 0;
    const flush = () => { if (cur.length) { pages.push(cur); cur = []; n = 0; } };
    paras.forEach((p) => {
      const pn = p.reduce((b, s) => b + tokensIn(s[0]), 0);
      if (pn > 240) { let chunk = []; p.forEach((s) => { chunk.push(s); n += tokensIn(s[0]); if (n >= 180) { cur.push(chunk); chunk = []; flush(); } }); if (chunk.length) cur.push(chunk); return; }
      if (n + pn > 200 && n > 0) flush();
      cur.push(p); n += pn;
    });
    flush();
    return pages;
  }
  // Remember where you stopped in each text.
  const pos = () => store.d.rdPos || (store.d.rdPos = {});

  /* ------------------------------- Library -------------------------------- */
  const MILESTONES = [['A1', 1500], ['A2', 4000], ['B1', 9000], ['B2', 18000], ['C1', 30000]];
  function statsPanel() {
    const s = wordStats(), st = store.d.stats || {}, d = (store.d.daily || {})[today()] || { r: 0, l: 0, k: 0 };
    const next = MILESTONES.find((m) => s.known < m[1]) || MILESTONES[MILESTONES.length - 1];
    return `<div class="lib-stats"><div><b>${s.known.toLocaleString()}</b>known words</div><div><b>${s.learning.toLocaleString()}</b>LingQs you’re learning</div><div><b>${(st.wordsRead || 0).toLocaleString()}</b>words read</div><div><b>${(st.pages || 0).toLocaleString()}</b>pages finished</div>
      <div class="ms"><span>Next: about ${next[1].toLocaleString()} known words ≈ reading at ${next[0]}</span><div class="bar"><i style="width:${Math.min(100, (s.known / next[1]) * 100)}%"></i></div></div>
      <div class="lib-today"><span>Today</span> <b>${d.r.toLocaleString()}</b> words read · <b>${d.l}</b> LingQs · <b>${d.k}</b> new known words</div></div>`;
  }
  A.libraryStats = statsPanel;
  const mins = (n) => Math.max(1, Math.round(n / 110)); // reading speed of a learner, about 110 words a minute
  function card(r, href, extra) {
    const k = knownPct(r.paras), words = r.paras.reduce((a, p) => a + p.reduce((b, s) => b + tokensIn(s[0]), 0), 0);
    return `<div class="reader-card" data-lv="${esc(r.level || '')}" data-q="${esc(((r.kg || '') + ' ' + (r.title || '') + ' ' + (r.about || '') + ' ' + r.paras.map((p) => p.map((s) => s[0]).join(' ')).join(' ').slice(0, 4000)).toLowerCase())}"><a href="${href}" class="stretch"><span class="lvl" style="align-self:flex-start${r.mine ? ';background:var(--ok)' : ''}">${esc(r.level || 'Mine')}</span>${r.kg ? `<span class="kgt">${esc(r.kg)}</span>` : ''}<strong${r.mine ? ' style="font-family:var(--f-kg);font-size:1.15rem"' : ''}>${esc(r.title)}</strong>${r.about ? `<span class="voice-note">${esc(r.about)}</span>` : ''}
      ${words ? `<span class="rc-meta"><span class="rc-new">${k.newN} new word${k.newN === 1 ? '' : 's'}</span><span>${words} words · ${mins(words)} min</span></span>
      <span class="known-meter"><span class="bar"><i style="width:${k.pct}%"></i></span>${k.pct}% known</span>` : ''}</a>${extra || ''}</div>`;
  }
  A.ROUTES.library = async function library() {
    const main = A.main();
    const R = window.READERS || [];
    const tales = R.filter((r) => r.group === 'tales'), stories = R.filter((r) => r.group !== 'tales');
    const due = Object.values(W()).filter((e) => e.s >= 1 && e.s <= 4).length + Object.values(P()).filter((e) => e.s >= 1 && e.s <= 4).length;
    const last = store.d.rdLast;
    main.innerHTML = `<header class="page-head"><div class="wrap"><h1>Library</h1><div class="kgt">Китепкана</div>
      <p>Read stories, folk tales and your own texts. Tap any word to look it up. <span class="w-demo st-new">Blue</span> words are new, <span class="w-demo st-1">yellow</span> ones you’re learning, plain ones you know.</p></div></header>
      <div class="wrap" style="padding:30px 0 80px">${statsPanel()}
      <div class="lib-widgets">
        ${last ? `<a class="lib-w" href="${esc(last.href)}"><span class="lbl">Continue reading</span><b lang="ky">${esc(last.title)}</b><span class="voice-note">${last.pages > 1 ? `Page ${last.page + 1} of ${last.pages}` : 'Pick up where you left off'}</span></a>` : ''}
        <a class="lib-w" href="#cards"><span class="lbl">Review</span><b>${due} LingQ${due === 1 ? '' : 's'}</b><span class="voice-note">Words and phrases you saved, as flashcards</span></a>
        <a class="lib-w" href="#import"><span class="lbl">Import</span><b>Add a text</b><span class="voice-note">Paste text or open a .txt or subtitle file</span></a>
      </div>
      <div class="lib-tools"><input class="search lib-search" type="search" placeholder="Search the library" aria-label="Search the library"><div class="seg" data-lf>${['All', 'A1', 'A2', 'B1', 'B2', 'C1'].map((l, i) => `<button data-v="${l}" aria-pressed="${i === 0}">${l}</button>`).join('')}</div></div>
      <div class="lib-head"><h2>My texts</h2><a class="btn btn-gold btn-sm" href="#import">+ Import a text</a></div><div class="my-texts"><p class="voice-note">Loading…</p></div>
      <h2 style="margin-top:34px">Kyrgyz folk tales</h2><p class="voice-note" style="margin-top:-6px">Traditional tales retold in graded Kyrgyz for learners. Find the full stories in English in the <a href="https://open.kg/en/about-kyrgyzstan/culture/myths-and-legends/kyrgyz-tales/">open.kg collection</a>.</p>
      <div class="readers" style="padding:12px 0 0">${tales.map((r) => card(r, '#reader-' + esc(r.id))).join('')}</div>
      <h2 style="margin-top:34px">Graded stories</h2><div class="readers" style="padding:12px 0 0">${stories.map((r) => card(r, '#reader-' + esc(r.id))).join('')}</div>
      <p class="lib-none voice-note" hidden>Nothing matches that search.</p></div>`;
    let lv = 'All', q = '';
    const filter = () => {
      let shown = 0;
      $$('.reader-card', main).forEach((c) => { const ok = (lv === 'All' || c.dataset.lv === lv) && (!q || c.dataset.q.includes(q)); c.hidden = !ok; if (ok) shown++; });
      $('.lib-none', main).hidden = shown > 0;
    };
    $('.lib-search', main).addEventListener('input', (e) => { q = e.target.value.trim().toLowerCase(); filter(); });
    main.addEventListener('click', (e) => { const b = e.target.closest('[data-lf] [data-v]'); if (b) { lv = b.dataset.v; $$('[data-lf] button', main).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); filter(); } });
    const box = $('.my-texts', main);
    const list = await listTexts();
    if (A.main() !== main) return;
    box.innerHTML = list.length ? `<div class="readers" style="padding:0">${list.map((t) => card({ title: t.title, level: t.level, mine: true, paras: t.text ? splitSentences(t.text) : [] }, '#text-' + esc(t.id), `<button class="linkish del" data-del="${esc(t.id)}">Delete</button>`)).join('')}</div>`
      : `<div class="empty panel"><p><b>Your library is empty.</b> Paste a news article, song lyrics or a post (anything in Kyrgyz) and read it with word lookup.</p><a class="btn btn-ink btn-sm" href="#import">Import your first text</a></div>`;
    filter();
    box.addEventListener('click', async (e) => {
      const d = e.target.closest('[data-del]'); if (!d) return;
      if (!d.dataset.sure) { d.dataset.sure = '1'; d.textContent = 'Click again to delete'; return; }
      try { await deleteText(d.dataset.del); toast('Text deleted.'); A.route(); } catch (err) { toast(err.message); }
    });
  };
  A.ROUTES.readers = A.ROUTES.library;
  A.TITLES.library = 'Library';

  /* -------------------------------- Import -------------------------------- */
  const SAMPLE = 'Бишкек — Кыргызстандын борбору. Шаар Ала-Тоо тоолорунун этегинде жайгашкан. Бишкекте бир миллиондон ашык адам жашайт.\n\nЖайында шаар жашыл жана ысык болот. Кышында кар жаайт, бирок тоолор абдан кооз көрүнөт. Шаардын борборунда Ала-Тоо аянты бар.';
  // Subtitles (.srt / .vtt): keep the spoken lines, drop numbers, timings and tags.
  const fromSubs = (t) => t.replace(/\r/g, '').split('\n').filter((l) => l.trim() && !/^\d+$/.test(l.trim()) && !/-->/.test(l) && !/^WEBVTT/.test(l)).map((l) => l.replace(/<[^>]+>/g, '').trim()).join('\n');
  A.ROUTES.import = function importPage() {
    const main = A.main();
    main.innerHTML = `<header class="page-head"><div class="wrap"><div class="crumbs"><a href="#library">Library</a></div><h1>Import a text</h1><p>Paste any Kyrgyz text, or open a .txt or subtitle file: a news story from Azattyk, song lyrics, a Telegram post, a film’s subtitles. It becomes a lesson with tap-to-look-up words; long texts are split into pages.</p></div></header>
      <div class="narrow" style="padding:30px 0 80px"><form class="panel import-form" novalidate>
        <div class="field"><label for="im-title">Title</label><input id="im-title" type="text" maxlength="120" placeholder="e.g. Бүгүнкү жаңылыктар" style="font-family:var(--f-kg)"></div>
        <div class="field"><span class="lbl">Level (your guess)</span><div class="seg" data-seg="lvl">${['A1', 'A2', 'B1', 'B2', 'C1'].map((l, i) => `<button type="button" data-v="${l}" aria-pressed="${i === 2}">${l}</button>`).join('')}</div></div>
        <div class="field"><label for="im-src">Source link (optional)</label><input class="input" id="im-src" type="url" maxlength="300" placeholder="https://…"></div>
        <div class="field"><label for="im-text">Text</label><textarea id="im-text" rows="12" maxlength="30000" placeholder="Paste Kyrgyz text here"></textarea><div class="preview"><span class="cc">0</span> / 30,000 characters · <button type="button" class="linkish" data-sample>Try a sample text</button> · <label class="linkish im-file">Open a file<input type="file" accept=".txt,.srt,.vtt,text/plain" hidden></label></div></div>
        <div class="form-msg" role="alert"></div>
        <button class="btn btn-ink" type="submit">Save to my library</button>
        ${signed() ? '' : '<p class="voice-note" style="margin-top:12px">You’re not signed in, so this text is saved on this device only. Sign in to keep it in your account.</p>'}
      </form>
      ${A.BLOCK.tip({ title: 'Respect copyright', html: 'Imported texts are private to you: use them for your own study. Don’t paste whole books; a chapter or an article at a time works best anyway.' })}</div>`;
    let level = 'B1';
    const ta = $('#im-text'), cc = $('.cc', main);
    ta.addEventListener('input', () => { cc.textContent = ta.value.length.toLocaleString(); });
    main.addEventListener('click', (e) => {
      const b = e.target.closest('[data-seg="lvl"] [data-v]'); if (b) { level = b.dataset.v; $$('[data-seg="lvl"] button', main).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }
      if (e.target.closest('[data-sample]')) { ta.value = SAMPLE; $('#im-title').value = 'Бишкек'; cc.textContent = SAMPLE.length; }
    });
    $('.im-file input', main).addEventListener('change', (e) => {
      const f = e.target.files[0]; if (!f) return;
      if (f.size > 400000) { $('.form-msg', main).textContent = 'That file is too big: up to 400 KB.'; return; }
      const r = new FileReader();
      r.onload = () => { let t = String(r.result); if (/\.(srt|vtt)$/i.test(f.name)) t = fromSubs(t); ta.value = t.slice(0, 30000); cc.textContent = ta.value.length.toLocaleString(); if (!$('#im-title').value) $('#im-title').value = f.name.replace(/\.[^.]+$/, '').slice(0, 120); };
      r.readAsText(f);
    });
    $('.import-form', main).addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = $('.form-msg', main);
      const text = ta.value.trim();
      if (!/[а-яөүң]/i.test(text)) { msg.textContent = 'That doesn’t look like Kyrgyz (Cyrillic) text yet.'; return; }
      try { const t = await saveText({ title: $('#im-title').value.trim() || text.slice(0, 40), level, source: $('#im-src').value.trim(), text }); toast('Saved to your library.'); location.hash = '#text-' + t.id; }
      catch (err) { msg.textContent = err.message; }
    });
  };
  A.TITLES.import = 'Import a text';

  /* -------------------------------- Reader -------------------------------- */
  // Every word gets an index; known phrases are wrapped so a tap can show the whole phrase.
  function sentenceHTML(sentence) {
    const parts = String(sentence).split(TOKEN); // odd indexes are words
    const words = []; for (let i = 1; i < parts.length; i += 2) words.push(norm(parts[i]));
    const spans = []; // [startWordIdx, endWordIdx, key]
    if (phraseOn() || Object.keys(P()).length) {
      for (let i = 0; i < words.length;) {
        let hit = null;
        for (let n = Math.min(5, words.length - i); n >= 2; n--) {
          const key = words.slice(i, i + n).join(' ');
          const mine = P()[key];
          if ((mine && mine.s !== -1 && mine.s !== 5) || (phraseOn() && PHR.has(key) && !(mine && (mine.s === -1 || mine.s === 5)))) { hit = [i, i + n - 1, key]; break; }
        }
        if (hit) { spans.push(hit); i = hit[1] + 1; } else i++;
      }
    }
    let out = '', wi = 0;
    for (let i = 0; i < parts.length; i++) {
      if (i % 2 === 0) { out += esc(parts[i]); continue; }
      const sp = spans.find((x) => x[0] === wi), k = words[wi];
      if (sp) { const ps = (P()[sp[2]] || {}).s || 0; out += `<span class="ph ${ps >= 1 && ps <= 4 ? 'ph-' + ps : 'ph-new'}" data-ph="${esc(sp[2])}">`; }
      out += `<span class="w ${cls(statusOf(k))}" data-w="${esc(k)}" data-i="${wi}" tabindex="0">${esc(parts[i])}</span>`;
      if (spans.find((x) => x[1] === wi)) out += '</span>';
      wi++;
    }
    return out;
  }
  // Where else you’ve met a word: sentences in the stories and tales that contain it.
  let CTX = null;
  function contexts(key, skipId) {
    if (!CTX) { CTX = new Map(); (window.READERS || []).forEach((r) => r.paras.forEach((p) => p.forEach((s) => { new Set((s[0].match(TOKEN) || []).map(norm)).forEach((w) => { const l = CTX.get(w) || []; if (l.length < 8) l.push({ id: r.id, t: r.kg || r.title, s: s[0] }); CTX.set(w, l); }); }))); }
    return (CTX.get(key) || []).filter((x) => x.id !== skipId).slice(0, 3);
  }
  const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
  const ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>';
  const ICON_PREV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h2v14H6zM20 5v14L9 12z" fill="currentColor"/></svg>';
  const ICON_NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 5h2v14h-2zM4 5v14l11-7z" fill="currentColor"/></svg>';

  function renderReader(doc) {
    const main = A.main();
    const pages = paginate(doc.paras);
    let page = Math.min(pages.length - 1, (pos()[doc.id] || 0));
    const hasEn = doc.paras.some((p) => p.some((s) => s[1]));
    const R = rd();
    main.innerHTML = `<header class="page-head"><div class="narrow"><div class="crumbs"><a href="#library">Library</a> › ${esc(doc.level || '')}</div>
      <h1 class="kg" style="color:#fff;font-family:var(--f-kg)">${esc(doc.kg || doc.title)}</h1><p>${doc.kg ? esc(doc.title) + ': ' : ''}${esc(doc.about || '')}${doc.source ? ` <a href="${esc(/^https?:/.test(doc.source) ? doc.source : '#')}" style="color:var(--gold)">Source</a>` : ''}</p>
      <div class="meta-row">${hasEn ? '<button class="chip-btn" data-act="show-en" aria-pressed="false">Show all English</button>' : ''}<button class="chip-btn" data-r="player">Listen</button><button class="chip-btn" data-r="aa" aria-expanded="false">Aa · Reading settings</button><span class="chip-note"><span class="new-n"></span> new words on this page</span></div></div></header>
      <div class="rd-settings" hidden></div>
      <div class="reader-layout rd-theme-${esc(R.theme || 'light')}"><div class="narrow story lingq"></div><aside class="wpanel" aria-live="polite" hidden></aside></div>
      <div class="wpop" role="dialog" aria-label="Word" hidden></div>
      <div class="rd-player" hidden></div>`;
    const story = $('.story', main), panel = $('.wpanel', main), pop = $('.wpop', main), layout = $('.reader-layout', main), setBox = $('.rd-settings', main), bar = $('.rd-player', main);
    const applyLook = () => { story.style.fontSize = (store.d.settings.readSize || 1) + 'em'; story.style.setProperty('--rd-lh', R.lh || 1.85); layout.className = 'reader-layout rd-theme-' + (R.theme || 'light'); };

    /* ---- page ---- */
    const pageWords = () => uniqueWords(pages[page]);
    const pageNew = () => [...pageWords()].filter((w) => statusOf(w) === 0);
    const refreshCounts = () => { const n = pageNew().length; $('.new-n', main).textContent = n; const ft = $('.fin-text', main); if (ft) ft.textContent = n ? `${n} blue word${n > 1 ? 's' : ''} left on this page.` : 'No blue words left on this page.'; };
    function drawPage() {
      stopAudio();
      closeAll();
      story.innerHTML = pages[page].map((p) => `<div class="para">${p.map((s) => `<div class="sent2"><button class="sent-play" aria-label="Play from this sentence">${ICON_PLAY}</button>${hasEn ? `<button class="sent-en-btn" aria-label="Translate sentence">EN</button>` : ''}<span class="kg-line">${sentenceHTML(s[0])}</span>${s[1] ? `<div class="en">${esc(s[1])}</div>` : ''}</div>`).join('')}</div>`).join('') +
        `<div class="finish panel"><p><b>${page + 1 < pages.length ? 'End of the page.' : 'Done reading?'}</b> <span class="fin-text"></span></p><div class="quiz-actions">${page > 0 ? '<button class="btn btn-line" data-r="prev">Previous page</button>' : ''}<button class="btn btn-gold" data-r="finish">${page + 1 < pages.length ? 'Finish page and go on' : 'Finish'}</button></div>${pages.length > 1 ? `<p class="voice-note pg-n">Page ${page + 1} of ${pages.length}</p>` : ''}</div>
        ${page + 1 === pages.length && doc.glossary ? `<h2>Words to know</h2><div class="glossary">${doc.glossary.map((g) => `<div>${kgSpan(g[0])}: ${esc(g[1])}${A.arHint(g[0])}</div>`).join('')}</div>` : ''}
        ${page + 1 === pages.length && doc.quiz ? '<h2>Did you get it?</h2><div class="quiz"></div>' : ''}`;
      if (page + 1 === pages.length && doc.quiz) A.mountQuiz($('.quiz', story), doc.quiz, (pct) => store.addXP(pct * 10, 'reader'));
      if ($('[data-act="show-en"]', main) && $('[data-act="show-en"]', main).getAttribute('aria-pressed') === 'true') story.classList.add('show-en');
      pos()[doc.id] = page; store.d.rdLast = { href: location.hash, title: doc.kg || doc.title, page, pages: pages.length }; store.save(true);
      refreshCounts();
    }
    const repaintWord = (key) => { $$(`.w[data-w="${CSS.escape(key)}"]`, story).forEach((el) => { el.className = 'w ' + cls(statusOf(key)) + (el.classList.contains('sel') ? ' sel' : ''); }); refreshCounts(); };
    const repaintPhrases = () => { const keep = $('.w.sel', story); const sel = keep ? [keep.closest('.sent2'), keep.dataset.i] : null; $$('.sent2', story).forEach((s) => { const raw = $('.kg-line', s).textContent; $('.kg-line', s).innerHTML = sentenceHTML(raw); }); if (sel && sel[0]) { const el = $(`.w[data-i="${sel[1]}"]`, sel[0]); if (el) el.classList.add('sel'); } refreshCounts(); };

    /* ---- popup and panel ---- */
    let current = null, phraseStart = null;
    const sentenceOf = (el) => el.closest('.sent2').querySelector('.kg-line').textContent.trim();
    function closeAll() { pop.hidden = true; panel.hidden = true; document.body.classList.remove('wp-open'); $$('.w.sel, .ph.sel', story).forEach((x) => x.classList.remove('sel')); current = null; phraseStart = null; story.classList.remove('picking'); }
    function place(el) {
      if (window.innerWidth <= 900) { pop.classList.add('sheet'); pop.style.left = pop.style.top = ''; return; }
      pop.classList.remove('sheet');
      const r = el.getBoundingClientRect(), w = Math.min(340, window.innerWidth - 24);
      const op = (pop.offsetParent || document.body).getBoundingClientRect();
      pop.style.width = w + 'px';
      pop.style.left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left + r.width / 2 - w / 2)) - op.left + 'px';
      pop.style.top = r.bottom + 10 - op.top + 'px';
      requestAnimationFrame(() => { const h = pop.offsetHeight; if (r.bottom + h + 20 > window.innerHeight && r.top - h - 10 > 60) pop.style.top = r.top - h - 10 - op.top + 'px'; });
    }
    const statusBtns = (s) => `<div class="wp-status" role="group" aria-label="How well do you know it?">${[1, 2, 3, 4].map((n) => `<button data-s="${n}" aria-pressed="${s === n}" title="${STATUS[n]}">${n}</button>`).join('')}<button data-s="5" class="known" aria-pressed="${s === 5}" title="Known">✓</button><button data-s="-1" class="ign" aria-pressed="${s === -1}" title="Ignore">✕</button></div>`;
    function quick(el) { // first tap
      if (R.pauseOnLookup !== false && playing) pauseAudio();
      $$('.w.sel, .ph.sel', story).forEach((x) => x.classList.remove('sel'));
      el.classList.add('sel');
      const key = el.dataset.w, sentence = sentenceOf(el);
      if (statusOf(key) === 0 && R.auto !== false) { setStatus(key, 1, { c: sentence.slice(0, 200) }); repaintWord(key); }
      current = { kind: 'w', key, el, sentence };
      const e = W()[key] || {}, s = statusOf(key);
      const an = DICT.get(key) ? null : analyze(key)[0];
      const m = e.m || (DICT.get(key) ? DICT.get(key)[0].en : an ? an.en[0].en : '');
      const askable = !e.m && !DICT.get(key); // not in the dictionary: suggest automatically, or on request if only the ending analysis found it
      pop.innerHTML = `<div class="wpop-head"><span class="kg">${esc(el.textContent)}</span> ${sayBtn(el.textContent)}<button class="wp-close" aria-label="Close">×</button></div>
        <div class="wpop-mean">${m ? esc(m) : ''}${an ? `<div class="voice-note"><span class="kg">${esc(an.stem)}</span>${an.rest ? ` + -${esc(an.rest)}` : ''}${askable ? ' · <button class="linkish" data-sug>Not right? Get a suggestion</button>' : ''}</div>` : ''}${askable ? '<div class="sugg-box"></div>' : ''}</div>
        ${statusBtns(s)}
        <div class="wpop-acts"><button class="linkish" data-more>More</button><button class="linkish" data-mkph>Make a phrase</button></div>`;
      pop.hidden = false; place(el);
      if (window.innerWidth <= 900) document.body.classList.add('wp-open');
      const useW = (en) => { setStatus(key, statusOf(key) > 0 && statusOf(key) < 5 ? statusOf(key) : 1, { m: en, c: sentence.slice(0, 200) }); repaintWord(key); quick(el); };
      if (askable && !an) mountSuggestion($('.sugg-box', pop), key, useW);
      const sg = $('[data-sug]', pop); if (sg) sg.addEventListener('click', (ev) => { ev.stopPropagation(); sg.remove(); mountSuggestion($('.sugg-box', pop), key, useW); });
    }
    function quickPhrase(ph, el) {
      if (R.pauseOnLookup !== false && playing) pauseAudio();
      $$('.w.sel, .ph.sel', story).forEach((x) => x.classList.remove('sel'));
      ph.classList.add('sel');
      const key = ph.dataset.ph, sentence = sentenceOf(ph), mine = P()[key] || {}, s = mine.s || 0;
      const text = $$('.w', ph).map((x) => x.textContent).join(' ');
      current = { kind: 'p', key, el, ph, sentence, text };
      const m = mine.m || ((PHR.get(key) || [])[0] || {}).en;
      pop.innerHTML = `<div class="wpop-head"><span class="kg">${esc(text)}</span> ${sayBtn(text)}<button class="wp-close" aria-label="Close">×</button></div>
        <div class="wpop-tag">Phrase</div><div class="wpop-mean">${m ? esc(m) : '<div class="sugg-box"></div>'}</div>
        <label class="lbl" for="ph-note">Your meaning</label><input id="ph-note" class="type-in" value="${esc(mine.m || '')}" placeholder="What does it mean?">
        ${statusBtns(s)}
        <div class="wpop-acts"><button class="linkish" data-only>Just the word “${esc(el.textContent)}”</button></div>`;
      pop.hidden = false; place(ph);
      if (window.innerWidth <= 900) document.body.classList.add('wp-open');
      if (!m) mountSuggestion($('.sugg-box', pop), key, (en) => { setPhrase(key, (P()[key] || {}).s > 0 && P()[key].s < 5 ? P()[key].s : 1, { m: en, c: sentence.slice(0, 200), text }); repaintPhrases(); const again = $(`.ph[data-ph="${CSS.escape(key)}"]`, el.closest('.sent2')); if (again) quickPhrase(again, $('.w', again)); });
      $('#ph-note', pop).addEventListener('change', (ev) => { setPhrase(key, (P()[key] || {}).s || 1, { m: ev.target.value.trim(), c: sentence.slice(0, 200), text }); repaintPhrases(); });
    }
    function full(el) { // second tap / More
      pop.hidden = true;
      const key = el.dataset.w, sentence = sentenceOf(el);
      current = { kind: 'w', key, el, sentence };
      const e = W()[key] || {}, exact = DICT.get(key), an = exact ? [] : analyze(key), s = statusOf(key);
      const seen = contexts(key, doc.id);
      panel.hidden = false;
      panel.innerHTML = `<button class="wp-close" aria-label="Close">×</button>
        <div class="wp-word"><span class="kg">${esc(el.textContent)}</span> ${sayBtn(el.textContent)}</div>${tl(key)}
        <div class="wp-mean">${exact ? exact.map((x) => `<div>${esc(x.en)} <small class="wp-src">${esc(/^[0-9]/.test(x.src) ? 'Lesson ' + x.src : x.src)}</small></div>`).join('') : an.length ? an.map((x) => `<div class="an"><span class="kg">${esc(x.stem)}</span>${x.rest ? `<span class="m m1">-${esc(x.rest)}</span>` : ''}: ${esc(x.en[0].en)}</div>`).join('') : ''}${!exact && !e.m ? `${an.length ? '<div class="voice-note">The ending analysis is a guess. <button class="linkish" data-sug>Not right? Get a suggestion</button></div>' : ''}<div class="sugg-box"></div>` : ''}</div>
        ${A.arHint(key)}
        <label class="lbl" for="wp-note">Your meaning</label><textarea id="wp-note" rows="2" placeholder="Type a meaning or a note">${esc(e.m || '')}</textarea>
        ${statusBtns(s)}
        <p class="voice-note">${s >= 1 && s <= 4 ? 'This word is in your review deck.' : 'Choose 1–4 to add it to your review deck.'} Keys: 1–4, K = known, X = ignore, Esc = close.</p>
        <div class="wp-ctx"><div class="lbl">This sentence</div><p class="kg">${esc(sentence)}</p>
        ${e.c && e.c !== sentence.slice(0, 200) ? `<div class="lbl">Where you saved it</div><p class="kg">${esc(e.c)}</p>` : ''}
        ${seen.length ? `<div class="lbl">Seen in other stories</div>${seen.map((x) => `<p><a href="#reader-${esc(x.id)}" class="kg">${esc(x.s)}</a> <small class="wp-src">${esc(x.t)}</small></p>`).join('')}` : ''}</div>
        <div class="wp-links"><a href="https://en.wiktionary.org/wiki/${encodeURIComponent(an[0] ? an[0].stem : key)}#Kyrgyz">Wiktionary</a><a href="https://glosbe.com/ky/en/${encodeURIComponent(key)}">Glosbe</a><a href="https://translate.google.com/?sl=ky&tl=en&text=${encodeURIComponent(sentence)}">Translate sentence</a></div>`;
      const useF = (en) => { setStatus(key, statusOf(key) > 0 && statusOf(key) < 5 ? statusOf(key) : 1, { m: en, c: sentence.slice(0, 200) }); repaintWord(key); full(el); };
      if (!exact && !e.m && !an.length) mountSuggestion($('.sugg-box', panel), key, useF);
      const sgf = $('[data-sug]', panel); if (sgf) sgf.addEventListener('click', (ev) => { ev.stopPropagation(); sgf.remove(); mountSuggestion($('.sugg-box', panel), key, useF); });
      $('#wp-note', panel).addEventListener('change', (ev) => { const st = statusOf(key) || 1; setStatus(key, st > 0 ? st : 1, { m: ev.target.value.trim(), c: sentence.slice(0, 200) }); repaintWord(key); });
      if (window.innerWidth <= 900) { document.body.classList.add('wp-open'); const r = el.getBoundingClientRect(); if (r.top > window.innerHeight * 0.36 || r.top < 70) window.scrollBy({ top: r.top - window.innerHeight * 0.2, behavior: 'smooth' }); }
    }
    function choose(n) {
      if (!current) return;
      if (current.kind === 'p') { setPhrase(current.key, n, { c: current.sentence.slice(0, 200), text: current.text }); repaintPhrases(); toast(n === 5 ? 'Phrase marked as known.' : n === -1 ? 'Phrase ignored.' : 'Phrase saved as a LingQ.'); closeAll(); return; }
      setStatus(current.key, n, { c: current.sentence.slice(0, 200) });
      repaintWord(current.key);
      if (n === 5 || n === -1) { const words = $$('.w', story); const i = words.indexOf(current.el); const nx = words.slice(i + 1).find((x) => x.classList.contains('st-new') || /st-[1-4]/.test(x.className)); if (nx) { nx.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); setTimeout(() => (panel.hidden ? quick(nx) : full(nx)), 150); return; } }
      if (panel.hidden) quick(current.el); else full(current.el);
    }
    function makePhrase(a, b) {
      const s1 = a.closest('.sent2'); if (s1 !== b.closest('.sent2')) { toast('A phrase has to be inside one sentence.'); return; }
      let i = +a.dataset.i, j = +b.dataset.i; if (i > j) [i, j] = [j, i];
      if (j - i > 5) { toast('Phrases can be up to 6 words.'); return; }
      if (i === j) { toast('Tap a different word to end the phrase.'); return; }
      const ws = $$('.w', s1).filter((x) => +x.dataset.i >= i && +x.dataset.i <= j);
      const key = ws.map((x) => x.dataset.w).join(' '), text = ws.map((x) => x.textContent).join(' ');
      setPhrase(key, (P()[key] || {}).s > 0 && P()[key].s < 5 ? P()[key].s : 1, { c: sentenceOf(a).slice(0, 200), text });
      phraseStart = null; story.classList.remove('picking');
      repaintPhrases();
      const ph = $(`.ph[data-ph="${CSS.escape(key)}"]`, s1); if (ph) quickPhrase(ph, $('.w', ph));
    }

    /* ---- audio: sentence by sentence, highlighted, scrolling ---- */
    let playing = false, idx = 0, run = 0, sleepAt = 0, sleepId = null;
    const speeds = [[0.6, '0.7×'], [0.75, '0.85×'], [0.85, '1×'], [1, '1.2×']];
    const sents = () => $$('.sent2', story);
    function drawBar() {
      const n = sents().length, sp = R.speed || 0.85;
      bar.innerHTML = `<button class="pl-b" data-pl="prev" aria-label="Previous sentence">${ICON_PREV}</button><button class="pl-b pl-main" data-pl="toggle" aria-label="${playing ? 'Pause' : 'Play'}">${playing ? ICON_PAUSE : ICON_PLAY}</button><button class="pl-b" data-pl="next" aria-label="Next sentence">${ICON_NEXT}</button>
        <span class="pl-pos">${Math.min(idx + 1, n)} / ${n}</span>
        <select class="pl-sel" data-pl="speed" aria-label="Speed">${speeds.map((x) => `<option value="${x[0]}"${x[0] === sp ? ' selected' : ''}>${x[1]}</option>`).join('')}</select>
        <button class="pl-t" data-pl="loop" aria-pressed="${!!R.loop}">Loop</button>
        <select class="pl-sel" data-pl="sleep" aria-label="Sleep timer"><option value="0">Sleep timer</option>${[5, 10, 15, 30].map((m) => `<option value="${m}"${sleepAt && Math.round((sleepAt - Date.now()) / 60000) === m ? ' selected' : ''}>${m} min</option>`).join('')}</select>
        <button class="pl-b pl-x" data-pl="close" aria-label="Close player">×</button>`;
    }
    function mark() { sents().forEach((s, i) => s.classList.toggle('playing', i === idx && (playing || bar.dataset.started === '1'))); }
    function speakFrom(i) {
      const list = sents(); if (!list.length) return;
      if (i >= list.length) { if (R.loop) i = 0; else { playing = false; idx = 0; drawBar(); mark(); return; } }
      idx = Math.max(0, i); playing = true; bar.dataset.started = '1';
      const my = ++run; mark(); drawBar();
      list[idx].scrollIntoView({ block: 'center', behavior: 'smooth' });
      const ok = KG.speech.sayLines([['A', $('.kg-line', list[idx]).textContent]], (done) => { if (my !== run || !playing) return; if (done === false && !window.speechSynthesis.speaking) { /* cancelled or failed */ } speakFrom(idx + 1); }, R.speed || 0.85);
      if (!ok) { playing = false; drawBar(); toast('No suitable voice on this device: see About the audio.'); }
    }
    function pauseAudio() { playing = false; run++; try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } drawBar(); mark(); }
    function stopAudio() { pauseAudio(); idx = 0; bar.dataset.started = ''; if (sleepId) { clearTimeout(sleepId); sleepId = null; sleepAt = 0; } mark(); }
    window.addEventListener('hashchange', () => { run++; playing = false; try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } }, { once: true });

    /* ---- finishing a page: what happens to its blue words ---- */
    function finishPage() {
      const blue = pageNew();
      const done = (choice) => {
        let known = 0, saved = 0;
        blue.forEach((w) => { const c = choice[w]; if (c === 'known') { setStatus(w, 5); known++; } else if (c === 'lingq') { setStatus(w, 1); saved++; } });
        const tokens = pages[page].reduce((a, p) => a + p.reduce((b, s) => b + tokensIn(s[0]), 0), 0);
        const st = store.d.stats || (store.d.stats = {}); st.wordsRead = (st.wordsRead || 0) + tokens; st.pages = (st.pages || 0) + 1; daily('r', tokens);
        store.addXP(Math.min(60, 5 + tokens / 8), 'reading'); store.save();
        toast(`Page finished: ${tokens} words read${known ? `, ${known} marked as known` : ''}${saved ? `, ${saved} saved as LingQs` : ''}.`);
        if (page + 1 < pages.length) { page++; drawPage(); window.scrollTo({ top: story.offsetTop - 90, behavior: 'smooth' }); }
        else { pos()[doc.id] = 0; store.save(true); $$('.w', story).forEach((el) => { el.className = 'w ' + cls(statusOf(el.dataset.w)); }); refreshCounts(); const q = $('.quiz', story); if (q) q.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      };
      const pref = R.blue || 'ask';
      if (!blue.length || pref !== 'ask') { const c = {}; blue.forEach((w) => { c[w] = pref === 'leave' ? 'leave' : pref === 'lingq' ? 'lingq' : 'known'; }); done(c); return; }
      const choice = {}; blue.forEach((w) => { choice[w] = 'known'; });
      const box = $('.finish', story);
      const LBL = { known: 'Known', lingq: 'LingQ', leave: 'Leave blue' };
      box.innerHTML = `<p><b>${blue.length} blue word${blue.length > 1 ? 's' : ''} on this page.</b> Tap a word to change what happens to it.</p>
        <div class="bluelist">${blue.map((w) => `<button class="bw c-known" data-bw="${esc(w)}" lang="ky"><span>${esc(w)}</span><small>Known</small></button>`).join('')}</div>
        <div class="seg bw-all"><button data-all="known">All known</button><button data-all="lingq">All LingQs</button><button data-all="leave">Leave all blue</button></div>
        <label class="bw-rem"><input type="checkbox"> Always do this without asking (change it in Reading settings)</label>
        <div class="quiz-actions"><button class="btn btn-gold" data-bw-ok>Done</button></div>`;
      const paint = (b) => { const c = choice[b.dataset.bw]; b.className = 'bw c-' + c; $('small', b).textContent = LBL[c]; };
      box.onclick = (ev) => {
        const b = ev.target.closest('[data-bw]'); if (b) { const order = ['known', 'lingq', 'leave']; choice[b.dataset.bw] = order[(order.indexOf(choice[b.dataset.bw]) + 1) % 3]; paint(b); return; }
        const all = ev.target.closest('[data-all]'); if (all) { blue.forEach((w) => { choice[w] = all.dataset.all; }); $$('[data-bw]', box).forEach(paint); return; }
        if (ev.target.closest('[data-bw-ok]')) {
          if ($('.bw-rem input', box).checked) { const vals = new Set(Object.values(choice)); R.blue = vals.size === 1 ? [...vals][0] : 'ask'; store.save(true); }
          box.onclick = null; done(choice);
        }
      };
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    /* ---- reading settings ---- */
    function drawSettings() {
      setBox.innerHTML = `<div class="narrow rd-set-in">
        <div><span class="lbl">Theme</span><div class="seg">${THEMES.map((t) => `<button data-theme="${t[0]}" aria-pressed="${(R.theme || 'light') === t[0]}">${t[1]}</button>`).join('')}</div></div>
        <div><span class="lbl">Text size</span><div class="seg"><button data-r="smaller" aria-label="Smaller text">A−</button><button data-r="bigger" aria-label="Bigger text">A+</button></div></div>
        <div><span class="lbl">Line spacing</span><div class="seg">${[[1.6, 'Tight'], [1.85, 'Normal'], [2.2, 'Wide']].map((x) => `<button data-lh="${x[0]}" aria-pressed="${(R.lh || 1.85) === x[0]}">${x[1]}</button>`).join('')}</div></div>
        <div><span class="lbl">When I finish a page, blue words…</span><div class="seg">${[['ask', 'Ask me'], ['known', 'Become known'], ['lingq', 'Become LingQs'], ['leave', 'Stay blue']].map((x) => `<button data-blue="${x[0]}" aria-pressed="${(R.blue || 'ask') === x[0]}">${x[1]}</button>`).join('')}</div></div>
        <label><input type="checkbox" data-opt="auto" ${R.auto !== false ? 'checked' : ''}> Save a blue word as a LingQ when I tap it</label>
        <label><input type="checkbox" data-opt="phrases" ${R.phrases !== false ? 'checked' : ''}> Underline common phrases</label>
        <label><input type="checkbox" data-opt="pauseOnLookup" ${R.pauseOnLookup !== false ? 'checked' : ''}> Pause the audio when I look up a word</label></div>`;
    }

    /* ---- events ---- */
    main.addEventListener('click', (ev) => {
      const t = ev.target;
      if (t.closest('.wp-close')) { closeAll(); return; }
      const w = t.closest('.story .w');
      if (w) {
        if (phraseStart) { makePhrase(phraseStart, w); return; }
        if (ev.shiftKey && current && current.el && current.el !== w) { makePhrase(current.el, w); return; }
        const ph = w.closest('.ph'), same = current && current.el === w;
        if (ph && !same) { quickPhrase(ph, w); return; } // first tap on a word in a phrase: the phrase
        if (ph && same && current.kind === 'p') { quick(w); return; } // tap again: just the word
        if (same && current.kind === 'w' && !pop.hidden) { full(w); return; } // second tap: the full panel
        quick(w); return;
      }
      if (t.closest('[data-more]') && current) { full(current.el); return; }
      if (t.closest('[data-only]') && current) { quick(current.el); return; }
      if (t.closest('[data-mkph]') && current) { phraseStart = current.el; story.classList.add('picking'); pop.hidden = true; document.body.classList.remove('wp-open'); toast('Now tap the last word of the phrase.'); return; }
      const sb = t.closest('.wpop [data-s], .wpanel [data-s]'); if (sb) { choose(Number(sb.dataset.s)); return; }
      const en = t.closest('.sent-en-btn'); if (en) { en.parentElement.classList.toggle('open'); return; }
      const sp = t.closest('.sent-play'); if (sp) { bar.hidden = false; speakFrom(sents().indexOf(sp.closest('.sent2'))); return; }
      const pl = t.closest('[data-pl]');
      if (pl && pl.tagName === 'BUTTON') {
        const a = pl.dataset.pl;
        if (a === 'toggle') { if (playing) pauseAudio(); else speakFrom(idx); }
        if (a === 'prev') speakFrom(Math.max(0, idx - 1));
        if (a === 'next') speakFrom(idx + 1);
        if (a === 'loop') { R.loop = !R.loop; store.save(true); drawBar(); }
        if (a === 'close') { stopAudio(); bar.hidden = true; }
        return;
      }
      const r = t.closest('[data-r]');
      if (r) {
        const a = r.dataset.r;
        if (a === 'player') { bar.hidden = false; drawBar(); if (!playing) speakFrom(idx); }
        if (a === 'aa') { setBox.hidden = !setBox.hidden; r.setAttribute('aria-expanded', String(!setBox.hidden)); if (!setBox.hidden) drawSettings(); }
        if (a === 'smaller' || a === 'bigger') { const v = Math.max(0.8, Math.min(1.8, (store.d.settings.readSize || 1) + (a === 'bigger' ? 0.1 : -0.1))); store.d.settings.readSize = Math.round(v * 10) / 10; applyLook(); store.save(true); }
        if (a === 'finish') finishPage();
        if (a === 'prev' && page > 0) { page--; drawPage(); window.scrollTo({ top: story.offsetTop - 90, behavior: 'smooth' }); }
        return;
      }
      const th = t.closest('[data-theme]'); if (th) { R.theme = th.dataset.theme; store.save(true); applyLook(); drawSettings(); return; }
      const lh = t.closest('[data-lh]'); if (lh) { R.lh = +lh.dataset.lh; store.save(true); applyLook(); drawSettings(); return; }
      const bl = t.closest('[data-blue]'); if (bl) { R.blue = bl.dataset.blue; store.save(true); drawSettings(); return; }
      if (!t.closest('.wpop, .wpanel, .rd-player, .rd-settings, .finish') && current && !phraseStart) closeAll();
    });
    main.addEventListener('change', (ev) => {
      const o = ev.target.closest('[data-opt]'); if (o) { R[o.dataset.opt] = o.checked; store.save(true); if (o.dataset.opt === 'phrases') repaintPhrases(); return; }
      const sel = ev.target.closest('select[data-pl]'); if (!sel) return;
      if (sel.dataset.pl === 'speed') { R.speed = +sel.value; store.save(true); if (playing) speakFrom(idx); }
      if (sel.dataset.pl === 'sleep') {
        if (sleepId) clearTimeout(sleepId); sleepId = null; sleepAt = 0;
        const m = +sel.value; if (m) { sleepAt = Date.now() + m * 60000; sleepId = setTimeout(() => { pauseAudio(); sleepAt = 0; drawBar(); toast('Sleep timer: audio paused.'); }, m * 60000); toast(`Audio will stop in ${m} minutes.`); }
      }
    });
    main.addEventListener('keydown', (ev) => {
      if (ev.target.closest('textarea, input, select')) return;
      if (ev.key === 'Enter' && ev.target.classList.contains('w')) { ev.target.click(); return; }
      if (ev.key === ' ' && !bar.hidden) { ev.preventDefault(); if (playing) pauseAudio(); else speakFrom(idx); return; }
      if (!current) return;
      if ('1234'.includes(ev.key)) choose(Number(ev.key));
      else if (ev.key.toLowerCase() === 'k') choose(5);
      else if (ev.key.toLowerCase() === 'x') choose(-1);
      else if (ev.key === 'Escape') closeAll();
    });
    window.addEventListener('resize', () => { if (current && !pop.hidden) place(current.ph || current.el); });
    applyLook();
    drawPage();
  }

  A.PREFIXES.push(['reader-', (id) => {
    const r = (window.READERS || []).find((x) => x.id === id);
    if (!r) { A.main().innerHTML = '<div class="narrow empty"><h1>Story not found</h1><p><a href="#library">Back to the library</a></p></div>'; return; }
    renderReader(r);
  }]);
  A.PREFIXES.push(['text-', async (id) => {
    const main = A.main();
    main.innerHTML = '<div class="narrow empty"><p>Opening your text…</p></div>';
    try {
      const t = await getText(id);
      if (A.main() !== main) return;
      renderReader({ id: 'text-' + t.id, title: t.title, level: t.level, about: 'From your library', source: t.source, paras: splitSentences(t.text) });
    } catch (e) { main.innerHTML = `<div class="narrow empty"><h1>Couldn’t open that text</h1><p>${esc(e.message)} <a href="#library">Back to the library</a></p></div>`; }
  }]);
});
