// Integer pixel coordinates throughout. Each cel uses the same two foot anchors.
const BattleArt=(()=>{
 const {r,line,c,noise}=PortArt,ctx=c.getContext('2d')
 const ink='#21192e',shade='#472340',oak='#833933',pine='#c1613e',light='#ffac56',sun='#fff2b0'
 function stamp(rows,x,y,p){
  rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(p[row[i]])r(x+i,y+j,1,1,p[row[i]])})
 }
 const helm=[
 '....rrRRRRrr.......',
 '..rRRoorrRRRr......',
 '.rRr......rRr......',
 'rr.........KK......',
 '..........KyyK.....',
 '........KKbWWbKK...',
 '......KKBBbWWbBBK..',
 '.....KBBbwbWWbBBbK.',
 '.....KBbwbBWbbBBbK.',
 '....KBBBBByyyyyoKKK',
 '....KoyyyyyyYyyyyyK',
 '...KBBKKKKKKKKKKKK.',
 '...KbwBKKSsfffSfK..',
 '..KBBBBKSKSfKKKKK..',
 '..KyyoBKfSfssKWfK..',
 '.KBBbbBKSKsffffSfK.',
 '.KBbBBBKKSsfSfKKK..',
 'KyyyyoBKKKSsfsssK..',
 'KBBBBBBKKKKsffSK...',
 '.KKKKKKKKKKKKKK....']
 const band=[
 '.........KKKKK.....',
 '.......KKbbbBBKK...',
 '......KBBKKKKKKK...',
 '.......KKKBBBKK....',
 '.....KKBBBBBKKKKK..',
 '....KBBbBBBKrrRRRK.',
 '...KBBBKrrRRoooyRK.',
 '...KKrrRRooooRRrrK.',
 '..KrrRRRRrrrKKKKKK.',
 'KKrRrrKKKssffffSK..',
 'RRrKKKSSKsfKKKKKK..',
 'rrKBBKsSKssfKWsfK..',
 '.KBBBKfSKsffffffsK.',
 'KBBKKKKSKsfssSKKKK.',
 'KKKKKKKSKKKKKKKKK..',
 '....KKKSSKssffSK...',
 '......KSSSKKKKKK...',
 '.......KKKKKKK.....']
 const jacket=[
 '.....KKKKKKKKKK.....',
 '...KKwbbKKfffsSK....',
 '..KbwwwwbKsfssKbK...',
 '.KbbbbbwbKSssKwbK...',
 '.KrrRrbbwbKSKwbbBK..',
 'KRRRrRrbwwKKwbbBBK..',
 'KwwbbbbbbbwbbBBbBK..',
 '.KbbbbbbKwwbBbbBK...',
 '..KKKKKKwwbbBBBbK...',
 '....KbbwwbbBbbbBK...',
 '...KbbwwbbBBBBBBK...',
 '...KKKKKKKKKKKKKK...',
 '..KBBByyYyooBBbBBK..',
 '..KBBKooyoKBBBBBBK..',
 '.KrrrKKKKKrrrRrrrK..',
 '.KrrRRrBBKrrRRRrrK..',
 'KRRRRrBBBKrrrRRRRK..',
 'KwwrrKBBBKrrrwwwwK..',
 '.KKKK.BBB.KKKKKKK...']
 const coat=[
 '......KKKKKKKKK......',
 '....KKbbbbBwbbKKK....',
 '...KbbwWWbbBByyyBK...',
 '..KBBBbbBBBByyyBBBKK.',
 '.KyyyyyoKBBoyoBBwwbK.',
 '.KbbbBBBKByyoBBbbBBK.',
 'KBBBBBBBKyyBBBBBBBBK.',
 'KyyyyyyoKyBbbbbbbbBK.',
 '.KbbbbbKyoBBBBBBBBK..',
 '..KKKKKyoBwwbbbbBBK..',
 '....KByoBBBBBBBBBK...',
 '...KKKKKKKKKKKKKKK...',
 '..KrrRRRRyyYyRRrrK...',
 '..KRRrrrroyyorrRRK...',
 '...KKKKKKKKKKKKKK....',
 '..KbBBKbwbbKbbBBBK...',
 '..KBBBKBBbbKBbBBBK...',
 '.KyyyyKyyyyKyyyyyK...',
 '.KbbBKbbbbBKbbbbbBK..',
 'KBBBKBBBBBBKBBBBBBK..',
 'KoooKooooooKooooooK..',
 '.KKKKKKKKKKKKKKKKKK..']
 function fighter(x,y,enemy,t,pose,phase,id){
  const pal={K:ink,S:'#984334',s:'#ed8252',f:'#ffcc80',y:light,Y:sun,o:pine,r:'#91213a',R:'#f33c2b',W:'#fff6cb',B:'#23365a',b:'#49779a',w:'#82cad1'}
  if(enemy)Object.assign(pal,{B:'#672441',b:'#bd392d',w:'#fc7830',W:'#ffcf66',r:'#a62429',R:'#eb4128'})
  if(!enemy){
   const [B,b,w,r,R]=CaptainArt.dye[id]
   Object.assign(pal,{B,b,w,r,R})
  }
  ctx.save();ctx.translate(x,y);if(enemy)ctx.scale(-1,1)
  // Boots and trousers, bent at knee.
  function limb(x,y,u,v,n,k){
   for(let j=-n;j<=n;j++)for(const i of [-1,0,1])line(x+i,y+j,u+i,v+j,k)
  }
  function leg(kx,ky,foot){
   for(const [n,k] of [[6,ink],[4,pal.B],[2,pal.b]]){
    limb(-1,-19,kx,ky-n/2,n,k)
    limb(kx,ky,foot,-3,n-1,n===2?'#43435d':ink)
   }
   for(let j=0;j<3;j++)line(kx-4,-12+j*3,kx+3,-11+j*3,j===0?light:'#70798b')
   r(foot-5,-4,13,5,ink);r(foot+5,-3,6,4,ink);r(foot+5,-3,4,1,light)
  }
  const lean=phase*(pose===2?10:pose===1?5:-2),bob=Math.floor(Math.sin(t/195+(enemy?2:0))*1.3)
  leg(enemy?-9:-12,-12,enemy?-16:-22);leg(14+lean,enemy?-11:-14,(enemy?19:12)+lean)
  ctx.translate(lean,bob+(pose===1?3:0)+(enemy?3:0))
  // Wind tugs at sash and headband on alternating frames.
  for(let i=0;i<28;i++){
   const v=Math.round(3*Math.sin(t/180-i/6))
   r(-8-i,-29+v+Math.floor(i/4),1,5,pal.r);r(-8-i,-29+v+Math.floor(i/4),1,2,pal.R)
   if(enemy)r(-6-i,-49+v,1,3,i%7?pal.R:pal.r)
  }
  if(enemy||id==='merchant'||id==='officer')stamp(enemy?band:helm,-7,-57,pal)
  else{
   // The close combat cel uses a larger profile than the street sprite.
   stamp([
    '.....KKKKKKKK....',
    '...KKBBBBBBBBKK..',
    '..KBBbbBBBbbBBBK.',
    '.KBBBBBBBBBBBBBBK',
    'KBBBBBKKKKKKKKKKK',
    'KBBKKKRRRRRRRRRRK',
    'KKKBBBKKKKKSffffK',
    'KBBBBBKKKSffKKKK.',
    '.KBBKssKSfffSfK..',
    '.KBBKsfKSfffKKfK.',
    '..KBKssKSfffKWffK',
    '...KKyKSsfffffsK.',
    '.....KKKSsfffSSK.',
    '......KSsSffffK..',
    '......KsfssKKK...',
    '......KfffK......'
   ],-7,-56,{...pal,B:'#252038',b:'#535376',R:id==='jinok'?'#cf422e':pal.w})
   const braid=id==='yeonhwa',u=braid?-10:-12,v=braid?-49:-56
   stamp(['..KKKK..','.KBBbbK.','KBBbBBBK','KBBBBBBK','.KBBBBK.','..KKKK..'],u,v,{K:ink,B:'#252038',b:'#535376'})
   r(u-2,v+3,8,1,sun);r(u-2,v+2,2,2,'#ed4131')
   if(braid)for(let i=0;i<7;i++){
    const a=u-i*2,b=v+4+i+Math.round(i*Math.sin(t/160)/3)
    r(a,b,5,4,ink);r(a+1,b+1,3,2,i===6?'#f4422d':'#535376')
   }
  }
  stamp(enemy?jacket:coat,-11,-40,pal)
  const hx=(enemy?17:22)+phase*4,hy=pose===0?-44:pose===1?-27:enemy?-38:-32
  const tx=pose===0?35:pose===1?68:64,ty=pose===0?-85:pose===1?-43:-66+phase*27
  // Far sleeve, blade with back edge, grip and brass tsuba.
  limb(8,-35,hx,hy,4,ink);limb(8,-35,hx,hy,2,pal.b)
  for(let j=-2;j<=2;j++)line(hx,hy+j,tx,ty+Math.sign(j),[ink,'#ffffff','#a5dbdd','#55768a',ink][j+2])
  limb(hx-10,hy+8,hx+2,hy-2,2,ink)
  for(let j=0;j<3;j++)line(hx+j,hy-9,hx+9+j,hy+2,[ink,light,ink][j])
  // Forearm and fist.
  for(const [n,k] of [[5,ink],[4,pal.B],[2,pal.b]]){
   limb(-7,-33,1,-24,n,k);limb(1,-24,hx-4,hy+3,n,k)
  }
  for(let i=0;i<3;i++){
   const a=7+i*3,b=-24+Math.round((hy+27)*a/(hx-4))
   line(a-2,b-4,a+2,b+4,i===2?light:ink)
  }
  stamp(['..KKKKK.','.KfffsfK','KfssssfK','KfsSfssK','.KSsssK.','..KKKK..'],hx-4,hy-2,pal)
  ctx.restore()
 }
 function deck(t,d={},shift=0,id="merchant"){
  ctx.save();ctx.translate(0,shift)
  const frame=Math.floor(t/120)
  for(const [i,k] of ['#56528a','#a25979','#ed7050','#ff9853','#ffbd60','#ffdc86'].entries()){
   const y=20+11*i
   r(0,y,320,11,k)
   for(let j=0;j<320;j+=2)r(j,y-1,1,1,k)
  }
  for(let j=-14;j<=14;j++){const w=Math.round(Math.sqrt(196-j*j));r(163-w,68+j,w*2+1,1,sun)}
  for(let i=0;i<32;i++){
   const x=(noise(i)*380+frame*.25)%380-60,y=39+noise(i+15)*40
   r(x,y,12+i,2,i%2?'#ffbe68':'#fa8954');r(x+9,y-2,6+i%10,2,'#fa8954')
  }
  for(let x=0;x<320;x++){
   const h=Math.max(0,Math.floor(Math.abs(160-x)*.17+4*Math.sin(x/5)+6*Math.cos(x/17)-7+noise(x)*2))
   r(x,86-h,1,h,'#973e54');r(x,86-(h>>1),1,h>>1,'#522c50')
  }
  r(0,86,320,40,'#794063')
  for(let i=0;i<350;i++){
   let y=i%39,x=(noise(i+6)*340+frame*(1+i%2))%340-12
   r(x,86+y,3+i%12,1,Math.abs(x-156)<14+y*.85?(i%2?light:sun):i%3?'#b25860':'#ee8556')
  }
  for(const x of [68,248]){
   const y=94+Math.round(Math.sin(t/450+x))
   for(let j=0;j<4;j++)r(x+j,y+j,24-j*2,1,shade)
   for(let j=0;j<2;j++){
    const u=x+6+j*10
    r(u,y-20+j*5,1,21-j*5,shade)
    for(let i=0;i<4;i++)r(u-3-i%2,y-17+j*5+i*3,8,3-i%2,i%2?oak:shade)
   }
  }
  // Rail and perspective deck.
  r(0,124,320,65,shade)
  for(let y=125;y<183;){
   let h=4+Math.floor((y-125)/7)
   r(0,y,320,h-1,oak);r(0,y,320,h-2,pine);r(0,y,320,1,light)
   for(let j=0;j<18;j++)r(noise(j+y)*320,y+1+noise(y-j)*(h-3),4+j,1,j%4?oak:light)
   for(let x=y%2?4:43;x<320;x+=84){line(x,y,x-2,y+h-1,shade);r(x+3,y+1,1,1,shade)}
   y+=h
  }
  for(let x=0;x<320;x+=29){
   r(x,103,7,23,ink);r(x+1,104,4,18,oak);r(x+1,104,1,18,light)
  }
  for(let y of [103,117]){
   r(0,y,320,7,ink);r(0,y+1,320,4,oak);r(0,y+1,320,1,light);r(0,y+2,320,1,pine)
  }
  for(let side=0;side<2;side++){
   ctx.save()
   if(side){ctx.translate(320,0);ctx.scale(-1,1)}
   for(let i=0;i<3;i++){
    line(36+i*29,24,2+i*9,118,ink)
    line(32+i,42,113+i,105,shade)
   }
   r(23,0,17,137,ink);r(26,0,12,135,oak);r(34,0,3,132,pine);r(37,0,1,132,light)
   for(let y of [47,51,55,96,100,104,108]){r(21,y,21,4,ink);r(22,y,19,2,pine);r(31,y,9,1,light)}
   for(let x=0;x<44;x++){
    let y=Math.round(2*Math.sin(x/8-t/170))
    r(39+x,37+y,1,19-Math.floor(x/3),side?'#9f2331':'#23365a')
    r(39+x,39+y,1,1,light)
   }
   if(side)for(const [x,y] of [[25,123],[2,138]]){
    for(let j=0;j<32;j++){
     const e=Math.floor(((j-16)/8)**2)
     r(x+e,y+j,26-2*e,1,ink)
     for(let i=e+1;i<25-e;i++)r(x+i,y+j,1,1,i%5===0?shade:i<12?oak:i===21?light:pine)
     if([3,4,5,24,25,26].includes(j)){
      r(x+e,y+j,26-2*e,1,j%7===3?'#708197':ink)
      r(x+18,y+j,3,1,j%7===3?sun:'#43435d')
     }
    }
    r(x+4,y,18,2,light);r(x+6,y,14,1,shade)
   }
   else for(let j=0;j<3;j++){
    let x=2+j%2*28,y=125+Math.floor(j/2)*23
    r(x,y,28,25,ink);r(x+2,y+2,24,21,oak)
    for(let i=0;i<4;i++)r(x+3+i*6,y+3,3,18,pine)
    for(let i=0;i<4;i++)line(x+2,y+2+i,x+24,y+18+i,i?shade:light)
    r(x+1,y,26,2,light)
   }
   ctx.restore()
  }
  const phase=d.round&&t>=d.at?Math.max(0,1-Math.floor((t-d.at)/80)/4):0
  for(const x of [109,211])for(let j=-4;j<=4;j++)r(x-32+j*j,161+j,64-2*j*j,1,shade)
  fighter(109,160,false,t,phase?d.move:2,phase,id)
  fighter(211,160,true,t,phase?2:[0,2,1][d.tell]??2,phase)
  if(phase||d.tell===1||d.tell==null){
   for(let j=0;j<10;j++){
    let a=j*2.4+frame,n=(phase?13:5)*noise(j+frame)
    line(160,104,160+Math.cos(a)*n,104+Math.sin(a)*n,j%2?sun:light)
   }
  }
  ctx.restore()
 }
 const ships=Nautical.renderer(ctx,r)
 function sea(b){
  r(0,0,320,240,'#165680')
  for(let j=0;j<15;j++)for(let i=0;i<14;i++){
   const seed=j*14+i,frame=Math.floor(b.frame/5)
   const x=(i*25+Math.floor(noise(seed)*19)+350+b.wind*(frame%350))%350-20
   const y=37+j*10+Math.floor(noise(seed+17)*8)
   const phase=(frame+seed*13)%12
   r(x,y,11,1,'#16486e');r(x+4,y+1,10,1,'#16486e')
   if(phase<9){
    const k=phase<3?'#58a8bb':'#27779c'
    r(x+4,y-1,6,1,k);r(x+2,y,3,1,k);r(x+10,y,3,1,k)
   }
  }
 }
 function ship(u,time){
  ships.underway(Math.round(u.x),Math.round(u.y)+5,time,u.angle,.43,u.kind,Math.hypot(u.vx,u.vy)>.2)
 }
 return {deck,sea,ship}
})()
