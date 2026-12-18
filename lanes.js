// Town units are 320 × 170 per viewport. Actors move on a two-pixel grid.
const Lanes=(()=>{
 const W=640,H=400,inland=[3,4,7,16,17,18,19,63,64,65]
 const labels=['장터','객주','주막','창고','','나루','성문','관청']
 const places=new Map()
 function plan(p){
  if(places.has(p))return places.get(p)
  const c=Voyage.C[p],land=inland.includes(p)
  const cottage=[2,5,7,9,11,15,38,40,43,45].includes(p)
  const japan=p>=47&&p<=51||p>=29&&p<=35,china=p>=16&&p<=28
  const region=p===65?'river':p===11?'island':p===31?'inlet':land?'post':c.river?'river':japan?'castle':china?'canal':cottage?'village':[0,1,6,8,10].includes(p)?'river':'coast'
  const houses=[],objects=[],barriers=[]
  const row=p===11?0:japan?1:china?2:-1
  const decor=(k,fallback)=>row===-1?fallback:9+row*4+k
  function place(i,x,y,w=78,h=61,art){
   const obj={i,x,y,w,h,art,label:i===-2?(p===64?'종루':'부벽루'):i===4?c.shop:i===5&&land?'마방':labels[i]}
   objects.push(obj)
   if(i>=0)houses[i]=obj
  }
  // Each row is ordered west to east. Negative entries are non-commercial sites.
  const layouts={
   river:[[-1,6,7],[4,0],[3,1,5,2]],
   island:[[7,-1,6],[0,4,2],[1,5,3]],
   inlet:[[6,-1,7],[2,4,0],[3,5,1]],
   post:[[7,6,-1],[3,1,4,2],[0,5]],
   castle:[[-1,7,6],[4,2,0],[1,3,5]],
   canal:[[6,7,-1],[1,0,4],[2,3,5]],
   village:[[6,-1,7],[2,4],[3,0,1,5]],
   coast:[[7,-1,6],[0,1,2],[4,5,3]]
  }
  const ys=[104,214,324]
  const home=decor(p===11?3:2,cottage?4:3)
  const main=p===0||p===11||p===31
  const shift=p>=52?2*((p-52)%11-5):main?0:2*((p*7)%13-6)
  const cols=[160,320,480].map(x=>x+shift)
  const rows=layouts[region].map((ids,r)=>{
   const xs=ids.length===4?[96,212,428,544]:ids.length===2?[214,426]:
    region==='inlet'?[100,232,496]:r===0?[120,320,486]:[106,320,534]
   const slots=ids.slice()
   if(!main&&r>0){
    const movable=ids.filter(i=>i!==5).sort((a,b)=>c.order.indexOf('시객주창특나'[a])-c.order.indexOf('시객주창특나'[b]))
    for(let j=0;j<slots.length;j++)if(slots[j]!==5)slots[j]=movable.shift()
   }
   const y=ys[r]+(r===1&&!main?2*(p%5-2):0)
   slots.forEach((i,j)=>{
    const x=xs[j]+shift
    if(i===6)place(i,x,y,116,94,decor(0,0))
    else if(i===7)place(i,x,y,120,86,decor(1,1))
    else if(i<0)place(i,x,y,90,80,decor(p===11?2:3,2))
    else if(p===11&&i===4)place(i,x,y,104,70,11)
    else if(p===31&&i===4)place(i,x,y,104,76,16)
    else place(i,x,y)
   })
   return y+18
  })
  if(region==='inlet'){
   for(const x of [40,596])place(-1,x,216,64,60,home)
   place(-1,416,324,62,54,7)
  }else{
   for(const x of [42,598])place(-1,x,104,66,53,home)
   if(layouts[region][1].length===2){
    for(const x of [42,598])place(-1,x,214,66,54,home)
    for(const x of [124,516])place(-1,x,214,62,50,x===124||land?6:7)
   }else if(layouts[region][1].length===3){
    for(const x of [214,426])place(-1,x+shift,214,66,53,p===11?(x===214?6:12):x===214?6:home)
   }
   if(layouts[region][2].length===3){
    for(const x of [214,426])place(-1,x+shift,324,66,50,p===11?12:land?6:8)
   }
  }
  if(p===64||p===65)place(-2,320,324,80,p===64?80:60)
  // Gaps in walls and plank bridges are shared by the renderer and pathfinding.
  const across=(kind,y,h,gaps)=>barriers.push({kind,pos:y,size:h,gaps,vertical:false})
  if(region==='inlet')barriers.push({kind:'water',pos:306,size:72,gaps:rows,vertical:true})
  if(region==='canal'||region==='river')across('water',246,31,cols)
  if(region==='canal')across('water',144,26,[cols[0],cols[2]])
  if(region==='island'||region==='village'){
   across('stone',148,10,[cols[0],cols[2]])
   across('stone',254,12,[cols[0],cols[2]])
  }
  if(region==='castle'||region==='post')across('wall',148,13,cols)
  if(region==='coast')across('water',148,22,[cols[0],cols[2]])
  const blocked=new Uint8Array(W*H)
  for(const {pos,size,gaps,vertical} of barriers){
   for(let v=pos;v<pos+size;v++)for(let u=0;u<(vertical?H:W);u++){
    if(!gaps.some(a=>Math.abs(u-a)<=12))blocked[vertical?u*W+v:v*W+u]=1
   }
  }
  for(const b of objects){
   const half=Math.floor(b.w/2)-1
   for(let y=b.y-38;y<=b.y;y++)blocked.fill(1,y*W+b.x-half,y*W+b.x+half+1)
  }
  const free=(x,y)=>x>=12&&x<=628&&y>=88&&y<=356&&!blocked[y*W+x]
  const city={p,land,objects,houses,free,cottage,region,barriers,rows,cols}
  places.set(p,city)
  return city
 }
 function spawn(s){
  const city=plan(s.port)
  if(s.streetPort!==s.port||!Number.isInteger(s.x/2)||!Number.isInteger(s.y/2)||!city.free(s.x,s.y)){
   s.x=320;s.y=354;s.streetPort=s.port;s.facing=-1;s.dir=1
  }
 }
 function camera(s){
  return {x:Math.max(0,Math.min(W-320,s.x-160)),y:Math.max(-19,Math.min(H-189,s.y-132))}
 }
 function district(s){
  const zone=s.y<158?0:s.y<266?1:2
  if(s.port===64)return ['도성 성문','육의전 거리','종루 앞'][zone]
  if(s.port===65)return ['평양성','강변객점','대동강변'][zone]
  if(Voyage.C[s.port].river)return ['성문 앞','장터',s.port===63?'장길':Voyage.C[s.port].river+' 나루'][zone]
  const names={3:['개성 성문','송방 거리','인삼전'],4:['의주 관문','책문 가는 길','사행길'],14:['동래 관아','왜관 앞길','부산포'],0:['성문 앞','무명전','마포 나루'],11:['돌담길','감귤밭','갯마을'],31:['성문 앞','통역소 길','운하 부두']}
  return (names[s.port]||['성문 앞','시장 골목',inland.includes(s.port)?'역참 거리':'포구'])[zone]
 }
 // Four-way shortest route. Stop at the nearest reachable point for clicks on scenery.
 function path(s,x,y){
  const {free}=plan(s.port),stride=W/2
  const from=(s.y*stride+s.x)/2,parent=new Int32Array(W*H/4),queue=new Int32Array(parent.length)
  let count=1,best=from,distance=Infinity
  parent[from]=-1;queue[0]=from
  for(let j=0;j<count;j++){
   const k=queue[j],u=k%stride*2,v=Math.floor(k/stride)*2,d=(u-x)**2+(v-y)**2
   if(d<distance){distance=d;best=k;if(d<=2)break}
   for(const next of [k-1,k+1,k-stride,k+stride]){
    if(parent[next]||!free(next%stride*2,Math.floor(next/stride)*2))continue
    parent[next]=k;queue[count++]=next
   }
  }
  const route=[]
  for(let k=best;k!==from;k=parent[k])route.push([k%stride*2,Math.floor(k/stride)*2])
  return route.reverse()
 }
 // Each phase lasts 24 seconds of street time. It never advances the voyage date.
 const phases=['아침','한낮','저녁','밤']
 const phase=s=>phases[Math.floor((s.streetTicks||0)/600)%4]
 // Weather is derived from the day, so a reload preserves the same street.
 function weather(p,day,part){
  if(Math.floor(day/90)%4===3&&![11,27,28,29].includes(p))return '눈'
  if((day*7+p*3)%11<(Math.floor(day/90)%4===1?5:1)&&day)return '비'
  return part==='아침'&&(day+p)%3===1?'안개':'맑음'
 }
 const roles=['짐꾼','서리','장돌뱅이','일꾼','심부름꾼','주모','창고지기','문지기','선비','기생','물지게꾼','순라군']
 const routines=[[5,3,1,2],[6,7,1,6],[1,0,4,2],[3,4,0,5],[1,7,3,2],[0,2,1,2],[3,5,3,6],[7,6,2,6],[2,7,0,2],[2,1,2,2],[2,0,2,2],[6,7,6,5]]
 function residents(s){
  const city=plan(s.port),tick=s.streetTicks||0,part=Math.floor(tick/600)%4
  if(!city.routines)city.routines=new Map()
  const total=Voyage.fair(s)?16:12
  return Array.from({length:total},(_,id)=>{
   const role=id<12?id:[2,3,0,5][id-12],stops=routines[role]
   const n=(part+(id>=12?2:0))%4,from=stops[n],to=stops[(n+1)%4]
   const key=id*4+part
   if(!city.routines.has(key)){
    const spot=i=>{
     const b=city.houses[i]
     const side=role===10&&i===0?28:((id*5)%11-5)*6
     return [b.x+side,b.y+12+id%3*4]
    }
    const [x,y]=spot(from)
    city.routines.set(key,[[x,y],...path({port:s.port,x,y},...spot(to))])
   }
   const route=city.routines.get(key)
   const elapsed=tick%600-(id*29%106+16)
   const travel=Math.min(450,route.length*1.6)
   const j=Math.max(0,Math.min(route.length-1,Math.floor(elapsed/travel*route.length)))
   const [x,y]=route[j],[a,b]=route[Math.max(0,j-1)],walk=j>0&&j<route.length-1
   const name=role===3?(s.port===11?'과원지기':s.port===31?'통역 일꾼':Voyage.C[s.port].shop+' 일꾼'):roles[role]
   const at=j===0?from:to
   const rest=part===3&&![1,6,7,11].includes(role)
   const action=walk?(role===11?'순찰 중':role===0?'짐 나르는 중':''):[
    '짐 내리기','장부 정리','물건 펼치기','손질 중','', '상차림','재고 조사','검문',
    '독서','부채춤',at===0?'물 긷기':'물 나르기','순찰 중'][role]
   return {id,role,name,from,to,x,y,i:[1,2,3,4,5,3,6,2,6,5,4,1][role],dir:walk&&x<a?-1:1,
    facing:walk?Math.sign(y-b):1,walk,at,action,rest}

  }).filter(a=>!a.rest)
 }
 return {weather,plan,spawn,camera,district,path,phase,residents}
})()
