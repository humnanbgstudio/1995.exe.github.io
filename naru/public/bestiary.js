// Integer pixel silhouettes, relative to the occupied tile's foot.
function mobHeight(m){
 return m.role==='두령'?65:m.rat==='거대쥐'?32:[29,27,36,19,48,28,28,26,22,47,36,27,48,45,29,36,36,44,44][m.k]
}
const bestiary=(()=>{
 const ink='#191520',ivory='#f6dfb1',rose='#d18475',ember='#ffb855'
 const signs=[-1,1]
 function oval(x,y,w,h,color){
  disk(x,y,w,h,ink);disk(x,y,w-1,h-1,color)
 }
 // Fill concave membranes and cloth with horizontal pixel runs.
 function shape(color,...p){
  const ys=p.filter((_,i)=>i%2)
  for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
   const xs=[]
   for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const a=p[i+1],b=p[j+1]
    if((a>y)!==(b>y))xs.push(Math.round(p[i]+(p[j]-p[i])*(y-a)/(b-a)))
   }
   xs.sort((a,b)=>a-b)
   for(let i=0;i<xs.length;i+=2)box(xs[i],y,xs[i+1]-xs[i]+1,1,color)
  }
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)line(p[j],p[j+1],p[i],p[i+1],ink)
 }
 function mirror(d,paint){
  c.save();c.scale(d,1);paint();c.restore()
 }
 function bat({k,side,back,clock,bite,dead}){
  const lord=k===4,mine=k===16
  const [low,web,bone,tip]=lord?['#502534','#a03d3c','#ee9251','#ffe39b']:mine?
   ['#293746','#41727a','#74b8ab','#c4ecce']:['#392842','#824964','#cb8294','#f5cbb0']
  const phase=dead?3:bite?1:[0,1,2,3,2,1][Math.floor(clock/(lord?103:69))%6]
  const [w,h,joint]=[[17,-13,-11],[20,-5,-7],[19,3,-4],[15,10,1]][phase]
  c.translate(0,(lord?-23:-16)+[1,0,-2,-1][phase]+(dead?11:0))
  for(const d of signs)mirror(d,()=>{
   const x=w+(lord?6:0)-(side&&d===1?5:0),y=h-(lord?4:0)
   const u=Math.floor(x*.56),v=joint-(lord?3:0),rib=Math.round((y+v)/2)+7
   shape(low,2,-2,u,v,x-3,y-1,x,y+2,x-4,rib-2,x-6,rib+2,u-2,v+8,5,7,2,3)
   line(3,-2,u,v+1,bone);line(u,v+1,x-2,y,bone)
   line(u,v+2,x-6,rib+1,web);line(u+1,v+3,x-6,rib,web);line(u,v+2,5,5,web)
   line(u-1,v+3,u-2,v+7,bone);line(u+1,v+2,x-5,rib-2,bone)
   dot(u,v,tip);dot(u-1,v-1,tip)
   if(lord){line(7,4,5,11,bone);line(9,2,6,8,web)}
  })
  const a=side?3:0
  oval(0,2,lord?7:4,lord?9:6,low)
  for(const d of signs){
   line(d*2,6,d*3,lord?12:9,bone)
   const x=a+d*(lord?5:3)
   shape(web,x-d*3,-3,x+d,-(lord?13:9),x+2*d,-4,x+d,0)
   line(x,-4,x+d,-7,bone)
  }
  oval(a,-1,lord?6:4,lord?5:4,low)
  if(back){line(-2,0,0,4,web);line(0,4,2,0,web);return}
  for(const d of side?[1]:signs){
   const x=a+d*(lord?4:2)
   box(x-1,-2,3,2,ink);box(x,-2,lord?2:1,1,ember)
   line(a+d,2,a+d*2,3,ivory)
  }
  dot(a,0,rose);line(a-1,5,a+1,5,bone)
  if(lord){line(-3,-7,0,-4,ember);line(0,-4,3,-7,ember);dot(0,-6,ivory)}
 }
 // Shoulder height, haunch width, head radius and three fur tones.
 const coats={
  0:[8,7,5,'#926d58','#d8bb91','#fff0ca'],
  1:[12,10,6,'#843427','#c85d2d','#ef9952'],
  5:[12,10,6,'#553732','#9b6142','#d3995c'],
  6:[12,13,7,'#3e2930','#674135','#a5714d'],
  8:[8,11,5,'#553335','#935b3e','#ca8952'],
  13:[16,11,5,'#744336','#b47a47','#e7b36a'],
  14:[13,12,6,'#353144','#5e5a69','#9b9a9c'],
  새끼들쥐:[5,5,3,'#694341','#ab7560','#d19b79'],
  들쥐:[6,7,4,'#523534','#875442','#c8966c'],
  회색쥐:[7,8,4,'#403543','#746674','#ada0a0'],
  붉은쥐:[8,9,5,'#53232e','#9a3b32','#cf6447'],
  거대쥐:[12,14,7,'#37232e','#6a3a38','#a9694a']
 }
 function fur({k,rat,side,back,step,bite,clock,walk}){
  const mouse=k===3,bunny=k===0,boar=k===6,deer=k===13,otter=k===8,giant=rat==='거대쥐'
  const [h,r,n,low,base,high]=coats[mouse?rat||'들쥐':k]
  const w=side?r:Math.ceil(r*.73),l=deer?10:mouse||otter||bunny?2:5
  const height=h-l+2,belly=Math.ceil(height*.72),cx=side?-2:0,cy=-h+(walk&&!step?1:0)
  const tail=()=>{
   const x=side?-w:0,y=back?-4:cy,dy=Math.floor(Math.sin(clock/225)*2)
   if(mouse||otter){
    for(const edge of [true,false])for(let i=r+6;i>=0;i--){
     const u=x-i,v=y+Math.round(3*Math.sin(i*.39))+dy+(back?1:0)
     if(edge)disk(u,v,otter?Math.max(1,4-Math.floor(i/5)):1,otter?2:1,ink)
     else if(otter)disk(u,v,Math.max(0,3-Math.floor(i/5)),1,base)
     else dot(u,v,rose)
    }
   }else if(bunny||deer)oval(x-2,y-1,3,3,ivory)
   else if(boar){line(x,y,x-4,y-3,ink);line(x-4,y-3,x-2,y-6,ink)}
   else{
    const up=k===14?5:-8+dy
    shape(low,x,y,x-6,y+up-3,x-12,y+up-4,x-8,y+up+3,x-4,y+4)
    line(x-1,y,x-7,y+up,base);line(x-7,y+up,x-10,y+up-2,k===1?ivory:high)
   }
  }
  if(!back)tail()
  function foot(d,far){
   const x=d*(w-3)+(side?(far?-1:1)*d*step:0),y=(far?-3:0)-(side?0:Math.max(0,d*step))
   const u=x+(deer?1:0)
   box(u-2,cy,4,y-cy,ink);box(u-1,cy,2,y-cy-1,far?low:base)
   box(u-2,y-2,5,3,ink);box(u-1,y-2,3,2,mouse?rose:bunny?ivory:high)
  }
  signs.forEach(d=>foot(d,true))
  oval(cx,cy,w,belly,low)
  disk(cx,cy-1,w-1,belly-2,base)
  disk(cx-1,cy-Math.floor(belly/2),Math.max(1,w-4),1,high)
  if(deer)for(const i of [-8,-5,-2,0])dot(i,cy+(i%3),ivory)
  if(boar||giant||k===14)for(let i=-4;i<6;i+=3){
   line(i,cy-belly,i-2,cy-belly-2,ink);line(i,cy-belly+1,i-1,cy-belly-1,high)
  }
  signs.forEach(d=>foot(d,false))
  if(!side){
   disk(cx,cy,w-2,Math.max(1,belly-2),base)
   if(!back&&!mouse&&!boar)disk(0,cy+3,3,3,bunny?ivory:high)
  }
  if(bunny&&side)oval(-4,-5,4,4,base)
  const u=side?w-1:0,v=cy+(back?-4:deer?-9:side?(mouse?1:-2):mouse?2:1)+(bite?2:0)
  if(deer)shape(base,u-4,cy,u-3,v-1,u+2,v,u+2,cy+2)
  c.save();c.translate(u,v)
  for(const d of signs){
   const x=d*(n-1)
   if(mouse||otter){
    oval(x,-n+1,giant?4:mouse?3:2,giant?4:mouse?3:2,low)
    disk(x,-n+1,mouse?1:0,1,mouse?rose:high)
   }else{
    const len=bunny?10+(d===1?1:-1):deer?3:5
    const tip=x+(side?-3:d*2)
    shape(base,x-d*3,-n+2,tip,-n-len,x+d*2,-n+1,x,-1)
    line(x,-n+1,tip,-n-len+2,bunny?rose:low)
    if(deer){
     line(x,-5,x+d*2,-14,ivory);line(x+d,-9,x+d*5,-12,ivory);line(x,-8,x-d*2,-11,high)
    }
   }
  }
  oval(0,0,n,n,base)
  line(-n+2,-n+1,1,-n+1,high)
  if(!back){
   const muzzle=side?n-1:0
   disk(muzzle,2,n-2,2,boar?rose:mouse?high:ivory)
   for(const d of side?[1]:signs){
    const a=d*(n-2)
    box(a-1,-1,2,2,ink);dot(a,-1,giant||boar||k===14?ember:ivory)
    if(!mouse&&!otter)line(a-d,-3,a+d,-4,low)
    if(boar||giant)line(muzzle+d*3,4,muzzle+d*5,1,ivory)
    if(mouse||otter)line(muzzle+d*2,2,muzzle+d*(n+2),3,high)
   }
   const nose=side?muzzle+n-3:0
   box(nose-1,2,3,2,ink)
   if(bite){box(nose-2,4,5,2,'#812637');dot(nose+1,4,ivory)}
  }
  c.restore()
  if(back)tail()
  if(giant||boar||k===14){
   for(const a of [-4,-1,2])line(a-2,cy-belly+2,a,cy-belly+4,high)
  }
 }
 function serpent({clock,side,back,bite}){
  for(let i=0;i<24;i++){
   const x=Math.round(Math.sin(clock/275+i*.34)*5)+(side?Math.floor(i*.2):0)
   const y=-2-Math.floor(i*.62)
   disk(x,y,i<5?1:3,2,ink);disk(x,y,i<5?0:2,1,i%5?'#408681':'#edb86a')
   if(i===23){
    oval(x,y,5,4,'#266365');line(x-3,y-2,x,y-3,'#8cc4a6')
    if(!back){
     for(const d of side?[1]:signs)dot(x+d*3,y,ember)
     line(x-1,y+2,x+2,y+2,ivory)
     if(bite)line(x,y+3,x+3,y+7,rose)
    }
   }
  }
 }
 function spirit({k,side,back,clock,bite,step,dead}){
  const water=k===9,spark=k===11,keeper=k===12,stone=k===15
  const [dark,mid,hi,light]=water?['#223041','#295560','#53968c','#a7e4ca']:stone?
   ['#352d40','#605064','#998391','#95ebe4']:['#542330','#a13c29','#e27032','#ffe486']
  const bob=Math.round(2*Math.sin(clock/175))
  if(spark){
   for(let i=-6;i<=6;i++){
    const h=11-Math.abs(i)+Math.round(4*Math.sin(clock/106+i*1.25))
    line(i,-7+bob,i,-8-h+bob,mid)
    line(i,-8+bob,i,-6-h+bob,hi)
    dot(i,-12-h+bob,light)
   }
   oval(0,-7+bob,5,5,dark)
   for(const d of signs)line(d,-7+bob,3*d,-8+bob,light)
   return
  }
  if(water||keeper)c.translate(0,bob-7)
  if(stone){
   for(const d of signs)oval(7*d+step*d,-4-Math.max(0,d*step),6,4,dark)
   c.translate(bite?2:step,dead?5:bite?3:-Math.abs(step))
   for(const [x,y] of [[-6,-27],[1,-31],[6,-26]]){
    shape(hi,x-3,-20,x,y,x+3,y+3,x+2,-18)
    line(x,y+2,x+1,-22,light)
   }
  }
  shape(dark,-6,-22,7,-22,11,-4,5,-1,0,-4,-6,-1,-10,-3)
  for(const d of signs)mirror(d,()=>{
   if(water){
    for(let i=0;i<3;i++){
     const x=3+i*3
     line(x,-13,x+Math.round(Math.sin(clock/180+i)*3),i*2-2,i===1?hi:mid)
    }
   }else{
    shape(mid,1,-17,6,-19,9,-5,4,-3)
    line(3,-14,7,-6,hi)
   }
   const u=12+(bite?3:0),v=bite?-17:-10
   shape(mid,6,-18,11,-20,u+4,v,u,v+4,6,-9)
   line(9,-18,u+2,v,hi)
   oval(u,v,stone?5:3,stone?5:3,dark)
   line(u-2,v-2,u+1,v-3,stone?hi:light)
   if(!stone&&!water){
    shape(hi,3,-23,12,-31,9,-23,6,-20)
    line(6,-24,10,-28,light)
   }
  })
  if(!water&&!stone){
   box(-7,-10,15,4,ink);box(-6,-9,13,2,'#906044');box(-1,-10,3,3,ember)
   line(14,-3,16,-24,ink);line(15,-3,17,-24,'#c69056')
   if(keeper){oval(17,-27,4,5,mid);line(17,-29,17,-25,light)}
  }
  oval(0,-20,9,8,dark)
  if(water){
   for(let i=-9;i<=9;i+=3)line(i,-21,i-2,-10+Math.round(Math.sin(i+clock/180)*3),ink)
   shape(mid,-10,-24,-3,-28,4,-28,10,-23,1,-25)
   box(-2,-30,5,3,hi)
  }else{
   shape(mid,-8,-22,-4,-27,5,-27,8,-22,3,-21,0,-23,-4,-21)
   line(-4,-26,3,-26,hi)
   if(keeper){box(-9,-27,19,3,ink);line(-8,-26,8,-26,ember);box(-2,-28,5,4,light)}
  }
  if(back)return
  c.translate(side?3:0,0)
  for(const d of signs){
   line(d,-20,5*d,-21,ink);line(2*d,-19,5*d,-20,light)
   if(!stone&&!water)line(4*d,-14,5*d,-17,ivory)
  }
  if(water)box(-1,-16,3,2,hi)
  if(stone)line(-2,-15,3,-16,hi)
 }
 function rogue({k,side,back,step,bite,role,prep}){
  const chief=role==='두령',axe=chief||role==='도끼병'
  if(chief)c.scale(1.35,1.35)
  if(prep)c.translate(-2,-2)
  if(role==='약탈꾼'){
   oval(-8,-22,9,11,'#92522f');oval(-10,-23,6,8,'#c08447')
   line(-14,-29,-7,-18,ivory);box(-11,-34,7,3,'#c29652')
  }

  const bow=k===18,cloth=({'약탈꾼':'#c38d3d','보초':'#5c6484','칼잡이':'#8f4343','두령':'#b72f21','도끼병':'#64626c','호위궁수':'#803963'})[role]||(bow?'#416051':'#893836'),fold=bow?'#27383b':'#522536',trim=bow?'#84a075':'#c46242'
  for(const d of signs){
   const x=d*(side?3+step:4),y=side?0:Math.min(0,d*step)
   box(x-3,y-14,7,14,ink);box(x-2,y-13,5,9,'#4c4551')
   box(x-2,y-5,5,2,'#ad8456');box(x-3,y-3,side?9:7,3,ink)
  }
  shape(fold,-6,-26,6,-26,9,-11,3,-9,0,-13,-5,-9,-9,-11)
  shape(cloth,-6,-25,5,-26,4,-16,-6,-15)
  line(-5,-25,1,-18,trim);line(5,-25,-4,-15,trim)
  box(-7,-17,15,3,ink);box(0,-17,3,3,'#cb9b5d')
  for(const d of signs){
   const x=side?d*6:d*9
   oval(x,-21,4,6,fold);line(x-2,-24,x,-19,cloth)
   oval(x,-16,3,3,'#bd8359')
  }
  if(bow)for(let i=1;i<=3;i++)line(-7,-20,-9-i*2,-27-i,ivory)
  const x=side?2:0
  oval(x,-31,7,7,'#342735')
  oval(x-2,-38,3,2,ink)
  if(!back){
   box(x-5,-33,11,6,'#d79564')
   for(const d of side?[1]:signs)box(x+d*3,-32,2,2,ink)
   line(x-5,-28,x,-26,fold);line(x,-26,x+5,-28,fold)
  }
  box(x-7,-36,15,3,cloth);line(x-5,-36,x+4,-36,trim)
  line(x-6,-35,x-12,-31,cloth)
  if(axe){
   for(const d of signs){
    box(6*d-3,-27,8,5,ink);box(6*d-2,-26,6,3,chief?'#c58a42':'#787f89')
    line(2*d,-34,9*d,-39,ivory)
   }
   box(-7,-39,15,4,chief?'#d8a338':'#777b7d')
   if(chief){box(-1,-44,3,8,'#cd2d23');box(-3,-29,7,5,ink)}
   const X=bite?23:prep?3:15,Y=bite?-8:prep?-45:-34
   line(8,-13,X,Y,ink);line(9,-13,X+1,Y,'#b77b48')
   shape('#5f6673',X-7,Y-4,X+5,Y-2,X+8,Y+7,X,Y+4,X-7,Y+6)
   line(X-7,Y+6,X,Y+4,ivory);line(X,Y+4,X+8,Y+7,ivory)
   box(X-1,Y-2,3,5,'#bd793c')
  }else if(role==='보초'){
   const u=bite?24:12,v=bite?-16:-40
   line(7,-5,u,v,ink);line(8,-5,u+1,v,'#d4a466');shape(ivory,u-2,v,u+1,v-6,u+3,v)
   box(-13,-25,10,15,ink);box(-12,-24,8,13,'#70738f');box(-10,-21,4,6,'#d6a555')
  }else if(bow){
   line(10,-30,15,-20,'#e2ad69');line(15,-20,11,-7,'#e2ad69')
   line(10,-30,bite?3:9,-19,ivory);line(bite?3:9,-19,11,-7,ivory)
   if(!back)line(6,-19,18,-19,ink)
  }else{
   const x=bite?23:14,y=bite?-13:-31
   shape('#9fadb2',10,-17,x,y,13,-16)
   line(11,-17,x,y,ivory);line(8,-18,14,-16,ember)
  }
 }
 return function(m,t,ms,age,dead){
  const k=m.k,clock=Math.floor(ms)+(m.id||0)*127
  const pose={k,role:m.role,prep:m.targetTiles?.length,rat:m.rat,side:m.face===1||m.face===2,back:m.face===3,clock,dead,
   walk:t<1,step:t<1?[0,2,1,0,-2,-1][Math.floor(Math.max(0,t)*6)]:0,bite:age>=0&&age<.22}
  if([2,4,16].includes(k))bat(pose)
  else if(k===7)serpent(pose)
  else if(k===3||coats[k])fur(pose)
  else if(k===17||k===18)rogue({...pose,bite:pose.bite||pose.prep&&k===18})
  else spirit(pose)
 }
})()
function drawMob(m,x,y,t,ms,death=null,focused=false){
 const age=(s?.now??0)-m.attack
 const hurt=(death??(ms-(moving.get(m.id)?.hurt??-999)))-160
 const hit=hurt>=0&&hurt<110,dead=death!==null&&death>=265
 const boss=m.role==='두령'||[4,9,12].includes(m.k)||m.rat==='거대쥐'
 if(m.shot&&age>=0&&age<.36){
  const [u,v]=pos({x:m.shot[0],y:m.shot[1]}),k=age/.36
  const sx=x+(u-x)*k,sy=y-17+(v-y)*k
  line(sx,sy,sx-(u-x)*.13,sy-(v-y)*.13,G);disk(sx,sy,2,1,P)
 }
 const [dx,dy]=[[0,1],[-1,0],[1,0],[0,-1]][m.face]||[0,1]
 const hop=m.k===0&&t<1?Math.round(4*Math.sin(Math.PI*t)):0
 const push=hit?-3:age>=0&&age<.26?Math.round(5*Math.sin(age*12)):0
 shade(x,y,boss?13:m.k===3?6:9,2)
 c.save()
 c.translate(Math.round(x+push*dx),Math.round(y+push*dy-(hit?2:hop)))
 if(m.face===1)c.scale(-1,1)
 if(dead){
  const phase=Math.min(2,Math.floor((death-265)/66))
  if(m.k===15){
   for(let i=-3;i<=3;i++)box(i*(5+phase),-3-((i*i+phase)%4),4,4,i%2?'#998391':'#605064')
  }else if(m.k===17){
   c.translate(0,6);line(2,-9,19,-1,'#e6ceb0')
  }else if(m.k===6||m.k===3){
   c.translate(0,2);line(-8,-5,-(m.k===3?19:11),-1,'#ba856a')
  }
  c.scale(1,[.75,.5,.25][phase])
 }
 if(hit)c.filter='brightness(1.5)'
 bestiary(m,t,ms,age,dead)
 c.restore()
 if(death!==null||focused||m.id==null)return
 const v=y-mobHeight(m)
 if(boss){
  const ward=m.k===12&&s.mobs.some(q=>q.k===11)
  txt(x,v-2,mobName(m)+(ward?' [결계]':''),G,12,true,true)
 }
 if(boss||hurt>=0&&hurt<1450){
  box(x-11,v,23,4,D);box(x-10,v+1,Math.ceil(21*m.hp/m.maxhp),2,G)
 }
}

function mobName(m){
 return m.role==='두령'?'산채두령 · '+m.phase+'단계':m.role&&m.z===32?'산적 '+m.role:m.rat||beasts[m.k]||'적'
}
