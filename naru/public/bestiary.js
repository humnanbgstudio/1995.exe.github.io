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
 function rogue({k,side,back,step,bite,role,prep,clock,age,left}){
  const lord=role==='두령',axe=lord||role==='도끼병',scout=role==='보초',bow=k===18,bag=role==='약탈꾼'
  const [fold,cloth,light]=lord?['#50202b','#a2312c','#e86239']:axe?['#382833','#794936','#bd8051']:bow?['#203436','#2c6248','#689251']:scout?['#28283a','#485570','#89919b']:bag?['#56402d','#976535','#c79648']:['#491e2b','#9c2d32','#de5234']
  const metal='#85818a',bright='#d1d0bd',skin='#e19962',shadow='#974832'
  const w=lord?11:axe?9:bow?5:scout?7:6,h=lord?10:axe?4:bag?-3:0
  const load=lord&&prep&&left<.24,recover=lord&&!prep&&age>=.22&&age<.56
  const reach=load?2:recover?3:bite?5:prep?-3:0,lean=(side?reach:0)+(bag?3:0),low=(lord?(bite?6:load?3:recover?2:prep?-1:0):bite?3:prep?1:0)+(bag?3:0)
  const arm=(x,y,u,v,col,depth=2)=>{
   for(let j=depth;j>=0;j--)for(let i=-j;i<=j;i++){
    const color=j===depth?ink:j?col:light
    line(x+i,y,u+i,v,color);line(x,y+i,u,v+i,color)
   }
  }
  const shoe=side?3:4
  for(const d of signs){
   const x=d*(shoe+(axe?1:0)+(bite?2:0)+Math.round(step*.7)),y=side?Math.min(0,d*step):Math.min(0,d*step*2)
   arm(d*3,-13,x,y-4,'#514158',3)
   box(x-3,y-7,6,5,'#543631');box(x-3,y-6,6,1,'#ab6b40')
   box(x-3,y-3,side?9:7,4,ink);box(x-2,y-3,side?7:5,2,'#815039')
  }
  c.save();c.translate(lean,low-h)
  if(lord)for(const d of signs){
   shape('#561d29',0,-30,d*11,-28,d*(bite?20:17),-3+h,d*10,-5+h,d*7,-2+h,d*2,-7+h)
   shape(cloth,d*8,-28,d*13,-24,d*15,-2,d*11,-5)
   line(d*8,-27,d*14,-16,light)
   line(d*9,-23,d*12,-6+h,cloth)
  }
  if(bow){
   arm(-6,-14,-10,-33,'#7d4936',3)
   for(let j=0;j<3;j++){line(-9+j,-30,-14+j*3,-40,ivory);box(-15+j*3,-41,2,4,cloth)}
  }
  const parcel=()=>{oval(-7,-23,9,11,'#96552f');disk(-9,-26,5,6,'#c78946');line(-14,-28,0,-19,ivory);box(-13,-36,6,4,'#af7139')}
  if(bag&&!back)parcel()
  const waist=-12+h-low
  shape(ink,-w,-27,-3,-30,4,-30,w,-26,w-1,-17,w+2,waist,2,waist+2,0,waist-2,-w-2,waist+1)
  shape(fold,-w+1,-26,0,-29,w-1,-26,w-2,-17,w,waist-1,3,waist,-w,waist-1)
  shape(cloth,-w+1,-25,-1,-28,3,-21,0,waist-1,-w+2,waist-1)
  line(-5,-28,1,-22,light);line(5,-27,-4,-18,ivory)
  if(axe||scout)for(let j=-24;j<waist-1;j+=4)
   for(let i=-w+2;i<w-2;i+=4){box(i,j,3,3,fold);box(i,j,3,1,i<0?light:cloth);dot(i,j+1,lord?'#efae52':metal)}
  box(-w,-18+h/2,w*2,4,ink);box(-w,-17+h/2,w*2,1,'#996039');box(-1,-18+h/2,3,3,'#d5a556')
  for(const d of signs)if(axe||scout){
   oval(d*w,-26,5,4,fold);box(d*w-3,-28,6,3,lord?cloth:metal);box(d*w-3,-28,5,1,lord?'#eba049':bright)
  }
  if(lord)for(const d of signs){
   for(let j=0;j<3;j++){
    box(d*w-5,-30+j*3,11,3,ink);box(d*w-4,-30+j*3,9,2,j?'#834038':'#ba6435')
    box(d*w-4,-30+j*3,6,1,'#e6a958')
   }
  }
  if(back&&bag)parcel()
  c.save();c.translate((side?2:0)+(bag?2:0),-34)
  oval(0,-1,7,8,'#30202a');box(-4,-7,6,2,'#443348')
  if(!bow&&!axe){oval(-3,-9,3,2,fold);line(-6,-4,-12,-1,cloth);line(-11,-1,-14,-2,light)}
  if(!back){
   shape(shadow,-5,-3,5,-3,5,4,2,7,-2,7,-5,4)
   shape(skin,-4,-2,5,-2,5,3,2,6,-2,5,-4,2)
   box(-3,-1,6,4,'#f6c180')
   for(const d of side?[1]:signs){
    const x=side?4:3*d
    line(x+d,-2,x-d,-1,ink);box(x,0,1,2,ink);dot(x-d,0,ivory)
   }
   box(side?4:-1,4,2,1,shadow)
   if(lord||axe){shape(ink,-5,2,0,5,5,2,4,7,1,lord?12:8,-4,7);line(-3,5,0,8,'#553842');box(-2,3,5,1,ink)}
   if(bow||role==='칼잡이')shape(fold,-5,2,1,4,6,2,4,7,-4,6)
  }else{box(-4,1,8,5,ink);line(-3,1,-3,4,'#513542')}
  if(axe&&!lord){oval(0,-5,7,5,'#494957');box(-7,-4,15,2,metal);line(-4,-8,0,-9,bright)}
  else{box(-7,-5,14,3,cloth);box(-5,-5,8,1,light);box(-7,-4,2,4,fold)}
  c.restore()
  const grip=(d,x,y)=>{
   arm(d*w,-24,x,y,fold,3);oval(x,y,3,3,skin);box(x-1,y-1,3,1,ivory)
  }
  if(bow){
   const x=bite?18:14,y=-20,hx=prep?-5:bite?1:5
   grip(1,x,y);grip(-1,hx,y)
   for(let i=0;i<2;i++)for(const d of signs){
    line(x+i,y,x-2+i,y+d*9,i?light:ink);line(x-2+i,y+d*9,x-6+i,y+d*14,'#dc9650')
    line(x-6,y+d*14,hx,y,ivory)
   }
   if(!bite){line(hx,y,x+5,y,bright);box(x+4,y-1,3,3,metal)}
  }else{
   const hx=lord?(load?10:recover?13:bite?17:prep?4:10):bite?14:prep?5:9
   const hy=lord?(load?-35:recover?-12:bite?-9:prep?-33:-18):bite?-15:prep?-32:-18
   let dx=scout?(bite?21:6):axe?(bite?17:prep?-14:7):bite?16:prep?-7:7
   let dy=scout?(bite?0:-24):axe?(bite?10:prep?-14:-19):bite?3:prep?-15:-14
   if(bag){dx=Math.round(dx*.55);dy=Math.round(dy*.6)}
   if(lord){
    dx=load?6:prep?-20:bite?21:recover?22:9
    dy=load?-22:prep?-13:bite?9:recover?-4:-23
   }
   if(!side&&bite){dx=3;dy=back?-19:16}
   const u=hx+dx,v=hy+dy
   const shaft=(a,b)=>[Math.round(hx+dx*a+dy*b),Math.round(hy+dy*a-dx*b)]
   const [x0,y0]=shaft(axe?-.59:-.32,0)
   arm(x0,y0,u,v,'#965937',1)
   if(axe){
    const r=lord?12:7
    if(lord){
     shape(ink,u-11,v-r,u,v-5,u+1,v+5,u-10,v+r,u-14,v+1)
     shape(metal,u-10,v-r+3,u,v-3,u,v+3,u-9,v+r-3,u-12,v)
     line(u-10,v-r+3,u-12,v,bright);line(u-12,v,u-9,v+r-3,ivory)
     line(x0,y0,u,v,'#cc8941')
    }
    shape(ink,u-6,v-r,u+2,v-r+2,u+7,v-r-1,u+9,v+4,u+4,v+r,u-6,v+4)
    shape(metal,u-4,v-r+2,u+5,v-r+2,u+7,v+3,u+3,v+r-2,u-4,v+3)
    line(u+6,v-r+2,u+7,v+3,bright);line(u+7,v+3,u+3,v+r-1,ivory)
    box(u-3,v-3,5,6,fold);box(u-2,v-2,3,4,light)
   }else if(scout){
    shape(bright,...shaft(.84,0),...shaft(1,.12),...shaft(1.34,0),...shaft(1,-.12))
    line(u,v,...shaft(1.34,0),ivory)
   }else{
    shape(metal,...shaft(.1,.11),...shaft(1.3,.17),...shaft(1,-.09),...shaft(.1,-.11))
    line(...shaft(.1,.11),...shaft(1.3,.17),ivory)
    line(...shaft(.1,-.24),...shaft(.1,.24),'#dd9746')
   }
   grip(1,hx,hy)
   if(axe)grip(-1,...shaft(-.35,0))
   else grip(-1,-w-1,bite?-23:-16)
   if(scout){oval(-w-1,-18,7,9,'#65606b');oval(-w-1,-18,5,7,fold);box(-w-2,-20,3,4,ivory)}
  }
  c.restore()
 }
 return function(m,t,ms,age,dead){
  const k=m.k,clock=Math.floor(ms)+(m.id||0)*127
  const pose={k,age,left:m.next-(s?.now||0),role:m.role,prep:m.windup||m.targetTiles?.length,rat:m.rat,side:m.face===1||m.face===2,back:m.face===3,clock,dead,
   walk:t<1,step:t<1?[0,2,1,0,-2,-1][Math.floor(Math.max(0,t)*6)]:0,bite:age>=0&&age<.22}
  if([2,4,16].includes(k))bat(pose)
  else if(k===7)serpent(pose)
  else if(k===3||coats[k])fur(pose)
  else if(k===17||k===18)rogue(pose)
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
 if(hit&&hurt<55)c.filter='brightness(1.65)'
 bestiary(m,t,ms,age,dead)
 c.restore()
 if(death!==null||focused||m.id==null)return
 const v=y-mobHeight(m)
 if(boss){
  const ward=m.k===12&&s.mobs.some(q=>q.k===11)
  txt(x,v-2,mobName(m)+(ward?' [결계]':''),G,12,true,true)
 }
 if(boss||hurt>=0&&hurt<1450){
  art06.reserved.push([x,v,13,4])
  box(x-11,v,23,4,D);box(x-10,v+1,Math.ceil(21*m.hp/m.maxhp),2,G)
 }
}

function mobName(m){
 return m.role==='두령'?'산채두령 · '+m.phase+'단계':m.role&&m.z===32?'산적 '+m.role:m.rat||beasts[m.k]||'적'
}
