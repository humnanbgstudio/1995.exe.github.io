// All frames share the same foot anchor. Back views keep the working gear visible.
const CaptainArt=(()=>{
 const choices={merchant:'남자 상인',trader:'여자 상인',officer:'남자 선장',skipper:'여자 선장'}
 const look=s=>s?.story?(s.story.jinok?'jinok':'yeonhwa'):Object.hasOwn(choices,s?.appearance)?s.appearance:'merchant'
 // Jacket shadow, cloth, highlight, lower robe and folds.
 const dye={
  yeonhwa:['#607b63','#c1d59a','#fff4be','#233667','#46659e'],
  jinok:['#632039','#a73730','#ed7040','#30223f','#654055'],
  merchant:['#13415a','#218289','#87d6bc','#213650','#37657a'],
  trader:['#924050','#e68568','#ffd599','#483159','#88527c'],
  officer:['#263354','#456590','#80b8c4','#252845','#454781'],
  skipper:['#204349','#2e8281','#6bc3aa','#5a2535','#a54b42']
 }
 const ink='#171529',hair='#302940',shine='#595372',skin='#ffce91',tan='#cb704b',gold='#ffd267',ivory='#fff2c4',red='#ce352c'
 function draw(g,x,y,id,t,walk=false,dir=1,facing=0,season=0,pose='',scale=1,marker=true){
  const young=id==='yeonhwa',skirt=young||id==='trader',man=id==='officer'||id==='merchant',armed=!skirt&&id!=='merchant'
  const back=facing<0,side=!facing,frame=Math.floor(t/(armed?140:110))%4
  const step=walk?[0,1,0,-1][frame]:0,swing=walk?step:Math.round(Math.sin(t/420))
  const bow=pose==='greet'||pose==='inspect',lift=pose==='found'
  const [shade,cloth,light,deep,fold]=dye[id]
  const r=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(a,b,w,h)}
  g.save();g.translate(Math.floor(x),Math.floor(y));g.scale(side&&dir<0?-scale:scale,scale)
  r(-7,-1,15,2,'#20132d66')
  for(const d of [-1,1]){
   const u=d*(2+step*(armed?2:1)),v=d*step>0?-1:0
   r(u-1,-5,3,5+v,ink);r(u,-4,2,3+v,ivory);r(u-1,-1+v,side?5:3,2,ink)
  }
  g.translate(0,step?-1:0)
  for(let j=0;j<7;j++){
   const w=3+Math.floor(j/(skirt?1.5:3)),u=skirt&&j>3?-step:0
   r(u-w,-9+j,2*w+1,2,ink);r(u-w+1,-9+j,2*w-1,1,deep)
   r(u+1,-9+j,2,1,fold);r(u-w+2,-9+j,1,1,fold)
   if(j===6&&season===3)r(u-w+1,-3,2*w-1,1,'#dcc7ac')
  }
  r(-4,-13,9,6,ink);r(-3,-13,7,5,shade);r(-1,-12,5,4,season===1?light:cloth)
  if(!back)for(let j=0;j<4;j++)r(3-j,-13+j,1,1,ivory)
  r(-4,-9,9,2,armed?ink:shade);r(side?2:-1,-9,2,1,gold)
  if(armed){
   for(let j=0;j<10;j++)r(-8+j,-4-Math.floor(j/2),2,2,ink)
   for(let j=0;j<8;j++)r(-8+j,-4-Math.floor(j/2),1,1,'#9c5d37')
   r(-8,-4,2,1,gold);r(1,-9,1,3,gold)
  }
  for(const d of [-1,1]){
   const u=d*4+(side?step:0)+(bow&&d===1?1:0),v=(lift&&d===1?-5:bow?-2:0)+(side?0:step*d)
   r(u-2,-12+v,5,6,ink);r(u-1,-12+v,3,4,cloth);r(u,-12+v,2,3,light)
   r(u-1,-8+v,3,1,ivory);r(u,-7+v,2,1,skin)
  }
  if(skirt||!armed){
   const u=back?-5:side?-6:2
   r(u,-10,5,6,ink);r(u+1,-9,3,4,'#ae5334');r(u+2,-9,1,3,ivory)
   if(side||back){
    r(-7,-13,6,5,ink);r(-6,-13,4,4,'#b9523b');r(-5,-14,2,2,gold);r(-6,-12,2,1,'#f8995c')
   }
  }
  if(season===3){r(-5,-13,11,2,ivory);r(-4,-11,3,3,'#dcc7ac')}
  g.save();g.translate(bow&&side?2:0,bow?2:!walk&&t%2500<900?1:0)
  r(-3,-24,7,12,ink);r(-5,-22,11,9,ink);r(-6,-20,13,5,ink)
  r(-4,-22,9,5,hair);r(-3,-23,6,1,hair);r(-4,-21,3,1,shine);r(2,-22,2,1,shine)
  if(!back){
   const l=side?0:-4
   r(l,-19,5-l,6,tan);r(l+1,-19,4-l,5,skin);r(l+2,-14,2-l,2,skin)
   r(l,-20,5-l,1,hair);r(l,-19,2,1,hair);r(l-1,-17,2,2,tan)
   if(side)r(5,-16,1,2,skin)
   for(const a of side?[3]:[-2,2]){
    r(a-1,-18,2,1,hair);r(a,-16,1,bow||t%3900<130?1:2,ink)
    r(a-1,-14,1,1,'#ec8961')
   }
   r(side?3:0,-13,1,1,'#ab4736')
  }
  if(man){
   r(-3,-25,7,6,ink);r(-2,-24,4,1,shine);r(-8,-20,17,2,ink);r(-7,-20,7,1,shine)
   if(armed)r(-5,-19,11,1,red)
  }else if(young){
   const u=back?0:side?-5:-6
   for(let j=0;j<5;j++){
    const a=u+(j%2)+(j>2?swing:0)
    r(a-2,-16+j*2,4,3,ink);r(a-1,-16+j*2,2,1,shine)
   }
   r(u-2+swing,-7,4,2,red);r(u+swing,-7,1,1,gold);r(u-1+swing,-5,2,2,red)
  }else{
   const u=back?0:side?-5:-3,v=armed?-23:-17
   r(u-3,v,7,4,ink);r(u-2,v-1,5,6,ink);r(u-1,v,3,1,shine)
   r(u-4,v+2,7,1,gold);r(u-4,v+1,2,2,red)
   if(armed){r(-5,-20,11,1,id==='jinok'?red:gold);r(-6,-19,2,4,red)}
  }
  g.restore()
  if(pose==='inspect'){
   r(3,-10,6,5,ink);r(4,-9,4,3,ivory);r(6,-9,1,3,tan)
  }
  if(lift){r(5,-14,3,2,skin);r(6,-20,6,8,ink);r(7,-19,4,6,ivory);r(8,-18,2,3,red);r(9,-23,1,2,gold)}
  if(marker){
   for(let j=0;j<5;j++)r(-4+j,-31+j,9-j*2,1,ink)
   for(let j=0;j<3;j++)r(-2+j,-30+j,5-j*2,1,j?gold:ivory)
  }
  g.restore()
 }
 return {choices,look,dye,draw}
})()
// Original 320 × 240 sprites and scenery. Coordinates are in low-resolution pixels.
const PortArt=(()=>{
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=320;c.height=240
 const ink='#231c2b',wood='#793d31',gold='#efa348',cream='#ffdf99',red='#c23e32'
 const dye=['#287782','#ad3936','#48548d','#bf6233','#49734d','#85416a']
 const r=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(Math.floor(x),Math.floor(y),w,h)}
 const noise=i=>Math.abs(Math.sin(i*38.71)*4271)%1
 function line(x,y,u,v,k){
  let n=Math.max(Math.abs(u-x),Math.abs(v-y),1)
  for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,1,1,k)
 }
 function sky(t,p,h){
  for(let y=0;y<h;y++)r(0,y,320,1,['#508aaa','#73b5c8','#95cfcf','#ffd595','#ffa06a'][Math.floor(y*5/h)])
  for(let j=-12;j<=12;j++){let w=Math.round(Math.sqrt(144-j*j));r(245-w,h-18+j,w*2,1,'#fff0ad')}
  for(let i=0;i<24;i++)r((noise(i)*340+t/700)%350-30,h*.45+noise(i+2)*h*.36,8+i,1,'#ffefd2')
  for(let j=0;j<3;j++)for(let x=0;x<320;x++){
   let y=h-8+j*5-(7+3*Math.sin(p))*Math.sin(x/23+p+j*2)-4*Math.cos(x/7+j)-noise(x)*3
   r(x,y,1,h-Math.floor(y),['#7296a1','#457881','#264957'][j])
  }
  for(let i=0;i<5;i++){
   let x=(t/45+i*15)%360-10,y=h-28+Math.sin(i*3+t/900)*6,f=Math.round(Math.sin(t/130+i)*2)
   line(x-3,y+f,x,y,ink);line(x,y,x+3,y+f,ink)
  }
 }
 function sea(t,y,h,sunset=false){
  r(0,y,320,h,sunset?'#97505b':'#185478')
  for(let i=0;i<h*6;i++){
   let x=(noise(i)*340+t/(40+i%30))%340-12,v=noise(i+207)*h
   r(x,y+v,2+i%10,1,sunset&&Math.abs(x-240)<noise(i)*45?cream:['#358794','#4cabb1','#246a89','#93c9bb'][i%4])
  }
 }
 function ship(x,y,t,s=1,color=0,flip=false){
  g.save();g.translate(Math.floor(x),Math.floor(y+Math.sin(t/350+x)*1.2));g.scale(flip?-s:s,s)
  r(-21,1,45,2,'#183950');r(-15,4,29,1,'#78aea8')
  for(let i=0;i<7;i++){r(-22+i,-7+i,45-2*i,1,[ink,gold,wood,'#ac5930',wood,ink,ink][i])}
  r(-22,-13,13,6,wood);r(-24,-14,16,2,ink)
  for(let i=-20;i<21;i+=5){r(i,-5,2,2,ink);r(i,-9,1,3,ink)}
  line(-21,-8,-6,-40,ink);line(21,-8,10,-30,ink)
  for(let j=0;j<2;j++){
   let a=j?10:-6,b=j?-31:-42
   r(a,b,1,-7-b,wood)
   for(let i=0;i<5;i++)r(a+1,b+i+Math.sin(t/130)*i/3,10-i,1,i===4?ink:dye[color%6])
   for(let i=b+6;i<-10;i++){
    let w=Math.floor(Math.sin((i-b-6)/(-10-b-6)*3)*3)
    r(a-5+w,i,13,1,i%4===0?'#965631':'#e5a353')
    if(i%4)r(a-4+w,i,9,1,'#ffe59c')
   }
  }
  g.restore()
 }
 function tree(x,y,p,season){
  for(let j=0;j<6;j++)r(x-8+j,y-j,20,1,'#8e7046')
  r(x-3,y-26,6,27,'#593526');r(x-2,y-24,2,23,'#a66334')
  for(let j=0;j<8;j++)line(x,y-10,x+noise(j+x)*24-12,y-20-j,wood)
  const colors=season===3?['#263950','#45617a','#8399a9','#c5d8db','#fffaf0']:season===2||p%5===1?['#833529','#b34323','#d86328','#ffab43','#ffe084']:['#183a39','#235840','#38804a','#76a445','#b7cf54']
  for(let j=0;j<28;j++){
   const a=x-12+noise(j+x)*24,b=y-15-noise(j+x+23)*17-Math.max(0,6-Math.abs(x-a))
   for(let h=0;h<7;h++)r(a-5+Math.abs(h-3),b-h,11-2*Math.abs(h-3),1,colors[Math.floor(h/2)])
   r(a-2,b-7,3,1,colors[4]);r(a-4,b-6,2,1,colors[4])
  }
 }
 function roof(x,y,w,straw){
  const colors=straw?['#693a21','#9a5122','#c77832','#e8a443','#ffd573']:['#152337','#263553','#425979','#657f98','#a5b9bf']
  for(let i=-w;i<w;i++){
   const a=Math.abs(i)/w,base=y-Math.round(7*a**5),top=y-16+Math.round(10*a**7)
   r(x+i,top,1,base-top+4,ink)
   for(let j=top+1;j<base;j++){
    const row=Math.floor((j-top)/4),q=(900+i-Math.sign(i)*row)%4
    r(x+i,j,1,1,colors[straw?1+Math.floor(noise(i*11+row)*3):q===0?0:q===1?3:q===2?2:1])
   }
   r(x+i,base,1,1,colors[4]);r(x+i,base+2,1,1,i%3?colors[1]:colors[3])
  }
  for(let i=0;i<3;i++)r(x-w*.71-i,y-18+i,Math.floor(w*1.42+2*i),1,[ink,colors[4],colors[1]][i])
  for(const d of [-1,1]){
   r(x+d*w*.7-1,y-20,3,5,colors[1]);r(x+d*w*.7-1,y-20,2,2,colors[4])
   r(x+d*w-1,y-9,3,4,ink);r(x+d*w-1,y-9,2,1,colors[3])
  }
 }
 function crate(x,y){
  r(x,y,10,9,ink);r(x+1,y+1,8,7,'#9d4c27');r(x+1,y+1,8,1,'#ffce78')
  for(let i=2;i<=8;i+=3)r(x+i,y+2,1,6,'#633822')
  line(x+1,y+7,x+8,y+1,gold)
 }
 const inland=new Set([3,4,7,16,17,18,19,63,64,65])
 const ruralPorts=new Set([2,5,7,9,11,15,38,40,43,45])
 // Commodity stalls, account offices, stores and workshops have distinct interiors.
 const specialties=[
  1,3,0,1,1,4,1,0,3,3,3,0,3,1,1,3,
  1,4,3,2,3,1,0,4,0,4,1,4,4,
  4,1,1,3,4,0,4,
  1,4,3,0,0,3,4,0,3,0,0,0,0,1,4,4,
  3,3,3,1,3,3,1,3,3,3,3,4
 ]
 function exterior(x,y,i,p,t){
  if(i===4)i=(specialties[p]??3)
  if(i===5&&inland.has(p))i=3
  const row=p>=47&&p<=51||p>=29&&p<36?3:p>=16&&p<29?2:ruralPorts.has(p)?1:0
  for(let a=0;a<8;a++)r(x-31+a,y-5+a,59,1,'#48252d75')
  if(!Sprites95.draw(g,'shop'+(row*6+i),x-39,y-59))return false
  if(i===4){
   const u=x+20
   for(let j=0;j<4;j++)r(u+j*2,y-7,2,1+Math.sin(t/94+j)*1.4+2,'#ffd478')
  }
  if(i===2)for(let j=0;j<7;j++){
   const age=(j*3+t/150)%21
   r(x+19+Math.sin(age/6+t/600)*3,y-43-age,2+age/6,2,'#ffefd579')
  }
  return true
 }
 function backdrop(i,p){
  if(i===5&&inland.has(p))return false
  if(i===4)i=(specialties[p]??3)
  return Sprites95.draw(g,'hall'+i,0,19)
 }
 // Work surfaces are drawn at the same resolution as the 320-pixel hall tiles.
 function ledger(x,y,t){
  r(x-15,y-5,31,13,ink)
  for(const d of [-1,1]){
   const u=x+(d<0?-14:1)
   r(u,y-6,13,12,'#ac652d');r(u,y-6,13,10,'#ffdf9a')
   for(let j=0;j<4;j++)r(u+2+j*3,y-5,1,4+j%3,wood)
  }
  const a=x+3+Math.floor(t/520)%3*3
  line(a,y,a+6,y-11,ink);line(a+2,y-4,a+6,y-10,red)
  r(x+17,y-1,6,6,ink);r(x+18,y,4,3,red)
 }
 function trestle(x,y){
  r(x-17,y+1,4,7,ink);r(x+13,y+1,4,7,ink)
  for(const a of [x-16,x+14])r(a,y,2,6,wood)
  r(x-18,y,40,3,'#40202b75')
  for(const a of [x-17,x+13]){r(a,y-10,4,11,ink);r(a+1,y-10,2,9,'#a25530')}
  r(x-20,y-14,41,10,ink);r(x-19,y-13,39,7,wood)
  r(x-19,y-13,39,3,'#d78542');r(x-18,y-13,36,1,cream)
  for(let a=-17;a<19;a+=5)r(x+a,y-8,3,1,gold)
 }
 function horse(x,y,t,k){
  g.save();g.translate(x,y)
  const color=k?'#a75a33':'#622f28',light=k?'#e59754':'#a7593a'
  for(const a of [-14,-10,8,12]){
   line(a,-12,a-1,0,ink);r(a,-13,2,12,color);r(a-1,-2,4,2,ink)
  }
  for(let j=0;j<15;j++){
   const h=Math.abs(j-7)>>1
   r(-17+h,-25+j,33-h*2,1,ink)
   if(j&&j<14)r(-16+h,-25+j,31-h*2,1,j<4?light:color)
  }
  line(-15,-22,-21,-11,ink);line(-17,-21,-22,-8,ink);r(-21,-13,3,7,ink)
  r(-9,-26,16,12,ink);r(-8,-25,14,9,k?red:'#214a72');r(-8,-17,14,1,cream);r(-3,-25,2,16,wood)
  g.translate(0,Math.round(Math.sin(t/600+k)*1.5))
  for(let j=0;j<17;j++){const u=13-Math.floor(j/3);r(u-3,j-34,11,1,ink);r(u,j-34,7,1,color);r(u+5,j-34,2,1,light)}
  r(13,-38,2,6,ink);r(17,-39,2,6,ink)
  for(let j=0;j<10;j++){r(13+j,-35+j,8,6,ink);r(14+j,-34+j,6,4,color)}
  r(20,-31,1,1,cream);r(25,-25,5,4,ink);line(19,-25,24,-29,gold);line(21,-25,11,-16,wood)
  g.restore()
 }
 function stable(t,p){
  for(const x of [19,222]){
   r(x,22,79,78,ink);r(x+2,24,75,73,'#3d2626')
   for(let j=0;j<10;j++){r(x+3+j*7,27,5,60,'#693625');r(x+4+j*7,29,1,54,'#88432c')}
   for(let j=0;j<6;j++)bale(x+2+12*j,88)
   g.save()
   if(x===222){g.translate(x*2+79,0);g.scale(-1,1)}
   g.translate(x+33,94);g.scale(1.45,1.55)
   horse(0,0,t,x===19)
   g.restore()
   for(const y of [77,88]){r(x-2,y,83,6,ink);r(x-1,y+1,81,4,wood);r(x-1,y+1,81,1,gold)}
   for(const u of [x,x+73]){r(u,67,6,35,ink);r(u+1,68,3,32,'#ab5d32');r(u+1,69,4,2,gold)}
  }
 }
 // Interior figures use two canvas pixels per sprite pixel. Feet stay on the walk grid.
 function indoor(x,y,...args){
  g.save();g.translate(Math.floor(x),Math.floor(y));g.scale(2,2)
  person(0,0,...args)
  g.restore()
 }
 function localBench(p,t){
  const motion=Math.round(Math.sin(t/175)*6)
  if([1,41,44,52].includes(p)){
   for(let i=0;i<6;i++){
    const x=32+i%3*14+Math.floor(i/3)*5,y=127-Math.floor(i/3)*11
    for(let j=-6;j<=6;j++){
     const w=Math.round(Math.sqrt(36-j*j))
     line(x-w,y+j,x+25-w,y-13+j,j%3?wood:'#ca803b')
     r(x-w,y+j,2*w+1,1,ink);if(w>0)r(x-w+1,y+j,2*w-1,1,'#ecb668')
     if(w>4)r(x-2,y+j,4,1,'#b67338')
    }
   }
   r(229,114,36,8,ink);r(230,115,34,5,'#bb733b');r(230,116,33,1,cream)
   for(let j=0;j<29;j++){
    const y=106+Math.floor(j/4)
    r(226+motion+j,y,1,4+j%2,ink);r(226+motion+j,y+1,1,2,'#a2b4bc')
   }
   r(222+motion,104,6,7,wood);r(223+motion,105,4,3,gold)
   indoor(216,123,4,t,false,1,0,true,3)
   line(219,113,225+motion,107,cream)
   for(let j=0;j<9;j++)r(248+noise(j)*8,119+(t/72+j*2)%17,1,1,cream)
  }else if([2,7,22,40,48].includes(p)){
   for(const x of [231,258]){r(x,85,4,38,ink);r(x+1,85,2,36,'#c47845')}
   for(const y of [87,114]){r(229,y,35,5,ink);r(230,y+1,33,2,gold)}
   for(let j=0;j<11;j++)r(235+j*2,91,1,23,p===2?cream:'#93bdd0')
   r(234,101,23,2,wood);r(241+motion,100,8,2,red)
   for(let j=0;j<5;j++)r(236,108+j,20,1,j%2?'#bd7732':cream)
   indoor(213,125,3,t,false,1,0,true,5)
  }else if([8,9,15,34,43].includes(p)){
   for(const x of [228,260])r(x,89,3,34,wood)
   r(226,90,39,2,gold)
   for(let j=0;j<4;j++){
    const x=232+j*8+Math.round(Math.sin(t/520+j))
    line(x,92,x+1,99,cream);r(x,99,5,15,ink);r(x+1,99,3,13,'#749798')
    r(x+2,100,2,11,'#d8d7b4');r(x-1,112,7,2,'#92999a');r(x+1,101,1,1,ink)
   }
  }else if(p===12){
   r(228,109,33,13,ink);r(229,110,31,8,'#812834');r(229,119,31,1,gold)
   for(let j=0;j<5;j++){
    const x=232+j*6
    for(let k=-2;k<=2;k++)r(x+Math.abs(k),114+k,5-2*Math.abs(k),1,(j+Math.floor(t/200))%5?'#96cfc0':'#fffbd0')
   }
  }else if(p===5){
   for(let j=-4;j<5;j++)r(233+Math.abs(j)*2,116+j,25-Math.abs(j)*4,1,j<1?'#fff8db':'#91b1ba')
   r(230,120,32,3,wood)
  }else return false
  return true
 }
 function station(t,p,i,s){
  const cycle=Math.floor(t/240)%4,local=s.local[p],art=i===4?(specialties[p]??3):i
  if(i===5&&!inland.has(p)){
   g.save();g.beginPath();g.rect(162,40,37,30);g.clip()
   ship(143+(t/120)%87,68,t,.45,p);g.restore()
  }
  g.save();g.beginPath();g.rect(0,19,320,57);g.clip()
  indoor(160,90,1+p%5,t,false,cycle<2?1:-1,cycle===3?0:1,true,[2,1,5,6,3,1][i])
  g.restore()
  if(i===1||i===4)ledger(160,78,t)
  if(i===0){
   // Beam balance, with two suspended brass pans.
   const x=251,y=128,tilt=Math.round(Math.sin(t/530)*2)
   trestle(x,y);r(x-1,y-40,3,28,ink);r(x,y-40,1,27,gold)
   line(x-16,y-35-tilt,x+16,y-35+tilt,ink)
   for(const d of [-1,1]){
    const u=x+d*14,v=y-35+d*tilt
    for(const k of [-5,5])line(u,v,u+k,v+13,wood)
    r(u-6,v+13,13,2,ink);r(u-5,v+13,11,1,cream);r(u-4,v+15,9,1,wood)
    r(u-3,v+11,7,2,gold)
   }
   indoor(216,126,4,t,false,1,0,true,2)
  }else if(i===1){
   indoor(214,124,2,t,false,1,0,true,1)
   trestle(248,134);ledger(245,118,t)
   for(let j=0;j<3;j++){r(263,121-j*3,8,3,wood);r(263,121-j*3,7,1,gold)}
  }else if(i===2){
   indoor(212,126,3,t,false,1,0,true,5)
   trestle(248,138)
   if(local.meal!==s.day){
    for(const u of [238,252]){
     for(let j=0;j<6;j++)r(u-6+(j>>1),118+j,13-2*(j>>1),1,j===1?'#58778a':'#ffecc2')
     r(u-5,117,11,2,u===238?'#fffbe9':red)
     for(let j=0;j<7;j++){const a=(j*4+t/80)%25;r(u+Math.sin(j+a/5)*3,114-a,2,2,'#ffffde9a')}
    }
   }
  }else if(i===3){
   const step=Math.floor(t/75)%70,dx=Math.min(step,70-step)
   indoor(104-Math.floor(dx/2),136,4,t,true,step<35?-1:1,0,true,step<35?0:3)
   for(let j=0;j<Math.min(12,local.store.length);j++)crate(228+j%4*11,129-Math.floor(j/4)*9)
  }else if(i===4){
   trestle(245,136)
   if(localBench(p,t)){
    if(local.work)crate(264,125)
   }else if(art===4){
    indoor(220,124,1,t,false,1,0,true,3)
    const u=cycle===0?228:237,v=cycle===0?94:cycle===1?103:116
    line(224,114,u,v,gold);r(u-4,v-3,9,5,ink);r(u-3,v-3,7,2,'#a1becc')
    r(232,120,23,2,cycle===2?'#ffef79':red)
    if(cycle===2)for(let j=0;j<8;j++)r(238+noise(j)*14,116-noise(j+t/30)*10,1,1,gold)
   }else if(art===1)ledger(243,120,t)
   else {bale(230,113);bale(245,113);if(local.work)crate(240,105)}
  }else{
   const x=211+Math.floor((Math.sin(t/1050)+1)*10)
   indoor(x,127,2,t,true,Math.cos(t/1050)>0?1:-1,0,true,0)
   for(let j=0;j<Math.min(4,Math.ceil(s.food/10));j++)bale(254+15*(j%2),128-9*(j>>1))
  }
  if(art===2||art===4){
   for(let j=0;j<9;j++){
    const a=(t/68+j*4)%26
    r(62+Math.sin(j*7+a/4)*8,(art===2?99:84)-a,1,2,a<10?'#ffef91':'#ff9a4777')
   }
  }
  if(Lanes.phase(s)==='밤'){
   r(0,19,320,171,'#131d4a55')
   for(const u of [101,215]){
    r(u,20,1,20,ink);r(u-6,38,13,17,ink);r(u-5,39,11,15,red);r(u-3,40,7,12,gold)
    r(u-1,42,3,8+cycle%2,cream);r(u-6,45,13,1,wood);r(u,55,1,5,red)
   }
  }
 }
 function furnished(t,p,i,hero,s){
  if(i===5&&inland.has(p)){
   if(!Sprites95.draw(g,'hall3',0,19))return false
   stable(t,p)
  }else if(!backdrop(i,p))return false
  station(t,p,i,s)
  indoor(hero.x,hero.y,0,t,hero.walk,hero.dir,hero.facing,false,null,Voyage.season(s),s,hero.pose)
  return true
 }
 function house(x,y,i,p,t){
  if(exterior(x,y,i,p,t))return
  const w=26+(i+p)%3*2,east=p>=47&&p<=51||p>=30&&p<36
  for(let j=0;j<9;j++)r(x-w-3+j,y-3+j,2*w+5,1,'#48252d60')
  r(x-w,y-30,w*2,31,ink);r(x-w+1,y-28,w*2-2,26,facades[p])
  for(let j=0;j<2;j++)for(let k=-w;k<w-4;k+=6)r(x+k+j*2,y-5+j*3,5,2,j?'#887065':'#b6a17a')
  for(let d of [-1,1]){
   let a=x+d*17-6
   r(a-1,y-23,15,16,wood);r(a,y-21,13,12,'#fec578')
   for(let b=1;b<13;b+=3)r(a+b,y-22,1,14,'#693223')
   for(let b=0;b<4;b++)r(a,y-21+b*4,13,1,'#8d462e')
   for(let z of [8,w-2]){
    r(x+d*z-2,y-28,4,25,'#4a2726');r(x+d*z-1,y-27,2,23,'#b25a32');r(x+d*z-1,y-27,1,23,'#ee9852')
   }
  }
  r(x-7,y-24,14,24,'#201927');r(x-6,y-17,3,15,'#773826')
  for(let j=0;j<3;j++)r(x-8-j,y-3+j*2,16+2*j,2,j===1?'#a88566':'#e8c392')
  r(x-w-1,y-28,w*2+2,5,'#461f1f')
  for(let j=-w;j<w;j+=3)r(x+j,y-27,2,3,j%2?'#d8823d':'#487060')
  if((i===1||i===5)&&p!==18&&p!==19){
   r(x-18,y-49,36,12,red)
   for(let a=-15;a<16;a+=5)r(x+a,y-48,4,8,'#305554')
   roof(x,y-48,23,false)
  }
  roof(x,y-29,w+6,i===3||i===2&&p%3!==0||p===7)
  if(p===15||p===34)r(x-w*.68,y-48,Math.floor(w*1.36),2,'#e9f7ff')
  if(i===0||i===2||east){
   for(let j=0;j<10;j++){
    const a=x-25+j*5
    r(a,y-16,5,5+j%2,ink);r(a,y-16,5,4,j%2?cream:dye[(p+i)%6]);r(a,y-16,5,1,j%2?'#fff5ce':gold)
   }
  }
  for(let d of [-1,1]){
   const u=x+d*23
   r(u-1,y-24,2,12,ink);r(u-3,y-21,6,8,'#8d2922');r(u-2,y-21,4,7,'#f25321');r(u-2,y-20,2,5,'#ffd062')
   r(u-1,y-13,2,2,gold)
  }
  if(i===1||i===5){
   r(x+w,y-45,1,45,ink)
   for(let j=0;j<9;j++)r(x+w+j+1,y-43+Math.sin(j/4+t/320),1,19,dye[(p+i)%6])
   r(x+w+4,y-40,3,10,cream)
  }
  if(i===0){
   for(let d of [-1,1]){
    const a=x+19*d
    r(a-9,y-5,19,8,wood);r(a-10,y-6,21,2,'#ffd481')
    for(let j=0;j<12;j++)r(a-9+(j%6)*3,y-8-2*Math.floor(j/6),3,3,['#a83421','#feb934','#a7b339','#e68034'][j%4])
   }
  }else if(i===2){jar(x-20,y+2);jar(x+21,y+2)}
  else if(i!==4){crate(x+w-11,y-9);crate(x+w-1,y-8);crate(x+w-6,y-17)}
  if(i===2)for(let j=0;j<11;j++)r(x+14+Math.sin(t/400+j)*3,y-42-(t/130+j*2)%17,3,2,'#e8d8bb')
 }

 // Tools follow the stride. A short idle cycle plays only after reaching a stop.
 function well(x,y){
  g.save();g.translate(x,y)
    r(8,-6,20,7,ink)
    for(let j=0;j<2;j++)for(let i=0;i<3;i++)r(8+i*6+j,-5+j*3,5,2,j?'#87766b':'#b2a9a2')
    r(8,-7,20,2,'#dcc397');r(10,-7,16,1,'#235676')
    for(const x of [9,25])r(x,-23,2,17,wood)
    r(7,-23,22,2,wood);r(7,-23,22,1,gold)
    r(16,-24,4,4,ink);r(17,-23,2,2,gold)
  g.restore()
 }
 function tools(role,t,moving,step,action){
  const wave=Math.round(Math.sin(t/230)*2),v=moving?step:wave
  function bucket(x,y){
   r(x-4,y,9,7,ink);r(x-3,y+1,7,5,wood);r(x-2,y+1,2,5,gold)
   r(x-3,y+1,7,1,'#88dcd3');r(x-4,y+4,9,1,ink)
  }
  if(role===10){
   if(action==='물 긷기'){
    line(5,-10,17,-21,cream);r(18,-21,1,10+wave*2,cream);bucket(18,-14+wave*2)
   }else{
    line(-11,-13,11,-13,wood)
    for(const d of [-1,1]){
     const a=d*10,b=-8+d*v
     line(a,-13,a,b,cream);bucket(a,b)
    }
   }
  }
  if(role===11){
   line(-5,-10,-10,-16,wood)
   r(-14,-17,8,10,ink);r(-13,-16,6,8,red)
   r(-12,-15,4,6,gold);r(-11,-14,2,4,cream);r(-11,-7,2,3,red)
  }
  if(role===9){
   r(-6,-23,9,4,ink);r(-8,-22,5,5,ink);r(-7,-22,3,1,'#58537a')
   r(-7,-20,3,2,red);r(-6,-20,1,1,gold)
   const a=8+wave,b=moving?-10:-14+wave
   line(4,-8,a,b,wood)
   for(let j=0;j<6;j++){
    r(a-j,b-j,1+j*2,1,j===5?red:cream)
    r(a,b-j,1,1,gold)
   }
   r(-6,-8,13,1,'#dc5246')
  }
  if(!moving){
   if(role===8||role===1||role===6){
    r(-5,-11,11,6,ink);r(-4,-10,9,4,cream);r(0,-10,1,4,wood)
    for(const x of [-3,2])r(x,-9,2,1,wood)
    if(role!==8)line(2+wave,-8,6+wave,-14,ink)
   }
   if(role===5){r(2,-9+v,11,2,wood);r(4,-12+v,6,3,cream);r(3,-13+v,8,1,ink)}
   if(role===2||role===3){
    r(3,-5,12,5,wood);r(3,-5,12,1,gold)
    if(role===2){
     for(let i=0;i<3;i++)r(4+i*3,-8,3,3,[cream,red,gold][i])
     r(6+v,-9,2,2,'#ffbd83')
    }else{
     line(5,-9,10,-11+2*v,wood);r(9,-13+2*v,4,3,ink)
    }
   }
  }
 }
 // Feet stay anchored at the navigation point. Four cels per stride.
 function person(x,y,i,t,moving,dir=1,facing=0,street=false,role,season,state,pose){
  if(i===0)return CaptainArt.draw(g,x,y,CaptainArt.look(state),t,moving,dir,facing,season,pose)
  g.save();g.translate(Math.floor(x),Math.floor(y));g.scale(dir,1)
  const carrier=street&&role===0,guard=role===7||role===11,woman=role===5||role===9||(!street&&i===3)
  const step=moving?[0,1,0,-1][Math.floor(t/112)%4]:0
  const back=facing<0,side=!facing
  const shades=[['#123556','#197998','#69d4cc'],['#682439','#b03d2c','#ff9e57'],['#303357','#516198','#adc4d4'],['#733650','#bd5360','#f29a86'],['#4f4b30','#888142','#dad474'],['#49254d','#905282','#dfa2a2']]
  const [dark,coat,lit]=shades[i%6],skin='#ffcb87',tan='#d47b48'
  r(-6,-1,14,2,'#39182c66');r(-4,1,10,1,'#39182c55')
  for(const d of [-1,1]){
   const foot=d*(2+step),up=d*step>0?1:0
   r(foot-1,-6,3,6-up,ink);r(foot-1,-4,2,2-up,cream)
   r(foot-1,-1-up,side?5:3,1,ink)
  }
  g.translate(0,step?-1:0)
  const hem=woman?7:5
  for(let j=0;j<5;j++){
   const w=hem-2+Math.floor(j/2)
   r(-w,j-8,w*2+1,1,ink)
   if(j===4)continue
   r(1-w,j-8,w*2-1,1,dark);r(2-w,j-8,w,1,coat);r(-2,j-8,1,1,lit)
  }
  r(-4,-13,9,6,ink);r(-3,-12,7,4,coat);r(2,-12,2,4,dark)
  if(!back){line(-3,-13,1,-10,'#fff6cb');line(3,-13,-2,-9,cream)}
  else r(-2,-13,5,1,lit)
  r(-4,-8,9,1,wood);r(side?3:-1,-8,2,1,gold)
  for(const d of [-1,1]){
   const a=d*5-1,b=-12+step*d
   r(a-1,b,4,6,ink);r(a,b,2,4,coat);r(a,b,1,3,lit)
   r(a,b+3,2,1,cream);r(a,b+4,2,1,tan)
  }
  // A tied bun, folded headcloth, guard helmet or translucent brim.
  r(-4,-20,9,7,ink);r(-3,-21,7,9,ink)
  r(-2,-22,5,2,'#303054');r(-2,-20,4,1,'#536182')
  if(!back){
   const l=side?0:-3
   r(l,-18,4-l,5,tan);r(l+1,-18,3-l,4,skin)
   r(l+1,-13,3-l,1,skin);r(l-1,-16,1,2,tan)
   if(side)r(4,-15,1,1,skin)
   const blink=(Math.floor(t/115)+i*7)%39===0
   for(const a of side?[3]:[-1,2])r(a,-16,1,blink?1:2,ink)
   if(guard||role===6){r(-2,-13,5,1,ink);r(-1,-12,3,2,ink)}
  }else r(-1,-14,3,2,wood)
  if(guard){
   r(-5,-20,11,3,ink);r(-4,-20,9,2,'#657f98');r(-5,-18,11,1,gold)
   r(-1,-23,2,3,gold);r(-4,-24,5,2,red)
  }else if(role===1||role===6||role===8||!street&&i%2===0){
   r(-3,-24,7,6,ink);r(-2,-23,5,1,'#505677');r(-3,-20,7,1,'#42465d')
   r(-8,-19,17,1,ink);r(-6,-18,13,1,ink);r(-7,-19,6,1,'#555575')
  }else if(woman){
   r(-6,-20,4,5,ink);r(-5,-20,3,1,'#555575');r(-5,-16,3,2,red);r(-5,-16,1,1,gold)
  }else{
   r(-5,-20,10,2,role===2?red:cream);r(-5,-20,6,1,role===2?gold:'#fff5dc')
   r(-6,-19,2,4,wood)
  }
  if(season===3){
   r(-5,-13,11,2,'#e1d3bc');r(-4,-12,6,2,'#ac937f')
   r(-5,-5,11,1,'#f4ebd8')
   if(!guard){r(-5,-21,10,3,dark);r(-4,-22,8,2,coat);r(-5,-19,2,5,dark)}
  }else if(season===1&&!guard){
   r(-6,-20,13,1,wood);r(-5,-21,11,1,gold);r(-3,-22,7,1,cream)
  }
  if(carrier){
   line(-5,-21,-7,-3,wood);crate(-13,moving?-17:-11+Math.round(5*Math.sin(t/330)))
   r(-9,-17,1,9,cream);line(-4,-11,3,-7,gold)
  }else if(role===2||role===4){
   line(-4,-12,3,-7,cream);r(2,-9,5,5,ink);r(3,-8,3,3,wood);r(3,-8,3,1,gold)
  }else if(guard){
   r(7,-23,1,23,wood);r(6,-24,3,4,ink);r(7,-25,1,4,cream);r(6,-20,3,2,red)
  }
  if(street&&role!=null)tools(role,t,moving,step,pose)
  g.restore()
 }

 function localWork(x,y,p,t){
  // Each special building also has a street-side workbench.
  if([0,3,4,6,13,14].includes(p)){
   for(let n of [-1,1]){
    r(x+n*34,y-46,1,47,ink)
    for(let i=0;i<15;i++)r(x+n*34+i*n,y-46+Math.sin(i/5+t/250)*i/6,1,10-(i%3),dye[p%6])
   }
   for(let i=0;i<3;i++)crate(x-33+(i%2)*10,y-7-Math.floor(i/2)*9)
  }else if(p===1||p===10){
   for(let j=0;j<5;j++){r(x+6,y-4*j,31,4,wood);r(x+6,y-4*j,30,1,gold);r(x+34,y-4*j,4,3,cream)}
  }else if(p===8||p===5){
   for(let i=0;i<3;i++){
    let u=x-34+i*10
    r(u,y-10,9,10,ink);r(u-1,y-8,11,6,'#553038');r(u,y-11,9,2,wood);r(u,y-8,9,1,'#b16441')
    if(p===5)for(let j=0;j<12;j++)r(u+Math.sin(j+t/400)*3,y-13-(t/120+j*3)%35,4,3,'#ead7bc')
   }
  }else if(p===11){
   tree(x+23,y,p)
   for(let i=0;i<13;i++)r(x+12+noise(i)*20,y-31+noise(i+5)*16,3,3,'#ff9b23')
  }else{
   for(let n of [9,34])r(x+n,y-27,2,28,ink)
   r(x+6,y-25,32,2,wood)
   for(let j=0;j<5;j++){
    let u=x+10+j*5+Math.sin(t/340+j)*1.4
    if(p===9||p===15){
     r(u,y-23,1,12,ink);r(u-1,y-20,3,8,p===9?gold:'#dce4da');r(u-1,y-19,1,1,ink)
    }else{
     r(u,y-23,5,16+j%3,p===2?gold:dye[j]);r(u,y-21,4,1,cream);r(u,y-10,5,1,cream)
    }
   }
  }
 }
 function shore(p,t){
  if(p===1||p===10)for(let j=0;j<4;j++){
   let x=100+Math.sin(t/420)*2
   r(x,176+j*4,86,3,wood);r(x,176+j*4,82,1,gold)
   for(let n of [8,57])r(x+n,176+j*4,2,4,ink)
  }
  if(p===11)for(let i=0;i<60;i++){
   let x=i*6,y=171+noise(i)*6
   r(x,y,6,6,'#333441');r(x,y,5,2,'#68707a')
  }
  if([3,4,7].includes(p)){
   r(0,170,320,25,'#765139')
   for(let x=0;x<320;x+=9){r(x,168,7,5,'#a6835b');r(x+3,174,7,5,'#c29869');r(x,180,7,5,'#b58b60')}
   let u=(t/70)%390-45
   r(u,168,34,12,wood);r(u,171,33,2,gold)
   for(let n of [5,25]){r(u+n,177,7,7,ink);r(u+n+2,179,3,3,gold)}
   person(u+44,181,2,t,true)
  }
 }
 function climate(t,weather){
  if(weather==='안개'){
   r(0,19,320,170,'#bbd0db24')
   for(let j=0;j<27;j++){
    const x=(noise(j)*480+t/(180+j*7))%480-140,y=24+Math.floor(noise(j+16)*150)
    for(let k=0;k<4;k++)r(x+k*9,y-k*2,130-18*k,5,'#d7eae917')
   }
  }else if(weather==='눈'){
   for(let i=0;i<145;i++)r((noise(i)*320+t/110)%320,20+(noise(i+9)*169+t/50)%169,1+i%2,1,'#fff9e8')
   }else if(weather==='비'){
   r(0,19,320,170,'#1b345531')
   for(let i=0;i<75;i++){let x=noise(i)*320,y=21+(noise(i+2)*167+t/9)%167;line(x,y,x-1,y+4,'#bdd9d7')}
  }
 }
 // Regional materials, work yards and distant landmarks.
 const facades=['#db9351','#996040','#eee0ab','#ab4835','#9595a0','#b87e50','#af7048','#fae6bd','#c45e37','#dfaa67','#b99059','#696671','#367673','#a95733','#e7d9b4','#96a1ab',...Array.from({length:48},(_,i)=>['#963a27','#ebbf78','#8f6e58','#ead9ad','#c35339','#508884'][i%6])]
 function skyline(p,t){
  if(p===18||p===19){
   r(0,47,320,20,'#9ca657')
   for(let x=15;x<336;x+=56){
    for(let j=0;j<12;j++)r(x-4-j*1.5,34+j,8+3*j,1,j===1?red:cream)
    r(x-21,46,42,16,cream);r(x-22,48,44,2,wood);r(x-6,49,12,13,red)
   }
  }else if(p>=16&&p<=28){
   for(let x=12;x<340;x+=47){
    const y=45+Math.floor(noise(x+p)*9)
    r(x-20,y,40,25,'#e2b27a');roof(x,y,22,false)
    for(const a of [-14,14]){r(x+a,y,2,16,wood);r(x+a-2,y+2,6,7,red)}
   }
   for(let j=0;j<3;j++){r(151,28+j*11,18,12,red);roof(160,30+j*11,14+j*4,false)}
  }else if(p>=29&&p<36||p>=47&&p<=51){
   for(let x=0;x<340;x+=42)tree(x,59,p)
   for(let j=0;j<3;j++){
    let w=15+7*j
    r(171-w,30+j*12,w*2,12,cream);roof(171,30+j*12,w+7,false)
    for(let x=164;x<183;x+=7)r(x,33+j*12,3,5,ink)
   }
  }else if([3,4,5,6,13,14].includes(p)){
   for(let i=0;i<40;i++){
    r(8*i,42,8,24,'#636171')
    for(let j=0;j<4;j++)r(8*i+j%2*4,44+5*j,7,4,'#928b87')
    r(i*8,38,6,5,'#aaa291')
   }
   let x=[3,6,14].includes(p)?160:74
   r(x-22,32,44,12,red)
   for(let j=-18;j<=18;j+=6)r(x+j,33,4,8,'#28454a')
   roof(x,34,32,false)
  }else if([0,8,10,12].includes(p)){
   for(let i=0;i<9;i++){
    let x=i*43-8,y=39+Math.floor(noise(i+p)*16)
    r(x-16,y,32,26,wood);roof(x,y,20,i%3===0)
    for(let j=-14;j<15;j+=8)r(x+j,y+4,5,9,cream)
   }
  }else if(p===11||p===15){
   for(let x=0;x<320;x++){
    let a=Math.abs(x-160),h=Math.max(0,Math.floor(41-a*.31+Math.sin(x/12)*2+noise(x)*2))
    r(x,65-h,1,h,p===11?'#386559':'#648099')
    r(x,65-h,1,Math.min(h,Math.max(0,Math.floor(h-27+noise(x)*6))),p===11?'#5c8863':'#f4ffff')
   }
  }else{
   for(let j=0;j<36;j++)tree(j*10,55+Math.floor(noise(j)*14),p)
  }
 }
 function rack(x,y,p,t){
  const fish=p===9||p===15
  for(let j of [-36,36])r(x+j,y-34,3,35,wood)
  r(x-40,y-32,82,3,ink)
  for(let i=0;i<10;i++){
   let u=x-32+7*i+Math.sin(t/300+i)*1.5
   r(u,y-30,1,17,ink)
   if(fish){
    r(u-2,y-25,5,13,ink);r(u-1,y-26,3,13,p===9?gold:'#afc8cd')
    r(u-1,y-25,1,2,ink);r(u-2,y-11,5,2,cream)
   }else{
    r(u-2,y-29,6,23-i%3*3,dye[(i+p)%6]);r(u-2,y-27,6,2,cream)
   }
  }
 }
 function jar(x,y){
  r(x-6,y-15,12,14,ink);r(x-8,y-12,16,9,ink)
  r(x-7,y-11,14,7,'#60322e');r(x-5,y-10,3,5,'#a46042')
  r(x-7,y-16,14,3,wood);r(x-6,y-16,11,1,gold)
 }
 function yard(x,y,p,t){
  if(p===9||p===15||p===7)return rack(x,y,p,t)
  if(p===11){
   for(let a of [-28,0,28]){
    tree(x+a,y-4,2)
    for(let i=0;i<15;i++){let b=x+a-11+noise(i+a)*23,h=y-35+noise(i)*14;r(b,h,4,4,'#ff8620');r(b,h,2,1,cream)}
   }
   for(let a=-44;a<44;a+=8){r(x+a,y-7,8,7,'#36323c');r(x+a,y-7,7,2,'#81787a')}
  }else if(p===1){
   for(let j=0;j<6;j++){
    r(x-45,y-j*5,85,5,wood);r(x-45,y-j*5,85,1,gold);r(x+36,y-j*5,5,4,cream)
   }
   for(let a of [-32,26])r(x+a,y-27,3,31,ink)
  }else if(p===5){
   for(let a of [-23,23]){
    r(x+a-18,y-17,36,17,'#69524a');r(x+a-12,y-12,24,12,ink)
    for(let j=0;j<19;j++)r(x+a-9+j,y-6+Math.sin(j+t/80)*2,1,6,j%2?red:gold)
    r(x+a-21,y-19,42,4,ink);r(x+a-18,y-20,35,2,'#e2f4e6')
    for(let j=0;j<18;j++)r(x+a+Math.sin(j+t/600)*9,y-24-(j*3+t/100)%33,6,4,'#fff1c6bb')
   }
  }else if(p===8){
   for(let j=0;j<10;j++)jar(x-36+j%5*18,y-16+16*Math.floor(j/5))
  }else{
   r(x-47,y-26,96,27,'#585653')
   for(let i=0;i<8;i++)for(let j=0;j<5;j++)r(x-47+i*12,y-25+j*5,11,4,'#a39987')
   r(x-13,y-20,26,20,ink);r(x-32,y-45,64,18,red)
   for(let j=0;j<7;j++)r(x-28+j*9,y-41,6,11,'#3d6560')
   roof(x,y-43,42,false)
  }
 }
 function hall(t,p,i,hero,s){
  if(furnished(t,p,i,hero,s))return
  const trim=facades[p]
  r(0,0,320,190,ink)
  for(let j=0;j<12;j++){
   r(9,73+9*j,302,8,j%2?'#a36142':'#a96641')
   for(let n=0;n<7;n++){
    r(11+n*51+j%2*23,73+j*9,1,9,wood)
    r(12+n*45,75+j*9,12+n,1,'#995135')
   }
  }
  r(9,19,302,60,wood)
  for(let j=0;j<7;j++){
   let x=12+j*43
   r(x,24,38,48,ink);r(x+2,26,34,42,cream)
   for(let a=0;a<7;a++)r(x+4+a*5,26,1,43,wood)
   for(let a=0;a<5;a++)r(x+2,31+a*8,35,1,wood)
  }
  if(i===5&&p>=16&&p<=19){sky(t,p,66);skyline(p,t)}else if(i===5){
   sky(t,p,55);sea(t,55,25);ship(84,75,t,1,p)
  }
  for(let x of [9,98,216,302]){
   r(x,19,9,64,ink);r(x+2,19,5,62,'#9e3926');r(x+2,19,2,61,'#dc763d')
   r(x-2,77,13,6,'#59474a');r(x-2,77,13,2,'#c9b48f')
  }
  r(0,20,320,9,ink);r(0,21,320,3,trim)
  for(let x of [85,234]){
   r(x,25,1,15,ink);r(x-6,37,13,21,ink);r(x-8,39,17,16,red);r(x-5,39,11,15,gold);r(x-2,40,5,13,cream)
  }
  for(let edge of [0,312])r(edge,26,8,164,wood)
  r(118,87,84,86,ink);r(120,89,80,82,gold);r(122,91,76,78,dye[(p+i)%6])
  for(let j=0;j<9;j++)for(let x of [125,191])r(x,94+j*9,4,4,cream)
  for(let j=-14;j<=14;j++){
   let w=14-Math.abs(j)
   r(160-w,132+j,1+2*w,1,j%4?gold:cream)
  }
  indoor(160,90,1+p%5,t,false,1,1)
  function table(x,y,w){
   r(x+3,y+7,w,13,'#633229');r(x,y,w,17,ink);r(x+2,y+2,w-4,13,wood)
   r(x+2,y+2,w-4,5,'#d28e46');r(x+2,y+8,w-4,1,gold)
  }
  table(111,72,98)
  for(let x of [28,222]){
   table(x,117,70)
   if(i===0||i===3){
    for(let j=0;j<12;j++){
     let u=x+6+j%6*10,v=110-Math.floor(j/6)*10
     if(i===3)crate(u,v)
     else {r(u,v,10,9,ink);r(u+1,v+1,8,7,dye[(j+p)%6]);r(u+4,v,2,9,cream)}
    }
   }else if(i===2){
    jar(x+13,120);jar(x+56,120);r(x+26,111,17,8,ink);r(x+25,110,19,4,cream)
    for(let j=0;j<7;j++)r(x+35+Math.sin(t/200+j)*4,106-(j*4+t/80)%22,3,2,'#ffecc2')
   }else if(i===4)yard(x+34,119,p,t)
   else if(i===5&&p>=16&&p<=19)crate(x+30,117)
   else if(i===5)ship(x+35,118,t,1,p)
   else for(let j=0;j<4;j++){
    r(x+5+j*15,103,12,17,dye[(j+p)%6]);r(x+6+j*15,104,10,3,cream)
   }
  }
  for(let j of [-1,1]){
   r(160+j*29,66,12,7,ink);r(161+j*29,65,10,5,cream)
  }
  r(10,179,122,9,wood);r(188,179,122,9,wood)
  r(132,178,56,12,'#4b2521');r(132,179,56,2,cream)
  indoor(hero.x,hero.y,0,t,hero.walk,hero.dir,hero.facing,false,null,Voyage.season(s),s,hero.pose)
 }
 let ground,groundPort,groundSnow
 function pavement(city,snow=false){
  const {p,cottage,land}=city
  if(groundPort===p&&snow===groundSnow)return ground
  groundSnow=snow
  groundPort=p
  ground=document.createElement('canvas');ground.width=640;ground.height=400
  const ctx=ground.getContext('2d')
  const fill=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x|0,y|0,w,h)}
  const soil=city.region==='island'?'#a8ae56':city.region==='inlet'?'#988172':cottage?'#dfad6f':p>=16&&p<36?'#bd916d':'#c59870'
  fill(0,0,640,400,soil)
  for(let j=0;j<5500;j++)fill(noise(j+p)*640,noise(j+7)*370,1+j%4,1,j%3?'#fff0b439':'#83522b40')
  // Two crossing alleys, a main street and three east-west roads.
  for(let y=74;y<362;y+=6)for(let x=-10+((y-74)%12?0:7);x<640;x+=14){
   const v=noise(y*337+x+p)
   if(!city.cols.some((a,i)=>Math.abs(x+6-a)<(i===1?28:14))&&!city.rows.some(a=>Math.abs(y-a)<19))continue
   fill(x,y,14,6,cottage?'#cf985c':'#a87459')
   fill(x,y,13,5,(cottage?['#edc180','#eab876','#e2b276']:['#d5a67e','#dfb28a','#c99976'])[Math.floor(v*3)])
   fill(x+1,y,6,1,'#ffe8b569')
   if(v>.5)fill(x+8,y+3,3,1,'#935e4540')
  }
  for(let x=0;x<640;x+=8){
   fill(x,359,8,10,wood);fill(x,359,7,6,'#be7846');fill(x,359,7,1,cream)
   if(x%40===0){fill(x,356,4,16,ink);fill(x,356,4,2,gold)}
  }
  for(let x=0;x<640;x+=12){
   fill(x,52,12,37,'#564658')
   for(let j=0;j<5;j++)fill(x+j%2*6,54+j*7,11,6,j%2?'#928282':'#a1928a')
   fill(x,47,9,6,'#bba694');fill(x,46,9,2,'#e4caad')
  }
  for(const y of [146,256]){
   for(let x=0;x<640;x+=9){
    if(Math.abs(x-320)<38||Math.abs(x-160)<20||Math.abs(x-480)<20)continue
    fill(x,y,8,2,'#be8a58')
    if(noise(x+y+p)>.45){
     for(let j=0;j<6;j++)fill(x+noise(x+j)*7,y-noise(y+j)*5,3,3,j%2?'#989544':'#737735')
    }
   }
  }
  for(const b of city.objects){
   const left=b.x-b.w/2
   for(let j=0;j<180;j++){
    const x=left+noise(j+b.x)*(b.w+8)-4,y=b.y-noise(j+b.y)*25
    fill(x,y,2+j%3,2,j%2?'#828234':'#637036')
   }
  }
  for(const {kind,pos,size,gaps,vertical} of city.barriers){
   const span=vertical?370:640
   const block=(u,v,w,h,k)=>vertical?fill(pos+v,u,h,w,k):fill(u,pos+v,w,h,k)
   if(kind==='water'){
    block(0,0,span,size,'#17374c')
    block(0,4,span,size-7,vertical?'#166483':'#256581')
    for(let j=0;j<600;j++){
     const x=noise(j)*span,y=noise(j+123)*(size-8)+4
     fill(vertical?pos+y:x,vertical?x:pos+y,j%6+2,1,['#348195','#4b9cac','#1c5069','#80c2c2'][j%4])
    }
    for(const edge of [0,size-4])for(let j=0;j<span;j+=10){
     block(j,edge,9,4,'#6d5651');block(j,edge,9,1,'#c99a72')
    }
    for(const u of gaps){
     block(u-17,-2,34,size+4,ink)
     for(let j=-2;j<size+2;j+=4){
      block(u-15,j,30,3,j%3?'#b86f3e':'#ce874e')
      block(u-14,j,28,1,'#f6be76')
     }
     for(const side of [-17,14]){
      block(u+side,-3,3,size+6,'#703325')
      block(u+side,-3,1,size+6,gold)
      for(const j of [-4,size-1])block(u+side-1,j,5,5,ink)
     }
    }
   }else{
    for(let u=0;u<640;u+=7){
     if(gaps.some(x=>Math.abs(x-u-3)<17))continue
     fill(u,pos,7,size+2,'#403641')
     for(let j=0;j<size-1;j+=4){
      fill(u+(j%8?2:0),pos+j,6,3,kind==='wall'?'#c59e75':noise(j+u)>.5?'#66616a':'#514b55')
      fill(u+(j%8?2:0),pos+j,5,1,kind==='wall'?cream:'#988b80')
     }
    }
   }
  }
  if(snow){
   const pixels=ctx.getImageData(0,0,640,356),data=pixels.data
   for(let j=0;j<data.length;j+=4){
    if(data[j]<150||data[j+1]<100||data[j+2]>data[j])continue
    const d=Math.min(248,data[j]+23)
    data[j]=d-21;data[j+1]=d-7;data[j+2]=Math.min(255,d+10)
   }
   ctx.putImageData(pixels,0,0)
  }
  return ground
 }
 // Street vignettes use the same one-pixel grid as the walking sprites.
 function bale(x,y){
  r(x+1,y,13,9,ink);r(x,y+2,15,5,ink)
  r(x+1,y+2,13,5,'#b26934');r(x+2,y+1,11,4,'#e2a455')
  for(let j=1;j<8;j+=2)r(x+2,y+j,10,1,j<4?cream:'#925433')
  for(const j of [3,10]){r(x+j,y,2,9,wood);r(x+j,y+1,1,6,gold)}
 }
 function pennant(x,y,t,color){
  r(x,y-52,2,52,ink);r(x,y-51,1,49,gold);r(x-1,y-53,4,3,ink);r(x,y-53,2,2,cream)
  for(let j=0;j<15;j++){
   const v=y-49+Math.round(1.3*Math.sin(j/4-t/280))
   r(x+j+2,v,1,24,ink);r(x+j+2,v+1,1,21,color)
   r(x+j+2,v+3,1,1,cream);r(x+j+2,v+19,1,1,cream)
   const h=5-Math.abs(7-j)
   if(h>0){r(x+j+2,v+11-h,1,h*2,cream);if(h>2)r(x+j+2,v+13-h,1,h*2-4,color)}
  }
 }
 function booth(x,y,t,i){
  r(x-16,y-3,37,5,'#47253666')
  for(const a of [-14,12]){r(x+a,y-25,3,25,ink);r(x+a+1,y-25,1,24,gold)}
  person(x,y-2,3+i%3,t,false,1,1,true,i%2?5:2)
  const c=[['#8d322e','#d5663b'],['#17505d','#45958c'],['#3d3965','#756599']][i%3]
  for(let j=0;j<10;j++){
   const w=13+(j>>1)
   r(x-w-1,y-32+j,w*2+2,2,ink)
   for(let a=-w;a<w;a++)r(x+a,y-32+j,1,1,Math.abs(a)%9<2?cream:c[j<7?1:0])
  }
  for(let a=-16;a<17;a+=6)r(x+a,y-22,4,2,c[0])
  r(x-16,y-9,33,10,ink);r(x-15,y-8,31,7,wood);r(x-15,y-8,31,2,gold)
  for(let a=-13;a<15;a+=5){
   r(x+a,y-6,1,5,ink);r(x+a+1,y-6,1,5,'#b87348')
   const h=(a+13)%3
   r(x+a,y-12-h,5,4+h,ink);r(x+a+1,y-11-h,3,3+h,[red,'#889432','#d99237'][h]);r(x+a+1,y-11-h,2,1,cream)
  }
 }
 // Street facades stay inside the original building footprints.
 function pavilion(x,y,bell){
  r(x-39,y-8,79,9,ink)
  for(let j=0;j<3;j++)for(let i=0;i<8;i++)r(x-39+10*i+j%2,y-8+3*j,9,2,j===0?'#d8b47d':'#957867')
  r(x-34,y-39,69,30,'#20354a')
  if(!bell)for(let j=0;j<3;j++)r(x-34,y-34+j*9,69,9,['#69989b','#396c75','#204957'][j])
  for(const a of [-32,-20,-9,9,20,32]){
   r(x+a-2,y-40,5,33,ink);r(x+a-1,y-37,3,29,'#902e21');r(x+a-1,y-34,1,24,'#f5753e')
   r(x+a-3,y-10,7,3,'#d6b78b')
   for(let j=0;j<3;j++)r(x+a-4+j,y-38+j*2,9-2*j,2,j%2?gold:'#207b69')
  }
  if(bell){
   r(x-1,y-38,3,8,wood)
   for(let j=0;j<15;j++){
    const w=j<4?3+j:j===14?8:6
    r(x-w,y-31+j,2*w+1,1,ink);r(x-w+1,y-31+j,w+2,1,j%6?'#bb7638':gold)
    r(x-2,y-31+j,2,1,'#fbca61')
   }
   r(x-2,y-16,4,2,ink)
  }
  for(let j=-34;j<=34;j+=4)r(x+j,y-16,2,8,red)
  for(const a of [-17,-11]){r(x-36,y+a,73,2,wood);r(x-36,y+a,73,1,'#f9954d')}
  r(x-37,y-41,75,5,'#125050')
  for(let j=-35;j<36;j+=5){r(x+j,y-38,3,2,'#52b895');r(x+j+1,y-38,1,1,cream)}
  roof(x,y-40,40,false)
  if(bell){
   r(x-22,y-61,45,10,'#782d2b')
   for(let j=-20;j<=20;j+=5)r(x+j,y-60,2,8,gold)
   roof(x,y-60,30,false)
  }
 }
 function districtArt(x,y,p,i,t,phase){
  const closed=phase==='밤'
  if(p===64&&[0,1,4].includes(i)){
   roof(x,y-39,38,false)
   for(let j=-3;j<=3;j++){
    if(!j)continue
    const a=x+j*9
    r(a-4,y-34,9,33,ink);r(a-3,y-33,7,30,wood)
    const h=closed?4:22+Math.round(2*Math.sin(t/400+j))
    r(a-3,y-32,7,h,['#be4934','#4ca39b','#dca04e','#914d65'][Math.abs(j+i)%4])
    r(a-2,y-32,1,h,cream);r(a-3,y-34+h,7,1,gold)
    if(!closed)for(let k=0;k<3;k++)r(a-3,y-8+k*2,7,1,k===1?red:cream)
   }
  }
  if(p===3&&[0,4].includes(i)){
   for(const a of [x-28,x+14]){
    r(a,y-16,16,15,ink)
    for(let j=0;j<3;j++)for(let k=0;k<2;k++){
     const u=a+1+k*7,v=y-15+j*5
     r(u,v,6,4,'#a24628');r(u,v,6,1,'#df8645');r(u+2,v+1,2,2,cream)
    }
   }
   if(!closed)for(let j=0;j<4;j++){
    const a=x-35+j*4
    r(a,y-9,2,5,gold);line(a,y-6,a-2,y-3,cream)
   }
  }
  if(p===4&&i===5){
   for(const d of [-1,1]){
    const a=x+d*18
    r(a,y-20,3,20,ink);r(a+1,y-19,1,17,red)
    for(let j=0;j<5;j++)line(a+j*d*3,y-12,a+d*(j*3+5),y-2,wood)
    r(a-1,y-13,5,2,gold)
   }
  }
  if(p===14&&[1,4,5].includes(i)){
   for(const d of [-1,1]){
    const a=x+d*35
    r(a-3,y-46,7,46,ink);r(a-2,y-44,5,41,'#a65235')
    for(let j=0;j<6;j++)r(a-2,y-40+j*7,5,1,gold)
    r(a-6,y-45,13,3,ink);r(a-5,y-47,11,2,'#68789a')
    if(!closed)for(let j=0;j<3;j++){
     const u=x+d*(18+5*j)
     r(u-2,y-9,5,8,ink);r(u-1,y-8,3,5,'#c4834b');r(u-1,y-7,3,2,cream)
    }
   }
  }
  if(p===11&&i>=0&&i<6){
   if(i!==4)roof(x,y-36,37,true)
   for(const d of [-1,1]){
    for(let j=0;j<3;j++)for(let k=0;k<5;k++){
     const a=x+d*(10+k*6+j%2*2),b=y-8+j*3
     r(a-3,b,7,4,ink);r(a-2,b,5,3,j%2?'#49475a':'#625962');r(a-2,b,3,1,'#968684')
    }
    if(i===0||i===4){
     const a=x+d*30
     r(a-1,y-22,3,15,wood)
     for(let k=-2;k<3;k++)r(a-8+Math.abs(k)*2,y-23+k*3,17-4*Math.abs(k),4,k<0?'#668732':'#355531')
     for(const [u,v] of [[-4,-3],[2,-5],[0,1],[5,2],[-5,3]]){
      r(a+u,y-22+v,3,3,'#fa7717');r(a+u,y-22+v,2,1,gold)
     }
    }
   }
  }
 }
 function landmark(x,y,p,i,t){
  if(p===0&&i===3){
   for(let k=-1;k<=1;k++){
    const a=x+k*22
    r(a-11,y-35,22,35,ink)
    for(let j=0;j<5;j++){r(a-10+j*4,y-34,3,32,'#985034');r(a-10+j*4,y-30,1,27,gold)}
    for(let j=0;j<3;j++)r(a-11,y-30+j*12,22,2,wood)
   }
   r(x-8,y-24,16,24,ink);roof(x,y-34,39,false)
   for(let k=0;k<4;k++)bale(x+(k<2?-38:10)+k%2*15,y-6)
   bale(x-31,y-14);bale(x+17,y-14)
  }
  if(p===3&&(i===0||i===1)){
   roof(x,y-39,37,false)
   for(const d of [-1,1]){
    const a=x+d*24
    r(a-6,y-30,13,26,ink);r(a-5,y-29,11,23,'#752e31')
    for(let j=0;j<4;j++){r(a-4,y-27+j*5,9,4,wood);r(a-3,y-27+j*5,7,2,cream);r(a,y-27+j*5,1,3,red)}
   }
   pennant(x+32,y,t,'#962e33')
  }
  if(p===14&&(i===5||i===4)){
   roof(x,y-36,38,false)
   for(let a=-20;a<=20;a+=10){
    r(x+a-5,y-31,10,13,ink);r(x+a-4,y-30,8,11,'#26375f');r(x+a-4,y-21,8,1,'#8495b6')
    r(x+a-2,y-28,4,4,cream);r(x+a-1,y-27,2,2,red)
   }
   for(let a of [-33,32]){r(x+a-4,y-32,9,16,ink);r(x+a-3,y-30,7,12,red);r(x+a-2,y-29,2,9,gold);r(x+a-3,y-25,7,1,wood)}
  }
  if(p===4&&(i===5||i===6)){
   for(const d of [-1,1]){
    const a=x+d*31
    r(a-9,y-14,19,14,ink)
    for(let j=0;j<4;j++)r(a-8,y-13+j*3,17,2,j%2?'#756575':'#a18f80')
    for(let j of [-6,4])r(a+j,y-37,3,24,wood)
    roof(a,y-35,13,false)
   }
   pennant(x-41,y,t,'#233e64')
  }
 }
 function streetLife(p,t,city,fair,season,phase){
  const market=city.houses[0]
  if(fair){
   for(const d of [-1,1]){
    const x=market.x+58*d
    if(city.free(x,market.y+4))booth(x,market.y+1,t,p+(d+1)/2)
   }
   if([0,3,4].includes(p))booth(367,322,t,1)
  }
  if(p===0&&phase!=='밤'){
   for(let j=0;j<3;j++)for(let i=0;i<3-j;i++)bale(247+i*15+j*7,317-j*8)
   const v=Math.floor(t/48)%200
   person(219+Math.min(v,200-v),359,2,t,true,v<100?1:-1,0,true,v<100?0:3)
  }
  if(p===3){pennant(383,319,t,'#773759');if(!fair)for(let j=0;j<3;j++)crate(251+j*10,315)}
  if(p===4){
   for(let j=0;j<3;j++){
    const x=(Math.floor(t/60)+j*25+234)%720-30
    person(x,387,j+1,t,true,1,0,true,[0,1,7][j],season)
   }
   person(291,335,1,t,false,1,0,true,7,season);person(342,335,1,t,false,-1,0,true,7,season)
  }
  if(p===14&&phase!=='밤'){
   for(let j=0;j<2;j++){
    const x=265+j*114
    person(x,325,2+j,t,false,j?-1:1,0,true,8)
    r(x-2,301,5,3,ink);r(x-1,300,3,2,ink)
    crate(x-16,318);crate(x-16,309)
   }
  }
 }
 function ice(x,y,w,h){
  r(x,y,w,h,'#91b5ca')
  for(let j=0;j<w/3;j++){
   const a=x+noise(j)*Math.max(1,w-14),b=y+noise(j+94)*(h-3)
   r(a,b,4+j%10,2,j%3?'#b9dbe3':'#7896b4');r(a+1,b,4+j%6,1,'#e3f3f3')
  }
  for(let a=0;a<w-4;a+=4)r(x+a,y,4,2+noise(a)*3|0,'#edf5ef')
 }
 function structure({x,y,w,h,art,i},p,t,phase){
   if(i===-2){
    if(p===65){
     // Layered rock ledge and two windswept pines on the river side.
     for(let j=0;j<10;j++){
      const a=x-40+8*j,b=y-9-j%3*2
      r(a,b,9,y-b,ink);r(a+1,b+1,7,y-b-2,'#485865');r(a+1,b+1,3,y-b-4,'#899592')
     }
     for(const d of [-1,1])tree(x+d*39,y-9,p,0)
     y-=10
    }
    return pavilion(x,y,p===64)
   }
   if(art==null){
    house(x,y,i,p,t)
    if(i===4)localWork(x,y,p,t)
   }else{
    for(let j=0;j<7;j++)r(x-w*.44+j,y-3+j,Math.floor(w*.88),1,'#45232769')
    const key=art>=9?'region'+(art-9):'lane'+art
    if(!Sprites95.draw(g,key,x-w/2,y-h,w,h))house(x,y,i<0?1:i,p,t)
   }
   landmark(x,y,p,i,t)
   districtArt(x,y,p,i,t,phase)
   if(i===0&&(phase==='저녁'||phase==='밤')){
    for(const a of [-28,10]){
     r(x+a,y-11,19,11,ink)
     for(let j=0;j<4;j++)r(x+a+1+4*j,y-10,3,9,'#834329')
     r(x+a,y-6,19,1,gold)
    }
   }
 }
 // Match the town map to the walkable streets, including regional facades.
 function overview(city){
  g.save()
  g.scale(.5,.5)
  g.drawImage(pavement(city),0,0)
  for(const a of city.objects)structure(a,city.p,0)
  g.restore()
 }
 function streetLight(city,t,phase,hero){
  if(phase==='아침'){r(0,0,640,400,'#ffc9800d');return}
  if(phase==='한낮')return
  const night=phase==='밤'
  r(0,0,640,400,night?'#0c134574':'#a839222b')
  for(const a of city.houses){
   const x=a.x+Math.floor(a.w*.34),y=a.y-19
   for(let k=3;k>0;k--){
    const radius=k*7
    for(let h=-radius;h<=radius;h+=2){
     const width=Math.round(Math.sqrt(radius*radius-h*h))
     r(x-width,y+h,width*2,2,'#ffaf4125')
    }
   }
   r(x-1,y-16,2,14,ink);r(x-4,y-6,9,12,ink)
   r(x-3,y-5,7,10,'#f26027');r(x-2,y-4,5,8,'#ffb53c')
   r(x-1,y-4,3,8,Math.sin(t/156+x)>.1?'#ffffb0':'#ffdf72')
   r(x,y+6,1,4,red)
   if(a.y>300&&(!city.land||city.p===65))for(let j=0;j<9;j++){
    const w=Math.round(3+2*Math.sin(t/230+j*3))
    r(x-w,370+j*3,2*w,1,'#ffbf6285')
   }
  }
  if(night){r(hero.x-3,hero.y-29,7,1,cream);r(hero.x-2,hero.y-28,5,1,gold)}
 }
 // Additions stay on the edge of the quay, outside the walkable lanes.
 function quay(dev,land,t){
  if(!dev?.tier)return
  const flag=dev.leader<0?'#dcbc88':dev.leader===0?'#4fdacc':Voyage.firms[dev.leader-1][4]
  for(const x of [198,376,490]){
   if(!land)for(let j=0;j<10;j++){
    r(x,365+j*3,32,3,ink);r(x+1,365+j*3,30,2,'#ab5834')
    r(x+1,365+j*3,26,1,'#f0aa58')
    if(j%4===0)for(const a of [x,x+28]){r(a,362+j*3,4,7,ink);r(a,362+j*3,4,2,cream)}
   }
   for(let i=0;i<dev.tier;i++)crate(x+4+i%2*10,357-8*(i>>1))
   if(dev.tier<2)continue
   r(x+22,331,2,34,ink);r(x+22,331,1,34,gold)
   for(let j=0;j<18;j++){
    const y=333+Math.round(1.5*Math.sin(t/170+x+j*.39))
    r(x+24+j,y,1,10,ink);r(x+24+j,y+1,1,8,flag)
    if(j>4&&j<12)r(x+24+j,y+3,1,4,wood)
   }
   if(dev.tier===3){
    const u=x-27
    r(u,344,25,21,ink);r(u+1,345,23,18,'#bc6736')
    for(let a=2;a<25;a+=5)r(u+a,346,2,16,'#71352b')
    r(u+7,350,12,14,ink);r(u+8,351,5,12,wood)
    roof(u+12,346,16,false)
    r(u+6,346,14,5,ink);r(u+8,347,10,2,gold)
   }
  }
 }
 function riverboat(x,y,t){
  r(x-23,y+2,47,2,'#16455a')
  for(let i=0;i<5;i++)r(x-24+i*2,y-4+i,48-4*i,1,[ink,gold,wood,'#9b562e',ink][i])
  for(let j=-13;j<9;j+=6){
   r(x+j,y-10,7,6,ink);r(x+j+1,y-9,5,5,'#d7974c');r(x+j+2,y-9,1,5,cream)
  }
  r(x+13,y-14,3,9,ink);r(x+13,y-14,2,3,cream)
  line(x+10,y-11,x+22+Math.sin(t/280)*3,y+3,'#683129')
 }

 function town(t,city,cam,actors,season,arrival,route,phase,dev,day=0){
  const {p,land,objects}=city
  g.save();g.translate(-cam.x,-cam.y)
  const weather=Lanes.weather(p,day,phase),snow=weather==='눈'
  const frozen=snow&&Voyage.routes(p).some(([q])=>Voyage.riverState({boat:0,day},p,q)?.walk)
  g.drawImage(pavement(city,snow),0,0)
  for(const b of city.barriers){
   if(b.kind!=='water')continue
   if(frozen&&!b.vertical){
    let left=0
    for(const gap of b.gaps){ice(left,b.pos+2,gap-20-left,b.size-4);left=gap+20}
    ice(left,b.pos+2,640-left,b.size-4);continue
   }
   for(let j=0;j<85;j++){
    const u=noise(j+201)*(b.vertical?355:635),v=7+noise(j)*(b.size-16)
    if(b.gaps.some(x=>Math.abs(x-u)<30))continue
    r((b.vertical?b.pos+v:u)+Math.sin(t/550+j)*3,b.vertical?u:b.pos+v,4,1,'#affbea99')
   }
  }
  if(cam.y<40){
   for(const x of [0,320]){g.save();g.translate(x,0);sky(t,p,53);g.restore()}
   for(let x=0;x<654;x+=23)tree(x,51+Math.floor(noise(x)*6),p,snow?3:season%3)
  }
  if(cam.y>169){
   if(frozen)ice(0,369,640,31)
   else if(!land||p===65){
    for(const x of [0,320]){g.save();g.translate(x,0);sea(t,369,31);g.restore()}
    if(Voyage.C[p].river){
     r(0,369,640,31,'#226670')
     for(let j=0;j<155;j++)r((noise(j)*680+680-t/95%680)%680,370+noise(j+33)*30,5+j%6,1,j%3?'#38878e':'#88c2b6')
     for(const x of [131,286,426,535])riverboat(x,385+Math.sin(t/380+x)*2,t)
    }else{
    ship(396-110*(1-arrival)**2,391,t,1,p)
    for(const x of [76,191,540])ship(x,396,t,.84,p+1,true)
    }
    if(arrival<1)for(let j=0;j<15;j++)r(379-110*(1-arrival)**2-j*2,388+noise(j+t/120)*3,3,1,cream)
   }else{
    r(0,369,640,31,snow?'#b6c8d5':'#a67552')
    for(let j=0;j<300;j++)r(noise(j)*640,369+noise(j+4)*30,3+j%8,1,snow?'#e9eff2':'#cf9765')
    for(const a of [379,385])r(0,a,640,1,snow?'#8c9fb1':'#86553e')
    const x=(t/65+220)%700-32
    r(x,371,38,12,wood);r(x,371,38,2,gold)
    if(p===64){
     for(let i=0;i<3;i++){
      r(x+i*12,360,12,11,ink)
      r(x+i*12+1,361,10,9,['#479291','#b73b3b','#d6a453'][i])
      r(x+i*12+5,361,2,9,cream)
     }
    }
    for(let a of [5,28]){r(x+a,380,7,7,ink);r(x+a+2,382,3,3,gold)}
    person(x+47,385,2,t,true)
   }
  }
  for(const [x,y] of [[390,100],[562,103],[72,101],[280,204],[360,204],[158,316],[486,318],[273,316],[369,316]]){
   if(city.free(x,y)&&!objects.some(b=>Math.abs(b.y-y)<30&&Math.abs(b.x-x)<b.w/2+8))tree(x,y,p,snow?3:season%3)
  }
  if(weather==='비')for(let j=0;j<90;j++){
   const x=Math.floor(noise(j+137)*640),y=Math.floor(90+noise(j+2)*267)
   if(!city.free(x,y))continue
   const w=1+Math.floor((t/120+j)%5)
   r(x-6,y,13,2,'#42506842');r(x-w,y,w*2,1,'#a7d8db99')
  }
  streetLife(p,t,city,Voyage.fair({day},p)&&['아침','한낮'].includes(phase),season,phase)
  quay(dev,land,t)
  const hero=actors[0]
  for(const a of [...objects,...actors].sort((a,b)=>a.y-b.y)){
   const {x,y,i,w,h,art}=a
   if(x<cam.x-72||x>cam.x+392||y<cam.y+18||y>cam.y+284)continue
   if(!w){
    g.save()
    if(i&&Math.abs(hero.x-x)<14&&Math.abs(hero.y-y)<18)g.globalAlpha=.4
    person(x,y,i,t+i*163,a.walk,a.dir,a.facing,true,a.role,season,a.state,a.action)
    g.restore();continue
   }
   g.save()
   if(hero.y<y-36&&hero.y>y-h-6&&Math.abs(hero.x-x)<w/2+6)g.globalAlpha=.42
   structure(a,p,t,phase)
   if(i===0)well(x+28,y+16)
   if(snow&&art==null&&i!==-2){
    for(let j=-24;j<24;j+=3)r(x+j,y-2,3,1+Math.floor(noise(j+x)*3),'#eff5ec')
    for(let j=-22;j<22;j+=2)r(x+j,y-51,2,1+Math.floor(noise(j)*2),'#ebf4f9')
   }
   g.restore()
  }
  streetLight(city,t,phase,hero)
  if(phase==='밤')for(const a of actors){
   if(a.role!==11)continue
   const x=a.x-10*a.dir,y=a.y-12
   for(let k=1;k<5;k++)r(x-2*k,y-2*k,4*k,4*k,'#ff942923')
   r(x-1,y-3,2,5,cream)
  }
  for(let j=12;j<route.length;j+=7){
   const [x,y]=route[j];r(x-2,y-1,5,3,ink);r(x-1,y-1,3,2,'#ffdc74')
  }
  g.restore();climate(t,weather)
 }
 function room(i,p,t){
  if(i===5&&inland.has(p)&&Sprites95.draw(g,'hall3',0,19)){stable(t,p);return}
  if(i===6){
   sky(t,p,79);r(0,79,320,35,'#ba8961')
   for(const x of [0,213])for(let j=0;j<10;j++)for(let a=0;a<8;a++){
    const u=x+a*14-(j%2)*6
    r(u,28+j*7,14,7,ink);r(u+1,29+j*7,13,6,j%2?'#7b7477':'#948989');r(u+1,29+j*7,11,1,'#cdaf87')
   }
   for(const x of [96,209]){r(x,19,15,80,ink);r(x+2,19,11,76,wood);r(x+3,19,2,75,gold)}
   for(const x of [70,249])indoor(x,92,1,t,false,x<160?1:-1,0,true,7)
   r(0,19,320,13,wood);r(0,28,320,3,ink);return
  }
  if(i===7&&Sprites95.draw(g,'hall1',0,19)){
   for(const x of [56,262]){
    pennant(x,85,t,'#963334')
    indoor(x-20,89,2,t,false,1,1,true,1)
    trestle(x-18,99);ledger(x-20,84,t)
   }
   return
  }
  if(backdrop(i,p))return
  r(0,0,320,114,'#61342e')
  for(let x=0;x<320;x+=40){
   r(x,20,37,72,'#a75831');r(x,21,2,72,'#da8545')
   for(let y of [28,47,66]){
    r(x+4,y,29,16,ink)
    for(let j=0;j<6;j++){
     let h=4+Math.floor(noise(x+y+j+i)*10)
     r(x+6+j*4,y+15-h,3,h,[gold,cream,dye[(i+p)%6],wood][(x+y+j)%4])
    }
   }
  }
  r(96,23,128,60,'#ffcc7a')
  for(let j=0;j<128;j+=6)r(96+j,23,1,60,wood)
  for(let j=0;j<60;j+=9)r(96,23+j,128,1,wood)
  for(let x of [42,266]){
   r(x,20,2,23,ink);r(x-6,36,14,23,ink);r(x-8,38,18,18,red);r(x-5,39,11,16,gold);r(x-3,40,6,13,cream)
  }
  r(0,92,320,22,wood);r(0,93,320,3,gold)
  for(let x=0;x<320;x+=32)r(x,97,1,16,ink)
  if(i===5)ship(219,99,t,1,p)
  else if([0,3,4,10].includes(i))for(let x of [60,71,82,220,231])crate(x,87)
  else {r(196,86,42,10,cream);r(216,86,1,10,wood);for(let j=0;j<8;j++)r(199+j*5,88,2,6,wood)}
 }
 function title(t){
  const gradient=(a,b,u)=>{
   let val='#'
   for(let i=0;i<6;i+=2)val+=Math.round(parseInt(a.slice(i,i+2),16)*(1-u)+parseInt(b.slice(i,i+2),16)*u).toString(16).padStart(2,'0')
   return val
  }
  const sky=['294770','56729b','9e99af','edac89','ffce91','ffe5a8']
  for(let y=0;y<112;y++){
   const band=Math.floor(y/23)
   r(0,y,320,1,gradient(sky[band],sky[band+1],Math.floor(y%23/2)*2/23))
  }
  for(let y=-20;y<=20;y++){
   const w=Math.sqrt(420-y*y)
   r(181-w,82+y,Math.floor(2*w),1,y>8?'#fff3ac':'#fffce0')
  }
  for(let i=0;i<48;i++){
   const x=(noise(i)*405+t/610)%405-68,y=5+noise(i+47)*86
   for(let j=0;j<6;j++){
    let u=x+j*6,h=3+Math.floor(noise(i*4+j)*5)
    r(u,y-h/2,9,h,y<35?'#8189ac':'#f2b194')
    r(u,y+h/2,13,1,'#ffdfaa')
   }
  }
  for(let layer=0;layer<4;layer++)for(let x=0;x<320;x++){
   const rise=12+6*Math.sin(x/11+layer)+10*Math.sin(x/37+layer*3)+Math.abs(x-182)*.26
   const y=Math.floor(111-(1-layer*.21)*rise+noise(x+layer)*3)
   r(x,y,1,114-y,['#b47f85','#805977','#514869','#303c58'][layer])
   if(layer>1&&noise(x)>.6)r(x,y-3,1,5,'#414362')
  }
  for(let j=0;j<13;j++){
   let x=12*j,y=95+noise(j)*14
   r(x,y,15,13,'#543741')
   for(let k=0;k<3;k++)r(x+2+k*4,y+2,2,4,gold)
   r(x-2,y-2,19,3,ink);r(x+1,y-4,13,2,'#35435c')
  }
  for(let j=0;j<3;j++){
   r(98-j*4,77+12*j,23+8*j,14,'#873e34')
   for(let x=103-j*4;x<119+j*4;x+=4)r(x,79+12*j,2,9,'#fbb968')
   roof(109,78+12*j,18+5*j,false)
  }
  for(let j=0;j<30;j++)tree(4*j,116-noise(j)*6,0)
  for(let y=110;y<240;y++)r(0,y,320,1,gradient('527c93','112c48',Math.min(1,(y-110)/105)))
  for(let i=0;i<930;i++){
   const x=noise(i*2)*320,y=110+noise(i*2+1)*126
   r(x+Math.sin(t/730+i)*3,y,2+i%9,1,Math.abs(x-181)<(y-90)*.51+noise(i)*18?['#f5c68c','#fff2a4','#ec9272'][i%3]:['#54859b','#315577','#6596a2'][i%3])
  }
  for(let i=0;i<6;i++){
   const x=135+Math.sin(t/6700+i)*25,y=35+i*4+Math.sin(t/500+i)*2,d=2*Math.cos(t/160+i)
   line(x-4,y-d,x,y,ink);line(x,y,x+4,y-d,ink)
  }
  ship(158+Math.sin(t/3300)*9,130,t,.74,2)
  for(let i=0;i<35;i++)r(178+noise(i)*119,146+noise(i+2)*14,5+i%6,1,'#162940')
  for(let i=0;i<10;i++)tree(i*14,204-i*3,0)
  for(let i=0;i<6;i++)tree(11*i,228-i*6,0)
  roof(20,231,43,false);r(0,232,60,9,wood)
  for(let x=0;x<60;x+=7)r(x,233,5,7,gold)
 }
 function moonPier(t,p,cove,s){
  const pool='#153757'
  r(0,0,320,240,'#101630')
  for(let j=0;j<5;j++)r(0,38+j*12,320,12,['#151e40','#202955','#313660','#52476c','#88576a'][j])
  for(let i=0;i<68;i++)r(noise(i+p)*320,20+noise(i+3)*50,1,1,i%4?'#818fc8':cream)
  for(let j=-12;j<=12;j++){const w=Math.sqrt(144-j*j)|0;r(234-w,49+j,2*w+1,1,j>5?'#ffcd8a':'#ffedc4')}
  for(let j=0;j<3;j++)for(let x=0;x<320;x++){
   const y=Math.round(80+j*7-7*Math.sin(x/32+p+j*2)-3*Math.cos(x/9+j)-noise(x)*3)
   r(x,y,1,102-y,['#413c61','#232949','#151d37'][j])
  }
  r(0,99,320,100,pool)
  for(let j=0;j<390;j++){
   const y=noise(j+8)*85,x=(noise(j)*349+t/(85+j%30))%349-20
   r(x,99+y,j%11+2,1,Math.abs(x-230)<10+y/4?[gold,'#b77b67',cream][j%3]:j%3?'#1b4664':'#316383')
  }
  if(cove!=null){
   const tint=['#274553','#372f50','#273449','#1d3d41','#345061'][cove]
   for(let j=0;j<95;j++){
    const h=Math.max(1,Math.floor((95-j)*.65+4*Math.sin(j*.3+cove)+noise(j)*4))
    r(319-j,108-h,1,h,'#0c182c');r(319-j,108-h,1,3,tint)
    if(j%3===0)r(319-j,109,1,noise(j)*8|0,'#0d2031')
   }
   if(cove===0||cove===3)for(let j=0;j<36;j++){
    const x=269+Math.floor(noise(j)*52),h=10+Math.floor(noise(j+4)*26)
    line(x,86,x-3,86-h,tint)
    if(cove===0)r(x-4,84-h,2,5,'#bf8c57')
    else for(let k=0;k<14;k++)r(x-3-(k>>1),86-h+k,k+1,1,'#0f2131')
   }
   if(cove===4)for(let j=0;j<90;j++)r(2+noise(j)*315,22+(noise(j+91)*119+t/65)%119,2,1,'#d4e3ef')
   r(0,138,320,12,'#0c1c3540')
  }
  ship(264,133,t,.9,2,true)
  for(let j=0;j<8;j++){
   r(0,123+5*j,173+5*j,5,ink);r(0,123+5*j,172+5*j,4,'#583537')
   r(0,123+5*j,171+5*j,1,'#a86945')
   for(let x=j%2*18;x<170;x+=37)r(x,123+5*j,1,4,ink)
  }
  for(let x=4;x<=164;x+=40){r(x,115,5,15,ink);r(x,115,5,2,gold)}
  r(0,63,84,67,ink)
  for(let x=0;x<80;x+=5){r(x,70,4,56,wood);r(x,81,3,24,'#ef8b41')}
  for(let j=0;j<6;j++)r(0,80+j*5,81,1,ink)
  roof(31,71,61,false)
  for(let j=0;j<3;j++)bale(12+j*16,125)
  bale(20,117);crate(61,119);crate(67,128)
  person(112,137,2,t,false,1,0,true,6)
  person(150,142,0,t,false,-1,0,false,null,s&&Voyage.season(s),s,t%3800<500?'greet':'')
  for(const x of [88,179]){
   r(x,85,3,64,ink);r(x-2,85,15,2,wood)
   const u=x+9+Math.round(Math.sin(t/450+x))
   line(x+9,86,u,93,ink)
   r(u-8,90,17,22,'#f78b3324');r(u-5,92,11,16,ink);r(u-4,93,9,14,red)
   r(u-3,94,6,11,gold);r(u-2,95,3,9,cream);r(u-4,99,9,1,'#b14d33')
   r(u,108,1,6,gold)
  }
 }
 function shoreVisit(t,id,spot,found,s){
  const type=Voyage.sites[id][4],snow=id===5
  sky(t,id+1,67);sea(t,67,104)
  for(let x=0;x<320;x++){
   const y=99+Math.floor(6*Math.sin((x+id*40)/33)+Math.sin(x/8)*2)
   r(x,y,1,160-y,snow?'#b4cad7':'#ce8d54')
   r(x,y+4,1,156-y,snow?'#e9f4fa':'#edbc74')
   r(x,y-2+Math.round(Math.sin(t/440+x/31)*2),1,2,'#fbf0ce')
  }
  for(let j=0;j<540;j++)r(noise(j)*320,111+noise(j+7)*44,1+j%4,1,j%3?'#68372f42':'#fffbd682')
  function rock(x,y,w,h){
   for(let u=-w;u<w;u++){
    const a=Math.round(h*(1-Math.abs(u/w)**2)+noise(u)*3)
    r(x+u,y-a,1,a,ink);r(x+u,y-a+1,1,a-2,u<-w/3?'#9f9486':u>w/3?'#444259':'#666073')
    r(x+u,y-a+1,1,2,'#c4b49a')
   }
  }
  for(const d of [0,1])for(let j=0;j<7;j++)rock(d?320-j*7:j*7,110-j,14,10+noise(j+id)*25)
  if(type==='난파선'){
   g.save();g.translate(168,106);g.rotate(-.12)
   for(let j=0;j<9;j++){
    const w=79-j*4
    r(-w,-30+j*4,w*2,4,ink);r(-w+1,-30+j*4,w*2-2,3,j%2?'#86432c':'#ab6037')
    r(-w+2,-30+j*4,w*2-4,1,'#e59755')
    for(let x=-w+12;x<w;x+=22)r(x,-29+j*4,2,2,ink)
   }
   for(const a of [-54,-28,18,39]){r(a,-40,5,36,ink);r(a+1,-40,2,34,wood)}
   for(let j=0;j<6;j++)line(-4+j,-30,-17+j,-79,j<2?ink:wood)
   line(-14,-77,41,-35,ink);line(-14,-77,-52,-36,ink)
   for(let x=0;x<35;x++)r(-10+x,-72+x,1,26-x*.45+noise(x)*4,id===4?'#c14e35':'#f1ce95')
   g.restore()
   crate(107,104);crate(116,100);bale(180,108)
  }else if(type==='유적'){
   for(let j=0;j<5;j++)for(let k=0;k<9;k++){
    const x=89+k*16+(j%2)*5,y=107-j*6
    if(j>noise(k+id)*5)continue
    r(x,y,16,6,ink);r(x+1,y,14,5,'#939085');r(x+1,y,14,1,'#dbce98')
   }
   for(const a of [129,184]){r(a,55,8,40,ink);r(a+1,56,4,35,wood)}
   roof(160,61,50,false);r(156,62,5,10,ink)
   for(let j=0;j<12;j++)r(151-(j>>2),70+j,15+(j>>2)*2,1,j%4?'#47776a':gold)
  }else{
   for(let j=0;j<6;j++)rock(62+39*j,104,21,17+noise(j+id)*40)
   if(type==='명승')for(let j=0;j<20;j++){
    const x=137+j
    r(x,63+Math.abs(10-j),1,45-Math.abs(10-j),'#61b6c8')
    r(x,78+(t/50+noise(j)*20)%21,1,8,'#d6f3ef')
   }
   if(type==='보물섬'||found){crate(146,112);crate(157,112)}
  }
  for(const x of [9,32,294,314])tree(x,115+Math.floor(noise(x)*22),id,snow?3:0)
  for(const x of [55,160,265]){
   r(x-2,117,3,15,wood);r(x-7,111,13,10,ink);r(x-6,112,11,8,cream)
   r(x-3,115,6,2,wood)
  }
  if(id===0){
   for(let j=0;j<5;j++){
    r(45+j,106-j,19-j*2,6,wood);r(46+j,106-j,16-j*2,1,gold)
   }
   for(let k=0;k<6;k++)line(143+k,105,173+k,90,k?wood:ink)
   for(let k=0;k<5;k++)line(170+k,85,177+k,102,k?wood:ink)
   for(let j=0;j<11;j++)r(247+j,103-j,30-j*2,1,j%3?cream:gold)
  }
  if(found){r(145,100,28,15,ink);r(147,102,24,11,wood);r(146,104,26,2,gold);r(156,104,5,5,cream)}
  person([55,160,265][spot]+16,144,0,t,false,-1,0,false,null,s&&Voyage.season(s),s,found?'found':'inspect')
 }
 return {shoreVisit,moonPier,c,r,line,sky,sea,ship,person,town,overview,hall,room,title,noise}
})()
