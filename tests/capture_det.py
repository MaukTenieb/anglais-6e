# Captures déterministes (hasard et date figés, animations coupées) de 12 écrans x 3 formats.
# Usage : python3 tests/capture_det.py DOSSIER, puis python3 tests/compare.py AVANT APRES
import asyncio, json
from playwright.async_api import async_playwright
import os
SAVE=json.load(open(os.path.join(os.path.dirname(__file__), 'seed.json')))
import sys,os
OUTDIR=sys.argv[1]; os.makedirs(OUTDIR,exist_ok=True)
# STYLES=1 : relève aussi le style calculé de chaque élément (et de ::before, ::after), comparé par tests/compare_styles.py
STYLES_JS='''()=>{const out={};const els=[...document.querySelectorAll('body *')];const path=e=>{const p=[];while(e&&e!==document.body){let i=0,s=e;while(s=s.previousElementSibling)i++;p.unshift(e.tagName+':'+i);e=e.parentElement}return p.join('>')};
for(const e of els){for(const ps of [null,'::before','::after']){const c=getComputedStyle(e,ps);if(ps&&(c.content==='none'||c.content==='normal'))continue;const o={};for(let k=0;k<c.length;k++){const n=c[k];o[n]=c.getPropertyValue(n)}out[path(e)+(ps||'')]=o}}return out}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); n=0
    for name,(w,h,mob) in {'telephone':(390,844,True),'paysage':(844,390,True),'ordinateur':(1366,800,False)}.items():
      pg=await b.new_page(viewport={'width':w,'height':h},is_mobile=mob,has_touch=mob)
      await pg.add_init_script("Math.random=(()=>{let s=12345;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}})();const _D=Date;const T0=new _D('2026-11-29T10:00:00').getTime();let _t=0;Date=class extends _D{constructor(...a){super(...(a.length?a:[T0+_t]))}static now(){return T0+_t}};"); await pg.emulate_media(reduced_motion='reduce'); await pg.add_init_script("if(!sessionStorage.seeded){sessionStorage.seeded=1;localStorage.setItem('a6e.save',"+json.dumps(json.dumps(SAVE))+")}"); await pg.goto('http://localhost:8765/'); await pg.evaluate('document.fonts.ready.then(()=>1)'); await pg.reload(); await pg.evaluate('document.fonts.ready.then(()=>1)'); await pg.wait_for_timeout(800); await pg.evaluate("window.dispatchEvent(new Event('resize'))"); await pg.wait_for_timeout(300)
      async def snap(t): 
        await pg.wait_for_timeout(450); await pg.screenshot(path=f'{OUTDIR}/{name}-{t}.png', animations='disabled')
        if os.environ.get('STYLES'):
          st=await pg.evaluate(STYLES_JS); os.makedirs(f'{OUTDIR}/styles',exist_ok=True); json.dump(st,open(f'{OUTDIR}/styles/{name}-{t}.json','w'))
      await snap('01-carte')
      await pg.click('.tile >> nth=9'); await snap('02-chapitre')
      await pg.click('.act >> nth=0'); await snap('03-ecoute')
      await pg.click('.back'); await pg.click('.act >> nth=1'); await snap('04-seance')
      os_=await pg.query_selector_all('.area .opt')
      for _ in range(14):
        os_=await pg.query_selector_all('.area .opt:not(:disabled)')
        inp=await pg.query_selector('.area input')
        tk=await pg.query_selector_all('.area .bank .tok:not(:disabled)')
        if tk:
          for t in tk: await t.click()
          await pg.click('.foot .cta'); await pg.wait_for_timeout(400)
        elif inp: await inp.fill('zzz'); await inp.press('Enter'); await pg.wait_for_timeout(300)
        elif os_: await os_[-1].click(); await pg.wait_for_timeout(300)
        else:
          c=await pg.query_selector('.foot .cta:not(:disabled)')
          if c: await c.click(); await pg.wait_for_timeout(300)
          continue
        if await pg.query_selector('.sol.ko'): break
        c=await pg.query_selector('.foot .cta:not(:disabled)')
        if c: await c.click(); await pg.wait_for_timeout(300)
      await snap('05-correction')
      await pg.click('.top .back'); await pg.click('.act >> nth=4'); 
      await pg.click('.mcard >> nth=0'); await pg.click('.mcard >> nth=1'); await pg.wait_for_timeout(250)
      await snap('06-memory')
      await pg.click('.back'); await pg.click('.act >> nth=3'); await snap('07-duel-carte')
      await pg.click('.foot .cta'); await snap('08-duel')
      await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(500)
      for k,t in [(1,'09-revisions'),(2,'10-defi'),(3,'11-collection'),(4,'12-progres')]:
        await pg.click(f'.nav button >> nth={k}'); await snap(t)
    await b.close()
asyncio.run(main())
