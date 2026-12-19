// The title runs locally. Don't join the world until the player chooses to enter.
let titleOpen=true,titleHelp=false,choice=0,backdrop
function night(){
 const saved=seed
 seed=24931
 const sky=c.createLinearGradient(0,0,0,300)
 ;['#101435','#273464','#75577a','#ea9384','#ffd482'].forEach((v,i)=>sky.addColorStop(i/4,v))
 box(0,0,640,480,sky)
 for(let i=0;i<340;i++)dot(rand(640),rand(170),pick(['#ffffff80','#f7e4cd','#bbd3e5']))
 const glow=c.createRadialGradient(456,89,20,456,89,106)
 glow.addColorStop(0,'#ffdc9499');glow.addColorStop(1,'#ffdaa000')
 box(346,0,220,205,glow)
 disk(456,89,42,42,'#fee09a');disk(456,88,41,41,'#fff3be')
 for(let i=0;i<46;i++){
  let x=rand(640),y=65+rand(173)
  for(let j=0;j<6;j++)disk(x+rand(56),y+rand(8),8+rand(45),1+rand(3),'#ffcfa322')
 }
 for(let j=0;j<4;j++){
  let noise=0
  for(let x=0;x<640;x++){
   noise=noise*.89+rand(5)-2
   const r=Math.abs(x-330)/330
   let y=Math.round(230+j*18-98*r+Math.sin(x*.041+j*2)*17+Math.sin(x*.092+j)*6+noise)
   box(x,y,1,320-y,['#98617b','#644d70','#383558','#212642'][j])
   if(j===3&&rand(3)===0)for(let k=0;k<10;k++)box(x-(k>>2),y-11+k,1+(k>>2)*2,3,'#212642')
  }
 }
 const water=c.createLinearGradient(0,293,0,480)
 water.addColorStop(0,'#ba7984');water.addColorStop(.28,'#475584');water.addColorStop(1,'#10162e')
 box(0,293,640,187,water)
 for(let i=0;i<2400;i++){
  let x=rand(640),y=293+rand(187)
  box(x,y,rand(18),1,Math.abs(x-450)<rand(12+(y-293)/3)?'#ffcf8977':pick(['#10142d44','#ffc2bc33']))
 }
 // Lit hillside village and a watchtower
 for(let i=0;i<28;i++){
  let x=rand(185),y=263+rand(31)
  box(x,y-11,29,11,'#342239')
  for(let k=0;k<6;k++)box(x+2+4*k,y-9,2,7,rand(3)?'#ffb765':'#7d4438')
  for(let k=-18;k<=18;k++)box(x+14+k,y-19+Math.floor(Math.abs(k)*.4),1,9,'#181629')
 }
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
 for(let i=0;i<150;i++)disk(rand(231),289+rand(8),rand(16),rand(6),'#18172c')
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
  let x=596+Math.round(24*Math.sin(j*.016)),w=11+Math.floor(j*.044)
  box(x-w,125+j,w*2,1,'#21172c')
  box(x-w,125+j,2,1,'#854750')
 }
 for(let i=0;i<12;i++){
  let x=583+rand(52),y=125+rand(130),d=rand(2)?1:-1
  for(let j=0;j<119;j++){
   let u=x+d*j,v=y-j-10*Math.sin(j*.044)
   disk(Math.round(u),Math.round(v),Math.floor(9-j/14),Math.floor(9-j/14),'#26162c')
   if(j>58&&rand(3)===0)for(let k=0;k<28;k++){
    let a=u+rand(68)-34,b=v+rand(50)-30
    if(a<506&&b>53)continue
    disk(a,b,7,4,'#592039');disk(a,b-3,6,3,'#952f51')
    for(let h=0;h<6;h++)box(a+rand(10)-5,b-3-rand(5),2,2,pick(['#d75b76','#fb9991','#bf4863']))
   }
  }
 }
 box(557,156,1,47,D);c.save();c.translate(557,203);c.scale(2,2);lamp(0,0);c.restore()
 for(let i=0;i<270;i++){
  let x=rand(175),h=rand(123)+12
  line(x,480,x+rand(49)-28,480-h,'#141329')
  disk(x,480-rand(75),rand(25),rand(11),'#141329')
 }
 speck(0,0,640,480,50000,['#fffab412','#0e103717'])
 // Individual offset glyphs with an ink edge and gold inlay
 ;[...'짭람의나라'].forEach((letter,i)=>{
  let x=75+i*68,y=126+[2,-6,3,-5,2][i]
  for(let j=6;j>=0;j--)txt(x,y+j,letter,'#321b35',64,true,true)
  txt(x-1,y-1,letter,'#cd763c',64,true);txt(x-2,y-3,letter,'#fff0b1',64,true)
 })
 for(let d of [-1,1])line(210+d*79,173,210+d*119,173,'#f6bf7e')
 txt(210,177,'저 문 성  ·  솔 숲 길',P,12,true,true)
 seed=saved
}
function titleScreen(ms){
 if(!backdrop)backdrop=layer(640,480,night)
 c.drawImage(backdrop,0,0)
 if(dialing)return modemScreen(ms)
 if(choosingLook)return villager.menu()
 for(let i=0;i<46;i++){
  let y=301+i*1.48
  box(452+Math.sin(ms*.0016+i*17)*(10+i*.4),y,3+i%9,1,'#ffd4909f')
 }
 // The same traveler that enters the world, standing on the ferry.
 c.save();c.translate(463,397);c.scale(2,2)
 shade(0,0,10,3)
 traveler.draw(0,0,1,{weapon:1})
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
 const rows=launcher?['친구와 함께  ·  중앙 서버','혼자 시작  ·  이 브라우저','처음 하는 분께','효과음  '+(muted?'끔':'켬'),'DOS로 돌아가기']:
  ['로그인','계정 찾기','회원 가입','처음 하는 분께','효과음  '+(muted?'끔':'켬')]
 bevel(76,199,268,214,'#1b1924','#e9c185','#19111a')
 bevel(80,203,260,206,'#26202c','#785846','#120f17')
 txt(210,226,launcher?'저문성  /  입장 선택':solo?'혼자 하기  /  브라우저 저장':'함께 하기  /  중앙 서버',G,14,true)
 rows.forEach((t,i)=>{
  const y=236+i*33,focus=choice===i
  bevel(90,y,240,30,focus?'#903e32':'#372635',focus?'#ffcf88':'#5e4250','#180f18')
  if(focus)txt(102,y+20,'▶',G)
  txt(210,y+20,t,focus?P:'#e4c8aa',14,true,true)
  button(90,y,240,30,()=>selectTitle(i))
 })
 txt(210,435,launchMessage||'↑ ↓ 선택    Enter 결정',P,12,true,true)
 txt(210,456,launcher?'두 모드의 계정과 저장은 별개입니다.':solo?'기존 1인 저장은 같은 브라우저에서 열립니다.':'친구와 같은 서버에서 파티를 맺어 보세요.',G,12,true,true)
 bevel(15,13,151,22,'#211c2d','#bb905c',D);txt(90,29,'네 사문의 개성 v0.86.5',G,11,true)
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
