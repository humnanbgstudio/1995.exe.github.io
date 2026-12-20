// The title runs locally. Don't join the world until the player chooses to enter.
let titleOpen=true,titleHelp=false,choice=0,backdrop
function night(){
 const saved=seed
 seed=24931
 const sky=c.createLinearGradient(0,0,0,300)
 ;['#080e25','#122448','#335578','#637596','#dc9381'].forEach((v,i)=>sky.addColorStop(i/4,v))
 box(0,0,640,480,sky)
 for(let i=0;i<510;i++)dot(rand(640),rand(189),pick(['#ffffff80','#f7e4cd','#bbd3e5']))
 const glow=c.createRadialGradient(462,109,54,462,109,147)
 glow.addColorStop(0,'#b2e4f64d');glow.addColorStop(1,'#96dfff00')
 box(310,0,330,260,glow)
 disk(462,109,62,62,'#e8ca8d');disk(462,108,61,61,'#fff4cc')
 for(let i=0;i<74;i++){
  const x=rand(92)-46,y=rand(92)-46
  if(x*x+y*y<2300)disk(462+x,109+y,rand(11),rand(5),'#e3b98532')
 }
 for(let i=0;i<47;i++){
  const x=rand(640),y=130+rand(142)
  for(let j=0;j<6;j++)disk(x+rand(56),y+rand(8),8+rand(45),1+rand(3),'#dcdffc26')
 }
 for(let j=0;j<4;j++){
  let noise=0
  for(let x=0;x<640;x++){
   noise=noise*.89+rand(5)-2
   const ridge=Math.abs(x-453)/460
   const y=Math.round(213+j*21-56*ridge+Math.sin(x*.027+j*2)*16+Math.sin(x*.075+j)*6+noise)
   box(x,y,1,320-y,['#525980','#343f67','#242e50','#111e39'][j])
   if(j===3&&rand(3)===0)for(let k=0;k<10;k++)box(x-(k>>2),y-11+k,1+(k>>2)*2,3,'#111e39')
  }
 }
 const water=c.createLinearGradient(0,293,0,480)
 water.addColorStop(0,'#857d94');water.addColorStop(.28,'#253c60');water.addColorStop(1,'#10162e')
 box(0,293,640,187,water)
 for(let i=0;i<2400;i++){
  let x=rand(640),y=293+rand(187)
  box(x,y,rand(18),1,Math.abs(x-462)<rand(12+(y-293)/3)?'#ffcf8977':pick(['#10142d44','#ffc2bc33']))
 }
 // Lit hillside village and a watchtower
 for(let i=0;i<28;i++){
  let x=345+rand(222),y=263+rand(31)
  box(x,y-11,29,11,'#342239')
  for(let k=0;k<6;k++)box(x+2+4*k,y-9,2,7,rand(3)?'#ffb765':'#7d4438')
  for(let k=-18;k<=18;k++)box(x+14+k,y-19+Math.floor(Math.abs(k)*.4),1,9,'#181629')
 }
 c.save();c.translate(392,0)
 for(let j=0;j<3;j++){
  let w=54-10*j,y=285-34*j
  box(129-w/2,y-31,w,34,'#331d30')
  for(let k=3;k<w;k+=6)box(129-w/2+k,y-28,3,23,'#ffd280')
  for(let k=-w;k<=w;k++){
   let f=Math.abs(k/w),v=y-45+Math.round(f*20-13*f**6)
   box(129+k,v,1,12,'#19182c');dot(129+k,v,'#c2846b')
  }
 }
 box(128,151,2,23,'#231834')
 c.restore()
 for(let i=0;i<150;i++)disk(330+rand(310),289+rand(8),rand(16),rand(6),'#18172c')
 // Timber landing, moonlit planks and pilings
 for(let j=0;j<13;j++){
  let x=408-j*6,y=370+j*10
  bevel(x,y,640-x,10,'#553647','#a3675b','#160f26')
  for(let i=0;i<110;i++)box(x+rand(640-x),y+rand(8),rand(12),1,pick(['#e9ab712f','#1c142744']))
 }
 for(let x of [413,554,621]){
  bevel(x,337,10,55,'#412632','#85544e','#130e20')
  bevel(x-1,335,12,5,'#372038','#eaab72','#261522')
  box(x-1,343,12,2,'#be835e')
 }
 for(let j=0;j<2;j++)for(let x=418;x<555;x++)dot(x,350+j+9*Math.sin((x-418)*Math.PI/137),'#271727')
 // Flowering tree frames the sky
 for(let j=0;j<290;j++){
  let x=614+Math.round(24*Math.sin(j*.016)),w=11+Math.floor(j*.044)
  box(x-w,125+j,w*2,1,'#21172c')
  box(x-w,125+j,2,1,'#854750')
 }
 for(let i=0;i<12;i++){
  let x=602+rand(52),y=125+rand(130),d=rand(2)?1:-1
  for(let j=0;j<119;j++){
   let u=x+d*j,v=y-j-10*Math.sin(j*.044)
   disk(Math.round(u),Math.round(v),Math.floor(9-j/14),Math.floor(9-j/14),'#26162c')
   if(j>58&&rand(3)===0)for(let k=0;k<28;k++){
    let a=u+rand(68)-34,b=v+rand(50)-30
    if(a<532&&b>49)continue
    disk(a,b,7,4,'#592039');disk(a,b-3,6,3,'#952f51')
    for(let h=0;h<6;h++)box(a+rand(10)-5,b-3-rand(5),2,2,pick(['#d75b76','#fb9991','#bf4863']))
   }
  }
 }
 box(576,129,1,47,D);c.save();c.translate(576,182);c.scale(2,2);lamp(0,0);c.restore()
 for(let i=0;i<270;i++){
  let x=rand(175),h=rand(123)+12
  line(x,480,x+rand(49)-28,480-h,'#141329')
  disk(x,480-rand(75),rand(25),rand(11),'#141329')
 }
 speck(0,0,640,480,50000,['#fffab412','#0e103717'])
 dalbitLogo()
 for(const sign of [-1,1]){
  const x=208+sign*68
  line(x,27,x+sign*62,27,'#a98454');disk(x,27,2,2,G)
 }
 txt(208,33,'月 光 傳 記','#ffe0a4',16,true)
 txt(208,160,'1995년, 우리가 접속했던 또 하나의 세상.',P,13,true,true)
 seed=saved
}
// Brush strokes drawn in the 640 × 480 title plane. Every edge lands on a pixel.
function dalbitLogo(){
 const mask=layer(318,90,()=>{
  function stroke(x,y,u,v,r,t){
   const steps=Math.max(Math.abs(u-x),Math.abs(v-y))
   for(let i=0;i<=steps;i++){
    const k=i/steps,w=Math.round(r+(t-r)*k)
    disk(Math.round(x+(u-x)*k),Math.round(y+(v-y)*k),w,w,'white')
   }
  }
  function bar(x,y,u){
   stroke(x-4,y-3,x+2,y+1,0,3);stroke(x+2,y+1,u-3,y-2,2,4);stroke(u-3,y-2,u+3,y,4,0)
  }
  function stem(x,y,v){
   stroke(x-8,y-5,x,y,0,5);stroke(x,y,x-1,v-4,5,4);stroke(x-1,v-4,x-3,v+2,4,0)
  }
  function swing(x,y){
   stroke(x,y,x-8,y+10,5,4);stroke(x-8,y+10,x-31,y+20,4,0)
   stroke(x-5,y+5,x+13,y+16,2,5);stroke(x+13,y+16,x+19,y+21,5,0)
  }
  c.translate(6,8)
  bar(5,9,33);stem(7,13,31);bar(6,31,39);stem(51,4,34);bar(52,16,65)
  bar(12,43,50);stem(50,44,54);bar(14,55,51);stem(16,59,68);bar(15,69,60)
  c.translate(78,-3)
  stem(6,5,30);stem(33,4,30);bar(7,15,33);bar(6,30,34);stem(52,4,39)
  stroke(24,40,38,39,2,3);bar(9,50,56);swing(34,53)
  c.translate(77,4)
  bar(2,10,36);swing(20,16);bar(39,20,53);stem(54,4,48)
  stem(15,49,67);bar(14,68,60)
  c.translate(78,-2)
  bar(1,14,35);stroke(34,14,28,34,5,4);stroke(28,34,0,56,4,0)
  stem(55,5,68)
 })
 const gold=c.createLinearGradient(0,0,0,90)
 ;['#fffce1','#ffe9a5','#e8af58','#ffe6a0'].forEach((v,i)=>gold.addColorStop(i/3,v))
 const face=layer(318,90,()=>{c.drawImage(mask,0,0);c.globalCompositeOperation='source-in';box(0,0,318,90,gold)})
 c.save();c.translate(48,44)
 c.shadowColor='#100f25';c.shadowOffsetY=4;c.drawImage(face,0,0);c.restore()
 c.drawImage(face,48,44)
 bevel(355,78,22,45,'#9f3032','#ffa16a','#4e1b29')
 txt(366,96,'달','#fff3cf',13,true);txt(366,114,'빛','#fff3cf',13,true)
}
function titleScreen(ms){
 if(!backdrop)backdrop=layer(640,480,night)
 c.drawImage(backdrop,0,0)
 if(dialing)return modemScreen(ms)
 if(choosingLook)return villager.menu()
 for(let i=0;i<46;i++){
  let y=301+i*1.48
  box(462+Math.sin(ms*.0016+i*17)*(10+i*.4),y,3+i%9,1,'#ffd4909f')
 }
 for(let i=0;i<14;i++){
  const x=637-((ms*.023+i*53)%246),y=(ms*.031+i*79)%438
  box(x+Math.floor(Math.sin(i+ms*.002)*8),y,2+(i%3),1,'#ffbca5')
 }
 // The same traveler that enters the world, standing on the ferry.
 c.save();c.translate(463,397);c.scale(2,2)
 shade(0,0,10,3)
 if(!art06.draw(0,0,{armed:true},1))traveler.draw(0,0,1,{weapon:1})
 c.restore()
 if(titleHelp){
  buttons=[]
  panel(93,189,454,243)
  txt(320,220,'처음 걷는 저문성',B,18,true)
  ;['방향키 또는 바닥 클릭으로 이동합니다.','주모 연화를 클릭하거나 가까이서 F를 누르세요.','M 지도에서 창고쥐굴을 고르고 금빛 출구를 따라가세요.','들쥐를 클릭하거나 정면에서 A로 공격합니다.','쉼표로 달조각 3개를 주워 연화에게 전하세요.','G 파티   Enter 채팅   I 가방   F1 도움말'].forEach((t,i)=>txt(320,250+i*22,t,D,13,true))
  bevel(240,384,160,29,'#623322',G,D);txt(320,404,'돌아가기  Esc',P,14,true)
  button(93,189,454,243,()=>titleHelp=false)
  return
 }
 const rows=launcher?['친구와 함께  ·  초승달','혼자 시작  ·  내 컴퓨터','처음 하는 분께','효과음  '+(muted?'끔':'켬'),'DOS로 돌아가기']:
  ['로그인','계정 찾기','회원 가입','처음 하는 분께','효과음  '+(muted?'끔':'켬')]
 bevel(76,188,268,220,'#101729','#dcb879','#0a101c')
 bevel(79,191,262,214,'#122339','#775d44','#917451')
 for(const x of [81,338])for(const y of [193,402])disk(x,y,2,2,G)
 txt(210,216,launcher?'달빛전기  /  접속 방식':solo?'혼자 하기  /  브라우저 저장':'제1서버  /  초승달',G,14,true)
 for(const x of [112,308]){disk(x,210,6,6,G);disk(x+2,208,5,5,'#122339')}
 rows.forEach((t,i)=>{
  const y=226+i*34,focus=choice===i
  if(focus){
   bevel(88,y,244,31,'#892f37','#f6bc78','#531e2a')
   for(const d of [-1,1]){
    const x=210+d*103
    for(let j=-5;j<=5;j++)box(x-5+Math.abs(j),y+15+j,11-2*Math.abs(j),1,G)
    dot(x,y+15,D)
   }
  }else if(i!==4)line(104,y+32,316,y+32,'#324059')
  txt(210,y+21,t,focus?'#fff2c8':'#e2e4dd',15,true,true)
  button(88,y,244,31,()=>selectTitle(i))
 })
 txt(210,429,launchMessage||'↑ ↓ 선택    Enter 결정',P,12,true,true)
 txt(210,451,launcher?'두 모드의 계정과 저장은 별개입니다.':solo?'기존 1인 저장은 같은 브라우저에서 열립니다.':'친구와 같은 서버에서 파티를 맺어 보세요.',G,12,true,true)
 txt(527,471,'1995.exe   /   DALBIT.EXE',P,11,true,true)
 if(!launcher&&location.protocol==='https:'){
  bevel(447,431,174,29,'#251e32','#ae7661','#140e21')
  txt(534,451,'모드 선택으로 돌아가기',P,12,true)
  button(447,431,174,29,()=>location.assign(new URL('naru/public/',dosRoot)))
 }
}
function selectTitle(i){
 if(dialing)return
 choice=i
 if(launcher){
  if(i===0)return sharedWorld()
  if(i===1)location.assign('?solo=1')
  if(i===2)titleHelp=true
  if(i===3)muted=!muted
  if(i===4)location.assign(dosRoot)
 }else{
  if(i<3)openAccount(['login','find','signup'][i])
  if(i===3)titleHelp=true
  if(i===4)muted=!muted
 }
 if(!muted)tone(523,659,.15)
}
function titleKey(k){
 if(dialing){
  if(k==='Escape')hangup()
  if(k==='Space'||k==='Enter')finishCall()
  return
 }
 if(choosingLook)return villager.keyboard(k)
 if(titleHelp){if(['Escape','Enter','Space'].includes(k))titleHelp=false;return}
 if(k==='ArrowUp'||k==='ArrowDown')choice=(choice+(k==='ArrowUp'?4:1))%5
 if(k==='Enter'||k==='Space')selectTitle(choice)
}
