const masters=[0,2,5,4,1]
const medicine=['약초','말린 약초','회복탕','산삼탕','백년산삼','천년영약']
function market(){
 menu('약장수 · 약방',['소지금 '+me.coin+'냥  ·  구입 후 E 또는 P로 사용'],
 medicine.map((name,i)=>[name+'  '+[1,10,25,45,70,90][i]+'성  '+[5,20,80,250,800,3000][i]+'냥',()=>send('buy',{i})]))
}
function bags(sale=false,page=0){
 const price=[2,5,6,3,80,4,7,5,10,25,14,8,10,0,6,10]
 const opts=materials.slice(page*8,page*8+8).map((v,k)=>{
  const i=k+page*8
  return [v+' × '+me.bag[i]+(sale&&price[i]?'　한 개 판매 '+price[i]+'냥':''),()=>sale&&send('sell',{i})]
 })
 menu(sale?'약장수 · 매입':'재료와 전리품',['엽전 '+me.coin+'냥　·　'+(page+1)+' / 2'],[...opts,['다른 쪽 보기',()=>bags(sale,1-page)]])
}
function school(learn=false){
 if(!me.job)return add('3성부터 J로 전직하세요.')
 const teacher=s.npcs[masters[me.job]]
 const opts=me.school.map((r,n)=>{
  const i=n===5?10:n,has=me.arts.includes(i),wait=Math.ceil((me.cool[i]||0)-Date.now()/1000)
  return [(has?'◆ ':'◇ ')+r.lv+'성  '+r.name+'   '+(has?wait>0?wait+'초':'사용':r.active&&i!==10?'전수 조건':'계보'),()=>{
   if(has&&!learn)return send('skill',{i})
   menu(r.name,[r.effect,'마력 '+r.mpPct+'%　재사용 '+r.cooldownSec+'초',...r.check.map(([v,ok])=>(ok?'[완료] ':'[부족] ')+v)],[[has?'사용':learn?'배우기':'사부 위치 · '+teacher[2],()=>has?send('skill',{i}):learn?send('learn',{i}):add(teacher[2]+' ('+teacher[0]+', '+teacher[1]+')')],['목록',()=>school(learn)]])
  }]
 })
 if(me.lv>=12&&me.bosses.includes(12))opts.push(['징 울리기 · 중단',()=>send('skill',{i:16})])
 menu(jobs[me.job]+' · '+(learn?'사사':'기술'),[teacher[2]+' ('+teacher[0]+', '+teacher[1]+')  ·  F 사사　K 사용','◆ 배운 기술　◇ 미습득　3 기존 비기'],opts)
}
function marsh(kiln,grove){
 return layer(W,H,()=>{
  if(kiln){
   box(0,0,W,H,'#322229')
   for(let y=0;y<H;y+=13)for(let x=-(y%2)*12;x<W;x+=24){
    bevel(x,y,24,13,pick(['#514042','#493639','#604748']),'#72504a','#362629')
    speck(x,y,24,13,21,['#140e1f4a','#c0916344'])
   }
   for(let x=30;x<W;x+=98){
    disk(x,56,46,54,'#281b24')
    for(let i=0;i<15;i++){
     const a=i*.215
     bevel(x+Math.round(38*Math.cos(a))-6,56-Math.round(46*Math.sin(a)),13,16,'#764836','#ae6c4f',D)
    }
    for(let j=-25;j<=25;j++)box(x+j,80-rand(26),2,22,pick(['#bb492c','#ec832a','#d25322']))
    box(x-34,80,68,15,'#2c1c22')
    for(let j=0;j<35;j++)box(x-32+rand(63),78+rand(9),4,2,pick(['#ffbf46','#c05431','#602835']))
   }
  }else{
   box(0,0,W,H,'#54888a')
   for(let i=0;i<5100;i++)box(rand(W),rand(H),rand(14),1,pick(['#9bb1a4','#416976','#71a7a3']))
   for(let x=0;x<W;x++){
    const top=69+Math.round(7*Math.sin(x/36)),h=421-top+rand(17)
    box(x,top,1,h,'#b39d65');box(x,top+6,1,h-17,'#919153')
    for(let i=0;i<26;i++)box(x,top+rand(h),rand(5),1,pick(['#bbc16b','#657747','#a9a25c']))
   }
   for(let n=0;n<300;n++)reed(rand(W),n%2?72+rand(14):434+rand(20))
   // Shallow crossing under the boardwalk. The broken banks remain walkable.
   for(let x=0;x<W;x++){
    const bend=Math.round(19*Math.sin(x/61)+9*Math.sin(x/24))
    const y=152+bend+rand(4),end=266+bend+rand(6)
    box(x,y-6,1,end-y+12,'#b4aa73')
    box(x,y-2,1,end-y+4,'#c8bf80')
    box(x,y,1,end-y,'#8ca477')
    box(x,y+6,1,end-y-14,'#709888')
    box(x,y+13,1,end-y-30,'#578888')
    if(x%3===0){
     box(x,y+rand(5),4,1,'#ded695')
     box(x,end-rand(7),4,1,'#d2cb93')
    }
   }
   for(let i=0;i<590;i++){
    const x=rand(W),y=174+Math.round(19*Math.sin(x/61)+9*Math.sin(x/24))+rand(72)
    box(x,y,2+rand(10),1,pick(['#9bbcac','#416976','#71a7a3']))
   }
   for(let x=0;x<W;x+=8){
    wood(x,198,8,26)
    if(x%48===0)for(const y of [198,224]){
     box(x-3,y-5,7,11,'#492e23');box(x-2,y-4,3,9,'#875139')
     disk(x,y-5,4,2,'#512e23');disk(x,y-6,3,1,'#d5975c')
    }
   }
  }
  for(const [i,j] of grove){
   const [x,y]=pos({x:i,y:j})
   shade(x,y,17,5)
   if(kiln){
    for(let h=0;h<3;h++)for(let u=0;u<4-h;u++)bevel(x-16+u*8+h*4,y-6-h*6,9,7,'#362637','#6d5a60',D)
    lamp(x,y-29)
   }else for(let n=-10;n<=10;n+=3)reed(x+n,y+rand(6))
  }
  bevel(4,117,51,18,'#35243b',G,D);txt(29,130,'◀ 주막',P,12,true)
 })
}
function reed(x,y){
 const h=10+rand(17)
 line(x,y,x+2,y-h,'#544d31');box(x+1,y-h-4,3,6,'#e6c68a')
 line(x,y,x-4,y-10,'#647035');line(x+1,y,x+7,y-12,'#d3be6f')
}
function wild(m,x,y,t,ms){
 const boss=m.k===9||m.k===12,fire=m.k>=10
 const dark=fire?'#522632':'#234050',mid=fire?'#a6452d':'#38848c',light=fire?'#ffaf42':'#8ae1d8'
 const bob=Math.round(Math.sin(ms/160)*2)
 shade(x,y,boss?19:10,4)
 c.save();c.translate(x,y-bob);if(m.face===1)c.scale(-1,1)
 if(m.flash)c.filter='brightness(1.6)'
 if(m.k===7){
  for(let i=0;i<=21;i++){
   const u=Math.round(Math.sin(i/4+ms/320)*6)
   box(u-4,-i,8,2,dark);box(u-3,-i,5,1,i%4?mid:light)
   if(i===21){disk(u,-i,7,5,dark);box(u,-i-3,6,3,mid);dot(u+3,-i-2,G);box(u+6,-i,4,1,'#ec6150')}
  }
 }else if(m.k===8){
  line(-21,-6,-3,-10,D);line(-21,-7,-3,-11,'#724433')
  disk(-2,-10,14,8,'#513232');disk(0,-10,10,6,'#b67745')
  for(const i of [-7,6])box(i,-6,4,6,D)
  disk(9,-19,9,8,'#643921');disk(10,-17,7,5,'#e8c894');box(12,-23,2,3,D);box(15,-19,3,2,D)
 }else{
  if(boss)c.scale(1.5,1.5)
  for(let i=-10;i<=10;i++){
   const h=22-Math.abs(i)+((i*i+Math.floor(ms/150))%6)
   box(i,-h-5,1,h,dark);box(i,-h,1,h-4,mid);box(i,-h+5,1,8,light)
  }
  if(m.k!==11){
   for(const i of [-1,1]){
    line(i*6,-22,i*12,-32,G);box(i*6-2,-18,5,3,D)
    box(i*13-3,-13+bob,6,9,dark);box(i*13-2,-11+bob,4,3,light)
   }
   box(-4,-11,8,3,dark);box(-6,-7,12,3,G)
   if(boss){bevel(-12,-27,24,6,dark,G,D);gem(0,-26);box(17,-32,2,32,G);disk(18,-32,4,4,light)}
  }
 }
 c.restore()
 const v=y-(boss?60:37)
 txt(x,v,beasts[m.k]+(m.k===12&&s.mobs.some(q=>q.k===11)?' [결계]':''),boss?G:P,12,true,true)
 box(x-15,v+3,30,3,D);box(x-15,v+3,Math.ceil(m.hp/m.maxhp*30),2,light)
}

function journey(){
 const current=jobs[me.job],teacher=masters[me.job]
 const next=me.school.find((r,i)=>r.lv<=20&&!me.arts.includes(i))
 const lines=[
  me.lv+'성  '+current+'　'+(me.lv>=99?'수련 '+me.points+'점':'경험 '+me.xp+' / '+me.need),
  me.quest?'연화의 달조각 · 완료':'저문나루 주모에게 달조각 세 개',
  me.job?'사부 · '+s.npcs[teacher][2]+'　'+(me.changes||me.lv>=10?'확정':'변경 가능 1회'):'3성부터 J로 전직',
  next?'다음 기술 · '+next.lv+'성 '+next.name:'K 기술 전수 조건',
  '3성 갈대여울 · 10성 빈 숯가마',
  '물귀신 '+(me.bosses.includes(9)?'격파':'미완')+'　가마지기 '+(me.bosses.includes(12)?'격파':'미완'),
  '수련 무기 증표 '+me.seal+'단계 · 공격 +'+me.seal*2,
  '20성 철갑옷 · 대장장이와 대화',
  '99성 이후 수련 · 40 / 120 / 240 / 400점'
 ]
 menu('수련 일지',lines,[['기술 보기',()=>school()],['닫기',()=>{}]])
}
