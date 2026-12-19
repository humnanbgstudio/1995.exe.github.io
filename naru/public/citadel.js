// Buildings grow upward from the rectangles sent by the collision map.
function rampart(x,y,w,h){
 c.save();c.beginPath();c.rect(x,y-h-13,w,h+16);c.clip()
 for(let j=0;j<h;j+=11)for(let i=-14*(j/11%2);i<w;i+=28){
  bevel(x+i,y-j-11,28,11,pick(['#636574','#717381','#656777','#535969']),'#969798','#393749')
  speck(x+i+1,y-j-10,26,8,9,['#423c503d','#c4c0964d'])
 }
 for(let i=0;i<w;i+=33)bevel(x+i,y-h-12,23,16,'#767580','#b2a698','#363545')
 box(x,y-h+4,w,3,'#393844');box(x,y-4,w,5,'#30273866')
 c.restore()
}
function pennant(x,y,col){
 wood(x,y-78,4,79);disk(x+2,y-80,3,4,G)
 for(let j=0;j<45;j++){
  const a=Math.round(Math.sin(j*.15)*2)
  box(x+4+a,y-75+j,23-(j>36?j-36:0),1,col)
  dot(x+6+a,y-75+j,G);dot(x+23+a,y-75+j,G)
 }
 disk(x+16,y-55,6,7,G);disk(x+16,y-55,4,5,col)
}
function watch(x,y,w,title){
 rampart(x,y,w,39)
 box(x+5,y-79,w-10,38,'#37292c')
 for(let j=6;j<w-3;j+=14)bevel(x+j,y-78,6,41,'#8c392b','#cc744a',B)
 for(let i=0;i<3;i++)bevel(x,y-47+i*5,w,5,'#347164','#80a475','#162d33')
 roof(x-11,y-103,w+22,32,false)
 if(title){bevel(x+w/2-25,y-71,50,19,D,G,B);txt(x+w/2,y-57,title,G,12,true)}
}
function squareBell(x,y,w){
 for(let j=0;j<4;j++)stone(x+j*3,y-6-j*6,w-6*j,6)
 for(let i of [8,w-17]){wood(x+i,y-105,10,84);stone(x+i-2,y-30,14,10)}
 box(x+15,y-99,w-28,8,'#28574f')
 const a=x+w/2
 for(let j=0;j<51;j++){
  let d=16+Math.round(Math.sqrt(j)*1.25)+(j>43?3:0)
  box(a-d,y-81+j,2*d,1,'#302026');box(a-d+2,y-81+j,2*d-5,1,'#89633e')
  box(a-d+5,y-81+j,9,1,'#c59a52');dot(a-d+7,y-81+j,G)
 }
 for(const j of [81,74,42,34])bevel(a-26,y-j,52,4,'#996132',G,B)
 disk(a,y-57,8,9,B);disk(a,y-58,6,7,G)
 for(const j of [2,w-7])lamp(x+j,y-80)
 roof(x-18,y-139,w+36,47,false)
 roof(x+9,y-155,w-18,27,false)
 bevel(a-27,y-111,54,20,D,G,B);txt(a,y-96,'저문루',G,13,true)
}
function booth(w,type){
 const silk=type==='silk',fish=type==='fish'
 const colors=silk?['#74405a','#b16b78','#d6908c']:fish?['#285464','#418884','#7fac94']:['#913128','#cd5637','#ed8155']
 for(const i of [5,w-9])wood(i,-81,5,82)
 box(0,-55,w,35,'#48232c')
 for(let i=4;i<w-8;i+=11)box(i,-54,9,31,pick(['#683e31','#865738','#845134']))
 wood(0,-22,w,22)
 for(let i=4;i<w-8;i+=9){
  if(silk){box(i,-47,8,42,pick(['#c6543d','#e5a953','#597d71','#6c4e82']));box(i,-15,8,2,G)}
  else if(type==='herb')continue
  else if(fish){
   disk(i,-23,4,11,D);disk(i,-24,3,9,'#809fa0');box(i-2,-28,2,12,'#ded1a4');dot(i,-31,D)
   line(i,-16,i+4,-12,'#bed6c8');line(i,-16,i-4,-12,'#bed6c8')
  }else for(let j=0;j<3;j++){
   disk(i,-16-6*j,5,5,D);disk(i,-17-6*j,4,4,['#b5452a','#e59b26','#769439'][Math.floor(i/29)%3]);dot(i-2,-19-6*j,P)
  }
 }
 for(let i=-4;i<w+3;i++){
  const k=Math.floor((i+4)/15),a=k%3===2?['#be8748','#e5bb73','#ffe2a3']:colors
  const y=-83+Math.round(7*Math.sin(Math.PI*i/w))
  box(i,y,1,32,a[1]);box(i,y+25,1,9+Math.round(2*Math.sin(i*.42)),a[0]);dot(i,y+23,a[2])
  if((i+4)%15===0)box(i,y,1,28,a[2])
 }
 stallProps(w,type)
 lamp(w-6,-51);bevel(2,-53,32,18,B,G,D);txt(18,-40,type==='herb'?'약초':fish?'어물':silk?'비단':'과실',P,12,true)
}
function mineral(w,h,ore){
 for(let j=0;j<Math.max(10,w/4);j++){
  const x=9+rand(w-16),y=-rand(h-7),r=7+rand(12)
  splinter(x,y,r,ore)
 }
}
function sitePaint(z,[a,b,d,e,type]){
 const x=a*28,y=e*27+26,w=(d-a+1)*28,h=(e-b+1)*27,u=x+w/2
 shade(u,y,w/2+9,10)
 scenery(z,x-28,y-180,w+56,194,y,()=>{
  c.translate(x,y)
  if(type==='bell')squareBell(0,0,w)
  else if(type==='pine')tree(w/2,0,z===27)
  else if(type==='house')inn(3,0,w-6,z===28?'별당':'민가',z===27)
  else if(type==='tea')inn(2,0,w-4,'찻집',true)
  else if(type==='wall')rampart(0,0,w,76)
  else if(type==='store'){
   for(let i=0;i<3;i++){wood(38*i,-55,6,54);for(let j=0;j<3;j++)crate(14+i*27,-7-j*15)}
   for(let i=-6;i<w+6;i+=6)wood(i,-68,6,16)
   sack(2,0);sack(44,-1);line(6,-29,76,-12,G)
  }else if(type==='tower'&&z===32){
   for(const i of [10,w-18])wood(i,-113,9,113)
   for(let i=0;i<4;i++){line(12+i,-5,w-17+i,-78,'#553023');line(12+i,-76,w-17+i,-6,'#97562c')}
   for(let i=-4;i<w;i+=8)wood(i,-88,8,16)
   for(let i=-4;i<w;i+=13)wood(i,-110,4,30)
   wood(-5,-110,w+8,5)
   for(let i=0;i<25;i++)box(w/2-2*i,-144+i,4*i+2,1,i%4?'#693728':'#bd7240')
   for(let i=0;i<9;i++)wood(30,-8-i*9,16,3)
   pennant(4,-72,'#982928')
  }else if(type==='tower'){watch(0,0,w,'망루');pennant(3,-52,'#8f3430')}
  else if(type==='dry'){
   for(let j of [5,w-11])wood(j,-56,6,57)
   wood(-1,-50,w+2,5)
   for(let i=14;i<w-9;i+=13){
    const col=pick(['#506338','#987234','#7a532d'])
    for(let j=0;j<15;j++)line(i,-46,i+rand(9)-5,-33+rand(9),j%2?col:'#ccab64')
    box(i-3,-42,6,2,B)
   }
   for(let j=0;j<4;j++)jar(20+17*j,-4,8)
  }else if(type==='notice'){
   for(const j of [10,w-15])wood(j,-64,7,66)
   wood(0,-66,w,49);roof(-5,-87,w+10,22,false)
   for(let i=10;i<w-15;i+=19){
    box(i,-56,15,19+rand(14),pick([G,'#f2d9a5','#c16a4d']))
    for(let r=1;r<=3;r++)box(i+r*3,-53,1,8+rand(7),B)
   }
  }else if(type==='well'){
   for(const j of [3,w-6])wood(j,-68,6,65)
   wood(-4,-69,w+9,7);box(27,-64,1,39,D)
   for(let i=0;i<17;i++)disk(28,-i,28,11,i%6?'#817260':'#51483b')
   disk(28,-18,28,11,'#c6b69b');disk(28,-18,21,8,'#264851');wood(21,-34,13,10)
  }else if(['fish','fruit','silk','herb'].includes(type))booth(w,type)
  else if(type==='ore'||type==='cliff')mineral(w,h,type==='ore')
  else if(type==='cart'){
   oreCart(w)
  }else if(type==='tent'){
   const chief=a>10
   disk(w/2,-5,w/2+16,18,'#38232288')
   for(const f of [-1,1]){
    const anchor=w/2+f*(w/2+12)
    line(w/2+f*29,-81,anchor,-5,'#e2c290');wood(anchor-2,-14,5,13)
   }
   for(let j=0;j<86;j++){
    const r=24+Math.floor(j*.55),l=w/2-r
    box(l,-87+j,2*r,1,chief?'#873d34':'#bd8458')
    for(let q=-3;q<=3;q++){
     const u=w/2+Math.floor(q*r/4)
     box(u,-87+j,3,1,chief?'#602835':'#976044');box(u+3,-87+j,1,1,'#daa772')
    }
    if(j>=32){
     const t=Math.round((j-32)*.48)
     box(w/2-t,-87+j,2*t+1,1,'#291e25')
     for(const f of [-1,1])box(w/2+t*f,-87+j,3,1,'#e6bc87')
    }
   }
   wood(w/2-31,-93,63,6)
   for(const d of [-1,1]){wood(w/2+d*32,-51,5,52);lamp(w/2+d*32,-43)}
   pennant(w/2,-91,chief?'#9e3129':'#566140')
   if(chief){pennant(9,-22,'#a02d27');pennant(w-12,-22,'#a02d27')}
  }else if(type==='palisade'){
   for(let j=0;j<w;j+=9){const k=rand(9);wood(j,-60+k,9,60-k);for(let i=0;i<6;i++)box(j+4-i,-66+i+k,i*2+1,1,'#9e6939')}
   wood(0,-22,w,6)
   if(z===32){
    box(9,-50,w-18,44,'#2d2024')
    for(const i of [30,67]){disk(i,-27,6,8,'#ca9166');box(i-6,-34,13,5,D);box(i-8,-21,17,14,'#81715e')}
    for(let i=9;i<w-6;i+=12)wood(i,-53,4,49)
    wood(0,-51,w,4)
   }
  }else if(type==='coal'||type==='garden'){
   for(let i=0;i<66;i++)disk(7+rand(w-15),-rand(h),7,5,type==='garden'?pick(['#667e37','#93b848']):pick(['#312932','#4c4046']))
   if(type==='coal')rack()
  }else{
   if(type!=='fire'){disk(w/2,-12,41,49,'#48343a');disk(w/2,-6,30,34,D);wood(16,-6,w-32,6)}
   for(let j=-20;j<20;j++){let k=rand(28)+5;box(w/2+j,-k,1,k,'#e66125');box(w/2+j,-k*.63,1,Math.ceil(k*.63),G)}
  }
 })
}
function castleGate(z){
 if(z===20)return easternPass()
 const horizontal=z===20||z===21,x=406
 if(horizontal){
  for(let y of [0,343])rampart(336,y+168,140,168)
  for(let i of [-1,1]){wood(x+i*63,227,8,6);lamp(x+i*62,233)}
  scenery(z,280,34,252,212,238,()=>{
   watch(315,229,182,zones[z]);roof(293,61,226,54,false)
   for(const i of [321,481])pennant(i,121,z===20?'#9d4025':'#2d7275')
  })
  for(let i of [286,515])pennant(i,320,'#ad3a28')
 }else{
  rampart(0,333,392,98);rampart(420,333,392,98)
  scenery(z,287,76,244,212,238,()=>{watch(317,248,179,zones[z]);roof(299,104,216,43,false)})
  for(let i of [364,442])lamp(i,260)
 }
}
function cityGround(z,W=z===32?1316:812){
 seed=799+z*17
 const rock=z===31,high=z>=30,stoneRoad=[6,9,28,29,20,21,22,23].includes(z)
 const grass=z===1?'#80994b':rock?'#463d52':z===33?'#475638':z===30?'#605c50':z===32?'#605936':z===7?'#894e37':z===26?'#be884c':'#637746'
 const soil=rock?'#675970':high?'#937352':z===7?'#b97546':'#d1a265'
 box(0,0,W,H,grass)
 for(let i=0;i<500;i++)disk(rand(W),rand(H),rand(28)+3,rand(13)+2,pick(['#1b14241f','#f4df9020']))
 for(let y=0;y<H;y+=4){
  const shift=Math.round(Math.sin(y*.03)*31)
  const x=406+shift
  if(z!==1)box(x-45-rand(8),y,97+rand(7),4,soil)
 }
 for(let x=0;x<W;x+=3){
  let v=z===1?212+Math.sin(x*.012)*15:290+Math.cos(x*.017)*15
  if(rock)v+=Math.sin(x*.03)*39
  box(x,v-38-rand(12),3,78+rand(13),soil)
 }
 speck(0,0,W,H,33500,['#e4d8ab33','#35202d2b','#130d1615'])
 if(stoneRoad){
  for(let j=0;j<48;j++)for(let i=0;i<36;i++){
   const x=i*24-(j%2)*12,y=j*11
   if(Math.abs(y-282)<46+rand(9)||Math.abs(x-400)<37+rand(10)||z===6&&((x-400)**2+2*(y-260)**2<43000)){
    bevel(x,y,24,11,pick(['#998b77','#a59884','#918876','#9b907f']),'#bcab91','#675951')
    speck(x,y,20,9,11,['#78604e45','#ebdabb4d'])
   }
  }
 }
 if(z===6)for(const [a,col] of [[79,'#324747'],[75,'#a8a486'],[70,'#446761'],[66,'#b4a487'],[54,'#918477'],[49,'#aba18c']])disk(406,299,a,Math.floor(a*.48),col)
 if(z===6)for(let i=0;i<8;i++)line(406,299,406+Math.round(Math.sin(i*.785)*67),299+Math.round(Math.cos(i*.785)*32),'#736653')
 if(z===32){
  for(const [u,v,r] of [[152,224,119],[370,318,127],[640,205,148],[203,435,85]]){
   for(let i=0;i<1500;i++){
    const a=rand(628)/100,l=rand(r)
    disk(u+Math.round(Math.sin(a)*l),v+Math.round(Math.cos(a)*l*.67),6,3,pick(['#946945','#956746','#916845']))
   }
  }
  for(let x=60;x<740;x+=4){
   const y=285+Math.round(Math.sin(x/53)*10)
   for(let d of [-1,1]){box(x,y+18*d,4,3,'#765032');box(x,y+18*d+3,4,1,'#d29d66')}
  }
  speck(0,0,W,H,32000,['#ffe29830','#2d1f261c'])
  for(let x=58;x<800;x+=11){
   if(x>362&&x<443)continue
   wood(x,53+rand(7),10,35)
  }
  for(const x of [51,112]){wood(x,245,12,67);pennant(x+5,243,'#913a27')}
  wood(44,238,86,12);txt(87,248,'산채 입구',P,11,true,true)
  for(const [x,y] of [[299,145],[349,120],[261,168],[312,175],[393,141]])prop(z,x,y,()=>{crate(0,0);sack(12,-6)})
  for(let i=0;i<1250;i++){
   const u=920+rand(385),v=95+rand(380)
   disk(u,v,7,4,pick(['#856147','#886046','#986b48']))
  }
  // Cut the stream and its banks as one winding channel under the crossing.
  for(let y=42;y<441;y++){
   const mid=840+Math.round(13*Math.sin(y/32)+4*Math.sin(y/7))
   const width=58-Math.max(0,y-410)+Math.round(8*Math.cos(y/18)+3*Math.cos(y/5))
   for(const [r,color] of [[width+16,'#755942'],[width+10,'#543933'],[width,'#302931'],[width-7,'#1c3841'],[width-19,'#29545a']])
    box(mid-r,y,2*r,1,color)
   if(rand(3)===0)box(mid-24+rand(48),y,1+rand(8),1,pick(['#62938a','#40746d','#163843']))
   if(y%11===0)for(const d of [-1,1]){
    const x=mid+d*(width+rand(17)),r=8+rand(10)
    disk(x,y+4,r+2,9,'#33272a');disk(x,y,r,9,'#675045')
    disk(x-2,y-4,r-2,6,pick(['#917254','#897256','#898146']))
    line(x-r+2,y-5,x,y-9,'#bf9d6b')
    if(rand(4)===0)reed(x,y-7)
   }
  }
  for(let i=0;i<19;i++){
   const x=745+i*10,y=235+Math.round(6*Math.sin(i*.18))+rand(3)
   const len=87+rand(8)
   box(x,y+6,10,len,'#302326');wood(x,y,9,len);box(x,y,1,len,'#c49357')
   if(i%4===1)line(x+7,y+len,x+4,y+len-10,'#47302a')
   for(const j of [1,87]){
    if(i%3===0)wood(x,y+j-15,5,21)
    for(let k=0;k<2;k++)line(x,y+j-11+(i%3?3:0)+k,x+10,y+j-11+((i+1)%3?3:0)+k,k?'#4b3326':'#deb075')
   }
  }
  for(const [x,y] of [[147,216],[1014,189]]){
   prop(z,x,y,()=>{
    disk(0,0,24,6,'#30232170');wood(-22,-29,4,29);wood(17,-30,4,30)
    line(-21,-26,19,-26,B)
    for(let a=-15;a<=12;a+=9){box(a,-25,6,12,'#743024');box(a+1,-25,3,9,'#d88346')}
    disk(0,-5,10,8,D);disk(0,-9,10,4,'#908376');disk(0,-9,8,3,'#673528')
   })
  }
  for(let x=934;x<1291;x+=11)wood(x,53+rand(7),10,35)
  for(const y of [210,355])prop(z,940,y,()=>pennant(0,0,'#b93323'))
  for(let i=0;i<30;i++)reed(750+rand(149),470+rand(13))
  prop(z,1246,130,()=>{wood(-21,-19,42,18);bevel(-21,-28,42,12,'#853834',G,B);box(-3,-18,7,8,G)})
 }else if(z===31){
  mine()
 }else if(z===1){
  for(let j=0;j<6;j++)for(let i=0;i<34;i++){
   let x=434+6*i,y=18+j*11
   box(x,y,6,7,'#9f7842');box(x,y-3,1,7,'#eee080');box(x-2,y-2,5,1,'#b2c44f')
  }
  for(let i=0;i<190;i++){
   let x=rand(W),y=rand(H)
   if(Math.abs(y-210)<40)continue
   for(let j=0;j<5;j++){x+=rand(8)-3;y+=rand(5)-2;box(x,y,1,4,'#3b612c');box(x-1,y-1,3,2,pick([P,G,'#f2a8a0','#e0e0bb']))}
  }
  meadowTrim()
  landmarks(fieldTerrain)
  for(const [x,y] of fieldGrove)streetTree(z,x*28+14,y*27+22,false)
 }else if(z>=20&&z<=23)castleGate(z)
 if(z===7||z===8){
  inn(307,170,188,z===7?'대장간':'향목 약방',z===7)
  if(z===8)for(let j=0;j<77;j++)reed(525+rand(175),130+rand(84))
 }
 if(z===28)for(let i of [359,454])pennant(i,250,'#813039')
 if([6,7,8,9,26,27,28,29,30,32,33].includes(z))for(let x=0;x<W;x+=57+rand(42)){
  if(x>300&&x<493)continue
  if(z===9||z===29)rampart(x,73,90,63)
  else tree(x,73,z===27)
 }
 if(z===26){
  for(let i=0;i<7;i++)prop(z,401+25*i,132,()=>i%2?sack(0,0):crate(0,0))
  prop(z,467,147,()=>{wood(-27,-9,53,10);disk(0,-18,17,12,D);disk(0,-24,16,5,'#aa572c');box(-12,-27,24,2,P)})
  for(let x of [78,248,519,672])prop(z,x,239,()=>{crate(0,0);sack(17,-2)})
 }
 for(const site of city.sites[z]||[])sitePaint(z,site)
}
let fieldGrove,fieldTerrain
