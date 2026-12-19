// A always uses the untouched v0.60 figure. B and C share a 44px body.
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
 const k=Math.max(0,Math.min(1,(226-elapsed)/68))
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
function villager(id,x,y,f,m={}){
 if(!id)return drawPerson(2,x,y,f,m)
 c.save();c.translate(x,y)
 const a=villagePose(id,f,m),dx=delta[f][0],rear=f===3,q=dx&&id===2,near=f===1?1:0
 const [u,v]=a.hip,[n,b]=a.neck,belt=v-5
 const cloth=['#513b30','#a57d53','#d5b683','#f1d69e'],dark=['#34292b','#69503b','#957451','#bd9b68']
 const trim=['#213233','#36514d','#54756c','#96a687']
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
  if(!i&&m.weapon)sword(a,f,m.weapon===2)
  band(X,Y,2,[ink,heads.a,heads.f,heads.l]);band(X,Y+1,2,[ink,heads.a,heads.s,heads.f])
  box(X-1,Y+2,3,1,ink)
 }
 function arm(i,far){
  const start=a.shoulders[i],h=i?a.left:a.right
  const elbow=[round((start[0]+h[0])/2)+(dx?-dx:(i?2:-2)*(rear?-1:1)),round((start[1]+h[1])/2)+1]
  limb(start,elbow,3,4,far?dark:cloth)
  limb(elbow,h,4,2,far?dark:cloth)
  band(h[0],h[1]-2,3,trim);band(h[0],h[1]-1,2,trim)
  if(!far||i)palm(i)
 }
 leg(1-near);leg(near)
 if(dx)arm(1-near,true)
 const w=dx?(q?6:5):7
 for(let j=b+1;j<=v+5;j++){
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
 bevel(u-w,belt-1,w*2+1,4,'#763e28','#ae6c40',ink)
 if(!rear){
  const X=u+(dx?dx*3:2)
  for(let i=0;i<3;i++)line(X+i,belt,X+i-2,belt+6,[ink,'#a96136','#793e26'][i])
 }
 if(dx)arm(near,false)
 else {arm(1,false);arm(0,false)}
 if(f===1)palm(0)
 box(n-2,b-1,5,3,heads.a);box(n-1,b,3,2,heads.s)
 const top=b-15
 function tail(){
  for(let j=0;j<12;j++){
   const X=n+(dx?-dx*(6+Math.min(j,3)):1)+round((m.lag??(-2*(m.stride||0)))*j/11)
   band(X,top+8+j,j>9?1:2,j===1?[ink,heads.r,heads.t,heads.t]:[ink,heads.h,heads.j,heads.k])
  }
 }
 if(dx)tail()
 const mask=newFaces[rear?3:dx?q?2:1:0]
 mask.split('\n').forEach((row,j)=>[...row].forEach((key,i)=>{
  if(key!=='.')dot(n+(dx||1)*(i-7),top+j,heads[key])
 }))
 if(rear)tail()
 c.restore();return a
}
