from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright
from pathlib import Path
root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(channel="msedge",headless=True)
 for w,h in [(1440,960),(390,844)]:
  p=b.new_page(viewport=dict(width=w,height=h))
  p.goto((root / 'index.html').as_uri())
  p.evaluate('document.fonts.ready')
  p.screenshot(path=root / 'diseno' / 'capturas' / f'vista{w}.png',full_page=True)
  assert p.evaluate('document.body.scrollWidth')==w
  for i,j in [(0,5),(2,4),(3,1),(3,0)]:
   p.select_option('#size'+str(i),str(j))
   p.locator('article button').nth(i).click()
   p.keyboard.press('Escape')
  p.locator('article button').nth(1).click()
  p.reload()
  p.click('#basket')
  p.locator('dialog input').first.fill('300')
  p.get_by_text('Preparar cotización').click()

  msg=p.input_value('textarea')
  assert '1 kg de Clavos corrientes' in msg and '1 × Disco de corte' in msg
  for text in [msg, msg+' & despacho #2']:
   p.fill('textarea',text)
   link=urlparse(p.get_attribute('#send','href'))
   assert link.netloc=='wa.me' and link.path=='/56993447864'
   assert parse_qs(link.query)['text']==[text]
  p.locator('dialog').screenshot(path=root/'diseno'/'capturas'/f'cotizacion{w}.png')
  p.check('input[value=correo]')
  draft=urlparse(p.get_attribute('#send','href'))
  assert draft.scheme=='mailto' and draft.path=='ventas@idecol.cl'
  params=parse_qs(draft.query)
  assert 'cotización' in params['subject'][0]
  assert params['body']==[text]
  assert p.input_value('#mensaje')==text
  p.check('input[value=whatsapp]')
  assert parse_qs(urlparse(p.get_attribute('#send','href')).query)['text']==[text]
  assert p.evaluate('document.querySelector("dialog").scrollWidth <= document.querySelector("dialog").clientWidth')
  assert '300 kg de Clavos · 6″' in msg and 'Pago por' not in msg and msg.count('inoxidable')==2
  p.keyboard.press('Escape')
  p.fill('#search','inox 4.5')
  assert p.locator('#grid article').count()==1
  p.click('#more')
  assert p.locator('#grid article').count()==4



  for name in ['contacto','ayuda','servicios','inicio','catalogo']:
   p.click(f'nav a[href="#{name}"]')
   p.wait_for_selector(f'nav a[href="#{name}"][aria-current]')
   assert p.is_visible('#'+name)
   assert p.evaluate('document.body.scrollWidth')==w
  p.click('#filtros button:nth-child(2)')
  assert p.locator('#grid article').count()==2
  assert p.inner_text('#count')=='5'
  print(w,'OK')


  p.click('#basket')
  while p.locator('.line').count()>2:
   p.locator('.line button').last.click()
  p.locator('dialog input').first.fill('5')
  p.locator('dialog input').last.fill('2')
  p.get_by_text('Preparar cotización').click()
  p.locator('dialog').screenshot(path=root/'diseno'/'capturas'/f'cotizacion{w}.png')
  p.check('input[value=correo]')
  p.locator('dialog').screenshot(path=root/'diseno'/'capturas'/f'correo{w}.png')
 b.close()
