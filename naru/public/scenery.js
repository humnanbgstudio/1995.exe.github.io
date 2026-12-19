// Textures are baked once per zone. Only small accents animate.
function easternPass(){
 rampart(342,248,128,248)
 for(let i=0;i<5;i++)box(336+4*i,240,140-i*8,100,'#1a142322')
 for(const x of [338,459]){
  for(const y of [224,305]){
   bevel(x,y,13,46,'#873f30','#e2a65b',D)
   stone(x-4,y+39,21,11)
   lamp(x+5,y)
  }
 }
 scenery(20,274,108,264,234,344,()=>{
  for(const x of [343,457])wood(x,210,12,128)
  watch(310,300,192,'')
  roof(294,142,224,60,false)
  for(let i=0;i<5;i++)bevel(326+i*36,247,17,22,'#592c1d','#a56941',D)
  bevel(376,219,60,22,'#281a22',G,D);txt(406,235,'동 문',G,15,true)
  for(const x of [321,478])lamp(x,253)
 })
 scenery(20,314,310,180,220,522,()=>rampart(342,521,128,181))
 for(let x=505;x<W;x+=2){
  const y=269+Math.round(Math.sin(x/54)*6)
  box(x,y-rand(8),2,52+rand(15),'#c69659')
  speck(x,y,2,54,14,['#a27851','#d6b477','#be8847'])
 }
 for(const x of [277,503])wood(x,188,4,74)
}
function splinter(x,y,r,ore){
 const top=ore?'#867b90':'#897767',mid=ore?'#5d5368':'#61554d'
 const crest=rand(7),cut=rand(4),peak=rand(r)-r/2
 for(let i=0;i<r*2;i++){
  const u=i-r
  const a=y-r+Math.floor(Math.abs(u-peak)*.42+Math.max(0,Math.abs(u)-r*.61)*1.21)+Math.floor(i/5)%2
  const b=y+Math.floor(r*.6-Math.abs(u-cut)*.36-Math.max(0,Math.abs(u)-r*.66)*.8)
  if(b-a<1)continue
  const edge=Math.min(b-1,a+Math.max(1,Math.floor((r-Math.abs(u+crest))*.78)))
  box(x+u,a,1,b-a+2,'#211d29')
  if(i<1||i>=r*2-1)continue
  box(x+u,a+1,1,b-a-2,u>r*.35?'#39313f':mid)
  box(x+u,a+1,1,edge-a,top)
  if(i<r)dot(x+u,a+1,'#b1a19d')
  if(rand(3)===0)dot(x+u,edge+rand(5),'#3b3447')
 }
 line(x-4,y-4,x-2,y+1,D);line(x-2,y+1,x-5,y+4,D)
 if(ore&&r>12){
  for(let i=0;i<15;i++){
   const u=x-10+i,v=y-2-Math.floor(i*.52)+rand(3)
   box(u,v,1,rand(4)+1,'#49818f');dot(u,v,i%4?'#b5d4c9':'#ebedd3')
  }
 }
}
function mine(){
 for(let x=0;x<W;x+=3){
  const y=222+Math.round(Math.max(0,Math.abs(440-x)-62)*.23)
  if(x%12===0)wood(x,y-27,7,36)
  for(const n of [-19,0]){
   box(x,y+n,3,5,'#332532');box(x,y+n,3,2,'#afa291')
   if(x%12===0)dot(x+2,y+n,D)
  }
 }
 for(const x of [84,335,554]){
  for(const a of [x,x+103]){
   wood(a,31,13,99);stone(a-4,123,21,10)
   for(let j=0;j<7;j++)line(a+j,75,a+j+(a===x?34:-34),42,j<2?D:'#895334')
  }
  wood(x-7,25,127,16);lamp(x+49,37)
 }
 for(const x of [152,491,718]){
  const y=x===491?314:365
  disk(x,y,35,9,'#37344a');disk(x,y-2,31,7,'#355265')
  speck(x-25,y-6,46,8,34,['#6f8990','#305260'])
  for(let i=0;i<4;i++)splinter(x+25+rand(19),y+rand(15),5+rand(7),false)
  for(let i=0;i<3;i++)line(x-48+i,y-15,x-27+i,y+5,i?'#c5875d':D)
  line(x-55,y-9,x-40,y-22,P);line(x-56,y-9,x-41,y-22,D)
  disk(x-12,y+14,6,5,'#cbb789');box(x-15,y+16,7,5,'#b49b71')
  for(let i of [-16,-11])box(x+i,y+13,3,3,D)
 }
 for(let i=0;i<9;i++)splinter(571+rand(80),77+rand(52),11+rand(10),true)
 wood(556,90,102,9)
}
function oreCart(w){
 for(let i=0;i<15;i++)splinter(21+rand(w-42),-47+rand(8),6+rand(7),i%2)
 for(let i=0;i<4;i++)wood(6+i*2,-44+i*7,w-12-i*4,7)
 for(const a of [13,w-20]){
  bevel(a,-44,6,30,'#50505b','#8f8881',D)
  for(const y of [-39,-23])dot(a+2,y,P)
 }
 wood(4,-16,w-8,6)
 for(const x of [22,w-22]){
  disk(x,-9,10,10,D);disk(x,-9,8,8,'#67616d');disk(x,-9,6,6,'#28202e')
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)line(x,-9,x+6*i,-9+j*6,'#988173')
  bevel(x-2,-11,5,5,B,G,D)
 }
}
function stallProps(w,type){
 if(type==='herb'){
  for(let j=0;j<3;j++)for(let i=0;i<7;i++){
   bevel(i*14,-43+j*11,14,11,'#663721','#d49553',D);box(i*14+5,-38+j*11,4,2,G)
  }
  for(let i=0;i<35;i++)line(12+i*2,-4,8+i*2+rand(9),-11-rand(10),pick(['#577334','#adc45a','#e8c477']))
 }else if(type==='fish'){
  for(let i=0;i<7;i++){
   line(i*6,-28,i*6+18,-7,'#bea47f');line(i*6+18,-28,i*6,-7,'#bea47f')
  }
  jar(w-9,5,13);disk(w-9,-12,10,3,'#679aa1')
 }else if(type==='silk'){
  for(let i=0;i<5;i++)bevel(14+i*13,-9,13,9,['#e8b971','#a23339','#648b83','#995695','#efd8a1'][i],P,D)
 }else{
  crate(6,7)
  wood(w-19,-48,3,41);line(w-42,-38,w-3,-40,G)
  for(const x of [w-38,w-7]){
   line(x,-38,x-6,-28,G);line(x,-38,x+6,-28,G);box(x-7,-28,15,3,B)
  }
 }
}
function meadowTrim(){
 for(let i=0;i<1290;i++){
  const x=rand(W),y=rand(H)
  if(Math.abs(y-212-Math.sin(x*.012)*15)<45){
   box(x,y,2+rand(4),1,pick(['#9e744b88','#e5bf76','#b98857']))
  }else{
   for(let j=-1;j<2;j++)line(x,y,x+3*j,y-rand(6),pick(['#576f35','#96aa55','#6f843f']))
   if(i%7===0){box(x-1,y-5,3,2,pick(['#ffe4d1','#cb95bc','#e8bd54']));dot(x,y-6,P)}
  }
 }
 for(const a of [164,302,365,607])for(let i=0;i<13;i++){
  const x=a+rand(27),y=324+rand(14)
  line(x,y,x+4,y-18,'#757937');line(x+4,y-18,x+9,y-22,P)
 }
}
function breeze(z,ms){
 const beat=Math.floor(ms/200)
 if(z===20)for(const x of [277,503])for(let y=0;y<41;y++){
  const u=x+3+Math.round(2*Math.sin(beat+y*.2))
  box(u,189+y,20-(y>30?y-30:0),1,'#9d3328');dot(u+2,189+y,G)
 }
 if(z===1){
  for(let i=0;i<38;i++)box(343+i%4*5,(beat*2+i*43)%480,4,1,'#ace7d678')
  for(let i=0;i<50;i++){
   const x=i*107%775,y=i*59%137+315
   line(x,y,x+Math.round(Math.sin(beat+i)*3),y-5,'#bac66a')
  }
  for(const [x,y] of fieldGrove)for(let i=0;i<5;i++)box(x*28-6+i*8+beat%2,y*27-34-i%3*6,3,1,'#9aa554')
 }
 if(z===6)box(576+beat%12,196,9,1,'#93bcc0')
 if(z===31||z===7||z===26)for(const x of z===31?[133,384,603]:[467]){
  const y=z===31?54:105
  if(z===31||z===7)for(let i=-3;i<=3;i++)box(x+i,y-(i+beat*3+13)%7,1,8,i%2?G:'#ed6330')
  for(let i=0;i<5;i++)disk(x+Math.round(Math.sin(i+beat)*3),y-9-(beat*2+8*i)%40,3+i,2+i,'#efe1ca47')
 }
}
