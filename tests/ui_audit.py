# Audit UI (skill game-ui-ux) : focus à l'ouverture, texte < 12 px, contraste < 4,5:1,
# débordements, cibles tactiles < 44 px, éléments hors écran. Écrans x 3 formats.
import asyncio, json, sys, os
from playwright.async_api import async_playwright
URL = os.environ.get('URL', 'http://localhost:8765/')
SIZES = {'pc': (1366, 800, False), 'tel': (390, 844, True), 'pay': (844, 390, True)}
JS = r"""(mob) => {
  const lum = c => { const m = c.match(/[\d.]+/g); if (!m) return null; const [r,g,b,a] = m.map(Number); if (a === 0) return null;
    const f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126*f(r) + .7152*f(g) + .0722*f(b); };
  const bgOf = el => { for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== 'none') return null; const m = s.backgroundColor.match(/[\d.]+/g); if (m && (m[3] === undefined || +m[3] > .85)) return s.backgroundColor; } return 'rgb(14,11,9)'; };
  const out = { small: [], contrast: [], overflow: [], tap: [], off: [] }; const W = innerWidth, H = innerHeight;
  const vis = e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && +s.opacity > .05; };
  for (const e of document.querySelectorAll('.screen *')) {
    if (!vis(e)) continue; const s = getComputedStyle(e), r = e.getBoundingClientRect();
    const txt = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1);
    const name = (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : e.tagName) + ' « ' + (e.textContent || '').trim().slice(0, 24) + ' »';
    if (txt && parseFloat(s.fontSize) < 12) out.small.push(name + ' ' + s.fontSize);
    if (txt) { const bg = bgOf(e), L1 = lum(s.color), L2 = bg && lum(bg); if (L1 != null && L2 != null) { const k = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05); if (k < 4.5 && parseFloat(s.fontSize) < 24) out.contrast.push(name + ' ' + k.toFixed(1)); } }
    if (txt && e.scrollWidth > e.clientWidth + 2 && s.overflow !== 'visible' && !e.closest('.tp')) out.overflow.push(name);
    const hit = (e.closest('label') || e).getBoundingClientRect();
    if (mob && e.matches('button, a, [role=button], input') && (hit.width < 40 || hit.height < 40)) out.tap.push(name + ` ${Math.round(r.width)}x${Math.round(r.height)}`);
    const scroller = (() => { for (let p = e.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll') return true; } return false; })();
    if (e.matches('button, a, input') && !scroller && (r.right > W + 1 || r.left < -1)) out.off.push(name);
  }
  const a = document.activeElement; out.focus = a && a !== document.body ? (a.className || a.tagName) : null;
  return out;
}"""
async def screens(pg):
  yield 'carte'
  await pg.click('.tile >> nth=0'); await pg.wait_for_timeout(500); yield 'chapitre'
  await pg.click('.act >> nth=0'); await pg.wait_for_timeout(500); yield 'ecoute'
  await pg.go_back(); await pg.goto(URL); await pg.wait_for_timeout(700)
  await pg.click('.tile >> nth=0'); await pg.wait_for_timeout(300); await pg.click('.act >> nth=1'); await pg.wait_for_timeout(700); yield 'seance'
  for k, n in enumerate(['revisions', 'defi', 'collection', 'progres', 'reglages']):
    await pg.goto(URL); await pg.wait_for_timeout(700); await pg.click(f'.nav button >> nth={k+1}'); await pg.wait_for_timeout(600); yield n
  # écran des langues, dans les trois langues de l'écran
  await pg.click('.langs-go'); await pg.wait_for_timeout(500); yield 'langues-fr'
  for l, k in (('English', 'en'), ('Magyar', 'hu')):
    await pg.click(f'.langs .chip >> text={l}'); await pg.wait_for_timeout(300); yield 'langues-' + k
async def main():
  seed = open(os.path.join(os.path.dirname(__file__), 'seed.json')).read()
  rep = {}; tot = 0
  async with async_playwright() as p:
    b = await p.chromium.launch()
    # deux parcours jouables : français → anglais (sauvegarde de test) et français → hongrois
    seeds = [('', seed), ('hu-', json.dumps({**json.loads(seed), 'p': 'fr-hu', 'r': 'calme', 'n': '1'}))]
    for (pre, sd), (fmt, (w, h, mob)) in [(x, y) for x in seeds for y in SIZES.items()]:
      ctx = await b.new_context(viewport={'width': w, 'height': h}, is_mobile=mob, has_touch=mob)
      fmt = pre + fmt
      if sd: await ctx.add_init_script("if(!sessionStorage.s){sessionStorage.s=1;localStorage.setItem('a6e.save'," + json.dumps(sd) + ")}")
      pg = await ctx.new_page(); await pg.goto(URL); await pg.wait_for_timeout(900)
      async for name in screens(pg):
        r = await pg.evaluate(JS, mob); r = {k: (sorted(set(v))[:8] if isinstance(v, list) else v) for k, v in r.items()}
        n = sum(len(v) for k, v in r.items() if isinstance(v, list)) + (0 if r['focus'] else 1); tot += n
        rep[f'{fmt}/{name}'] = r
      await ctx.close()
    await b.close()
  for k, r in rep.items():
    bad = {a: v for a, v in r.items() if (v if isinstance(v, list) else a == 'focus' and not v)}
    if bad: print(k, json.dumps(bad, ensure_ascii=False))
  print('défauts', tot)
asyncio.run(main())
