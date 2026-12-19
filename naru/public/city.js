// CAM-C follows integer world coordinates. UI hit tests use this same origin.
let cameraMode=2,cameraZone=-1
const cameraNames=['중심','격자','여백']
function cameraOrigin(x,y){
 if(!me.z){cameraZone=0;return [0,0]}
 const reset=cameraZone!==me.z
 cameraZone=me.z
 return [x-210,y-191].map((v,i)=>{
  const r=i?15:22,limit=i?H-324:W-420
  const follow=cameraMode===2&&!reset?Math.max(v-r,Math.min(v+r,cam[i])):v
  return Math.max(0,Math.min(limit,Math.round(follow)))
 })
}
function cycleCamera(){
 cameraMode=(cameraMode+1)%3;cameraZone=-1
 add('시점 · '+cameraNames[cameraMode]+'   [F3] 변경','#1a5948')
}
const foreground=new Map()
function scenery(z,x,y,w,h,foot,paint){
 const image=layer(w,h,()=>{c.translate(-x,-y);paint()})
 foreground.get(z).push({scenery:image,x,y,foot})
}
function streetTree(z,x,y,red){
 shade(x,y,25,6)
 scenery(z,x-60,y-98,120,108,y,()=>tree(x,y,red))
}
let city,walkable,goal=null,routeWalk=null,showNames=false,altNames=false,cam=[0,0],mini=true,foldParty=false
const teacherHome=[10,12,11,0,9,9]
function setupCity(data){
 foreground.clear();maps[0]=streets(0)
 city=data
 zones.splice(0,zones.length,...data.names)
 walkable=data.walk.map(row=>new Set(row.map(([x,y])=>100*x+y)))
 maps.length=6 // Build and cache each district on first entry.
}
function district(z){
 foreground.set(z,[])
 if(z===17)return maps[4]
 if(z===16||z===15)return layer(W,H,()=>{
   seed=890+z
   c.drawImage(maps[2],0,0)
   for(const {x,y} of canopies){
    streetTree(z,x*28+14,y*27+22,false)
   }
   if(z===15){
    for(const x of [219,577]){wood(x,168,6,94);box(x+6,170,28,49,'#92382c');txt(x+20,196,'무',P,15,true)}
   }else for(let i=0;i<6;i++)stone(350+i*19,300,19,10)
 })
 if([18,19].includes(z)){
  const bg=marsh(true,[])
  return layer(W,H,()=>{c.drawImage(bg,0,0);pillars(z)})
 }
 return layer(W,H,()=>{
  seed=z*879
  if(z===25)return undercroft(z)
  if(z===24)return grainStore(z)
  if(z===13)return grainStore(z)
  const room=[10,11,12].includes(z),cave=[13,14].includes(z)
  box(0,0,W,H,room?'#281b22':cave?'#433437':'#b28a58')
  if(room){
   for(let y=130;y<440;y+=12)for(let x=220;x<575;x+=52)wood(x,y,51,12)
   for(let x=220;x<=569;x+=29){
    wood(x,109,30,83);bevel(x+3,116,24,69,'#f1be7b',D,B)
    for(let j=5;j<25;j+=6)box(x+j,116,2,68,B)
    for(let j=120;j<182;j+=9)box(x+3,j,24,2,B)
   }
   for(const x of [216,578]){wood(x,107,14,333);lamp(x+6,180);lamp(x+6,355)}
   streets(z)
   for(let x=279;x<504;x+=25)wood(x,245,26,19)
   for(let j=0;j<6;j++)jar(254+j%2*15,230+28*Math.floor(j/2),7)
   for(let i=0;i<8;i++)icon(z===11?i%2?'철광석':'철검':z===12?medicine[i%6]:'고기',290+i*28,250)
   for(const x of [287,493]){
    wood(x,328,47,25);disk(x+23,338,9,5,P)
    if(z===11){disk(x+23,338,14,9,D);for(let j=-11;j<=11;j++)box(x+j+23,326+rand(10),1,10,pick(['#ff9039','#e05123',G]))}
    else icon(z===12?'약초':'회복탕',x+23,338)
   }
   return
  }
  if(cave){
   for(let y=0;y<H;y+=16)for(let x=-y%32;x<W;x+=32)stone(x,y,32,16)
   box(0,0,W,H,z===14?'#163043a8':'#3a192079')
   pillars(z)
   if(z===14)for(let i=0;i<320;i++)box(rand(W),rand(H),rand(18),1,'#86d9cd88')
   for(let x=0;x<816;x+=72){wood(x,8,14,83);lamp(x+6,59);if(z===13)wood(x+17,44,38,39)}
   return
  }
  speck(0,0,W,H,37000,['#ffda8d32','#562d232c','#e4be802a'])
  for(let i=0;i<3;i++)wall(0,14+i*20,W)
  for(let i=0;i<W;i+=19)if(i<270||i>540)tree(i,80,i%2)
  const vertical=z===22||z===23
  if(z<20||!vertical)for(let y=255;y<315;y+=15)for(let x=0;x<W;x+=30)stone(x,y,30,15)
  if(z<20||vertical)for(let x=364;x<448;x+=28)for(let y=77;y<H;y+=15)stone(x,y,28,15)
  if(z>=20){
   for(const x of [38,107,164,645,711,772])streetTree(z,x,124,false)
   if(!vertical)for(let x of [340,434])for(let y=0;y<H;y+=15)stone(x,y,37,15)
   for(let h=0;h<4;h++)wall(0,181+h*18,W)
   for(let x of [344,449]){wood(x,143,19,117);lamp(x+9,186)}
   // A walkable arch. Keep the road beneath the lintel.
   box(363,176,86,80,'#31182a55')
   scenery(z,286,72,245,135,209,()=>{
    wood(343,140,126,34)
    roof(308,102,196,63,z===22)
    bevel(380,152,52,22,D,G,B);txt(406,168,zones[z],G,14,true)
   })
   for(let x of [312,496])for(let y of [269,330,413])lamp(x,y)
   return
  }
  streets(z)
  if(z===6){
   for(const side of [-1,1]){
    for(let i=0;i<4;i++){
     const x=406+side*(126+i*32)
     stone(x,250,32,6);stone(x,313,32,6)
    }
    for(const y of [195,350]){
     const x=406+side*128
     wood(x,y,5,35);lamp(x+2,y+5)
    }
   }
   for(let y=197;y<250;y+=10)for(let x=316;x<484;x+=28)stone(x,y,28,10)
   scenery(z,264,25,293,189,211,()=>{
   for(let x of [332,465]){wood(x,97,15,103);lamp(x+9,132)}
   stick(406,101,406,139,D);disk(406,166,31,33,'#554231')
   for(let y=145;y<192;y++)box(381-Math.floor((y-145)/6),y,51+2*Math.floor((y-145)/6),1,'#a37b3d')
   for(let y of [149,154,176,189])bevel(374,y,65,4,'#bd9347',G,B)
   txt(406,171,'종',D,16,true);roof(300,56,212,64,false)})
   for(let x of [208,574]){wood(x,176,7,61);wood(x+46,176,7,61);wood(x-6,177,65,33);txt(x+26,198,x===208?'게시판':'우물',P,12,true)}
   disk(574,232,22,12,B);disk(574,229,18,9,'#355968')
  }else if(z===9){
   for(let x of [186,521]){wood(x,118,4,140);box(x+4,123,37,65,x<200?'#a03d29':'#236074');txt(x+22,154,x<200?'화령':'비연',P,14,true)}
   for(let x of [98,695]){stone(x,125,40,28);for(let j=0;j<29;j++)box(x+5+j,115-rand(21),2,26,pick([G,'#bf3719','#ec6925']))}
  }else{
   scenery(z,265,40,292,155,175,()=>inn(298,174,208,z===7?'저문 대장간':'향목 약방',z===7))
   for(let x of [167,625]){
    if(z===7){wood(x,138,53,44);disk(x+26,158,21,13,D);for(let i=9;i<45;i++)box(x+i,142-rand(23),2,19,pick([G,'#e45b2d','#a72a19']))}
    else{wood(x,127,6,75);wood(x+57,127,6,75);stick(x,143,x+60,143,B);for(let i=8;i<60;i+=14)icon('약초',x+i,150)}
   }
  }
  for(const x of [72,695]){
   for(let n=0;n<4;n++){
    const u=x+n*18,v=356+n%2*8
    disk(u,v,17,5,'#796b40');disk(u,v-4,14,6,'#435634');disk(u-2,v-8,11,5,'#788544')
    for(let j=0;j<6;j++)box(u+rand(17)-8,v-rand(8)-5,2,2,pick(['#b6bb6c',P,'#eda365']))
   }
  }
  for(let x of [62,182,627,756]){streetTree(z,x,394,z%2);jar(x+28,400,9)}
 })
}
function pillars(z){
 for(let x of [9,19])for(let y=3;y<=17;y++)if(!walkable[z].has(x*100+y)){
  const [u,v]=pos({x,y});stone(u-14,v-21,28,27)
  if(y%4===0)lamp(u,v-21)
 }
}
function route(from,to){
 const todo=[[from,[]]],seen=new Set([from])
 for(const [z,list] of todo){
  if(z===to)return list
  for(const r of city.roads[z])if(!seen.has(r[2])&&(city.minimum[r[2]]<=me.lv||r[2]===to)){todo.push([r[2],list.concat([r])]);seen.add(r[2])}
 }
 return []
}
function guideToZone(z){
 if(city.minimum[z]>me.lv){dialog=null;add(zones[z]+' · '+city.minimum[z]+'성부터 입장할 수 있습니다.','#7b2010');return}
 goal=z;tab=5;dialog=null;add(zones[z]+' · 금빛 출구를 따라가세요.')}
