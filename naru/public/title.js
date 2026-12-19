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
 txt(210,177,'저 문 나 루  ·  달 빛 들 판',P,12,true,true)
 seed=saved
}
function titleScreen(ms){
 if(!backdrop)backdrop=layer(640,480,night)
 c.drawImage(backdrop,0,0)
 if(choosingLook)return villager.menu()
 for(let i=0;i<46;i++){
  let y=301+i*1.48
  box(452+Math.sin(ms*.0016+i*17)*(10+i*.4),y,3+i%9,1,'#ffd4909f')
 }
 for(const [i,x,y,f] of [[0,407,396,2],[1,516,394,1],[2,462,409,0]]){
  c.save();c.translate(x,y);c.scale(2,2)
  shade(0,0,10,3)
  play.actor(0,0,f,(Math.floor(ms/4500)%3===i&&ms%4500<800)?18+Math.floor(ms/145)%2:0,[i===1?1:0,i===2?2:0,i])
  c.restore()
 }
 for(let i=0;i<35;i++){
  let t=(ms*.026+i*79)%550
  box((740+i*97-t*.55+8*Math.sin(t/19))%640,t-22,3,2,'#ffb4b9')
 }
 if(titleHelp){
 panel(155,208,330,202)
 ;['나루 길잡이','방향키 이동　 Shift + 방향키 제자리 돌기','Space 검격　 1 월광술　 2 꽃바람　 3 비기',', 줍기　 H 인사　 V 손 흔들기','T 사냥터　 G 파티　 J 전직　 C 제작','Enter 채팅　 F2 별명　 F1 전체 도움말','같은 브라우저에서 진행 상황이 이어져요.','[ 돌아가기 ]'].forEach((t,i)=>txt(320,235+i*23,t,i===0?B:D,i===0?16:12,true))
 button(155,208,330,202,()=>titleHelp=false)
 return
 }
 bevel(99,201,222,205,'#191527','#dda370','#100f1e')
 bevel(103,205,214,197,'#312033','#795045','#150f21')
 txt(210,228,solo?'◆  혼자 놀기  ◆':'◆  저문나루 접속  ◆',G,14,true,true)
 ;['로그인','계정 찾기','회원 가입','조작 안내','효과음  '+(muted?'끔':'켬')].forEach((t,i)=>{
  let y=237+32*i
  if(choice===i){
   bevel(112,y,196,29,'#903837','#ffc788','#411426')
   txt(129,y+20,'▶',G,12,true)
  }
  txt(210,y+20,t,choice===i?P:'#e5bf98',15,true,true)
  button(112,y,196,29,()=>selectTitle(i))
 })
 txt(210,427,'↑ ↓ 선택　　Enter 결정',P,12,true,true)
 if(solo||location.protocol==='https:'){
  txt(210,450,solo?'이 브라우저에만 저장 · 혼자 하기':'중앙 서버 · 친구와 함께하기',G,12,true,true)
  if(!solo){
   txt(543,425,'이전 1인 저장 열기',P,12,true,true)
   button(468,406,150,26,()=>location.assign(new URL('naru/public/?solo=1',dosRoot)))
  }
  bevel(468,436,150,26,'#251e32','#ae7661','#140e21')
  txt(543,454,'1995.exe  DOS 복귀',P,12,true)
  button(468,436,150,26,()=>window.top.location.href=dosRoot.href)
 }
}
function selectTitle(i){
 choice=i
 if(i<3)openAccount(['login','find','signup'][i])
 if(i===3)titleHelp=true
 if(i===4)muted=!muted
 if(!muted)tone(523,659,.15)
}
function titleKey(k){
 if(choosingLook)return villager.keyboard(k)
 if(titleHelp){if(['Escape','Enter','Space'].includes(k))titleHelp=false;return}
 if(k==='ArrowUp'||k==='ArrowDown')choice=(choice+(k==='ArrowUp'?4:1))%5
 if(k==='Enter'||k==='Space')selectTitle(choice)
}
