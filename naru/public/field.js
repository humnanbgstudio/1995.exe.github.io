function landmarks([pond,stream,props]){
 const earth=['#b79558','#c9a763','#d6b474','#ac8a4b']
 for(let x=0;x<810;x++){
  const y=205+Math.round(7*Math.sin(x/44))
  for(let i=-17;i<17;i++)if(rand(20)>Math.abs(i))dot(x,y+i,pick(earth))
 }
 for(const [i,j] of pond){
  const [x,y]=pos({x:i,y:j})
  for(const [r,col] of [[25,'#697338'],[22,'#d0ae68'],[20,'#40746a']])disk(x,y-6,r,r-2,col)
 }
 for(const [i,j] of pond){
  const [x,y]=pos({x:i,y:j})
  disk(x,y-6,20,18,'#448983')
  for(let n=0;n<16;n++)box(x+rand(24)-13,y-17+rand(24),2+rand(8),1,pick(['#a1c7a2','#579e91','#367877']))
  if((i+j)%4===1){disk(x,y,5,2,'#42662c');disk(x,y-1,4,2,'#96b858');box(x,y-4,3,3,'#ffe2ae')}
 }
 for(let y=74;y<H;y++){
  const u=350+Math.round(4*Math.sin(y*.06)+2*Math.sin(y*.16))
  const w=16+Math.round(2*Math.cos(y*.09))+rand(3)
  box(u-w-2,y,w*2+4,1,'#805d40')
  box(u-w,y,w*2,1,'#756339');box(u-16,y,32,1,'#b79958')
  box(u-14,y,28,1,'#366d69');box(u-11,y,22,1,'#508e82')
  box(u-11+rand(15),y,rand(7),1,pick(['#a9c7a5','#68ab9d','#397571']))
 }
 for(const [x,y] of [[326,111],[333,158],[368,274],[327,354],[368,451],[172,273],[208,239],[256,347],[295,301]]){
  disk(x,y,11,4,'#8c794d');disk(x-5,y-2,4,3,'#645746')
  for(let i=0;i<6;i++)reed(x+rand(15)-6,y+rand(4))
 }
 for(const y of [193,382]){
  const height=y===193?52:27
  for(let i=0;i<9;i++)wood(325+i*6,y,6,height)
  for(const v of [y,y+height-3]){
   wood(322,v-5,58,4)
   for(const u of [324,349,375])wood(u,v-11,4,15)
  }
 }
 for(const [i,j,k] of props){
  const [x,y]=pos({x:i,y:j})
  shade(x,y,17,4)
  if(k==='cart'){
   wood(x-16,y-20,31,13);line(x+11,y-11,x+26,y,'#633716')
   for(const u of [-12,10]){
    disk(x+u,y-5,7,7,D);disk(x+u,y-5,5,5,'#9b592b')
    box(x+u-5,y-6,11,2,B);box(x+u-1,y-10,2,11,B);dot(x+u,y-6,G)
   }
  }else if(k==='fence'){
   for(const u of [-11,8])wood(x+u,y-19,4,19)
   wood(x-14,y-14,28,4);wood(x-14,y-7,28,3)
  }else if(k==='log'){
   wood(x-15,y-10,30,10);disk(x+13,y-5,4,5,B);disk(x+13,y-5,3,4,'#c18747')
  }else{
   const r=k==='cave'?26:12
   disk(x,y-9,r,r,'#454038');disk(x-2,y-11,r-2,r-3,'#736b58')
   for(let n=0;n<40;n++)box(x-r+rand(r*2-4),y-r+rand(9)-4,4,2,pick(['#998b6c','#5c5945','#bca784']))
   if(k==='cave'){
    disk(x,y-7,13,18,'#251b21');box(x-13,y-6,26,14,'#251b21')
    wood(x-16,y-27,32,4);wood(x-16,y-26,4,32);wood(x+12,y-26,4,32)
    txt(x,y-33,'폐광',P,12,true,true)
   }
  }
 }
}
function predator(boar,phase,m,ms){
 const [ink,low,fur,hi]=boar?['#241821','#48303a','#73493a','#ab7851']:['#231b27','#613d34','#a56741','#dbac6b']
 const rear=m.face===3,front=m.face===0,ready=m.rush?.length
 const h=boar?17:14,w=boar?15:12
 const gait=[0,3,0,-3][phase%4],bite=s.now-m.attack<.24
 const foot=(u,v,far)=>{
  const d=far?low:fur
  box(u-2,v-12,5,10,ink);box(u-1,v-12,3,9,d)
  box(u-2,v-4,4,4,ink);box(u-1,v-4,2,2,far?low:hi)
 }
 const side=!front&&!rear
 const a=side?w:9
 for(let j of [-1,1])foot(j*(a-4)-gait*j,-2,true)
 if(side){
  for(let i=0;i<11;i++){
   const y=-h-3-Math.round((boar?3:8)*Math.sin(i*.21))
   box(-w+2-i,y,3,boar?2:5,ink);box(-w+2-i,y+1,2,boar?1:3,i>7?hi:fur)
  }
 }
 disk(0,-h,a+2,boar?11:8,ink);disk(0,-h,a+1,boar?10:7,low)
 disk(0,-h-2,a,boar?8:5,fur)
 for(let j of [-1,1]){
  const u=j*(a-4)
  disk(u,-h+3,5,6,low);disk(u-1,-h+2,4,6,fur)
  foot(u+j*gait,0,false)
  box(u-2,-h-2,2,6,hi)
 }
 if(boar)for(let i=-a+3;i<a;i+=2){
  const y=-h-10-Math.floor(3*Math.sin(i*.15))
  box(i,y,2,5,ink);box(i,y+2,1,4,hi)
 }
 if(rear){box(-2,-h,4,9,ink);box(-1,-h,2,7,hi);return}
 const u=side?w+1:0,v=ready?5:bite?3:0
 c.translate(u+(side&&bite?3:0),-h+v-(boar?0:6))
 disk(-1,0,9,9,ink);disk(-1,0,8,8,fur)
 for(const j of [-1,1]){
  for(let i=0;i<7;i++){
   box(j*5-3,-6-i,7-i,1,ink)
   if(i<4)box(j*5-2,-6-i,4-i,1,low)
  }
  if(!side||j===1){
   const x=j*4
   box(x-2,-3,5,3,ink);dot(x,-2,G);box(x-1,-5,4,1,hi)
  }
 }
 const nose=side?7:0
 box(nose-5,1,11,7,ink);box(nose-4,1,9,5,boar?'#ae6c55':hi)
 box(nose+(side?1:-2),1,4,3,ink)
 if(bite)box(nose-3,6,8,2,'#cc6152')
 if(boar)for(const j of [-1,1]){
  box(nose+j*5,1,2,5,P);dot(nose+j*6,0,P)
 }
 if(ready)for(let i=0;i<6;i++)box(i*3-10,9+(i+Math.floor(ms/75))%4,2,1,G)
}
