// One simulation step is 40 ms. Positions, orders and shots are ordinary save data.
const Fleet=(()=>{
 const V=Voyage
 const types=[
  {speed:25,range:83,power:14,reload:30,armor:0,fee:35},
  {speed:23,range:98,power:18,reload:34,armor:3,fee:75},
  {speed:16,range:115,power:27,reload:44,armor:6,fee:140},
  {speed:35,range:89,power:15,reload:24,armor:1,fee:110},
  {speed:27,range:78,power:12,reload:23,armor:1,fee:48},
  {speed:38,range:69,power:10,reload:19,armor:0,fee:56},
  {speed:15,range:103,power:22,reload:35,armor:7,fee:160},
  {speed:27,range:114,power:24,reload:31,armor:6,fee:210},
  {speed:21,range:121,power:26,reload:37,armor:5,fee:230},
  {speed:34,range:99,power:23,reload:27,armor:4,fee:265},
  {speed:30,range:107,power:20,reload:30,armor:3,fee:190},
  {speed:18,range:129,power:32,reload:45,armor:8,fee:300},
  {speed:20,range:128,power:35,reload:36,armor:10,fee:310},
  {speed:18,range:117,power:29,reload:39,armor:7,fee:330},
  {speed:15,range:109,power:38,reload:42,armor:12,fee:350},
  {speed:29,range:106,power:24,reload:30,armor:5,fee:280},
  {speed:22,range:141,power:39,reload:44,armor:9,fee:420}
 ]
 const roles=['호위','추격','후방'],forms=['쐐기','횡대','종대']
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 const live=u=>u.hp>0&&!u.gone&&!u.captured
 const near=(a,units)=>units.filter(live).sort((u,v)=>dist(a,u)-dist(a,v))[0]
 const label=i=>{const h=types[i];return V.boats[i][0]+'   속력 '+h.speed+'   사거리 '+h.range+'   화력 '+h.power+'   장갑 '+h.armor}
 function place(form,i){
  const side=i%2?-1:1,row=Math.ceil(i/2)
  return form===1?[0,side*row*29]:form===2?[-i*26,0]:[-row*24,side*row*26]
 }
 function begin(s,practice){
  const fleet=s.fleet||[],form=s.formation||0
  const b=s.battle={practice,form,frame:0,wind:practice?1:s.trip.wind,auto:true,paused:false,shots:[],sparks:[],units:[],focus:0}
  function unit(kind,x,y,hp,foe,role=0){
   b.units.push({kind,x,y,hp,foe,role,vx:0,vy:0,angle:foe?Math.PI:0,cd:foe?35+(b.units.length-b.count)*15:0,hit:0})
  }
  const x=form===2?128:79
  unit(s.boat,x,116,practice?100:s.hull,false)
  const wings=practice&&!fleet.length?[{kind:1,role:0},{kind:3,role:1}]:fleet
  wings.forEach((u,j)=>{
   const [dx,dy]=place(form,j+1)
   unit(u.kind,x+(u.role===1?30:dx),116+dy,practice?100:u.hp,false,u.role)
  })
  const joint=!practice&&s.trip.partner!=null
  const n=practice?Math.min(3,b.units.length):Math.min(4,1+Math.floor(b.units.filter(live).length/2))
  if(joint){
   unit(7,x+25,151,s.trip.partnerHP??100,false,0)
   b.units.at(-1).partner=true
  }
  b.count=b.units.length
  for(let i=0;i<n;i++)unit([1,3,0,2][i],255+i%2*24,[115,69,163,135][i],practice?84:78,true)
 }
 function selected(b){
  const i=b.selected||0
  return live(b.units[i])?i:0
 }
 function select(b,i){
  if(i==null){
   i=selected(b)
   do{i=(i+1)%b.count}while(!live(b.units[i])&&i)
  }
  if(i>=0&&i<b.count&&live(b.units[i]))b.selected=i
 }
 function target(b,i=selected(b)){
  const enemies=b.units.slice(b.count).filter(live)
  const id=i?b.units[i].focus??b.focus:b.focus
  return enemies.find(u=>b.units.indexOf(u)===id)||near(b.units[i],enemies)
 }
 function focus(b,id){
  const i=selected(b)
  if(id==null){
   const ids=b.units.map((u,j)=>u.foe&&live(u)?j:-1).filter(j=>j>=0)
   id=ids[(ids.indexOf(b.units.indexOf(target(b,i)))+1)%ids.length]
  }
  if(!b.units[id]?.foe||!live(b.units[id]))return
  if(i)b.units[i].focus=id
  else b.focus=id
  delete b.units[i].board
  delete b.units[i].salvo
 }
 function steer(b,dest){
  const i=selected(b),ctrl=i?b.units[i]:b
  b.retreat=false;ctrl.auto=false;ctrl.dest=dest
  delete b.units[i].board
 }
 function arm(b){
  const i=selected(b),u=b.units[i],aim=target(b)
  if(!aim||b.retreat||u.board!=null)return '접선이나 이탈을 먼저 해제하세요.'
  if(u.cd)return '재장전 중입니다.'
  if(dist(u,aim)>types[u.kind].range)return '사거리 밖입니다. 적선에 더 접근하세요.'
  u.salvo=b.units.indexOf(aim)
  return b.paused?'발사 대기 · 정지 해제 시 발사':''
 }
 function grapple(b){
  const i=selected(b),u=b.units[i],aim=target(b)
  if(u.board!=null){delete u.board;return}
  if(!aim)return
  if(i&&u.hp<23)return '선체가 약해 접선할 수 없습니다.'
  b.retreat=false
  const id=b.units.indexOf(aim)
  for(const a of b.units)if(a.board===id)delete a.board
  u.board=id;delete u.salvo
  const ctrl=i?u:b
  ctrl.auto=true;ctrl.dest=null
 }
 function checkEnd(b){
  const enemies=b.units.slice(b.count)
  if(!b.units[0].hp)b.result='기함 파손'
  else if(!enemies.some(live))b.result=enemies.some(u=>u.gone)?'적선 퇴각':'전원 격퇴'
  else if(b.retreat&&b.units[0].x<=11)b.result='이탈 성공'
  else if(b.frame>=1500)b.result='교전 종료'
 }
 // The naval clock stops while both crews are on the same deck.
 const tells=['적이 칼을 높이 들었다. 내려치는 칼을 막아라.','칼이 맞물렸다. 옆으로 돌아라.','적이 뒤로 물러나며 빈틈을 보인다. 밀어붙여라.']
 function duel(s,action){
  const b=s.battle,d=b?.duel
  if(!d||b.result||![0,1,2,3].includes(action))return
  const u=b.units[d.friend],e=b.units[d.enemy]
  if(action===3){
   delete b.duel;u.cd=Math.max(20,u.cd)
   return '접선을 풀었습니다.'
  }
  const counter=action===d.tell
  const guard=s.crew.includes(3)&&d.friend===0
  if(counter)d.morale-=guard?3:2
  else{
   u.hp=Math.max(0,u.hp-(guard?6:10))
   d.stamina--
  }
  d.round++
  d.tell=(d.tell+1+(e.kind+d.round)%2)%3
  d.report=counter?'상대가 밀린다!':'반격을 받았다!'
  if(d.morale<=0){
   e.captured=true
   ;(b.prizes??=[]).push({kind:e.kind,hp:e.hp,keep:false})
   delete b.duel
   checkEnd(b)
   return V.boats[e.kind][0]+' 나포 성공'
  }
  if(!d.stamina||!u.hp){
   delete b.duel
   u.cd=types[u.kind].reload
   checkEnd(b)
   return '백병전 실패 · 선체 '+u.hp+'%'
  }
 }
 function victory(b){return b.result==='전원 격퇴'||b.result==='적선 퇴각'}
 const price=p=>Math.max(8,Math.floor(types[p.kind].fee*p.hp/200))
 function loot(s){
  const b=s.battle
  const prizes=(!b.practice&&victory(b))?b.prizes||[]:[]
  const free=4-(s.fleet||[]).length
  const keep=prizes.filter(p=>p.keep).slice(0,free)
  const sold=prizes.filter(p=>!keep.includes(p)).reduce((sum,p)=>sum+price(p),0)
  const cargo=Math.min(prizes.length,Math.max(0,Math.floor((V.capacity(s)-V.load(s.hold))/V.G['쌀'][1])))
  return {keep,sold,cargo}
 }
 function togglePrize(s,i){
  const b=s.battle,p=b?.prizes?.[i]
  if(!p||b.practice||!victory(b))return
  if(!p.keep&&(s.fleet||[]).length+loot(s).keep.length>=4)return '동행선은 최대 네 척입니다.'
  p.keep=!p.keep
 }
 function step(s,keys={}){
  const b=s.battle
  if(!b||b.result||b.paused||b.duel)return
  b.frame++
  const f=b.units[0],friends=b.units.slice(0,b.count),enemies=b.units.slice(b.count)
  b.sparks=b.sparks.filter(z=>--z.life>0)
  let sound=false
  for(const [i,u] of b.units.entries()){
   if(!live(u))continue
   const h=types[u.kind],op=u.foe?friends:enemies
   let aim=u.foe?near(u,friends):target(b,i)
   if(!aim)continue
   const d=dist(u,aim)
   let x=aim.x,y=aim.y,stop=h.range*.65,fire=true
   if(u.foe){
    if(u.hp<=24||b.frame>1050)u.run=true
    if(u.run){
     u.order='도주';x=350;y=u.y;stop=0;fire=false
     if(u.x>=311){u.gone=true;continue}
    }else{
     u.order=d>h.range?'추격':'포격'
     y+=Math.sin(b.frame/38+i)*22
     if(d<38){x=u.x+(u.x>aim.x?48:-48);stop=0}
    }
   }else if(!i){
    if(friends.slice(1).some(z=>live(z)&&z.role!==2))stop=h.range*.81
   }else{
    const [dx,dy]=place(b.form,i)
    if(u.hp<23||u.role===2){
     x=f.x-40+dx*.4;y=f.y+(i%2?-1:1)*(16+i*5);stop=3
    }else if(u.role===0){
     x=f.x+dx;y=f.y+dy;stop=3
     const threat=near(f,enemies)
     if(threat&&dist(f,threat)<112){
      const a=Math.atan2(threat.y-f.y,threat.x-f.x)
      const ahead=b.form===0?37+dx*.5:b.form===1?14:46+dx*.64
      x=f.x+ahead*Math.cos(a)-dy*Math.sin(a)
      y=f.y+ahead*Math.sin(a)+dy*Math.cos(a)
     }
    }else{y+=(i%2?22:-22);stop=h.range*.34}
   }
   if(!u.foe){
    const ctrl=i?u:b
    if(u.board!=null&&(b.retreat||!live(b.units[u.board])||(i&&u.hp<23)))delete u.board
    if(b.retreat){x=-30;y=u.y;stop=0}
    else if(u.board!=null){
     aim=b.units[u.board];x=aim.x;y=aim.y;stop=20;fire=false
    }else if(ctrl.auto===false&&(!i||u.hp>=23)){
     const k=i===selected(b)?keys:{}
     const dx=+!!k.arrowright- +!!k.arrowleft,dy=+!!k.arrowdown- +!!k.arrowup
     x=dx||dy?u.x+dx*60:ctrl.dest?.x??u.x
     y=dx||dy?u.y+dy*60:ctrl.dest?.y??u.y
     stop=2
    }
   }
   const a=Math.atan2(y-u.y,x-u.x),moving=Math.hypot(x-u.x,y-u.y)>stop
   const weight=i===0?1-.2*V.load(s.hold)/V.capacity(s):1
   const v=moving?(h.speed+(i===0&&V.fitted(s,'sail')?4:0))*weight*(1+.17*b.wind*Math.cos(a))/25:0
   u.vx+=(Math.cos(a)*v-u.vx)*.17;u.vy+=(Math.sin(a)*v-u.vy)*.17
   if(moving)u.angle+=Math.atan2(Math.sin(a-u.angle),Math.cos(a-u.angle))*.17
   u.x=clamp(u.x+u.vx,9,u.foe?314:305);u.y=clamp(u.y+u.vy,52,174)
   u.hit=Math.max(0,u.hit-1);u.cd=Math.max(0,u.cd-1)
   if(dist(u,aim)>h.range)aim=near(u,op)
   if(!u.foe){
    if(u.salvo!=null){
     aim=b.units[u.salvo];delete u.salvo
     if(!live(aim))fire=false
    }else if(u.manual)fire=false
    if(friends.some(z=>live(z)&&z.board!=null&&b.units[z.board]===aim))fire=false
   }
   if(fire&&aim&&dist(u,aim)<=h.range&&!u.cd){
    const angle=Math.atan2(aim.y-u.y+aim.vy*9,aim.x-u.x+aim.vx*9)
    b.shots.push({x:u.x,y:u.y,dx:Math.cos(angle)*4,dy:Math.sin(angle)*4,foe:u.foe,
      life:Math.ceil(h.range/4)+1,power:u.foe?Math.ceil(h.power*.66):h.power+(!i&&V.fitted(s,'gun')?6:0)+(!i&&s.crew.includes(3)?5+V.rank(s,3)*2:0)})
    u.cd=h.reload;sound=true
   }
  }
  // Separate overlapping hulls, including ships regrouping after pursuit.
  for(let i=0;i<b.units.length;i++)for(const w of b.units.slice(i+1)){
   const u=b.units[i],d=dist(u,w)
   if(!live(u)||!live(w)||d>=21)continue
   const a=Math.atan2(w.y-u.y,w.x-u.x)
   for(const z of [u,w]){
    const push=(21-d)*(z===u?-.5:.5)
    z.x=clamp(z.x+push*Math.cos(a),9,z.foe?314:305)
    z.y=clamp(z.y+push*Math.sin(a),52,174)
   }
  }
  b.shots=b.shots.filter(p=>{
   p.x+=p.dx;p.y+=p.dy
   const u=(p.foe?friends:enemies).find(z=>live(z)&&dist(z,p)<10)
   if(!u)return --p.life>0
   const armor=types[u.kind].armor+(u===f&&V.fitted(s,'armor')?3:0)
   u.hp=Math.max(0,u.hp-Math.max(3,p.power-armor));u.hit=6
   b.sparks.push({x:p.x,y:p.y,life:12})
   return false
  })
  checkEnd(b)
  if(!b.result)for(const [i,u] of friends.entries()){
   if(!live(u)||u.board==null)continue
   const j=u.board,e=b.units[j]
   if(!live(e)){delete u.board;continue}
   if(dist(u,e)>40)continue
   b.duel={friend:i,enemy:j,stamina:3,morale:e.hp>45?6:4,tell:j%3,round:0}
   delete u.board
   break
  }
  return sound
 }
 function finish(s){
  const b=s.battle
  if(!b?.result)return
  const prize=loot(s)
  delete s.battle
  if(b.practice)return
  s.hull=b.units[0].hp
  ;(s.fleet||[]).forEach((u,j)=>u.hp=b.units[j+1].hp)
  for(const p of prize.keep)(s.fleet??=[]).push({kind:p.kind,hp:p.hp,role:0})
  s.money+=prize.sold
  for(let j=0;j<prize.cargo;j++)s.hold.push(V.item(s,'쌀'))
  const ally=b.units.find(u=>u.partner)
  if(ally)s.trip.partnerHP=ally.hp
  s.trip.event=''
  if(!s.hull)return V.rescue(s)
  const won=b.result==='전원 격퇴',pay=won?35:b.result==='적선 퇴각'?12:0
  if(pay){V.repel(s);s.money+=pay;s.rep+=won?2:1;if(s.story)s.story.escorts=(s.story.escorts||0)+1}
  return V.note(s,b.result+(pay?' · 포상 '+pay+'냥':''))
 }
 return {types,roles,forms,label,begin,target,cycle:focus,focus,select,selected,steer,arm,grapple,tells,duel,loot,togglePrize,price,victory,step,finish,live}
})()
