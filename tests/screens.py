import asyncio, sys
from playwright.async_api import async_playwright
SIZES={'pc':(1366,800,False),'portrait':(390,844,True),'paysage':(844,390,True)}
import os
OUT=os.environ.get('OUT','/tmp')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for name,(w,h,mob) in SIZES.items():
      pg=await b.new_page(viewport={'width':w,'height':h},is_mobile=mob,has_touch=mob,device_scale_factor=1)
      errs=[]; pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and errs.append(m.text))
      await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(900)
      # premier lancement : écran des langues, puis français → anglais, intense, niveau 1
      await pg.screenshot(path=f'{OUT}/s-{name}-0.png')
      await pg.click('.langs .chip >> text=Français'); await pg.click('.langs .cta'); await pg.wait_for_timeout(600)
      await pg.screenshot(path=f'{OUT}/s-{name}-1.png')
      await pg.click('.tile >> nth=0'); await pg.wait_for_timeout(400); await pg.screenshot(path=f'{OUT}/s-{name}-2.png')
      await pg.click('.act >> nth=1'); await pg.wait_for_timeout(700); await pg.screenshot(path=f'{OUT}/s-{name}-3.png')
      # répondre à la première option
      o=await pg.query_selector('.opt'); 
      if o: await o.click(); await pg.wait_for_timeout(500); await pg.screenshot(path=f'{OUT}/s-{name}-4.png')
      print(name, 'erreurs:', errs[:5])
    await b.close()
asyncio.run(main())
