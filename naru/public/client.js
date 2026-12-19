const input=document.querySelector('input')
let maps,frame,s,me,tab=0,dialog=null,busy=false,queue=[],held='',last=0,logs=[],seen=0,scroll=0,mode='',buttons=[]
const zones=['저문나루','달빛들판','달그늘 숲','월식굴','갈대여울','빈 숯가마'],dirs=['ArrowDown','ArrowLeft','ArrowRight','ArrowUp']
const pos=p=>[14+p.x*28,22+p.y*27]
function panel(x,y,w,h){
 bevel(x,y,w,h,'#613b21','#391919','#ebbb74')
 bevel(x+2,y+2,w-4,h-4,'#bca577',D,'#fff0bd')
 bevel(x+4,y+4,w-8,h-8,'#d7c69b','#a18a62','#b19b6c')
 speck(x+5,y+5,w-10,h-10,w*h/2,['#84542a19','#fff0bf30','#e7bc8015'])
}
function knot(x,y){
 for(let j=8;j>0;j-=2){disk(x,y,j,j,j%4?'#a05c2b':B);disk(x-1,y-1,j-1,j-1,j%4?'#693018':'#d69246')}
 dot(x-2,y-2,G)
}
function jewel(x,y,col){
 disk(x,y,22,22,B);disk(x,y,21,21,G);disk(x,y,20,20,'#543120')
 for(let i=0;i<28;i++){
 let a=i*Math.PI/14;box(x+19*Math.sin(a),y+19*Math.cos(a),2,2,i%2?G:'#a56732')
 }
 let grad=c.createRadialGradient(x-5,y-8,0,x,y,18)
 grad.addColorStop(0,'#fff8dc');grad.addColorStop(.16,col[0]);grad.addColorStop(.69,col[1]);grad.addColorStop(.9,'#150e1b');grad.addColorStop(1,col[0])
 disk(x,y,17,17,grad);disk(x-6,y-8,3,2,'#fffde7');box(x-9,y-6,1,3,P)
}
function paper(){
 wood(0,0,640,480)
 for(let y=0;y<480;y+=14)for(let x of [4,433,635]){
  for(let i=0;i<4;i++){line(x-3+i,y,x+i,y+7,i%2?G:B);line(x+i,y+7,x-3+i,y+14,i%2?'#b27440':B)}
 }
 for(let y of [2,375,476])for(let x=5;x<425;x+=15){
  box(x,y,13,2,B);box(x+1,y+1,9,1,'#d59655')
 }
 bevel(8,13,424,361,D,'#381616',G)
 panel(8,386,424,88);panel(438,8,194,286);panel(438,296,194,83)
 for(let i=0;i<6;i++){
 let x=492+18*i
 disk(x,48,12+i%3*3,7+i%3*3,'#b59c71');disk(x,50,11+i%3*3,6+i%3*3,'#d7c69b')
 }
 for(let i=0;i<4;i++)for(let j=0;j<15;j++){
 let u=535+Math.floor(82*Math.cos(Math.PI*j/14)),v=56-Math.floor(35*Math.sin(Math.PI*j/14))
 disk(u,v,2,2,'#a88d64')
 }
 txt(535,46,'짭람의나라','#683725',20,true)
 for(let [x,y] of [[7,8],[430,8],[7,374],[430,374],[7,473],[430,473],[634,8],[634,473]])knot(x,y)
 wood(439,381,193,92)
 bevel(481,383,148,86,'#432419','#2d1410','#e79e56')
 jewel(462,404,['#9ad9e4','#213665']);jewel(462,449,['#ffcc68','#a93417'])
 for(let j=0;j<3;j++)bevel(446+j*60,56,58,20,'#b39b72','#f4dea6','#6e5136')
 for(let i=0;i<5;i++)bevel(445,80+16*i,178,16,'#cfb88e','#f0d6a0','#a58963')
 for(let [x,y] of [[535,135],[501,166],[535,166],[569,166],[535,197]])bevel(x-16,y-14,32,30,'#ceba90','#91764e','#f9e2aa')
 bevel(445,216,180,70,'#c6b386','#856443','#fee6b0')
}
const recentNotice=new Map()
function add(t,col=B,kind=4){
 const now=performance.now()
 if(col==='#7b2010'&&now-(recentNotice.get(t)??-3000)<2000)return
 if(col==='#7b2010'){if(recentNotice.size>90)recentNotice.clear();recentNotice.set(t,now)}
 logs.push([t,col,kind]);if(logs.length>90)logs.shift();scroll=0
}
function button(x,y,w,h,fn){buttons.push({x,y,w,h,fn})}
function gem(x,y){
 for(let j=0;j<7;j++)box(x-3+Math.abs(3-j),y-3+j,7-2*Math.abs(3-j),1,'#1b605e')
 box(x-1,y-2,2,4,'#84ffde');dot(x,y-2,P)
}
function stats(){
 const p=me
 for(let i=0;i<3;i++){
 let x=446+i*60
 if(tab===i)bevel(x,56,58,20,'#62351e',G,D)
 txt(x+29,71,['장비 S','짐 I','안내 ?'][i],tab===i?P:B,12,true)
 button(x,56,58,20,()=>tab=i)
 }
 if(tab===0){
 txt(452,93,'이름　 '+p.name);txt(452,109,'신분　 '+jobs[p.job]+'　Lv.'+p.lv)
 txt(452,124,'공격 '+p.power+'   방어 '+p.armor+'   약초 '+p.pot)
 disk(535,135,6,5,D);box(528,135,15,3,'#ac772f');box(534,134,3,3,G)
 play.panel(p)
 gem(569,166)
 for(let a of [-6,2]){box(535+a,191,5,10,D);box(535+a,199,7,3,B);box(536+a,193,3,1,G)}
 ;[', 줍기','H 인사','V 손짓'].forEach((v,i)=>{
 const x=451+56*i
 bevel(x,221,55,19,'#693f2a',P,D);txt(x+27,235,v,P,12,true)
 button(x,221,55,19,()=>key(['Comma','KeyH','KeyV'][i]))
 })
 txt(454,257,'B 사냥 도감　'+[1,2,4].filter(i=>p.book&i).length+' / 3',B)
 button(450,241,170,18,()=>key('KeyB'))
 txt(454,276,'2 꽃바람　'+(p.charge===3?'준비':'충전'),B)
 for(let i=0;i<3;i++)if(p.charge>i)gem(582+i*14,271);else disk(582+i*14,271,3,3,'#91764e')
 button(450,260,170,23,()=>key('Digit2'))
 }else if(tab===3){
 box(444,80,182,205,'#d4c198')
 const n=[1,2,4].filter(i=>p.book&i).length
 txt(535,98,'숲 친구 도감  '+n+' / 3',B,12,true)
 for(let i=0;i<3;i++){
  const y=106+i*45,found=p.book&(1<<i)
  bevel(451,y,40,40,found?'#758d6e':'#987f61',B,P)
  c.save();c.translate(471,y+34)
  if(!found)c.globalAlpha=.38
  drawMob({k:i,face:0,attack:-100},0,0,1,performance.now())
  c.restore()
  txt(499,y+15,['산토끼','불여우','그늘박쥐'][i])
  txt(499,y+32,found?'★ 모았어!':['달빛들판','달그늘 숲','숲 · 월식굴'][i],found?'#126343':'#804128')
 }
 txt(535,258,n===3?'도감 완성!':'세 종류를 찾아보세요.',B,12,true)
 txt(535,276,'B 닫기',B,12,true)
 }else{
 box(444,80,182,205,'#d4c198')
 const lines=tab===1?['공격 '+p.power+'  방어 '+p.armor+'  강화 +'+p.blade,'약초 '+p.pot+' [E]  달조각 '+p.shard,'─ 장비 순환 · 해제 ─',...['X 무기','Z 옷','R 머리'].map((v,i)=>v+'  '+(!i?weaponTitle(p):itemNames[p.slots[i]])),...[[1,2,8],[3,4,5],[6,7]].map(ids=>ids.filter(n=>p.owned.includes(n)).map(n=>itemNames[n]).join(' ')||'·'),'C 공방  '+['조끼','매듭','옥'].filter((v,i)=>p.gear&(1<<i)).join(' '),...[[0,1],[2,3,4]].map(ids=>ids.map(i=>materials[i]+' '+p.bag[i]).join(' '))]:['방향키 이동  Shift 회전','A 검격　1 월광술','2 꽃바람　3 비기',', 줍기　Shift+, 모두','F 대화　E 약초','T 이동 · 귀환','G 파티　Shift+G 탈퇴','J 전직　C 제작',', 줍기 H 인사 V 손짓','Enter 말하기　N 소리','F2 별명　Esc 닫기','K 기술 L 재료 Shift+P 약 Y 성장']
 lines.forEach((t,i)=>txt(451,95+i*16,t))
 }
 guide(p)
 txt(489,397,p.name+'　 '+p.lv+'성',P)
 ;[['체력',p.hp,p.maxHP,'#c6381a'],['마력',p.mp,p.maxMP,'#355fac'],[p.lv>=99?'수련':'경험',p.lv>=99?p.points:p.xp,p.need||400,'#419561']].forEach(([t,n,max,col],i)=>{
 let y=402+i*16
 bevel(488,y,136,14,D,'#281311','#9d7041')
 box(490,y+2,Math.min(132,Math.floor(n/max*132)),9,col);box(490,y+3,Math.min(132,Math.floor(n/max*132)),2,'#fff3aa55')
 txt(492,y+11,t,P,12,false,true);txt(576,y+11,n+' / '+max,'#fff3c8',String(n).length+String(max).length>11?9:12,true,true)
 })
 txt(490,463,'金 '+p.coin+'냥',G);txt(557,463,('000'+p.x).slice(-3)+' '+('000'+p.y).slice(-3),P)
 button(440,382,42,44,()=>tab=1);button(440,427,42,44,()=>tab=2)
}
function bubble(x,y,t,color=P){
 let w=Math.min(396,Math.ceil(c.measureText(t).width)+14)
 x=Math.max(w/2+1,Math.min(419-w/2,x));y=Math.max(21,y)
 let u=Math.floor(x-w/2)
 box(u,y-18,w,19,D);box(u+1,y-17,w-2,17,color);box(u+2,y-16,w-4,15,'#352318')
 for(let i=0;i<5;i++)box(x-4+i,y+i,9-i*2,1,D)
 txt(x,y-4,t,color,12,true)
}
function paint(ms){
 buttons=[]
 if(titleOpen){titleScreen(ms);requestAnimationFrame(paint);return}
 c.drawImage(frame,0,0)
 if(me){
 field(ms);hud()
 if(window.caption){box(200,18,226,21,D);txt(206,33,window.caption,P,12)}
 txt(392,12,'로그아웃',P,12,true,true);button(358,0,68,15,logout)
 txt(220,12,'◆  '+zones[me.z]+'  ◆',P,12,true,true)
 txt(39,12,solo?'혼자 하기':'접속 '+s.count,P,12,true,true)
 ;['전체','전투','획득','채팅','시스템'].forEach((t,i)=>chip(11+i*46,376,45,18,t,()=>{logFilter=i;scroll=0},logFilter===i))
 chip(245,376,88,18,'말하기',()=>write('chat'))
 chip(335,376,94,18,me.death?'부활 대기':'상호작용 F',()=>!me.death&&key('KeyF'))
 const list=logs.filter(row=>!logFilter||row[2]===logFilter)
 let end=Math.max(0,list.length-scroll)
 list.slice(Math.max(0,end-(input.hidden?5:3)),end).forEach(([t,col],i)=>txt(16,409+i*14,t,col))
 if(tab===3&&!dialog){
  menu('사냥 도감',[0,1,2].map(i=>beasts[i]+' · '+((me.book>>i)&1?'기록 완료':'미발견')), [['닫기',()=>{}]])
  tab=1
 }
 if(dialog?.cab){paintCabinet()}else if(dialog?.chart){buttons=[];chart()}else if(dialog){
 buttons=[]
 const {title,lines,opts}=dialog
 let h=55+lines.length*18+opts.length*23,y=Math.round(189-h/2)
 wood(55,y,330,h);panel(60,y+5,320,h-10)
 txt(220,y+25,title,B,16,true);if(itemArt.has(title))icon(title,107,y+20)
 if(dialog.preview){c.save();c.translate(91,y+22);inventoryArt(dialog.preview);c.restore()}
 lines.forEach((t,i)=>txt(74,y+46+i*18,t,t.startsWith("부족")?"#912018":B,t.length>24?10:12))
 opts.forEach(([t],i)=>{let v=y+53+lines.length*18+i*23;bevel(76,v-13,284,20,'#764528','#ecc483',B);const id=dialog.icons?.[i];if(id!=null)ability(id,88,v-4);txt(id==null?85:102,v+1,((i+1)%10)+'. '+t,P,id==null?12:11);button(76,v-13,284,20,()=>choose(i))})
 txt(358,y+24,'×',B,16);button(347,y+6,28,24,()=>dialog=null)
 }
 }else txt(220,180,logs.at(-1)?.[0]||'저문나루에 들어가는 중…',P,12,true)
 requestAnimationFrame(paint)
}
function choose(i){
 const fn=dialog?.opts[i]?.[1]
 if(fn){dialog=null;fn()}
}
function talk(i){
 if(me.z===32&&Math.abs(me.x-44)+Math.abs(me.y-4)<=1)return send("cache")
 if(me.z===25&&Math.abs(me.x-25)+Math.abs(me.y-5)<=1)return send('cache')
 const here=locals().map(([n,x,y])=>[n,Math.abs(x-me.x)+Math.abs(y-me.y)]).sort((a,b)=>a[1]-b[1])
 if(i==null&&me.z===6){
  if(Math.abs(me.x-14)+Math.abs(me.y-9)<=2)return squareAction('bell')
  if(Math.abs(me.x-8)+Math.abs(me.y-8)<=2)return squareAction('board')
  if(Math.abs(me.x-20)+Math.abs(me.y-8)<=2)return squareAction('well')
 }
 if(i==null&&me.z===26&&here[0][1]>2){
  const stall=city.sites[26].find(([a,b,d,e,k])=>k!=='pine'&&me.x>=a-1&&me.x<=d+1&&me.y>=b-1&&me.y<=e+1)
  if(stall&&stall[4]!=='herb'){
   const [name,words,z]={fish:['나루 어물전','서문 갈대밭에서 수달이 그물을 찢어 놨어요.',17],fruit:['곶감 좌판','숯가마 가는 길에 감나무가 많지요.',33],silk:['비단전','돌담골 베틀에서 짠 고운 명주랍니다.',27]}[stall[4]]
   return menu(name,[words],[['길 보기 · '+zones[z],()=>guideToZone(z)],['구경하기',()=>{}]])
  }
 }
 i??=here[0]?.[0]
 if(!here.some(([n,d])=>i===n&&d<=2))return mission()
 held=''
 if(i>=6)return menu(s.npcs[i][2],[['구운 조기 · 체력 45','비단 수련복 · 방어 1','곶감 · 마력 10'][i-6],me.coin+'냥 보유'],[[[8,60,6][i-6]+'냥에 구입',()=>send('stall',{i})],['닫기',()=>{}]])
 dialog={title:s.npcs[i][2],lines:[
 me.quest?[performance.now()<rewardUntil?'덕분에 오늘 밤 등불을 밝힐 수 있겠소.':'어서 오시오. 오늘도 들판에 나가시는가?']:
 [me.shard>=3?'오, 달조각을 모두 모아 왔구나!':me.shard?'아직 달조각이 '+(3-me.shard)+'개 모자라는구먼.':'창고쥐굴에서 달조각 세 개를 구해 주겠소?',
 '세 개를 건네면 30냥을 드리리다.'],
 ['약초 한 뿌리로 체력을 30 회복한다오.'],[weaponTitle(me)+' · '+me.coin+'냥',me.blade>=3?'최고 단계':me.armed?'공격 '+me.power+' → '+(me.power+3)+' · 강화비 '+[60,180,540][me.blade]+'냥':'W로 먼저 무기를 드세요.'],
 ['검은 눈앞 한 칸, 월광술은 네 칸까지 닿지.','Shift를 누르고 방향을 돌려 보게.'],
 ['달 밝은 밤에 강 건너 사라진 뱃사공…','그가 남긴 것이 달조각이라 하더군.'],
 ['동쪽 길로 나가면 달빛들판이오.','돌아오려면 서쪽으로 오시오.']][i],
 opts:[...(i===0?[...(!me.quest?[['달조각 세 개 건네기',()=>send('quest')]]:[]),['쉬어 가기',()=>send('rest')],['개인 보관함',storeMenu]]:i===1?[['약초 사기 · 5냥',()=>send('buy')],['약방',market],['재료 팔기',()=>bags(true)],['회복약 조제',()=>workshopMenu(1)]]:i===2?[[me.blade>=3?'최고 단계':'검 강화 · '+[60,180,540][me.blade]+'냥',()=>send('blade')],['철갑옷 제작 · 20성',()=>menu('철갑옷 · 성공률 100%',['철광석 '+me.bag[9]+'/30　단단한 가죽 '+me.bag[8]+'/15','석탄 '+me.bag[10]+'/10 · 비용 3000냥','엽전 '+me.coin+' → '+(me.coin-3000)+'냥','방어 '+me.armor+' → '+(me.armor+5-({3:1,4:3,5:5}[me.slots[1]]||0))],[['제작',()=>send('forge')]])],['철검 구입 · 120냥',()=>send('sword')],['장비와 연마석 제작',()=>workshopMenu(2)]]:[]),...(masters[me.job]===i?[['사부 · 기술 배우기',()=>school(true)],['수련약 보충',()=>send('aid')]]:[]),['돌아가기',()=>{}]]}
}
function write(type){
 held='';mode=type;input.value='';input.hidden=false
 input.placeholder=type==='invite'?'초대할 친구의 게임 별명':type==='chat'?'말하기 (개인정보 금지)':'새 별명 1~7자 (실명 금지)'
 input.maxLength=type==='chat'?56:7;input.focus()
}
function key(k,shift=false){
 if(!me||!input.hidden)return
 if(dialog?.cab)return cabinetKey(k)
 if(!dialog&&!me.death&&(k==='KeyI'||k==='KeyS')){
  tab=k==='KeyI'?1:0;return cabinet(tab)
 }
 if(dialog?.skillId!=null&&shift&&/^Digit/.test(k)){
  send('bind',{i:(Number(k[5])+6)%10,value:dialog.skillId});dialog=null;buttons=[];return
 }
 if(dialog){if(k==='Escape'||(k==='KeyM'&&dialog.chart)){dialog=null;buttons=[]}else if(k==='Enter'||k.startsWith('Digit'))choose(k==='Enter'?0:(Number(k.slice(5))||10)-1);return}
 if(me.death&&['KeyT','KeyU'].includes(k))return send(k==='KeyT'?'return':'charm')
 if(me.death&&![...dirs,'Enter','Quote'].includes(k))return
 if(k==='F3')return cycleCamera()
 if(k==='KeyO')return tradeMenu()
 if(k==='KeyM')return atlas()
 if(k==='KeyQ'){tab=5;return mission()}
 if(k==='F1'||k==='Slash')return helpMenu()
 if(k==='KeyK')tab=4
 if(!shift&&/^Digit[123]$/.test(k)&&me.bar[6+Number(k[5])]!=null)return barUse(6+Number(k[5]))
 if(!shift&&/^Digit[4-90]$/.test(k)){
  const i=(Number(k[5])||10)-4
  if(me.bar[i]!=null||i>4)return barUse(i)
 }
 if(play.key(k))return
 adventureKey(k,shift)
 if(dirs.includes(k)){
 const dir=dirs.indexOf(k)
 if(!shift&&performance.now()-lastTile<138){nextTile=dir;return}
 if(!shift)lastTile=performance.now()
 nextTile=null;send(shift?'turn':'step',{dir})
 }
 if(k==='KeyA'||k==='Space')send('hit')
 if(k==='KeyB')tab=tab===3?0:3
 if(['KeyH','KeyV'].includes(k))send('pose',{pose:{KeyH:'bow',KeyV:'wave'}[k]})
 if(k==='Digit2')send('bloom')
 if(k==='Digit1')send('spell')
 if(k==='KeyN'){muted=!muted;add(muted?'효과음 끔':'효과음 켬')}
 if(k==='KeyE')send('pot')
 if(k==='KeyW')send('weapon')
 if(k==='Comma')send('take',{all:shift})
 if(k==='KeyF')talk()
 if(k==='Escape')tab=0
 if(k==='F1'||k==='Slash')tab=2
 if(k==='Enter'||k==='Quote')write('chat')
 if(k==='F2')write('rename')
}
let lastTile=-999,nextTile=null
function press(k,shift){
 if(!dialog&&!shift&&(dirs.includes(k)||['KeyA','Space','Digit1'].includes(k))){held=k;last=performance.now()}
 key(k,shift)
}
onkeydown=e=>{
 if(e.target===nickname){
  if(e.code==='Enter'&&!e.isComposing)enterGame()
  return
 }
 if(!form.hidden){
  if(e.code==='Escape'&&!form.hidden)closeAccount()
  return
 }
 if(e.code==='AltLeft'||e.code==='AltRight'){altNames=true;return}
 if(e.isComposing||e.metaKey||e.ctrlKey||e.altKey)return
 if(!input.hidden){
 if(e.key==='Enter'||e.key==='Escape'){
 e.preventDefault()
 const text=input.value.trim()
 if(text&&e.key==='Enter'){if(mode==='amount')amountAction?.(Number(text));else send(mode,{name:text,text})}
 input.hidden=true;input.blur()
 }
 return
 }
 if(['Space','Enter','Quote','F1','F2','F3','Slash',...dirs].includes(e.code))e.preventDefault()
 if(titleOpen){if(!e.repeat)titleKey(e.code);return}
 if(routeWalk)nextTile=null
 routeWalk=null
 if(!e.repeat)press(e.code,e.shiftKey)
}
onkeyup=e=>{if(e.key==='Alt')altNames=false;if(held===e.code)held=''}
onblur=()=>{routeWalk=null;altNames=false;held='';nextTile=null}
canvas.onclick=e=>{
 let x=e.offsetX*640/canvas.clientWidth,y=e.offsetY*480/canvas.clientHeight
 pointer.x=x-10;pointer.y=y-15
 if(titleOpen&&!form.hidden)return
 if(!input.hidden){input.hidden=true;return}
 if(dialog&&!dialog.chart&&(x<39||x>406||y>406)){dialog=null;return}
 buttons.slice().reverse().find(b=>x>=b.x&&y>=b.y&&x<b.x+b.w&&y<b.y+b.h)?.fn()
}
canvas.addEventListener('pointermove',e=>{
 if(!titleOpen||dialing||choosingLook||titleHelp||!form.hidden||(!e.movementX&&!e.movementY))return
 const x=e.offsetX*640/canvas.clientWidth,y=e.offsetY*480/canvas.clientHeight
 const idx=Math.floor((y-236)/33)
 if(x>=90&&x<=330&&idx>=0&&idx<5)choice=idx
})
canvas.onwheel=e=>{if(e.offsetY*480/canvas.clientHeight>386){e.preventDefault();scroll=Math.max(0,Math.min(logs.length-5,scroll-Math.sign(e.deltaY)))}}
for(let b of document.querySelectorAll('nav button')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(b.dataset.k,false)}
 b.onlostpointercapture=()=>held=''
}
function send(a,d={}){
 if(['hit','spell','skill','bloom'].includes(a)){routeWalk=null;nextTile=null}
 if(queue.length<4)queue.push({a,...d})
 poll()
}
function update(data){
 const old=me
 me=data.me
 const curriculum=(data.city||city)?.curriculum
 me.manual=(me.checks||[]).map((check,i)=>({...curriculum[me.job-1][i],check}))

 if(!old){
 goal=null
 add('저문성 〉 방향키나 바닥 클릭으로 이동 · F1 도움말','#902743')
 if(!me.quest)add('연화 〉 창고쥐굴에서 달조각 셋을 구해 주세요.')

 }
 if(old&&me.book!==old.book){
 for(let i=0;i<3;i++)if((me.book^old.book)&(1<<i))add('도감에 '+['산토끼','불여우','그늘박쥐'][i]+' 그림을 붙였어요! [B]','#1e5345')
 if(me.book===7)add('사냥 도감을 완성했습니다!','#902743')
 }
 if(old){
 if(me.hit>old.hit||me.atk>old.atk||me.hp<old.hp||me.earned>old.earned){routeWalk=null;nextTile=null}
 changes(old)
 if(data.drops.some(d=>d.gear&&city.gear[d.gear.key].grade>=2&&!s.drops.some(o=>o.gear?.uid===d.gear.uid))||
    me.kit.some(r=>r.origin!=null&&city.gear[r.key].grade>=2&&!old.kit.some(q=>q.uid===r.uid)&&!s.drops.some(o=>o.gear?.uid===r.uid))){
  tone(740,880,.14,.05);tone(1109,1480,.29,.05,.1)
 }
 if(me.stamps>old.stamps)add('두령의 인장 획득 · '+me.stamps+'개', '#78398c')
 for(const item of me.kit||[])if(!old.kit?.some(q=>q.uid===item.uid)){
  const r=city.gear[item.key]
  add('장비 획득 · '+city.grades[r.grade]+' '+r.name+'  [I]',r.grade>=2?'#683485':'#16504a',2)
 }
 if(old.earned<me.earned){held='';queue=queue.filter(d=>!['hit','spell'].includes(d.a))}
 if(me.death&&!old.death){dialog=null;routeWalk=null;goal=null;held=''}
 if(me.revived!==old.revived)add('부활했습니다. 공격 시 보호 해제.','#932828')
 for(const i of me.owned)if(!old.owned.includes(i))add('장비 획득 · '+itemNames[i]+'  [I] 가방','#16504a')
 if(me.seal>old.seal)add('사문 무기 증표 '+me.seal+'단계 · 공격력 +'+2*me.seal,G)
 if(me.job!==old.job&&me.job)add('사부 · '+s.npcs[masters[me.job]][2]+'  F 대화 · K 기술','#145050')
 if(me.invite&&!old.invite)add(me.invite.name+'님의 파티 초대 · G로 확인','#863622')
 if(data.party.length!==s.party.length)add(me.leader?'일행 '+data.party.length+'명 · 10칸 내 기여 시 분배':'파티가 종료되었습니다.','#13564b')
 if(me.gift&&me.gift[0]!==old.gift?.[0])add(me.gift[1]+' → 약초 +1 · E 복용','#175133')
 for(const q of data.party){
  if(q.id===me.id)continue
  const prev=s.party.find(a=>a.id===q.id)
  if(!q.hp&&prev?.hp!==0)add(q.name+' 혼령 · '+zones[q.z]+' · T로 귀환 가능','#9d2219')
  else if(q.hp&&q.hp*4<=q.maxHP&&(!prev||prev.hp*4>q.maxHP))add(q.name+' 위기 · G로 약초 전달','#a0291a')
 }
 if(me.earned>old.earned){
  const share=me.share
  add('경험 +'+(me.earned-old.earned)+(share?' · '+share[3]+'인 · 내 몫 '+share[2]+'냥'+(me.autoLoot?' 자동 획득':' 바닥') :''),'#185446',1)
 }
 }
 track(data,old)
 if(data.city)setupCity(data.city)
 const previous=s?.deal
 s=data
 updateDeal(previous,s.deal)
 if(me.history&&!s.deal)tradeHistory(me.history)
 for(let [,n,t,at] of s.chat)if(at>seen){
 let line=n+' 〉 '+t
 while(line){let k=1;c.font='12px neo';while(k<=line.length&&c.measureText(line.slice(0,k)).width<398)k++;add(line.slice(0,k-1),'#263651',3);line=line.slice(k-1)}
 seen=at
 }
 if(old&&me.blade>old.blade)menu('강화 성공',[weaponTitle(old)+' → '+weaponTitle(me),'공격력 '+old.power+' → '+me.power,(old.coin-me.coin)+'냥 사용 · 잔액 '+me.coin+'냥'],[['장비 확인',()=>{tab=0}]])
 else if(s.notice)add(s.notice,'#7b2010')
}
let disconnected=false
let lastSync=-Infinity
async function poll(){
 if(titleOpen||busy||loggingOut)return
 const live=!solo&&sharedLink.enabled&&sharedLink.available()
 if(!solo&&me&&!queue.length&&performance.now()-lastSync<(live?94:sharedLink.enabled?500:0))return
 lastSync=performance.now()
 busy=true
 const d=queue.shift()||{a:me?'sync':'join'}
 try{
 let res=solo||live?null:await fetch('play',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d),signal:AbortSignal.timeout(3500)})
 if(res&&!res.ok)throw Error('world unavailable')
 let data=solo?await solo.play(d):live?await sharedLink.request(d):await res.json()
 if(loggingOut)return
 if(data.authRequired||data.needsLook){location.reload();return}
 if(!data.me){queue=[{a:'join'}];held=''}
 else update(data)
 if(disconnected)add('다시 연결되었습니다.')
 disconnected=false
 }catch(error){if(live)queue=[];console.error(error);if(!disconnected)add('서버에 연결할 수 없습니다. 재시도 중…');disconnected=true;held=''}
 finally{busy=false;if(queue.length)queueMicrotask(poll)}
}
document.fonts.load('12px neo').then(()=>{
 ctx.scale(2,2);ctx.imageSmoothingEnabled=false
 maps=[village()];frame=layer(640,480,paper)
 requestAnimationFrame(paint);poll()
 setInterval(()=>{
 if(routeWalk&&!busy&&!queue.length&&performance.now()-lastTile>=151)return advance()
 if(nextTile!==null&&performance.now()-lastTile>=143){
 const dir=nextTile;nextTile=null
 if(!dialog&&input.hidden)key(dirs[dir])
 }else if(held&&performance.now()-last>=(dirs.includes(held)?155:370)){last=performance.now();key(held)}
 else poll()
 },54)
})
