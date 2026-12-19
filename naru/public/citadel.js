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
 lamp(w-6,-51);bevel(2,-53,32,18,B,G,D);txt(18,-40,fish?'어물':silk?'비단':'과실',P,12,true)
}
function mineral(w,h,ore){
 for(let j=0;j<Math.max(10,w/4);j++){
  const x=9+rand(w-16),y=-rand(h-7),r=7+rand(12)
  disk(x,y,r,r-2,'#241f31');disk(x,y-3,r-2,r-3,ore?'#595066':'#61584f')
  disk(x-3,y-r+3,r-5,3,ore?'#897e91':'#928269')
  if(ore&&j%3===0)for(let a=-5;a<6;a+=4){
   line(x,y,x+a,y-13,'#58a4b0');line(x+1,y,x+a+1,y-13,'#b2e3cf')
  }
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
  else if(type==='tower'){watch(0,0,w,'망루');pennant(3,-52,'#8f3430')}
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
  }else if(['fish','fruit','silk'].includes(type))booth(w,type)
  else if(type==='ore'||type==='cliff')mineral(w,h,type==='ore')
  else if(type==='cart'){
   wood(8,-39,w-16,32);for(let i of [21,w-24]){disk(i,-9,13,12,D);disk(i,-9,9,8,'#927565');disk(i,-9,4,4,B)}
   for(let j=0;j<24;j++)disk(rand(w-30)+15,-40-rand(11),6,4,pick(['#625c6f','#847691','#4a484e']))
  }else if(type==='tent'){
   for(let j=0;j<79;j++){
    const r=19+Math.floor(j*.62)
    box(w/2-r,-80+j,2*r,1,j%14<2?'#7e3a28':'#b06138')
    if(j>37)box(w/2-(j-37)*.43,-80+j,j-37,1,D)
   }
   pennant(3,-18,'#9e3129')
  }else if(type==='palisade'){
   for(let j=0;j<w;j+=9){const k=rand(9);wood(j,-60+k,9,60-k);for(let i=0;i<6;i++)box(j+4-i,-66+i+k,i*2+1,1,'#9e6939')}
   wood(0,-22,w,6)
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
function cityGround(z){
 seed=799+z*17
 const rock=z===31,high=z>=30,stoneRoad=[6,9,28,29,20,21,22,23].includes(z)
 const grass=z===1?'#80994b':rock?'#463d52':z===33?'#475638':z===30?'#605c50':z===32?'#774934':z===7?'#894e37':z===26?'#be884c':'#637746'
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
 if(z===31){
  for(let x=0;x<W;x+=6){
   const y=289+Math.round(20*Math.sin(x*.015))
   wood(x,y-19,5,38)
   for(let n of [-12,12]){box(x,y+n,7,3,D);box(x,y+n,7,1,'#bca88f')}
  }
  for(let i of [87,371,644]){wood(i,5,11,80);wood(i+85,5,11,80);wood(i-4,25,104,10);lamp(i+39,35)}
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
 for(const site of city.sites[z]||[])sitePaint(z,site)
}
let fieldGrove,fieldTerrain
function frontierBeast(m,x,y,t,ms){
 const face=m.face,dir=face===1?-1:1,age=s.now-m.attack
 if(m.shot&&age<.36){
  const [u,v]=pos({x:m.shot[0],y:m.shot[1]}),k=age/.36
  const sx=x+(u-x)*k,sy=y-17+(v-y)*k
  line(sx,sy,sx-(u-x)*.13,sy-(v-y)*.13,G);disk(sx,sy,2,1,P)
 }
 c.save()
 const f=t<1?Math.round(Math.sin(t*Math.PI*2)*3):0
 const hurt=ms-(moving.get(m.id)?.hurt??-900)
 c.translate(x,y)
 shade(0,0,14,4)
 c.scale(dir,1)
 if(hurt>=160&&hurt<280){c.translate(-3,-2);c.filter='brightness(1.38)'}
 if(age<.25)c.translate(3,0)
 if(m.k===13||m.k===14){
  const deer=m.k===13
  for(const j of [-9,-6,6,9]){const X=j+(j%2?f:-f);line(j,-14,X,-2,D);line(j+1,-14,X+1,-2,'#ac875d');box(X-1,-2,4,2,D)}
  disk(0,-14,14,8,D);disk(-1,-15,12,6,deer?'#b6763a':'#564859')
  disk(-1,-13,8,3,deer?'#d69454':'#897871')
  for(let j=-8;j<6;j+=4)box(j,-18,2,2,deer?P:'#3d3840')
  const Y=deer?-29:-18
  box(7,Y,6,-Y-12,deer?'#b77b41':'#504650')
  disk(12,Y,7,6,D);disk(12,Y,6,5,deer?'#cf9251':'#6f6267')
  box(15,Y,7,4,'#d5b37c');box(20,Y,3,2,D);box(13,Y-2,2,2,D)
  box(8,Y-8,3,5,B)
  if(deer)for(const j of [9,14]){line(j,Y-4,j-3,Y-14,G);line(j-2,Y-9,j+2,Y-12,G)}
  else {line(-11,-14,-20,-21,D);line(-11,-13,-20,-20,'#b5a38f')}
 }else if(m.k===15){
  for(const j of [-1,1]){disk(j*10,-4+j*f,6,4,D);disk(j*13,-16,6,9,'#3a303e');box(j*13-3,-20,7,4,'#877996')}
  disk(0,-16,12,13,D);disk(0,-17,10,11,'#766485');disk(0,-28,8,7,'#393348')
  for(let j=-6;j<=6;j+=4){box(j,-29,3,2,'#a5f6dc');line(j,-12,j-2,-21,'#b7cfdd')}
 }else if(m.k===16){
  for(const j of [-1,1])for(let k=0;k<13;k++){
   const a=Math.round(Math.sin(ms/100)*k*.48)
   box(j*(6+k),-24+a,2,14-k,'#34243b');box(j*(6+k),-23+a,1,10-k*.7,'#a95c88')
  }
  disk(0,-18,7,10,D);disk(0,-20,6,7,'#77618a')
  box(-4,-22,3,2,G);box(2,-22,3,2,G)
 }else{
  const bow=m.k===18
  for(let j of [-1,1]){
   box(j*4-3,-12,6,11,'#372c32');box(j*4-3,-4+j*f,7,4,D)
   box(j*9-3,-24,6,12,'#503434');box(j*9-2,-16,4,4,'#cc9465')
  }
  bevel(-8,-28,17,19,bow?'#425444':'#783936','#a66142',D)
  box(-9,-15,19,3,'#322126');box(-1,-15,3,3,G)
  disk(0,-33,9,8,D);box(-6,-35,13,7,'#bd865e')
  box(-9,-39,18,4,'#9c3826');box(-7,-30,15,5,'#3c2626')
  for(let a of [-3,3])box(a,-34,2,2,D)
  if(bow){line(10,-31,16,-17,G);line(16,-17,10,-3,G);line(10,-31,10,-3,P)}
  else{box(11,-29,3,15,'#b3bab8');box(9,-17,7,2,G)}
 }
 c.restore()
}
