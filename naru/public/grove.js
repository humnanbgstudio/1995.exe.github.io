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
 const grass=['#6d814a','#788b50','#516e42','#8c9957'],path=['#b79a64','#b19862','#bea66e','#a9925b']
 box(0,0,W,H,grass[0])
 for(let i=0;i<540;i++){
  const x=rand(W),y=rand(H),col=pick(grass)
  for(let k=0;k<7;k++)disk(x+rand(52),y+rand(23),8+rand(23),3+rand(9),col)
 }
 for(let y=0;y<H;y++){
  const mid=406+Math.round(12*Math.sin(y/54)),w=24+Math.round(6*Math.cos(y/21))
  for(let x=0;x<W;x+=2){
   const dist=Math.min(Math.abs(x-mid)-w, x>mid?Math.abs(y-211-Math.round(9*Math.sin(x/45)))-20:999)
   if(dist<rand(12)-6)box(x,y,2,1,rand(18)?path[0]:pick(path))
   else if(!rand(54))line(x,y,x-1,y-2,pick(grass))
  }
 }
 for(let j=0;j<350;j++){
  const x=rand(W),y=rand(H-10)
  if(Math.abs(x-406)<50||x>520&&Math.abs(y-211)<40)continue
  for(let k=0;k<5;k++)line(x+k,y,x+2*k-2,y-rand(5),pick(['#415d38','#afae6b','#516935']))
  if(j%9===1){
   shade(x,y,8,2);disk(x,y-2,6,3,'#545444');disk(x-1,y-3,4,2,'#84806b');box(x-3,y-5,5,1,'#b3aa85')
  }else if(j%5===0)for(let h=-1;h<=1;h++){
   disk(x+h*5,y-2,6,4,'#H-10b30');disk(x+h*5,y-4,5,3,'#506c31');box(x+h*5-3,y-6,5,2,'#93a153')
  }
 }
 for(let y of [23,48,79,538])for(let x=0;x<850;x+=26+rand(15))tree(x,y+rand(7),rand(5)===0)
 for(let y=108;y<535;y+=35){
 tree(818,y,rand(3)===0)
 if(y<196||y>260)tree(-8,y,false)
 }
 for(let [i,j] of grove){
 let [x,y]=pos({x:i,y:j})
 for(let r=4;r>=1;r--)disk(x+r*2,y+1,16*r,6*r,'#211a1c25')
 for(let n=0;n<26;n++)box(x+rand(99)-50,y+rand(31)-15,rand(3)+1,1,pick(['#ae461c','#c47127','#eda641','#f6cb72']))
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
 if(cameraMode===1&&p.k==null)u=Math.round(u*8)/8
 if(o){x=Math.round(o.x+(x-o.x)*u);y=Math.round(o.y+(y-o.y)*u)}
 return [x,y,t]
}
function moment(x,y,ms,e){
 let dt=ms-e.at-160
 if(dt<0||dt>510)return
 if(dt<75)for(const i of [-1,1]){
  line(x+2*i,y+2,x+6*i,y-2,'#fffdea');line(x+2*i,y+6,x+5*i,y+9,P)
 }
 c.save();c.globalAlpha=Math.min(1,(510-dt)/180)
 txt(x+(e.color===G?25:-25),y-7-Math.round(dt*.042),e.text,e.color,12,true,true);c.restore()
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
 if(data.terrain){fieldGrove=data.grove;fieldTerrain=data.terrain;meadow(data.grove,data.terrain)}
 if(old?.z!==me.z){
 focusId=null
 routeWalk=null;nextTile=null;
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
 Object.assign(o,{x,y,at:ms,duration:p.k!=null?185:146})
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
 tone(189,53,.13,.08,.16)
 }}
 moving.set(p.id,o)
 }
 for(let p of s.mobs)if(!p.far&&!now.some(o=>o.id===p.id)){
 sparks.push({at:ms,fallen:p,x:p.x,y:p.y,text:me.earned>old.earned?'획득':'✦',color:'#c2ff9c'})
 moving.delete(p.id);tone(550,220,.2,.035,.16)
 }
 if(me.quest&&!old.quest)rewardUntil=ms+2600
 if(me.coin>old.coin){const delay=me.pose==='take'?.18:0;tone(880,880,.13,.035,delay);tone(1320,1320,.21,.022,delay+.07)}
 if(me.lv>old.lv){add('경지 상승! '+me.lv+'성이 되었습니다.','#892313');[392,494,587,784].forEach((n,i)=>tone(n,n,.35,.04,i*.09))}
 if(old.hp>me.hp&&me.hit>old.hit)add('체력 '+(old.hp-me.hp)+' 감소','#882a18',1)
}
const pointer={x:-1,y:-1}
canvas.addEventListener('pointermove',e=>{
 pointer.x=e.offsetX*640/canvas.clientWidth-10
 pointer.y=e.offsetY*480/canvas.clientHeight-15
})
canvas.addEventListener('pointerleave',()=>pointer.x=-1)
let rewardUntil=0
let focusId=null
function field(ms){
 c.save();c.translate(10,15);c.beginPath();c.rect(0,0,420,324);c.clip()
 art06.reserved.length=0
 let [cx,cy]=tween(me,ms)
 const [left,top]=cameraOrigin(cx,cy)
 c.translate(-left,-top)
 cam=[left,top]
 if(!maps[me.z]&&me.z>=6)maps[me.z]=district(me.z)
 c.drawImage(maps[me.z],0,0)
 breeze(me.z,ms)
 button(10,15,420,324,()=>tapField(pointer.x+10,pointer.y+15))
 squareSites()
 exits()
 if(me.grave?.[0]===me.z){
  const [x,y]=pos({x:me.grave[1],y:me.grave[2]})
  bevel(x-7,y-17,14,17,'#7b7775',P,D);txt(x,y-20,'묘비',G,12,true,true)
 }
 for(const m of s.mobs){
  const [u,v]=pos(m)
  if(m.targetTiles?.length){
   for(const [i,j] of m.targetTiles){
    const [x,y]=pos({x:i,y:j})
    box(x-13,y-19,27,26,ms%360<180?'#ec44348c':'#8c200d91')
    box(x-12,y+5,25,2,'#ffbd6e')
    for(const d of [-1,1])line(x-4,y-6-d*4,x+4,y-6+d*4,'#ffca80')
   }
   txt(u,v-mobHeight(m)-16,m.pattern,'#ffd78d',12,true,true)
  }else if(s.now-m.cry<1.3)txt(u,v-60,m.role==='두령'?'호위대 앞으로!':'침입자다!',G,12,true,true)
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
 const hover=floorLoot(left,top)
 const [dx,dy]=[[0,1],[-1,0],[1,0],[0,-1]][me.face]
 const focus=s.mobs.find(m=>m.x===me.x+dx&&m.y===me.y+dy)||s.mobs.find(m=>m.id===focusId&&Math.abs(me.x-m.x)+Math.abs(me.y-m.y)<6)
 if(focus){
  const [x,y]=tween(focus,ms)
  disk(x,y,14,5,'#ffb045');disk(x,y,12,4,'#6e2727')
  txt(cx+dx*14,cy+dy*12+2,['▼','◀','▶','▲'][me.face],G,11,true,true)
 }
 const chars=me.z===2?canopies:locals().map(([i,x,y])=>({x,y,name:s.npcs[i][2],i}))
 let bubbles=[],avoid=[],names=[],overlays=[]
 const stack=[...chars,...s.players,...s.mobs.filter(m=>!m.far)].map(p=>{
  const point=tween(p,ms)
  return {p,point,foot:point[1]}
 })
 function labelY(x,y,width){
  for(let dy=0;dy<110;dy+=14){
   const v=y-dy
   if(v<top+26)break
   if(names.some(([u,b,w])=>Math.abs(u-x)<width+w&&Math.abs(v-b)<14))continue
   if(stack.some(o=>o.point&&o.p.k==null&&!o.p.tree&&Math.abs(x-o.point[0])<width+11&&v>o.foot-47&&v<o.foot+7))continue
   names.push([x,v,width])
   return v
  }
  return null
 }
 for(const e of sparks)if(e.fallen&&ms-e.at<510){
  const [x,y]=pos(e),dt=ms-e.at
  stack.push({foot:y,paint(){
   c.save();c.globalAlpha=Math.min(1,(510-dt)/125)
   drawMob(e.fallen,x,y,1,ms,dt)
   c.restore()
  }})
 }
 if(me.z===20)for(const x of [310,504])for(const y of [254,344])stack.push({foot:y,paint(){
  const facing=Math.floor(ms/3400)%2?(x===310?2:1):0
  shade(x,y,11,3)
  if(!townfolk.guard(x,y,x===310?0:1,facing))traveler.draw(x,y,facing,{weapon:1},[3,0,0,{cloth:4},7,1])
 }})
 stack.push(...neighbors(me.z,ms),...(foreground.get(me.z)||[]))
 for(const entry of stack.sort((a,b)=>a.foot-b.foot)){
 if(entry.paint){entry.paint();continue}
 if(entry.scenery){
  const overlaps=[...s.players,...s.mobs].some(q=>{
   const [u,v]=pos(q)
   return v<entry.foot&&v>entry.foot-(entry.scenery.height>100?80:32)&&Math.abs(u-entry.x-entry.scenery.width/2)<entry.scenery.width*.35
  })
  c.globalAlpha=overlaps?(me.z===20?.63:.22):1;c.drawImage(entry.scenery,entry.x,entry.y);c.globalAlpha=1;continue
 }
 const {p,point}=entry
 let [x,y,t]=point
 if(x<left-88||x>left+508||y<top-10||y>top+496)continue
 if(p.tree){
 const obscured=[...s.players,...s.mobs,...s.drops].some(q=>q.y<=p.y&&p.y-q.y<=5&&Math.abs(q.x-p.x)<=2)
 c.globalAlpha=obscured?.23:1
 c.drawImage(p.tree,x-80,y-134);c.globalAlpha=1;continue
 }
 if(p.k!=null){
 if(sparks.some(e=>e.fallen&&e.x===p.x&&e.y===p.y&&ms-e.at<510))continue
 drawMob(p,x,y,t,ms,null,p===focus)
 const mark=p.ice>s.now?'빙결':p.taunted>s.now?'도발':p.ticks?'독':p.ember>s.now?'불씨':''
 if(mark)txt(x,y-mobHeight(p)-9,mark,mark==='빙결'?'#b6eefb':mark==='독'?'#b5eb9a':G,10,true,true)
 continue
 }
 avoid.push([x-left-22,y-top-63,x-left+22,y-top-27])
 if(p.i!=null){
 shade(x,y,10,3)
 if(!townfolk.resident(x,y,p.i,ms)){
  if(p.i>=6)traveler.draw(x,y,0,{wave:Math.floor(ms/450+p.i)%6===1?1:0},[0,0,1,{cloth:p.i-6,gender:p.i%2}])
  else play.npc(x,y,p.i,ms)
 }
 const interact=()=>walkTo(p.x,p.y,()=>talk(p.i),2)
 if(p.i!==3||altNames||Math.abs(me.x-p.x)+Math.abs(me.y-p.y)<3){
  const ny=labelY(x,y-49,32)
  if(ny!=null){
   txt(x,ny,p.name,'#ffe3a6',12,true,true)
   const w=Math.ceil(c.measureText(p.name).width)
   button(x-left+9-Math.ceil(w/2),ny-top+3,w+2,14,interact)
  }
 }
 button(x-left-5,y-top-34,31,52,interact);continue
 }
 if(p.id!==me.id&&!me.death&&!p.death&&!s.party.some(q=>q.id===p.id)&&!solo)
  button(x-left-4,y-top-30,28,48,()=>menu(p.name,['함께 사냥하시겠습니까?'],[['파티 초대',()=>send('invite',{name:p.name})],['거래 요청',()=>send('trade',{op:'ask',peer:p.id})],['취소',()=>{}]]))
 const o=moving.get(p.id),dt=ms-(o?.strike??-1000),active=p.pose!=='take'&&dt<(p.spell?268:440)
 const face=active?p.aim:p.pose==='take'?p.pickupFace:p.face,phase=dt<80?0:dt<155?1:dt<257?2:3
 const stride=[0,1,2,3,3,2,1,0][Math.min(7,Math.floor(t*8))]*((p.x+p.y)%2?1:-1)
 bloom(x,y,ms,o)
 aura(p,x,y)

 const artAge=s.now-(p.artFx?.[1]??-100)
 const pose=active?'':p.pose,age=s.now-p.posed
 const stage=pose==='take'?(age<.09?1:age<.26?2:3):pose==='bow'?(age<.14?1:age>.86?3:2):pose==='wave'?Math.floor(age*7)%2:0
 const hit=p.flash&&!active?(s.now-p.hit<.1?2:1):0
 const look=typeof villager==='undefined'?0:p.id===me.id?villager.selected:0
 if(p.death){
  const elapsed=60-(p.death[3]-Date.now()/1000)
  c.save();c.translate(x,y)
  if(elapsed<.65){
   const stage=Math.max(0,Math.min(4,Math.floor(elapsed*10)))
   c.translate(0,-stage);c.rotate([0,.17,.55,1.11,1.5][stage])
  }
  else{disk(0,-2,11,3,'#7ae2ed');disk(0,-2,8,2,'#40547a')
   c.globalAlpha=.78;c.filter='grayscale(1) sepia(1) hue-rotate(150deg) brightness(1.55)';c.translate(0,-4+Math.round(Math.sin(ms/250)*2))}
  play.player(0,0,p,face,t,dt,false,'',0,ms);c.restore()
 }else{
  c.save()
  if(p.hidden)c.globalAlpha=.48
  if(p.casting)play.player(x,y,p,face,1,0,false,'cast',Math.min(.23,artAge*.7),ms)
  else if(artAge<.48&&p.artFx[4]===me.z){
   const n=p.artFx[0]-20
   const blade=p.job===1?![1,2,4].includes(n):p.job===2&&![1,4].includes(n)
   const beats=blade&&((p.job===2&&n===0)||n===5||n===6&&p.job===2)?2:1
   play.player(x,y,p,face,1,Math.floor(artAge*beats*915)%440,blade,'cast',artAge,ms)
  }
  else play.player(x,y,p,face,t,dt,active,pose,age,ms)
  c.restore()
  if(p.poisoned||p.protection)txt(x,y-41,p.poisoned?'독':'보호 '+p.protection,'#adeeba',10,true,true)
 }
 overlays.push(()=>artEffect(p,x,y))
 if(s.now-p.healed<.7)txt(x,y-49-Math.floor((s.now-p.healed)*11),'+'+p.recovery,'#98ff9f',12,true,true)
 if(s.now-p.evaded<.36)txt(x,y-47,'회피',P,11,true,true)
 if(s.now-p.blocked<.23)for(let i=0;i<7;i++)line(x+8,y-23,x+8+11*Math.sin(i),y-23+11*Math.cos(i),G)
 if(p.immune&&s.now-p.revived<3)txt(x,y+11,'보호 '+Math.ceil(p.immune),G,10,true,true)
 if(s.now-p.revived<.65)for(let i=-3;i<=3;i++)box(x+i*4,y-50*(s.now-p.revived),1,9,i%2?P:G)
 if(p.spell&&active){
 let [a,b]=[[0,1],[-1,0],[1,0],[0,-1]][face],end=p.reach*27,front=Math.min(end,dt*.83)
 for(let j=Math.max(0,Math.round((dt-145)*.9));j<front;j++){
 let h=Math.round(4*Math.sin(j*.16-dt*.05))
 box(x+a*j+b*h,y-18+b*j+a*h,2,2,'#79e8fc');dot(x+a*j-b*h,y-18+b*j-a*h,P)
 }}
 if(pose==='take'){
  y+=stage===2?12:6
 }
 const ny=labelY(x,y-(artAge<.6?67:53),Math.max(24,p.name.length*6+6))
 if(ny!=null){
 avoid.push([x-left-25,ny-top-12,x-left+25,ny-top])
 txt(x,ny,(p.death?'혼령 ':p.casting?'소생 ':p.shielded?'방어 ':'')+p.name,p.id===me.id?'#d6ffae':s.party.some(q=>q.id===p.id)?'#87e6ff':'#ffffff',12,true,true)
 }
 if(ny!=null&&o?.level&&ms-o.level<850){
  const age=ms-o.level
  for(let i=-2;i<=2;i++)box(x+i*6,y-(age*.09+16*i+40)%68,1,9,i%2?G:P)
  txt(x,ny-14,'경지 상승',G,12,true,true)
 }
 const msg=s.chat.filter(v=>v[0]===p.id&&s.now-v[3]<4).pop()
 if(msg)bubbles.push([x-left,y-top-63,msg[2].slice(0,22)])
 }
 for(const draw of overlays)draw()
 if(focus){
  const [x,y]=tween(focus,ms)
  const behind=s.players.some(q=>q.x===focus.x&&q.y===focus.y+1)
  if(behind){
   // Side ticks locate a target hidden behind the player's shoulders.
   for(const sign of [-1,1]){box(x+sign*16-1,y-9,3,7,G);box(x+sign*14-1,y-9,3,2,G)}
  }
  const busy=s.players.some(p=>p.artFx&&s.now-p.artFx[1]<.65&&Math.abs(p.artFx[2]-focus.x)<=1)
  let v=Math.max(top+18,y-mobHeight(focus)-(busy?34:0))
  while(names.some(([a,b])=>Math.abs(a-x)<65&&Math.abs(b-v)<16))v-=16
  if(v<top+16)v=Math.min(top+305,y+23)
  let lx=x
  if(Math.abs(x-cx)<24&&Math.abs(y-cy)<=32){
    lx=x+(x-left<365?35:-35)
    v=y-14
    const dir=Math.sign(lx-x)
    box(x+dir*18,v+1,2,2,G)
   }
  art06.reserved.push([lx,v-4,17,10])
  box(lx-14,v,29,5,D);box(lx-13,v+1,Math.ceil(27*focus.hp/focus.maxhp),3,'#fb7350')
  const ward=focus.k===12&&s.mobs.some(q=>q.k===11)
  txt(lx,v-2,mobName(focus)+(ward?' [결계]':''),P,11,true,true)
 }
 if(sparks.length){
   for(const [x,y,w] of names)art06.reserved.push([x,y-5,w,7])
   for(const p of [...s.players,...s.mobs]){
    const [x,y]=tween(p,ms),h=p.k==null?48:mobHeight(p)
    art06.reserved.push([x,y-h/2,14,h/2+3])
   }
 }
 for(let j=sparks.length-1;j>=0;j--){
 let e=sparks[j],[x,y]=pos(e)
 if(ms-e.at>710)sparks.splice(j,1);else art06.impact(x,y-14,ms,e)
 }
 c.translate(left,top)
 const boss=me.z===32&&me.x>=31&&s.mobs.find(v=>v.role==='두령')
 roster(boss?46:0)
 if(boss){
  const pct=100*boss.hp/boss.maxhp
  const state=boss.targetTiles?.length?'예고 · '+boss.pattern:boss.opening>s.now?'반격 기회':boss.ward?'호위 방어 · 피해 ⅓':boss.engaged&&me.x<33?'거처로 복귀 '+Math.max(0,Math.ceil(18-s.now+(boss.lastSeen||s.now)))+'초':boss.state
  bevel(77,3,333,42,'#271921',G,D)
  txt(84,19,'산채두령  '+boss.phase+'단계   '+boss.hp+'/'+boss.maxhp+'   '+pct.toFixed(1)+'%',P,12)
  box(84,23,317,5,'#553640');box(84,23,Math.ceil(317*pct/100),5,boss.ward?'#9ec7dd':'#d34a29')
  txt(85,41,state+'   ·   '+(boss.ward?'보호 중':'보호 없음')+'   ·   무적 없음',G,11)
 }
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
 for(let j=0;j<([3,13,14,24,25].includes(me.z)?0:14);j++){
 let x=(j*117+ms*.014)%420,y=(j*83+ms*.024)%357
 x+=6*Math.sin(ms*.003+j);box(x,y,3,1,'#ffd3d2');dot(x+1,y+1,'#f48c99')
 }
 c.font='12px neo'

 play.bubbles(bubbles,avoid)
 if(hover)txt(hover[0],Math.min(316,hover[1]),hover[2],G,11,true,true)
 if(ms<rewardUntil){box(119,295,182,23,D);txt(210,311,'의뢰 완료  +30냥',G,12,true)}


 c.restore()
}
