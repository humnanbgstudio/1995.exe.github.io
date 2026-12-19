// Foot positions are in world pixels. Cache each prop separately for depth sorting.
function prop(z,x,y,draw,w=96,h=90){
 shade(x,y,Math.min(w/3,29),5)
 scenery(z,x-w/2,y-h,w,h+8,y,()=>{c.translate(x,y);draw()})
}
function crate(x,y,broken=false){
 bevel(x-13,y-20,26,21,'#75412a','#d79450',D)
 for(let i=-11;i<13;i+=6)bevel(x+i,y-19,6,19,'#915531','#bf7842','#482525')
 for(const v of [-20,-4])wood(x-14,y+v,28,4)
 for(let i=0;i<4;i++)line(x-11,y-4-i,x+10,y-15-i,i===0?D:'#d49250')
 if(broken){
  box(x-9,y-21,17,8,D)
  for(let i=0;i<6;i++)box(x-9+3*i,y-13-rand(7),2,8,'#9c633b')
  wood(x+8,y-1,20,3)
 }
}
function sack(x,y){
 disk(x,y-9,11,10,'#462720');disk(x,y-10,10,9,'#a16a37')
 disk(x-2,y-12,8,7,'#ce9f5d');disk(x-4,y-13,5,5,'#e8bd7c')
 for(let i=-4;i<=4;i+=2)line(x+i,y-22,x+Math.round(i/2),y-16,'#f0ca87')
 box(x-4,y-19,9,2,'#653820')
 for(let i=0;i<13;i++)dot(x+rand(14)-7,y-14+rand(11),'#90512c')
}
function anvil(){
 wood(-10,-14,20,15)
 for(const [y,w] of [[-16,12],[-19,8],[-22,6],[-25,11],[-28,15]])
  bevel(-w,y,w*2,4,'#504654','#9e9890',D)
 for(let i=0;i<6;i++)box(14,-28+i,10-i,1,i?'#625967':P)
 box(-9,-29,16,2,'#ff7629');box(-7,-29,10,1,G)
}
function rack(){
 for(let i of [-26,22])wood(i,-29,5,30)
 for(let i of [-22,-7])wood(-28,i,56,5)
 for(let i=-20;i<=20;i+=10){
  box(i-2,-42,5,36,D);box(i-1,-42,2,25,'#ccd3ce');box(i+1,-39,1,22,'#8299a4')
  box(i-4,-18,9,3,'#da9e50');box(i,-15,1,8,'#bc5136')
 }
}
function streets(z){
 if(z===0){
  foreground.set(0,[])
  return layer(420,357,()=>{
   c.drawImage(village(),0,0)
   for(let y=292;y<357;y++){
    const start=305+Math.floor((292-y)*.6)
    box(start,y,420-start,1,y<298?'#766247':'#466c72')
    for(let i=0;i<4;i++)box(start+rand(124),y,2+rand(12),1,pick(['#79a49a','#324e59','#c1bd8c']))
   }
   for(let j=0;j<6;j++)wood(294+j*11,295,11,28)
   for(let x of [302,354])wood(x,302,6,22)
   for(let x=9;x<=73;x+=13)wood(x,279,5,19)
   wood(6,285,76,4)
   prop(0,374,277,()=>{jar(-9,0,9);jar(8,-4,7)})
  })
 }
 if(z===6||z===7){
  for(let j=0;j<92;j++){
   const x=rand(W),y=98+rand(378)
   disk(x,y,9+rand(38),4+rand(10),pick(['#8d452326','#fad37e25','#6c50261a']))
   for(let i=0;i<12;i++)box(x+rand(40)-20,y+rand(12)-6,rand(4),1,'#51322142')
  }
  for(let x=0;x<W;x+=10)for(let j of [254,315]){
   const y=j+rand(13)-6
   if(x<360||x>450)box(x,y,10,rand(7),'#ae8250')
  }
  for(let x of [237,553])for(let y=347;y<481;y+=18){
   if(z===6)stone(x+Math.floor(Math.sin(y/22)*5),y,28,17)
   else for(let d of [-8,8])box(x+d,y,3,17,'#71432967')
  }
 }
 if(z===6){
  for(const x of [142,660]){
   streetTree(z,x,202,false);streetTree(z,x-34,415,true)
   prop(z,x,222,()=>{for(let i of [-19,15])wood(i,-10,4,10);wood(-23,-14,46,8)})
   if(x<300)prop(z,x,355,()=>stall(0,0),152)
   prop(z,x+48,369,()=>{crate(0,-5);for(let i=0;i<18;i++)disk(rand(20)-10,-24-rand(5),3,3,pick(['#eb9c33','#b04027','#7d9a35']))})
  }
  for(let x of [316,494])for(let y of [242,375]){
   prop(z,x,y,()=>{stone(-10,-5,20,6);stone(-4,-22,8,17);stone(-9,-24,18,4);bevel(-7,-35,14,11,G,B,D);for(let i=0;i<6;i++)box(-7-i,-41+i,15+2*i,1,i===0?'#9c9c88':'#393748')})
  }
  prop(z,583,245,()=>{disk(0,-7,21,11,'#544645');disk(0,-11,21,10,'#c0a784');disk(0,-12,16,7,'#27404c');box(-11,-13,10,1,'#7aafa7');for(let x of [-18,15])wood(x,-43,4,34);wood(-20,-45,41,4);box(0,-41,1,27,B);wood(-4,-21,9,8)})
 }else if(z===7){
  for(const x of [309,518]){
   prop(z,x,231,rack)
   if(x<400)prop(z,x,366,()=>{for(let j=0;j<3;j++)for(let i=0;i<5-j;i++){
    const u=i*10-22+5*j,v=-j*8
    wood(u,v-12,10,14);disk(u+5,v-2,5,4,D);disk(u+5,v-2,4,3,'#cf985e');dot(u+5,v-2,B)
   }})
  }
  prop(z,504,349,()=>{
   crate(16,-4,true)
   for(let j=0;j<38;j++)disk(rand(39)-27,-rand(14),4,3,pick(['#33242b','#4a393c','#211d23']))
   line(-23,-17,-10,-8,'#bdc2ac');line(-21,-19,-25,-13,G)
  })
  prop(z,593,222,anvil)
  prop(z,213,355,()=>{wood(-30,-23,60,18);for(let i=0;i<32;i++){let x=rand(51)-25,y=-22-rand(11);disk(x,y,5,4,D);disk(x,y-1,4,3,pick(['#686272','#827880','#48434d']));box(x-2,y-3,3,1,'#bdac91')}
   for(let x of [-19,18]){disk(x,-8,11,10,D);disk(x,-8,9,8,'#9c6439');disk(x,-8,6,6,B);disk(x,-8,2,2,G)}
   wood(28,-17,18,4)})
  prop(z,209,235,()=>{crate(-12,-3);sack(12,0)})
  prop(z,106,451,()=>{crate(0,0,true);jar(19,0,8)})
  prop(z,644,447,()=>{wood(-32,-28,63,29);wood(-28,-49,6,23);wood(21,-49,6,23)
   for(let j=0;j<9;j++)wood(-37+j,-56+j,75-j*2,3)
   box(-12,-25,20,26,D);jar(27,0,7)})
 }else if(z>=10&&z<=12){
  for(let x of [264,541])prop(z,x,201,()=>{
   wood(-21,-58,42,54)
   for(let j=0;j<3;j++){
    for(let i=-13;i<=13;i+=13)if(z===11)icon('철광석',i,-14-j*17);else jar(i,-9-j*17,z===10?6:4)
    wood(-21,-9-j*17,43,4)
   }
  })
  if(z===10)prop(z,282,375,()=>{wood(-27,-16,56,17);jar(12,-18,8);jar(-14,-17,6);sack(24,2)})
  if(z===11)prop(z,451,278,anvil)
  if(z===12)for(let x of [257,552])prop(z,x,371,()=>{wood(-16,-50,33,5);for(let i of [-12,0,12])icon('약초',i,-38)})
 }
}
function grainStore(z){
 const inner=z===24
 seed=inner?715:371
 box(0,0,W,H,'#362128')
 for(let y=65;y<494;y+=13){
  for(let x=-rand(100);x<W;x+=103){
   bevel(x,y,103,13,pick(['#815133','#734330','#845535','#754934']),'#a97749','#482626')
   for(let i=0;i<16;i++)box(x+rand(83),y+rand(10)+1,rand(20),1,pick(['#2e192a38','#d5a46033']))
   for(let i of [4,98])box(x+i,y+5,2,2,'#422629')
  }
 }
 for(let j=0;j<54;j++){
  const x=rand(W),y=rand(H)
  disk(x,y,20+rand(23),8+rand(6),'#34162229')
  for(let i=0;i<32;i++)box(x+rand(36)-18,y+rand(13)-7,2,1,pick(['#e7c37b','#bd8e4e','#fddea7']))
 }
 for(let i=0;i<W;i+=23)wood(i,3,23,81)
 for(let x=0;x<W;x+=109){wood(x,0,12,86);if(x%218===0)lamp(x+5,56)}
 for(let i of [5,77])wood(0,i,W,7)
 for(let x of [0,780])for(let y of [80,312])wood(x,y,31,172)
 for(let x of (inner?[83,151,265,534,597,692]:[85,212,282,507,682])){
  prop(z,x,86,()=>{crate(-15,-8,inner);sack(10,-12);if(x%2)sack(-2,0)})
 }
 for(const [x,y] of (inner?[[235,230],[467,323],[590,155]]:[[91,207],[320,331],[646,264]])){
  disk(x,y,9,6,D);disk(x,y+2,13,3,'#482729')
  for(let j=0;j<36;j++)box(x+rand(46)-23,y+rand(14),2,1,pick(['#d99a46','#d7bc79']))
 }
 if(inner){
  box(0,0,W,H,'#23162766')
  for(const [x,y] of [[287,146],[513,381],[132,251],[467,255]]){
   for(let r=5;r>0;r--)disk(x,y,r*17,r*10,'#ffbb5515')
   prop(z,x,y,()=>{wood(-4,-37,9,38);lamp(0,-28)})
  }
 }else{
  for(let x of [100,354,640])for(let i=0;i<88;i++)box(x-i,86+i,54,1,'#ffe69d29')
 }
 for(let x=1;x<=27;x++)for(let y=3;y<=17;y++)if(!walkable[z].has(x*100+y)){
  prop(z,14+x*28,22+y*27,()=>{
   if(inner){
    if(x===9||x===18||x===13)crate(0,0,y%3!==0)
    else {sack(-7,-9);sack(7,-8);if((x+y)%2)sack(0,0)}
   }else if(x===9||x===19){
    wood(-13,-39,26,40);wood(-14,-37,28,5);wood(-14,-8,28,6)
    if((x+y)%7===0)lamp(0,-29)
   }else if(x===5&&y===12){
    for(let i=0;i<4;i++)wood(-12,-10+i*3,32,3)
    for(let i of [-9,12])wood(i,-14,5,20)
   }else if((x+y)%3) {sack(-7,-9);sack(7,-8);sack(-1,0)}
   else crate(0,0,true)
  })
 }
 for(let x of [159,456,684])prop(z,x,501,()=>{crate(-17,-2);crate(10,0,true);sack(-6,-19)})
 if(inner)prop(z,406,80,()=>{wood(-32,-20,64,21);lamp(-27,-16);lamp(26,-16)})
 for(let i=0;i<7;i++)bevel(377+i,466-i*5,58-2*i,6,'#58342b','#c69160',D)
}
// Non-blocking local scenery actors. Only server residents handle quests and trade.
const routines={
 0:[[129,197,70,197,1,'물때가 좋군.'],[249,146,249,183,2,'한 그릇 더!']],
 6:[[184,302,327,302,3,'순찰 중이오.'],[551,246,514,246,2,'물 길러 왔어요.'],[147,329,199,329,4,'홍시 한 바구니!'],[475,409,548,409,1,'종소리 들었소?'],[650,317,717,317,0,'갓 따온 밤이오.']],
 7:[[565,223,565,178,3,'달군 쇠를 쳐야지.'],[253,356,253,401,2,'광석이 왔소.'],[403,340,479,340,1,'칼날 좀 봅시다.']],
 10:[[332,319,331,280,4,'국물이 좋구려.'],[479,362,521,362,1,'쉬었다 가세.']],
 12:[[301,371,301,288,2,'약초를 말려야지.']]
}
function neighbors(z,ms){
 return (routines[z]||[]).map(([a,b,u,v,d,text],i)=>{
  const t=(ms+1927*i+317*z)%(10700+i*1279+z*75)
  const state=t<1800?'idle':t<4100?'walk':t<5300?'talk':t<7600?'return':'work'
  const f=Math.min(1,Math.max(0,Math.min(t-1800,7600-t)/2300))
  const x=Math.round(a+(u-a)*f),y=Math.round(b+(v-b)*f)
  const walk=state==='walk'||state==='return',work=state==='work'
  const face=walk?(a===u?(b<v?0:3):(a<u?2:1))^(state==='return'?3:0):z===7&&!i?2:0
  return {foot:y,paint(){
   const stroke=(t-7600)%960
   shade(x,y,9,3)
   traveler.draw(x,y,face,{...(walk?traveler.walk(Math.floor(t/310)%2,t%310/310,t%155):{}),weapon:0,take:work&&stroke<500?.35:0,wave:state==='talk'?1:0},[0,0,i+1,{cloth:d,body:i%2,ink:i%2}])
   if(z===7&&!i&&work){
    const lift=stroke<350?Math.round(stroke*.07):stroke<460?Math.round((460-stroke)*.22):0
    line(x+7,y-19,x+22,y-31-lift,D);line(x+8,y-19,x+23,y-31-lift,G)
    bevel(x+17,y-37-lift,12,8,'#585469',P,D)
    if(stroke>460&&stroke<640)for(let k=1;k<8;k++)box(x+25+k*2,y-30-(k*7)%11,2,1,G)
   }
   if(state==='talk'&&Math.abs(x-pos(me)[0])>48)txt(x,y-50,text,P,11,true,true)
  }}
 })
}
function undercroft(z){
 seed=2915+z
 const deep=z===25
 box(0,0,W,H,deep?'#1e1921':'#302732')
 for(let y=3;y<=17;y++)for(let x=1;x<=27;x++){
  if(!walkable[z].has(100*x+y))continue
  const u=14+x*28,v=22+y*27
  if(deep)disk(u,v-6,20+rand(4),18+rand(3),'#674539')
  box(u-14,v-20,28,27,deep?'#674539':'#605044')
 }
 for(let y=3;y<=17;y++)for(let x=1;x<=27;x++){
  const u=14+x*28,v=22+y*27
  if(!walkable[z].has(100*x+y)){
   if(deep)for(let i=0;i<5;i++){
    const a=u-14+rand(28),b=v-12+rand(17)
    disk(a,b,10,7,'#35232a');disk(a,b-4,8,5,'#4a3131');box(a-5,b-7,6,1,'#745044')
   }
   else{
    for(let i=0;i<3;i++)stone(u-14,v-20+i*9,28,9)
    box(u-14,v-20,28,27,'#251c32a0')
    line(u-9,v-20,u+4,v-9,D);line(u+4,v-9,u-3,v,D)
    if(y%4===0&&x%3===0)prop(z,u,v,()=>{wood(-7,-42,14,44);wood(-14,-43,28,6);lamp(0,-25)})
   }
   continue
  }
  for(let j=0;j<25;j++)box(u+rand(26)-13,v+rand(26)-20,rand(4),1,pick(['#28142159','#c8a67e45']))
  if(!deep&&rand(13)===1){disk(u,v-6,14,5,'#384048');box(u-9,v-8,8,1,'#7a8b86')}
  if(deep&&rand(9)===0){
   disk(u,v-4,10,5,'#906344');disk(u,v-5,9,4,D)
   for(let i of [-11,1]){line(u+i,v,u+i+7,v+4,P);disk(u+i,v,1,1,P);disk(u+i+7,v+4,1,1,P)}
  }
 }
 if(deep){
  for(const x of [387,559]){icon('철검',x,346);icon('두건',x+8,353)}
  prop(z,714,157,()=>{crate(0,0);bevel(-15,-23,30,9,'#982d21',G,D);box(-3,-17,6,6,G)})
 }else{
  for(const [x,y] of [[265,77],[515,300],[354,218],[514,78],[263,242]]){
   for(let i=0;i<=4;i++)line(x,y,x+i*9,y+36-i*9,'#d5cfc38c')
   for(let i=9;i<=36;i+=9)line(x+i,y,x,y+i,'#dfd5b670')
  }
 }
}
