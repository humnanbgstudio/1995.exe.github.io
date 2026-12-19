// One collision grid shared by both painted versions.
const cols=40,rows=28,gateX=546
function clearTile(x,y){
 if(x<1||x>=cols-1||y<2||y>=rows-1)return false
 if(y<=12)return !trees.some(([a,b])=>x===a&&y===b)
 if(y<=16)return x>=18&&x<=20
 return y<=20
}
const trees=[[10,10],[13,6],[17,5],[20,4],[24,6],[29,5],[30,11],[32,10],[34,7],[14,11],[8,8],[35,12],[21,7]]
function landscape(quiet){
 seed=5367
 return layer(cols*28,rows*27,()=>{
  const width=cols*28
  box(0,0,width,rows*27,quiet?'#a78c62':'#d6904a')
  box(0,0,width,364,quiet?'#76834c':'#7ca13e')
  for(let y=0;y<364;y++){
   let x=gateX+Math.round(9*Math.sin(y/39))
   box(x-34-rand(6),y,70+rand(8),1,quiet?'#a29663':'#d4af61')
   if(y>=241&&y<291)box(x,y,width-x,1,quiet?'#a29663':'#d4af61')
  }
  for(let j=0;j<(quiet?330:830);j++){
   let x=rand(width),y=rand(362)
   if(Math.abs(x-gateX)<48||y>237&&y<298&&x>gateX)continue
   const r=6+rand(24)
   disk(x,y,r,Math.ceil(r/3),pick(['#192b1510','#ffec9012','#4853231c']))
   for(let a=0;a<5;a++)line(x+a,y,x+a*2-3,y-rand(5),pick(['#414d2980','#c0bf7380']))
  }
  speck(0,0,width,730,quiet?31000:281000,['#521e1722','#ffedb533','#43231524'])
  for(let [x,y] of trees)tree(14+x*28,22+y*27,false)
  for(let x of [0,gateX+49]){
   const w=x?width-x:gateX-50
   box(x,365,w,39,'#54412e')
   for(let j=0;j<6;j++)for(let u=x;u<x+w-8;u+=20)
    bevel(u,365+j*6,20,6,pick(['#907a5b','#a18765','#91775c']),'#c1a77b','#524438')
   wall(x,350,w-6)
   wall(x,445,w-6)
  }
  for(let side of [-1,1]){
   const x=gateX+side*47
   box(x-8,321,16,80,D);wood(x-6,322,12,78);stone(x-9,395,18,8)
   lamp(x,351)
  }
  wood(gateX-68,307,136,32)
  for(let i=-64;i<64;i+=8)bevel(gateX+i,312,8,13,'#395849','#a18752',D)
  roof(gateX-86,283,172,29,false)
  bevel(gateX-28,317,56,18,D,G,B);txt(gateX,331,'북 문',P,13,true)
  inn(384,465,104,'방앗간',false);inn(608,465,106,'약초방',false);for(let x=-90;x<width;x+=161)if(x!==393&&x!==554)inn(x,465,153,x===71?'저문주막':x===232?'객잔':'상회',x===232)
  // Leave the gate approach open between the two houses.
  for(let x=0;x<width;x+=120)wall(x,596,118)
  for(let x=-75;x<width;x+=193)roof(x,609,188,48,false)
  for(let x of [55,384,740,939])tree(x,459,true)
  for(let x of [110,388,767,982])tree(x,602,false)
  for(let x of [0,80,410,720,870]){jar(x,475,7);jar(x+17,471,6)}
  if(quiet){
   const img=c.getImageData(0,0,width,rows*27),d=img.data
   for(let i=0;i<d.length;i+=4){
    let l=(d[i]+d[i+1]*2+d[i+2])/4
    for(let j=0;j<3;j++)d[i+j]=Math.round((d[i+j]*.60+l*.27+[12,15,18][j])/6)*6
   }
   c.putImageData(img,0,0)
  }
 })
}
