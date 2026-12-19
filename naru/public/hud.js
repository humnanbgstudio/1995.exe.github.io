let bagPage=0,logFilter=0,flights=[],lastPress=0
function chip(x,y,w,h,label,fn,active=false){
 bevel(x,y,w,h,active?'#813a23':'#49291d',active?'#fff1ae':'#d6a36c',D)
 txt(x+Math.floor(w/2),y+Math.floor(h/2)+5,label,active?'#fff0bf':'#e6bd82',12,true)
 button(x,y,w,h,fn)
}
function piles(){
 const byTile=new Map()
 for(const d of s.drops){
  const id=d.x*100+d.y
  if(!byTile.has(id))byTile.set(id,{x:d.x,y:d.y,counts:new Map()})
  const bag=byTile.get(id).counts
  if(d.money)bag.set('엽전',(bag.get('엽전')||0)+d.money)
  for(const n of d.goods)bag.set(n,(bag.get(n)||0)+1)
 }
 return byTile.values()
}
function lootList(d,page=0){
 const rows=[...d.counts]
 const take=name=>walkTo(d.x,d.y,()=>send('take',{all:true,at:[d.x,d.y],name}),1)
 menu('내 전리품',['한 가지를 고르거나 모두 주우세요.'],[
 ['모두 줍기',()=>take(null)],...rows.slice(page*7,page*7+7).map(([name,n])=>[name+' × '+n,()=>take(name)]),
 ...(rows.length>7?[['다음 쪽',()=>lootList(d,(page+1)%Math.ceil(rows.length/7))]]:[])])
}
function floorLoot(left,top){
 let hover=null
 for(const d of piles()){
  const [x,y]=pos(d),a=x-left,b=y-top,rows=[...d.counts]
  if(a<0||a>420||b<0||b>324)continue
  const crowded=s.players.some(p=>p.x===d.x&&p.y===d.y)||s.mobs.some(m=>m.x===d.x&&m.y===d.y)
  const hot=Math.abs(a-pointer.x)<23&&Math.abs(b-pointer.y-6)<14
  rows.slice(0,3).forEach(([n,q],i)=>{
   const u=x+(crowded?14:0)+(i-(Math.min(3,rows.length)-1)/2)*14,v=y+(crowded?9:0)-(i===1?13:5)
   const item=catalog.get(canon(n))
   if(item&&traveler.groundItems.some(o=>o.groundSpriteId===item.groundSpriteId))traveler.drop(u,v+5,item)
   else{shade(u,y+1,7,3);icon(n,u,v)}
   if(q>1)txt(u+6,v+8,String(q),P,10,true,true)
  })
  if(rows.length>3)txt(x+19,y-15,'외 '+(rows.length-3),G,11,false,true)
  if(showNames||altNames)txt(x,y-25,rows.slice(0,3).map(([n])=>n).join('·'),P,11,true,true)
  if(hot)hover=[Math.min(342,Math.max(78,a)),b+18,rows.map(([n])=>n).join(' · ').slice(0,15)]
  else if(!altNames&&!showNames&&Math.abs(d.x-me.x)+Math.abs(d.y-me.y)<=1){
   const rare=rows.find(([n])=>catalog.get(canon(n))?.type==='장비')
   txt(x,y+(crowded?20:13),rare?.[0]||rows.find(([n])=>n!=='엽전')?.[0]||'엽전',rare?G:P,10,true,true)
  }
  button(a-13,b-5,46,30,()=>lootList(d))
 }
 return hover
}
function changes(old){
 const before=pack(old),goods=[]
 for(const [name,n] of pack(me)){
  const delta=n-(before.get(name)||0)
  if(delta>0){
   goods.push(name+' +'+delta)
   const [x,y]=pos(me)
   flights.push({name,x:x-cam[0]+goods.length*12,y:y-cam[1],at:performance.now()})
  }
 }
 if(goods.length)add(goods.join(' · '),'#165044',2)
 if(me.arts.length>old.arts.length){
  const i=me.arts.at(-1)
  menu(me.school[i===10?5:i].name+' 습득',['단축바에 등록해 바로 사용하세요.'],[['빈칸에 등록',()=>bind(i)],['다음에',()=>{}]])
 }
 if(goal===13&&me.shard>=3)goal=null
 if(me.quest&&goal===0&&me.z===0)goal=null
 if(goal===17&&me.bag[14]>=2)goal=teacherHome[masters[me.job]]
}
function bind(value){
 const i=me.bar.indexOf(null)
 if(i<0)return assign(value)
 send('bind',{i,value})
}
function assign(value){
 menu('단축바 등록',['1~3번은 기존 기술 전용입니다.'],me.bar.map((v,i)=>[(i+4)%10+'번 · '+barName(v),()=>send('bind',{i,value})]))
}
function barName(v){return v==null?'빈칸':v<0?medicine[-1-v]:me.school[v===10?5:v]?.name||'기술'}
function register(i){
 const list=[...me.arts.filter(i=>i<5||i===10),-1,...me.med.flatMap((n,i)=>n?[-2-i]:[])]
 menu('단축바 '+((i+4)%10)+'번',['배운 기술이나 약을 고르세요.'],list.slice(0,10).map(v=>[barName(v),()=>send('bind',{i,value:v})]))
}
function barUse(i){
 const v=me.bar[i]
 if(v==null)return register(i)
 if(v<0)return send('pot',{i:-1-v})
 if(!me.arts.includes(v))return detailSkill(v)
 send('skill',{i:v})
}
function ability(v,x,y){
 if(v<0)return icon(medicine[-1-v],x,y)
 const color=['#e5c37c','#e4a45f','#6addbf','#ff8036','#aae67f'][me.job]
 c.save();c.translate(x,y)
 for(let i=0;i<=v%3;i++)stick(-7+i*4,6,2+i*4,-6,color)
 if(v>=2)stick(-7,-3,5,5,P)
 if(v===1||v===4)oval(1,0,5,5,'#267478',P)
 c.restore()
}
function hotbar(){
 if(me.death){
  chip(12,342,135,31,'T 마을 귀환',()=>key('KeyT'));chip(150,342,135,31,'U 부활 부적',()=>key('KeyU'));chip(288,342,139,31,'일행에게 말하기',()=>write('chat'));return
 }
 for(let i=0;i<10;i++){
  const x=11+i*35,v=me.bar[i-3],n=(i+1)%10
  bevel(x,341,34,34,'#302027','#bb8b59',D)
  if(i<3)icon(['월식핵','여우매듭','월영옥'][i],x+19,360)
  else if(v!=null)ability(v,x+19,360)
  else txt(x+18,365,'+','#967967',14,true)
  txt(x+4,353,String(n),G,11)
  const wait=Math.ceil((me.cool[v]||0)-Date.now()/1000)
  if(v>=0&&v!=null&&wait>0)txt(x+20,371,wait+'초',P,10,true,true)
  if(v!=null&&v>=0&&me.mp<Math.ceil(me.school[v===10?5:v]?.mpPct*.30))txt(x+18,372,'마력','#faa299',10,true,true)
  button(x,341,34,34,()=>i>=3&&v==null?register(i-3):key('Digit'+n))
  if(pointer.x+10>=x&&pointer.x+10<x+34&&pointer.y>325&&pointer.y<360)bubble(Math.max(70,x),331,i<3?['월광술','꽃바람',skills[me.job]][i]:barName(v),G)
 }
 const loot=s.drops.some(d=>Math.abs(d.x-me.x)+Math.abs(d.y-me.y)<=1)
 const cache=me.z===25&&Math.abs(me.x-25)+Math.abs(me.y-5)<=1
 const npc=locals().find(([,x,y])=>Math.abs(x-me.x)+Math.abs(y-me.y)<=2)
 const enemy=s.mobs.some(m=>Math.abs(m.x-me.x)+Math.abs(m.y-me.y)===1)
 chip(362,342,67,32,loot?'줍기 ,':cache?'상자 F':npc?'대화 F':enemy?'공격 A':!me.job&&me.lv>=3?'전직 J':'지도 M',()=>key(loot?'Comma':cache||npc?'KeyF':enemy?'KeyA':!me.job&&me.lv>=3?'KeyJ':'KeyM'),true)
}
function itemDetail(n){
 const item=catalog.get(n),i=itemNames.indexOf(n),k=medicine.indexOf(n)
 const slot=[0,0,0,1,1,1,2,2,0][i],equipped=me.slots[slot]===i
 const actions=[],lines=[item.type+'  × '+pack(me).get(n),item.use,'획득 · '+item.source]
 if(i>0){
  const boost=[0,1,5,1,3,5,1,2,3],cur=slot?me.armor:me.power
  let delta=(equipped?0:boost[i])-boost[me.slots[slot]]
  if(!slot&&!me.armed)delta=4+2*me.seal+3*me.blade+(equipped?0:boost[i])
  lines.push((slot?'방어 ':'공격 ')+cur+' → '+(cur+delta)+' ('+(delta>=0?'+':'')+delta+')')
  actions.push([equipped?'해제':'장착',()=>send('equip',{slot,item:equipped?0:i})])
 }
 if(k>=0)actions.push(['사용',()=>send('pot',{i:k})],['단축바 등록',()=>assign(-1-k)])
 if(n==='갈대심')actions.push(['산지 안내',()=>guideToZone(17)])
 if(n==='목검')actions.push(['무기 들기 / 내리기',()=>key('KeyW')])
 menu(n,lines,[...actions,['닫기',()=>{}]])
}
function detailSkill(i,learn=false){
 const r=me.school[i===10?5:i],has=me.arts.includes(i),dest=teacherHome[masters[me.job]]
 const lines=[r.effect,'마력 '+r.mpPct+'% · 대기 '+r.cooldownSec+'초',...r.check.map(([v,ok])=>(ok?'완료  ':'부족  ')+v)]
 const opts=has?[['사용',()=>send('skill',{i})],['단축바 등록',()=>assign(i)]]:[]
 if(!has){
  if(learn&&r.active)opts.push(['배우기',()=>send('learn',{i})])
  if(r.item&&me.bag[14]<r.count&&canon(r.item)==='갈대심')opts.push(['갈대심 찾기 · 서문',()=>guideToZone(17)])
  if(r.item&&canon(r.item)==='먹빛숯')opts.push(['먹빛 숯 찾기 · 남문',()=>guideToZone(18)])
  opts.push(['사부에게 돌아가기',()=>guideToZone(dest)])
 }
 menu(r.name,lines,[...opts,['목록',()=>school(learn)]])
}
function locals(){return city.residents[me.z]||[]}
function atlas(page=-1){
 if(page===-1){held='';routeWalk=null;dialog={chart:true,opts:[]};return}
 const order=[6,13,10,11,12,9,17,0,7,8,14,15,20,21,22,23,1,2,3,4,5,16,18,19,24,25]
 const path=route(me.z,goal)
 menu('저문성 지도  '+(page+1)+' / 4',[zones[me.z]+'  '+(path.length?'→ '+path.slice(0,3).map(r=>zones[r[2]]).join(' → '):'현재 위치'), '목적지를 고르면 다음 출구를 표시합니다.'],[
 ...order.slice(page*8,page*8+8).map(z=>[zones[z]+'  '+city.minimum[z]+'성 '+({6:'게시판',13:'들쥐 · 달조각',10:'주모',11:'철위 사부',12:'약선 사부',9:'화령 · 비연',17:'갈대심',0:'주모 연화'}[z]||''),()=>guideToZone(z)]),
 ['다음 지역',()=>atlas((page+1)%4)]])
}
function weaponTitle(p){
 return !p.armed?'맨손':(p.slots[0]?itemNames[p.slots[0]]:'목검')+(p.blade?' +'+p.blade:'')
}
function objective(){
 if(me.death)return ['혼령 · 일행을 기다리세요','T 귀환  U 부적',0]
 if(!me.quest)return me.shard>=3?['주모 연화에게 전달','저문나루 · F 대화',0]:['달조각 '+me.shard+'/3 · 창고 쥐굴','쥐 사냥 → 옆에서 , 줍기',13]
 if(me.lv<3)return ['3성까지 사냥','들쥐 · 창고 쥐굴',13]
 if(!me.job)return ['사문 선택 · J','마을에서 전직하세요',0]
 const place=teacherHome[masters[me.job]]
 if(me.arts.length===1&&me.bag[14]<2)return [me.school[1].name+' · 갈대심 '+me.bag[14]+'/2','서문 → 갈대여울',17]
 if(me.arts.length<5)return [s.npcs[masters[me.job]][2]+' · '+me.school[me.arts.length].name,zones[place]+' · 사부에게',place]
 return ['수련 일지 · Y','보스 기록 보기',6]
}
function mission(){
 const [a,b,z]=objective()
 menu('의뢰와 길잡이',[a,b],[[!me.job&&me.lv>=3?'전직 J':'길 안내',()=>!me.job&&me.lv>=3?key('KeyJ'):guideToZone(z)],['지도',()=>atlas()],['수련 일지',journey]])
}
function radar(){
 const u=x=>me.z?455+x*6:460+x*11,v=y=>me.z?89+y*4:94+y*5
 bevel(445,81,186,84,'#303937',B,G)
 for(const [x,y] of city.walk[me.z])box(u(x)-(me.z?3:6),v(y)-2,me.z?6:11,me.z?4:5,'#8c8159')
 for(const [x,y,z] of city.roads[me.z]){
  disk(u(x),v(y),3,3,z===route(me.z,goal)[0]?.[2]?'#ff6534':G)
  button(u(x)-6,v(y)-6,12,12,()=>walkTo(x,y))
 }
 for(const m of s.mobs)if(m.hp)box(u(m.x)-1,v(m.y)-1,3,3,'#a42c22')
 for(const [i,x,y] of locals())txt(u(x),v(y)+4,i===0?'!':'師',P,10,true,true)
 for(const q of s.party)if(q.z===me.z)disk(u(q.x),v(q.y),3,3,'#80f1aa')
 txt(u(me.x),v(me.y)+4,['▼','◀','▶','▲'][me.face],'#7efbff',12,true,true)
}
function hud(){
 box(436,0,204,480,'#422218')
 bevel(441,4,194,59,'#321c22',G,D)
 txt(448,18,me.name+' · '+jobs[me.job]+' '+me.lv+'성',P)
 for(const [i,n,max,col,label] of [[0,me.hp,55+5*me.lv,'#ad3423','체력'],[1,me.mp,30,'#2c5996','마력'],[2,me.lv===99?me.points:me.xp,me.need||400,'#386f46',me.lv===99?'수련':'경험']]){
  const y=21+13*i;box(447,y,181,12,'#241416');box(447,y,Math.min(181,Math.floor(n*181/max)),12,col)
  txt(449,y+11,label,P,11);txt(552,y+11,n+' / '+max,P,11,true,true)
 }
 if(me.death){
  bevel(441,90,194,289,'#d6c393',G,D)
  for(const [i,t] of [zones[me.z],'혼령 · 이동과 대화','일행 부활 대기','T 마을 귀환','U 부활 부적'].entries())txt(538,142+i*44,t,B,14,true)
  hotbar()
  return
 }
 button(441,4,194,59,()=>menu('능력치',['공격 '+me.power+' · 방어 '+me.armor,'엽전 '+me.coin+'냥'],[['장비 확인',()=>tab=0]]))
 chip(441,65,128,18,zones[me.z]+' '+me.x+','+me.y,()=>mini=!mini)
 chip(570,65,65,18,'지도 M',()=>atlas(),true)
 if(mini)radar()
 else txt(535,129,'지명 클릭 · 펼치기',P,12,true)
 const [a,b,destination]=objective(),path=route(me.z,goal)
 bevel(441,167,194,47,'#e1cf9e',G,D)
 txt(449,185,a,'#762f1a')
 txt(449,203,b,B,11)
 button(441,167,194,47,mission)
 ;['가방 I','장비 S','기술 K','여정 Q'].forEach((t,i)=>chip(441+i*49,216,48,22,t,()=>{tab=[1,0,4,5][i]},tab===[1,0,4,5][i]))
 bevel(441,239,194,204,'#d6c393','#fae2a8','#89592e')
 if(tab===1){
  const items=[...pack(me)],pages=Math.ceil(items.length/20);bagPage=Math.min(bagPage,pages-1)
  for(let i=0;i<20;i++){
   const x=446+37*(i%5),y=244+36*Math.floor(i/5)
   bevel(x,y,35,34,'#bc9f70','#836136','#fbdfa3')
   const row=items[i+bagPage*20]
   if(!row)continue
   const [n,num]=row;icon(n,x+17,y+15)
   if(num>1)txt(x+17,y+32,String(num),P,10,true,true)
   button(x,y,35,34,()=>{lastPress=performance.now();itemDetail(n)})
   if(pointer.x+10>=x&&pointer.x+10<x+35&&pointer.y+15>=y&&pointer.y+15<y+34)txt(534,402,n,B,12,true)
  }
  chip(448,414,90,22,'다음 '+(bagPage+1)+'/'+pages,()=>bagPage=(bagPage+1)%pages)
  chip(540,414,88,22,showNames?'이름 끄기':'이름 보기',()=>showNames=!showNames)
 }else if(tab===4){
  if(!me.job)chip(452,259,170,28,'3성 전직 · J',()=>key('KeyJ'))
  me.school.forEach((r,i)=>{
   const id=i===5?10:i,has=me.arts.includes(id)
   chip(446,245+i*27,184,25,r.name+' · '+(has?'배움':!r.active?'계보':r.check.every(x=>x[1])?'지금 가능':r.lv>me.lv?r.lv+'성 필요':'조건 확인'),()=>detailSkill(id),has)
  })
  if(me.job)chip(446,410,184,25,'사부와 기술 목록',()=>school())
 }else if(tab===0){
  txt(450,259,'공격 '+me.power+(me.blade&&me.armed?' (+'+me.blade*3+')':'')+'  방어 '+me.armor,B)
  me.slots.forEach((v,i)=>{
   const n=!i?weaponTitle(me):v?itemNames[v]:i===1?(me.gear&1?'토끼털 조끼':'평민복'):'없음',y=269+39*i
   if(i?v:me.armed)icon(v?itemNames[v]:'목검',464,y+17)
   chip(482,y,146,31,['무기 X','갑옷 Z','머리 R'][i]+' · '+n,()=>v?itemDetail(itemNames[v]):key(['KeyX','KeyZ','KeyR'][i]))
  })
  chip(448,400,179,28,'무기 들기 · 내리기 W',()=>key('KeyW'))
 }else{
  const next=path[0]?.[2],target=goal
  const near=guideHost()
  if(target==null){
   txt(452,269,'지금 머무는 곳',B)
   txt(452,294,zones[me.z],'#743423',16)
   chip(451,321,174,26,'목적지 선택 · 지도 M',()=>atlas())
   chip(451,353,174,26,'의뢰 길 안내',()=>guideToZone(destination))
  }else{
  txt(452,261,'◆  '+(next!=null?'저문성 길잡이':zones[target]+' 도착'),'#663322',13)
  txt(452,282,next!=null?'목적지 · '+zones[target]:near?'가까이 가서 F 대화':s.mobs.length?'적 클릭 · 쉼표로 줍기':'M 지도에서 목적지 선택',B)
  chip(451,292,174,28,routeWalk?'걷는 중 · 멈추기':next!=null?'▶ '+zones[next]+'까지 걷기':near?'▶ '+s.npcs[near[0]][2]+' 만나기':s.mobs.length?'사냥 방법 보기':'지도 열기',()=>{
   if(routeWalk){routeWalk=null;nextTile=null;return}
   if(next==null&&!near&&s.mobs.length)return helpMenu()
   nextRoad()
  },true)
  chip(451,334,174,26,'안내 끝내기',()=>{goal=null;routeWalk=null;nextTile=null})
  }
  chip(450,402,85,28,'의뢰 Q',mission)
  chip(538,402,86,28,me.lv>=3&&!me.job?'전직 J':'사냥 도감',()=>key(me.lv>=3&&!me.job?'KeyJ':'KeyB'))
 }
 ;[['파티',groupMenu],['제작',()=>key('KeyC')],['도움',helpMenu],['설정',settings]].forEach(([t,f],i)=>chip(441+49*i,445,48,30,t,f))
 hotbar()
 const now=performance.now()
 flights=flights.filter(e=>now-e.at<300)
 for(const e of flights){const f=(now-e.at)/300;icon(e.name,e.x+(519-e.x)*f,e.y+(266-e.y)*f-Math.round(40*Math.sin(Math.PI*f)))}
}
function helpMenu(){menu('조작 안내',['바닥 클릭 · 걷기 / 적 클릭 · 접근 공격','A 검 · 1 월광술 · 2 꽃바람 · 3 비기','F 대화 · 쉼표 줍기 · E 약초','I 가방 · S 장비 · K 기술 · J 전직','M 지도 · Q 의뢰 · F3 시점 · Alt 이름','방향키 이동 · Shift 회전 · Esc 정지','Enter 대화 · G 파티 · Shift+G 탈퇴'],[['지도',()=>atlas()],['닫기',()=>{}]])}
function settings(){menu('설정',[],[[muted?'소리 켜기':'소리 끄기',()=>key('KeyN')],['화면 시점 F3 · '+cameraNames[cameraMode],cycleCamera],[me.quest?'자동 줍기 · '+(me.autoLoot?'켬':'끔'):'자동 줍기 · 의뢰 후',()=>send('autoLoot')],['아이템 이름',()=>showNames=!showNames],['표정 Shift + 4~8',()=>{}],['로그아웃',logout]])}

