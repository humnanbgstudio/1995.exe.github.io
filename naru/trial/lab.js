'use strict'
const $=id=>document.getElementById(id),dirs=['ArrowDown','ArrowLeft','ArrowRight','ArrowUp']
const delta=[[0,1],[-1,0],[1,0],[0,-1]],jobs=['떠돌이'],moving=new Map(),s={now:0}
const versions=[...document.querySelectorAll('[data-v]')]
let cam=0,fresh=1,modern=true,dead,trial=5,samples,bag
let selected=2,hideUI=false,weapon=1,zoom=false
let me,rat,from,stepAt,attackAt,takeAt,aim,loot,logs,tab,buttons,started,auto=false,index,held,queued,lastRepeat
let terrain,ready=false,clock=0
// Browser trial: milliseconds, input code, optional turn-only flag.
const script=[
 [1133, 1, true],[1703, 1],[1899, 1],[2704, 2],[2901, 2],[3094, 2],
 [3292, 2],[3488, 2],[3686, 2],[3880, 2],[4076, 2],[4271, 2],
 [4467, 2],[4663, 2],[4861, 2],[5055, 2],[5604, 3],[5800, 3],
 [5996, 3],[6192, 3],[6387, 3],[6584, 3],[6779, 3],[6975, 3],
 [7170, 3],[8103, 2],[8299, 2],[8496, 2],[8692, 2],[8887, 2],
 [9083, 2],[10003, 0, true],[10403, 4],[11704, 2, true],[12103, 4],[13603, 4],
 [14804, 5],[15504, 6],[16703, 6],[17004, 2],[17200, 2],[18003, 0],
 [18199, 0],[18702, 1],[18899, 1],[19095, 1],[19292, 1],[19487, 1],
 [19683, 1],[19880, 1],[20075, 1],[20803, 0],[21000, 0],[21196, 0],
 [21391, 0],[21587, 0],[21783, 0],[21980, 0],[22503, 1],[22700, 1],
 [22896, 1],[23094, 1],[23288, 1],[23484, 1],[23680, 1],[23876, 1],
 [24071, 1],[24268, 1],[24463, 1],[26004, 0, true],[27004, 2],[27201, 2],
 [27395, 2],[27594, 2],[27788, 2],[27984, 2],[28180, 2],[28377, 2],
 [28572, 2],[28768, 2],[28963, 2],[30002, 3],[30200, 3],[30396, 3],
 [30591, 3],[30787, 3],[30983, 3],[31180, 3],[31375, 3],[31572, 3],
 [31768, 3],[32603, 2],[32800, 2],[32996, 2],[33194, 2],[33387, 2],
 [33583, 2],[33779, 2],[33975, 2],[34170, 2],[35003, 5],[35482, 1],
 [35921, 5],[36402, 1],[36845, 5],[37322, 1],[37764, 5],[38244, 1],
 [38684, 5],[39163, 1],[39604, 5],[40084, 1],[40524, 5],[41504, 6],
 [43003, 6],[43504, 0],[44003, 1],[44198, 1],[44395, 1],[45004, 0],
 [45199, 0],[45395, 0],[45592, 0],[45787, 0],[45984, 0],[46180, 0],
 [46376, 0],[46572, 0],[47504, 2],[47700, 2],[47895, 2],[48092, 2],
 [48288, 2],[48484, 2],[49203, 3],[50003, 1],[50198, 1],[50394, 1],
 [50593, 1],[50788, 1],[50984, 1],[51604, 0],[51800, 0],[51995, 0],
 [52804, 1],[53000, 1],[53196, 1],[53394, 1],[53589, 1],[53784, 1],
 [53979, 1],[54176, 1],[54371, 1],[54567, 1],[54765, 1],[55403, 3],
 [55600, 3],[56704, 1, true],[57603, 0, true]
]
function reset(run=false){
 me={id:0,x:8,y:18,face:0,slots:[0,0,0],armed:true,look:0,job:0,name:'나루',gear:0,lv:1,power:6,armor:0,hp:60,mp:30,pot:4,xp:0,need:30,coin:15,shard:0,charge:3,atk:0}
 rat={id:1,k:3,x:26,y:9,face:1,attack:-99,hp:11,maxhp:11}
 dead=pos(me)
 samples=groundItems.map((item,i)=>({item,x:22+i,y:8}))
 bag=[]
 moving.clear();stepAt=attackAt=takeAt=-Infinity;from=pos(me);events=[];$('events').textContent='';reactionAt=turnAt=-Infinity;steps=0
 loot=false;logs=['저문주막 〉 동쪽 골목 끝에서 북문으로 올라가세요.']
 held=queued=null;tab=index=0;auto=run;started=performance.now();sync()
}

