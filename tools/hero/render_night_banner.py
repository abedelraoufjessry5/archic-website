import asyncio, sys, subprocess, time, math, json
from playwright.async_api import async_playwright
PORT = 8801
VIEWS = [('front', 0.4, 9.0, 0, 2.6, -1), ('left', -9.5, 7.5, -1, 2.4, -3), ('right', 10.0, 7.0, 0.5, 2.4, -3), ('wide', -3.5, 11.5, 0.5, 2.4, -2)]
INSTALL = r'''async () => { const P = window.__planner, V = (x,y,z) => P.cam.position.clone().set(x,y,z), CE = 2.95;
  const go = async (s,k,h) => { try { if (P.slotFor(k,h)) await P.install(s,k,h); } catch(e) {} };
  const C = (room,x,z,y) => ({kind:'ceiling',room,p:V(x,y||P.R?.CEIL||CE,z)});
  for (const [x,z] of [[-8.3,-0.6],[-8.3,-4.9],[-2.7,-0.6],[-2.7,-4.9]]) await go('01889_white-gimbal-downlight-10w-3cct-archi-label','down',C('salon',x,z));
  await go('01699_black-aluminium-profile-opal-cover','linear',C('salon',-5.5,-0.95));
  for (const [x,z] of [[3.6,-1.6],[3.6,-3.9],[6.4,-1.6],[6.4,-3.9]]) await go('01889_white-gimbal-downlight-10w-3cct-archi-label','down',C('master',x,z));
  for (const z of [-1.5,-3.5]) await go('FR047_08453','down',C('hall',0,z));
  for (const x of [-8.7,-7.3,-5.9,-4.5,-3.1,2.6,4.0,5.4,6.8,8.2]) await go('OM031_01638','facade',{kind:'ground',room:'outdoor',p:V(x,0.03,0.6)});
  for (const x of [-2.2,2.2]) await go('DL006B_01554','down',{kind:'ceiling',room:'outdoor',p:V(x,3.15,1.35)});
  for (const x of [-1.15]) await go('01946_oval-black-wall-light-side-junction-box-12w','wallOut',{kind:'wall',room:'outdoor',p:V(x,2.3,0.25),n:V(0,0,1),face:{ext:true,horiz:true}});
  for (const [x,z,nx] of [[-9.25,-3.0,-1],[9.25,-3.0,1]]) await go('OM032_01642','facade',{kind:'wall',room:'outdoor',p:V(x,2.6,z),n:V(nx,0,0),face:{ext:true,horiz:false}});
  for (const z of [-1.2,-4.0,-7.0,-10.0]) { await go('OM031_01638','facade',{kind:'ground',room:'outdoor',p:V(-9.75,0.03,z)}); await go('OM031_01638','facade',{kind:'ground',room:'outdoor',p:V(9.75,0.03,z)}); }
  return P.placed().length; }'''
async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd='/tmp/ptest', stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
            pg = await b.new_page(viewport={'width': 1920, 'height': 820}); logs=[]
            pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html?lang=ar&t=night&at=gate')
            await pg.wait_for_function('window.__planner && !document.getElementById("load")', timeout=240000)
            await pg.add_style_tag(content='body *{visibility:hidden!important} canvas{visibility:visible!important}')
            print('placed', await pg.evaluate(INSTALL))
            await pg.wait_for_timeout(4000)
            import os; os.makedirs('/home/claude/ptest/hero', exist_ok=True)
            for name, x, z, tx, ty, tz in VIEWS:
                dx, dz = tx - x, tz - z; d = math.hypot(dx, dz); rx, rz = -dz / d, dx / d   # screen-right on the ground
                for side, k in (('ar', 0.30), ('en', -0.30)):          # Arabic: text on the right, so the house sits left; English: the other way
                    ax, az = tx + rx * k * d, tz + rz * k * d
                    yaw = math.atan2(-(ax - x), -(az - z)); pitch = math.atan2(ty - 1.6, math.hypot(ax - x, az - z)) * 0.6
                    await pg.evaluate(f'window.__planner.teleport({x},{z},{yaw},{pitch})')
                    await pg.wait_for_timeout(3500)
                    await pg.screenshot(path=f'/home/claude/ptest/hero/{name}-{side}.png', type='png'); print('shot', name, side)
            print(logs[-5:]); await b.close()
    finally: srv.terminate()
asyncio.run(main())
