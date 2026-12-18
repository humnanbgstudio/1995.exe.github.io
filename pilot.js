// Pixel coordinates in the shared coastal raster, one passable water cell per step.
const Pilot=(()=>{
 const {n,ports,rows}=Coast,V=Voyage,water=new Uint8Array(n*n),memo=new Map()
 rows.forEach((a,y)=>{for(let i=0;i<a.length;i+=2)water.fill(1,y*n+a[i],y*n+a[i+1])})
 const inside=(x,y)=>x>=0&&x<n&&y>=0&&y<n&&water[y*n+x]
 const navigable=([x,y])=>inside(Math.round(x),Math.round(y))
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const length=points=>points.reduce((d,p,i)=>d+(i?distance(points[i-1],p):0),0)
 const blend=(a,b,k)=>[a[0]+k*(b[0]-a[0]),a[1]+k*(b[1]-a[1])]
 // Walk every crossed cell, including both banks at a diagonal corner.
 function clear([x,y],[u,v]){
  let a=Math.round(x),b=Math.round(y)
  const ex=Math.round(u),ey=Math.round(v),dx=u-x,dy=v-y,sx=Math.sign(dx),sy=Math.sign(dy)
  if(!inside(a,b)||!inside(ex,ey))return false
  while(a!==ex||b!==ey){
   const tx=a===ex?Infinity:(a+.5*sx-x)/dx
   const ty=b===ey?Infinity:(b+.5*sy-y)/dy
   if(Math.abs(tx-ty)<1e-9){
    if(!inside(a+sx,b)||!inside(a,b+sy))return false
    a+=sx;b+=sy
   }else if(tx<ty)a+=sx
   else b+=sy
   if(!inside(a,b))return false
  }
  return true
 }
 // Weighted A*, with a small clearance preference. Routes from port to port are cached.
 function search(a,b,maxDistance=Infinity){
  if(!navigable(a)||!navigable(b))return null
  if(clear(a,b))return [a,b]
  const key=([x,y])=>Math.round(y)*n+Math.round(x),start=key(a),end=key(b)
  const queue=[],came=new Map([[start,-1]]),cost=new Map([[start,0]])
  function add(id,score){
   let j=queue.length
   while(j>0){
    const p=(j-1)>>1
    if(queue[p].score<=score)break
    queue[j]=queue[p];j=p
   }
   queue[j]={id,score}
  }
  function pop(){
   const top=queue[0],last=queue.pop()
   if(queue.length){
    let j=0
    while(j*2+1<queue.length){
     let f=2*j+1
     if(f+1<queue.length&&queue[f+1].score<queue[f].score)f++
     if(queue[f].score>=last.score)break
     queue[j]=queue[f];j=f
    }
    queue[j]=last
   }
   return top.id
  }
  add(start,0)
  while(queue.length){
   const id=pop(),g=cost.get(id)
   if(g<0)continue
   if(id===end){
    const raw=[b]
    for(let i=came.get(end);i!==start&&i!==-1;i=came.get(i))raw.push([i%n,Math.floor(i/n)])
    if(a[0]!==Math.round(a[0])||a[1]!==Math.round(a[1]))raw.push(a.map(Math.round))
    raw.push(a);raw.reverse()
    const path=[a]
    for(let i=0;i<raw.length-1;){
     let j=i+1
     while(j+1<raw.length&&j-i<24&&clear(raw[i],raw[j+1]))j++
     path.push(raw[j]);i=j
    }
    return path
   }
   cost.set(id,-1)
   const x=id%n,y=Math.floor(id/n)
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    const u=x+dx,v=y+dy,next=v*n+u
    if(!inside(u,v)||!inside(x,v)||!inside(u,y))continue
    if(maxDistance!==Infinity&&g+Math.hypot(b[0]-u,b[1]-v)>maxDistance+2)continue
    const c=g+(dx*dy?1.414:1)+(water[next+1]&&water[next-1]&&water[next+n]&&water[next-n]?0:.35)
    if(c>=(cost.get(next)??Infinity))continue
    came.set(next,id);cost.set(next,c)
    add(next,c+1.16*Math.hypot(b[0]-u,b[1]-v))
   }
  }
  return null
 }
 function path(i,j){
  const key=i*ports.length+j
  if(!memo.has(key)){
   const line=V.land(i,j)?[ports[i],ports[j]]:search(ports[i],ports[j])
   if(!line)throw Error('Disconnected port '+i+' → '+j)
   memo.set(key,line);memo.set(j*ports.length+i,line.slice().reverse())
  }
  return memo.get(key)
 }
 function move(a,d){
  while(d>0&&a.rest.length){
   const b=a.rest[0],r=distance(a.pos,b)
   a.angle=Math.atan2(b[1]-a.pos[1],b[0]-a.pos[0])
   if(d<r){a.pos=blend(a.pos,b,d/r);break}
   a.pos=a.rest.shift();d-=r
  }
 }
 function init(v){
  if(v.nav)return v.nav
  const points=path(v.from,v.to),rate=length(points)/v.days
  const a=v.nav={pos:points[0],rest:points.slice(1),rate,angle:Math.atan2(points[1][1]-points[0][1],points[1][0]-points[0][0])}
  move(a,v.progress*rate)
  return a
 }
 function plot(v,via,to=v.to){
  if(to!==v.to&&(v.customs||V.crossing(v.from,to)))return '국경 항로는 출발지에서 예약하세요.'
  const a=init(v),end=ports[to]
  if(!navigable(end)||via&&!navigable(via))return '육지입니다. 푸른 수면에 경유점을 찍으세요.'
  const line=search(a.pos,via||end),tail=via?search(via,end):[]
  if(!line||!tail)return '배가 지날 수 없는 곳입니다.'
  a.rest=line.slice(1).concat(tail.slice(1));v.auto=true
  if(to!==v.to)v.to=to
  v.days=Math.max(v.paid,Math.ceil(v.progress+length([a.pos,...a.rest])/a.rate-1e-6))
  return via?'경유지 설정 · 직접 항로를 따릅니다.':'목적지까지 항로를 다시 잡았습니다.'
 }
 function step(s,keys,delta){
  const v=s.trip,a=init(v)
  if(!v.auto&&!v.walk){
   const x=+!!keys.arrowright- +!!keys.arrowleft,y=+!!keys.arrowdown- +!!keys.arrowup
   if(!x&&!y)return ''
   a.angle=Math.atan2(y,x)
   const d=delta*a.rate/Math.hypot(x,y)
   const next=[a.pos[0]+x*d,a.pos[1]+y*d]
   if(!clear(a.pos,next)){
    if(!v.reef&&!s.crew.includes(0)){s.hull-=V.fitted(s,'armor')?1:3;v.reef=true}
    return '얕은 물목 · 방향을 바꾸거나 1로 자동 항해'
   }
   a.pos=next;a.rest=[]
   v.days=Math.ceil(v.progress+delta+distance(next,ports[v.to])/a.rate)
   if(distance(next,ports[v.to])<=1.1&&clear(next,ports[v.to]))return V.travel(s,v.days-v.progress)
  }else{
   if(!v.auto&&!keys.arrowright)return ''
   move(a,a.rate*delta)
   if(!a.rest.length)return V.travel(s,v.days-v.progress)
  }
  return V.travel(s,Math.min(delta,Math.max(0,v.days-v.progress-.000001)))
 }
 return {init,path,plot,step,ports,clear,navigable,search,length,distance}
})()
