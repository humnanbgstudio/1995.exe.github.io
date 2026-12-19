const itemNames=['기본','나뭇가지','철검','수련복','가죽갑옷','철갑옷','두건','철투구','가죽장갑']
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
 const cache=new Map()
 function gear(p){
  const [w,body,hat]=p.slots
  return [body?body-2:p.gear&1?2:0,p.armed?(w===1?1:w===2||p.blade?3:2):0,p.design?.hair??p.look,p.design||{},hat,p.job]
 }
 let mood='',until=0
 function key(k){
  if(dirs.includes(k)||['KeyH','KeyV','Comma','KeyA','Space'].includes(k))until=0
  const slot=['KeyX','KeyZ','KeyR'].indexOf(k)
  if(slot>=0){send('equip',{slot});return true}
  if(!/^Digit[4-8]$/.test(k))return false
  mood=k.slice(-1);until=performance.now()+(mood==='8'?2600:1550)
  send('turn',{dir:0});return true
 }
 function fabric(key,idx,a,f,x,y,d){
  const im=images[key]
  if(!im.naturalWidth)return
  const id=[key,idx,a,f,d.skin,d.ink,d.cloth].join('/')
  if(!cache.has(id)){
   if(cache.size>=600)cache.clear()
   const remap=new Map()
   function palette(src,target){
    if(target)src.split(' ').forEach((v,i)=>remap.set(parseInt(v,16),parseInt(target.split(' ')[i],16)))
   }
   palette('ffd399 eba774 c47c54',[null,'f6c186 da915b ad653e','e4ac78 c28255 955234','bb845f 9b6045 723e31'][d.skin])
   palette('17141d 292430 403748 594b5c',[null,'261922 49302c 744734 9a6945','171627 262e49 485075 697394','371620 592632 873d40 a95643','393440 736b76 aaa2a0 d8cebd'][d.ink])
   if(key==='coat'&&!idx)palette('fff3d8 d6cbb3 a58b71',[null,'afc9cf 648196 394763','c5c997 7d976c 445942','e7a789 b56350 793941','cdb2c3 906184 533c5a','ecd19a bc955f 795132'][d.cloth])
   const tile=layer(64,64,()=>{
    stamp(key,a,idx*4+f,32,55)
    const pic=c.getImageData(0,0,64,64),v=pic.data
    for(let j=0;j<v.length;j+=4){
     if(!v[j+3])continue
     const n=remap.get((v[j]<<16)|(v[j+1]<<8)|v[j+2])
     if(n!=null){v[j]=n>>16;v[j+1]=(n>>8)&255;v[j+2]=n&255}
    }
    c.putImageData(pic,0,0)
   })
   cache.set(id,tile)
  }
  c.drawImage(cache.get(id),x-32,y-55)
 }
 function actor(x,y,f,a,[dress,w,h,d={},hat=0,job=0],emotion,ready=false){
  x=Math.round(x);y=Math.round(y)
  const blit=(k,i)=>fabric(k,i,a,f,x,y,d)
  const lower=!ready&&a<7&&w
  const bob=a===2||a===5?-1:0,dy=[2,3,5,9,4,11,5][a-12]??(a===21?11:bob)
  const ink=['#292430','#49302c','#262e49','#592632','#736b76'][d.ink||0]
  function sword(){
   if(w&&job){
    const sign=f===1?-1:1,u=x+sign*9,v=y-17+bob
    if(job===1&&f!==3){
     disk(u,v,6,8,D);disk(u,v,5,7,'#664032')
     for(let i=-2;i<=2;i+=2)box(u+i,v-5,1,10,'#995838')
     box(u-4,v-1,9,2,'#c59a64');box(u-1,v-2,3,4,'#e9bf79')
    }
    if(job===2){
     const dir=a>=7&&a<=11?-1:1
     line(u,v,u+sign*10,v+dir*11,D);line(u+1,v,u+sign*10+1,v+dir*11,'#bbd2d8')
     box(u-2,v-1,5,2,'#965338')
    }
    if(job===3){
     box(u-1,v-18,3,31,D);box(u,v-18,1,30,'#b3744d')
     disk(u,v-19,3,4,D);disk(u,v-19,2,3,'#94b3bd');dot(u,v-20,P)
     return
    }
    if(job===4){
     for(let j=-7;j<=7;j++)line(u,v,u+j,v-10+Math.floor(j*j/13),j%3?'#e6d8ab':'#936443')
     box(u-1,v-1,3,4,D);return
    }
   }
   if(!lower)return blit('blade',w)
   const side=f===1||f===2,dir=f===1||f===0?-1:1
   const u=x+dir*(side?7:10),v=y-19+bob
   const end=u+(side&&a?-dir*20:dir*13),tip=v+(side&&a?10:15)
   const edge=w===3?'#282635':'#472921'
   for(let i=-1;i<2;i++)line(u+i,v,end+i,tip,edge)
   line(u,v,end,tip,w===3?'#e0ecdf':'#d49750')
   if(w>1)box(u-3,v+1,7,2,'#65402c')
   box(u-1,v-1,3,3,'#e0a06d')
  }
  blit('legs',0)
  if(f===3)sword()
  if(d.body&&a!==16&&a!==21){
   for(let i=0;i<9;i++){
    let r=6+(i>>1)
    box(x-r,y-15+i,2*r,1,'#33283b')
    box(x-r+1,y-15+i,2*r-2,1,i===7?'#bc8a60':'#754653')
    for(let j=-4;j<=4;j+=4)dot(x+j,y-15+i,'#a36163')
   }
  }
  if(dress===1)box(x-8,y-17+bob,16,7,'#415d78')
  blit('coat',dress)
  if(dress>=2)for(const z of [-1,1])bevel(x+z*8-3,y-26+bob,6,4,dress===2?'#82432e':'#67737f',dress===2?'#cc8951':'#bdcdc5',D)
  blit('head',h)
  const top=y-44+dy
  if(f===0&&d.face!=null&&d.face!==h){
   c.save();c.beginPath();c.rect(x-5,top+8,10,6);c.clip();blit('head',d.face);c.restore()
  }
  if(d.body){
   const dir=f===1?1:-1
   for(const side of (f===1||f===2?[dir]:[-1,1])){
    const u=x+side*6
    const len=[9,13,16,8,11,18][h]
    box(u-1,top+6,3,len,ink);box(u,top+7,1,len-2,'#ffffff24')
    box(u-1,top+len+2,3,2,'#ae4632')
    if(h===3||h===4)disk(u,top+4,3,3,ink)
   }
   if(f===3)box(x-5,top+7,10,11,ink)
   if(f===0)box(x-1,top+13,2,1,'#a14a3b')
  }
  if(hat){
   disk(x,top+3,8,4,D);disk(x,top+3,7,3,hat===7?'#566075':'#933c31')
   bevel(x-8,top+4,17,3,hat===7?'#8796a4':'#762b27',G,D)
   if(hat===7)box(x,top-1,1,7,'#eee0b8')
  }
  if(f!==3)sword()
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
  txt(535,216,'R '+itemNames[p.slots[2]],B,12,true);button(510,186,52,30,()=>key('KeyR'))
  actor(535,183,0,0,parts)
  txt(451,150,'Z 의상',B,12);txt(451,167,outfits[parts[0]],B,12)
  txt(581,150,'X 무기',B,12);txt(581,184,weaponTitle(p),B,12)
  button(450,137,55,43,()=>key('KeyZ'));button(574,138,49,52,()=>key('KeyX'))
 }
 function player(x,y,p,f,t,dt,active,pose,age,ms){
  const own=p.id===me.id,parts=gear(own?me:p)
  const em=own&&ms<until?mood:({웃음:'4',울음:'6',분노:'5',놀람:'7',앉기:'8',잠:'8'})[p.emote]
  const hurt=ms-(moving.get(p.id)?.hurt??-999)-160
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
  if(p.emote==='춤'||p.emote==='박수')a=18+Math.floor(ms/130)%2
  if(p.emote==='춤')y-=Math.round(Math.abs(Math.sin(ms/140))*4)
  if(own)for(let i=0;i<30;i++)dot(x+Math.cos(i*.21)*11,y+Math.sin(i*.21)*3,'#e2f49d')
  c.save()
  if(hurt>=0&&hurt<72){
   const [dx,dy]=[[0,1],[-1,0],[1,0],[0,-1]][f]
   x-=dx*2;y-=dy*2;c.filter='brightness(1.4)'
  }
  const elapsed=ms-(moving.get(p.id)?.at??-1000)
  const take=pose==='take'?Math.max(0,Math.min(1,age/.13,(.42-age)/.16)):pose==='bow'?.75:em==='8'?1:0
  traveler.draw(x,y,f,{
   ...traveler.walk(odd,t,elapsed),weapon:p.armed?(p.slots[0]===2?2:1):0,
   rank:p.blade,slot:p.slots[0],
   attack:active?dt:Infinity,take,wave:a===18?1:a===19?-1:0,
   hurt:Math.max(0,1-Math.abs(hurt-45)/80)*3
  },parts);c.restore()
  if(p.emote){
   const icon={웃음:'^^',울음:'ㅠㅠ',분노:'♨',놀람:'!',하트:'♥',인사:'꾸벅',춤:'♪',앉기:'…',잠:'Zz',박수:'짝!'}[p.emote]
   txt(x+19,y-40,icon,['하트','분노'].includes(p.emote)?'#ff7771':G,12,true,true)
  }
 }
 function npc(x,y,i,ms){
  const t=(ms+1331*i)%[3200,4100,2010,5360,1770,3800][i]
  shade(x,y,10,3);stamp('residents',t<155||t>580&&t<730?1:t<=580?2:0,i,x,y)
 }
 function animal(m,x,y,t,ms,death){
  const dt=death??(ms-(moving.get(m.id)?.hurt??-999)),hit=dt>=160&&dt<265
  const fallen=dt>=265&&death!=null
  const a=fallen?5:hit?4:t<1?1+Math.floor(t*3):((ms+m.id*911)%2100<310?1:0)
  const d=m.face===1?-1:1
  shade(x,y,8,2)
  c.save();const lunge=Math.max(0,1-(s.now-m.attack)/.25)
  const scale=m.k>=5?1:1.25
  const collapse=fallen?Math.min(3,1+Math.floor((dt-265)/66)):0
  c.translate(x+(hit?-4*d:0)+Math.round(d*lunge*4),y+(fallen?1:hit?-2:0));c.scale(d*scale,scale*(1-collapse*.23))
  if(hit&&dt<264)c.filter='brightness(1.55)'
  if(m.k>=5)predator(m.k===6,a,m,ms)
  else stamp('animals',collapse===3?5:fallen?4:a,m.k===3?1:0,0,0)
  c.restore()
  if(m.k>=5&&!death)txt(x,y-36,beasts[m.k],'#ffb6a1',12,true,true)
  if(!death&&dt>=160&&dt<1650){box(x-11,y-32,23,4,D);box(x-10,y-31,Math.ceil(21*m.hp/m.maxhp),2,G)}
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
 return {player,npc,animal,bubbles,key,panel,actor}
})()
