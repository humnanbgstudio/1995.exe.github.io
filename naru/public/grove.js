// Terrain is painted once. Canopies share depth sorting with the actors.
const W=812,H=513,canopies=[],moving=new Map(),sparks=[]
function crown(kind){
 return layer(160,144,()=>{
 const colors=[['#452524','#7b3517','#a75619','#cf7424','#e6a23a','#efc364','#ffe599'],['#351a20','#6e2120','#972d19','#c34421','#d96625','#fb9538','#ffd476'],['#232921','#324428','#4b592b','#61762b','#86943c','#acb351','#d7cc78']][kind]
 for(let i=0;i<10;i++){
 let a=i%2?1:-1,d=13+rand(35)
 for(let j=0;j<=d;j++){
 let x=80+a*j,y=107-Math.round(.75*j)-i*3+Math.floor(3*Math.sin(j*.19))
 box(x,y,2,6,D);box(x,y+1,2,3,'#704026');dot(x,y+1,'#aa7440')
 }}
 for(let j=0;j<73;j++){
 let x=80+Math.round(3*Math.sin(j*.12)),w=5+Math.max(0,12-j)
 box(x-w,134-j,2*w,1,D)
 for(let i=1-w;i<w;i++){
 let k=i+Math.round(2*Math.sin((i+j)*.17))
 dot(x+i,134-j,['#371f19','#66381c','#9f6336','#6c4327','#412619'][Math.abs(k+20)%5])
 }}
 for(let j=0;j<5;j++)line(80,130,56+rand(49),135+rand(4),'#512c1c')
 for(let n=0;n<26;n++){
 let y=97-3*n,w=Math.min(54,17+n*6,13+(25-n)*3),x=80+rand(2*w)-w
 disk(x,y,21,10,colors[0])
 for(let j=0;j<65;j++){
 let a=rand(41)-20,b=rand(20)-13+Math.floor(a*a/80),k=b>2?1:b>-4?2:3
 disk(x+a,y+b,3+rand(5),2+rand(3),colors[k])
 for(let l=0;l<12;l++){
 let u=x+a+rand(9)-4,v=y+b-rand(5),h=k+rand(3)
 box(u,v,1+rand(3),1,colors[h]);dot(u,v-1,colors[h+1])
 }
 }}
 })
}
function meadow(grove,terrain){
 seed=448
 maps[1]=layer(W,H,()=>{
 box(0,0,W,H,'#929446')
 for(let j=0;j<700;j++)disk(rand(W),rand(H),rand(50),rand(15),pick(['#9eab502c','#54471c16','#dec88921']))
 for(let i=0;i<W;i++){
 let v=Math.floor(211+6*Math.sin(i*.04)+45*Math.sin(Math.max(0,i-207)*.013))
 for(let j=-24;j<=24;j++)if(rand(28)>Math.abs(j))dot(i,v+j,'#d4b56799')
 }
 speck(0,0,W,H,170000,['#ede79838','#53391435','#37431c35','#fff6a838'])
 for(let j=0;j<2700;j++){
 let x=rand(W),y=rand(H)
 for(let i=-1;i<=1;i++){line(x,y,x+i*2,y-rand(5),'#4c592a88');dot(x+i,y-2,'#d7be5f')}
 if(!rand(9))box(x,y-4,2,2,pick(['#f5d67a','#fbe8c0','#be6031']))
 }
 for(let y of [23,48,79,538])for(let x=0;x<850;x+=26+rand(15))tree(x,y+rand(7),rand(5)===0)
 for(let y=108;y<535;y+=35){
 tree(818,y,rand(3)===0)
 if(y<196||y>260)tree(-8,y,false)
 }
 for(let [i,j] of grove){
 let [x,y]=pos({x:i,y:j})
 for(let r=4;r>=1;r--)disk(x+r*2,y+1,16*r,6*r,'#211a1c25')
 for(let n=0;n<117;n++)box(x+rand(99)-50,y+rand(31)-15,rand(3)+1,1,pick(['#ae461c','#c47127','#eda641','#f6cb72']))
 }
 wood(18,113,4,37);bevel(4,117,51,18,'#70401b',G,D);txt(29,130,'◀ 주막',P,12,true)
 })
 newLands(grove,terrain)
 canopies.length=0
 grove.forEach(([x,y],i)=>canopies.push({x,y,tree:crown((i+2)%3)}))
}
function tween(p,ms){
 let o=moving.get(p.id),[x,y]=pos(p),t=o?Math.min(1,(ms-o.at)/o.duration):1
 // A short foot plant between consecutive tiles.
 let u=Math.max(0,t)
 if(o){x=Math.round(o.x+(x-o.x)*u);y=Math.round(o.y+(y-o.y)*u)}
 return [x,y,t]
}
function creature(m,x,y,t,ms){
 let f=m.face,d=f===1?-1:1,side=f===1||f===2,back=f===3
 if(m.k>=7)return wild(m,x,y,t,ms)
 if([0,3,5,6].includes(m.k))return play.animal(m,x,y,t,ms)
 const hit=ms-(moving.get(m.id)?.hurt??-999)-94,pounce=Math.max(0,1-(s.now-m.attack)/.28)
 const h=Math.round(Math.sin(t*Math.PI)*4+pounce*3)
 shade(x,y,9,3)
 c.save();c.translate(x+(side?d*pounce*6:0),y-h+(side?0:back?-pounce*4:pounce*4));c.scale(d*.5,.5)
 if(m.k===4){c.scale(1.9,1.9);m={...m,k:2,boss:true}}
 const a=m.k===3?'#ce8345':m.k===1?'#d88135':m.k===2?'#8b7599':'#d4c9ad',b=m.k===3?'#7e4027':m.k===1?'#86432b':m.k===2?'#443454':'#897a6f',w=m.k===2?'#ead5ef':'#fff0cd'
 if(hit>=0&&hit<115)c.globalAlpha=.65
 if(m.k===2){
 for(let j of [-1,1]){
 for(let i=0;i<21;i++){
 let q=Math.round(Math.cos(ms*.012)*i*.55)
 box(j*(9+i),-26+q,2,21-i,D);box(j*(9+i),-24+q,2,Math.max(1,16-i),b);dot(j*(9+i),-23+q,a)
 }}
 c.translate(0,-6+Math.round(3*Math.sin(ms*.009)))
 }else if(m.k===3){
 for(let i=0;i<32;i++){
  const u=-12-Math.round(11*Math.sin(i*.14)),v=-9-i
  disk(u,v,6,5,D);disk(u,v,5,4,a);box(u-3,v,2,2,'#ffe19f')
 }
 }else if(m.k===1){
 for(let j=0;j<17;j++){
 let v=-9-Math.round(j*j*.077+Math.sin(ms*.005)*3),u=-9-j
 disk(u,v,5,6,D);disk(u,v,4,5,j>12?w:a);dot(u,v-4,w)
 }}
 for(let j of [-1,1]){disk(7*j,-2,5,2,D);disk(7*j,-3,4,1,w)}
 disk(0,-12,side?16:12,11,D);disk(-1,-13,side?15:11,10,b);disk(-2,-15,side?13:9,8,a)
 if(m.k===0){disk(-11,-9,5,5,b);disk(-12,-10,4,4,w)}
 let u=side?10:0
 for(let j of [-1,1]){
 let rise=m.k===0?15:8
 for(let i=0;i<rise;i++){
 let e=u+j*(5+Math.round(i*.32)),v=-27-i+Math.round(h*i*.1)
 box(e-3,v,7,3,D);box(e-2,v+1,5,2,a);box(e-1,v+1,2,2,'#bf7256')
 }}
 disk(u,-22,14,12,D);disk(u,-22,13,11,a);disk(u-3,-27,6,4,w)
 disk(u,-19,12,7,m.k===0?'#fff5e3':a)
 if(!back){
 disk(u+(side?7:0),-17,side?6:7,4,w)
 for(let j of side?[1]:[-1,1]){
 disk(u+6*j,-22,2,3,D);box(u+6*j-1,-24,2,2,'#fff')
 disk(u+(side?2:10*j),-18,3,1,'#ff8974')
 }
 box(u+(side?10:-1),-19,3,2,D)
 }
 if(m.boss){
 box(u-10,-34,21,4,G)
 for(let i of [-8,0,8]){box(u+i-2,-39,5,7,'#ffbc40');disk(u+i,-39,2,2,'#ff6063')}
 }
 c.restore()
 if(m.boss)txt(x,y-54,'월식왕',G,12,true,true)
 if(m.boss)y+=32
 if(m.boss||hit>=0&&hit<1450){box(x-11,y-27,23,4,D);box(x-10,y-26,Math.ceil(21*m.hp/m.maxhp),2,'#ecd055')}
}
function moment(x,y,ms,e){
 let dt=ms-e.at-200
 if(dt<0||dt>510)return
 if(dt<75)for(const i of [-1,1]){
  line(x+2*i,y+2,x+6*i,y-2,'#fffdea');line(x+2*i,y+6,x+5*i,y+9,P)
 }
 c.save();c.globalAlpha=Math.min(1,(510-dt)/180)
 txt(x,y-15-Math.round(dt*.042),e.text,e.color,12,true,true);c.restore()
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
function track(data,old){
 const ms=performance.now()
 if(!maps[1]&&data.grove)meadow(data.grove,data.terrain)
 if(old?.z!==me.z){
 moving.clear();sparks.length=0
 if(old&&me.revived!==old.revived){tone(220,90,.35);tone(440,660,.38,.05,.45)}
 if(old){held='';dialog=null;add(zones[me.z]+'에 들어왔습니다.','#244c46')}
 return
 }
 const prev=[...s.players,...s.mobs],now=[...data.players,...data.mobs]
 for(let p of now){
 const q=prev.find(o=>o.id===p.id)
 if(!q)continue
 const o=moving.get(p.id)||{at:-1000,duration:1,x:0,y:0}
 if(p.x!==q.x||p.y!==q.y){
 const [x,y]=tween(q,ms)
 Object.assign(o,{x,y,at:ms,duration:p.k!=null?185:158})
 if(p.id===me.id)tone((p.x+p.y)%2?115:135,51,.071,.022)
 }
 if(p.lv>q.lv)o.level=ms
 if(p.skill>q.skill&&p.id===me.id)tone(277,890,.33)
 if(p.bloom>q.bloom){
 o.bloomAt=ms
 if(p.id===me.id)[523,659,784,1046,1318].forEach((n,i)=>tone(n,n*1.07,.19,.038,i*.06))
 }
 if(p.atk>q.atk){
 o.strike=ms
 if(p.id===me.id){
 if(p.spell){tone(392,784,.23);tone(1175,988,.29,.022,.08)}
 else tone(410,70,.13,.035,.02,'sawtooth')
 }}
 if(p.hit>q.hit){
 o.hurt=ms
 if(p.id===me.id||p.k!=null){
 sparks.push({at:ms,x:p.x,y:p.y,text:'−'+(p.dmg??Math.max(0,q.hp-p.hp)),color:p.k==null?'#ff966b':G})
 tone(189,53,.13,.08,.2)
 }}
 moving.set(p.id,o)
 }
 for(let p of s.mobs)if(!now.some(o=>o.id===p.id)){
 sparks.push({at:ms,fallen:p,x:p.x,y:p.y,text:me.earned>old.earned?'획득':'✦',color:'#c2ff9c'})
 moving.delete(p.id);tone(550,220,.2,.035,.2)
 }
 if(me.quest&&!old.quest)rewardUntil=ms+2600
 if(me.coin>old.coin){const delay=me.pose==='take'?.18:0;tone(880,880,.13,.035,delay);tone(1320,1320,.21,.022,delay+.07)}
 if(me.lv>old.lv){add('경지 상승! '+me.lv+'성이 되었습니다.','#892313');[392,494,587,784].forEach((n,i)=>tone(n,n,.35,.04,i*.09))}
 if(old.hp>me.hp&&me.hit>old.hit)add('체력 '+(old.hp-me.hp)+' 감소','#882a18')
}
const pointer={x:-1,y:-1}
canvas.addEventListener('pointermove',e=>{
 pointer.x=e.offsetX*640/canvas.clientWidth-10
 pointer.y=e.offsetY*480/canvas.clientHeight-15
})
canvas.addEventListener('pointerleave',()=>pointer.x=-1)
let rewardUntil=0
function field(ms){
 c.save();c.translate(10,15);c.beginPath();c.rect(0,0,420,357);c.clip()
 let [cx,cy]=tween(me,ms)
 let left=me.z?Math.min(W-420,Math.max(0,cx-210)):0,top=me.z?Math.min(H-357,Math.max(0,cy-201)):0
 c.translate(-left,-top)
 c.drawImage(maps[me.z],0,0)
 if(me.grave?.[0]===me.z){
  const [x,y]=pos({x:me.grave[1],y:me.grave[2]})
  bevel(x-7,y-17,14,17,'#7b7775',P,D);txt(x,y-20,'묘비',G,12,true,true)
 }
 for(const m of s.mobs)for(const [i,j] of m.rush||[]){
  const [x,y]=pos({x:i,y:j})
  box(x-14,y-19,28,26,'#e5483880');box(x-13,y+6,26,1,'#ffcf72')
 }
 for(const m of s.mobs)if(m.warn){
 const [x,y]=pos({x:m.warn[0],y:m.warn[1]})
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(Math.abs(i)+Math.abs(j)<=2){
 const u=x+28*i-13,v=y+27*j-14
 box(u,v,27,26,Math.sin(ms*.02)>0?'#fa454685':'#fa454652')
 box(u,v+25,27,1,'#ffa977')
 }
 txt(x,y-85,'붉은 칸 피하기!',G,12,true,true)
 }
 let hover
 for(let d of s.drops){if(sparks.some(e=>e.fallen&&e.x===d.x&&e.y===d.y&&ms-e.at<510))continue;let [x,y]=pos(d)
 shade(x,y,6,2);box(x-1,y-8,3,10,G);box(x-5,y-4,11,3,G);gem(x,y-3)
 if(Math.abs(x-left-pointer.x)<10&&Math.abs(y-3-top-pointer.y)<10)hover=[x-left,y-top,d.item]
 dot(x+Math.round(Math.sin(ms*.01)*5),y-7,P)}
 const chars=me.z===2?canopies:me.z?[]:s.npcs.map(([x,y,name],i)=>({x,y,name,i}))
 let bubbles=[],avoid=[],names=[]
 for(let p of [...chars,...s.players,...s.mobs].sort((a,b)=>a.y-b.y)){
 let [x,y,t]=tween(p,ms)
 if(x<left-88||x>left+508||y<top-10||y>top+496)continue
 if(p.tree){
 const obscured=[...s.players,...s.mobs,...s.drops].some(q=>q.y<=p.y&&p.y-q.y<=5&&Math.abs(q.x-p.x)<=2)
 c.globalAlpha=obscured?.23:1
 c.drawImage(p.tree,x-80,y-134);c.globalAlpha=1;continue
 }
 if(p.k!=null){
 if(sparks.some(e=>e.fallen&&e.x===p.x&&e.y===p.y&&ms-e.at<510))continue
 creature(p,x,y,t,ms);continue
 }
 avoid.push([x-left-22,y-top-63,x-left+22,y-top-27])
 if(p.i!=null){
 play.npc(x,y,p.i,ms)
 txt(x,y+13,p.name,'#ffe3a6',12,true,true)
 button(x-3,y-30,27,49,()=>talk(p.i));continue
 }
 const o=moving.get(p.id),dt=ms-(o?.strike??-1000),active=p.pose!=='take'&&dt<(p.spell?268:350)
 const face=active?p.aim:p.pose==='take'?p.pickupFace:p.face,phase=dt<80?0:dt<155?1:dt<257?2:3
 const stride=[0,1,2,3,3,2,1,0][Math.min(7,Math.floor(t*8))]*((p.x+p.y)%2?1:-1)
 bloom(x,y,ms,o)
 aura(p,x,y)
 const pose=active?'':p.pose,age=s.now-p.posed
 const stage=pose==='take'?(age<.09?1:age<.26?2:3):pose==='bow'?(age<.14?1:age>.86?3:2):pose==='wave'?Math.floor(age*7)%2:0
 const hit=p.flash&&!active?(s.now-p.hit<.1?2:1):0
 const look=typeof villager==='undefined'?0:p.id===me.id?villager.selected:0
 if(p.death){
  const elapsed=60-(p.death[3]-Date.now()/1000)
  c.save();c.translate(x,y)
  if(elapsed<.65)c.rotate(1.5*Math.min(1,elapsed*3))
  else{c.globalAlpha=.68;c.filter='grayscale(1) sepia(1) hue-rotate(150deg) brightness(1.55)';c.translate(0,-4+Math.round(Math.sin(ms/250)*2))}
  play.player(0,0,p,face,t,dt,false,'',0,ms);c.restore()
 }else play.player(x,y,p,face,t,dt,active,pose,age,ms)
 if(p.spell&&active){
 let [a,b]=[[0,1],[-1,0],[1,0],[0,-1]][face],end=p.reach*27,front=Math.min(end,dt*.83)
 for(let j=Math.max(0,Math.round((dt-145)*.9));j<front;j++){
 let h=Math.round(4*Math.sin(j*.16-dt*.05))
 box(x+a*j+b*h,y-18+b*j+a*h,2,2,'#79e8fc');dot(x+a*j-b*h,y-18+b*j-a*h,P)
 }}
 if(pose==='take'){
  if(p.reachItem){
   const u=Math.min(1,Math.max(0,(age-.18)/.21))
   gem(x+Math.round((face===1?-11:face===2?11:0)*(1-u)),y-3-Math.round(19*u))
  }
  y+=stage===2?12:6
 }
 let ny=y-50
 while(names.some(([u,v])=>Math.abs(x-u)<46&&Math.abs(ny-v)<13))ny-=13
 names.push([x,ny]);avoid.push([x-left-25,ny-top-12,x-left+25,ny-top])
 txt(x,ny,(p.death?'혼령 ':p.casting?'숨잇기 ':p.shielded?'방어 ':'')+p.name,p.id===me.id?'#d6ffae':s.party.some(q=>q.id===p.id)?'#87e6ff':'#ffffff',12,true,true)
 if(o?.level&&ms-o.level<850){
  const age=ms-o.level
  for(let i=-2;i<=2;i++)box(x+i*6,y-(age*.09+16*i+40)%68,1,9,i%2?G:P)
  txt(x,ny-14,'경지 상승',G,12,true,true)
 }
 const msg=s.chat.filter(v=>v[0]===p.id&&s.now-v[3]<4).pop()
 if(msg)bubbles.push([x-left,y-top-63,msg[2].slice(0,22)])
 }
 for(const e of sparks)if(e.fallen&&ms-e.at<510){
 const [x,y]=pos(e),dt=ms-e.at
 c.save();c.globalAlpha=Math.min(1,(510-dt)/125)
 if([0,3,5,6].includes(e.fallen.k))play.animal(e.fallen,x,y,1,ms,dt);else creature(e.fallen,x,y,1,ms);c.restore()
 }
 for(let j=sparks.length-1;j>=0;j--){
 let e=sparks[j],[x,y]=pos(e)
 if(ms-e.at>710)sparks.splice(j,1);else moment(x,y-14,ms,e)
 }
 c.translate(left,top)
 roster()
 if(me.death){
  bevel(43,290,334,28,'#1b3046','#a6dbe3',D)
  txt(210,309,'혼령 '+Math.ceil(me.until-s.now)+'초 · T 귀환 · U 부적 · 일행 부활 대기','#c7fcff',12,true)
 }
 if(me.casting){
  bevel(102,276,216,28,'#243949',G,D);txt(210,296,'숨잇기 · 집중 '+Math.ceil(me.casting[1]-s.now)+'초',P,12,true)
 }
 if(me.safe>s.now){
  bevel(93,276,236,28,'#321e29',G,D)
  txt(211,296,'부활 보호 · 공격하면 해제됩니다.',P,12,true)
 }
 for(let j=0;j<(me.z===3?0:14);j++){
 let x=(j*117+ms*.014)%420,y=(j*83+ms*.024)%357
 x+=6*Math.sin(ms*.003+j);box(x,y,3,1,'#ffd3d2');dot(x+1,y+1,'#f48c99')
 }
 c.font='12px neo'
 if(!me.z&&!me.quest&&!bubbles.length)bubble(154,104,me.shard>=3?'달조각을 가져왔구나!':'달조각을 구해 주겠소?',G)
 play.bubbles(bubbles,avoid)
 if(hover)bubble(hover[0],hover[1]-12,hover[2]?itemNames[hover[2]]+' · 전리품':'개인 전리품',G)
 if(ms<rewardUntil){box(119,305,182,23,D);txt(210,321,'의뢰 완료  +30냥 · 자동 줍기',G,12,true)}
 if(!me.z){txt(210,97,'▲ 갈대여울',P,12,true,true);txt(210,345,'빈 숯가마 ▼',P,12,true,true)}
 if(!me.z)txt(381,223,'들판 ▶',P,12,true,true)
 c.restore()
}
