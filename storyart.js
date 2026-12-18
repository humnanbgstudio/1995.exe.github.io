// Chapter illustrations drawn directly on the shared low-resolution canvas.
const WaterbirdArt=(()=>{
 const {c,r,line,sky,sea,ship,noise}=PortArt
 const g=c.getContext('2d'),ink='#241e2d',light='#ffdc96',red='#b93632'
 function oval(x,y,a,b,k){
  for(let j=-b;j<=b;j++){let w=Math.round(Math.sqrt(1-j*j/(b*b))*a);r(x-w,y+j,w*2+1,1,k)}
 }
 function face(){Folio.portrait(g,0,9,25)}
 function seal(x,y){
  r(x,y,17,17,red);r(x+2,y+2,13,13,light)
  for(let j=0;j<3;j++){r(x+3+j*4,y+3,2,10,red);r(x+3,y+3+j*4,10,1,red)}
  r(x+15,y+10,2,4,light)
 }
 function sack(x,y){
  oval(x,y,21,15,'#77482e');oval(x,y-2,20,14,'#e3ab60')
  for(let j=0;j<7;j++)r(x-16,y+j*3-11,31,1,'#be8548')
  for(let j of [-11,11])r(x+j,y-14,3,25,'#85512f')
  for(let j=0;j<10;j++)line(x+j*3-14,y-9,x+j*3-16,y-4,'#174e76')
 }
 function reef(t,q){
  sea(t,20,110)
  for(let i=0;i<4;i++){
   for(let j=0;j<3;j++){
    let x=90+i*60,y=43+j*32
    r(x-28,y-15,57,30,i===q.turn?light:'#47849b')
    r(x-26,y-13,53,26,i===q.turn?'#166c82':'#195775')
    if(Waterbird.rocks[i].includes(j)){
     oval(x,y+4,17,4,'#99decd')
     for(let n=-1;n<=1;n++){
      let u=x+n*8
      oval(u,y,6,8-3*Math.abs(n),ink);r(u-4,y-4,6,3,'#837887')
     }
    }else for(let z=0;z<7;z++)r(x-24+(t/45+z*13)%42,y-8+z*3,6,1,'#79cabb')
   }
  }
  ship(30+q.turn*60,55+q.lane*32,t,.75,1)
 }
 function memory(t){
  r(0,19,320,112,'#552e2c')
  for(let x=3;x<320;x+=40){
   r(x,24,35,78,ink);r(x+2,26,31,73,'#a45939')
   for(let y=30;y<96;y+=10)r(x+3,y,28,9,'#c98450')
   for(let n=0;n<3;n++)r(x+6+n*10,26,1,73,'#83432e')
  }
  r(0,85,320,46,'#5e382a')
  for(let i=0;i<7;i++)r(0,86+i*7,320,6,'#88422f')
  r(90,103,143,20,ink);r(87,101,144,19,'#f4ce88')
  for(let j=0;j<8;j++)r(106+j*14,103,2,15,'#aa7652')
  line(150,102,167,119,ink);seal(194,102)
  r(250,108,37,5,ink);r(259,74,18,34,'#ffe0a6');r(273,74,4,34,'#cb935c')
  oval(268,72,6,13+Math.round(Math.sin(t/110)*2),'#e25930')
  oval(268,75,4,8,light);r(268,77,1,6,ink)
  for(let i=1;i<6;i++)oval(268,71,i*10,i*8,'#ffce6010')
  face(t)
  for(let j=0;j<9;j++){
   let x=125+Math.round(Math.sin(t/1600)*10)+j*4
   line(x,52+j*3,x+2,52+j*3,'#ffefaa')
  }
 }
 function stall(t){
  sky(t,8,76);sea(t,76,56)
  ship(46,96,t,1,2);ship(292,104,t,1,1)
  r(0,108,320,22,'#ba734c')
  for(let x of [85,254]){r(x,33,8,97,ink);r(x+2,34,4,96,'#98452e')}
  r(70,36,207,8,ink)
  for(let i=0;i<17;i++){
   let x=71+i*12,y=33+Math.floor(3*Math.sin(i/4))
   r(x,y,12,21,ink);r(x,y,12,19,i%2?'#b64232':'#ffe2a5')
   r(x+1,y+14,10,2,i%2?'#f49451':'#d7a269')
  }
  r(73,98,199,32,ink);r(75,100,195,30,'#743727')
  for(let x=75;x<267;x+=16)r(x,102,15,28,'#a95834')
  r(70,99,204,5,light)
  for(let x of [113,161,213,251])sack(x,88)
  sack(135,70);sack(230,70)
  r(162,58,42,37,ink);r(164,60,38,33,'#f7d99a')
  for(let i=0;i<3;i++){
   let x=((t/38+i*103)%410)-38
   PortArt.person(x,125,i+1,t,true,1,0,true)
  }
 }
 function convoy(t){
  sky(t,13,70);sea(t,70,60)
  ship(116,92,t,1,3);ship(54,116,t,2,2)
  line(140,91,169,102,light)
  ship(189,107,t,1,5)
  Folio.portrait(g,1,243,25)
 }
 function paint(kind,t,q){
  if(kind==='meeting'){convoy(t);face(t);return}
  if(kind==='fleet'||kind==='chase'){
   sky(t,12,59);sea(t,59,75)
   const chase=kind==='chase',swell=Math.sin(t/460)*2,slow=q.lead==='벼리'
   for(let i=0;i<26;i++)r((380+i*43-Math.floor(t/38)%320)%320,65+i*7%61,5+i%7,1,'#83c7c2')
   if(chase)ship(24+Math.sin(t/850)*13,84,t,1,4)
   const x=chase?114:80
   line(x+16,107+swell,215,95-swell,light)
   ship(x,112+swell,t,slow?1.5:2,2)
   ship(238,101-swell,t,slow?2:1.5,2)
   for(const [a,b] of [[x,112+swell],[238,101-swell]]){
    line(a,b-8,a,b-65,ink)
    for(let i=0;i<25;i++)r(a-i,b-65+Math.sin(i/4+t/220)*2,1,10-i%2,red)
    r(a-14,b-63,5,5,light)
   }
   return
  }
  if(kind==='convoy')return convoy(t)
  if(kind==='market')return stall(t)
  if(kind==='memory')return memory(t)
  if(kind==='audit')kind='proof'
  if(kind==='reef'){reef(t,q);return}
  if(['proof','ledger','sack','rope'].includes(kind)){
   for(let j=0;j<10;j++){
    r(0,20+j*12,320,12,ink);r(0,21+j*12,320,10,j%2?'#773e2e':'#86462e')
    for(let a=0;a<15;a++)r(noise(a+j)*310,23+j*12+a%7,17,1,'#6c3629')
   }
   if(kind==='proof'){
    for(let x of [14,165]){
     r(x+3,34,140,89,ink);r(x,31,140,89,'#dfab67');r(x+3,34,134,83,'#fbe2ae')
     r(x+8,50,124,1,'#a97151');seal(x+111,92)
    }
    return
   }
   r(125,40,151,81,ink);r(122,37,151,81,'#f1cb89')
   for(let j=0;j<12;j++){
    r(132+11*j,40,1,74,'#cd9364')
    for(let z=0;z<8;z++)r(135+j*11,44+z*8,Math.floor(noise(z+j)*6)+1,5,'#674238')
   }
   seal(248,93)
   if(kind==='sack'){sack(170,91);sack(209,86);sack(193,68)}
   if(kind==='rope'){
    for(let j=0;j<3;j++)for(let i=0;i<200;i++){
     const x=185+Math.cos(i/31.8)*42,y=79+Math.sin(i/15.9)*18
     r(x,y+j,4,4,j===0?ink:i%4?'#216993':'#78b4bd')
    }
    line(175,38,194,117,light);line(176,38,195,117,'white')
   }
   face(t);return
  }
  sky(t,1,82);sea(t,82,48,kind==='sunset')
  if(kind==='drift'){
   ship(64,117,t,1,1)
   let y=Math.floor(103+Math.sin(t/270)*2)
   oval(145,y,16,3,'#addada');oval(145,y-6,6,7,ink);r(144,y-8,6,7,'#ffb877')
   line(138,y,134,y-12,light);line(139,y,135,y-12,light)
   r(234,y-12,25,15,ink);r(236,y-10,21,12,'#be713a')
   r(236,y-6,21,2,ink);r(245,y-7,4,5,light)
  }else{
   ship(218+Math.floor(Math.sin(t/3200)*22),111,t,1.6,1,true)
   ship(125,94,t,1,3);face(t)
  }
 }
 return {paint,sack}
})()
