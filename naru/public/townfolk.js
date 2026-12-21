// Draw approved ART-06 cells at native resolution. Only NPC copies receive cloth dyes.
const townfolk=(()=>{
 const residents=[
  [1,0xb43b50,'tray'],[1,0x46866b,'herbs'],[0,0x995436,'smith'],
  [0,0x597f76,'hat'],[1,0x75558e,'flute'],[2,0x365d86,'watch'],
  [0,0x337997,'fish'],[1,0x975c86,'silk'],[0,0xb37c32,'fruit']
 ]
 const crowd=[
  [0,0xa9804b],[0,0x646d91],[1,0x54978d],[2,0x5e495f],[1,0xc46459],
  [0,0x566958],[1,0x5678a2],[0,0x92545c],[1,0x9a6d46],[3,0x467577]
 ]
 const watch=[[2,0x395c78],[3,0x395c78]]
 const cache=new Map()
 let ready=false
 art06.ready.then(ok=>ready=ok)

 function dye(row,rgb){
  const pixels=c.getImageData(0,0,96,112),a=pixels.data
  for(let i=96*48*4;i<a.length;i+=4){
   const r=a[i],g=a[i+1],b=a[i+2]
   if(!a[i+3])continue
   // Preserve the head, ivory collars, skin, dark outlines and metal plates.
   if(row===0?!(b>g+12&&g>r+4&&b>85):
      row===1?!(r>110&&r>g*1.59&&g>b*1.35&&g>54&&g<149):
              !(r>105&&r>g*1.8&&g<124&&g>b))continue
   const light=row===0?b/179:row===1?r/216:r/181
   a[i]=(rgb>>16)*light;a[i+1]=(rgb>>8&255)*light;a[i+2]=(rgb&255)*light
  }
  c.putImageData(pixels,0,0)
 }
 function wares(kind,face){
  const hand=face===0?64:face===1?53:42
  if(kind==='hat'){
   disk(48,25,25,5,D);disk(48,24,23,4,'#533b2a')
   bevel(36,6,25,19,'#382d32','#70514a',D)
   box(36,21,25,3,'#a87c46');box(42,7,2,12,'#574448')
  }
  if(kind==='smith'){
   const center=face===0?48:face===1?42:54
   bevel(center-9,58,19,20,'#663522','#b5794a',D)
   box(center-8,67,17,2,'#9a6240')
   box(center-5,70,10,6,'#79412b')
   const head=hand+(face===1?-9:9)
   for(let j=-2;j<=2;j++)line(hand+j,74,head+j,57,[D,'#93603f','#bc874d','#93603f',D][j+2])
   bevel(head-8,53,17,9,'#484858','#bcb6a3',D)
   box(head+5,54,3,6,'#898596')
   box(head-6,54,2,5,'#727282')
  }
  if(face===3||kind==='hat'||kind==='smith'||kind==='watch')return
  const x=face===0?48:face===1?40:55
  c.save();c.translate(x,71)
  if(kind==='flute'){
   for(let n=0;n<5;n++)line(-18,n+1,17,n-10,[D,'#ffda86','#c48538','#93562a',D][n])
   for(let i=0;i<5;i++)box(-10+i*4,-i,2,2,D)
   box(12,-4,2,10,'#9c273a');box(11,5,4,5,'#cc3c31')
  }else if(kind==='silk'){
   for(let j=0;j<3;j++){
    bevel(-14+j,-2-5*j,28-2*j,6,['#457670','#af4770','#cd9146'][j],P,D)
    box(4,-2-5*j,3,5,'#f9dea4')
   }
  }else if(kind==='tray'){
   for(const a of [-8,7]){
    disk(a,-4,7,5,D);disk(a,-5,6,5,'#f3dfbe')
    disk(a,-7,6,2,'#86492e');box(a-5,-4,10,1,'#709599')
   }
   bevel(-17,0,34,4,'#803424','#e8a456',D)
  }else{
   if(kind==='herbs'){
    for(let j=-2;j<=2;j++){
     line(0,0,j*5,-14+Math.abs(j)*2,'#365932')
     disk(j*5,-11+Math.abs(j)*2,3,5,'#354c26')
     disk(j*5,-12+Math.abs(j)*2,2,4,j%2?'#78a34c':'#b4bc60')
    }
   }else if(kind==='fish'){
    disk(-2,-5,11,5,D);disk(-2,-5,10,4,'#6d9eaf')
    disk(-2,-4,9,2,'#c6d6bf');box(-9,-7,2,2,D)
    for(let j=0;j<6;j++)box(8+j,-6-j,1,2+2*j,'#517483')
   }else if(kind==='fruit'){
    for(const [u,v,col] of [[0,-9,'#e7a62c'],[-7,-4,'#bf432c'],[6,-4,'#da7226']]){
     disk(u,v,6,6,D);disk(u,v,5,5,col);box(u-3,v-3,2,2,P);box(u,v-6,4,2,'#4d6c39')
    }
   }
   for(let j=0;j<8;j++){
    const w=15-Math.floor(j/2)
    box(-w,j-2,w*2,1,j===7?D:j%3?'#af7139':'#633b1c')
   }
  }
  c.restore()
 }
 function draw(x,y,look,face,beat=-1){
  if(!ready)return false
  const [row,color,kind]=look
  const id=[row,color,kind,face,beat].join('/')
  if(!cache.has(id)){
   const sprite=layer(96,112,()=>{
    c.save();c.scale(2,2)
    art06.draw(24,52,{armed:row>=2,design:{gender:row%2}},face,beat)
    c.restore()
    dye(row,color)
    if(kind){
     // Retain the original foreground hand over the handle in profile.
     const hand=face===1?53:face===2?42:64
     const y=row===1?73:71
     const grip=face||kind==='smith'?c.getImageData(hand-4,y-4,9,8):null
     wares(kind,face)
     if(grip)c.putImageData(grip,hand-4,y-4)
    }
   })
   cache.set(id,sprite)
  }
  c.save();c.imageSmoothingEnabled=false
  c.drawImage(cache.get(id),x-24,y-52,48,56);c.restore()
  return true
 }
 function resident(x,y,id,ms){
  const [u,v]=pos(me),dx=u-x,dy=v-y
  const close=Math.abs(dx)+Math.abs(dy)<=60
  const glance=(ms+id*1379)%9100<950
  let face=0
  if(close&&Math.abs(dx)>Math.abs(dy))face=dx<0?1:2
  else if(!close&&glance)face=id%2?1:2
  return draw(x,y,residents[id],face)
 }
 function passer(x,y,z,i,d,face,distance){
  const look=z===7&&!i?residents[2].slice(0,2):
   z===6&&!i?crowd[9]:crowd[d+(i%2&&d!==3?5:0)]
  const beat=distance==null?-1:Math.floor(distance*3/14)%6
  return draw(x,y,look,face,beat)
 }
 return {resident,passer,guard:(x,y,i,face)=>draw(x,y,watch[i],face)}
})()
