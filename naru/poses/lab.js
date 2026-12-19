'use strict'
const $=id=>document.getElementById(id),dirs=['ArrowDown','ArrowLeft','ArrowRight','ArrowUp']
const delta=[[0,1],[-1,0],[1,0],[0,-1]],jobs=['떠돌이'],moving=new Map(),s={now:0}
const versions=[...document.querySelectorAll('[data-v]')]
let selected=2,hideUI=false,frames=6,weapon=1,zoom=false
let me,rat,from,stepAt,attackAt,takeAt,aim,loot,logs,tab,buttons,started,auto=false,index,held,queued,lastRepeat
let terrain,ready=false,clock=0
const script=[]
function walk(t,n,d){for(let i=0;i<n;i++)script.push([t+i*160,d])}
walk(5000,1,2);walk(5550,1,2);walk(6100,1,2)
walk(6900,8,2);walk(8180,9,3);walk(10800,6,2)
walk(12600,1,1);walk(13500,1,2)
script.push([14600,3,true],[15500,4],[17000,2,true],[17900,4],[19900,4],[22600,5])
walk(25000,6,1);walk(26300,7,0)
function reset(run=false){
 me={id:0,x:8,y:18,face:0,slots:[0,0,0],armed:true,look:0,job:0,name:'나루',gear:0,lv:1,power:6,armor:0,hp:60,mp:30,pot:4,xp:0,need:30,coin:15,shard:0,charge:3,atk:0}
 rat={id:1,k:3,x:26,y:9,face:1,attack:-99,hp:11,maxhp:11}
 moving.clear();stepAt=attackAt=takeAt=-Infinity;from=pos(me);events=[];$('events').textContent='';reactionAt=turnAt=-Infinity;steps=0
 loot=false;logs=['저문주막 〉 동쪽 골목 끝에서 북문으로 올라가세요.']
 held=queued=null;tab=index=0;auto=run;started=performance.now();sync()
}

