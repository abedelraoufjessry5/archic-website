import sys, json, base64, urllib.parse, subprocess, time, os
from playwright.sync_api import sync_playwright
cfgs=json.load(open(sys.argv[1]))
srv=subprocess.Popen(['python3','-m','http.server','8765','--bind','127.0.0.1'],cwd=os.path.dirname(os.path.abspath(__file__)),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1200,'height':1200})
    for c in cfgs:
        page=c.get('page','render.html'); arg=c['cfgfile'] if 'cfgfile' in c else json.dumps(c)
        pg.goto('http://127.0.0.1:8765/'+page+'#'+urllib.parse.quote(arg)); pg.reload()
        pg.wait_for_function('window.__done===true',timeout=60000)
        d=pg.evaluate('window.__png'); open(c['out'],'wb').write(base64.b64decode(d.split(',')[1])); print('ok',c['out'])
    b.close()
finally: srv.terminate()
