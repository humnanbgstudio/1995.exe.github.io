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
   p.fill("#nickname",name)
   assert p.evaluate('villager.selected===1')
   p.keyboard.press('Enter')
  p.wait_for_function('!!me')
 def client(name):
  p=b.new_page()
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.set_default_timeout(4000)
  p.goto('http://127.0.0.1:%d/'%srv.server_port)
  login(p,name,True)
  return p
 p,q=client('naru'),client('maru')
 def key(page,*keys):
  for k in keys:page.keyboard.press(k);page.wait_for_timeout(185)
 key(p,'ArrowDown')
 q.wait_for_function("s.players.some(v=>v.name==='naru'&&v.y===8)")
 key(q,'ArrowLeft')
 p.wait_for_function("s.players.some(v=>v.name==='maru'&&v.x===5)")
 key(p,'g','1');p.fill('main>input:first-of-type','maru');key(p,'Enter')
 key(q,'g','1')
 p.wait_for_function('s.party.length===2')
 with server.lock:
  for m in server.mobs:m.update(next=server.time.monotonic()+80)
  dog=server.mobs[3]
  dog.update(x=2,y=7,hp=28)
 key(p,'t','1');key(q,'t','1')
 for page in (p,q):key(page,'Shift+ArrowRight')
 key(q,'1')
 p.wait_for_function('s.mobs.find(m=>m.id===3).hp===14')
 key(p,'1')
 q.wait_for_function('me.earned===5 && s.drops.length===1')
 assert p.evaluate('me.earned===5&&s.drops.length===1')
 key(p,',',',')
 assert p.evaluate('me.coin===20 && me.shard===1 && me.owned.length===1')
 assert q.evaluate('me.coin===15 && s.drops.length===1')
 key(q,',',',')
 assert q.evaluate('me.coin===20 && me.shard===1')
 slot=p.evaluate('me.owned[0]===4?"z":me.owned[0]===6?"r":"x"')
 key(p,slot)
 q.wait_for_function("s.players.some(v=>v.name==='naru'&&v.slots.some(Boolean))")
 equipped=p.evaluate('me.slots')
 assert equipped==q.evaluate("s.players.find(v=>v.name==='naru').slots")
 key(q,'Shift+g')
 p.wait_for_function('!me.leader')
 p.reload();login(p,'naru')
 assert p.evaluate('me.slots')==equipped
 assert p.evaluate('me.shard===1&&me.coin===20')
 print('PASS independent contexts, movement, party, same target HP, XP split, private drops, duplicate pickup, remote gear, leave and login')
 assert not errors,errors
 b.close();srv.shutdown();server.db.close()