let events=[],reactionAt,turnAt,steps,turnSign=0
const names=['v0.55','D1 · 2.7등신','D2 · 3.2등신','D3 · 3.7등신']
function sync(){
 versions.forEach((el,i)=>{
  el.classList.toggle('on',i===selected)
  el.setAttribute('aria-pressed',i===selected)
 })
 $('stride').textContent=frames+'프레임 G'
 $('arm').textContent=['맨손','목검','철검'][weapon]+' W'
 $('zoom').textContent=zoom?'원래 크기 Z':'4배 확대 Z'
 $('hide').textContent=hideUI?'UI 켜기 U':'UI 끄기 U'
 $('sound').textContent=muted?'소리 끔 M':'소리 켬 M'
 $('run').textContent=auto?'■ 직접 조작':'▶ 30초 자동'
}
function message(t){logs.push(t);if(logs.length>4)logs.shift()}
function goal(){
 if(me.shard){
  if(me.x>20)return '← 북문까지 서쪽으로'
  if(me.x<18)return '→ 북문까지 동쪽으로'
  return me.y>=14?'북문 복귀 완료 · R로 다시 시작':'↓ 북문으로 돌아가기'
 }
 if(!rat.hp)return '들쥐 곁에서 쉼표로 줍기'
 if(me.y>=17&&me.x<18)return '→ 동쪽 골목 끝까지'
 if(me.y>=17&&me.x>20)return '← 서쪽으로 북문 찾기'
 if(me.x===26)return me.y===10||me.y===8?'들쥐를 향해 A 두 번':'옆으로 한 칸 이동하세요'
 if(me.y>9)return '↑ 북문을 지나 들판으로'
 if(me.y<9)return '↓ 흙길로 내려가기'
 return Math.abs(me.x-26)===1?'들쥐를 향해 A 두 번':'들쥐 옆까지 '+(me.x<26?'→':'←')
}
function act(d,turn=false,now=performance.now()){
 if(d===6){tab=tab===1?0:1;return}
 if(d<4){
  if(!turn&&now-stepAt<138){queued=d;return}
  if(me.face!==d){turnSign=delta[me.face][0]-delta[d][0];turnAt=now}
  me.face=d
  if(turn)return
  const [dx,dy]=delta[d],x=me.x+dx,y=me.y+dy
  if(!clearTile(x,y)||rat.hp&&x===rat.x&&y===rat.y)return
  steps++;from=pos(me);stepAt=now;me.x=x;me.y=y;takeAt=-Infinity
  tone((x+y)%2?115:135,51,.071,.022)
  if(y===12&&dy<0)message('달빛들판 〉 오른쪽 흙길에 들쥐가 있습니다.')
 }else if(d===4&&now-attackAt>1000){
  attackAt=now;takeAt=-Infinity;aim=me.face;me.atk=now/1000
  const [dx,dy]=delta[aim]
  tone(410,70,.13,.035,.02,'sawtooth')
  const hit=!!(rat.hp&&me.x+dx===rat.x&&me.y+dy===rat.y)
  events.push({input:round(now-started),hit,contact:round(now-started)+160,shown:null,reaction:null})
  if(hit){
   moving.set(1,{hurt:now});rat.hp=Math.max(0,rat.hp-me.power)
   tone(120,45,.1,.045,.16)
   if(!rat.hp){loot=true;me.xp=10;me.need=66;me.lv=2;me.power=7;me.hp=65}
  }
 }else if(d===5){
  takeAt=now
  if(loot&&Math.abs(me.x-rat.x)+Math.abs(me.y-rat.y)<=1){
   loot=false;me.coin+=20;me.shard++;message('획득 〉 달조각 1 · 엽전 20냥')
   tone(880,880,.13,.035,.18);tone(1320,1320,.21,.022,.25)
  }else message('발밑이나 바로 옆에 물건이 없습니다.')
 }
}
function manual(d,shift=false){
 auto=false;sync();queued=null
 if(!shift&&d<=4){held=d;lastRepeat=performance.now()}
 act(d,shift)
}
function advance(ms){
 clock=ms-started
 if(auto){
  while(index<script.length&&clock>=script[index][0]){
   const [t,d,turn]=script[index++];act(d,turn,started+t)
  }
  if(clock>=30000){auto=false;sync()}
 }else if(queued!=null&&ms-stepAt>=143){
  const d=queued;queued=null;act(d,false,ms);lastRepeat=ms
 }else if(held!=null&&ms-lastRepeat>=(held===4?370:155)){
  act(held,false,ms);lastRepeat=ms
 }
}
function button(x,y,w,h,fn){buttons.push({x,y,w,h,fn})}
function inventory(x,y){
 for(const [i,t] of ['소지품',['맨손','목검','철검'][weapon],'약초  4','달조각  '+me.shard,'엽전  '+me.coin+'냥','I 닫기'].entries())txt(x,y+i*23,t,B)
}
function panelUI(w,h){
 const name=me.y<=12?'달빛들판':me.y<17?'북문':'저문나루'
 const x=20+w,r=630-x
 box(0,0,640,480,'#312b26');bevel(x,15,r,450,'#b9ac88','#d2bd8e','#645843')
 bevel(x+5,20,r-10,27,'#534436','#776348',B);txt(x+r/2,39,name,P,15,true)
 txt(x+11,73,'나루　'+me.lv+'성',B,16)
 for(const [i,t] of ['체력  '+me.hp+' / '+me.hp,'마력  30 / 30','경험  '+me.xp+' / '+me.need].entries()){
  txt(x+12,102+i*32,t,B)
  box(x+11,108+i*32,r-22,5,'#8c7c5d')
  box(x+11,108+i*32,(r-22)*(i===2?me.xp/me.need:1),5,['#823d27','#345769','#495836'][i])
 }
 bevel(x+8,194,r-16,23,'#9e8d68','#dac59a','#766443')
 txt(x+r/2,210,'소지품  I',B,13,true);button(x,193,r,26,()=>manual(6))
 if(tab)inventory(x+13,241)
 else{
  drawPerson(selected,x+Math.floor(r/2),295,0,{weapon})
  txt(x+14,329,['맨손','목검','철검'][weapon]+'　 공격 '+me.power,B);txt(x+14,353,'달조각  '+me.shard,B)
 }
 txt(x+13,412,me.coin+' 냥',B);txt(x+13,442,'위치  '+me.x+'  '+me.y,B)
 bevel(10,h+21,w,444-h,'#b9ac88','#d2bd8e','#645843')
 logs.slice(-2).forEach((t,i)=>txt(20,h+39+i*17,t,B))
}
const mouseArt=new Image()
mouseArt.src='animals.png'
function enemy(x,y,ms){
 const hurt=ms-(moving.get(1)?.hurt??-Infinity)-160
 if(!rat.hp&&hurt>=265){
  if(loot){shade(x,y,6,2);box(x-1,y-8,3,10,G);box(x-5,y-4,11,3,G);gem(x,y-3)}
  return
 }
 const hit=hurt>=0&&hurt<105
 const event=events.at(-1)
 if(hit&&event?.hit&&event.reaction==null)event.reaction=round(ms-started)
 const col=hit?4:!rat.hp&&hurt>=105?5:0
 const shake=hit?round(3*(1-hurt/105)):0
 shade(x,y,8,2)
 c.save();c.translate(x+shake,y-(hit?2:0));c.scale(-1,1)
 c.drawImage(mouseArt,col*64,64,64,64,-32,-55,64,64);c.restore()
 if(hurt>=0&&hurt<760){
  box(x-11,y-24,23,4,ink);box(x-10,y-23,round(21*rat.hp/11),2,G)
  txt(x,y-28,'−6','#ffddad',11,true,true)
 }
}
function render(ms){
 buttons=[];s.now=ms/1000
 const w=472,h=400,elapsed=ms-stepAt
 const t=Math.min(1,Math.max(0,elapsed/158))
 const [x,y]=pos(me).map((a,i)=>round(from[i]+(a-from[i])*t))
 const age=ms-attackAt,pickup=ms-takeAt,current=events.at(-1)
 const active=age>=0&&age<440,face=active?aim:me.face
 const offsets=gait(steps,t,frames,elapsed)
 const m={...offsets,weapon,attack:age,
  oldFrame:age<350||pickup<400||ms-reactionAt<230?undefined:t<1?1+3*((me.x+me.y)%2)+Math.floor(t*3):0,turn:ms-turnAt<60?turnSign:0,
  take:pickup<400?Math.min(1,pickup/110,(400-pickup)/130):0,
  hurt:Math.max(0,1-(ms-reactionAt)/230)*4}
 box(0,0,640,480,'#141917')
 if(!hideUI)panelUI(w,h)
 c.save()
 c.translate(hideUI?84:10,hideUI?40:15)
 c.beginPath();c.rect(0,0,w,h);c.clip()
 const scale=zoom?4:1
 c.translate(236,zoom?272:200)
 c.scale(scale,scale);c.translate(-x,-y)
 c.drawImage(terrain,0,0)
 const [rx,ry]=pos(rat)
 enemy(rx,ry,ms)
 shade(x,y,10,3)
 const pose=drawPerson(selected,x,y,face,m)
 if(current&&age>=160&&current.shown==null){
  current.shown=round(ms-started)
  current.contactPose=pose?.phase===2
  message(current.hit?'명중 · 들쥐 '+rat.hp+' / 11':'빗나감 · 한 칸 앞을 확인하세요.')
  if(!rat.hp)message('사냥 성공!  [,] 전리품 줍기')
  $('events').textContent=events.slice(-5).map(e=>[e.hit?'명중':'빗나감',e.input+'ms 판정',e.shown+'ms 타격','피격 '+(e.reaction??'없음')].join('　')).join('\n')
 }
 if(!zoom)txt(x,y-54,active&&age>=160&&!current?.hit?'빗나감':'나루',P,12,true,true)
 if(active&&age>=160&&age<220&&current.hit){
  const X=rx-5*delta[face][0],Y=ry-10-5*delta[face][1]
  line(X-2,Y-2,X+2,Y+2,P);line(X-2,Y+2,X+2,Y-2,G)
 }
 if(zoom&&active&&!current.hit&&age>=160)txt(x,y-52,'빗나감',P,11,true,true)
 c.restore()
 $('line').textContent=(auto?Math.floor(clock/1000)+'초　':'')+goal()
}
function paint(ms){
 advance(ms);render(ms);requestAnimationFrame(paint)
}
versions.forEach((el,i)=>el.onclick=()=>{selected=i;sync()})
$('run').onclick=()=>{if(auto){auto=false;sync()}else reset(true)}
$('reset').onclick=()=>reset()
$('hide').onclick=()=>{hideUI=!hideUI;sync()}
$('sound').onclick=()=>{muted=!muted;sync()}
$('arm').onclick=()=>{weapon=(weapon+1)%3;sync()}
$('stride').onclick=()=>{frames=frames===6?4:6;sync()}
$('zoom').onclick=()=>{zoom=!zoom;sync()}
$('flinch').onclick=()=>reactionAt=performance.now()
$('log').onclick=()=>{
 const url=URL.createObjectURL(new Blob([JSON.stringify(events,null,2)],{type:'application/json'}))
 const link=document.createElement('a');link.href=url;link.download='contact-ms.json';link.click()
 setTimeout(()=>URL.revokeObjectURL(url),1000)
}
$('save').onclick=()=>{
 const a=document.createElement('a');a.download='naru-'+(selected+1)+'-'+me.x+'-'+me.y+'.png'
 a.href=canvas.toDataURL();a.click()
}
canvas.onclick=e=>{
 const x=e.offsetX*640/canvas.clientWidth,y=e.offsetY*480/canvas.clientHeight
 buttons.slice().reverse().find(b=>x>=b.x&&y>=b.y&&x<b.x+b.w&&y<b.y+b.h)?.fn()
}
const controls={KeyA:4,Space:4,Comma:5,KeyI:6,KeyS:6}
onkeydown=e=>{
 if(!ready||e.altKey||e.metaKey||e.ctrlKey)return
 const k=e.code,d=dirs.includes(k)?dirs.indexOf(k):controls[k]
 if(d!=null)e.preventDefault()
 if(e.repeat)return
 if(d!=null){manual(d,e.shiftKey);return}
 if(/^Digit[1234]$/.test(k))versions[+k[5]-1].click()
 const id={KeyH:'flinch',KeyG:'stride',KeyZ:'zoom',KeyW:'arm',KeyR:'reset',KeyU:'hide',KeyM:'sound',KeyP:'run'}[k]
 if(id)$(id).click()
}
onkeyup=e=>{if(held!=null&&(dirs[held]===e.code||controls[e.code]===held))held=null}
onblur=()=>held=queued=null
for(const b of document.querySelectorAll('[data-k]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);manual(+b.dataset.k)}
 b.onlostpointercapture=()=>held=null
}
Promise.all([document.fonts.load('15px neo'),mouseArt.decode()]).then(()=>{
 ctx.scale(2,2);ctx.imageSmoothingEnabled=false
 terrain=backdrop60()
 reset();ready=true;requestAnimationFrame(paint)
})
function backdrop60(){
 const bg=landscape(false),g=bg.getContext('2d')
 const img=g.getImageData(0,0,bg.width,bg.height),a=img.data
 for(let i=0;i<a.length;i+=4){
  const r=a[i],v=a[i+1],b=a[i+2]
  const green=v>r&&v>b
  const earth=r>v*1.24&&v>b*1.25
  if(green){
   a[i]=r*.82+9;a[i+1]=v*.74+10;a[i+2]=b*.82+12
  }else if(earth){
   a[i]=r*.75+14;a[i+1]=v*.85+10;a[i+2]=b*.91+17
  }else{
   a[i]=r*.84+9;a[i+1]=v*.83+10;a[i+2]=b*.87+10
  }
 }
 g.putImageData(img,0,0)
 return bg
}
