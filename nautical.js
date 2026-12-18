// Drawing units are 640x480 logical pixels. Trade uses a double-resolution buffer here.
const Nautical=(()=>{
 const img=new Image(),survey=new Image()
 survey.src='survey.png'
 img.src='relief.png'
 const {ports}=Pilot,N=Coast.n,{C}=Voyage
 const scale=[.14,.21,.34,.52,.76,1.15,1.7,2.5,3.7,5.5,8,12]
 const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
 const camera=(p,z,w,h,x,y)=>({x,y,w,h,z,cx:p[0],cy:p[1]})
 function project(c,[x,y]){return [c.x+c.w/2+(x-c.cx)*c.z,c.y+c.h/2+(y-c.cy)*c.z]}
 function locate(c,x,y){return [c.cx+(x-c.x-c.w/2)/c.z,c.cy+(y-c.y-c.h/2)/c.z]}
 function newChart(i,world){
  const korea=(i<16||i>=36&&i<47)
  const view=camera(world?[1536,1605]:korea?[1740,1342]:ports[i],0,429,393,8,46)
  view.level=world?0:Voyage.C[i].river?8:korea?3:4
  view.z=scale[view.level]
  return view
 }
 function pan(c,dx,dy){
  c.cx=clamp(c.cx+dx/c.z,0,N);c.cy=clamp(c.cy+dy/c.z,0,N)
 }
 function zoom(c,by,x=c.x+c.w/2,y=c.y+c.h/2){
  const [u,v]=locate(c,x,y)
  c.level=clamp(c.level+by,0,scale.length-1);c.z=scale[c.level]
  const [a,b]=locate(c,x,y)
  pan(c,(u-a)*c.z,(v-b)*c.z)
 }
 function renderer(g,rect,text){
  const dark='#162235',gold='#ffda87',milk='#fff4d5',brown='#572d22'
  const stroke=(pts,col,w=1,fill=false)=>{
   g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
   if(fill){g.fillStyle=col;g.fill()}else{g.strokeStyle=col;g.lineWidth=w;g.stroke()}
  }
  function caption(v,x,y,color=milk,size=15,align='center',width=200){
   g.font=size+'px Dot,monospace';g.textAlign=align;g.textBaseline='top'
   g.lineJoin='round';g.strokeStyle='#112533';g.lineWidth=3.5;g.strokeText(v,x,y,width);text(v,x,y,color,size,align,width)
  }
  function frame(x,y,w,h){
   const shades=[dark,'#ffc975','#764828','#422625','#ad7039','#ffe2a0',dark]
   shades.forEach((color,j)=>rect(x+j,y+j,w-2*j,h-2*j,color))
   for(const u of [x+4,x+w-5])for(const v of [y+4,y+h-5]){
    rect(u-2,v-2,5,5,brown);rect(u-1,v-1,3,3,'#e4a348');rect(u-1,v-1,2,2,'#fff4ba')
   }
  }
  function compass(x,y,r,angle){
   g.save();g.translate(x,y)
   for(const [radius,col] of [[r+2,dark],[r+1,'#fcc16c'],[r,brown],[r-2,'#be8542'],[r-3,'#102f43']]){
    g.beginPath();g.arc(0,0,radius,0,2*Math.PI);g.fillStyle=col;g.fill()
   }
   for(let i=0;i<32;i++){
    g.rotate(Math.PI/16);rect(-.5,4-r,1,i%4===3?4:1.5,gold)
   }
   for(let i=0;i<8;i++){
    let l=(i%2?r*.45:r*.76)
    stroke([[0,-l],[-3,0],[0,1]],i===0?'#ff5941':'#da9b50',1,true)
    stroke([[0,-l],[3,0],[0,1]],i===0?'#ffb282':milk,1,true)
    g.rotate(Math.PI/4)
   }
   if(angle!=null){
    g.rotate(angle)
    stroke([[r,0],[r-8,-4],[r-8,4]],'#6affcb',1,true)
   }
   g.restore();caption('N',x,y-r-10,gold,12)
  }
  function terrain(c,t,sea){
   g.save();g.beginPath();g.rect(c.x,c.y,c.w,c.h);g.clip()
   rect(c.x,c.y,c.w,c.h,'#193d56')
   const [x,y]=project(c,[-.5,-.5])
   g.imageSmoothingEnabled=c.z<.8
   if(!sea&&c.z<.3&&survey.naturalWidth)g.drawImage(survey,x,y,N*c.z,N*c.z)
   else if(img.naturalWidth)g.drawImage(img,x,y,N*c.z,N*c.z)
   g.imageSmoothingEnabled=false
   const n=c.z<.25?300:c.z<.8?150:75
   if(!sea){
    g.globalAlpha=.14
    for(let i=0;i<N;i+=n){
     const [a,b]=project(c,[i,i])
     rect(a,c.y,.8,c.h,'#ece8b4');rect(c.x,b,c.w,.8,'#ece8b4')
    }
    g.globalAlpha=1
    for(const [v,lon,lat] of [['황  해',123.2,35.04],['동  해',133.6,38.5],['동중국해',125.3,29.4],['태 평 양',139.7,29.6],['발해',119.3,38.5]]){
     const [a,b]=project(c,[(lon-104)*75,(51.5-lat)*92])
     if(c.z>.18)caption(v,a,b,'#96cbd6',14)
    }
   }
   if(sea||c.z>=.5){
    // Anchor each crest to the chart. Animate in discrete cels, even when panning.
    const step=Math.max(2,Math.round(26/c.z))
    const [l,top]=locate(c,c.x,c.y)
    const tick=sea?Math.floor(t/155):0
    for(let j=Math.floor(top/step);j<=(top+c.h/c.z)/step;j++)
    for(let i=Math.floor(l/step);i<=(l+c.w/c.z)/step;i++){
     const seed=i*73+j*321,noise=PortArt.noise
     const loc=[(i+noise(seed))*step,(j+noise(seed+4))*step]
     const frame=(tick+Math.floor(noise(seed+5)*12))%12
     if(frame>=8||!Pilot.navigable(loc))continue
     const [a,b]=project(c,loc),u=Math.round(a),v=Math.round(b)
     const edge=[[-1,0],[1,0],[0,-1],[0,1]].some(([dx,dy])=>!Pilot.navigable([loc[0]+dx,loc[1]+dy]))
     if(edge){
      if(c.z>=2&&frame<5)rect(u,v,Math.floor(c.z*.7),1,'#fffccc')
      continue
     }
     const size=c.z>=3?2:1
     if(!Pilot.navigable([loc[0]-6*size/c.z,loc[1]])||!Pilot.navigable([loc[0]+6*size/c.z,loc[1]]))continue
     const bright=frame===3||frame===4
     const glint=bright?'#a4ddde':frame===0||frame>5?'#3979a8':'#5ca7c7'
     const x=u+frame-4
     rect(x-4*size,v+size,7*size,size,'#104579')
     rect(x-2*size,v-size,4*size,size,glint)
     rect(x-4*size,v,2*size,size,glint)
     rect(x+2*size,v,3*size,size,glint)
     if(bright)rect(x+size,v+3*size,3*size,size,'#529acd')
    }
   }
  }

  function line(c,pts,color,width,dashed=true){
   const points=pts.map(p=>project(c,p))
   g.setLineDash(dashed?[4,4]:[]);stroke(points,'#162936bb',width+1.5);stroke(points,color,width);g.setLineDash([])
  }
  function town(x,y,i,k,t){
   g.save();g.translate(Math.round(x),Math.round(y));g.scale(k,k)
   const japan=i>=47&&i<=51||i>=29&&i<=35,china=i>=16&&i<=28
   const rural=[2,5,7,9,11,15,38,40,43,45].includes(i)
   const inland=[3,4,7,16,17,18,19,63,64,65].includes(i)
   const tile=china?'#b83827':rural?'#ae632c':japan?'#31344d':'#28506a'
   const trim=china?'#ffaf47':rural?'#ffe09b':japan?'#bfcbd8':'#65a8ab'
   const wall=china?'#ec8545':rural?'#dda765':milk
   function house(a,b,w){
    rect(a-w,b-5,w*2,6,dark);rect(a-w+1,b-4,2*w-2,4,wall)
    rect(a+1,b-4,w-2,4,'#bd7547');rect(a-2,b-3,2,3,brown)
    rect(a+w-2,b-4,1,4,brown)
    for(let j=0;j<4;j++){
     rect(a-w-1+j,b-5-j,w*2+2-2*j,1,[dark,tile,tile,trim][j])
     if(!rural&&j===1)for(const d of [-1,1])rect(a+d*(w+1),b-7,2,2,dark)
    }
    for(let j=2-w;j<w;j+=3)rect(a+j,b-6,1,1,trim)
   }
   rect(-14,-1,29,3,dark);rect(-12,-2,24,2,'#d09244')
   if(japan||china)house(3,-12,4)
   house(3,rural?-5:-8,6);house(-6,-3,6);house(7,-2,5)
   if(!inland){
    rect(-8,1,15,3,brown);rect(-8,1,15,1,gold)
    for(const a of [-8,-3,2,6]){rect(a,0,1,5,dark);rect(a,0,1,1,milk)}
   }
   const top=japan||china?-27:rural?-19:-23
   rect(-5,top,1,top*-1-9,dark)
   for(let j=0;j<8;j++){
    const dy=Math.round(Math.sin(t/160+i-j*.55))
    rect(-4+j,top+dy,1,5,dark);rect(-4+j,top+dy+1,1,3,'#c32c21');rect(-4+j,top+dy+1,1,1,gold)
   }
   g.restore()
  }

  // Ship is painted in sprite space, with an animated pennant and battened sails.
  function vessel(x,y,t,angle,size,kind=0){
   g.save();g.translate(Math.round(x),Math.round(y+Math.sin(t/370)*1.5))
   g.scale(Math.cos(angle)<0?-size:size,size)
   const r=rect,trim=['#bc3122','#268381','#624596','#c84d20'][kind%4]
   for(let i=0;i<7;i++)r(-27+i*2,1+i,55-4*i,1,'#0b3348')
   for(let i=0;i<20;i++){
    const q=(t/49+i*7)%47
    r(-16-q,2+Math.sin(i*9)*q*.23,2+i%5,1,i%3?'#a1e3df':'#f8fddf')
   }
   for(let i=-25;i<=26;i++){
    const up=Math.floor((i/11)**2),h=6+up
    r(i,-h,1,h+1,dark);r(i,1-h,1,h-1,'#713326');r(i,1-h,1,2,'#ffc368')
    r(i,4-h,1,1,'#b86432')
   }
   r(-19,-1,40,2,dark);r(-14,1,27,1,'#c58448')
   for(let i=-19;i<23;i+=5){r(i,-4,3,2,dark);r(i,-5,2,1,'#ebad55')}
   r(-25,-18,13,8,dark);r(-24,-16,12,4,trim);r(-26,-19,15,2,gold)
   for(let i=-22;i<=-14;i+=4)r(i,-16,2,3,milk)
   for(let i=0;i<10;i++)r(22+i,-9-Math.floor(i/2),2,2,'#5e3120')
   for(const [ax,ay,bx,by] of [[-24,-17,-6,-43],[-6,-43,15,-7],[13,-32,30,-13],[-23,-18,13,-32]]){
    const n=Math.max(Math.abs(bx-ax),Math.abs(by-ay))
    for(let i=0;i<=n;i++)r(Math.round(ax+(bx-ax)*i/n),Math.round(ay+(by-ay)*i/n),1,1,'#402a28')
   }
   for(const [mast,h,w] of [[12,32,12],[-6,43,16]]){
    r(mast-1,-h-5,2,h,dark);r(mast,-h-4,1,h-8,'#c67942')
    for(let j=0;j<12;j++)r(mast-1-j,-h-5+Math.round(1.5*Math.sin(t/190-j/3)),1,4-Math.floor(j/5),j%4?trim:'#f3793b')
    for(let i=0;i<h-10;i++){
     const v=i/(h-10),l=mast-Math.floor(w*.42)+Math.round(Math.sin(v*Math.PI)*3),width=w+Math.floor(2*v)
     r(l-1,i-h,width+2,1,dark);r(l,i-h,width,1,i%6===0?'#aa6635':'#ffdd91')
     if(i%6){r(l+2,i-h,width-5,1,'#fff5ce');r(l+width-3,i-h,2,1,'#de9d51')}
    }
   }
   // Two cresting waves on the mainsail.
   for(let i=0;i<10;i++){
    const h=[2,2,1,0,0,1,2,2,1,0][i]
    r(i-5,-29+h,1,2,'#18626b');r(i-5,-26+h,1,1,'#298a92')
   }
   for(let j=0;j<9;j++)r(21+j,2+Math.sin(j+t/180)*2,4,1,'#e7fbf7')
   g.restore()
  }
  // Sixteen compass bearings. Project deck coordinates before drawing the upright masts.
  const hull=document.createElement('canvas')
  hull.width=100;hull.height=96
  const pen=hull.getContext('2d')
  function underway(x,y,t,angle,size,kind,moving){
   const a=Math.round(angle*8/Math.PI)*Math.PI/8,dx=Math.cos(a),dy=Math.sin(a)
   const trim=['#bf3123','#177871','#624596','#c84d20'][kind%4]
   const sails=[
    [[8,31,14]],[[4,45,22]],[[-10,42,17],[10,43,17]],[[-6,45,20],[12,33,14]],
    [[3,39,20]],[],[[-12,39,16],[9,42,16]],[[5,45,20]],
    [[-14,37,14],[0,46,16],[16,35,13]],[[0,46,24]],[[2,44,26]],
    [[-15,37,13],[0,48,16],[16,39,13]],[[-14,41,14],[15,41,14]],
    [[-12,39,16],[2,47,17],[17,37,13]],[],[[-7,45,21],[13,37,14]],
    [[-16,40,12],[0,49,17],[16,40,14]]
   ][kind]
   const cloth=['#dfab58','#fff4c6','#ffcb58','#fffdf1','#94dbea','#ffffff','#eab657','#538ede','#ce3940','#f7eee3','#ce313b','#fff4df','#fff0cb','#ffbe3f','#ffffff','#ffc224','#fff8ed'][kind]
   const thin=[0,3,4,5,9,10].includes(kind)
   const beam=thin?.77:[12,14].includes(kind)?1.27:1
   const oars=[5,9,12,14].includes(kind)
   const high=[12,14].includes(kind)
   const triangular=kind===3||kind===10
   const stacked=kind===11||kind===16
   const at=(u,v,z)=>[Math.round(50+dx*u-dy*v*beam),Math.round(65+(dy*u+dx*v*beam)*.59-z)]
   const dot=(x,y,w,h,c)=>{pen.fillStyle=c;pen.fillRect(Math.round(x),Math.round(y),w,h)}
   const rope=([x,y],[u,v],c)=>{
    const n=Math.max(Math.abs(x-u),Math.abs(y-v),1)
    for(let i=0;i<=n;i++)dot(x+(u-x)*i/n,y+(v-y)*i/n,1,1,c)
   }
   const poly=(p,c)=>{
    pen.fillStyle=c;pen.beginPath()
    for(const [u,v] of p)pen.lineTo(u,v)
    pen.closePath();pen.fill()
    p.forEach((q,i)=>rope(q,p[(i+1)%p.length],c))
   }
   pen.clearRect(0,0,100,96)
   const outline=[[-24,-6],[-14,-9],[12,-8],[23,-5],[30,0],[23,5],[12,8],[-14,9],[-24,6]]
   if(moving){
    for(const side of [-1,1])for(let j=0;j<30;j++){
     const q=(t/34+j*2)%62
     const [u,v]=at(19-q,side*(7+q*.19+Math.sin(j*13+t/165)*2),-1)
     dot(u,v,2+j%3,1,j%3?'#98e3e0':'#ffffe5')
    }
   }
   if(oars)for(const v of [-1,1])for(let u=-18;u<=18;u+=6){
    const reach=Math.sin(t/270)*4
    rope(at(u,6*v,4),at(u-6+reach,17*v,0),'#572a23')
    rope(at(u-5+reach,15*v,0),at(u-7+reach,18*v,0),'#ffd08b')
   }
   const bands=['#14506a','#272035','#652a1b','#a95426','#693028','#f7ad4c','#3b1f29','#d38538','#ffe192','#603324','#b47a45']
   if(high)bands.splice(6,0,dark,trim,gold,kind===12?'#287573':'#d6c8ac',dark)
   if(kind===5)bands.splice(3,4)
   bands.forEach((c,z)=>poly(outline.map(([u,v])=>at(u*(.81+z*.019),v,z-2)),c))
   for(let u=-21;u<21;u+=4)rope(at(u,-5,9),at(u,5,9),'#80422a')
   for(let u=-20;u<=20;u+=5)for(const v of [-7,7])rope(at(u,v,8),at(u,v,11),dark)
   const mast=(u,h,w)=>{
    const [l,b]=at(u,0,h)
    rope(at(u,0,9),[l,b-6],dark)
    rope(at(u+1,0,9),[l+1,b-5],'#a45a29')
    rope([l,b],at(u>0?29:-24,0,10),brown)
    for(let j=0;j<12;j++)dot(l-j,b-6+Math.sin(t/150-j*.36)*1.5,1,4-(j>>2),j%4?trim:'#ff8346')
    const side=dx<0?-1:1
    for(let k=0;k<h-13;k++){
     const f=k/(h-13),bow=side*Math.sin(Math.PI*f)*(3+Math.sin(t/255+u)*1.3)
     const span=triangular?Math.max(1,Math.round(w*f)):stacked?w-4+Math.floor(f*3)*2:w
     const sx=l+bow-w/2+(triangular?(dx>0?0:w-span):(w-span)/2),sy=b+k
     dot(sx-1,sy,span+2,1,dark)
     const rib=stacked?k%10===0:!triangular&&k%5===0
     dot(sx,sy,span,1,rib?'#894728':kind===15&&k%10<5?'#df4441':cloth)
     if(!rib&&span>=5){
      dot(sx+1,sy,2,1,'#fffae38a')
      dot(sx+span-3,sy,3,1,'#62302160')
     }
     if((kind===9||kind===7)&&k>=11&&k<20){
      const radius=Math.min(k-10,20-k)
      dot(sx+span/2-radius,sy,2*radius,1,kind===9?dark:gold)
     }
    }
   }
   const stern=()=>{
    const [u,v]=at(-18,0,17)
    dot(u-7,v,15,9,dark);dot(u-6,v+1,13,6,trim)
    dot(u-8,v-1,17,2,gold)
    for(let j=-4;j<6;j+=4)dot(u+j,v+2,2,3,milk)
   }
   const details=()=>{
    if([0,1,2,7,8,11,13,15,16].includes(kind))stern()
    if([2,6].includes(kind))for(let n=-14;n<=16;n+=6){
     const [u,v]=at(n,0,11)
     dot(u-3,v-4,7,6,brown);dot(u-2,v-3,5,4,gold);dot(u,v-3,1,4,dark)
    }
    if(high){
     const [u,v]=at(0,0,13)
     for(let j=0;j<(kind===14?3:1);j++){
      const w=12-j*3,h=v-j*9
      dot(u-w,h-9,2*w,10,dark);dot(u-w+1,h-8,2*w-2,7,kind===14?milk:'#b3482f')
      for(let i=-w+3;i<w;i+=5)dot(u+i,h-7,2,4,dark)
      for(let m=0;m<5;m++)dot(u-w-3+m,h-10-m,2*(w+3-m),1,m===0?gold:'#1a514f')
     }
    }
   }
   if(dy>=0)details()
   for(const m of (dy>=0?sails:[...sails].reverse()))mast(...m)
   if(dy<0)details()
   const factor=[.85,1,1.07,.95,.86,.77,1.1,1,1.1,1,.92,1.12,1.12,1.12,1.16,1.05,1.15][kind]
   size*=factor
   g.save();g.imageSmoothingEnabled=false
   g.translate(x,y+Math.round(Math.sin(t/355)*1.4));g.scale(size,size)
   g.drawImage(hull,-50,-65);g.restore()
  }
  function portsOn(c,s,t,sea,pick){
   const adj=Voyage.routes(s.port).map(a=>a[0]),taken=[],dots=[]
   const flag=c.site!=null?project(c,Voyage.sitePoint(c.site)):null
   const tracking=c.track!=null?Voyage.position(s,c.track):null
   const pin=tracking&&project(c,tracking.pos)
   const rank=i=>tracking?i===tracking.leg?.to||i===tracking.port?0:i===tracking.leg?.from?1:3:i===s.port?0:i===s.trip?.to||i===s.target?1:adj.includes(i)?2:i<36?3:4
   const visible=ports.map((p,i)=>({i,pt:project(c,p)})).filter(({pt:[x,y]})=>x>c.x+3&&x<c.x+c.w-3&&y>c.y+4&&y<c.y+c.h-3).sort((a,b)=>rank(a.i)-rank(b.i))
   for(const {i,pt:[x,y]} of visible){
    if(flag&&!Voyage.sites[c.site].slice(0,2).includes(i))continue
    if(c.sector!=null){
     if(!Voyage.sectors[c.sector].legs.some(l=>l.from===i))continue
     if(c.ships.some(([u,v])=>Math.abs(u-x)<46&&Math.abs(v-y)<55))continue
    }
    if(pin&&Math.abs(pin[0]-x)<38&&Math.abs(pin[1]-y)<22)continue
    if(sea&&(i===s.port||y<c.y+30||Math.abs(x-320)<48&&Math.abs(y-204)<36||x<400&&y<119||x>507&&y<141))continue
    if(c.z<.2&&rank(i)>1&&![11,14,15,17,19,21,22,24,26,28,29,31,32,33,34].includes(i))continue
    if(c.z<.6&&rank(i)>2&&i>=36&&!sea&&!s.trip)continue
    const active=rank(i)<2,near=rank(i)===2
    const color=active?'#ffe17e':near?'#aeffdf':s.visits.includes(i)?'#ffefc7':'#fffdf6'
    dots.push({i,pt:[x,y]})
    const big=c.sector==null&&c.z>=1.1
    if(big){
     town(x,y,i,sea?1.25:c.z<2.5?.75:1,t)
     if(s.local[i].funds){
      const d=Voyage.development(s,i)
      for(let j=0;j<d.tier;j++){
       rect(x-18+j*6,y-9,6,8,dark)
       rect(x-17+j*6,y-8,4,5,d.leader<0?milk:d.leader?Voyage.firms[d.leader-1][4]:gold)
      }
     }
    }
    else{
     rect(x-3,y-3,7,7,dark);rect(x-2,y-2,5,5,active?'#ff6134':near?'#47ffe1':'#e9b656');rect(x-1,y-1,2,2,milk)
    }
    if(active&&!big){
     const d=7+Math.sin(t/200)*1.6
     for(const sign of [-1,1]){rect(x+d*sign,y-4,1.5,9,gold);rect(x-4,y+d*sign,9,1.5,gold)}
    }
    const name=C[i].name,w=name.length*14+7,h=17
    const gap=big?21:7
    const offsets=[[0,big?17:13],[0,big?-40:-14],[w/2+gap,0],[-w/2-gap,0],[w/2+gap,-13],[-w/2-gap,-13],[w/2+4,17],[-w/2-4,17]]
    for(const [dx,dy] of offsets){
     const a=Math.round(x+dx-w/2),b=Math.round(y+dy-h/2)
     if(a<c.x||a+w>c.x+c.w||b<c.y||b+h>c.y+c.h)continue
     if(sea&&((a<393&&b<114)||(a+w>516&&b<137)||(a<355&&a+w>285&&b<228&&b+h>148)))continue
     if(flag&&a<flag[0]+44&&a+w>flag[0]-44&&b<flag[1]+7&&b+h>flag[1]-48)continue
     if(pin&&a<pin[0]+36&&a+w>pin[0]-36&&b<pin[1]+46&&b+h>pin[1]-55)continue
     if(taken.some(([xx,yy,ww])=>xx<a+w+2&&xx+ww+2>a&&yy<b+h+2&&yy+h+2>b))continue
     if(visible.some(({i:j,pt:[xx,yy]})=>j!==i&&rank(j)<=rank(i)&&xx>a-3&&xx<a+w+3&&yy>b-4&&yy<b+h+4))continue
     if(c.z<.2&&rank(i)>2&&![11,14,15,17,19,21,22,24,26,28,29,31,32,33,34].includes(i))break
     taken.push([a,b,w])
     if(active){rect(a,b,w,h,'#452419');rect(a,b+h-1,w,1,gold)}
     caption(name,a+w/2,b+1,color,14)
     pick(i,a,b,w,h)
     break
    }
   }
   c.portRects=[...taken.map(([x,y,w])=>[x,y,w,17]),...dots.map(({pt:[x,y]})=>[x-16,y-29,32,35])]
   for(const {i,pt:[x,y]} of dots.reverse()){
    if(c.z>=1.1)pick(i,x-13,y-16,26,21)
    else pick(i,x-5,y-6,11,12)
   }
  }
  // Veil unexplored chart cells but keep port labels and the main routes readable.
  const veil=document.createElement('canvas')
  veil.width=429;veil.height=393
  const vg=veil.getContext('2d')
  function fogChart(c,s){
   vg.clearRect(0,0,429,393)
   vg.fillStyle='#12263c9c';vg.fillRect(0,0,429,393)
   vg.globalCompositeOperation='destination-out'
   function reveal(p,d){
    const [a,b]=project(c,p),x=a-c.x,y=b-c.y,r=Math.max(9,d*c.z)
    if(x+r<0||x-r>429||y+r<0||y-r>393)return
    const grad=vg.createRadialGradient(x,y,r*.46,x,y,r)
    grad.addColorStop(0,'#000');grad.addColorStop(1,'#0000')
    vg.fillStyle=grad;vg.fillRect(x-r,y-r,2*r,2*r)
   }
   for(const i of s.visits)reveal(ports[i],94)
   reveal(ports[s.port],100)
   for(const k in s.surveyed)reveal([(k%64+.5)*48,(Math.floor(k/64)+.5)*48],76)
   if(s.trip?.nav)reveal(s.trip.nav.pos,83)
   vg.globalCompositeOperation='source-over'
   g.drawImage(veil,c.x,c.y)
  }
  function landmarks(c,s,t){
   Voyage.sites.forEach((site,i)=>{
    if(!Voyage.known(s,i)||c.site!=null&&i!==c.site)return
    const [x,y]=project(c,Voyage.sitePoint(i)),done=s.discoveries?.[i]
    if(x<c.x||y<c.y||x>c.x+c.w||y>c.y+c.h)return
    const tone=done?'#82efd3':'#ffdc78'
    const u=Math.round(x),v=Math.round(y)
    rect(u-1,v-20,3,21,dark);rect(u,v-19,1,19,tone)
    for(let j=0;j<9;j++)rect(u+1,v-19+j,14-Math.abs(j-4)*2,1,done?'#137765':'#ae352a')
    rect(u-3,v-1,7,3,tone)
    if(c.site!=null)caption(done?site[3]:'단서',u,v-39,tone,14)
   })
  }
  function atlas(c,s,t,pick){
   frame(1,39,443,407);terrain(c,t,false)
   if(c.sector==null&&c.track==null)fogChart(c,s)
   if(c.level===0){
    // Small rhumb rose in the open Pacific, fixed to the paper.
    const [x,y]=project(c,[2650,2490])
    if(x>c.x+42&&x<c.x+c.w-42&&y>c.y+50&&y<c.y+c.h-42){
     g.save();g.translate(Math.round(x),Math.round(y))
     for(let i=0;i<64;i++){
      const a=i*Math.PI/32
      rect(Math.round(24*Math.cos(a)),Math.round(24*Math.sin(a)),1,1,'#dfb56c')
     }
     for(let i=0;i<8;i++){
      const h=i%2?18:32
      stroke([[0,-h],[-4,-4],[0,0]],'#ffdb88',.65,true)
      stroke([[0,-h],[4,-4],[0,0]],'#b37a46',.65,true)
      g.rotate(Math.PI/4)
     }
     rect(-2,-2,5,5,brown);rect(-1,-1,3,3,gold)
     g.restore();caption('北',x,y-47,gold,12)
    }
   }
   if(c.sector!=null){
    const i=c.sector,z=Voyage.sectors[i]
    c.ships=[0,1].map(j=>project(c,Voyage.seaPosition(s,i,j).pos))
    for(const leg of z.legs)line(c,Pilot.path(leg.from,leg.to),'#e6c378',1.6)
    portsOn(c,s,t,false,pick)
    for(const j of [0,1]){
     const u=Voyage.seaPosition(s,i,j),color=j?'#ff9770':'#71ffdb'
     const [x,y]=project(c,u.pos)
     if(!u.rest)underway(x,y,t,u.angle,.83,j?8:12,false)
     rect(x-4,y-2,9,6,dark);rect(x-3,y-1,7,4,color)
     caption((j?z.raiders:z.navy)+(u.rest?' 수리':''),x,y+(j?19:-60),color,15)
    }
    g.restore();return
   }
   if(c.track!=null){
    const i=c.track,r=Voyage.position(s,i),color=Voyage.firms[i][4]
    for(const leg of r.legs)line(c,Pilot.path(leg.from,leg.to),leg===r.leg?color:'#eddfb9',2,leg!==r.leg)
    portsOn(c,s,t,false,pick)
    const [x,y]=project(c,r.pos)
    if(r.leg&&!r.leg.road){
     const placed=[[x,y]]
     for(let j=1;j<Voyage.size(s.rivals[i]);j++){
      for(let k=0;k<48;k++){
       const angle=r.angle+Math.PI+(j===1?1:-1)*(k%24)*Math.PI/12
       const d=k<24?46:73,u=x+Math.cos(angle)*d,v=y+Math.sin(angle)*d
       if(placed.some(([a,b])=>Math.hypot(a-u,b-v)<40)||!Pilot.navigable(locate(c,u,v)))continue
       if(c.portRects.some(([a,b,w,h])=>a<u+19&&a+w>u-19&&b<v+8&&b+h>v-34))continue
       placed.push([u,v]);underway(u,v,t,r.angle,.57,1,false);break
      }
     }
     underway(x,y,t,r.angle,.78,Voyage.vessels[i][1],false)
    }
    else{rect(x-4,y-4,9,9,dark);rect(x-3,y-3,7,7,color)}
    caption(Voyage.vessels[i][0],x,y+28,color,16)
    g.restore()
    return
   }
   const stops=s.target!=null?[s.port,...Voyage.itinerary(s,s.target).stops]:[s.port]
   if(c.site!=null){
    const [a,b]=Voyage.sites[c.site]
    line(c,Pilot.path(a,b),'#ffdc65',2.4)
   }else if(s.trip){
    if(s.trip.auto)line(c,[s.trip.nav.pos,...s.trip.nav.rest],'#ffe169',2)
   }else{
   for(const [i] of Voyage.routes(s.port))line(c,Pilot.path(s.port,i),'#ffd366',1.6)
   for(let i=1;i<stops.length;i++)line(c,Pilot.path(stops[i-1],stops[i]),'#ff7f51',2.2)
   }
   portsOn(c,s,t,false,pick)
   landmarks(c,s,t)
   if(s.trip){
    const [x,y]=project(c,s.trip.nav.pos),angle=s.trip.nav.angle
    g.save();g.translate(x,y);g.rotate(angle)
    const arrow=[[10,0],[-7,6],[-4,0],[-7,-6],[10,0]]
    stroke(arrow,dark,3);stroke(arrow,'#ff7858',1,true);stroke(arrow,milk,1)
    g.restore()
   }
   g.restore()
  }
  function ocean(s,t,z,pick,escorts,moving){
   const v=s.trip,a=Pilot.init(v),c=camera(a.pos,z,626,318,7,45)
   frame(0,38,640,332);terrain(c,t,true)
   const watch=SeaWatch.read(s),merchant=SeaWatch.merchant(s)
   c.canHail=!!merchant?.near&&!v.event
   SeaWatch.shade(g,rect,c,watch,t)
   if(v.auto)line(c,[a.pos,...a.rest],'#ffe28a',1.8)
   portsOn(c,s,t,true,pick)
   landmarks(c,s,t)
   const x=320,y=204,placed=[[x,y]]
   {
    c.contacts=[]
    if(!watch.storm&&!v.event)for(const [i,f] of (s.rivals||[]).entries()){
     if(!f.load)continue
     const r=Voyage.position(s,i)
     if(r.leg.road)continue
     const [mx,my]=project(c,r.pos)
     if(mx<0||mx>640||my<40||my>365)continue
     const d=Pilot.distance(a.pos,r.pos),limit=watch.fog?20:48
     const path=d<=limit&&Pilot.search(a.pos,r.pos,limit)
     const near=path&&Pilot.length(path)<=limit
     if(watch.fog&&!near)continue
     let best,score=Infinity
     for(let j=-1;j<72;j++){
      const u=mx+(j<0?0:(j<24?53:j<48?77:102)*Math.cos(j*Math.PI/12))
      const w=my+(j<0?0:(j<24?53:j<48?77:102)*Math.sin(j*Math.PI/12))
      if(u<42||u>597||w<111||w>320||(w<185&&u<422)||(w<197&&u>490))continue
      if(placed.some(([px,py])=>Math.hypot(px-u,py-w)<52)||!Pilot.navigable(locate(c,u,w)))continue
      const overlap=c.portRects.some(([a,b,wid,h])=>a<u+34&&a+wid>u-34&&b<w+28&&b+h>w-44)
      const straight=Pilot.clear(r.pos,locate(c,u,w))
      const dist=Math.hypot(mx-u,my-w)+(overlap?90:0)+(straight?0:180)
      if(dist<score){best=[u,w];score=dist}
     }
     // On a narrow river, use a callout tied to the true position, never a ship across land.
     if(!best||!Pilot.clear(r.pos,locate(c,...best))){
      const u=clamp(mx+82,51,581),w=clamp(my+34,150,315)
      const color=Voyage.firms[i][4]
      stroke([[mx,my],[u-12,w]],color,1)
      rect(u-41,w-11,82,23,dark)
      caption(Voyage.firms[i][0]+(near?' T':''),u,w-7,color,14)
      if(near)c.contacts.push({i,x:u,y:w,d})
      continue
     }
     placed.push(best)
     underway(...best,t,r.angle,.8,Voyage.vessels[i][1],moving)
     caption(Voyage.firms[i][0]+(near?' T':''),best[0],best[1]+10,Voyage.firms[i][4],14)
     if(near)c.contacts.push({i,x:best[0],y:best[1],d})
    }
    c.contacts.sort((a,b)=>a.d-b.d)
    if(merchant){
     const [mx,my]=project(c,merchant.pos)
     // The two ships cross the same course. Offset the passing hull on open water.
     let best,score=Infinity
     const consider=(u,v)=>{
      if(u<37||u>603||v<106||v>334||u<420&&v<185||u>490&&v<196)return
      if(placed.some(([px,py])=>Math.hypot(u-px,v-py)<71)||!Pilot.navigable(locate(c,u,v)))return
      const overlap=c.portRects.some(([a,b,w,h])=>a<u+32&&a+w>u-32&&b<v+26&&b+h>v-50)
      if(overlap&&Voyage.river(v.from,v.to))return
      const d=Math.hypot(u-mx,v-my)+(overlap?160:0)
      if(d<score){best=[u,v];score=d}
     }
     consider(mx,my)
     if((!best||score>=160)&&(merchant.near||Math.hypot(mx-x,my-y)<80)){
      for(let i=0;i<72;i++){
       const r=78+Math.floor(i/24)*28,dir=i*Math.PI/12
       consider(x+Math.cos(dir)*r,y+Math.sin(dir)*r)
      }
     }
     if(best){
      placed.push(best);underway(...best,t,merchant.angle,Voyage.river(v.from,v.to)?.72:.95,Voyage.river(v.from,v.to)?5:merchant.kind,moving)
      c.merchant=best
     }
    }
    for(let i=0;i<Voyage.sectors.length;i++)for(const j of [0,1]){
     const u=Voyage.seaLeg(s,i,j)
     if(u.rest||!j&&v.patrol&&!v.checked||j&&v.raider===i)continue
     const ship=Voyage.seaPosition(s,i,j),[x,y]=project(c,ship.pos)
     if(x<32||x>606||y<142||y>336||placed.some(([m,n])=>Math.hypot(m-x,n-y)<62))continue
     placed.push([x,y])
     underway(x,y,t,ship.angle,.85,j?8:12,moving)
     const z=Voyage.sectors[i]
     caption(j?z.raiders:z.navy,x,y+10,j?'#ff9770':'#71ffdb',14)
    }
    // The customs cutter closes along the navigable lane ahead of the flagship.
    if(v.patrol&&!v.checked&&v.event!=='비밀 포구'){
     const approach=Math.max(0,.66-v.progress/v.days)
     let best
     for(let j=0;j<48;j++){
      const d=86+Math.min(130,approach*320)-Math.floor(j/16)*18
      const angle=a.angle+Math.ceil(j/2)*(j%2?1:-1)*Math.PI/12
      const u=x+d*Math.cos(angle),w=y+d*Math.sin(angle)
      if(u<45||u>595||w<150||w>340||placed.some(([m,n])=>Math.hypot(m-u,n-w)<65))continue
      if(!Pilot.navigable(locate(c,u,w)))continue
      best=[u,w];break
     }
     if(best){
      placed.push(best)
      const [u,w]=best
      underway(u,w,t,Math.atan2(y-w,x-u),1.1,12,moving)
      caption('순찰선',Math.round(u),Math.round(w+10),'#ffd078',15)
     }
    }
    for(const [i,k] of escorts.entries()){
     let best,score=-1e4
     for(let j=0;j<72;j++){
      const angle=a.angle+Math.PI+(j%24)*Math.PI/12
      const d=78+Math.floor(j/24)*36
      const u=x+Math.cos(angle)*d,w=y+Math.sin(angle)*d
      if(w<140||w>350||(w<184&&u<420)||(w<196&&u>490)||placed.some(([cx,cy])=>Math.hypot(cx-u,cy-w)<60))continue
      const p=locate(c,u,w)
      if(!Pilot.navigable(p))continue
      const clearance=[[6,0],[-6,0],[0,6],[0,-6]].filter(([dx,dy])=>Pilot.navigable([p[0]+dx,p[1]+dy])).length
      const value=clearance*2+Math.cos(angle-a.angle-Math.PI)*3-d/55
      if(value>score){score=value;best=[u,w]}
     }
     if(best){placed.push(best);underway(...best,t+i*90,a.angle,.83,k,moving)}
    }
    const narrow=Voyage.river(v.from,v.to)||[0,1,8,10,22,23,24,26].some(i=>(v.from===i||v.to===i)&&Pilot.distance(a.pos,ports[i])<36)
    underway(x,y,t,a.angle,narrow?.9:1.4,Voyage.river(v.from,v.to)&&Voyage.boats[s.boat][1]>=35?5:s.boat,moving)
   }
   if(watch.light==='night'){
    const lamp=([u,v])=>{
     u=Math.round(u);v=Math.round(v)-10
     rect(u-5,v-4,10,9,'#f38c363c');rect(u-3,v-3,6,6,'#ff982c')
     rect(u-2,v-2,4,4,'#fffac2')
    }
    placed.forEach(lamp)
   }
   SeaWatch.air(rect,watch,t)
   if(c.merchant){
    const [u,v]=c.merchant
    caption(c.canHail?'상선 R':'상선',Math.round(u),Math.round(v+9),merchant.near?gold:milk,14)
   }
   g.restore()
   compass(48,93,28,a.angle)
   frame(516,48,110,88)
   const u=clamp(a.pos[0]-340,0,N-680),w=clamp(a.pos[1]-260,0,N-520)
   g.imageSmoothingEnabled=true;if(img.naturalWidth)g.drawImage(img,u+.5,w+.5,680,520,523,55,96,74);g.imageSmoothingEnabled=false
   const px=523+96*(a.pos[0]-u)/680,py=55+74*(a.pos[1]-w)/520
   rect(px-3,py-3,7,7,brown);rect(px-2,py-2,5,5,gold)
   return c
  }
  return {atlas,ocean,compass,frame,caption,vessel,underway}
 }
 return {renderer,project,locate,newChart,zoom,pan}
})()
