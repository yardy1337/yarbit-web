import os
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [393,1366]:
  p=b.new_page(viewport=dict(width=width,height=830))
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.set_default_timeout(3000)
  p.goto(os.environ.get('YARBIT_URL','http://localhost:3000'));p.evaluate('document.fonts.ready')
  def click(action):
   p.locator('[data-action="'+action+'"]:visible').first.click()
  def submit():
   p.locator('dialog button[type=submit]').click()
  def f(name):
   return p.locator('dialog [name="'+name+'"]')
  def check():
   assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(width,p.title())
   assert not errors,errors
  assert '287' in p.inner_text('.income')
  click('period:7');p.select_option('#measure','Доходы')
  for page in [1,2,3,4,5,6,0]:
   click('go:'+str(page));check()
  click('mode');submit();assert '287' not in p.inner_text('.income')
  click('go:1');click('new')
  f('name').fill('Тест "Смета"; Сибирь')
  f('city').fill('Омск')
  f('phone').fill('8 (999) 000-00-00')
  f('stage').select_option('Оплачено')
  f('amount').fill('82500');f('task').fill('Перезвонить');f('notes').fill('Тест\nВторая строка')
  submit();check()
  p.fill('#find','7999000');assert p.locator('.company').count()==1
  click('go:3');p.locator('.tick').click()
  p.reload();assert '82' in p.inner_text('.income')
  click('go:2');click('chooseChat');submit();f('draft').fill('Тест входящего');f('type').select_option('Входящее');submit()
  assert 'Тест входящего' in p.inner_text('main')
  click('go:5')
  for fmt in ['csv','backup']:
   with p.expect_download() as dl:click(fmt)
   path=dl.value.path()
   content=path.read_bytes()
   p.set_input_files('#file',dict(name=dl.value.suggested_filename,mimeType='text/plain',buffer=content))
   p.wait_for_selector('dialog[open]')
   assert 'Совпадений — 1' in p.inner_text('dialog'),p.inner_text('dialog')
   submit()
  data=[dict(name='Пилот',contact_groups=[dict(contacts=[dict(type='phone',value='+79991234567')])])]
  p.set_input_files('#file',dict(name='test.json',mimeType='application/json',buffer=json.dumps(data).encode()))
  f('city').fill('Тверь');submit()
  assert 'Пилот' in p.inner_text('main')
  click('go:6');p.set_input_files('#photo','assets/eye.png');p.wait_for_selector('.portrait:visible')
  click('go:0');click('mode');submit();assert '287' in p.inner_text('.income')
  for w in [320,360,393,430,720,768,1024,1120,1280,1920]:
   p.set_viewport_size(dict(width=w,height=850));p.wait_for_timeout(75);check()
  print(width,'OK',errors)
  p.close()