function exits(){
 const mark=route(me.z,goal)[0]
 for(const r of city.roads[me.z]){
  const [i,j,z]=r,[x,raw]=pos({x:i,y:j}),y=me.z?raw:Math.min(raw,318)
  const edge=me.z?W:420,mid=Math.min(edge-52,Math.max(52,x+(!me.z&&z===10?-62:0)+(i===me.x&&j>me.y&&j-me.y<=2?65:0))),hot=r===mark
  if(Math.abs(i-me.x)+Math.abs(j-me.y)>3){
   txt(x,y+2,hot?'◆':'◇',hot?G:P,11,true,true);continue
  }
  const color=hot?'#ffdf69':P
  shade(x,y,13,5);txt(x,y+2,hot?'◆':i<2?'◀':j<=4?'▲':j>=12?'▼':'▶',color,14,true,true)
  const text=(hot?'◆ ':'')+zones[z],w=text.length*12+10
  if(!me.death&&mid-cam[0]>0&&mid-cam[0]<420&&y-cam[1]>=35&&y-cam[1]<=340)button(mid-w/2-cam[0]+10,y-35-cam[1]+15,w,19,()=>walkTo(i,j))
  bevel(mid-w/2,y-35,w,19,hot?'#913922':'#513021',color,D);txt(mid,y-21,text,color,12,true)
 }
}
function walkTo(x,y,fn,r=0){
 routeWalk={x,y,fn,r,z:me.z}
 held='';nextTile=null;advance()
}
function advance(){
 const a=routeWalk
 if(!a||busy||queue.length||performance.now()-lastTile<151)return
 if(dialog||me.death||me.z!==a.z||!input.hidden){routeWalk=null;return}
 const todo=[[me.x,me.y,-1]],used=new Set([100*me.x+me.y,...s.mobs.map(m=>100*m.x+m.y)])
 for(const [x,y,first] of todo){
  if(Math.abs(x-a.x)+Math.abs(y-a.y)<=a.r){
   if(first===-1){routeWalk=null;a.fn?.()}else key(dirs[first])
   return
  }
  for(let i=0;i<4;i++){
   const u=x+[0,-1,1,0][i],v=y+[1,0,0,-1][i],id=u*100+v
   const target=u===a.x&&v===a.y
   if(used.has(id)||(!target||a.r)&&city.roads[me.z].some(r=>r[0]===u&&r[1]===v))continue
   if(!walkable[me.z].has(id)&&!(target&&city.roads[me.z].some(r=>r[0]===u&&r[1]===v)))continue
   todo.push([u,v,first<0?i:first]);used.add(id)
  }
 }
 routeWalk=null;add('길이 막혀 있습니다.')
}
function tapField(x,y){
 if(me.death)return
 const u=x-10+cam[0],v=y-15+cam[1]
 const door=city.roads[me.z].find(([i,j])=>Math.abs(u-14-i*28)<42&&Math.abs(v-(me.z?j*27:Math.min(296,j*27))+2)<14)
 const monster=s.mobs.find(m=>Math.abs(u-14-m.x*28)<15&&Math.abs(v-m.y*27)<23)
 if(monster)focusId=monster.id
 if(monster)return walkTo(monster.x,monster.y,()=>{
  if(!s.mobs.some(m=>m.id===monster.id))return
  const face=dirs.findIndex((_,i)=>me.x+[0,-1,1,0][i]===monster.x&&me.y+[1,0,0,-1][i]===monster.y)
  if(face>=0){send('turn',{dir:face});send('hit')}
 },1)
 if(door)return walkTo(door[0],door[1])
 walkTo(Math.round((u-14)/28),Math.round((v-16)/27))
}

