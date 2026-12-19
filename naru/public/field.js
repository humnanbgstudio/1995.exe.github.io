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
