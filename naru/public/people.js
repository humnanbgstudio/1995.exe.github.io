function blade(x,y,dx,dy){
 let a=dy===0?0:1,b=dy===0?1:0
 for(let j=-3;j<21;j++){
 let u=x+j*dx,v=y+j*dy
 for(let i=-2;i<=1;i++)dot(u+i*a,v+i*b,j===20||i===-2||i===1?D:j<2?'#aa6226':i===0?'#dde6cc':'#708090')
 }
 box(x-a*4+dx*2,y-b*4+dy*2,2+a*7,2+b*7,D)
 box(x-a*3+dx*2,y-b*3+dy*2,1+a*6,1+b*6,G)
 dot(x+21*dx,y+21*dy,P)
}
// Offline design sheets load the actor renderer without the login menu.
function localPlayer(...args){
 if(typeof villager==='undefined')return actor(...args)
 return villager.player(...args)
}
// Town figures. Rows are one pixel high, measured down from the crown.
// Each costume has two fabric ramps, with common straw, leather and skin.
const townspeople=(()=>{
 const common={k:'201b20',h:'383137',j:'55494a',o:'34262a',d:'663e31',s:'a6684b',m:'d69e74',l:'edc59c',r:'4c3023',t:'7e4d32',y:'ae7c4a',z:'d9b47e',e:'e3d5b0'}
 const dyes=[
  '523037 8c4140 b3584c d48169 303338 49545a 66767a 909790',
  '233834 3a5a4c 607d65 8fa281 46372f 77604c 9f8869 c7b89b',
  '3b3332 665349 967962 b99974 232731 414450 646875 979895',
  '433535 745446 996d50 c4986b 303836 586260 7c8580 a3a99b',
  '37263c 60425c 885974 af8090 433b3b 766858 a49a80 cbbf9e',
  '202535 37465c 506881 778b9a 302b2c 5a4d46 877467 b29e83'
 ]
 const cache=[]
 function make(i){
  const colors={...common}
  dyes[i].split(' ').forEach((v,j)=>colors['abcfUVWX'[j]]=v)
  const out=document.createElement('canvas')
  out.width=out.height=64
  const g=out.getContext('2d')
  function paint(x,y,rows){
   rows.split('/').forEach((row,j)=>{
    for(let u=0;u<row.length;u++){
     const key=row[u]
     if(key==='.')continue
     if(!colors[key])throw Error(key)
     g.fillStyle='#'+colors[key];g.fillRect(x+32+u,y+9+j,1,1)
    }
   })
  }
  function centre(y,rows){
   rows.split('/').forEach((row,j)=>paint(-Math.floor(row.length/2),y+j,row))
  }
  centre(43,'rrrrrrrrrrrrrrrr/rrrrrrrrrrrrrrrrrrrrr/rrrrrrrrrrrrrrrrrrr/rrrrrrrrrrrrrr')
  centre(28,'oVWWVVUUVWWWVo/oVXWWVUUVWXXWVo/oVWWVVUUVWWWVo/oVWVVUUUVVWVVo/oVWWVU.UVWVVVo/oVWWVU.UVWWVVo/oVWWVU.UVWWVVo/oVWVVU.UVVWVVo/oVWWU...UVVVo/oVVVU...UVVVo/otttro...orttto/oVWVo...oVWVo/orVVo...oVVro/oytyo...oytyo/oyzytro...oyzytro/otttro.....ortttro/orrrro.....orrrro')
  if(i===0||i===4){
   for(let j=0;j<18;j++){
    const w=6+Math.floor(j/5)
    paint(-w,25+j,'U'+'W'.repeat(w-4)+'XWWV'+'W'.repeat(w-3)+'VVU')
   }
   centre(41,'UVWWVWXWVWWVVWVVVU/UVVVVVVVUVVVVVVVUU/UUUUUUUUUUUUUUUUUU')
  }
  centre(11,'dsssd/dsmmsd/dsmmsd/ssmmsd/dsssd')
  centre(14,'oabc....bcao/obcfce..efbcbo/obcfcceccecccbao/obcccbececcbcbbbo/obccbcbeecbcbbcaao/obcbabcbecbbbaobbao/obbaobcbebbcbaoabbo/ocbaobbebbcbbaoabco/obbaobebbbbbbaobbao/ocbaobbbbbbaaaobcao/oeeaoaaaaaaaaoaeeo/oaaoorttytttrooaao/dmmdorttrrrtrodsmd/dmlsobbcctbcbaosmsd/dssdobbcbtbbbaodssd/obcbbbrbbbbbo/oabbaaraabaao')
  centre(4,'dsssssssd/smmmmmmms/smmllllms/smlllllms/dsmkmlmmkmsd/dsmkmmmskmsd/smmlmsmms/smmrrmms/dsmmsd/dssd')
  centre(1,'kkkkkk/kkhhhhhhkk/khhjjhhhhhhk/khjhhkkhkhhk/khhkk..kkhhk/khk......khk/kk........kk/k..........k')
  if(i===0){
   // Innkeeper, low knot, short jacket and a dark serving tray.
   paint(4,8,'kkk/khhk/khhk/kkk')
   centre(2,'khhhkkhhhk/khjhkhhjhhk/khhkk..kkhhk')
   paint(-4,24,'UXXXXWWU/UXXWXWWU/UXXWXWWU/UXXWXWWU/UWXWXWWU/UWWWWVVU/UUUUUUUU')
   paint(-10,19,'...rrr/...zez/...yzy/..ryyyr/.oeeeeeo/.rXWXWUr/rrrrrrrrrrrr/rtyyyyyyytr/.rrrrrrrrr/.dmmmsd')
  }else if(i===1){
   // Herbalist with a cloth cap, white beard and a bundle of leaves.
   centre(0,'aaaaa/abcccbba/abbbbbbba/abbbbbbbbaa/aaaaaaaaaaaa')
   centre(10,'WsmrrmsW/WXWWWXW/VXXeXV/VWXWV/VWWV/VWV/UV')
   paint(5,16,'..a..a.a/.acaacac/.abcccb/.abccb/..abb/...a/..tyt/..rrr/.rzytr/.ryytr/.ryytr/.rtttr/..rrr')
   centre(28,'obccbbtrbcbao/obccbbbtrbcbao/obccbbbrbbbbao/obccbbbrbbbbao/obcbbbbtbbbbao/obcbbbbtbbbbao/oaaaaaaraaaaao')
  }else if(i===2){
   // Smith, leather bib and iron hammer.
   centre(0,'kkk/khhhk/khjjhk/kkkkkk')
   centre(10,'khhrrhhk/khhkkhhk/khhhhk/kkkk')
   paint(-5,16,'r........r/tr......rt/rtyttttttr/rtyyyyyytr/rtyyyyyytr/rtyyyyyytr/rtyyyytttr/rtyytttttr/rttttttttr/rrrrrrrrrr/rtyyyyyytr/rtyyyyyytr/rtytytyttr/rttttttttr/rttttttttr/rrrrrrrrrr')
   paint(-11,18,'oUUUUUUo/oXXXWWWU/oWWWWWVU/oVVVVVVU/oUUUUUUo/..rt/..rt/..rt/..rt/.dmm/.dms/..rt/..rt/..rr')
  }else if(i===3){
   // Road traveller, broad straw hat, travelling stick and shoulder strap.
   centre(0,'rrrr/ryyzyyr/ryzyyyyytr/ryzyyyyyyttr/rzyyyzyyyytttr/ryyzyyyyyzyyyytttr/ryyytytytytytytyytttr/rrrttttttttttttttrrr/rrrrrrrrrrrrrrrr')
   for(let j=0;j<11;j++)paint(5-j,16+j,'rtr')
   paint(-8,25,'rrrrrr/rzyytr/ryyytr/rttttr/rrrrrr')
   paint(9,12,'rr/ryr/rt/rt/rt/rt/rt/rt/rt/rt/rt/rt/rt/dm/ms/ds/rt/rt/rt/rt/rt/rt/rt/rt/rt/rt/rt/rt/rt/rt/rt/rr')
  }else if(i===4){
   paint(-6,6,'kh/kk/kh/kh/kh/kk/kh/kh/kk/kk')
   paint(4,6,'kk/kh/kk/kh/kh/kk/kh/kk/kh/kk')
   for(let j=0;j<15;j++)paint(7-j,14+j,'rzyr')
   paint(6,13,'rtrr/ryyr/rtrr')
   paint(-9,24,'...rrr/..ryzyr/.ryzzyyr/ryzzzzyyr/ryzzrzyyr/ryzzzzyyr/rytttttyr/.ryyyytr/..rtttr/...rrr')
   paint(1,19,'dmmmd/dsmmd/.dsd')
   paint(-8,26,'dmmmd/dsssd')
  }else{
   // Gate watch, iron cap, padded vest and a short spear.
   centre(0,'ooo/ojjho/ojjjhhho/ojjhhhhho/ohhhhhhhho/ohhhhhhhhho/okkkkkkkkkko/oooooooohhhho')
   for(let j=0;j<4;j++)paint(-5,18+j*2,'aVWWVaVWWVa/VVVVVUVVVVV')
   paint(-10,1,'..U/.UXU/.UXU/UXWWU/UXWWU/.UVU/.UUU/.rtr/.rtr')
   for(let j=10;j<46;j++)paint(-9,j,'rt')
   paint(-10,23,'dsmmd/dmlmd/dsssd')
   paint(5,26,'orrro/ottyo/ottyo/orrro')
  }
  return out
 }
 return (x,y,i)=>{
  c.imageSmoothingEnabled=false
  c.drawImage(cache[i]??=make(i),Math.round(x)-32,Math.round(y)-55)
 }
})()
// Entry point used by the standalone art board.
function actor(...args){return villager.player(...args)}
