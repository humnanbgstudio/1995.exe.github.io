// Production D2-C. Keep the archived comparison builds self-contained.
const traveler=(()=>{
const delta=[[0,1],[-1,0],[1,0],[0,-1]]
const hairPalettes=[null,['#392623','#604236','#976546'],['#1f2435','#303952','#495975'],['#49222a','#733838','#a55844'],['#706d71','#999695','#cfcabe']]
const skinPalettes=[null,['#8d402d','#c17044','#e39f60','#ffca81'],['#723825','#a55533','#cb8449','#efa868'],['#502622','#7a412e','#a55f3c','#ca8557']]
const edging=[null,['#452232','#712d42','#af5954','#e3a46c']]
const armors=[null,['#492d29','#90533a','#c18754','#f1d197'],['#302122','#623e31','#8b5841','#bd8760'],['#222538','#485362','#708899','#c0cdcc']]
const dyes=[null,['#212535','#354966','#57799a','#97b4b9'],['#26362a','#465c43','#758450','#a6b770'],['#492332','#7c3741','#af5351','#de8976'],['#342136','#624061','#976781','#c28fa6'],['#4a3022','#955a28','#c08843','#efbb69']]
const baseHeads={x:'#211921',h:'#28222a',j:'#403744',k:'#685660',a:'#975238',s:'#d78a57',f:'#f3bb80',l:'#ffdfa4',r:'#933d2d',t:'#df8146'}
const costumes=[
 {height:43,head:16,shoulder:7,hips:12,waist:18,foot:5,cloth:['#512e21','#915025','#c47c37','#f3b963'],pants:['#38282b','#5c4040','#88604b','#ba8861'],trim:'#32554c'},
 {height:45,head:14,shoulder:6,hips:14,waist:20,foot:4,cloth:['#503523','#9f7750','#d1b584','#f8dfa7'],pants:['#292426','#4f4338','#79664a','#a18a60'],trim:'#784030'},
 {height:48,head:13,shoulder:7,hips:16,waist:23,foot:5,cloth:['#1c282b','#304949','#466963','#739081'],pants:['#272029','#403740','#65565b','#947968'],trim:'#9e4529'}
]
const ink=baseHeads.x,round=Math.round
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
 const push=curve([0,-4,6,6,2,0])-pull+reach*4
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
   hx+=dx*(2+reach*4+curve([0,-10,6,6,2,0]))
   hy+=curve([0,-11,side?2:dy*5,side?2:dy*5,5,0])+reach*5
   if(!side)hx+=lateral*curve([0,-2,4,4,7,0])
  }else{
   hx-=dx*(reach+curve([0,-4,6,6,2,0]))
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
function sword(a,f,steel,rank=0,slot=0,tier=0){
 const [x,y]=a.grip,angle=a.rotation*Math.PI/180
 const ax=f===1?-Math.cos(angle):f===0?-Math.cos(angle):Math.cos(angle)
 const ay=f===1?-Math.sin(angle):Math.sin(angle)
 const pixel=(t,n,col)=>dot(x+round(ax*t-ay*n),y+round(ay*t+ax*n),col)
 const length=tier?15+2*tier:slot===1?14:20
 for(let j=-4;j<=length;j++){
  const X=x+round(ax*j),Y=y+round(ay*j)
  box(X-1,Y-1,3,3,ink)
 }
 for(let j=-4;j<3;j++)pixel(j,0,j%2?'#834321':'#ba733b')
 for(let j=4;j<=length;j++){
  if(j<length-1)pixel(j,1,steel?'#71848b':'#955023')
  pixel(j,0,steel?'#e1e2cd':slot===1?'#a17747':'#e2a455')
 }
 if(tier){
  const steel=['','#ebe4d3','#e7aa68','#92b2cc','#df6547','#d1ebef','#fbd678'][tier]
  for(let j=5;j<=length;j++){
   const center=tier===4?round(3*(j/length)**3):0
   const radius=j===length?0:tier>=5&&j<length-2?2:1
   for(let k=-radius-1;k<=radius+1;k++)pixel(j,k+center,Math.abs(k)>radius?ink:k===-radius?P:k<0?steel:k===0?'#798894':'#40485a')
   if(tier===6&&j%4===0)pixel(j,0,G)
  }
  if(tier>=3)for(const side of [-1,1])for(let i=0;i<6;i++)pixel(3+Math.floor(i/3),side*i,steel)
 }
 for(let j=0;j<rank;j++)pixel(6+j*2,0,steel?G:P)
 for(let n=-3;n<=3;n++){
  pixel(2,n,ink);pixel(3,n,ink);pixel(4,n,ink)
 }
 for(let n=-2;n<=2;n++)pixel(3,n,n<1?'#e7af58':'#885626')
}
const newFaces=[
`.....xxxxx.....
...xxhjjhhxx...
..xhhjkkjjhhx..
.xhjjjjhhjjhhx.
.xhjhhhhhjjhhx.
.xhhhfflhhhhhx.
.xhhffllffhhjx.
.xhfaaaffaaahx.
.xsffxfffxffsx.
.xsffxfffxffsx.
.xaffflffffsax.
..xsfafffasfx..
...xsfffffsx...
....xsaasax....
.....xxxxx.....`,
`....xxxxxx....
..xxhjjjjhxx..
.xhhjkkjjhhjx.
.xhjjjjhhhjjx.
xhhhjhhhffhhx.
xhjhhhhfflfhx.
xhhhhhhffflfx.
xhhhsahffaafx.
.xhhsfhfffxfx.
.xhhaahfffxfsx
..xhhhsffffsx.
...xhhssffafx.
....xhassffx..
.....xasxxx...
......xx......`,
`.....xxxx.....
...xxhjjhxx...
..xhhjkkjjhx..
.xhjjkkjjjhhx.
xhhjjjjhhjjjhx
xhjhhhhhffhhhx
xhhhhhffllffhx
xhhhshffaaafx.
.xhasfhfffxfx.
.xhhsahfffxfsx
..xhhhsfffffx.
...xhhasffasx.
....xhasfffx..
.....xassxx...
......xxx.....`,
`.....xxxxx.....
...xxhhjjhxx...
..xhjjkkjjhhx..
.xhjkkjjjjjhhx.
.xjjjjhhhjjhjx.
xhjhhjjjhhhhhhx
xhhjhhhhhhjhhjx
xhhhjjhhjjhhhhx
.xhhhhrrrhhhhx.
.xhhhrtttrhhhx.
.xhhxhhjjhxhhx.
..xhxhjhhjhxx..
...xxhjhhjhx...
....xhhhhhhx...
.....xhhhhx....`]
function walk65(step,t,elapsed){
 const n=(step%2?0:3)+Math.min(2,Math.floor(t*3))
 const k=Math.max(0,Math.min(1,(200-elapsed)/54))
 return {stride:[1,.48,-.14,-1,-.48,.14][n]*k,weight:[1,0,-1,1,0,-1][n]*k,
  lift:[0,1,.64,0,-1,-.64][n]*k,sway:[0,1,1,0,-1,-1][n]*k,
  lag:[-1,1,2,1,-1,-2][n]*k}
}
function villagePose(id,f,m){
 const a=anchors(1,f,m),[dx,dy]=delta[f],q=dx&&id===2,near=f===1?1:0
 const stride=m.stride||0, sway=m.sway||0, bob=m.weight||0
 const active=a.phase>=0,age=m.attack, bend=m.take||0
 const lean=active?age<80?-age/80:age<160?(age-80)/40-1:age<220?1:(440-age)/220:0
 const shift=round(sway*(f===3?-1:1))
 a.hip[0]+=dx?round(lean*dx):shift
 a.neck[0]+=dx?round(dx*lean): -shift
 a.neck[1]+=1+round(dy*lean*2)
 for(let i=0;i<2;i++){
  const s=i?1:-1,front=i===near,edge=s*(f===3?-1:1)
  const arm=i?a.left:a.right
  const z=front?1:-1
  const reach=dx?(q?-z*4:-z*2)*dx:edge*7
  a.shoulders[i]=[a.neck[0]+reach+round(s*dx*lean*2),a.neck[1]+3+round(dx?z:stride*s)]
  if(!active&&!bend){
   arm[0]=a.neck[0]+(dx?dx*(3-z*(q?4:2)-round(s*stride*3)):edge*9)
   arm[1]=-18+round(bob+(dx?z:stride*s*3))+(i?1:0)
  }else if(active){
   arm[1]+=round(dy*lean*2)
   if(i)arm[0]-=round(dx*lean*2)
  }
  const lift=round(Math.max(0,-s*(m.lift||0))*3)
  const drive=active?Math.max(0,lean):0
  a.feet[i]=dx?[round(dx*(s*stride*7-z*(q?4:3)*(1-Math.abs(stride))+z*drive*4)),(front?0:q?-3:-1)-lift]:
   [edge*5+round(stride*s),round(dy*(s*stride*3+(i?3:-1)*drive))-lift]
 }
 return a
}
function draw(x,y,f,m={},parts=[]){
 const id=2

 c.save();c.translate(x,y)
 const a=villagePose(id,f,m),dx=delta[f][0],rear=f===3,q=dx&&id===2,near=f===1?1:0
 const [dress=0,,hair=0,d={},hat=0,job=0,tiers=[]]=parts
 const [blade=0,off=0,coat=0,helm=0]=tiers
 const swing=m.attack<440?Math.sin(m.attack*Math.PI/440):0
 if(job===2){
  for(const pt of [a.hip,a.neck,...a.shoulders,a.left,a.right]){
   pt[1]+=3;pt[0]+=dx*(pt===a.hip?1:3)
  }
  a.left[0]+=round((dx||1)*6*swing);a.left[1]-=round(8*swing)
 }
 if(job===1){
  a.left[0]+=dx*3;a.left[1]-=m.guard?10:4
  a.rotation+=round((dx||1)*(swing*32-10))
 }
 if(job>=3&&!m.casting){a.right[1]-=round(8*swing);a.left[1]-=round(9*swing)}
 const [u,v]=a.hip,[n,b]=a.neck,belt=v-5
 if(dx&&job>=3)a.right[0]=dx*10
 if(m.casting){
  const [skill,time]=m.casting
  const lift=Math.sin(time*Math.PI/.48)
  const raise=(hand,h,reach)=>{
   hand[0]+=round((dx||Math.sign(hand[0]))*reach*lift)
   hand[1]-=round(h*lift)
  }
  if(job===1){
   if([1,2,4].includes(skill))raise(a.left,skill===4?14:8,3)
   if(skill===6)raise(a.right,10,2)
   if(skill===0){
    const up=Math.min(1,time/.1),down=Math.min(1,Math.max(0,(time-.16)/.08))
    const recovery=Math.min(1,Math.max(0,(time-.30)/.14))
    const sign=dx|| (rear?1:-1)
    a.right[0]=round(sign*(11+down*4*(1-recovery)))
    a.right[1]=round(-19-14*up+19*down-5*recovery)
    a.rotation=(f===1?-1:1)*(32-119*up+131*down-12*recovery)
   }
  }else if(job===2){
   raise(a.left,skill===4?11:5,skill===1?6:2)
   raise(a.right,skill===3?8:2,skill===2?6:3)
  }else if(job===3){
   raise(a.right,[3,4,12,8,9,11,14][skill],4)
   raise(a.left,skill>2?10:4,6)
  }else if(job===4){
   raise(a.right,[6,4,9,7,14,12,10][skill],skill===4?0:4)
   raise(a.left,skill>=3?11:3,3)
  }
 }
 const heads={...baseHeads}
 const dye=hairPalettes[d.ink],skin=skinPalettes[d.skin]
 if(dye)[heads.h,heads.j,heads.k]=dye
 if(skin)[heads.a,heads.s,heads.f,heads.l]=skin
 const uniform=[null,armors[3],['#141522','#252639','#374772','#567299'],['#241d36','#453265','#77538d','#bc89ba'],['#25443f','#619485','#c9dbbd','#fff3d2']][job]
 const cloth=uniform||armors[dress]||dyes[d.cloth]||['#513b30','#a57d53','#d5b683','#f1d69e'],dark=['#34292b','#69503b','#957451','#bd9b68']
 const trim=edging[d.body]||['#213233','#36514d','#54756c','#96a687']
 const [cape,rank]=parts[7]||[]
 function mantle(){
  const burgundy=cape===2,base=burgundy?'#782034':'#443554',lit=burgundy?'#bb4237':'#715789'
  for(let j=0;j<24;j++){
   const w=dx?4+Math.floor(j/6):8+Math.floor(j/5)
   const x=n-dx*(5+Math.floor(j/2)+round(swing*3)),y=b+j
   box(x-w,y,2*w+1,1,ink)
   if(j===23)continue
   box(x-w+1,y,2*w-1,1,j===21?'#ce8743':base)
   if(j<21){
    box(x-w+2,y,2,1,lit);box(x+Math.floor(j/9),y,2,1,lit)
    if(burgundy&&Math.abs(j-9)<=4)for(const sign of [-1,1])dot(x+sign*(4-Math.abs(j-9)),y,G)
   }
  }
 }
 if(cape&&!rear)mantle()
 const shoe=[ink,'#72412c','#bf8648','#edbd71']
 function leg(i){
  const [X,Y]=a.feet[i],far=dx&&i!==near
  const pal=far?[ink,'#413632','#685646','#897154']:[ink,'#584536','#876d50','#b29464']
  const knee=[round((X+u)/2)+(dx?dx*(1+round((m.take||0)*2)):Math.sign(X)*2),round((v+Y)/2)]
  limb([u+(i?2:-2)*(rear?-1:1),v],knee,4,4,pal)
  limb(knee,[X,Y-3],4,2,pal)
  band(X,Y-4,2,trim)
  const toe=dx||Math.sign(X),leather=far?dark:shoe
  band(X,Y-3,2,leather);band(X+toe,Y-2,3,leather)
  band(X+toe,Y-1,dx?4:3,leather);box(X+toe-3,Y,7,1,ink)
  if(!rear)box(X+toe*2-1,Y-2,3,1,leather[3])
 }
 function palm(i){
  const [X,Y]=i?a.left:a.right
  const sign=dx||((i?1:-1)*(rear?-1:1))
  if(m.weapon&&job===2){
   const age=m.attack??Infinity
   const angle=(age<440?Math.min(1,Math.max(0,(age-(i?130:0))/205))*2.1-1.3:i?.7:-.6)
   const level=i?off*2:blade,len=level?10+level:12
   const xx=X+round(sign*len*Math.cos(angle)),yy=Y+round(len*Math.sin(angle))
   line(X,Y,xx,yy,ink);line(X,Y-1,xx,yy-1,'#bdcfdf');line(X,Y-2,xx-sign,yy-2,'#718496')
   box(X+sign*3-1,Y-3,2,6,'#af7041')
   if(level){
    line(X,Y-2,xx,yy-1,level<3?'#baa97a':level<5?'#87d7e0':'#e2ccfb')
    if(level>=3)line(X+sign*4,Y+1,xx-sign*3,yy+1,'#5068a5')
    if(level>=5){line(xx,yy,xx-sign*4,yy-4,P);box(X-1,Y-5,3,2,G)}
    if(level%2===0)line(X-sign,Y+2,X-sign*3,Y+6,'#a94148')
   }
  }else if(!i&&m.weapon){
   if(job>=3){
    const top=Y-(job===3?28:21)-(blade?blade-3:0)
    box(X-1,top,3,-top,ink);box(X,top,1,-top-1,'#ba8250')
    if(job===3){
     for(let j=-4;j<=4;j++)box(X+j,top-6+Math.abs(j),1,13-2*Math.abs(j),Math.abs(j)===4?ink:j<0?'#639ad8':'#374483')
     line(X-1,top-4,X-2,top,P);box(X-2,top+6,5,2,G)
    }else{
     line(X,top,X+4,top-3,'#9e6734');box(X+3,top-3,2,6,'#c19453')
     box(X+2,top+2,4,8,P);box(X+3,top+3,1,5,'#9e3830')
    }
    if(blade){
     const hue=(job===3?['','#b48b62','#db5043','#4da38d','#90bcf2','#c275de','#f96836']:['','#81a179','#87be80','#5ecdc5','#f6eed9','#92cb88','#f0d18a'])[blade]
     for(let i=1;i<blade;i++)box(X-1,top+8+i*2,3,1,hue)
     if(blade>=3)for(const e of [-1,1]){
      stick(X,top+5,X+e*6,top,hue)
      if(blade>=5)stick(X+e*6,top,X+e*5,top-6,G)
     }
     oval(X,top,blade===6?2:3,blade===6?3:4,hue,P)
     if(blade===6)box(X-1,top-8,3,3,G)
    }
   }else if(!job&&m.slot===8)band(X,Y-2,4,[ink,'#562e20','#945633','#de9a5a'])
   else sword(a,f,job===1||m.weapon===2,m.rank,job===1?2:m.slot,blade)
  }
  if(i&&m.weapon&&job===1){
   for(let j=-8;j<=10;j++){
    const r=(off?4+off*2:7)-Math.max(0,j-4-(off===1?1:0))
    band(X,Y+j,r,j%5===0?armors[3]:dyes[3])
   }
   box(X-1,Y-7,3,15,'#bac3c3');box(X-6,Y-2,13,3,'#859397');disk(X,Y-1,3,3,ink);disk(X,Y-1,2,2,G)
  }
  if(i&&off&&m.weapon){
   if(job===1){
    for(const side of [-1,1])line(X,Y+7,X+side*(3+2*off),Y-2,G)
    if(off>=2)bevel(X-3,Y-5,7,8,'#903e35',G,D)
    if(off===3)for(const side of [-1,1])stick(X+side*6,Y-6,X+side*9,Y-11,G)
   }
   if(job===3){oval(X,Y-4,3+off,4+off,'#7854a2',G);box(X-1,Y-6,3,3,P)}
   if(job===4&&off===3){
    bevel(X-6,Y-13,12,15,'#235448','#afc295',D)
    for(let i=0;i<3;i++)box(X-4,Y-2+i,9,1,i===1?'#a78b62':P)
    box(X-5,Y-12,2,10,'#bd9f63');box(X,Y-11,3,7,P)
    for(let i=0;i<3;i++)dot(X+1,Y-10+i*2,B)
    box(X-6,Y-6,12,1,'#b94432');box(X-5,Y-7,3,3,'#ee6240')
   }else if(job===4){bevel(X-off-2,Y-12,5+2*off,12,off===3?'#387162':P,G,D);for(let j=0;j<off;j++)box(X-2,Y-10+j*3,5,1,off===3?P:'#9e3020')}
  }
  if(i&&job===4&&m.casting){box(X-2,Y-11,5,10,P);line(X,Y-10,X,Y-4,'#a03732');box(X-1,Y-8,3,1,B)}
  band(X,Y,2,[ink,heads.a,heads.f,heads.l]);band(X,Y+1,2,[ink,heads.a,heads.s,heads.f])
  box(X-1,Y+2,3,1,ink)
 }
 function arm(i,far){
  const start=a.shoulders[i],h=i?a.left:a.right
  const elbow=[round((start[0]+h[0])/2)+(dx?-dx:(i?2:-2)*(rear?-1:1)),round((start[1]+h[1])/2)+1]
  limb(start,elbow,3,4,far?dark:cloth)
  limb(elbow,h,4,2,far?dark:cloth)
  band(h[0],h[1]-2,3,trim);band(h[0],h[1]-1,2,trim)
  if(job===1){
   for(let j=-3;j<=2;j++)band(start[0],start[1]+j,j<0?5+j:5,j===1?dyes[3]:armors[3])
  }
  if(job===3)for(let j=0;j<10;j++)band(h[0],h[1]+j,5-Math.floor(j/4),j>=8?dyes[1]:cloth)
  if(!far||i)palm(i)
 }
 leg(1-near);leg(near)
 if(dx)arm(1-near,true)
 else if(rear){arm(1,false);arm(0,false)}
 const woman=d.gender===1
 const w=(dx?(q?6:5):7)-(woman?1:0)+(job===1?1:job===2?-1:0)
 for(let j=b+1;j<=(woman?belt:v+5);j++){
  const k=j-v,t=Math.max(0,-k/(v-b))
  const X=round(u+(n-u)*t+Math.max(k,0)*(m.lag||0)/5)
  const r=w+(j===b+1?-2:j< belt-2?0:j<belt+2?-1:Math.floor((j-belt)/5))
  band(X,j,r,k>=4?trim:cloth)
  if(k>0&&k<5){
   dot(X+r-3,j,cloth[1]);dot(X-3,j,cloth[3])
   if(k>2)box(X+(q?dx*2:0)-1,j,2,1,dark[1])
  }
 }
 if(!rear){
  const V=n+(q?dx*3:dx*4)
  for(let i=0;i<3;i++){
   line(n-4+i,b+1,V+i,b+6,trim[i+1])
   line(n+5-i,b+1,u+(dx?dx*2:-4)-i,belt,trim[i+1])
  }
 }else line(n,b+2,u,belt,cloth[1])
 if(job>=3||woman){
  // Pleats follow the hips. The hem clears both the feet and the floor when crouching.
  const bottom=job>=3?-4:Math.min(-4,v+9-round((m.take||0)*3))
  const skirt=dress||job?cloth:d.body?dyes[3]:dyes[1]
  for(let y=belt;y<=bottom;y++){
   const f=(y-belt)/Math.max(1,bottom-belt)
   const r=w-1+round(5*f),x=u+round(f*((m.lag||0)-dx*(m.stride||0)))
   band(x,y,r,skirt)
   for(let k=-1;k<=1;k++){
    const fold=x+round((k-.22)*r*.57)
    dot(fold,y,skirt[1]);dot(fold+1,y,skirt[k===1?2:3])
   }
   if(y===bottom-1)box(x-r+1,y,r*2-1,1,job===3?dyes[1][3]:trim[2])
   if(y===bottom)box(x-r,y,r*2+1,1,ink)
  }
 }
 if(job===1)for(let j=0;j<3;j++)for(let i=-2;i<=2;i++)bevel(u+i*3-1,belt+2+j*3,4,4,'#485362','#aeb9bf',ink)
 if(job===2)for(let i=0;i<3;i++)line(n,b+3+i,n-(dx||1)*14,b+7+i+round(m.stride||0),dyes[1][i+1])
 if(job===4)line(n,b+1,u-4,belt,'#378565')
 bevel(u-w,belt-1,w*2+1,4,'#763e28','#ae6c40',ink)
 if(coat){
  const edge=[G,'#e3af76','#91b7d6','#d597ee','#f4d78d'][job]
  const accent=[G,'#a64b39','#475885','#5c5384','#609883'][job]
  const span=dx?4:6
  for(const e of [-1,1]){
   line(n+e*span,b+2,u+e*(span-2),belt,edge)
   if(coat>=2){
    for(let k=0;k<(job===2?1:coat);k++)bevel(n+e*(span+1)-3,b+1+k*2,7,3,accent,edge,ink)
    line(u+e*span,belt+2,u+e*(span+3),v+(job>=3?9:4),edge)
   }
   if(coat===3){
    const end=u+e*(w+2)
    if(job===2)line(u+e*w,belt+1,end-dx*5,belt+9,'#414d72')
    else for(let k=0;k<(job===1?5:4);k++)bevel(end-2,belt+k*3,5,4,accent,edge,ink)
    if(job===1)bevel(n+e*(span+3)-4,b,9,4,'#923835','#e7a751',ink)
    line(n+e*3,b+2,u,belt-2,G)
   }
  }
  if(job===1)for(let k=0;k<coat;k++)for(let t=-1;t<=1;t++)bevel(u+t*4-2,b+5+k*3,5,4,'#566376','#bcc8ce',ink)
  if(job===2)for(let k=0;k<coat;k++)line(n-2,b+5+k*2,n-10-dx*6,b+8+k*3,edge)
  if(job>=3)for(let k=0;k<coat;k++)box(u-5,-7-k*2,11,1,k%2?accent:edge)
  bevel(u-2,belt-1,5,4,edge,P,ink)
 }
 if(!rear){
  const X=u+(dx?dx*3:2)
  for(let i=0;i<3;i++)line(X+i,belt,X+i-2,belt+6,[ink,'#a96136','#793e26'][i])
 }
 if(dx)arm(near,false)
 else if(!rear){arm(1,false);arm(0,false)}
 if(f===1)palm(0)
 if(dx&&(job===2||off))palm(1)
 if(dx&&off&&m.weapon)palm(0)
 box(n-2,b-1,5,3,heads.a);box(n-1,b,3,2,heads.s)
 if(m.wave){
  const X=a.shoulders[1][0],Y=b+2
  limb(a.shoulders[1],[X+5,Y+4],3,2,cloth)
  limb([X+5,Y+4],[X+8+m.wave,Y-6],2,2,cloth)
  band(X+8+m.wave,Y-7,2,[ink,heads.a,heads.f,P])
 }
 const top=b-15
 function tail(){
  for(let j=0;j<12;j++){
   const X=n+(dx?-dx*(6+Math.min(j,3)):1)+round((m.lag??(-2*(m.stride||0)))*j/11)
   band(X,top+8+j,j>9?1:2,j===1?[ink,heads.r,heads.t,heads.t]:[ink,heads.h,heads.j,heads.k])
  }
 }
 const locks=[ink,heads.h,heads.j,heads.k]
 function tresses(){
  if(hair===2){
   if(!hat)for(let j=-4;j<=2;j++)band(n-dx*5,top+j,Math.min(4,6+j),locks)
   return
  }
  const braid=hair===1
  for(let j=0;j<17;j++){
   const sway=round((m.lag||0)*j/10)
   const x=n-dx*(5+Math.min(3,j))+sway+(braid&&j%4<2?1:0)
   const r=braid?2:Math.max(1,(dx?4:6)-Math.floor(j/5))
   band(x,top+8+j,r,locks)
   if(!braid&&j<13)dot(x-1,top+8+j,heads.h)
   if(braid&&j>=12&&j<=14)band(x,top+8+j,2,edging[1])
  }
 }
 if(woman){
  if(dx||(!rear&&hair===2))tresses()
  if(!dx&&!rear&&hair===0)for(const side of [-1,1])for(let j=9;j<19;j++)band(n+side*6,top+j,1,locks)
 }else if(dx)tail()
 const mask=newFaces[rear?3:dx?q?2:1:0]
 mask.split('\n').forEach((row,j)=>[...row].forEach((key,i)=>{
  if(key!=='.')dot(n+(dx||1)*(i-7),top+j,heads[key])
 }))
 if(woman){
  if(rear)tresses()
  else if(!dx){
   for(let i=0;i<5;i++){
    dot(n-1-i,top+4+Math.floor(i/2),heads.j)
    dot(n+2+i,top+4+Math.floor(i/2),heads.h)
   }
   for(const side of [-1,1]){
    for(let j=7;j<12;j++)dot(n+side*6,top+j,heads.h)
    dot(n+side*4,top+10,heads.s)
   }
   dot(n,top+12,heads.r)
  }
 }else if(rear)tail()
 if(!woman&&hair&&hair!==2){
  const ax=n+(dx?-dx*6:rear?0:4)
  band(ax,top+6,2,[ink,heads.h,heads.j,heads.k])
  dot(ax,top+6,[0,G,G,'#c95834','#86c4af','#e4dbb1'][hair])
 }
 if(d.face&&!rear){
  for(const side of dx?[dx]:[-1,1])dot(n+side*(dx?3:2),top+7+(d.face%2),[0,ink,heads.a,heads.h,heads.f,heads.s][d.face])
 }
 if(helm){
  const pal=job===1?[ink,'#2d3346','#586883','#b7c9da']:cloth
  for(let y=-helm;y<=4;y++)band(n,top+y,Math.min(8,6+y),pal)
  box(n-7,top+3,15,1,helm===1?pal[3]:G)
  if(helm>=2){
   for(const e of [-1,1]){
    const x=n+e*7
    if(job===1||job===2)box(x-1,top+4,2,rear?9:5,pal[2])
    else line(x,top+3,x+e*3,top-2,G)
   }
   bevel(n+dx*3-2,top+1,5,4,pal[2],G,ink)
  }
  if(helm===3){
   if(job===1)for(let i=0;i<4;i++)band(n-dx*i,top-3-i,2,dyes[3])
   else for(const e of [-1,1])stick(n,top-1,n+e*5,top-5,job===2?'#89afdc':G)
  }
 }else if(hat){
  const colors=hat===7?[ink,'#364453','#77828b','#afc1c5']:[ink,'#52292b','#8d3c34','#bc6c4a']
  for(let j=-2;j<=4;j++)band(n,top+j,Math.min(7,5+j),colors)
  box(n-7,top+4,15,1,G);box(n-1,top+3,3,3,colors[1])
 }
 if(cape&&rear)mantle()
 if(cape&&!rear)box(n-dx*4-2,b+2,4,2,G)
 if(rank){
  const x=u-5-dx*3,y=cape&&rear?b+18:belt
  box(x-1,y-1,12,3,ink)
  for(let j=0;j<rank;j++)dot(x+j,y,j%2?P:rank<5?'#b69069':rank<9?'#78cbd0':G)
 }
 c.restore();return a
}

const groundItems=[
 ['쥐꼬리','tail'],['엽전','cash'],['약초','herb'],['목검','wood'],['철검','iron'],['가죽','hide'],['고기','meat']
].map(([name,groundSpriteId])=>({name,groundSpriteId}))
function drop65(x,y,item){
 shade(x,y,7,2)
 const key=item.groundSpriteId
 if(key==='tail'){
  for(let i=0;i<13;i++){
   const h=y-4+round(Math.sin(i/2)*2)
   box(x+i-7,h-1,3,i<6?4:3,'#492f2e');box(x+i-6,h,2,i<6?2:1,'#e2a887')
  }
 }else if(key==='cash'){
  for(const [a,b] of [[3,-5],[-2,-2]]){
   disk(x+a,y+b,5,3,'#633613');disk(x+a,y+b-1,4,2,'#d99424')
   box(x+a-3,y+b-3,6,1,'#ffe788');box(x+a-1,y+b-2,2,2,B)
  }
 }else if(key==='herb'){
  for(let i=-1;i<2;i++){
   line(x,y-1,x+i*4,y-7,B);disk(x+i*4,y-8+Math.abs(i)*2,3,3,'#203c28')
   disk(x+i*4,y-9+Math.abs(i)*2,2,2,'#85af3e');dot(x+i*4,y-10+Math.abs(i)*2,P)
  }
 }else if(key==='wood'||key==='iron'){
  const iron=key==='iron'
  for(let k=-3;k<13;k++){
   const u=x+k-5,v=y-round(k*.7)-2
   box(u-1,v-1,3,3,ink)
  }
  for(let k=-3;k<13;k++){
   const u=x+k-5,v=y-round(k*.7)-2
   dot(u,v,k<1?'#b77036':iron?'#e6f0e6':'#ffbd61')
   if(k>=2&&k<12)dot(u,v+1,iron?'#758c9b':'#975222')
  }
  line(x-6,y-5,x-2,y,ink);line(x-5,y-5,x-2,y-1,G)
 }else{
  const skin=key==='hide'
  if(!skin)line(x-6,y,x+7,y-8,P)
  for(let j=-4;j<=4;j++){
   const r=skin?4+Math.floor(Math.abs(j)*.7):6-Math.floor(j*j/6)
   band(x,y+j-5,r,skin?[B,'#874121','#af662f','#f6ad65']:[B,'#8b3323','#d75239','#ffc184'])
  }
  if(!skin)line(x+2,y-7,x-2,y-4,'#ffddbd')
 }
}

return {draw,walk:walk65,groundItems,drop:drop65}
})()
