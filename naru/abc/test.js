'use strict'
const $=id=>document.getElementById(id),dirs=['ArrowDown','ArrowLeft','ArrowRight','ArrowUp']
const delta=[[0,1],[-1,0],[1,0],[0,-1]],jobs=['떠돌이'],moving=new Map(),s={now:0}
const order=[0,1,2],versions=[...document.querySelectorAll('[data-v]')]
let selected=0,blind=false,hideUI=false,baselineArt=false,baselineMove=false,companion=false
let me,rat,from,stepAt,attackAt,takeAt,aim,loot,logs,tab,buttons,started,auto=false,index,held,queued,lastRepeat
let frame,maps,ready=false,deadZone=[0,0],clock=0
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
 moving.clear();stepAt=attackAt=takeAt=-Infinity;from=pos(me);deadZone=from.slice()
 loot=false;logs=['저문주막 〉 동쪽 골목 끝에서 북문으로 올라가세요.']
 held=queued=null;tab=index=0;auto=run;started=performance.now();sync()
}
function sync(){
 versions.forEach((el,i)=>{
  el.classList.toggle('on',i===selected)
  el.textContent=(i+1)+(blind?'':'　'+'ABC'[i])
  el.setAttribute('aria-pressed',i===selected)
 })
 $('view').classList.toggle('on',baselineArt);$('motion').classList.toggle('on',baselineMove)
 $('view').disabled=$('motion').disabled=blind
 $('hide').textContent=hideUI?'UI 켜기 U':'UI 끄기 U'
 $('sound').textContent=muted?'소리 끔 M':'소리 켬 M'
 $('run').textContent=auto?'■ 직접 조작':'▶ 30초 자동'
 $('blind').textContent=blind?'순서 공개':'순서 섞고 가리기'
 $('party').textContent='일행 교차 '+(companion?'켬':'끔')
 $('help').textContent=blind?'번호별로 선호를 기록한 뒤 순서를 공개하세요.':'A 기존 추적　B 첫발과 착지　C 넓은 시야와 연속 보행'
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
  me.face=d
  if(turn)return
  const [dx,dy]=delta[d],x=me.x+dx,y=me.y+dy
  if(!clearTile(x,y)||rat.hp&&x===rat.x&&y===rat.y)return
  from=pos(me);stepAt=now;me.x=x;me.y=y;takeAt=-Infinity
  tone((x+y)%2?115:135,51,.071,.022)
  if(y===12&&dy<0)message('달빛들판 〉 오른쪽 흙길에 들쥐가 있습니다.')
 }else if(d===4&&now-attackAt>1000){
  attackAt=now;takeAt=-Infinity;aim=me.face;me.atk=now/1000
  const [dx,dy]=delta[aim]
  tone(410,70,.13,.035,.02,'sawtooth')
  if(rat.hp&&me.x+dx===rat.x&&me.y+dy===rat.y){
   moving.set(1,{hurt:now});rat.hp=Math.max(0,rat.hp-me.power)
   tone(120,45,.1,.045,.2)
   message('검격 〉 들쥐 체력 '+rat.hp+' / 11')
   if(!rat.hp){loot=true;me.xp=10;me.need=66;me.lv=2;me.power=7;me.hp=65;message('사냥 성공!  [,] 전리품 줍기')}
  }else message('검격 〉 허공을 갈랐습니다.')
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
function key(k){
 if(k==='Comma')manual(5)
 if(k==='KeyH'||k==='KeyV'){me.pose=k==='KeyH'?'bow':'wave';me.posed=performance.now()}
}
function inventory(x,y){
 for(const [i,t] of ['소지품','목검  1','약초  4','달조각  '+me.shard,'엽전  '+me.coin+'냥','I 닫기'].entries())txt(x,y+i*23,t,B)
}
function guide(){
 txt(451,319,'저문나루 · 북문',B,14)
 txt(451,342,goal(),B,12)
 txt(451,364,'검격 A　줍기 ,　짐 I',B)
}
function panelUI(v,w,h){
 const name=me.y<=12?'달빛들판':me.y<17?'북문':'저문나루'
 if(!v){
  c.drawImage(frame,0,0);stats()
  txt(220,12,'◆  '+name+'  ◆',P,12,true,true)
  txt(220,384,'방향키 이동　　 A 검격　　 , 줍기　　 I 짐',P,12,true,true)
  logs.forEach((t,i)=>txt(16,403+i*16,t,B))
  return
 }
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
  play.actor(x+Math.floor(r/2),295,0,0,[0,2,0])
  txt(x+14,329,'목검　 공격 '+me.power,B);txt(x+14,353,'달조각  '+me.shard,B)
 }
 txt(x+13,412,me.coin+' 냥',B);txt(x+13,442,'위치  '+me.x+'  '+me.y,B)
 bevel(10,h+21,w,444-h,'#b9ac88','#d2bd8e','#645843')
 logs.slice(v===2?-2:-4).forEach((t,i)=>txt(20,h+39+i*17,t,B))
}
function paint(ms){
 advance(ms);buttons=[];s.now=ms/1000
 const v=order[selected],art=baselineArt?0:v,motion=baselineMove?0:v
 const w=art===2?472:420,h=art===2?400:357
 const t=Math.max(0,Math.min(1,(ms-stepAt)/158))
 const u=motion===1?Math.min(1,t<.25?t*.52:t<.77?.13+(t-.25)*1.52:.92+(t-.77)*.65):t
 const [x,y]=pos(me).map((n,i)=>Math.round(from[i]+(n-from[i])*u))
 deadZone=deadZone.map((n,i)=>Math.max([x,y][i]-14,Math.min([x,y][i]+14,n)))
 const [cx,cy]=motion===2?deadZone:[x,y]
 const left=Math.max(0,Math.min(cols*28-w,cx-w/2))
 const top=Math.max(0,Math.min(rows*27-h,cy-(motion?Math.floor(h/2):201)))
 box(0,0,640,480,'#101010')
 if(!hideUI)panelUI(art,w,h)
 c.save()
 c.translate(hideUI?(640-w)/2:10,hideUI?Math.floor((480-h)/2):15)
 c.beginPath();c.rect(0,0,w,h);c.clip();c.translate(-left,-top)
 c.drawImage(maps[+!!art],0,0)
 const [rx,ry]=pos(rat),hurt=ms-(moving.get(1)?.hurt??-Infinity)
 if(rat.hp||hurt<510)play.animal(rat,rx,ry,1,clock,rat.hp?null:hurt)
 else if(loot){shade(rx,ry,6,2);box(rx-1,ry-8,3,10,G);box(rx-5,ry-4,11,3,G);gem(rx,ry-3)}
 if(companion){
  const phase=(clock%14000)/14000,py=100+Math.floor(phase*600)
  shade(518,py,10,3);play.actor(518,py,0,1+Math.floor(py/9)%6,[0,0,1,{cloth:1}])
  txt(518,py-50,'마루','#9bdfdc',12,true,true)
 }
 const gesture=ms-me.posed<950?me.pose:''
 const age=ms-attackAt,pickup=ms-takeAt,active=age<350&&attackAt>takeAt,f=active?aim:me.face
 if(!motion||pickup<400||gesture){
  play.player(x,y,me,f,t,age,active,pickup<400?'take':gesture,gesture?(ms-me.posed)/1000:pickup/1000,ms)
 }else{
  const odd=(me.x+me.y)%2,phase=Math.min(2,Math.floor(u*3))
  let a=t<1?1+odd*3+phase:0,dx=0,dy=0
  if(active){
   const j=motion===1?(age<105?0:age<231?2:4):age<74?0:age<132?1:age<197?2:age<261?3:4
   a=7+j
   const l=[-2,0,5,3,0][j]
   dx=delta[f][0]*l;dy=delta[f][1]*l+[0,0,1,1,0][j]
  }else if(motion===1&&t<1){dy=t<.2?1:t>.83?1:0}
  shade(x,y,11,3)
  play.actor(x+dx,y+dy,f,a,[0,2,0],null,age<3000)
 }
 txt(x,y-50,'나루','#d6ffae',12,true,true)
 c.restore()
 $('line').textContent=(auto?'자동 '+Math.floor(clock/1000)+'초':'직접 조작')+'　'+goal()
 requestAnimationFrame(paint)
}
versions.forEach((el,i)=>el.onclick=()=>{selected=i;sync()})
$('run').onclick=()=>{if(auto){auto=false;sync()}else reset(true)}
$('reset').onclick=()=>reset()
$('hide').onclick=()=>{hideUI=!hideUI;sync()}
$('sound').onclick=()=>{muted=!muted;sync()}
$('motion').onclick=()=>{baselineMove=!baselineMove;sync()}
$('view').onclick=()=>{baselineArt=!baselineArt;sync()}
$('party').onclick=()=>{companion=!companion;sync()}
$('blind').onclick=()=>{
 blind=!blind;baselineArt=baselineMove=false
 if(blind){
  for(let n=2;n>0;n--){
   const i=Math.floor(Math.random()*(n+1));[order[i],order[n]]=[order[n],order[i]]
  }
  selected=0
 }else{
  message('비교 순서 〉 '+order.map(v=>'ABC'[v]).join(' → '))
  selected=order[selected];order.splice(0,3,0,1,2)
 }
 sync()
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
 if(ready&&!auto&&["KeyH","KeyV"].includes(e.code))key(e.code)
 if(!ready||e.altKey||e.metaKey||e.ctrlKey)return
 const k=e.code,d=dirs.includes(k)?dirs.indexOf(k):controls[k]
 if(d!=null)e.preventDefault()
 if(e.repeat)return
 if(d!=null){manual(d,e.shiftKey);return}
 if(/^Digit[123]$/.test(k))versions[+k[5]-1].click()
 const id={KeyR:'reset',KeyU:'hide',KeyM:'sound',KeyP:'run'}[k]
 if(id)$(id).click()
}
onkeyup=e=>{if(held!=null&&(dirs[held]===e.code||controls[e.code]===held))held=null}
onblur=()=>held=queued=null
for(const b of document.querySelectorAll('[data-k]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);manual(+b.dataset.k)}
 b.onlostpointercapture=()=>held=null
}
document.fonts.load('15px neo').then(()=>{
 ctx.scale(2,2);ctx.imageSmoothingEnabled=false
 frame=layer(640,480,paper);maps=[landscape(false),landscape(true)]
 reset();ready=true;requestAnimationFrame(paint)
})
