/* ==========================================================================
   Kyrgyztest centre (ported from the Français TCF centre)
   #ktest       hub: the exam format, a score checker, what each level asks for
   #ktest-ugu   listening (Угуу): recordings played once, as in the exam
   #ktest-oku   reading (Окуу)
   #ktest-lg    lexis and grammar (Лексика. Грамматика)
   #ktest-jaz   writing (Жазуу): level tasks, timer, sentence counter, checklists, models
   #ktest-suy   speaking (Сүйлөө): level tasks, timings, recording
   #ktest-mock  mini mock: lexis-grammar + listening + reading, timed, with an estimated level
   Format: Kyrgyztest state institution, as reported by Kaktus.media (2019, 2023) and 24.kg (Oct 2026).
   ========================================================================== */
(window.KG_PLUGINS = window.KG_PLUGINS || []).push(function (A) {
  'use strict';
  const { store, $, $$, esc, toast, shuffle } = A;
  const KG = window.KG, D = window.KTEST;
  if (!D) return;
  const LV = ['A1', 'A2', 'B1', 'B2', 'C1'];
  const PASS = 60;
  const SUB = [['lg', 'Lexis & grammar', 'Лексика. Грамматика'], ['oku', 'Reading', 'Окуу'], ['ugu', 'Listening', 'Угуу'], ['jaz', 'Writing', 'Жазуу'], ['suy', 'Speaking', 'Сүйлөө']];
  const CRUMB = '<a href="#ktest">Kyrgyztest</a>';
  const page = (title, sub, lede, crumbs) => `<header class="page-head"><div class="wrap">${crumbs ? `<div class="crumbs">${crumbs}</div>` : ''}<h1>${esc(title)}</h1>${sub ? `<div class="kgt">${esc(sub)}</div>` : ''}${lede ? `<p>${lede}</p>` : ''}</div></header>`;
  const S = () => store.d.settings;

  /* ---------------------------- Score checker ----------------------------- */
  function scoreWidget(el) {
    const saved = S().ktScores || {};
    const row = (k, en, ky) => `<div class="ncl-row"><label for="kt-${k}">${en} <span class="kt-ky" lang="ky">${ky}</span></label><input id="kt-${k}" data-k="${k}" type="number" inputmode="numeric" min="0" max="100" placeholder="0–100" value="${saved[k] != null ? esc(saved[k]) : ''}"><span class="ncl-badge" data-b="${k}">—</span></div>`;
    el.innerHTML = `<div class="panel"><h3 style="margin-top:0">Score checker</h3><p class="voice-note">Enter your subtest scores (out of 100) from Kyrgyztest or the mini mock.</p>
      ${SUB.map((s) => row(...s)).join('')}<div class="ncl-out" aria-live="polite"></div>
      <p class="voice-note">You need at least ${PASS} in every subtest: one below ${PASS} fails the whole test, and only that subtest needs retaking.</p></div>`;
    const draw = () => {
      const v = {};
      $$('input[data-k]', el).forEach((i) => { v[i.dataset.k] = i.value === '' ? null : Math.max(0, Math.min(100, Number(i.value))); });
      SUB.forEach(([k]) => { const b = $(`[data-b="${k}"]`, el), n = v[k]; b.textContent = n == null ? '—' : n >= PASS ? 'Passed' : 'Below ' + PASS; b.className = 'ncl-badge ' + (n == null ? '' : n >= PASS ? 'ok' : 'low'); });
      const known = SUB.filter(([k]) => v[k] != null), out = $('.ncl-out', el);
      if (known.length < SUB.length) out.innerHTML = '<p class="voice-note">Fill in all five to see the overall result.</p>';
      else {
        const low = SUB.filter(([k]) => v[k] < PASS);
        out.innerHTML = low.length
          ? `<p><span class="big">Not passed yet</span></p><p>Retake ${low.map((s) => `<b>${s[1].toLowerCase()}</b> (${v[s[0]]} → ${PASS})`).join(' and ')}. The other subtests count as passed.</p>`
          : `<p><span class="big">Passed</span></p><p>${PASS} or more in all five subtests.</p>`;
      }
      S().ktScores = v; store.save(true);
    };
    el.addEventListener('input', draw);
    draw();
  }

  /* -------------------------------- Timer --------------------------------- */
  const fmt = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  function timer(el, seconds, onEnd, label) {
    let left = seconds, id = null, running = false;
    el.innerHTML = `<div class="timer-wrap"><span class="voice-note">${esc(label || '')}</span><div class="timer" aria-live="off">${fmt(left)}</div><div class="timer-bar"><i style="width:100%"></i></div>
      <div class="quiz-actions"><button class="btn btn-ink btn-sm" data-tm="go">Start</button><button class="btn btn-line btn-sm" data-tm="reset">Reset</button></div></div>`;
    const disp = $('.timer', el), bar = $('.timer-bar i', el), go = $('[data-tm="go"]', el);
    const draw = () => { disp.textContent = fmt(left); disp.classList.toggle('low', left <= Math.min(60, seconds / 4)); bar.style.width = (left / seconds) * 100 + '%'; };
    const stop = () => { clearInterval(id); id = null; running = false; go.textContent = 'Start'; };
    const tick = () => { left--; draw(); if (left <= 0) { stop(); left = 0; draw(); try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch (e) { /* ignore */ } toast('Time is up!'); if (onEnd) onEnd(); } };
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-tm]'); if (!b) return;
      if (b.dataset.tm === 'go') { if (running) { stop(); go.textContent = 'Resume'; } else { running = true; go.textContent = 'Pause'; id = setInterval(tick, 1000); } }
      if (b.dataset.tm === 'reset') { stop(); left = seconds; draw(); }
    });
    window.addEventListener('hashchange', stop, { once: true });
    return { start() { if (!running) go.click(); }, stop };
  }

  /* ------------------------------ Hub page -------------------------------- */
  A.ROUTES.ktest = function () {
    const main = A.main();
    const tile = (href, glyph, title, text) => `<a class="tool" href="${href}"><span class="glyph" lang="ky">${glyph}</span><h3>${title}</h3><p>${text}</p></a>`;
    main.innerHTML = page('Kyrgyztest centre', 'Кыргызтест', 'Practice for Kyrgyzstan’s state-language test: the format, a score checker, and practice for all five subtests in the exam’s own task types.') + `<div class="wrap" style="padding:30px 0 80px">
      <div class="cols-2" style="gap:24px">
        <div>${A.BLOCK.table({ cols: ['Subtest', 'Format', 'Marked by'], rows: [['Лексика. Грамматика', 'Multiple choice, 1 answer out of 4', 'Computer'], ['Окуу · Reading', 'Multiple choice on texts, 1 out of 4', 'Computer'], ['Угуу · Listening', 'Multiple choice on recordings, 1 out of 4', 'Computer'], ['Жазуу · Writing', 'A text for your level (see below)', 'Expert raters'], ['Сүйлөө · Speaking', 'Two spoken tasks for your level', 'Expert raters']], caption: 'All five subtests are taken on a computer at a Kyrgyztest centre. Each is scored out of 100; you need ' + PASS + ' in every one to pass.' })}
          ${A.BLOCK.tip({ title: 'Who takes it', html: 'Civil servants, candidates for public office (B2 is required of presidential candidates), people applying for citizenship, and university applicants, who now take a state-language test as part of the national entrance exam.' })}</div>
        <div data-kscore></div>
      </div>
      <h2 style="margin-top:30px">Practise</h2>
      <div class="tools tools-hub">
        ${tile('#ktest-ugu', 'Угуу', 'Listening', `${D.co.length} recordings from A1 to C1, played once as in the exam, with transcripts.`)}
        ${tile('#ktest-oku', 'Окуу', 'Reading', `${D.ce.length} texts from signs to opinion pieces, with explanations.`)}
        ${tile('#ktest-lg', 'Л · Г', 'Lexis & grammar', `${D.lg.length} questions on endings, verb forms, vocabulary and proverbs.`)}
        ${tile('#ktest-jaz', 'Жазуу', 'Writing', 'The writing task for each level, with a timer, a sentence counter, checklists and model answers.')}
        ${tile('#ktest-suy', 'Сүйлөө', 'Speaking', 'The two speaking tasks for each level, with timings and recording.')}
        ${tile('#ktest-mock', 'Сынак', 'Mini mock', 'Timed lexis-grammar, listening and reading, with a score per subtest and an estimated level.')}
      </div>
      <h2 style="margin-top:30px">What each level asks for</h2>
      ${A.BLOCK.table({ cols: ['Level', 'Vocabulary', 'Writing', 'Speaking'], rows: [
        ['A1', 'About 900 words', 'Answer 10 questions in writing; write numbers as words', 'Answer everyday questions; turn statements into questions'],
        ['A2', 'About 1,300 words', 'A text of 10–12 sentences on a topic', 'Answer questions; talk for 1½–2 minutes on a topic'],
        ['B1', 'About 3,000 words', 'A text of 12–15 sentences', 'Say what a recording is about; a 1½–3 minute talk'],
        ['B2', 'About 6,000 words', 'A text of 15–18 sentences: proverbs, social topics', 'Say what a recording is about; a 1½–3 minute talk on a quality or value'],
        ['C1', 'Free command', 'A text of up to 20 sentences: proverbs, social topics', 'Say what a recording is about; a 1½–3 minute talk on a given topic']], caption: 'From Kyrgyztest, as described to Kaktus.media. Topics: A1–A2 everyday life (family, home, work, time, weather, seasons, Kyrgyzstan); B1 and above add your birthplace, profession, national traditions and social issues; B2–C1 add proverbs and ideas such as justice, responsibility and patriotism.' })}
      <h2 style="margin-top:30px">How to prepare</h2>
      <ul style="max-width:760px">
        <li><b>Know the exact sentence count for your level.</b> Writing is judged on a set number of sentences: count yours (the writing trainer does it for you).</li>
        <li><b>Learn proverbs from B2.</b> Writing and speaking topics are often a proverb to explain: its literal meaning, what it teaches, and an example from life.</li>
        <li><b>Practise listening without replays.</b> Read the question first, then listen for that one detail.</li>
        <li><b>Endings decide the lexis-grammar test.</b> Cases, possessives and verb forms make up most questions: the <a href="#cheatsheet">cheat sheet</a> has them all on one page.</li>
        <li><b>Speak in full sentences with Сиз.</b> The examiners rate fluency, accuracy and range: develop each answer to 3–5 sentences.</li>
      </ul>
      <p class="voice-note" style="margin-top:20px">All practice material here is original, written for this course in the exam’s task types. It is not official Kyrgyztest material. Check kyrgyztest.gov.kg for dates, fees and the latest rules.</p></div>`;
    scoreWidget($('[data-kscore]', main));
  };
  A.TITLES.ktest = 'Kyrgyztest centre';

  /* ------------------------ Multiple-choice sessions ----------------------- */
  function estimate(results) { // results: [{lv, ok}]: the highest level with 60%+ right, all lower levels passed too
    let best = null;
    for (const lv of LV) {
      const r = results.filter((x) => x.lv === lv); if (!r.length) continue;
      if (r.filter((x) => x.ok).length / r.length >= 0.6) best = lv; else break;
    }
    return best;
  }
  const NAME = { co: 'Listening', ce: 'Reading', lg: 'Lexis & grammar' };
  function mcqSession(main, kind, items, opts) {
    opts = opts || {};
    let i = 0, answered = false, plays = 0;
    const results = [];
    const box = $('.kt-q', main);
    const replay = () => S().ktReplay === true;
    const en = () => S().ktEn !== false;
    const show = () => {
      if (i >= items.length) return finish();
      answered = false; plays = 0;
      const it = items[i];
      const order = shuffle(it.o.map((o, k) => ({ o, k })));
      box.innerHTML = `<div class="quiz-top"><span class="count">Question ${i + 1} of ${items.length} · level ${esc(it.lv)}</span><div class="bar" style="flex:1;max-width:240px"><i style="width:${(i / items.length) * 100}%"></i></div></div>
        ${kind === 'co' ? `<div class="panel" style="text-align:center"><button class="btn btn-gold" data-play>Play the recording</button> <span class="plays">${replay() ? 'Practice mode: replays allowed' : 'Exam mode: played once'}</span></div>` : ''}
        ${kind === 'ce' ? `<div class="task-box"><div class="doc" lang="ky">${esc(it.text).replace(/\n/g, '<br>')}</div></div>` : ''}
        <div class="q" lang="ky">${esc(it.q)}</div>${it.qe && en() ? `<div class="kt-en">${esc(it.qe)}</div>` : ''}
        <div class="opts">${order.map((x, k) => `<button class="opt" data-k="${x.k}" lang="ky"><b>${'АБВГ'[k]}.</b> ${esc(x.o)}</button>`).join('')}</div>
        <div class="fb"></div>${kind === 'co' ? `<div class="transcript" lang="ky">${it.lines.map((l) => (it.lines.length > 1 ? `<b>${esc(l[0])}:</b> ` : '') + esc(l[1])).join('<br>')}</div>` : ''}`;
    };
    const finish = () => {
      const right = results.filter((r) => r.ok).length, pct = Math.round((right / results.length) * 100), est = estimate(results);
      box.innerHTML = `<div style="text-align:center"><div class="score-big">${right} / ${results.length}</div>
        <p style="font-size:1.1rem">${pct} out of 100: <b>${pct >= PASS ? 'pass mark reached' : 'below the pass mark of ' + PASS}</b>.</p>
        <p>${est ? `Estimated level on these questions: <b>${est}</b>.` : 'Not enough correct answers at A1 yet to estimate a level.'}</p>
        <p class="voice-note">A rough estimate from a short practice set, not a Kyrgyztest result.</p>
        <div class="quiz-actions" style="justify-content:center"><button class="btn btn-ink" data-again>New session</button><a class="btn btn-line" href="#ktest">Kyrgyztest centre</a></div></div>`;
      store.addXP(right * 2, 'ktest');
      const log = store.d.ktLog || (store.d.ktLog = []); log.unshift({ k: kind, t: Date.now(), right, total: results.length, est }); store.d.ktLog = log.slice(0, 50); store.save();
      if (opts.onDone) opts.onDone(pct, est);
    };
    box.addEventListener('click', (e) => {
      if (e.target.closest('[data-again]')) { A.route(); return; }
      if (e.target.closest('[data-nx]')) { i++; show(); return; }
      if (e.target.closest('[data-tr]')) { const t = $('.transcript', box); if (t) t.classList.toggle('open'); return; }
      const p = e.target.closest('[data-play]');
      if (p) {
        if (!replay() && plays >= 1) { toast('In the exam each recording is played once. Turn on practice mode to replay.'); return; }
        plays++; p.disabled = true; p.textContent = 'Playing…';
        const ok = KG.speech.sayLines(items[i].lines, () => { p.disabled = !replay(); p.textContent = replay() ? 'Play again' : 'Played'; });
        if (!ok) { p.disabled = false; p.textContent = 'Play the recording'; plays = 0; toast('No suitable voice on this device: open the transcript after answering, or see About the audio.'); }
        return;
      }
      const o = e.target.closest('.opt'); if (!o || answered) return;
      if (kind === 'co' && plays === 0 && KG.speech.available()) { toast('Play the recording first.'); return; }
      answered = true;
      const ok = o.dataset.k === '0', it = items[i];
      results.push({ lv: it.lv, ok });
      $$('.opt', box).forEach((b) => { b.disabled = true; if (b.dataset.k === '0') b.classList.add('right'); });
      if (!ok) o.classList.add('wrong');
      $('.fb', box).innerHTML = `<div class="feedback ${ok ? 'right' : 'wrong'}" role="status"><b>${ok ? 'Correct!' : 'Not quite.'}</b> ${esc(it.why || '')}</div><div class="quiz-actions"><button class="btn btn-gold" data-nx>${i + 1 < items.length ? 'Next question' : 'See my result'}</button>${kind === 'co' ? '<button class="btn btn-line" data-tr>Show transcript</button>' : ''}</div>`;
    });
    show();
  }
  // A random sample, then ordered by level: the questions get harder, as in the exam.
  const pick = (list, n) => shuffle(list).slice(0, n).sort((a, b) => LV.indexOf(a.lv) - LV.indexOf(b.lv));
  const toggles = (withReplay) => `<div class="seg" style="margin-bottom:14px">${withReplay ? `<button data-rp aria-pressed="${S().ktReplay === true}">Practice mode: allow replays</button>` : ''}<button data-en aria-pressed="${S().ktEn !== false}">Show questions in English</button></div>`;
  function bindToggles(main) {
    main.addEventListener('click', (e) => {
      if (e.target.closest('[data-rp]')) { S().ktReplay = !S().ktReplay; store.save(true); A.route(); }
      if (e.target.closest('[data-en]')) { S().ktEn = S().ktEn === false; store.save(true); A.route(); }
    });
  }
  A.ROUTES['ktest-ugu'] = function () {
    const main = A.main();
    main.innerHTML = page('Listening practice', 'Угуу', 'Read the question first, then play the recording. As in the exam, each recording is played once and the questions get harder.', CRUMB) +
      `<div class="narrow" style="padding:26px 0 80px">${toggles(true)}<div class="kt-q quiz"></div></div>`;
    bindToggles(main);
    mcqSession(main, 'co', pick(D.co, 10));
  };
  A.ROUTES['ktest-oku'] = function () {
    const main = A.main();
    main.innerHTML = page('Reading practice', 'Окуу', 'Read the question first, then find the answer in the text.', CRUMB) + `<div class="narrow" style="padding:26px 0 80px">${toggles(false)}<div class="kt-q quiz"></div></div>`;
    bindToggles(main);
    mcqSession(main, 'ce', pick(D.ce, 10));
  };
  A.ROUTES['ktest-lg'] = function () {
    const main = A.main();
    main.innerHTML = page('Lexis & grammar', 'Лексика. Грамматика', 'Choose the word or ending that fits. Most questions test cases, possessives and verb forms; from B2, idioms and proverbs too.', CRUMB) + '<div class="narrow" style="padding:26px 0 80px"><div class="kt-q quiz"></div></div>';
    mcqSession(main, 'lg', pick(D.lg, 12));
  };
  A.ROUTES['ktest-mock'] = function () {
    const main = A.main();
    const parts = [['lg', pick(D.lg, 10), 10, 'Part 1 · Lexis & grammar'], ['co', pick(D.co, 8), 12, 'Part 2 · Listening'], ['ce', pick(D.ce, 8), 15, 'Part 3 · Reading']];
    const scores = [];
    main.innerHTML = page('Mini mock', 'Сынак', 'Three timed parts: 10 lexis-grammar questions (10 minutes), 8 listening questions (12 minutes) and 8 reading questions (15 minutes). Writing and speaking are in their own trainers.', CRUMB) +
      `<div class="narrow" style="padding:26px 0 80px"><div class="kt-timer"></div><div class="kt-q quiz"></div></div>`;
    const run = (n) => {
      const [kind, items, min, label] = parts[n];
      const fresh = $('.kt-q', main).cloneNode(false); $('.kt-q', main).replaceWith(fresh);
      timer($('.kt-timer', main), min * 60, null, label).start();
      mcqSession(main, kind, items, { onDone: (pct, est) => {
        scores.push({ kind, pct, est });
        const acts = $('.kt-q .quiz-actions', main);
        if (n + 1 < parts.length) {
          const btn = document.createElement('button'); btn.className = 'btn btn-gold'; btn.textContent = 'Start ' + parts[n + 1][3].toLowerCase().replace(/^part (\d)/, 'part $1');
          acts.prepend(btn); btn.addEventListener('click', () => run(n + 1));
        } else {
          $('.kt-timer', main).innerHTML = '';
          $('.kt-q', main).insertAdjacentHTML('beforeend', `<div class="panel" style="margin-top:16px"><h3 style="margin-top:0">Mock summary</h3>
            <ul class="kt-sum">${scores.map((s) => `<li><span>${esc(NAME[s.kind])}</span><b>${s.pct} / 100</b><span class="ncl-badge ${s.pct >= PASS ? 'ok' : 'low'}">${s.pct >= PASS ? 'Passed' : 'Below ' + PASS}</span><span class="voice-note">${s.est ? 'about ' + s.est : 'below A1'}</span></li>`).join('')}</ul>
            <p class="voice-note">Rough estimates from a short set. In the real test you also need ${PASS}+ in writing and speaking.</p></div>`);
          const sc = S().ktScores || {}; scores.forEach((s) => { sc[{ lg: 'lg', co: 'ugu', ce: 'oku' }[s.kind]] = s.pct; }); S().ktScores = sc; store.save(true);
        }
      } });
    };
    run(0);
  };
  A.TITLES['ktest-ugu'] = 'Listening practice'; A.TITLES['ktest-oku'] = 'Reading practice'; A.TITLES['ktest-lg'] = 'Lexis & grammar'; A.TITLES['ktest-mock'] = 'Mini mock';

  /* -------------------------------- Writing ------------------------------- */
  const RANGE = { A2: [10, 12], B1: [12, 15], B2: [15, 18], C1: [15, 20] };
  const CHECK = {
    A1: ['Every answer is a full sentence, not one word.', 'Numbers are written as words (жыйырма сегиз, not 28).', 'The verb ending matches the person: мен … -м, биз … -быз.', 'Each sentence ends with a full stop.'],
    A2: ['10–12 sentences.', 'The verb comes at the end of each sentence.', 'Past and present are both used (иштейм, келдим).', 'Linking words: жана, бирок, анткени, ошондуктан.', 'A first sentence that names the topic and a last one that rounds it off.'],
    B1: ['12–15 sentences.', 'An introduction, a body and a conclusion.', 'Different tenses: past (-ган, -чу), present, future (-ам).', 'Your own feelings and opinion (менимче, мен үчүн…).', 'At least two longer sentences joined with -ганда, -гандыктан or -са.'],
    B2: ['15–18 sentences.', 'The proverb or topic is explained in your own words first.', 'Two arguments, each with an example from life.', 'A concession (албетте, … бирок) and a conclusion (жыйынтыктап айтканда…).', 'Varied, precise vocabulary: no word repeated over and over.'],
    C1: ['No more than 20 sentences.', 'A clear thesis in the first two sentences.', 'Several viewpoints compared, then your own position.', 'Formal style: abstract nouns (-лык, -чылык), participles and converbs.', 'A conclusion that answers the question in the title.']
  };
  const words = (s) => (s.trim() ? s.trim().split(/\s+/).length : 0);
  const sentences = (s) => s.split(/[.!?…]+(?=\s|$)/).map((x) => x.trim()).filter((x) => /[\p{L}\d]/u.test(x)).length;
  A.ROUTES['ktest-jaz'] = function () {
    const main = A.main();
    let lv = S().ktLevel || 'A2', idx = 0;
    main.innerHTML = page('Writing trainer', 'Жазуу', 'Choose your level and a topic, start the timer and write. The counter tracks sentences, which is how each level’s task is set. Drafts are saved on this device.', CRUMB) +
      `<div class="wrap" style="padding:26px 0 80px"><div class="seg">${LV.map((l) => `<button data-lv="${l}" aria-pressed="${l === lv}">${l} · ${l === 'A1' ? '10 answers' : l === 'C1' ? 'up to 20 sentences' : RANGE[l].join('–') + ' sentences'}</button>`).join('')}</div><div class="ee-box" style="margin-top:18px"></div></div>`;
    const box = $('.ee-box', main);
    const key = () => `kt-${lv}-${idx}`;
    const drafts = () => store.d.ktDrafts || (store.d.ktDrafts = {});
    const draw = () => {
      const list = D.ee[lv], p = list[idx % list.length];
      const d = drafts()[key()];
      const area = lv === 'A1'
        ? `<ol class="kt-a1">${p.qs.map((q, k) => `<li><label lang="ky">${esc(q)} ${A.sayBtn(q)}</label><input class="type-in kt-ans" data-n="${k}" lang="ky" spellcheck="false" value="${esc((d && d[k]) || '')}"></li>`).join('')}</ol>`
        : `<textarea class="type-in ee-ta" rows="14" lang="ky" placeholder="Текстиңизди бул жерге жазыңыз…" spellcheck="false">${esc(typeof d === 'string' ? d : '')}</textarea>`;
      box.innerHTML = `<div class="cols-2" style="gap:24px;align-items:start"><div>
          <div class="task-box"><b>${lv}</b> · topic ${idx % list.length + 1} of ${list.length}<p style="margin:.5em 0 0;font-family:var(--f-kg)" lang="ky">${esc(p.p)}</p></div>
          ${area}${A.keyboard()}
          <p class="kt-count"></p>
          <div class="quiz-actions"><button class="btn btn-gold" data-done>I’ve finished: check my text</button><button class="btn btn-line" data-next>Another topic</button><a class="btn btn-line" href="#community">Get it corrected in the community</a></div>
        </div><div><div class="ee-timer"></div><div class="ee-after"></div></div></div>`;
      timer($('.ee-timer', box), 30 * 60, null, 'Practice timer: 30 minutes');
      const upd = () => {
        const c = $('.kt-count', box);
        if (lv === 'A1') {
          const vals = $$('.kt-ans', box).map((x) => x.value);
          drafts()[key()] = vals;
          const done = vals.filter((x) => x.trim()).length;
          c.innerHTML = `Answered: <span class="wc ${done === 10 ? 'ok' : ''}">${done} / 10</span>`;
        } else {
          const t = $('.ee-ta', box).value, n = sentences(t), r = RANGE[lv];
          drafts()[key()] = t;
          c.innerHTML = `Sentences: <span class="wc ${n === 0 ? '' : n < r[0] || n > r[1] ? 'bad' : 'ok'}">${n}</span> <span class="voice-note">(target ${lv === 'C1' ? 'up to 20' : r.join('–')})</span> · words: ${words(t)}`;
        }
        store.save(true);
      };
      box.oninput = upd; upd();
    };
    main.addEventListener('focusin', (e) => { if (e.target.matches('.kt-ans, .ee-ta')) main._kf = e.target; });
    main.addEventListener('click', (e) => {
      const t = e.target.closest('[data-lv]'); if (t) { lv = t.dataset.lv; idx = 0; S().ktLevel = lv; store.save(true); $$('[data-lv]', main).forEach((b) => b.setAttribute('aria-pressed', String(b === t))); draw(); return; }
      if (e.target.closest('[data-next]')) { idx++; draw(); return; }
      const k = e.target.closest('[data-key]');
      if (k) { const ta = main._kf && main._kf.isConnected ? main._kf : $('.ee-ta, .kt-ans', box); const v = k.dataset.key; ta.value = v === '⌫' ? ta.value.slice(0, -1) : ta.value + v; ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus(); return; }
      if (e.target.closest('[data-done]')) {
        const p = D.ee[lv][idx % D.ee[lv].length];
        let head;
        if (lv === 'A1') {
          const vals = $$('.kt-ans', box).map((x) => x.value.trim());
          const empty = vals.filter((x) => !x).length, digits = vals.some((x) => /\d/.test(x)), short = vals.filter((x) => x && words(x) < 3).length;
          const ok = !empty && !digits && !short;
          head = `<div class="${ok ? 'tip' : 'warn'}"><div class="tag">${ok ? 'All 10 answered' : 'Check your answers'}</div><p>${[empty ? `${empty} question${empty > 1 ? 's' : ''} not answered.` : '', digits ? 'Write numbers as words, not digits.' : '', short ? `${short} answer${short > 1 ? 's are' : ' is'} very short: answer in a full sentence.` : ''].filter(Boolean).join(' ') || 'Every question has a full-sentence answer.'}</p></div>`;
          store.addXP(ok ? 10 : 4, 'writing');
        } else {
          const n = sentences($('.ee-ta', box).value), r = RANGE[lv], ok = n >= r[0] && n <= r[1];
          head = `<div class="${ok ? 'tip' : 'warn'}"><div class="tag">${ok ? 'Sentence count OK' : 'Sentence count outside the range'}</div><p>${n} sentences. ${ok ? 'Good.' : `The ${lv} task asks for ${lv === 'C1' ? 'up to 20' : r.join('–')} sentences.`}</p></div>`;
          store.addXP(ok ? 15 : 5, 'writing');
        }
        $('.ee-after', box).innerHTML = `${head}<h3>Check your text</h3><ul class="checklist">${CHECK[lv].map((c) => `<li><label><input type="checkbox"> ${esc(c)}</label></li>`).join('')}</ul>
          ${p.model ? `<h3>Model answer${lv === 'A1' ? '' : ` (${sentences(p.model)} sentences)`}</h3><div class="model" lang="ky">${esc(p.model)}</div><p class="voice-note">One possible answer. Compare the structure, not the exact words.</p>` : '<p class="voice-note">No model for this topic: see the model for topic 1, and post your text in the community for corrections.</p>'}`;
      }
    });
    draw();
  };
  A.TITLES['ktest-jaz'] = 'Writing trainer';

  /* ------------------------------- Speaking ------------------------------- */
  A.ROUTES['ktest-suy'] = function () {
    const main = A.main();
    let lv = S().ktLevel || 'A2', rec = null, chunks = [], url = null;
    main.innerHTML = page('Speaking trainer', 'Сүйлөө', 'Answer out loud as if the examiner were in front of you, using Сиз. Record yourself, then listen back with the checklist.', CRUMB) +
      `<div class="wrap" style="padding:26px 0 80px"><div class="seg">${LV.map((l) => `<button data-lv="${l}" aria-pressed="${l === lv}">${l}</button>`).join('')}</div><div class="eo-box" style="margin-top:18px"></div></div>`;
    const box = $('.eo-box', main);
    const recUI = () => `<div class="quiz-actions"><button class="btn ${rec ? 'btn-gold' : 'btn-ink'}" data-rec>${rec ? 'Stop recording' : 'Record my answer'}</button>${url ? '<button class="btn btn-line" data-play>Listen to my answer</button>' : ''}</div>`;
    const TIPS = {
      A1: ['Answer in a full sentence: Менин атым…, Мен … жашайм.', 'Use the right question word: ким, эмне, кайда, качан, канча, кандай.', 'Questions to Сиз end in -сыз / -сызбы.', 'If you don’t understand, ask: Кайталап коюңузчу?'],
      A2: ['Develop each answer: 2–3 sentences, with a reason (анткени…).', 'For the talk, plan three parts: start, details, ending.', 'Use past and present: мурда …-чумун, азыр …-м.', 'Keep going for the full 1½–2 minutes.'],
      B1: ['Retell the recording: who, where, what happened, and the main point.', 'Start the talk by naming the topic, end with your opinion.', 'Use linking words: биринчиден, андан кийин, ошондуктан, акырында.', 'Talk for at least 1½ minutes, ideally close to 3.'],
      B2: ['Define the quality in your own words first.', 'Give an example from life, a story or a proverb.', 'Say why it matters today, and when it can go too far.', 'Use complex sentences: -гандыктан, -ганына карабастан, -са да.'],
      C1: ['Summarise the recording and the speaker’s position, not just the facts.', 'Structure the talk: thesis, two or three arguments, counter-argument, conclusion.', 'Precise, formal vocabulary; avoid repeating words.', 'Finish within 3 minutes with a clear conclusion.']
    };
    const draw = () => {
      url = null;
      let html = '', t1 = 0, t2 = 0;
      if (lv === 'A1') {
        const qs = shuffle(D.eo.q).slice(0, 5), st = shuffle(D.eo.toQ).slice(0, 5);
        html = `<div class="task-box"><b>Task 1 · Answer the questions</b><ol>${qs.map((x) => `<li lang="ky" class="kt-say">${esc(x)} ${A.sayBtn(x)}</li>`).join('')}</ol></div>
          <div class="task-box"><b>Task 2 · Turn each statement into a question</b><ol>${st.map((x) => `<li lang="ky" class="kt-say">${esc(x[0])} ${A.sayBtn(x[0])} <details class="kt-ans-q"><summary>Answer</summary>${esc(x[1])}</details></li>`).join('')}</ol><p class="voice-note">Ask the question that the statement answers, e.g. Мен Бишкекте жашайм → Сиз кайда жашайсыз?</p></div>`;
      } else if (lv === 'A2') {
        const qs = shuffle(D.eo.q).slice(0, 4), topic = shuffle(D.eo.talk.A2)[0];
        html = `<div class="task-box"><b>Task 1 · Answer the questions</b><ol>${qs.map((x) => `<li lang="ky" class="kt-say">${esc(x)} ${A.sayBtn(x)}</li>`).join('')}</ol></div>
          <div class="task-box"><b>Task 2 · Talk for 1½–2 minutes</b><p class="kt-topic" lang="ky">${esc(topic)} ${A.sayBtn(topic)}</p></div><div class="eo-t2"></div>`;
        t2 = 120;
      } else {
        const rc = shuffle(D.co.filter((x) => x.lv === lv))[0];
        const raw = shuffle(D.eo.talk[lv])[0], topic = lv === 'B2' ? `«${raw}» деген түшүнүк жөнүндө баяндама жасаңыз.` : raw;
        html = `<div class="task-box"><b>Task 1 · Listen, then say what the recording is about</b><div class="quiz-actions"><button class="btn btn-gold" data-rc>Play the recording</button></div><details><summary>Transcript (after you’ve answered)</summary><p lang="ky">${rc.lines.map((l) => esc(l[1])).join('<br>')}</p></details></div><div class="eo-t1"></div>
          <div class="task-box"><b>Task 2 · A talk of 1½–3 minutes</b><p class="kt-topic" lang="ky">${esc(topic)} ${A.sayBtn(topic)}</p></div><div class="eo-t2"></div>`;
        box._rc = rc; t1 = 60; t2 = 180;
      }
      box.innerHTML = html + `<div class="eo-rec">${recUI()}</div><h3 style="margin-top:20px">Checklist</h3><ul class="checklist">${TIPS[lv].map((t) => `<li><label><input type="checkbox"> ${esc(t)}</label></li>`).join('')}</ul><div class="quiz-actions"><button class="btn btn-line" data-new>New questions</button></div>`;
      if (t1) timer($('.eo-t1', box), t1, null, 'Retelling: about 1 minute');
      if (t2) timer($('.eo-t2', box), t2, null, lv === 'A2' ? 'Talk: 1½–2 minutes' : 'Talk: 1½–3 minutes');
    };
    main.addEventListener('click', async (e) => {
      const t = e.target.closest('[data-lv]'); if (t) { if (rec) rec.stop(); lv = t.dataset.lv; S().ktLevel = lv; store.save(true); $$('[data-lv]', main).forEach((b) => b.setAttribute('aria-pressed', String(b === t))); draw(); return; }
      if (e.target.closest('[data-new]')) { if (rec) rec.stop(); draw(); return; }
      const rcb = e.target.closest('[data-rc]');
      if (rcb && box._rc) { rcb.disabled = true; rcb.textContent = 'Playing…'; if (!KG.speech.sayLines(box._rc.lines, () => { rcb.disabled = false; rcb.textContent = 'Play again'; })) { rcb.disabled = false; rcb.textContent = 'Play the recording'; toast('No suitable voice on this device: read the transcript instead.'); } return; }
      if (e.target.closest('[data-play]') && url) { new Audio(url).play(); return; }
      if (e.target.closest('[data-rec]')) {
        if (rec) { rec.stop(); return; }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          rec = new MediaRecorder(stream); chunks = [];
          rec.ondataavailable = (ev) => chunks.push(ev.data);
          rec.onstop = () => { stream.getTracks().forEach((x) => x.stop()); url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })); rec = null; $('.eo-rec', box).innerHTML = recUI(); store.addXP(8, 'speaking'); toast('Recorded. Listen back with the checklist.'); };
          rec.start(); $('.eo-rec', box).innerHTML = recUI();
          setTimeout(() => { if (rec && rec.state === 'recording') rec.stop(); }, 6 * 60 * 1000);
        } catch (err) { toast('The microphone isn’t available. Allow microphone access, or just practise out loud with the timer.'); }
      }
    });
    draw();
  };
  A.TITLES['ktest-suy'] = 'Speaking trainer';
});
