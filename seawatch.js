// One sea day follows the existing passage clock. No wall-clock or random save state.
const SeaWatch=(()=>{
 const skies={
  dawn:['#704d82','#c2677c','#ff9165','#ffd58a','#fff5b3','#ffb06b','#742e4d'],
  day:['#1d63a0','#398bc0','#71bbd5','#b2e7dc','#fff6b5','#fbffdc','#246581'],
  dusk:['#52396b','#ac4056','#ef623b','#ffad46','#fff2a0','#ff9952','#5e233b'],
  night:['#101437','#1c2350','#243773','#426397','#fff5cc','#94c7e6','#0f193a'],
  rain:['#20233e','#344061','#586783','#95a3ac','#bdd5db','#7386a0','#263450'],
  fog:['#57788f','#789ba6','#a6bbc0','#cdd7c8','#ffefc3','#e1e4d4','#415a70']
 }
 function read(s){
  const v=s.trip,elapsed=v.progress,day=s.day-v.paid+Math.floor(elapsed)
  const hour=(6+Math.floor(elapsed*24))%24
  const light=hour<5||hour>=20?'night':hour<8?'dawn':hour>=17?'dusk':'day'
  const seed=day*19+v.from*7+v.to*11
  const phase=Math.floor((elapsed%1)*4)
  const pattern=(seed+phase*5)%17
  const storm=v.event==='소나기'||pattern===3||pattern===10
  const fog=!storm&&(pattern===0||pattern===7||pattern===14&&hour<10)
  const weather=storm?'폭풍':fog?'안개':pattern===6||pattern===11?'비':'맑음'
  const rain=storm||weather==='비'
  return {hour,light,weather,storm,fog,rain,seed,rate:storm?.7:fog?.85:rain?.93:1}
 }
 const noise=PortArt.noise
 // The horizon strip is drawn in discrete 2 x 2 display pixels.
 function horizon(rect,w,t){
  const p=skies[w.rain?'rain':w.fog?'fog':w.light],night=w.light==='night'
  const dot=(x,y,a,b,k)=>rect(91+2*Math.floor(x),86+2*Math.floor(y),2*a,2*b,k)
  for(let y=0;y<19;y++)dot(0,y,150,1,p[y<3?0:y<6?1:y<9?2:y<12?3:0])
  if(night&&!w.rain)for(let i=0;i<15;i++)dot(noise(i)*149,noise(i+23)*9,1,1,p[5])
  const sx=18+(w.hour+4)%24*5
  if(!w.rain)for(let j=-4;j<=4;j++){
   const d=Math.floor(Math.sqrt(16-j*j))
   dot(sx-d,7+j,2*d+1,1,p[4])
   if(night&&j<3)dot(sx-d+2,7+j,2*d,1,p[1])
  }
  for(let i=0;i<13;i++){
   const x=Math.floor((noise(i)*180+t/550)%180)-23,y=Math.floor(noise(i+33)*7)+1
   for(let j=0;j<3;j++){
    const a=Math.max(x+j*3,0),b=Math.min(x+18-j*3,150)
    if(a<b)dot(a,y+j,b-a,1,p[j||night?1:5])
   }
  }
  for(let i=0;i<74;i++){
   const x=Math.floor(noise(i)*145),y=12+i%7
   dot(x,y,2+i%4,1,Math.abs(x-sx)<9+Math.sin(t/230+y)*6?p[4]:p[i%2+1])
  }
  for(let x=0;x<150;x++){
   const h=Math.max(0,Math.floor(5*Math.abs(x-75)/75+Math.sin(x/4)+Math.sin(x/11)-1+noise(x)))
   if(h)dot(x,13-h,1,h,p[6])
  }
  const x=112+Math.floor(Math.sin(t/1100)*4)
  dot(x-6,14,13,1,p[6]);dot(x-4,15,9,1,p[6]);dot(x,5,1,9,p[6])
  for(let i=0;i<3;i++)dot(x-3,7+i*2,5+i,2,p[i===1?0:6])
 }
 function shade(g,rect,c,w,t){
  const color={dawn:'#e47a5538',day:null,dusk:'#cd402f59',night:'#090c4d95'}[w.light]
  if(color)rect(c.x,c.y,c.w,c.h,color)
  if(w.rain)rect(c.x,c.y,c.w,c.h,w.storm?'#10183487':'#1c2a4844')
  if(w.fog)rect(c.x,c.y,c.w,c.h,'#daf3ee55')
  if(w.storm){
   const frame=Math.floor(t/95)
   for(let j=0;j<145;j++){
    const x=Math.floor((noise(j)*680+680-(frame*3)%680)%680)-18,y=Math.floor(45+noise(j+52)*318)
    if(!Pilot.navigable(Nautical.locate(c,x,y))||!Pilot.navigable(Nautical.locate(c,x+20,y)))continue
    const age=(j+frame)%13
    if(age>9)continue
    for(let h=0;h<3;h++){
     rect(x+3*h,y-h*2,7,2,h===2&&age<5?'#c5e5df':'#4683a2')
     rect(x+15-h*2,y-h*2+1,6,2,'#326187')
    }
    if(age<5)rect(x+10,y-7,2,2,'#c5e5df')
   }
  }
  if(w.light==='day'||w.rain||w.fog)return
  const night=w.light==='night'
  const k=night?['#97c5de','#7591bc','#495a9e']:['#fff2a4','#feb560','#e78344']
  const frame=Math.floor(t/155)
  for(let i=0;i<290;i++){
   const y=Math.floor(45+noise(i)*316),x=Math.floor((w.light==='dusk'?427:182)+(noise(i+11)-.5)*(95+y*.4)+Math.sin(frame*.5+i)*6)
   const a=Nautical.locate(c,x,y)
   if(!Pilot.navigable(a)||!Pilot.navigable(Nautical.locate(c,x+9,y)))continue
   g.globalAlpha=.32+.32*noise(frame+i)
   rect(x,y,3+i%8,2,k[(frame+i)%3])
  }
  g.globalAlpha=1
 }
 function air(rect,w,t){
  const frame=Math.floor(t/80)
  if(w.fog){
   for(let j=0;j<28;j++){
    const x=(noise(j)*965+frame*2)%965-320,y=45+noise(j+49)*316
    for(let i=0;i<7;i++){
     const h=Math.round(9+noise(j*7+i)*24),u=Math.round(x+i*35)
     for(let k=0;k<5;k++)rect(u+4*k,Math.floor(y+h*k/5),65-k*8,Math.ceil(h/5),'#ecf4ed20')
    }
   }
  }
  if(w.rain){
   for(let j=0;j<(w.storm?195:95);j++){
    const x=(Math.floor(noise(j)*660)+660-frame*(w.storm?9:3)%660)%660
    const y=39+(Math.floor(noise(j+9)*333)+frame*(11+j%5))%333
    for(let k=0;k<(w.storm?5:3);k++)rect(x-k,y+k*2,2,2,j%3?'#add6e577':'#e7fbff99')
   }
   if(w.storm&&(frame+w.seed)%83<2){
    rect(7,45,626,318,'#ccf2ff33')
    let x=128+Math.floor(noise(Math.floor((frame+w.seed)/83))*355)
    for(let j=0;j<31;j++){
     rect(x,45+3*j,4,3,'#edfaff')
     x+=j%10===7?9:-2
    }
   }
  }
 }
 // Follow the shipping lane in reverse. A nearby merchant can be hailed once per passage.
 function merchant(s){
  const v=s.trip
  if(!v||v.walk||v.traded||v.event&&v.event!=='상선')return null
  const w=read(s)
  if(w.storm&&v.event!=='상선')return null
  const a=Pilot.init(v),met=v.event==='상선'
  const phase=v.progress/v.days
  if(!met&&(phase<.1||phase>.84))return null
  const route=Pilot.path(v.to,v.from)
  if(!route)return null
  let distance=Pilot.length(route)*Math.min(1,Math.max(0,(phase-.1)/.74))
  for(let j=1;j<route.length;j++){
   const p=route[j-1],q=route[j],len=Pilot.distance(p,q)
   if(distance>len){distance-=len;continue}
   const f=len?distance/len:0
   const pos=[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]
   const range=Pilot.distance(a.pos,pos)
   const kind=v.to>=16&&v.to<=28?8:v.to>=29&&v.to<=35||v.to>=47&&v.to<=51?10:2
   const limit=w.fog?22:54
   // A bend in a narrow channel can obstruct a straight ray between crews.
   let near=met
   if(!near&&range<=limit){
    const passage=Pilot.search(a.pos,pos,limit)
    near=!!passage&&Pilot.length(passage)<=limit
   }
   return {pos,angle:Math.atan2(q[1]-p[1],q[0]-p[0]),kind,near}
  }
  return null
 }
 return {read,horizon,shade,air,merchant}
})()
