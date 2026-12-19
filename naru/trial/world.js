// Each grove is deterministic. Switching the field keeps the same route and target.
const clusters=[[6,6],[7,7],[8,6],[10,5],[12,5],[12,7],[15,4],[16,6],[22,5],[23,4],[25,4],[26,5],[28,6],[30,5],[31,6],[32,5],[33,11],[34,12],[35,6],[36,7],[11,11],[12,12],[9,11],[3,9],[4,10],[5,8]]
function meadow(){
 const grass=['#6d814a','#788b50','#516e42','#8c9957'],path=['#b79a64','#b19862','#bea66e','#a9925b']
 box(0,0,1120,365,grass[0])
 for(let i=0;i<420;i++){
  const x=rand(1120),y=rand(365),col=pick(grass)
  for(let k=0;k<7;k++)disk(x+rand(52),y+rand(23),8+rand(23),3+rand(9),col)
 }
 for(let y=0;y<365;y++){
  const mid=546+round(12*Math.sin(y/54)),w=24+round(6*Math.cos(y/21))
  for(let x=0;x<1120;x+=2){
   const dist=Math.min(Math.abs(x-mid)-w, x>mid?Math.abs(y-266-round(9*Math.sin(x/45)))-20:999)
   if(dist<rand(12)-6)box(x,y,2,1,rand(18)?path[0]:pick(path))
   else if(!rand(54))line(x,y,x-1,y-2,pick(grass))
  }
 }
 for(let j=0;j<350;j++){
  const x=rand(1120),y=rand(354)
  if(Math.abs(x-546)<50||x>520&&Math.abs(y-266)<40)continue
  for(let k=0;k<5;k++)line(x+k,y,x+2*k-2,y-rand(5),pick(['#415d38','#afae6b','#516935']))
  if(j%9===1){
   shade(x,y,8,2);disk(x,y-2,6,3,'#545444');disk(x-1,y-3,4,2,'#84806b');box(x-3,y-5,5,1,'#b3aa85')
  }else if(j%5===0)for(let h=-1;h<=1;h++){
   disk(x+h*5,y-2,6,4,'#354b30');disk(x+h*5,y-4,5,3,'#506c31');box(x+h*5-3,y-6,5,2,'#93a153')
  }
 }
}
function makeWorld(fresh){
 const layers=[]
 function add(x,y,w,h,depth,fn){
  const img=layer(w,h,()=>{c.translate(-x,-y);fn()})
  layers.push({depth,x,y,w,h,img})
 }
 function plant(x,y,red){
  shade(x+4,y,28,6)
  add(x-53,y-95,106,100,y,()=>trunk65(x,y))
  add(x-53,y-95,106,100,y+1,()=>crown65(x,y,red))
 }
 function house(x,y,w,name,clay){
  add(x-22,y-125,w+52,145,y,()=>house65(x,y,w,name,clay))
  add(x-22,y-125,w+52,145,y+1,()=>roof(x-9,y-96,w+17,38,clay))
 }
 seed=5367
 const quiet=false,bg=layer(cols*28,rows*27,()=>{
  const width=cols*28
  box(0,0,width,rows*27,quiet?'#a78c62':'#d6904a')
  box(0,0,width,364,quiet?'#76834c':'#7ca13e')
  for(let y=0;y<364;y++){
   let x=gateX+Math.round(9*Math.sin(y/39))
   box(x-34-rand(6),y,70+rand(8),1,quiet?'#a29663':'#d4af61')
   if(y>=241&&y<291)box(x,y,width-x,1,quiet?'#a29663':'#d4af61')
  }
  for(let j=0;j<(quiet?330:830);j++){
   let x=rand(width),y=rand(362)
   if(Math.abs(x-gateX)<48||y>237&&y<298&&x>gateX)continue
   const r=6+rand(24)
   disk(x,y,r,Math.ceil(r/3),pick(['#192b1510','#ffec9012','#4853231c']))
   for(let a=0;a<5;a++)line(x+a,y,x+a*2-3,y-rand(5),pick(['#414d2980','#c0bf7380']))
  }
  speck(0,0,width,730,quiet?31000:281000,['#521e1722','#ffedb533','#43231524'])
  if(fresh)meadow()
  for(let [x,y] of (fresh?trees.concat(clusters):trees))plant(14+x*28,22+y*27,false)
  for(let x of [0,gateX+49]){
   const w=x?width-x:gateX-50
   box(x,365,w,39,'#54412e')
   for(let j=0;j<6;j++)for(let u=x;u<x+w-8;u+=20)
    bevel(u,365+j*6,20,6,pick(['#907a5b','#a18765','#91775c']),'#c1a77b','#524438')
   wall(x,350,w-6)
   wall(x,445,w-6)
  }
  for(let side of [-1,1]){
   const x=gateX+side*47
   box(x-8,321,16,80,D);wood(x-6,322,12,78);stone(x-9,395,18,8)
   lamp(x,351)
  }
  shade(gateX,359,49,15)
  add(430,248,232,120,355,()=>{
  wood(gateX-68,307,136,32)
  for(let i=-64;i<64;i+=8)bevel(gateX+i,312,8,13,'#395849','#a18752',D)
  })
  add(430,248,232,120,356,()=>{
  roof(gateX-86,283,172,29,false)
  bevel(gateX-28,317,56,18,D,G,B);txt(gateX,331,'북 문',P,13,true)
  })
  house(384,465,104,'방앗간',false);house(608,465,106,'약초방',false);for(let x=-90;x<width;x+=161)if(x!==393&&x!==554)house(x,465,153,x===71?'저문주막':x===232?'객잔':'상회',x===232)
  // Leave the gate approach open between the two houses.
  for(let x=0;x<width;x+=120)wall(x,596,118)
  for(let x=-75;x<width;x+=193)roof(x,609,188,48,false)
  for(let x of [55,384,740,939])plant(x,459,true)
  for(let x of [110,388,767,982])plant(x,602,false)
  for(let x of [0,80,410,720,870]){jar(x,475,7);jar(x+17,471,6)}
 })
 for(const img of [bg,...layers.map(o=>o.img)]){
  const g=img.getContext('2d'),a=g.getImageData(0,0,img.width,img.height)
  const d=a.data
  for(let i=0;i<d.length;i+=4){
   if(!d[i+3]||fresh&&img===bg&&i<365*1120*4)continue
   const [r,v,b]=[d[i],d[i+1],d[i+2]]
   const greens=v>r&&v>b,earth=r>v*1.24&&v>b*1.25
   d[i]=greens?r*.82+9:earth?r*.75+14:r*.84+9
   d[i+1]=greens?v*.74+10:earth?v*.85+10:v*.83+10
   d[i+2]=greens?b*.82+12:earth?b*.91+17:b*.87+10
  }
  g.putImageData(a,0,0)
 }
 return {bg,layers:layers.sort((a,b)=>a.depth-b.depth)}
}
function house65(x,y,w,name,clay){
 let u=x+Math.floor(w*.52)
 box(x+7,y-60,w,69,'#49221d6e')
 for(let j=0;j<3;j++)for(let i=0;i<w;i+=18)stone(x+i,y-13+j*6,18,6)
 box(x,y-65,w,55,'#ab5e32')
 for(let i=0;i<w-15;i+=26){
   let a=x+i
   bevel(a,y-55,25,43,'#6a301e','#c47643',B)
   box(a+2,y-52,21,29,'#edbc7b')
   for(let j=0;j<10;j++)box(a+2,y-52+3*j,21,1,'#9d502e')
   for(let j=0;j<5;j++)box(a+3+j*4,y-52,1,30,'#a45631')
   box(a,y-30,23,2,B)
   wood(a-1,y-59,4,48)
 }
 box(u-21,y-55,42,46,'#30181b');box(u-18,y-54,36,44,'#160f14')
 for(let j=0;j<4;j++)wood(u-23-j,y-11+j*4,46+j*2,4)
 for(let a of [x,u-25,u+20,x+w-5]){wood(a,y-56,6,45);stone(a-1,y-14,8,6)}
 box(x,y-62,w,12,'#294339')
 for(let i=x;i<x+w;i+=7){box(i,y-59,6,6,'#476345');box(i+1,y-57,4,2,'#d18042');dot(i+2,y-56,G)}

 for(let i of [-1,1])lamp(u+31*i,y-45)
 bevel(u-30,y-57,60,19,D,G,B);bevel(u-28,y-55,56,15,'#412018','#81472d','#ad7c4a')
 txt(u,y-43,name,G,12,true)
}
function trunk65(x,y){
 for(let i=0;i<50;i++){
 const u=x+Math.round(Math.sin(i*.17)*3)
 box(u-6,y-i,11,1,D);box(u-5,y-i,8,1,'#57301e');box(u-4,y-i,3,1,'#916039');dot(u-3+rand(6),y-i,B)
 if(i>14)for(let a of [-1,1]){box(x+a*(i-14),y-i,5,2,B);dot(x+a*(i-14),y-i,'#9c6038')}
 if(i<10)for(let a of [-1,1])box(x+a*(14-i),y-i,4,1,B)
 }
}
function crown65(x,y,red){
 const pal=red?['#522034','#94324c','#bc4c66','#ed7786','#ffacaa','#ffe1c6']:['#25231b','#284334','#3c683e','#54813b','#94b448','#cebe59']
 for(let [a,b,w] of [[1,-32,27],[-23,-36,20],[25,-43,19],[4,-51,27],[-18,-60,17],[7,-69,19]]){
  disk(x+a,y+b,w,12,pal[0])
  for(let j=0;j<95;j++){
   let i=rand(2*w)-w,v=b+rand(17)-12+Math.floor(Math.abs(i)*.27),u=x+a+i,k=v<b-5?3:v<b+1?2:1
   disk(u,y+v,2+rand(4),2+rand(3),pal[k])
   for(let h=0;h<6;h++)box(u+rand(7)-4,y+v-rand(4),1+rand(3),1,pal[k+rand(3)])
  }
 }
}
const groundItems=[
 ['쥐꼬리','tail'],['엽전','cash'],['약초','herb'],['목검','wood'],['철검','iron'],['가죽','hide'],['고기','meat']
].map(([name,groundSpriteId])=>({name,groundSpriteId}))
function drop65(x,y,item){
 shade(x,y,7,2)
 const key=item.groundSpriteId
 if(key==='tail'){
  for(let i=0;i<13;i++){
   const h=y-4+round(Math.sin(i/2)*2)
   box(x+i-7,h-1,3,i<6?4:3,'#492f2e');box(x+i-6,h,2,i<6?2:1,'#e2a887')
  }
 }else if(key==='cash'){
  for(const [a,b] of [[3,-5],[-2,-2]]){
   disk(x+a,y+b,5,3,'#633613');disk(x+a,y+b-1,4,2,'#d99424')
   box(x+a-3,y+b-3,6,1,'#ffe788');box(x+a-1,y+b-2,2,2,B)
  }
 }else if(key==='herb'){
  for(let i=-1;i<2;i++){
   line(x,y-1,x+i*4,y-7,B);disk(x+i*4,y-8+Math.abs(i)*2,3,3,'#203c28')
   disk(x+i*4,y-9+Math.abs(i)*2,2,2,'#85af3e');dot(x+i*4,y-10+Math.abs(i)*2,P)
  }
 }else if(key==='wood'||key==='iron'){
  const iron=key==='iron'
  for(let k=-3;k<13;k++){
   const u=x+k-5,v=y-round(k*.7)-2
   box(u-1,v-1,3,3,ink)
  }
  for(let k=-3;k<13;k++){
   const u=x+k-5,v=y-round(k*.7)-2
   dot(u,v,k<1?'#b77036':iron?'#e6f0e6':'#ffbd61')
   if(k>=2&&k<12)dot(u,v+1,iron?'#758c9b':'#975222')
  }
  line(x-6,y-5,x-2,y,ink);line(x-5,y-5,x-2,y-1,G)
 }else{
  const skin=key==='hide'
  if(!skin)line(x-6,y,x+7,y-8,P)
  for(let j=-4;j<=4;j++){
   const r=skin?4+Math.floor(Math.abs(j)*.7):6-Math.floor(j*j/6)
   band(x,y+j-5,r,skin?[B,'#874121','#af662f','#f6ad65']:[B,'#8b3323','#d75239','#ffc184'])
  }
  if(!skin)line(x+2,y-7,x-2,y-4,'#ffddbd')
 }
}
