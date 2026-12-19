from pathlib import Path
import sys,os,secrets,threading,tempfile,base64,subprocess
from playwright.sync_api import sync_playwright
import imageio_ffmpeg
here=Path(__file__).resolve().parent
os.chdir(here)
game=here
sys.path.insert(0,str(game))
def save(file,url):
 Path(file).write_bytes(base64.b64decode(url.split(',')[1]))
with tempfile.TemporaryDirectory() as temp, sync_playwright() as pw:
 os.environ['YEOUL_DB']=str(Path(temp)/'demo.db')
 import server
 srv=server.ThreadingHTTPServer(('127.0.0.1',0),server.Handler)
 threading.Thread(target=srv.serve_forever,daemon=True).start()
 b=pw.chromium.launch(channel='chrome')
 p=b.new_page(viewport={'width':1280,'height':960})
 errors=[]
 p.on('pageerror',lambda err:errors.append(str(err)))
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:%d/#look-C'%srv.server_port)
 p.wait_for_function('!!backdrop')
 for key in ['ArrowDown','ArrowDown','Enter']:p.keyboard.press(key)
 p.fill('[name=login]','playtest')
 p.fill('[name=password]',secrets.token_urlsafe(18))
 p.click('#account [type=submit]')
 p.wait_for_function('choosingLook')
 import time
 q=b.new_page(viewport={'width':1280,'height':960})
 q.on('pageerror',lambda err:errors.append(str(err)))
 q.goto(p.url);q.wait_for_function('!!backdrop')
 for k in ['ArrowDown','ArrowDown','Enter']:q.keyboard.press(k)
 q.fill('[name=login]','companion')
 q.fill('[name=password]',secrets.token_urlsafe(16))
 q.click('#account [type=submit]')
 q.wait_for_function('choosingLook')
 q.keyboard.press('1');q.fill('#nickname','마루');q.keyboard.press('Enter')
 q.wait_for_function('!!me')
 p.bring_to_front()
 import json,platform,statistics
 p.evaluate("""async()=>{
  await audio.resume()
  window.recordBus=audio.createMediaStreamDestination()
  const clock=audio.createConstantSource();clock.offset.value=0;clock.connect(recordBus);clock.start()
  const stream=canvas.captureStream(30)
  stream.addTrack(recordBus.stream.getAudioTracks()[0])
  const parts=[]
  window.rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8,opus',videoBitsPerSecond:12500000})
  window.done=new Promise(resolve=>{
   rec.ondataavailable=e=>parts.push(e.data)
   rec.onstop=()=>{window.clip=new Blob(parts);resolve(clip.size)}
  })
  window.samples=[]
  function frame(t){samples.push(t);requestAnimationFrame(frame)}
  requestAnimationFrame(frame)
  rec.start(1000)
 }""")
 start=time.monotonic()
 def at(t):
  remain=t-(time.monotonic()-start)
  if remain>0:p.wait_for_timeout(remain*1000)
 def label(t,msg):
  at(t);p.evaluate('m=>window.caption=m',msg)
  print(t,msg,p.evaluate('[me.z,me.x,me.y,me.hp,me.lv,me.owned,me.job,s.party.length]'),errors[:1],flush=True)
 def press(k):p.keyboard.press(k)
 def turn(k):press('Shift+Arrow'+k)
 def walk(t,f,n):
  for j in range(n):at(t+j*.188);press('Arrow'+f)
 def snap(f):save(f+'.png',p.evaluate('canvas.toDataURL()'))
 def chat(page,text):
  page.keyboard.press('Enter');page.fill('main>input:first-of-type',text);page.keyboard.press('Enter')
 def other(*keys):
  for k in keys:q.keyboard.press(k)
 # Isolated showcase saves only. No fixture actions are available to game clients.
 def keys(t,*seq,page=p):
  for n,k in enumerate(seq):
   at(t+n*.28);page.keyboard.press(k)
 def place(idx,x,y,delay=300):
  server.mobs[idx].update(server.world.spawn(idx))
  server.mobs[idx].update(x=x,y=y,sx=x,sy=y,next=time.monotonic()+delay)
 def isolate():
  for m in server.mobs:m.update(next=time.monotonic()+300)
 def preset(lv,job,z,x,y,arts):
  a.update(lv=lv,job=job,z=z,x=x,y=y,arts=arts,face=2,hp=55+lv*5,mp=30,xp=0,cool={},skill=0,legacy=0)
 def stage(t,text):label(t,'시험 저장 · '+text)
 p.evaluate("window.caption='일반 모드 · 신규 캐릭터'")
 for i in range(6):
  at(.6+i);p.mouse.click(1060,264+i*70)
 at(7);p.fill('#nickname','나루');at(9);press('Enter')
 p.wait_for_function('!!me')
 assert p.evaluate('me.lv===1 && me.xp===0 && me.need===30')
 with server.lock:
  a=next(u for u in server.users.values() if u['name']=='나루')
  friend=next(u for u in server.users.values() if u['name']=='마루')
 at(11);press('h');at(12);chat(q,'달조각 셋을 모아 보자!')
 stage(15,'들쥐 세 마리')
 with server.lock:
  isolate()
  for i in [1,5,11]:place(i,2+[1,5,11].index(i),7)
 keys(15.4,'t','1')
 for t in [17,20,23]:
  keys(t,'1',',','ArrowRight')
 at(25);assert p.evaluate('me.lv===3 && me.shard===3')
 keys(25.5,'t','1')
 walk(27,'Left',a['x']-5)
 keys(28,'f');keys(30,'1')
 at(32);assert a['quest']
 walk(33,'Left',1);walk(34,'Down',1)
 stage(35,'철위 입문')
 keys(35.4,'j');keys(39,'1')
 keys(42,'f');keys(45,'3');keys(47,'1');keys(49,'1')
 stage(50,'비껴막기 조건 확인')
 keys(51,'f','3','2');at(54);snap('blocked');keys(55,'1')
 at(58)
 with server.lock:
  a.update(lv=5,hp=80);a['bag'][14]=2
 stage(58.3,'5성 · 갈대심 2개')
 keys(59,'f','3','2');at(62);snap('allowed');keys(63,'1')
 keys(64,'g','1');at(65);p.fill('main>input:first-of-type','마루');press('Enter')
 keys(66,'g','1',page=q)
 at(68);assert a['arts']==[0,1] and a['leader']
 keys(68.3,'t','1')
 stage(70,'철위 · 비껴막기')
 with server.lock:
  isolate();place(3,5,7,1);a.update(x=4,y=7)
 keys(70.3,'k','2');keys(72,'k','1');keys(73.4,'3')
 stage(75,'비연 · 쌍검과 질주')
 with server.lock:
  preset(8,2,1,5,7,[0,1,2]);place(6,9,7)
 keys(75.3,'k','2');keys(77,'k','3');keys(78.5,'k','1')
 stage(80,'화령 · 불씨와 불매듭')
 with server.lock:
  preset(8,3,1,9,7,[0,1,2]);place(6,11,7)
 keys(80.4,'k','1');keys(82,'k','3')
 stage(85,'약선 · 회복과 보호')
 with server.lock:
  preset(17,4,1,9,7,list(range(5)));a['hp']=52
 keys(85.3,'k','2');keys(87.5,'k','5')
 stage(90,'돌진 예고 · 옆으로 회피')
 with server.lock:
  preset(10,1,1,15,7,list(range(3)));a.update(hp=18,xp=900,shield=0)
  place(6,18,7,2.3)
 at(92.72);snap('rush');keys(92.78,'ArrowUp')
 at(94);print('dodge',a['x'],a['y'],a['hp']);assert a['hp']==18 and not a['death']
 keys(95,'ArrowDown')
 at(97)
 with server.lock:place(6,17,7,.85)
 at(99);assert a['death']
 stage(99.5,'혼령 · 이동과 대화')
 keys(100,'ArrowLeft','ArrowUp')
 at(102);chat(p,'다리 옆이야. 도와줘!')
 at(104);snap('ghost')
 with server.lock:
  isolate();friend.update(lv=60,job=4,arts=list(range(11)),hp=355,mp=30)
 at(106);chat(q,'기다려! 지금 갈게.')
 stage(110,'60성 약선 · 숨잇기')
 with server.lock:friend.update(z=1,x=12,y=8)
 at(112);other('h')
 keys(114,'k','6',page=q)
 at(115.5);snap('cast')
 at(118.2);assert a['hp']==26 and not a['death']
 at(119);snap('rescue')
 keys(121,'3',page=q)
 at(123);chat(p,'살았다! 고마워.')
 keys(126,'t','1');keys(127,'t','1',page=q)
 stage(130,'갈대여울 · 물뱀')
 with server.lock:
  isolate();preset(10,1,0,7,7,[0,1,2])
  friend.update(lv=10,hp=105,mp=30,arts=[0,1,2])
  place(42,5,7,1)
 keys(130.2,'t','4');keys(131,'t','4',page=q)
 walk(132,'Right',2);keys(133,'3');keys(134,'1');keys(135,'a')
 stage(136,'물귀신 · 소용돌이 회피')
 with server.lock:
  a.update(x=22,y=8,lv=20,hp=155,blade=3,mp=30,gear=6)
  friend.update(x=21,y=8,job=3,cool={},lv=20,hp=155,mp=30,blade=3,gear=6)
  place(51,24,8,.45)
 at(137);snap('water')
 walk(137.1,'Up',3)
 keys(138.2,'ArrowDown','ArrowDown','ArrowDown')
 keys(138.95,'Shift+ArrowRight','k','1',page=q)
 keys(139.95,'k','3',page=q)
 keys(140.45,'3',page=q)
 keys(140.75,'1',page=q)
 keys(141,'k','3')
 for t in [142,143.2,144.4,145.6,146.8]:
  keys(t,'1','a');other('1');at(t+.5);press('a');other('a')
  if t==143.2:press('3')
 keys(147.55,'3');other('3')
 at(148);print('water HP',server.mobs[51]['hp'],flush=True)
 stage(150,'빈 숯가마 · 불씨 셋')
 with server.lock:
  isolate();preset(20,3,5,21,7,[0,1,2,3,4]);a.update(gear=6,blade=3)
  friend.update(x=20,y=9,z=5,hp=155,mp=30,job=3,face=2)
  for idx,x,y in [(62,22,7),(64,23,6),(66,23,8),(65,25,7)]:place(idx,x,y)
 at(152);snap('kiln');keys(153,'3');keys(154,'k','4')
 at(155);assert not any(m['hp'] for m in server.mobs if m['k']==11)
 stage(155.5,'가마지기 · 결계 해제')
 with server.lock:server.mobs[65].update(next=time.monotonic()+.4)
 keys(156,'k','1');keys(157.5,'k','3')
 keys(156.3,'ArrowUp','ArrowUp',page=q)
 keys(158,'Shift+ArrowRight','k','1',page=q);keys(159,'k','3',page=q)
 for t in [160,161.15,162.3,163.45,164.6,165.75,166.9]:
  keys(t,'a');other('a')
  at(t+.40)
  if t in (160,164.6):press('k');press('1');other('k','1')
  elif t in (161.15,165.75):press('k');press('3');other('k','3')
  else:press('3');other('3')
  if t==163.45:press('e')
 at(168);print('kiln HP',server.mobs[65]['hp'],flush=True)
 stage(170,'철갑옷 · 대장간')
 with server.lock:
  friend.update(z=0,x=6,y=8)
  preset(20,1,0,4,8,list(range(5)));a.update(coin=3300,gear=0,owned=[],slots=[0,0,0])
  a['bag'][8:11]=[15,30,10]
 keys(171,'f','2');at(173);snap('forge');keys(174,'1');keys(176,'z')
 at(179);snap('result')
 at(180.1)
 p.evaluate('rec.stop()')
 size=p.evaluate('done')
 frames=p.evaluate('samples.slice()')
 def stats(frames):
  ds=[b-a for a,b in zip(frames,frames[1:])]
  return dict(low1=round(1000/statistics.mean(sorted(ds,reverse=True)[:max(1,len(ds)//100)]),2),fps=round(1000/statistics.mean(ds),2),p95_ms=round(sorted(ds)[int(len(ds)*.95)],2))
 result=dict(system=platform.system(),arch=platform.machine(),chrome=b.version,recording=stats(frames),final=p.evaluate('[s.players.length,me.job,me.lv,s.party.length,me.owned,me.slots,s.mobs.some(m=>m.id===65)]'),errors=errors[:4])
 p.wait_for_timeout(3400)
 result['unrecorded']=stats(p.evaluate('samples.slice(%d)'%(len(frames)+4)))
 print(result,flush=True)
 Path('metrics.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
 with open(Path(temp)/'live.webm','wb') as output:
  for i in range(0,size,1500000):
   data=p.evaluate("""async i=>new Promise(resolve=>{const rd=new FileReader();rd.onload=()=>resolve(rd.result.split(',')[1]);rd.readAsDataURL(clip.slice(i,i+1500000))})""",i)
   output.write(base64.b64decode(data))
 b.close();srv.shutdown();server.db.close()
 subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-y','-loglevel','error','-i',str(Path(temp)/'live.webm'),'-vf','fps=30','-c:v','libx264','-crf','14','-pix_fmt','yuv420p','-preset','veryfast','-af','volume=14dB','-c:a','aac','-movflags','+faststart','v05.mp4'],check=True)
 assert result["final"][:4]==[2,1,20,2] and not server.mobs[51]['hp'] and not server.mobs[65]['hp'] and a['slots'][1]==5 and not errors
