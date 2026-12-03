/* /api/meaning?w=<word or phrase> — a suggested English meaning for a Kyrgyz word or short phrase
   that is missing from the course dictionary. The reader only asks for words it has no meaning for,
   and shows the answer as a suggestion the learner can accept.
   Source: MyMemory (free machine translation, translated.net). Results are cached for everyone in
   the kg_meanings table, so each word costs the free daily quota only once. */
'use strict';
const C = require('./_lib/core');

const WORD = /^[а-яёөүң]+(?:-[а-яёөүң]+)*(?: [а-яёөүң]+(?:-[а-яёөүң]+)*){0,5}$/;
// Free quota: about 5,000 characters a day without an email, 50,000 with one (MYMEMORY_EMAIL).
const EMAIL = process.env.MYMEMORY_EMAIL || '';
const DAILY = EMAIL ? 3000 : 400;
const SRC = 'mymemory-2'; // bump when the filtering changes: older cached answers are looked up again

async function translate(text) {
  const url = 'https://api.mymemory.translated.net/get?langpair=ky%7Cen&q=' + encodeURIComponent(text) + (EMAIL ? '&de=' + encodeURIComponent(EMAIL) : '');
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 6000);
  let j;
  try { const r = await fetch(url, { signal: ctl.signal, headers: { Accept: 'application/json' } }); if (!r.ok) throw new Error(String(r.status)); j = await r.json(); }
  catch (e) { throw new C.HttpError(502, 'The translation service isn’t answering right now.'); }
  finally { clearTimeout(t); }
  if (j.quotaFinished || /MYMEMORY WARNING|QUOTA/i.test((j.responseData || {}).translatedText || '')) throw new C.HttpError(429, 'Today’s free translations are used up. Try again tomorrow.');
  // Gather distinct candidate translations: the main answer, then the best translation-memory matches.
  // Translation memory is shared by everyone, so keep only extra answers for exactly this word or phrase,
  // short and of good quality; drop names and sentences.
  const seen = new Set(), out = [], words = text.split(' ').length, maxWords = words === 1 ? 4 : words * 2 + 2;
  const add = (s) => {
    let v = String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().replace(/[.!?]+$/, '');
    if (!v || v.length > 80 || /[а-яёөүң]/i.test(v) || v.split(' ').length > maxWords) return;
    if (/^[A-Z][a-z]+ [A-Z]/.test(v)) return; // looks like a name
    if (/^[A-Z][a-z]/.test(v) && !/^I\b/.test(v)) v = v[0].toLowerCase() + v.slice(1);
    if (seen.has(v.toLowerCase())) return;
    seen.add(v.toLowerCase()); out.push(v);
  };
  add((j.responseData || {}).translatedText);
  (j.matches || []).filter((m) => String(m.segment || '').toLowerCase().replace(/[.!?]+$/, '').trim() === text && Number(m.quality || 0) >= 70)
    .slice(0, 6).forEach((m) => add(m.translation));
  return out.slice(0, 3).join('; ');
}

module.exports = C.handler(async (req, res, q) => {
  if (req.method !== 'GET') throw new C.HttpError(405, 'Method not allowed');
  const w = String(q.w || '').toLowerCase().replace(/ё/g, 'ё').replace(/\s+/g, ' ').trim();
  if (!WORD.test(w) || w.length > 80) throw new C.HttpError(400, 'Send one Kyrgyz word or a short phrase.');
  const hit = await C.db('kg_meaning_get', { word: w });
  if (hit && !hit.stale && hit.src === SRC) return C.send(res, 200, { word: w, en: hit.en, src: 'MyMemory', cached: true }, { 'Cache-Control': 'public, max-age=86400' });
  await C.limit('meaning:' + C.ip(req), 60, 3600); // per learner
  await C.limit('meaning:all', DAILY, 86400);       // stay inside the free daily quota
  const en = await translate(w);
  await C.db('kg_meaning_put', { word: w, en, src: SRC });
  C.send(res, 200, { word: w, en, src: 'MyMemory', cached: false }, { 'Cache-Control': 'public, max-age=86400' });
});
