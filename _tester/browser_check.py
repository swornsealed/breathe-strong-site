import os
from pathlib import Path
root=Path(__file__).resolve().parents[1]
from playwright.sync_api import sync_playwright
p=sync_playwright().start()
b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))

from urllib.parse import urlparse
# Up to 780px wide the homepage shows the phone layout; wider screens keep the desktop layout.
t=b.new_page(is_mobile=True,has_touch=True,viewport={'width':390,'height':844})
errors=[]
t.on("pageerror",lambda e:errors.append(str(e)))
posted=[]
def handle(r):
 path=urlparse(r.request.url).path.lstrip('/') or 'index.html'
 if path=='api/testers':
  posted.append(r.request.post_data_json)
  return r.fulfill(status=503 if len(posted)==1 else 200,json={'accepted':len(posted)>1})
 f=(root/path).resolve()
 if not f.is_relative_to(root):return r.abort()
 if f.is_file():r.fulfill(path=f)
 else:r.abort()
t.route('**/*',handle)
t.goto('https://breathestrong.com.au/')
t.set_default_timeout(3000)
t.evaluate('document.fonts.ready')
for w,h in [(360,800),(375,667),(390,844),(412,915),(430,932),(1024,768),(1181,800),(1440,900)]:
 t.set_viewport_size({'width':w,'height':h})
 # Crossing 780px reloads the page into the other layout; let that finish.
 t.wait_for_timeout(600)
 t.wait_for_load_state()
 assert t.evaluate("!!document.querySelector('header .row')")==(w<=780)
 # Pictures further down load as they come into view, so visit the whole page first.
 t.evaluate("""async()=>{for(let y=0;y<document.body.scrollHeight;y+=400){scrollTo(0,y);await new Promise(r=>setTimeout(r,50))}await Promise.all(Array.from(document.images).map(i=>i.decode().catch(()=>{})));scrollTo(0,0)}""")
 print(w,t.evaluate("""()=>[document.body.scrollWidth,document.body.scrollHeight,(document.querySelector('header .row')||document.querySelector('header')).scrollWidth,document.querySelector('.brand').offsetHeight,Array.from(document.querySelectorAll('a[href^="#"]')).filter(a=>!document.querySelector(a.hash)).map(a=>a.hash),Array.from(document.images).filter(i=>!i.naturalWidth).map(i=>i.src)]"""))
 assert t.evaluate('document.body.scrollWidth <= innerWidth')
 assert t.evaluate('Array.from(document.images).every(i=>i.naturalWidth>0)')
 assert t.evaluate("""Array.from(document.querySelectorAll('a[href^=\"#\"]')).every(a=>document.querySelector(a.hash))""")
t.set_viewport_size({'width':390,'height':844})
t.wait_for_timeout(600)
t.wait_for_load_state()
t.emulate_media(reduced_motion='reduce')
t.locator('#menu').click()
t.locator('nav a[href="#day"]').click()
for i in range(6):
 t.locator('.controls button').last.click()
 t.locator('#shot').evaluate('i=>i.decode()')
t.locator('#play').click()
t.locator('#play').click()
t.locator('header .tester').click()
t.fill('[name=firstName]','Demo')
t.fill('[type=email]','demo@example.com')
t.check('[value=iPhone]')
t.select_option('#watch','Garmin')
t.fill('[name=watchModel]','245 Music')
t.check('[name=consent]')
t.locator('form button').click()
t.wait_for_selector('#mail')
assert 'Garmin' in t.get_attribute('#mail','href')
t.select_option('#watch','none')
t.check('[value=Android]')
t.locator('form button').click()
t.wait_for_selector('#done')
assert 'Google Play' in t.inner_text('#done') and 'watchModel' not in posted[-1]
print('Browser errors',errors)
assert not errors

b.close()
p.stop()
