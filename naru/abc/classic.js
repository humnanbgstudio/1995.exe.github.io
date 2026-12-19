const pos=p=>[14+p.x*28,22+p.y*27]
function panel(x,y,w,h){
 bevel(x,y,w,h,'#613b21','#391919','#ebbb74')
 bevel(x+2,y+2,w-4,h-4,'#bca577',D,'#fff0bd')
 bevel(x+4,y+4,w-8,h-8,'#d7c69b','#a18a62','#b19b6c')
 speck(x+5,y+5,w-10,h-10,w*h/2,['#84542a19','#fff0bf30','#e7bc8015'])
}
function knot(x,y){
 for(let j=8;j>0;j-=2){disk(x,y,j,j,j%4?'#a05c2b':B);disk(x-1,y-1,j-1,j-1,j%4?'#693018':'#d69246')}
 dot(x-2,y-2,G)
}
function jewel(x,y,col){
 disk(x,y,22,22,B);disk(x,y,21,21,G);disk(x,y,20,20,'#543120')
 for(let i=0;i<28;i++){
 let a=i*Math.PI/14;box(x+19*Math.sin(a),y+19*Math.cos(a),2,2,i%2?G:'#a56732')
 }
 let grad=c.createRadialGradient(x-5,y-8,0,x,y,18)
 grad.addColorStop(0,'#fff8dc');grad.addColorStop(.16,col[0]);grad.addColorStop(.69,col[1]);grad.addColorStop(.9,'#150e1b');grad.addColorStop(1,col[0])
 disk(x,y,17,17,grad);disk(x-6,y-8,3,2,'#fffde7');box(x-9,y-6,1,3,P)
}
function paper(){
 wood(0,0,640,480)
 for(let y=0;y<480;y+=14)for(let x of [4,433,635]){
  for(let i=0;i<4;i++){line(x-3+i,y,x+i,y+7,i%2?G:B);line(x+i,y+7,x-3+i,y+14,i%2?'#b27440':B)}
 }
 for(let y of [2,375,476])for(let x=5;x<425;x+=15){
  box(x,y,13,2,B);box(x+1,y+1,9,1,'#d59655')
 }
 bevel(8,13,424,361,D,'#381616',G)
 panel(8,386,424,88);panel(438,8,194,286);panel(438,296,194,83)
 for(let i=0;i<6;i++){
 let x=492+18*i
 disk(x,48,12+i%3*3,7+i%3*3,'#b59c71');disk(x,50,11+i%3*3,6+i%3*3,'#d7c69b')
 }
 for(let i=0;i<4;i++)for(let j=0;j<15;j++){
 let u=535+Math.floor(82*Math.cos(Math.PI*j/14)),v=56-Math.floor(35*Math.sin(Math.PI*j/14))
 disk(u,v,2,2,'#a88d64')
 }
 txt(535,46,'짭람의나라','#683725',20,true)
 for(let [x,y] of [[7,8],[430,8],[7,374],[430,374],[7,473],[430,473],[634,8],[634,473]])knot(x,y)
 wood(439,381,193,92)
 bevel(481,383,148,86,'#432419','#2d1410','#e79e56')
 jewel(462,404,['#9ad9e4','#213665']);jewel(462,449,['#ffcc68','#a93417'])
 for(let j=0;j<3;j++)bevel(446+j*60,56,58,20,'#b39b72','#f4dea6','#6e5136')
 for(let i=0;i<5;i++)bevel(445,80+16*i,178,16,'#cfb88e','#f0d6a0','#a58963')
 for(let [x,y] of [[535,135],[501,166],[535,166],[569,166],[535,197]])bevel(x-16,y-14,32,30,'#ceba90','#91764e','#f9e2aa')
 bevel(445,216,180,70,'#c6b386','#856443','#fee6b0')
}
function add(t,col=B){logs.push([t,col]);if(logs.length>90)logs.shift();scroll=0}
function button(x,y,w,h,fn){buttons.push({x,y,w,h,fn})}
function gem(x,y){
 for(let j=0;j<7;j++)box(x-3+Math.abs(3-j),y-3+j,7-2*Math.abs(3-j),1,'#1b605e')
 box(x-1,y-2,2,4,'#84ffde');dot(x,y-2,P)
}
function stats(){
 const p=me
 for(let i=0;i<3;i++){
 let x=446+i*60
 if(tab===i)bevel(x,56,58,20,'#62351e',G,D)
 txt(x+29,71,['장비 S','짐 I','안내 ?'][i],tab===i?P:B,12,true)
 button(x,56,58,20,()=>tab=i)
 }
 if(tab===0){
 txt(452,93,'이름　 '+p.name);txt(452,109,'신분　 '+jobs[p.job]+'　Lv.'+p.lv)
 txt(452,124,'공격 '+p.power+'   방어 '+p.armor+'   약초 '+p.pot)
 disk(535,135,6,5,D);box(528,135,15,3,'#ac772f');box(534,134,3,3,G)
 play.panel(p)
 gem(569,166)
 for(let a of [-6,2]){box(535+a,191,5,10,D);box(535+a,199,7,3,B);box(536+a,193,3,1,G)}
 ;[', 줍기','H 인사','V 손짓'].forEach((v,i)=>{
 const x=451+56*i
 bevel(x,221,55,19,'#693f2a',P,D);txt(x+27,235,v,P,12,true)
 button(x,221,55,19,()=>key(['Comma','KeyH','KeyV'][i]))
 })
 txt(454,257,'B 사냥 도감　'+[1,2,4].filter(i=>p.book&i).length+' / 3',B)
 button(450,241,170,18,()=>key('KeyB'))
 txt(454,276,'2 꽃바람　'+(p.charge===3?'준비':'충전'),B)
 for(let i=0;i<3;i++)if(p.charge>i)gem(582+i*14,271);else disk(582+i*14,271,3,3,'#91764e')
 }else {box(444,80,182,205,'#d4c198');inventory(450,105)}
 guide(p)
 txt(489,397,p.name+'　 '+p.lv+'성',P)
 ;[['체력',p.hp,55+p.lv*5,'#c6381a'],['마력',p.mp,30,'#355fac'],[p.lv>=99?'수련':'경험',p.lv>=99?p.points:p.xp,p.need||400,'#419561']].forEach(([t,n,max,col],i)=>{
 let y=402+i*16
 bevel(488,y,136,14,D,'#281311','#9d7041')
 box(490,y+2,Math.min(132,Math.floor(n/max*132)),9,col);box(490,y+3,Math.min(132,Math.floor(n/max*132)),2,'#fff3aa55')
 txt(492,y+11,t,P,12,false,true);txt(576,y+11,n+' / '+max,'#fff3c8',String(n).length+String(max).length>11?9:12,true,true)
 })
 txt(490,463,'金 '+p.coin+'냥',G);txt(557,463,('000'+p.x).slice(-3)+' '+('000'+p.y).slice(-3),P)
 button(440,382,42,44,()=>tab=1);button(440,427,42,44,()=>tab=2)
}
let audio,muted=false
function wake(){
 if(!audio&&window.AudioContext)audio=new AudioContext()
 if(audio?.state==='suspended')audio.resume()
}
addEventListener('keydown',wake);addEventListener('pointerdown',wake)
function tone(hz,end,length,vol=.035,delay=0,wave='triangle'){
 if(!audio||muted||document.hidden)return
 let n=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+delay
 n.type=wave;n.frequency.setValueAtTime(hz,t);n.frequency.exponentialRampToValueAtTime(end,t+length)
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol,t+.006)
 gain.gain.exponentialRampToValueAtTime(.0001,t+length)
 n.connect(gain).connect(audio.destination);if(window.recordBus)gain.connect(recordBus);n.start(t);n.stop(t+length+.01)
}
