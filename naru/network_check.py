"""Run with Playwright and Chrome installed. Uses a temporary save file."""
import os, tempfile, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as w:
 os.environ['YEOUL_DB']=str(Path(tmp)/'test.db')
 import server
 import time
 stamp=time.monotonic()
 trace=[]
 def trace_event(stage):
  trace.append((stage,round(time.monotonic()-stamp,3)))
 class Handler(server.Handler):
  def do_POST(self):
   if self.path!='/account':return super().do_POST()
   trace_event('received')
   try:super().do_POST()
   finally:trace_event('replied')
 srv=server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
 threading.Thread(target=srv.serve_forever,daemon=True).start()
 use_stream=os.getenv('CHECK_STREAM')=='1'
 if use_stream:
  import stream,asyncio
  ready=threading.Event()
  async def serve():
   global port
   async with stream.listener(server,0,'http://127.0.0.1:%d'%srv.server_port) as listener:
    port=listener.sockets[0].getsockname()[1]
    ready.set()
    await asyncio.Future()
  threading.Thread(target=lambda:asyncio.run(serve()),daemon=True).start()
  assert ready.wait(5)
 b=w.chromium.launch(channel='chrome',args=['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
 errors=[]
 import secrets
 password=secrets.token_urlsafe(16)
 def login(p,name,signup=False):
  trace_event('open')
  p.wait_for_function('!!backdrop && titleOpen')
  if signup:
   p.keyboard.press('ArrowDown');p.keyboard.press('ArrowDown')
  p.keyboard.press('Enter')
  p.fill('[name=login]',name);p.fill('[name=password]',password)
  p.check('[name=remember]')
  trace_event('submit')
  p.click('#account [type=submit]')
  if signup:
   p.wait_for_function('choosingLook && !me')
   p.keyboard.press('2')
   p.fill("#nickname",name)
   assert p.evaluate('villager.selected===1')
   p.keyboard.press('Enter')
  try:
   p.wait_for_function('me && city',polling=50,timeout=30000)
   trace_event('joined')
   print('login timing',trace[-5:])
  except Exception:
   print('join diagnostic',name,p.evaluate('[titleOpen,choosingLook,submitting,notice.textContent,!!me,busy,disconnected]'),errors)
   raise
 def client(name):
  p=b.new_page()
  if use_stream:
   source=Path('public/stream.js').read_text().replace("document.body.dataset.stream==='1'","true").replace('const ws=socket=new WebSocket(url)',f"url.port={port};const ws=window.testSocket=socket=new WebSocket(url)")
   p.route('**/stream.js*',lambda r:r.fulfill(content_type='application/javascript',body=source))
   p.on('request',lambda req:errors.append('unexpected HTTP fallback') if req.url.endswith('/play') else None)
  p.on('response',lambda r:errors.append(r.status) if r.status>=400 else None)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.set_default_timeout(9000)
  p.goto('http://127.0.0.1:%d/'%srv.server_port)
  login(p,name,True)
  if use_stream:assert p.evaluate('testSocket.readyState===1')
  return p
 p,q=client('naru'),client('maru')
 def key(page,*keys):
  for k in keys:page.keyboard.press(k);page.wait_for_timeout(185)
 key(p,'ArrowRight','ArrowDown')
 q.wait_for_function("s.players.some(v=>v.name==='naru'&&v.y===8)")
 key(q,'ArrowLeft')
 p.wait_for_function("s.players.some(v=>v.name==='maru'&&v.x===6)")
 key(p,'g','1');p.fill('main>input:first-of-type','maru');key(p,'Enter')
 key(q,'g','1')
 p.wait_for_function('s.party.length===2')
 from public import world as world
 with server.lock:
  a,buddy=server.users.values()
  mixed=os.getenv('NARU_MIXED')=='1'
  buddy['quest']=buddy['autoLoot']=mixed
  for m in server.mobs:m.update(next=time.monotonic()+300)
  dog=server.mobs[3]
  dog.update(x=2,y=7,hp=28)
  world.winnings=lambda k:['가죽장갑','송곳니']
 key(p,'t','1');key(q,'t','1')
 assert p.evaluate('[me.x,me.y]')!=q.evaluate('[me.x,me.y]')
 key(q,'ArrowRight')
 key(p,'g','2','1')
 q.wait_for_function('me.pot===5')
 key(q,'g','1','1')
 p.wait_for_function('me.pot===4')
 key(p,'Shift+ArrowRight')
 key(q,'Shift+ArrowUp')
 print('PASS distinct landing tiles and herb exchange')
 key(q,'1')
 p.wait_for_function('s.mobs.find(m=>m.id===3).hp===14')
 p.wait_for_function("s.players.some(v=>v.name==='maru'&&v.aim===3&&v.atk>0&&v.face===3)")
 key(p,'1')
 q.wait_for_function('me.earned===5')
 assert p.evaluate('me.earned===5&&s.drops.length===1')
 key(p,',',',')
 assert p.evaluate('me.coin===17 && me.shard===1 && me.owned[0]===8 && me.bag[5]===1')
 assert q.evaluate('me.coin===17 && !s.drops.length' if mixed else 'me.coin===15 && s.drops.length===1')
 key(q,',',',')
 assert q.evaluate('me.coin===17&&me.owned[0]===8&&me.bag[5]===1&&me.shard==='+str(int(not mixed)))
 key(p,'x')
 q.wait_for_function("s.players.some(v=>v.name==='naru'&&v.slots[0]===8)")
 # Test fixtures are confined to a temporary server. Clients still send actual actions.
 with server.lock:
  a.update(hp=12)
  buddy.update(job=4,lv=60,arts=list(range(11)),credit=0)
 q.wait_for_function("s.party.some(v=>v.name==='naru'&&v.hp===12)")
 # The learned-skill dialog consumes number keys until its close is acknowledged.
 q.wait_for_function("dialog?.title==='숨잇기 습득'")
 key(q,'Escape')
 q.wait_for_function('!dialog && !busy && queue.length===0')
 key(q,'3')
 p.wait_for_function('me.hp===40')
 def solo_strike():
  with server.lock:dog.update(x=2,y=7,hp=1,next=time.monotonic()+300)
  p.wait_for_timeout(450);key(p,'1')
  assert not dog['hp']
 solo_strike()
 assert a['earned']==10 and buddy['earned']>5
 print('PASS shared target 28 -> 14 -> 0, XP 5 each, heal only',buddy['earned']-5)
 amount=buddy['earned']
 with server.lock:buddy.update(z=2)
 solo_strike()
 assert buddy['earned']==amount
 with server.lock:
  buddy.update(z=1)
  world.damage(list(server.users)[1],buddy,999,time.monotonic())
 solo_strike()
 assert buddy['earned']==amount and buddy['death']
 key(q,'t')
 q.wait_for_function('!me.death&&me.z===0')
 key(q,'t','1')
 with server.lock:
  a.update(hp=1)
  world.damage(list(server.users)[0],a,100,time.monotonic())
 p.wait_for_function('!!me.death')
 q.wait_for_function("s.players.some(v=>v.name==='naru'&&v.death&&v.hp===0)")
 key(p,'a',',')
 assert not a['hp'] and a['shard']==1
 key(q,'k','6','1')
 p.wait_for_function('!me.death && me.hp===Math.floor((55+me.lv*5)/4) && me.z===1',timeout=6000)
 key(p,'a')
 assert a['safe']==0
 with server.lock:buddy['credit']=time.monotonic()
 key(q,'Shift+g')
 p.wait_for_function('!me.leader')
 solo_strike()
 assert buddy['earned']==amount
 print('PASS absent, fallen, leave before kill, ghost limits and three-second field revival')
 key(p,'t','1')
 with server.lock:
  a.update(lv=20,coin=3010)
  for i,n in [(8,15),(9,30),(10,10)]:a['bag'][i]=n
  a.update(z=12,x=14,y=9)
 p.wait_for_function('me.z===12')
 key(p,'f','1','f','3','6')
 assert a['coin']==3009 and a['pot']==5 and not a['bag'][5]
 with server.lock:a.update(z=11,x=14,y=9)
 p.wait_for_function('me.z===11')
 key(p,'f','2','1','z')
 assert a['slots']==[8,5,0] and a['coin']==9
 with server.lock:
  buddy.update(z=13,x=7,y=7)
  world.damage(list(server.users)[1],buddy,999,time.monotonic())
 q.wait_for_function("!!me.death&&me.z===13")
 def state(page):
  page.wait_for_function('me && !busy && queue.length===0',polling=25)
  return page.evaluate("[me.z,me.x,me.y,me.coin,me.shard,!!me.death,me.autoLoot,me.xp,me.slots,me.quest]")
 saved=list(map(state,(p,q)))
 for page,name in [(q,'maru'),(p,'naru')]:
  with page.expect_navigation(wait_until='load'):
   page.evaluate('void logout()')
  login(page,name)
 assert p.evaluate('me.slots.join()==="8,5,0"&&me.coin===9&&me.pot===5&&me.shard===1&&me.bag[8]===0')
 assert q.evaluate('me.arts.includes(10)&&me.job===4')
 print('PASS market purchase, sale, forge, equip, logout, relogin and both saves')
 assert saved==list(map(state,(p,q)))
 key(q,'t')
 q.wait_for_function('!me.death&&me.z===0')
 assert state(q)[3:5]==saved[1][3:5]
 print('PASS reconnect from separate areas and ghost return',saved)
 # Put both real clients in a controlled encounter after the reconnect.
 with server.lock:
  token,a=next((t,v) for t,v in server.users.items() if v['name']=='naru')
  buddy=next(v for v in server.users.values() if v['name']=='maru')
  for i,u in enumerate([a,buddy]):
   u.update(leader=a['id'],job=3+i,lv=30,z=1,x=5,y=7+i,face=2,hp=20 if not i else 190,
            mp=30,safe=0,bar=[20,22,24,21,None,None,None],arts=list(range(20,27)),skill=0,cool={})
  dog=world.spawn(0)
  dog.update(z=1,x=8,y=7,hp=900,maxhp=900,next=time.monotonic()+30)
  world.mobs[:]=[dog]
 def both(condition):
  for page in (p,q):
   page.wait_for_function("s.players.some(v=>v.name==='naru'&&("+condition+"))")
 both("v.hp===20&&me.z===1&&me.bar[0]===20")
 key(q,'4')
 both('v.hp===77')
 key(p,'7')
 for page in (p,q):page.wait_for_function('s.mobs[0]?.ice>s.now && s.mobs[0].hp<900')
 assert p.evaluate('s.mobs[0].hp')==q.evaluate('s.mobs[0].hp')
 q.wait_for_timeout(650)
 key(q,'5')
 both('v.protection===36')
 with server.lock:
  buddy['credit']=0
  world.damage(token,a,20,time.monotonic())
  assert buddy['credit']>0
 both('v.protection===21&&v.hp===77')
 with server.lock:world.damage(token,a,999,time.monotonic())
 both('v.death&&v.hp===0')
 q.wait_for_timeout(700)
 for page in (p,q):
  page.evaluate('''()=>{
   window.observed=[]
   function sample(){
    const v=s.players.find(v=>v.name==="naru")
    const u=s.party.find(v=>v.name==="naru")
    if(v&&u&&v.revived&&s.now-v.revived<1&&!v.death){
     observed.push([s.now-v.revived,v.hp,u.hp,u.death,me.name==="naru"?me.hp:v.hp])
    }else requestAnimationFrame(sample)
   }
   sample()
  }''')
 key(q,'6')
 both('!v.death&&v.hp===37')
 for page in (p,q):
  page.wait_for_function('observed.length>0')
  row=page.evaluate('observed[0]')
  assert row[1:]==[37,37,False,37],row
  print('revival first rendered snapshot age in seconds, player HP, party HP, ghost, local/remote HP',row)
 print('PASS two clients agree on healing, ice, damage, shield credit, death and revival')
 assert not errors,errors
 if use_stream:
  p.evaluate('window.firstSocket=testSocket;testSocket.close()')
  p.wait_for_function('testSocket!==firstSocket&&testSocket.readyState===1&&s.delta&&me.hp===37')
  assert all(error=='unexpected HTTP fallback' for error in errors),errors
  print('PASS automatic resync after broken socket')
 b.close();srv.shutdown();server.db.close()
