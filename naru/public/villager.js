const villager = (()=>{
// One character per native pixel. Each scanline is centered on x = 32.
// No browser strokes, alpha blending, resampling, or interpolated colors.
const anchor = [32,55]
const layers = ['shadow','body','face','clothing','hair','armor','helmet','accessories','weapon']
const palette = {
 k:'211d24',h:'39313a',j:'574b50',
 d:'704532',s:'a66c50',m:'d69b73',l:'ebc19a',
 o:'433a31',a:'75664d',b:'a69977',c:'cdc09c',e:'e0d4b7',
 u:'4e4940',v:'777568',w:'a09e8d',x:'c3c0a9',
 r:'493326',t:'765139',y:'a57b51',z:'c19964'
}
const heads = [
`kkkkkk
kkhhhhhhkk
khhjjhhhhhkk
khjhhhkkhhhk
kkhhkkhhkkhkk
khkkk..k.kkhk
kk.k......kk
kk........k
k.........k`,
`kkkkk
kkhhkhhkk
khhhkkhhhkk
khjjhkkhjjhhk
khhhkk.khhkhk
kkhk.....khkk
khk.......khk
kk.........kk
k.........k
k.........k
k.........k
k........hk
k........hk
kk.......hk
hk.......kk
kk.......hk`,
`kkk
khhhk
kkhhkkk
kkhhhhhhhkk
khjhhhkhhhhk
khhhkkhkhhkk
khkk....kkhk
kk........kk
k.........k
k.........k
k.........k`]
const faces=[
`dsssssssd
smmmmmmls
smmllllms
smlmllmls
dsmmkllkmmsd
dsmmkmmkmmsd
smlmmmsms
smmrrmms
dsmmsd
dssd`,
`dsssssssd
ssmmlllms
smmllllms
smmlmmlms
dsmmkmmkmmsd
dsmmkmmkmmsd
smmllsms
smmrrmms
dsmmmsd
dssd`,
`dsssssssd
ssmmmmms
smmlllms
smmllllms
dsmmkmmkmmsd
dsmmkmmkmmsd
smlmmsmms
smmrrmms
dsmmmsd
dssd`]
// A short work jacket with rolled sleeves; B a longer overlap; C an open collar.
const coats=[
`oaac....cao
oabce....ecbao
obcccec..ecbccbao
obceccbeccebcbbcbao
occbbccbeebcccbabbbo
ocbbacccbaccccbabbbo
obbaoaccbaccbbboaabo
obbaobccabcccbboabbo
obcaoabbacccbbaoabbo
oaccobbaabbbbbaocbao
aabaoabbabbbbaoabao
orrttttttrrro
orttytttrrtro
oabbbrtrbbbbao
obccbbtbbbcbbbo
obcbbbtrbacbbbao
oaabbaarbaaaao`,
`oab....bbo
obce....ecbao
obccce..ecbbbbo
oecbceecbbcbcbao
ocbbcbecbccbabcbo
ocbbaccacccbbabbbo
obbaocebcccbbobbbo
obbabcbcccbbboabbo
ocbaobaccbbbaobbbo
ocbaobbbbcbbaobbao
obbaobbbbbbaaobbao
ocbboorrttttrobcbo
oaaaorttttrtroaaao
oobbbbrtbbbo
obccbbbrbbbao
obccbbbtabbbbo
obcbbcbrbbcbao`,
`oac......bao
oabc......cbbao
obcecs..sccbcbao
obccccbsscbbcccbbo
obcbcccbscbcbbcbcbo
ocbbacccbacccbabbbbo
ocbaobccabcccbboabcbo
obbaobbbacccbbaoabbbo
obbaobbaacbbbbaobbbbo
occaobcbbbbbbbaoccbao
oaaoobbbbaaaaaooaaao
orrrtttttytttro
orttrrrtrrrrro
obbrtbbbbbcbbao
ocbbtbbccbcbbcbo
ocbbrrbcbbbacbbo
oaaarbaabbaaabo`]
const legs=[
`ovvwwvuvwwvvo
owxxwvuuvxwwwvo
owxwwvuuvwxxwvo
owxwwvuuvwxxwvo
owwwvvuuuvwwwvo
owwwvu.ouvwwvo
ovxwvu.ouvwwvo
ovwvvu.ouvxwvo
ovwvu...ovvvo
ouvvu...ouvvu
ottto...ottto
ovwvo...ovvvo
oytyto...otyyo
oyzytro...oyzytro
otttro...ortttro
rrrrr.....rrrrr`,
`ocbbccbaabccbao
obcccbbabaccbbo
oabaabaabbaaao
ouvvvvuuuvvvo
ovwwvvuuvwwvo
owxwwvuuvwxwo
ovwwwvuuvwwvo
ovwwvu.uvwvvo
owwvu..ovwvo
ouvvu..ouvvu
ottto..ottto
ovvvo..ovvvo
oytyo..oytyo
oyzytro..oyzytro
otttro..ortttro
rrrrr....rrrrr`,
`ouvvvvuuuvvvo
oovwwwvuvwwwvoo
ovwxwwvuvwwwwvo
owxwwwvuvwwwwvo
owwwvvuouvwwvvo
ovwwvuo.ouvwwvvo
ovwwvu...ovwwvo
ovxvvu...ovwwvo
ovwvu.....ovwvo
ouvvu.....ouvvu
ottto.....ottto
ovwvo.....ovvvo
oytyto.....otyyo
oyzytro.....oyzyto
otttro.....ortttro
rrrrr.......rrrrr`]
const designs=[
 {name:'들일꾼',colors:{}},
 {name:'나루 심부름꾼',colors:{a:'817565',b:'b4a78e',c:'d3c8b0',e:'e6ddc8',u:'353e42',v:'535e60',w:'788281',x:'919890'}},
 {name:'장터 짐꾼',colors:{a:'725941',b:'997b57',c:'c2a479',e:'d5c198',v:'746658',w:'94836b',x:'bda988'}}
]
function pixelCanvas(width=64,height=64){
 const el=document.createElement('canvas')
 el.width=width;el.height=height
 el.getContext('2d').imageSmoothingEnabled=false
 return el
}
function makeParts(index){
 const parts=Object.fromEntries(layers.map(k=>[k,pixelCanvas()]))
 const colors={...palette,...designs[index].colors}
 function pixels(layer,x,y,rows){
  const g=parts[layer].getContext('2d')
  rows.split('\n').forEach((row,j)=>{
   const left=x-Math.floor(row.length/2)
   for(let i=0;i<row.length;i++){
    if(row[i]==='.')continue
    if(!colors[row[i]])throw Error(row[i])
    g.fillStyle='#'+colors[row[i]]
    g.fillRect(left+i,y+j,1,1)
   }
  })
 }
 pixels('shadow',32,52,'rrrrrrrrrrrrrrrrr\nrrrrrrrrrrrrrrrrrrrrr\nrrrrrrrrrrrrrrrrrrr\nrrrrrrrrrrrrr')
 pixels('body',32,19,'dsssd\ndsmmsd\nssmmlmss\ndssmmsd\ndssssd\ndsmmsd\ndssd\ndsd')
 const handX=[8,8,9][index],hy=[33,35,33][index]
 for(let s of [-1,1])pixels('body',32+handX*s,hy,'dssd\ndmls\ndmms\ndsd')
 pixels('face',32,13,faces[index])
 if(index===1)pixels('face',36,19,'s')
 pixels('hair',32,9,heads[index])
 pixels('clothing',32,23,coats[index])
 pixels('clothing',32,40,legs[index])
 // A worn knee patch, faded wrist binding, and repaired seam.
 if(index===0)pixels('clothing',28,44,'uvv\nvwu\nuuv')
 if(index===1)pixels('clothing',39,34,'baa')
 if(index===2)pixels('clothing',37,35,'aba\nbae\naab')
 return parts
}
const parts=designs.map((_,i)=>makeParts(i))
 let selected=0
 function begin(){
  const hint=location.hash.match(/^#look-([ABC])$/)
  selected=hint?'ABC'.indexOf(hint[1]):0
  buttons=[]
  choosingLook=true
  canvas.style.imageRendering='pixelated'
 }
 function keyboard(key){
  if(submitting)return
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(key))
   selected=(selected+(['ArrowLeft','ArrowUp'].includes(key)?2:1))%3
  if(/^Digit[123]$/.test(key))selected=Number(key.at(-1))-1
  if(key==='Enter'||key==='Space')enterGame()
 }
 function menu(){
  box(0,0,640,480,'#140e2155')
  bevel(83,152,474,300,'#20192b','#ffcf88','#120c1b')
  bevel(87,156,466,292,'#302036','#895454','#643e43')
  txt(320,185,'◆   캐릭터 선택   ◆',P,20,true,true)
  txt(320,205,'한 번 정하면 바꿀 수 없어요. 다음 로그인부터 바로 입장합니다.','#dfbda4',12,true)
  designs.forEach(({name},i)=>{
   const x=105+i*146,on=i===selected
   bevel(x,217,138,154,on?'#814039':'#22182c',on?'#ffe299':'#97705f','#150e23')
   bevel(x+4,221,130,120,on?'#e4c48d':'#aa9279','#492333','#ecc086')
   txt(x+16,239,String(i+1),B,12,true)
   c.save()
   c.translate(x+69,328);c.scale(2,2)
   play.actor(0,0,0,0,[0,0,i])
   c.restore()
   txt(x+69,362,(on?'▶ ':'')+name,on?'#fff2b0':'#dfc49f',14,true,true)
   button(x,217,138,154,()=>{if(!submitting)selected=i})
  })
  bevel(232,382,176,32,'#8b3536','#ffd892','#140e21')
  txt(320,404,'확정하고 입장',P,16,true,true)
  button(232,382,176,32,enterGame)
  txt(320,436,lookMessage||'← → 선택   ·   Enter 확정',P,12,true)
 }
// Each cel is composed on its own native grid. Coordinates are relative to the
// centre of the feet. Positive profile offsets point in the direction of travel.
const profile=[
 ['..kkkkkk','khhhhhhhkk','khhjjhhhhhkk','khhhhkkhhhhk','khhkhhhkkkkk','khkhhkk...k','kkhhk.k','kkhk','kkk','.kk'],
 ['...kkkkk','.kkhhhhhhk','khhjjhhkhhkk','khjhhhhhhkhk','khhhhhkkkhkk','khhhkhk..kk','khhkhk...k','khhkk','khhkk','khhkk','khhkk','khhkk','khhk','khhk','khhk','.kk'],
 ['.kkk','khhhk','.kkkhkkkk','.khhhhhhhkk','khhjjhhhhhhk','khhhkhhhkkhk','khhkhhkk..k','khhhkk','kkhk','.kk']
]
const backHair=[
 ['...kkkkkk','.kkhhhhhhkk','khhjjhhhhhkk','khjhhhhhhhhk','khhhkhhhkhhk','khhkhhkhhhkk','khhkhhkhhkhk','kkhhkhhkhkkk','kkhkkhkhkhkk','.kkhkkhkkhk','..kkkkkkkk','...kk.kkk'],
 ['...kkkkk','.kkhhkhhkk','khhhkhhhkhkk','khjjhhhjjhhk','khhhhhhhhhhkk','khhkhhhkhhhkk','khhkhhkhhkhkk','khhkhhkhhkhkk','kkhkhhkhkkhkk','khhkkhkhkkhkk','khhkkhkhkkhkk','khhkkhkhkkhk','khkkhkkhkkhk','kkhkkhkkhkkk','kkhkkkkkhkkk','kk.kkkkk.kkk','....kkk'],
 ['....kkkk','...khhhhk','..kkhhhhkk','.khhkkkkhhk','khjhhhhhhjhk','khhhhhhhhhhk','khkhhkhhhkhk','khhkhhkhhkhk','kkhhkhhkkhkk','.kkhkhkhhkk','..kkkhkhkk','...kkkkkk']
]
const sideCoat=[
 '...oooaoo','..obccceao','.obcccbbcao','.obcccbbbao','oabccbbcbao','oabbbbccbao','oabbbcbbbao','oabbcbbbao','.oabbbbbao','.oabbbbao','.oaaaaaao','.orttttyro','.orrrrttro','oabbcbbbto','oabbccbbbao','oabbbccbbbo','oaaaabaaaao'
]
const rearCoat=[
 '...oabaaaabo','..obbcbbccbao','.obcccecccbcbo','obccccbcccbcbbo','obbcccbccbcbbbo','.obbccbbccbbbo','.oabbcbbcbbbao','..oabbcbcbbbo','..oabbbbbbao','..oababbbaao','..oaaaaaaaao','.orttyttttrro','.orrrrttrrrro','.oabbabcbbbao','obbbcbbccbcbbo','obccbbbcbbbbbo','oaaabaabaaaaao'
]
const cells=new Map()
function makeCell(index,f,w,attack,armed,phase,pose,stage,hit){
 const side=f===1||f===2, back=f===3,dir=f===1?-1:1
 const take=pose==='take',bow=pose==='bow',wave=pose==='wave',cast=pose==='cast'
 const bend=take||bow?(stage===2?2:1):0
 const sink=take?bend*6:bow?bend:hit?3-hit:attack&&phase===2?2:w?Math.abs(w)-2:0
 const lean=side?(hit?-hit*2:bend*2+(attack?[0,2,3,1][phase]:0)):hit?-hit:0
 const tilt=bow?bend*3+(stage===3?1:0):take?bend:0
 const colors={...palette,...designs[index].colors}
 const pieces=Object.fromEntries(layers.map(key=>[key,pixelCanvas()]))
 function put(layer,x,y,key){
  const g=pieces[layer].getContext('2d')
  g.fillStyle='#'+colors[key]
  g.fillRect(anchor[0]+dir*x,anchor[1]+y,1,1)
 }
 function stamp(layer,x,y,rows){
  rows.forEach((row,j)=>{
   for(let i=0;i<row.length;i++)if(row[i]!=='.')put(layer,x+i,y+j,row[i])
  })
 }
 function stroke(layer,x,y,X,Y,ink){
  const n=Math.max(Math.abs(X-x),Math.abs(Y-y),1)
  for(let j=0;j<=n;j++){
   const a=Math.round(x+(X-x)*j/n),b=Math.round(y+(Y-y)*j/n)
   stamp(layer,a-(ink.length>>1),b,[ink])
  }
 }
 // Filled segments use a stack of perpendicular stitch rows.
 function limb(x,y,X,Y,ink){
  if(Math.abs(X-x)<=Math.abs(Y-y))return stroke('clothing',x,y,X,Y,ink)
  const n=Math.abs(X-x)
  for(let j=0;j<=n;j++){
   const a=x+Math.sign(X-x)*j,b=Math.round(y+(Y-y)*j/n)
   for(let i=0;i<ink.length;i++)put('clothing',a,b+i-(ink.length>>1),ink[i])
  }
 }

 const cloth=pieces.clothing.getContext('2d')
 const top=-32+sink
 const step=Math.sign(w),reach=Math.abs(w)===2?5:2
 const spread=attack&&phase===2?2:0
 pieces.shadow=parts[index].shadow
 if(!side&&!w&&!take&&!spread&&!back){
  cloth.drawImage(parts[index].clothing,0,40,64,16,0,40,64,16)
 }else{
  for(const s of [-1,1]){
   const stride=w?s*step:0
   const foot=side?s*(2+spread)+(stride?stride*reach:0):s*(5+spread+(take?1:0))
   const floor=side?(stride===1?0:s<0||stride===-1?-2:0):stride*(back?-1:1)>0?-3:0
   const knee=side?foot+(take?bend*3:stride>0?2:0):foot+(take?s*bend:0)
   const ky=floor-9-(take?1:0)
   limb(side?s*2:s*3,-17+sink,knee,ky,s<0&&side?'ouvvvuo':'ovxwwvo')
   limb(knee,ky,foot,floor-4,side&&s<0?'ouvvuo':'ovwwvo')
   if(!index&&s<0&&!back)stamp('clothing',knee-1,ky-2,['uvv','vwu','uuv'])
   stamp('clothing',foot-2,floor-6,['ottto','ovwvo'])
   stamp('clothing',foot-3,floor-4,side?['.ottyo','.oyyyzyo','.otyttyro','.rrrrrrr']:back?['.ottto','oyttyto','ortttro','.rrrrr']:['.oytyo','oyzytyo','ortttro','.rrrrr'])
  }
 }
 stamp('body',lean-3,top-4,['.dsssd','dsmmmsd','dsmmlsd','dssmmsd','.dsssd','..dsd'])
 const handSide=back?1:-1
 let grip
 function arm(s,near){
  const main=side?near:s===handSide
  let x=side?lean-1:s*(index===2?8:7),y=top+4
  let X=side?lean+1+(near?-1:1)*(step*reach):s*(index===2?9:8)
  let Y=top+(index===1?14:12)-(w&&!side&&step===s?3:0)
  if(!near&&side)X=lean+5+step*reach
  if(take){X=side?lean+(near?8:5):s*5;Y=stage===2?-3:-11}
  if(bow){X=side?lean+7:s*(stage===3?4:2);Y=top+12}
  if(hit){X=side?lean+5:s*10;Y=top+9}
  if((attack||cast)&&main){
   const swing=side?[[0,-6],[10,-2],[12,7],[9,12]]:
     [[handSide*11,-3],[handSide*13,3],[back?9:1,back?-7:16],[-handSide*10,8]]
   const [dx,dy]=cast?[side?12:handSide*4,back?-1:8]:swing[phase]
   X=lean+dx;Y=top+dy
  }
  if(wave&&main){X=(side?7:s*11)+(stage?2:-1);Y=top-5+stage}
  if(main)grip=[X,Y]
  const elbowX=Math.round((X+x)/2)+(side?-2:s)
  const elbowY=Math.round((Y+y)/2)+(Y<=y?3:1)
  const sleeve=near?'obccbao':'oabbao'
  limb(x,y,elbowX,elbowY,sleeve)
  limb(elbowX,elbowY,X,Y,near?'obcbao':'oabbao')
  stamp('clothing',X-2,Y-1,['oaaao','obcbo'])
  stamp(near?'accessories':'body',X-2,Y,['.dssd','.dmls','.dmms','..ds'])
 }
 if(side)arm(-1,false)
 if(side||back){
  const cut=side?sideCoat:rearCoat
  cut.forEach((row,j)=>stamp('clothing',(side?-5:-7)+Math.round(lean*(16-j)/16),top+j,[row]))
  if(index===1)stamp('clothing',side?-5:-7,top+16,side?['obcccbbcbbo','oabcbcbcbao','oaaaabaaaao']:['obccbcbbcbcbbo','oabbbbcbcbbbao','oaaaabaaabaaao'])
 }else{
  for(let j=0;j<17;j++){
   const width=j<11?12:18
   cloth.drawImage(parts[index].clothing,32-width/2,23+j,width,1,32-width/2,23+j+sink,width,1)
  }
 }
 if(!side)arm(-1,true)
 arm(1,true)
 const hx=lean+(side?bend:0),hy=-46+sink+tilt
 if(side){
  stamp('face',hx-4,hy+4,['.dssssssd','smmmmmmls','smmllllms','smlmllmls','dsmmlmmks','dsmmlmmkms','.smmlllls','..smmmrrs','...dsmmsd','....dssd'])
  stamp('hair',hx-6,hy,profile[index])
  stamp('face',hx-2,hy+8,['dsm','dml','ds'])
  if(f===1)stamp('hair',hx-2,hy+3,['jjhh','hhkh','.khk'])
  else stamp('hair',hx-4,hy+3,['jhh','hhh'])
  if(hit||bend===2)stamp('face',hx+2,hy+8,['mm','kk'])
 }else if(back){
  stamp('hair',hx-6,hy,backHair[index])
  stamp('face',hx-4,hy+10,['dssssssd','.dssssd'])
 }else{
  for(const key of ['face','hair'])pieces[key].getContext('2d').drawImage(parts[index][key],hx,sink+tilt)
  if(hit||bend===2)stamp('face',hx-3,hy+8,['mmllmm','kkllkk'])
  if(bend===2)stamp('hair',hx-5,hy+5,['khhhkhhhkk','kkhkhkhhkk','.kkk.kkk'])
 }
 if(armed&&!take&&!bow&&!wave&&!cast){
  const [x,y]=grip
  const vectors=side?[[-13,-15],[11,-16],[15,3],[12,13]]:
   [[handSide*4,-18],[handSide*16,-8],[back?-2:6,back?-15:17],[-handSide*16,5]]
  const [dx,dy]=attack?vectors[phase]:side?[16,9]:[handSide*10,13]
  const norm=Math.hypot(dx,dy)
  for(let j=-3;j<=Math.round(norm);j++){
   const width=j===2?3:j>norm-2?0:1
   for(let v=-width;v<=width;v++){
    const X=x+Math.round((dx*j-dy*v)/norm),Y=y+Math.round((dy*j+dx*v)/norm)
    put('weapon',X,Y,j<2?'r':j===2?'y':v<0?'a':v>0?'r':'e')
   }
  }
 }
 const out=pixelCanvas(),g=out.getContext('2d')
 const order=['shadow','body','clothing','armor','face','hair','helmet','accessories']
 order.splice(back&&attack?1:order.length-1,0,'weapon')
 for(const key of order)g.drawImage(pieces[key],0,0)
 return out
}

 function player(x,y,k,f=0,walk=0,attack=false,armed=false,hat=0,phase=0,pose='',stage=0,index=selected,hit=0){
  const w=walk?Math.sign(walk)*(Math.abs(walk)>=2?2:1):0
  const args=[index,f,w,attack,armed,attack?phase:0,pose,stage,hit]
  const key=args.join('/')
  if(!cells.has(key))cells.set(key,makeCell(...args))
  c.imageSmoothingEnabled=false
  c.drawImage(cells.get(key),Math.round(x)-anchor[0],Math.round(y)-anchor[1])
 }
 return {begin,menu,keyboard,player,restore(i){selected=i},get selected(){return selected}}
})()