// Travel one stretch at a time. A new directional input immediately cancels it.
function nextRoad(){
 const target=goal
 const first=route(me.z,target)[0]
 if(first)return walkTo(first[0],first[1])
 const host=guideHost()
 if(host)return walkTo(host[1],host[2],()=>talk(host[0]),2)
 if(s.mobs.length)return add('적을 클릭하면 가까이 가서 공격합니다. 쉼표로 주우세요.')
 atlas()
}
function squareAction(place){
 if(place==='bell'){
  for(const [note,vol] of [[220,.065],[330,.038],[446,.018]])tone(note,note-1,1.8,vol)
  add('종루 〉 둥… 성벽 너머로 종소리가 퍼집니다.','#804628')
  return
 }
 if(place==='well')return menu('돌우물',['우물 옆 사다리는 성 아래로 이어집니다.','지하수로는 4성부터 들어갈 수 있습니다.'],[
  ['지하수로 입구 보기',()=>guideToZone(14)],['돌아가기',()=>{}]])
 menu('종루광장 · 방 붙이는 곳',['성 안의 쥐굴과 동문 밖 들판에서 초보자를 찾습니다.','친구와 같은 곳에서 만나 G로 초대하세요.'],[
  ['창고쥐굴 · 들쥐',()=>guideToZone(13)],['동문 밖 · 토끼 사냥',()=>guideToZone(1)],['일행 찾기',groupMenu],['돌아가기',()=>{}]])
}
function squareSites(){
 if(me.z!==6||me.death)return
 for(const [site,x,y,w,h,i,j] of [['bell',372,137,70,63,14,9],['board',200,171,73,56,8,8],['well',546,210,50,39,20,8]]){
  const a=x-cam[0],b=y-cam[1]
  if(a+w<0||a>=420||b+h<0||b>=324)continue
  const u=Math.max(0,a),v=Math.max(0,b)
  if(pointer.x>=u&&pointer.x<a+w&&pointer.y>=v&&pointer.y<b+h)
   txt(x+w/2,y-4,site==='bell'?'종 울리기':site==='board'?'방 읽기':'들여다보기',G,12,true,true)
  button(u+10,v+15,Math.min(a+w,420)-u,Math.min(b+h,324)-v,()=>walkTo(i,j,()=>squareAction(site),1))
 }
}

function guideHost(){
 const all=locals()
 return all.find(([i])=>i===(me.quest?masters[me.job]:0))||all[0]
}
