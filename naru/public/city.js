// CAM-C follows integer world coordinates. UI hit tests use this same origin.
let cameraMode=2,cameraZone=-1
const cameraNames=['중심','격자','여백']
function cameraOrigin(x,y){
 if(!me.z){cameraZone=0;return [0,0]}
 const reset=cameraZone!==me.z
 cameraZone=me.z
 return [x-210,y-191].map((v,i)=>{
  const r=i?15:22,limit=i?H-324:(me.z===32?1316:W)-420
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
 city=data;installGear(data)
 zones.splice(0,zones.length,...data.names)
 walkable=data.walk.map(row=>new Set(row.map(([x,y])=>100*x+y)))
 foreground.set(1,[])
 maps[1]=layer(W,H,()=>cityGround(1))
 maps.length=6 // Build and cache each district on first entry.
}
function district(z){
 foreground.set(z,[])
 if([6,7,8,9,20,21,22,23,26,27,28,29,30,31,32,33].includes(z))return layer(z===32?1316:W,H,()=>cityGround(z))
 if(z===17)return layer(W,H,()=>{
  c.drawImage(maps[4],0,0)
  for(let i=0;i<19;i++)wood(343+i*7,261,7,46)
  for(let i=0;i<75;i++)reed(317+rand(152),i%2?227+rand(27):322+rand(20))
 })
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
 buttons=[]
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
 for(const [site,x,y,w,h,i,j] of [['bell',336,126,140,111,14,9],['board',84,104,140,82,8,8],['well',560,150,56,69,20,8]]){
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