// The overview and exported diagram share the actual two-way gate graph.
const chartPoints=[[202,202],[386,202],[386,244],[386,286],[38,286],[280,286],[202,148],[123,149],[280,150],[202,92],[126,202],[124,99],[280,196],[53,146],[55,65],[331,92],[48,36],[38,244],[202,286],[278,246],[381,149],[42,193],[202,244],[202,36],[120,66],[120,36]]
function chart(){
 panel(10,18,420,318)
 const current=route(me.z,goal)
 for(let i=0;i<chartPoints.length;i++){
  const [x,y]=chartPoints[i]
  for(const edge of city.roads[i]){
   const [a,b]=chartPoints[edge[2]]
   if(i<edge[2])line(x,y,a,b,'#89633d')
  }
 }
 let prev=me.z
 for(const e of current){
  const [a,b]=chartPoints[prev],[x,y]=chartPoints[e[2]]
  line(a,b,x,y,'#b33023');line(a+1,b,x+1,y,'#b33023');prev=e[2]
 }
 chartPoints.forEach(([x,y],z)=>{
  if(s.party.some(q=>q.id!==me.id&&q.z===z))txt(x+30,y-11,"◆","#8ff4b9",12,true,true)
  const col=z===me.z?'#863622':z===goal?'#0c6056':z===current[0]?.[2]?'#a45c1b':'#4c301f'
  bevel(x-31,y-12,63,25,col,G,D)
  txt(x,y,zones[z],P,11,true);txt(x,y+10,(z===me.z?'여기':city.minimum[z]+'성')+(me.job&&(city.residents[z]||[]).some(([i])=>i===masters[me.job])?' 사부':z===13?' 의뢰':''),G,10,true)
  button(x-31,y-12,63,25,()=>guideToZone(z))
 })
 txt(21,318,'지도 클릭 · 다음 출구 안내',B,12)
 chip(211,304,95,22,'목록·권장 성',()=>atlas(0))
 chip(310,304,108,22,'닫기 Esc',()=>dialog=null)
}
