"""Run with Playwright and Chrome installed. Uses a temporary save file."""
import os, tempfile, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as w:
 os.environ['YEOUL_DB']=str(Path(tmp)/'test.db')
 import server
 srv=server.ThreadingHTTPServer(('127.0.0.1',0),server.Handler)
 threading.Thread(target=srv.serve_forever,daemon=True).start()
 b=w.chromium.launch(channel='chrome')
 errors=[]
 import secrets
 password=secrets.token_urlsafe(16)
 def login(p,name,signup=False):
  p.wait_for_function('!!backdrop')
  if signup:
   p.keyboard.press('ArrowDown');p.keyboard.press('ArrowDown')
  p.keyboard.press('Enter')
  p.fill('[name=login]',name);p.fill('[name=password]',password)
  p.check('[name=remember]')
  p.click('#account [type=submit]')
  if signup:
   p.wait_for_function('choosingLook && !me')
   p.keyboard.press('2')
   assert p.evaluate('villager.selected===1')
   p.keyboard.press('Enter')
  p.wait_for_function('!!me')
  assert p.evaluate('!choosingLook && me.look===1 && villager.selected===1')
 def page():
  p=b.new_page(viewport={'width':1280,'height':960})
  p.set_default_timeout(5500)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto('http://127.0.0.1:%d/'%srv.server_port)
  p.wait_for_function('!!backdrop')
  assert p.evaluate('titleOpen && !me')
  if not server.users:p.locator('canvas').screenshot(path='title.png')
  login(p,'tester'+str(len(server.users)),True)
  return p
 p=page()
 assert p.evaluate("accountRequest({a:'choose', look:2}).then(data=>data.look)") == 1
 def key(k):p.keyboard.press(k);p.wait_for_timeout(190)
 key('F2');p.fill('input','나루');key('Enter')
 p.locator('canvas').screenshot(path='preview.png')
 q=page()
 p.wait_for_function('s.players.length===2')
 key('Enter');p.fill('input','주막에서 보자');key('Enter')
 q.wait_for_function("logs.some(v=>v[0].includes('주막에서 보자'))")
 for k,pose in [('h','bow'),('v','wave'),(',','take')]:
  key(k)
  q.wait_for_function("s.players.some(v=>v.pose==='%s')"%pose)
 p.wait_for_function("!me.pose")
 key('Shift+,');assert p.evaluate("me.pose==='take'")
 key('Space');assert p.evaluate("!me.pose")
 key('b');assert p.evaluate('dialog.title.includes("도감")')
 key('Escape');key('2');assert p.evaluate('me.charge===3')
 key('Shift+ArrowRight');assert p.evaluate('me.x===7 && me.face===2')
 key('i');assert p.evaluate('tab===1')
 key('s');key('w');assert not p.evaluate('me.armed')
 key('w')
 key('t');key('1')
 assert p.evaluate('me.z===1')
 with server.lock:server.mobs[0].update(x=2,y=7,next=server.time.monotonic()+20)
 p.wait_for_function("s.mobs.some(m=>m.x===2&&m.y===7)")
 key('Shift+ArrowDown');key('a');assert p.evaluate("s.mobs.find(m=>m.id===0).hp===14")
 key('Shift+ArrowRight');key('1')
 key(',');assert p.evaluate("me.shard===1 && me.pose==='take' && me.reachItem")
 # Move two more monsters into range so spawning is deterministic.
 for i in [2,4]:
  with server.lock:server.mobs[i].update(x=2,y=7,next=server.time.monotonic()+20)
  key('1');key('Shift+,')
 assert p.evaluate('me.shard===3&&me.lv===1&&me.xp===12')
 key('t');key('1');key('ArrowLeft');key('ArrowLeft');key('f')
 assert p.evaluate('dialog.title')=='주모 연화'
 key('1');assert p.evaluate('me.quest && me.coin>=51')
 p.reload();login(p,"tester0");p.wait_for_function('!!me')
 assert p.evaluate("me.name==='나루'&&me.quest")
 with server.lock:
  hero=next(h for h in server.users.values() if h['name']=='나루')
  hero.update(x=5,y=7,z=2,hp=40,lv=3)
  for i,x in [(15,4),(14,6)]:
   server.mobs[i].update(x=x,y=7,hp=22 if i==15 else 30,next=server.time.monotonic()+15)
 p.wait_for_function('me.z===2')
 key('2')
 assert p.evaluate('me.hp===52 && me.shard===0 && me.charge===0 && me.book===3')
 key('Shift+ArrowRight');key('1')
 assert p.evaluate('me.book===7 && me.shard===0 && me.charge===1')
 key('b')
 p.reload();login(p,"tester0");p.wait_for_function('me?.book===7 && me.charge===1')
 # Real two-client consent, shared XP, separation and exit.
 with server.lock:hero=next(h for h in server.users.values() if h['name']=='나루')
 assert p.evaluate('me.z===2')
 key('t');key('1')
 key('t');key('3');assert p.evaluate('me.z===0')
 with server.lock:hero.update(lv=5)
 key('j');key('4');key('1');assert p.evaluate('me.job===4')
 q.keyboard.press('F2');q.fill('input','솔이');q.keyboard.press('Enter')
 q.wait_for_function("me.name==='솔이'")
 key('g');key('1');p.fill('input','솔이');key('Enter')
 q.wait_for_function('!!me.invite')
 assert not q.evaluate('me.leader')
 q.keyboard.press('g');q.keyboard.press('1')
 p.wait_for_function('s.party.length===2')
 key('t');key('1')
 q.keyboard.press('t');q.keyboard.press('1')
 q.wait_for_function('me.z===1')
 def target(i):
  with server.lock:
   server.mobs[i].update(hp=10,x=2,y=7,next=server.time.monotonic()+15)
  p.wait_for_timeout(405)
  key('1')
 with server.lock:
  hero['mp']=30
  friend=next(h for h in server.users.values() if h['name']=='솔이')
  friend.update(hp=10,x=3)
 key('3');assert q.evaluate('me.hp===38')
 before=p.evaluate('me.earned')
 target(0)
 q.wait_for_function('me.xp===0')
 assert p.evaluate('me.earned')==before+4
 p.locator('canvas').screenshot(path='party.png')
 with server.lock:friend.update(x=21)
 target(2)
 assert q.evaluate('me.xp')==0 and p.evaluate('me.earned')==before+8
 with server.lock:friend.update(x=3,z=2)
 target(4)
 assert q.evaluate('me.xp')==0
 key('Shift+g');q.wait_for_function('!me.leader')
 with server.lock:friend.update(x=3,z=1)
 target(8)
 assert q.evaluate('me.xp')==0 and p.evaluate('me.earned')==before+16
 key('t');key('1')
 with server.lock:hero['bag'][:4]=[2,0,0,1]
 key('c');key('1');assert p.evaluate('me.gear===1')
 with server.lock:hero.update(lv=5,mp=30)
 key('j');key('2');key('1');key('t');key('3')
 assert p.evaluate('me.z===3 && me.job===2')
 with server.lock:
  hero.update(x=21,y=8)
  for m in server.mobs:
   if m['z']==3:m.update(next=server.time.monotonic()+15)
 p.wait_for_timeout(380)
 p.locator('canvas').screenshot(path='cave.png')
 assert p.evaluate("s.mobs.some(m=>m.k===4)")
 p.locator('canvas').click(position={'x':784,'y':14})
 p.wait_for_function('titleOpen && !!backdrop')
 p.keyboard.press('ArrowDown');p.keyboard.press('Enter')
 assert p.input_value('[name=login]')=='tester0'
 p.keyboard.press('Escape');p.keyboard.press('ArrowUp')
 p.keyboard.press('Enter');p.fill('[name=password]',password+'oops');p.click('#account [type=submit]')
 p.wait_for_function("notice.textContent.includes('확인하세요')")
 assert p.evaluate('!me')
 p.keyboard.press('Escape')
 login(p,'tester0')
 assert p.evaluate("me.name==='나루'&&me.job===2")
 assert not errors,errors
 print('PASS: party, consent, share, range, zone, solo, heal, craft, travel, dungeon')
 print('PASS: chat, movement, direction, combat, pickup, level, quest, title, gestures, burst, auto-loot, book, reload')
 b.close();srv.shutdown();srv.server_close();server.db.close()