let events=[],reactionAt,turnAt,steps,turnSign=0
const tests=[...document.querySelectorAll('#tests button')]
tests.forEach((btn,i)=>btn.onclick=()=>{
 trial=i+1
 selected=i?2:0;modern=i!==1;cam=i===4?2:0;fresh=i===3?0:1
 weapon=1;zoom=hideUI=false;reset(true)
})
function sync(){
 versions.forEach((el,i)=>{
  el.classList.toggle('on',i===selected)
  el.setAttribute('aria-pressed',i===selected)
 })
 $('stride').textContent=(modern?'신규':'기존')+' 보행 G'
 $('cam').textContent='CAM-'+ 'ABC'[cam]+' C'
 $('field').textContent=(fresh?'숲길':'들판')+' F'
 tests.forEach((btn,i)=>btn.classList.toggle('on',trial===i+1))
 $('arm').textContent=['맨손','목검','철검'][weapon]+' W'
 $('zoom').textContent=zoom?'원래 크기 Z':'4배 확대 Z'
 $('hide').textContent=hideUI?'UI 켜기 U':'UI 끄기 U'
 $('sound').textContent=muted?'소리 끔 M':'소리 켬 M'
 $('run').textContent=auto?'■ 직접 조작':'▶ 60초 재생'
}
function message(t){logs.push(t);if(logs.length>4)logs.shift()}
function goal(){
 if(bag.length&&me.y===8)return '쉼표로 견본 줍기 · I 가방'
 if(me.shard){
  if(me.y>=17)return '마을 복귀 · R로 다시 시작'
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
  const [dx,dy]=delta[d]
  let x=me.x+dx,y=me.y+dy
  if(y===9&&((x===39&&!fresh)||(x===0&&fresh))){
   fresh=1-fresh;x=fresh?1:38;me.x=x-dx;dead=pos(me);sync()
   message(fresh?'동쪽 솔숲길':'서쪽 달빛들판')
  }
  if(!clearTile(x,y)||
     (fresh&&clusters.some(([a,b])=>a===x&&b===y))||rat.hp&&x===rat.x&&y===rat.y)return
  steps++;from=pos(me);stepAt=now;me.x=x;me.y=y;takeAt=-Infinity
  tone((x+y)%2?115:135,51,.071,.022)
  if(y===12&&dy<0)message((fresh?'솔숲길':'달빛들판')+' 〉 오른쪽 흙길에 들쥐가 있습니다.')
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
   loot=false;me.coin+=20;me.shard++;message('획득 〉 쥐꼬리 1 · 엽전 20냥')
   tone(880,880,.13,.035,.18);tone(1320,1320,.21,.022,.25)
  }else if(samples.some(o=>o.x===me.x&&o.y===me.y)){
   const item=samples.splice(samples.findIndex(o=>o.x===me.x&&o.y===me.y),1)[0].item
   bag.push(item);message('견본 획득 〉 '+item.name)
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
  if(clock>=60000){auto=false;sync()}
 }else if(queued!=null&&ms-stepAt>=143){
  const d=queued;queued=null;act(d,false,ms);lastRepeat=ms
 }else if(held!=null&&ms-lastRepeat>=(held===4?370:155)){
  act(held,false,ms);lastRepeat=ms
 }
}
function button(x,y,w,h,fn){buttons.push({x,y,w,h,fn})}
function inventory(x,y){
 bag.forEach((item,i)=>drop65(x+8+16*i,y+136,item))
 for(const [i,t] of ['소지품',['맨손','목검','철검'][weapon],'약초  4','쥐꼬리  '+me.shard,'엽전  '+me.coin+'냥','I 닫기'].entries())txt(x,y+i*23,t,B)
}
function panelUI(w,h){
 const name=me.y<=12?(fresh?'솔숲길':'달빛들판'):me.y<17?'북문':'저문나루'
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
  villager(selected,x+Math.floor(r/2),295,0,{weapon})
  txt(x+14,329,['맨손','목검','철검'][weapon]+'　 공격 '+me.power,B);txt(x+14,353,'쥐꼬리  '+me.shard,B)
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
  if(loot){drop65(x-6,y,groundItems[0]);drop65(x+7,y,groundItems[1])}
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
 const progress=cam===1?round(t*8)/8:t
 const [x,y]=pos(me).map((a,i)=>round(from[i]+(a-from[i])*progress))
 const centre=[x,y].map((a,i)=>{
  const margin=i?15:22
  dead[i]=Math.max(a-margin,Math.min(a+margin,dead[i]))
  return cam===2?dead[i]:a
 })
 const age=ms-attackAt,pickup=ms-takeAt,current=events.at(-1)
 const active=age>=0&&age<440,face=active?aim:me.face
 const offsets=modern?walk65(steps,t,elapsed):gait(steps,t,6,elapsed)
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
 c.scale(scale,scale);c.translate(-centre[0],-centre[1])
 const world=terrain[fresh]
 c.drawImage(world.bg,0,0)
 for(const o of samples)drop65(...pos(o),o.item)
 const [rx,ry]=pos(rat)
 let pose
 const stack=world.layers.filter(o=>o.x<centre[0]+237&&o.x+o.w>centre[0]-237&&o.y<centre[1]+202&&o.y+o.h>centre[1]-202)
 stack.push({depth:ry,paint:()=>enemy(rx,ry,ms)},{depth:y,paint:()=>{
  shade(x,y,10,3)
  pose=villager(selected,x,y,face,m)
  if(!zoom)txt(x,y-54,active&&age>=160&&!current?.hit?'빗나감':'나루',P,12,true,true)
 }})
 stack.sort((a,b)=>a.depth-b.depth)
 for(const part of stack)if(part.paint)part.paint();else c.drawImage(part.img,part.x,part.y)
 if(current&&age>=160&&current.shown==null){
  current.shown=round(ms-started)
  current.contactPose=pose?.phase===2
  message(current.hit?'명중 · 들쥐 '+rat.hp+' / 11':'빗나감 · 한 칸 앞을 확인하세요.')
  if(!rat.hp)message('사냥 성공!  [,] 전리품 줍기')
  $('events').textContent=events.slice(-5).map(e=>[e.hit?'명중':'빗나감',e.input+'ms 판정',e.shown+'ms 타격','피격 '+(e.reaction??'없음')].join('　')).join('\n')
 }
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
$('stride').onclick=()=>{modern=!modern;sync()}
$('cam').onclick=()=>{cam=(cam+1)%3;dead=pos(me);sync()}
$('field').onclick=()=>{if(!fresh&&clusters.some(([a,b])=>a===me.x&&b===me.y)){
 message('나무가 있는 자리입니다. 한 칸 옮겨 주세요.');return
 }
 fresh=1-fresh;sync()
}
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
 if((e.code==='Space'||e.code==='Enter')&&e.target.tagName==='SUMMARY')return
 if(!ready||e.altKey||e.metaKey||e.ctrlKey)return
 const k=e.code,d=dirs.includes(k)?dirs.indexOf(k):controls[k]
 if(d!=null)e.preventDefault()
 if(e.repeat)return
 if(d!=null){manual(d,e.shiftKey);return}
 if(/^Digit[123]$/.test(k))versions[+k[5]-1].click()
 const id={KeyF:'field',KeyC:'cam',KeyH:'flinch',KeyG:'stride',KeyZ:'zoom',KeyW:'arm',KeyR:'reset',KeyU:'hide',KeyM:'sound',KeyP:'run'}[k]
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
 terrain=[makeWorld(false),makeWorld(true)]
 reset();ready=true;requestAnimationFrame(paint)
})
