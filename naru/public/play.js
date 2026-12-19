// Shared atlas coordinates. Every layer has the same foot anchor.
const play=(()=>{
 const images={}
 for(const key of ['head','legs','coat','blade','residents','animals','old']){
  const img=images[key]=new Image()
  img.src=key+'.png'
 }
 function stamp(key,col,row,x,y){
  const im=images[key]
  if(im.naturalWidth)c.drawImage(im,col*64,row*64,64,64,Math.round(x)-32,Math.round(y)-55,64,64)
 }
 const outfits=['평민복','수련복','가죽갑옷','철갑옷'],weapons=['맨손','나뭇가지','목검','철검']
 const test=new Map()
 let suit,weapon,mood='',until=0
 function gear(p){
  return [suit??(p.gear&1?2:0),p.armed?(weapon??(p.blade?3:2)):0,p.look??villager.selected]
 }
 function key(k){
  if(k==='KeyW')weapon=undefined
  if(dirs.includes(k)||['KeyH','KeyV','Comma','KeyA','Space'].includes(k))until=0
  if(k==='KeyZ')suit=(gear(me)[0]+1)%4
  else if(k==='KeyX')weapon=(gear(me)[1]+1)%4
  else if(k==='KeyR')suit=weapon=undefined
  else if(['Digit4','Digit5','Digit6','Digit7','Digit8'].includes(k)){
   mood=k.slice(-1);until=performance.now()+(mood==='8'?2600:1550)
   send('turn',{dir:0});return true
  }else return false
  const [a,w]=gear(me)
  add('외형 시험 · '+outfits[a]+' / '+weapons[w]+'  (능력치 유지)','#673820')
  return true
 }
 function actor(x,y,f,a,[dress,w,h],emotion){
  const blit=(k,i)=>stamp(k,a,4*i+f,x,y)
  blit('legs',0)
  if(f===3)blit('blade',w)
  blit('coat',dress);blit('head',h)
  if(f!==3)blit('blade',w)
  if(emotion&&f===0&&!a){
   const ink={k:'#231524',l:'#ffd399',m:'#eba774',r:'#914134',t:'#69bfc9'}
   const rows={
   4:['lkklllllkkl','kllklllkllk','lllllllllll','llmlllllmll','lllrrrrrlll'],
   5:['kklllllllkk','llkklllkkll','lkklllllkkl','lllllllllll','lllrrrrrlll'],
   6:['llkklllkkll','lkklllllkkl','lltllllltll','lltllllltll','lltlrrrltll','..t.....t..'],
   7:['lkklllllkkl','lkklllllkkl','lllllllllll','llllrrrllll','llllrkrllll','....rrr....']
   }[emotion]
   rows?.forEach((row,j)=>[...row].forEach((v,i)=>{if(ink[v])dot(x-5+i,y-35+j,ink[v])}))
  }
 }
 function panel(p){
  const parts=gear(p)
  actor(535,183,0,0,parts)
  txt(451,150,'Z 의상',B,12);txt(451,167,outfits[parts[0]],B,12)
  txt(581,150,'X 무기',B,12);txt(581,184,weapons[parts[1]],B,12)
  button(450,137,55,43,()=>key('KeyZ'));button(574,138,49,52,()=>key('KeyX'))
 }
 function player(x,y,p,f,t,dt,active,pose,age,ms){
  const own=p.id===me.id,parts=own?gear(me):test.get(p.id)??[0,p.armed?2:0,p.look??2]
  const em=own&&ms<until?mood:''
  const hurt=ms-(moving.get(p.id)?.hurt??-999)-200
  const walking=t>=0&&t<1,odd=(p.x+p.y)&1
  shade(x,y,10,3)
  if(window.legacy&&own){
   stamp('old',active?(dt<94?5:dt<211?6:7):walking?1+2*odd+(t>=.46):0,f,x,y);return
  }
  let a=0
  if(active)a=dt<80?7:dt<140?8:dt<200?9:dt<250?10:11
  else if(hurt>=0&&hurt<125)a=20
  else if(pose==='take')a=age<.09?15:age<.26?16:17
  else if(pose==='bow')a=age<.14?12:age>.86?14:13
  else if(pose==='wave')a=18+Math.floor(age*7)%2
  else if(walking)a=1+odd*3+Math.floor(t*3)
  else if(em==='8')a=21
  c.save()
  if(hurt>=0&&hurt<95){
   const [dx,dy]=[[0,1],[-1,0],[1,0],[0,-1]][f]
   x-=dx*2;y-=dy*2;c.filter='brightness(1.4)'
  }
  actor(x,y,f,a,parts,em);c.restore()
 }
 function npc(x,y,i,ms){
  const t=(ms+1331*i)%[3200,4100,2010,5360,1770,3800][i]
  shade(x,y,10,3);stamp('residents',t<155||t>580&&t<730?1:t<=580?2:0,i,x,y)
 }
 function animal(m,x,y,t,ms,death){
  const dt=death??(ms-(moving.get(m.id)?.hurt??-999)),hit=dt>=200&&dt<305
  const fallen=dt>=305&&death!=null
  const a=fallen?5:hit?4:t<1?1+Math.floor(t*3):((ms+m.id*911)%2100<310?1:0)
  const d=m.face===1?-1:1
  shade(x,y,8,2)
  c.save();c.translate(x+(hit?-2*d:0),y);c.scale(d,1)
  if(hit&&dt<264)c.filter='brightness(1.55)'
  stamp('animals',a,m.k===3?1:0,0,0);c.restore()
  if(!death&&dt>200&&dt<1650){box(x-11,y-26,23,4,D);box(x-10,y-25,Math.ceil(21*m.hp/m.maxhp),2,G)}
 }
 function bubbles(messages,avoid){
  const placed=[]
  for(const [x,y,msg] of messages){
   let best,score=Infinity,w=Math.min(396,Math.ceil(c.measureText(msg).width)+14)
   for(const dy of [0,-26,-52,86,-78,112,138])for(const dx of [0,-45,45,-95,95]){
    let u=Math.round(Math.max(w/2+2,Math.min(418-w/2,x+dx))),v=Math.max(21,Math.min(350,y+dy))
    const rect=[u-w/2,v-19,u+w/2,v+6]
    const overlap=([l,t,r,b])=>rect[0]<r&&rect[2]>l&&rect[1]<b&&rect[3]>t
    const cost=Math.abs(x-u)+Math.abs(y-v)+avoid.filter(overlap).length*230+placed.filter(overlap).length*1500
    if(cost<score){score=cost;best=[u,v,rect]}
   }
   placed.push(best[2]);bubble(best[0],best[1],msg)
  }
 }
 return {player,npc,animal,bubbles,key,panel,actor,test}
})()
