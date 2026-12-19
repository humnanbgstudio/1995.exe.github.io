// Native masks. The crown, hairline, ears and nape are registered to the neck.
const faces=[
 [
 `......xxxx......
.....xhhjhx.....
.....xrrtrx.....
...xxhhjjhhxx...
..xhjjkkjjjjhx..
.xhjkkjjhjhjjhx.
.xjjjjhhhjhhjhx.
xhjhhhaahhaahhhx
xhhhhafffaffahhx
xhhafxxffffxxahx
.xsaffxflffxfsx.
.xsaffxffffxfsx.
..xasffflfffsx..
...xafffrrffax..
....xasssssax...
.....xxxxxxx....`,
 `.....xxxx......
....xhjkhx.....
....xtrrrx.....
..xxhhjjjhxx...
.xhjjkkjjjjhx..
.xjkkjjjjhjhhx.
xjjjjjhhjjhhxhx
xhjhhhhhhaffax.
xhhhhhhhaffffx.
xhhhhhasfhxxfx.
.xhhhfsafffxfx.
.xhhhaasfffxfx.
..xhhhhasffffx.
...xhhxasffrax.
....xx.xasssx..
........xxxx...`,
 `......xxxx......
.....xjkjhx.....
.....xrrrtx.....
...xxhhhjhhxx...
..xjjkkjjjjjhx..
.xjkkjjhhjjjjhx.
.xjjjhjjhhjjjhx.
xjjjhjjjhhhjjhhx
xhjhhjjhhjhhjhhx
xhhhjhhhjhjjhhhx
.xhhhhhjhhhhhax.
.xahhhhhhhhhax..
..xhhhrtrhhhx...
...xxhhhhhxx....
....xhjhhx......
....xhhhx.......`
 ],
 [
 `....xxxxxx....
..xxjkkjjhxx..
.xhjkjjhhjjhx.
.xjjjhhjhjjhx.
xhjhhjhaahhjhx
xhhjhhaffahhhx
xhhhafffffahhx
xhhaxxfffxxahx
xasafxflffxfax
.xsafxffffxsx.
.xhafsflffshx.
..xhaffrfsax..
...xassssax...
....xxxxx.....`,
 `....xxxxxx....
..xxjjkjjhxx..
.xhjkkjjhjjhx.
xjjjjjjhhhjhx.
xjhhjjhhjhahhx
xhhjjhhhhaffax
xhjhhhhhahfffx
xhhhhhsaffxxfx
.xrthfsafffxfx
.xhhhaasffflsx
..xhhhhsffffx.
...xhhxasffrx.
....xx.xassx..
........xxx...`,
 `....xxxxxx....
..xxjkjjjhxx..
.xhkkjjhjjjhx.
.xjjjhjjhjjhx.
xjjhjhjhjhjjhx
xhjhjhjhhjhjhx
xhhjhjhhhhjhhx
xhhhjhhjhjhhhx
xshhhjhhhhhhax
.xhhhhrtrhhhx.
.xhhxhjhhxhhx.
..xxhjhhxhxx..
...xhhhx..x...
...xhhx.......`
 ],
 [
 `....xxxxx....
....xhjhx....
...xxtrrxx...
..xjjkkjjhx..
.xjkjjhhjjhx.
xjjhhahhhjhx.
xhhahfflahhhx
xhhxxfffxxahx
xsafxflffxfsx
.xhaffflffax.
.xhaffrrfsax.
..xhasssax...
...x.xxx.x...`,
 `...xxxxx.....
...xjkhx.....
...xrtrxxx...
..xhjjkjjhx..
.xjkkjjhjhhx.
xhjhjhhjhahhx
xhhjhhhhaffx.
xhhhsahffxxx.
xhhhfsahfffx.
.xhhaahffflx.
.xhhhhasffrx.
..xhhx.xasx..
...xx...xx...`,
 `....xxxxx....
....xjhhx....
...xxtrrxx...
..xjkkjjjhx..
.xjhjjhjjhhx.
xjjhjjhhjjhhx
xhjhjhhjhjhhx
xhhjhhjhhjhhx
xshhjhhhjjhsx
.xhhhjhhhhhx.
.xhhhhhjhhhx.
..xhhhjhhhx..
..xhxhhhxhx..`
 ]
]
const heads={x:'#211921',h:'#28222a',j:'#403744',k:'#685660',a:'#975238',s:'#d78a57',f:'#f3bb80',l:'#ffdfa4',r:'#933d2d',t:'#df8146'}
const costumes=[
 {height:43,head:16,shoulder:7,hips:12,waist:18,foot:5,cloth:['#512e21','#915025','#c47c37','#f3b963'],pants:['#38282b','#5c4040','#88604b','#ba8861'],trim:'#32554c'},
 {height:45,head:14,shoulder:6,hips:14,waist:20,foot:4,cloth:['#503523','#9f7750','#d1b584','#f8dfa7'],pants:['#292426','#4f4338','#79664a','#a18a60'],trim:'#784030'},
 {height:48,head:13,shoulder:7,hips:16,waist:23,foot:5,cloth:['#1c282b','#304949','#466963','#739081'],pants:['#272029','#403740','#65565b','#947968'],trim:'#9e4529'}
]
const ink=heads.x,round=Math.round
function portrait(kind,f,x,y,bend){
 const rear=f===3,side=f===1||f===2,dir=f===1?-1:1
 const mask=faces[kind][side?1:rear?2:0].split('\n')
 const off=side?-dir*(kind===0?6:5):0
 const tail=kind>0&&(side||rear)
 if(tail){
  const len=[4,11,16][kind],base=[3,8,8][kind]
  for(let i=0;i<len;i++){
   const u=x+off+round((side?-dir:1)*(i<3?i:3)+bend*i/len),v=y+base+i
   const r=i>=len-3?1:2
   box(u-r,v,r*2+1,1,ink);box(u-r+1,v,2*r-1,1,i===1?heads.r:heads.h)
   if(i%5<3)dot(u-r+1,v,heads.j)
  }
 }
 for(const [i,row] of mask.entries()){
  for(let j=0;j<row.length;j++){
   const k=row[j]
   if(k==='.')continue
   const u=x+(side?dir:1)*(j-Math.floor(row.length/2))
   dot(u,y+i,f===1&&k==='k'?heads.j:heads[k])
  }
 }
}
// Local axes are screen right and down. World translation happens only at draw time.
function anchors(kind,f,m={}){
 const d=costumes[kind],side=f===1||f===2,rear=f===3
 const [dx,dy]=delta[f],lateral=rear?-1:1
 const stride=m.stride||0,lift=m.lift||0,weight=m.weight||0
 const pull=m.hurt||0,reach=m.take||0,age=m.attack??Infinity
 const attack=age>=0&&age<440
 const p=attack?age<80?0:age<160?1:age<220?2:age<320?3:4:-1
 function curve(values){
  if(!attack)return 0
  const times=[0,80,160,220,320,440],u=(age-times[p])/(times[p+1]-times[p])
  return values[p]+(values[p+1]-values[p])*u
 }
 const push=curve([0,-3,5,5,3,0])-pull+reach*4
 const bob=round(weight+reach*10+pull*.55+curve([0,1,1,1,2,0]))
 const hip=[round((side?0:lateral*stride)+dx*push*.3),-d.hips+round(bob*.6)]
 const spine=round(dx*push+(side?dx:0)+stride*(side?1:-1)+(m.turn||0))
 const neck=[spine,-d.height+d.head+bob]
 const feet=[],hands=[],shoulders=[]
 for(let i=0;i<2;i++){
  const sign=i?1:-1,offset=sign*lateral,step=stride*sign
  const lead=side?sign*dx:sign
  const raise=Math.max(0,lift*sign)
  feet.push([round(side?dx*(lead*(1-Math.abs(stride))*3+step*7+lead*curve([0,1,3,3,2,0])):offset*d.foot+step),
   round(side?(lead>0?-2:0)-raise*3+step:dy*step*3-raise*2+(i?-1:0))])
  const sx=neck[0]+(side?sign*2:offset*d.shoulder)
  const sy=neck[1]+3+round(step+(side?sign*dx:0))
  shoulders.push([sx,sy])
  let hx=spine+(side?sign*2+dx*(3-step*4):offset*(d.shoulder+2))
  let hy=-d.waist+2+bob+step*(side?1:-2)+(i?0:-1)
  if(!i){
   hx+=dx*(2+reach*4+curve([0,-10,4,4,3,0]))
   hy+=curve([0,-11,side?2:dy*5,side?2:dy*5,5,0])+reach*5
   if(!side)hx+=lateral*curve([0,-2,4,4,7,0])
  }else{
   hx-=dx*(reach+curve([0,-3,5,5,3,0]))
   hy-=curve([0,2,3,3,1,0])+3*reach
  }
  hands.push([round(hx),round(hy)])
 }
 const angle=side?32:rear?-60:50
 const tilt=curve([0,-142,-10,-10,33,0])
 const rotation=side?(dx>0?1:-1)*(angle+tilt+stride*5-reach*41):
  angle+stride*6+(rear?curve([0,76,-44,-44,-60,0]):curve([0,-126,51,51,86,0]))
 return {feet,hip,neck,shoulders,right:hands[0],left:hands[1],grip:hands[0],rotation,phase:p,anchor:[0,0]}
}
// Span shading stays on a single pixel lattice even during a turn.
function band(x,y,r,pal){
 box(x-r,y,r*2+1,1,pal[0])
 if(r>0)box(x-r+1,y,2*r-1,1,pal[1])
 if(r>=2)box(x-r+1,y,Math.max(1,r),1,pal[2])
 if(r>3)dot(x-r+1,y,pal[3])
}
function limb(a,b,r,R,pal){
 const n=Math.max(1,Math.abs(b[1]-a[1]),Math.abs(b[0]-a[0]))
 for(let i=0;i<=n;i++){
  let t=i/n
  const x=round(a[0]*(1-t)+b[0]*t),y=round(a[1]*(1-t)+b[1]*t)
  const width=round(r+(R-r)*t)
  if(Math.abs(b[1]-a[1])>=Math.abs(b[0]-a[0]))band(x,y,width,pal)
  else{
   box(x,y-width,1,2*width+1,pal[0]);box(x,y-width+1,1,width*2-1,pal[1]);box(x,y-width+1,1,width,pal[2])
  }
 }
}
function sword(a,f,steel){
 const [x,y]=a.grip,angle=a.rotation*Math.PI/180
 const ax=f===1?-Math.cos(angle):f===0?-Math.cos(angle):Math.cos(angle)
 const ay=f===1?-Math.sin(angle):Math.sin(angle)
 const pixel=(t,n,col)=>dot(x+round(ax*t-ay*n),y+round(ay*t+ax*n),col)
 for(let j=-4;j<=20;j++){
  const X=x+round(ax*j),Y=y+round(ay*j)
  box(X-1,Y-1,3,3,ink)
 }
 for(let j=-4;j<3;j++)pixel(j,0,j%2?'#834321':'#ba733b')
 for(let j=4;j<=20;j++){
  if(j<19)pixel(j,1,steel?'#71848b':'#955023')
  pixel(j,0,steel?'#e1e2cd':'#e2a455')
 }
 for(let n=-3;n<=3;n++){
  pixel(2,n,ink);pixel(3,n,ink);pixel(4,n,ink)
 }
 for(let n=-2;n<=2;n++)pixel(3,n,n<1?'#e7af58':'#885626')
}
function figure(kind,f,opts={}){
 const d=costumes[kind],a=anchors(kind,f,opts),side=f===1||f===2,rear=f===3
 const near=f===1?1:0,sign=f===1?-1:1,flow=opts.stride||0
 const [hx,hy]=a.hip,[nx,ny]=a.neck
 const belt=hy-d.waist+d.hips
 const cloth=d.cloth
 const shoe=[ink,'#694127','#bc874a','#efc881']
 function leg(i){
  const [x,y]=a.feet[i],s=(i?1:-1)*(rear?-1:1)
  const knee=[round((hx+x)/2+s*(side?0:2)+(side?sign*(1+3*(opts.take||0)):0)),round((hy+y)/2)]
  limb([hx+s*2,hy-1],knee,3,kind===0?4:3,d.pants)
  limb(knee,[x,y-2],3,2,d.pants)
  box(x-2,y-4,5,1,shoe[2]);box(x-2,y-3,5,1,shoe[1])
  band(x,y-2,2,shoe);band(x+(side?sign:s),y-1,3,shoe)
  box(x+(side?sign:s)-2,y,5,1,ink)
  if(!rear)box(x+(side?sign*2:s)-1,y-1,3,1,shoe[3])
 }
 function sleeve(i){
  const h=i?a.left:a.right,sh=a.shoulders[i],s=i?1:-1
  const elbow=[round((sh[0]+h[0])/2)+(side?-sign*2:s*(rear?-1:1)),round((sh[1]+h[1])/2)+1]
  limb(sh,elbow,2,kind===1?4:3,cloth)
  limb(elbow,h,kind===1?4:3,2,cloth)
  band(h[0],h[1]-2,2,[ink,d.trim,cloth[2],cloth[3]])
 }
 function hand(i){
  const [x,y]=i?a.left:a.right
  box(x-2,y-1,4,3,ink);box(x-1,y-1,3,2,heads.s)
  box(x-1,y-1,2,1,heads.l);dot(x-1,y+1,heads.a)
 }
 function arm(i){
  sleeve(i)
  if(!i&&f!==1&&opts.weapon)sword(a,f,opts.weapon===2)
  hand(i)
 }
 leg(1-near);leg(near)
 if(side)arm(1-near)
 const length=[2,4,8][kind]
 for(let y=ny+1;y<=hy+length;y++){
  const k=y-hy,below=y>belt
  const x=round(hx+(nx-hx)*Math.max(0,-k)/(hy-ny)+(k>0?flow*k*.21:0))
  const width=side?4:kind===0?7:6
  const r=below?width+Math.floor((y-belt)*.18):y===ny+1?3:width-(y>=belt-2?1:0)
  band(x,y,r,cloth)
  if(!side&&k>=0){
   const split=kind===2&&k>2?round(k*.35):0
   if(split)box(x-split,y,2*split,1,d.pants[1])
   if(kind!==0)dot(x-split-1,y,cloth[0])
   dot(x+r-2,y,cloth[0])
  }
  if(k===length)box(x-r,y,r*2+1,1,cloth[0])
  if(k===length-1&&kind!==0)box(x-r+1,y,r*2-1,1,kind===2?cloth[1]:cloth[3])
 }
 if(!rear){
  const m=side?nx+sign*2:nx
  if(!side)for(let j=0;j<3;j++)line(nx-4+j,ny+1,nx+j,ny+6,j===2?cloth[3]:d.trim)
  for(let j=0;j<3;j++)line(m+(side?0:4)-j,ny+1,hx+(side?0:-4)-j,belt,[cloth[0],d.trim,cloth[3]][j])
 }else line(nx-1,ny+3,hx,belt,cloth[1])
 const radius=side?4:kind===0?7:6
 box(hx-radius,belt-1,2*radius+1,4,ink)
 box(hx-radius+1,belt,2*radius-1,2,kind===0?d.trim:'#753a23')
 box(hx-radius+1,belt,radius,1,kind===0?'#588679':'#b56c37')
 if(!side&&!rear){
  const X=hx+(kind===2?-4:3)
  box(X-1,belt,3,3,ink);dot(X,belt,'#edbb73')
  for(let j=0;j<2;j++)line(X+j,belt+2,X+j-2,belt+(kind===2?10:6),j?d.trim:ink)
 }
 if(!side&&!rear)arm(1)
 if(rear)arm(1)
 if(side||rear)arm(near)
 else arm(0)
 if(side&&near===1&&opts.weapon){sword(a,f,opts.weapon===2);hand(0)}
 box(nx-2,ny,5,2,heads.a);box(nx-1,ny,3,1,heads.s)
 portrait(kind,f,nx,ny-d.head,round(-flow*2))
 if(side){
  const dir=f===1?-1:1
  const eyeY=ny-[6,6,5][kind]
  const eyeX=nx+dir*[4,4,4][kind]
  box(eyeX,eyeY,1,kind===2?1:2,ink)
  dot(eyeX-dir,eyeY-1,heads.a)
  dot(eyeX+dir,eyeY+2,heads.s)
  dot(eyeX,eyeY+3,heads.a)
 }
 if(f===0){
  const Y=ny-[6,6,5][kind]
  for(let side of [-1,1]){
   const X=nx+side*(kind===0?3:2)
   box(X,Y,1,kind===2?1:2,ink)
   dot(X+side,Y,heads.a)
  }
 }
 return a
}
// One cycle spans two tiles. Alternating support feet and opposed arm swings.
function gait(step,t,count,elapsed){
 const half=count/2
 const frame=Math.min(half-1,Math.floor(t*half))
 const sign=step%2?1:-1
 const stride=sign*(half===2?[.82,-.82]:[.95,0,-.95])[frame]
 const settle=t>=1?Math.max(0,1-(elapsed-158)/68):1
 return {stride:stride*settle,lift:(frame===0?sign:frame===1&&half===3?sign*.6:0)*settle,
  weight:frame===0?1*settle:frame===half-1?0:-1}
}
function drawPerson(id,x,y,f,m){
 if(!id){
  const a=m.oldFrame??(m.attack<440?[7,8,9,10,11][m.attack<80?0:m.attack<140?1:m.attack<200?2:m.attack<250?3:4]:
   m.take>0?16:m.hurt>0?20:Math.abs(m.stride)>.1?(m.stride>0?1:4):0)
  play.actor(x,y,f,a,[0,m.weapon?2:0,0],null,m.attack<3000)
  return
 }
 c.save();c.translate(x,y)
 const a=figure(id-1,f,m)
 c.restore()
 return a
}
