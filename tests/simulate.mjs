// Apprenants simulés : 30 jours, une séance de chapitre + révisions par jour.
// Modèle : maîtrise par clé (0..1) qui monte à chaque exposition et s'érode avec le temps.
import { make, rngFrom } from '../js/gen.js';
import { CHAPTERS } from '../js/data.js';
import * as S from '../js/store.js';
const L = +process.argv[2] || 60, DAYS = 30;
const out = { sessions: 0, rate: [], streakErr: 0, maxErr: 0, paliers: [], known: [], lvls: [] };
for (let l = 0; l < L; l++) {
  const r = rngFrom(1000 + l), talent = 0.25 + r() * 0.5; // aptitude de départ
  const st = { version: 1, cards: {}, acc: {}, chapters: {}, log: [], masks: {}, xp: 0, streak: { n: 0, last: null } };
  const m = {}; const lastSeen = {};
  const pOk = (k, lvl, day) => { const base = m[k] ?? talent; const forget = lastSeen[k] != null ? Math.exp(-(day - lastSeen[k]) / (3 + 25 * base)) : 1; const eff = base * (0.55 + 0.45 * forget); return Math.min(0.98, Math.max(0.05, eff + 0.35 - 0.12 * (lvl - 1))); };
  let chi = 0, errRun = 0;
  for (let day = 0; day < DAYS; day++) {
    const now = new Date(Date.UTC(2026, 0, 1 + day, 17));
    const ch = CHAPTERS[chi % CHAPTERS.length].id;
    const lvl = S.level(st, ch);
    const items = [];
    for (const k of S.dueKeys(st, now).slice(0, 5)) items.push({ key: k, ch: k.split(/[.:]/)[0] });
    for (let i = 0; i < 10; i++) { const it = make(ch, rngFrom(l * 1e6 + day * 100 + i), lvl); if (it) items.push(it); }
    let ok = 0, n = 0;
    for (const it of items) {
      const keys = it.keys || [it.key];
      for (const k of keys) {
        // filet : après 2 erreurs, choix à 2 réponses au niveau 1 (le hasard donne 1 chance sur 2 de plus) ;
        // après 3 erreurs, la notion la mieux maîtrisée parmi celles déjà vues
        let kk = k, lv = lvl;
        if (errRun >= 2) lv = 1;
        if (errRun >= 3) { const seen = Object.keys(lastSeen).filter(x => m[x] != null); if (seen.length) kk = seen.reduce((a, b) => (m[b] > m[a] ? b : a)); }
        const p0 = Math.min(.98, pOk(kk, lv, day)), p = errRun >= 2 ? p0 + (1 - p0) * 0.5 : p0;
        const good = r() < p; n++; ok += good;
        m[k] = Math.min(1, (m[k] ?? talent) + (good ? 0.12 : 0.22) * (1 - (m[k] ?? talent))); lastSeen[k] = day;
        S.review(st, k, good, false, now); S.record(st, ch, good);
        errRun = good ? 0 : errRun + 1; out.maxErr = Math.max(out.maxErr, errRun); if (errRun >= 4) out.streakErr++;
      }
    }
    out.sessions++; out.rate.push(ok / n);
    const c = st.chapters[ch] || (st.chapters[ch] = { p: 0 });
    if (ok / n >= 0.8 && c.p < 5) c.p++;
    if (c.p >= 3) chi++;
  }
  out.paliers.push(Object.values(st.chapters).reduce((a, c) => a + c.p, 0));
  out.known.push(S.known(st, new Date(Date.UTC(2026, 0, 31))));
  out.lvls.push(Object.values(st.acc).map(a => a.lvl).join(''));
}
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const q = (a, p) => a.slice().sort((x, y) => x - y)[Math.floor(p * (a.length - 1))];
const first = out.rate.filter((_, i) => i % DAYS < 5), lastW = out.rate.filter((_, i) => i % DAYS >= DAYS - 5);
console.log(JSON.stringify({
  apprenants: L, séances: out.sessions,
  réussite_moyenne: +mean(out.rate).toFixed(3), réussite_p10: +q(out.rate, .1).toFixed(3), réussite_p90: +q(out.rate, .9).toFixed(3),
  part_séances_entre_70_et_95: +(out.rate.filter(x => x >= .7 && x <= .95).length / out.rate.length).toFixed(3),
  réussite_5_premiers_jours: +mean(first).toFixed(3), réussite_5_derniers_jours: +mean(lastW).toFixed(3),
  série_max_erreurs: out.maxErr, séries_de_4_erreurs_ou_plus: out.streakErr,
  paliers_moyens_en_30_jours: +mean(out.paliers).toFixed(1), cartes_acquises_moyennes: +mean(out.known).toFixed(1),
}, null, 1));
