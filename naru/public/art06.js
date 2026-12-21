// ART-06. Source cells are 96 x 112 with a common foot at (48,104).
const art06=(()=>{
 const dirs4=['front','left','right','back'], images={}, reserved=[]
 let loaded=false,tap=-Infinity,downAt=-Infinity
 const keys=['idle','guard-left','guard-right',...dirs4.flatMap(d=>['walk-'+d,'attack-'+d])]
 const ready=Promise.all(keys.map(async key=>{
  const img=new Image()
  img.src='art06-'+key+'.png'
  await img.decode()
  const guard=key.startsWith('guard')
  if(img.naturalWidth!==(guard?576:384)||img.naturalHeight!==(guard?224:448))throw Error(key)
  images[key]=img
 })).then(()=>loaded=true).catch(error=>{console.warn('ART-06',error);return false})
addEventListener('keydown',e=>{
 if(!e.repeat&&dirs.includes(e.code)&&!e.shiftKey)downAt=performance.now()
 else if(!e.repeat&&!['KeyA','Space'].includes(e.code))tap=-Infinity
},true)
addEventListener('keyup',e=>{
 if(dirs.includes(e.code))tap=performance.now()-downAt<100?downAt:-Infinity
},true)
for(const e of ['blur','pointerdown'])addEventListener(e,()=>tap=-Infinity,true)

 function draw(x,y,p,f=0,raw=-1,dt=Infinity,ms=0){
  if(!loaded)return false
  const row=(p.armed?2:0)+(p.design?.gender?1:0)
  let key='idle',col=f,r=row
  if(dt>=0&&dt<440){
   const six=row>=2&&(f===1||f===2)
   key=(six?'guard-':'attack-')+dirs4[f]
   if(six)r-=2
   col=(six?[80,115,155,257,330,440]:[80,155,257,440]).findIndex(t=>dt<t)
  }else{
   let beat=raw
   if(ms&&raw<0&&p.id===me.id){
     const o=moving.get(me.id)
     const end=o?o.at+o.duration:-Infinity
     const continuing=dirs.includes(held)||nextTile!==null||queue.some(q=>q.a==='step')||
        (routeWalk&&Math.abs(me.x-routeWalk.x)+Math.abs(me.y-routeWalk.y)>routeWalk.r)
     const gap=ms-end
     const allowance=continuing?125:tap>=end-240&&tap<=ms+25?70:0
     const bridge=gap>=0&&gap<allowance&&o?.duration===146&&
        !dialog&&!me.death&&!me.pose&&input.hidden&&!(dt<440)&&!(o.strike>=o.at)
     const starting=raw<0&&o?.duration===146&&ms<o.at&&dt>=440
     beat=starting?((me.x+me.y)&1)*3:bridge?((me.x+me.y)&1)*3+2:raw
   }
   if(beat>=0){key='walk-'+dirs4[f];col=[0,1,1,2,3,3][beat]}
  }
  c.save();c.imageSmoothingEnabled=false
  c.drawImage(images[key],col*96,r*112,96,112,Math.round(x)-24,Math.round(y)-52,48,56)
  c.restore()
  return true
 }
const impact=(x,y,ms,e)=>{
 const dt=ms-e.at-160
 if(dt<0||dt>510)return
 const outgoing=e.color===G||!!e.fallen
 // A damage event can arrive before the local attack direction is available.
 const [u]=pos(me)
 const direction=Number.isInteger(me.aim)&&[[0,1],[-1,0],[1,0],[0,-1]][me.aim]
 const [dx,dy]=direction||[0,0]
 const mine=outgoing&&!!direction&&moving.get(me.id)?.strike===e.at&&e.x===me.x+dx&&e.y===me.y+dy
 const sword=mine&&me.armed&&!me.spell
 if(e.fallen&&!mine)return moment(x,y,ms,e)
 const pale='#fff6cb',white='#fffefa'
 if(mine&&dt<78){
  const a=x-dx*8,b=y-dy*7
  if(sword&&dt<68){
   const sweep=dx?[[-5,-12],[-2,-11],[0,-10],[2,-8],[3,-6],[3,-3],[1,0]]:[[-13,-5],[-10,-3],[-6,-1],[-2,0],[2,0],[6,-1],[10,-3]]
   for(let j=3;j<sweep.length;j++){
    const [r,t]=sweep[j], [l,h]=sweep[j-1]
    const X=i=>a+(dx||1)*i,Y=i=>b+(dy||1)*i
    line(X(l),Y(h),X(r),Y(t),dt>46?'#fff1bd99':pale)
   }
  }
  if(dt<78){
   const n=(sword?3:2)+(dt>32?1:0)
   for(const d of [-1,1]){
    if(sword){line(a+d,b-1,a+n*d,b-n,white);line(a+d,b+1,a+n*d,b+n,pale)}
    else{box(a+d*2,b-1,1,2,pale);dot(a,b+d*3,white)}
   }
   if(dt<45)box(a-1,b-1,3,3,white)
  }
 }
 // Reserve the whole vertical travel so rising numbers don't jump between lanes.
 const sign=x<u?-1:x>u?1:outgoing?-1:1
 let tx=x,ty=y-13
 outer:for(const lift of [0,20,40,60,80])for(const shift of [25,39,54,-25,-39,-54,70,-70]){
  const h=x+sign*shift,k=y-13-lift
  if(reserved.some(([r,t,w,z])=>Math.abs(h-r)<w+13&&Math.abs(k-t)<z+15))continue
  tx=h;ty=k;break outer
 }
 reserved.push([tx,ty,13,15])
 c.save();c.globalAlpha=Math.min(1,(510-dt)/140)
 txt(tx,ty+12-Math.round(14*(1-(1-dt/510)**2)),e.text,e.color,12,true,true)
 c.restore()
}
 return {ready,draw,reserved,impact}
})()
