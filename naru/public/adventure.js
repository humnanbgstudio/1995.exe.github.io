const jobs=['떠돌이','철위','비연','화령','약선'],dyes=[0,4,3,1,2]
const beasts=['산토끼','불여우','그늘박쥐','들쥐','월식왕','들개','멧돼지']
const materials=['토끼털','여우실','밤날개','낡은 가죽','월식핵']
const skills=['전직 필요','방패울림','섬광찌르기','불꽃나비','봄비 치유']
function menu(title,lines,opts){
 held='';nextTile=null;dialog={title,lines,opts}
}
function groupMenu(){
 const i=me.invite
 if(i)return menu('일행 초대',[i.name+'님의 파티에 합류할까요?','같은 지역 · 처치 지점 5칸 안에서 경험치 분배'],
 [['수락',()=>send('accept',{id:i.from})],['거절',()=>send('decline')]])
 const opts=[]
 if(!me.leader||me.id===me.leader&&s.party.length<4)opts.push(['별명으로 초대',()=>write('invite')])
 if(me.leader)opts.push(['파티 탈퇴  Shift+G',()=>send('leave')])
 opts.push(['닫기',()=>{}])
 menu('일행  '+(s.party.length||1)+' / 4',[
 ...s.party.map((p,i)=>(i?'　':'★')+p.name+' · '+jobs[p.job]+' · '+p.lv+'성 · '+zones[p.z]),
 '같은 지역에서 사냥감과 5칸 이내면 경험치 분배','재료와 전리품은 각자 받아요.'],opts)
}
function adventureKey(k,shift){
 if(k==='KeyG'){
 if(shift&&me.leader)send('leave')
 else groupMenu()
 }
 if(k==='KeyT')menu('나루 길잡이',me.z?['주막 앞으로 돌아갈까요?']:['목적지를 선택하세요. T를 다시 누르면 귀환해요.'],
 me.z?[['주막 귀환',()=>send('travel',{i:0})]]:['1성　달빛들판 · 산토끼와 들쥐','3성　달그늘 숲 · 불여우와 박쥐','5성　월식굴 · 동쪽 끝 월식왕'].map((t,j)=>[(me.lv<1+j*2?'[잠김] ':'')+t,()=>send('travel',{i:j+1})]))
 if(k==='KeyJ')menu('사문 선택',['3성부터 마을에서 자유롭게 바꿀 수 있어요.','[3] 비기 · 마력 6 · 재사용 3초'],
 ['철위　주위 2칸 전체 공격 · 방어 +2','비연　4칸 내 한 대상에 큰 피해','화령　5칸 내 세 대상에 불꽃','약선　5칸 내 자신과 일행 체력 +28'].map((t,j)=>[t,()=>send('job',{i:j+1})]))
 if(k==='KeyC')menu('마을 공방',['재료는 사냥하면 가방에 바로 들어와요.',materials.slice(0,3).map((t,i)=>t+' '+me.bag[i]).join('   '),'낡은 가죽 '+me.bag[3]+'   월식핵 '+me.bag[4],'조끼는 방어 +2, 매듭과 옥은 검·술 +3, +5'],
 ['토끼털 조끼　털 2 · 낡은 가죽 1','여우 매듭　여우실 2 · 밤날개 1','월영옥　밤날개 2 · 월식핵 1'].map((t,j)=>[(me.gear&(1<<j)?'착용 ':'')+t,()=>send('craft',{i:j})]))
 if(k==='Digit3')send('skill')
}
function guide(p){
 const target=s.mobs.find(m=>Math.abs(m.x-p.x)+Math.abs(m.y-p.y)<=1)
 const ready=Math.max(0,Math.ceil(3-(s.now-p.skill)))
 const next=p.lv<3?'3성에 전직 · 숲 개방':!p.job?'마을에서 J 전직':p.lv<5?'5성에 월식굴 개방':p.z===3?'월식왕  (024,008)':'T 길잡이 · 월식굴'
 const list=[p.invite?'★ G 초대 확인':target?beasts[target.k]+'  '+target.hp+' / '+target.maxhp:'T 이동   G 파티',
 p.job?'3 '+skills[p.job]+(ready?'  '+ready+'초':'  준비'):'J 직업   C 제작',next,
 p.quest?'자동 줍기 · I 가방':'달조각 '+Math.min(3,p.shard)+'/3 · '+(p.shard>=3?'연화 F':'쉼표 줍기')]
 list.forEach((t,i)=>txt(450,316+i*16,t,i===3||!i&&p.invite?'#872b28':D))
}
function roster(){
 if(me.invite){
 bevel(8,7,228,22,'#62352d',G,D)
 txt(15,23,me.invite.name+'님의 초대 · G 확인',P)
 button(18,22,228,22,groupMenu)
 }
 s.party.forEach((p,i)=>{
 const y=7+i*19
 box(6,y,136,18,'#241819da')
 box(8,y+15,132,2,'#4c3832');box(8,y+15,Math.floor(132*p.hp/(55+p.lv*5)),2,'#76d590')
 txt(10,y+12,(i?'·':'★')+p.name,i?P:G)
 txt(103,y+12,p.z===me.z?String(p.hp):'타지','#99efdb')
 })
}

function newLands(grove,terrain){
 maps[2]=maps[1]
 maps[1]=layer(W,H,()=>{
  c.drawImage(maps[2],0,0)
  box(0,0,W,H,'#c9ff7638')
  for(const [i,j] of grove){
   const [x,y]=pos({x:i,y:j})
   for(let n=0;n<10;n++)disk(x+rand(22)-11,y-rand(9),5,4,pick(['#467936','#77a632','#a4c54b']))
   blossom(x,y-10)
  }
  for(let j=0;j<64;j++){
   let x=rand(W),y=90+rand(400)
   for(let k=0;k<5;k++){
    x+=rand(14)-6;y+=rand(7)-3
    box(x,y,1,4,'#51812c');box(x-1,y-1,3,2,k%2?'#ffb7b1':'#fffedc');dot(x,y,'#eab753')
   }
  }
  landmarks(terrain)
 })
 maps[3]=layer(W,H,()=>{
  box(0,0,W,H,'#171529')
  for(let j=0;j<35;j++)for(let i=-1;i<36;i++){
   let x=i*24+(j%2)*12,y=j*15
   bevel(x,y,24,15,pick(['#393447','#403b51','#424056','#36364a']),'#504962','#252037')
   speck(x,y,23,14,42,['#b7adc21f','#1b132841'])
   if(!rand(6))line(x+2,y,x+7,y+5,'#28263b')
  }
  for(let j=0;j<6;j++)for(let x=-12;x<W;x+=32){
   bevel(x+j%2*16,j*14,32,14,'#27243c','#51476a','#110f1d')
  }
  for(let x=22;x<W;x+=88){
   for(let y=0;y<93;y+=14)bevel(x,y,24,14,'#352e47','#66587b','#151023')
   bevel(x-5,85,34,10,'#443959','#797093',D)
   lamp(x+12,53)
  }
  for(const [i,j] of grove){
   const [x,y]=pos({x:i,y:j})
   shade(x,y,18,6)
   for(let n=-1;n<=1;n++){
    let h=35-12*Math.abs(n)
    for(let r=0;r<h;r++){
     const u=x+n*(8+r*.18),w=Math.min(5,h-r)
     box(u-w,y-r,2*w,1,'#4e498c');box(u-w,y-r,w,1,'#7eabf0')
     dot(u-w,y-r,'#c1f8ff')
    }
   }
  }
  for(let i=0;i<110;i++){
   let a=i*Math.PI/55
   box(686+Math.cos(a)*64,238+Math.sin(a)*43,3,2,'#ae7bb6')
  }
  bevel(4,117,51,18,'#35243b',G,D);txt(29,130,'◀ 주막',P,12,true)
 })
}
function aura(p,x,y){
 const t=(s.now-p.skill)/.65
 if(t<0||t>1)return
 const col=['',G,'#dba0ff','#ff794d','#81ffb3'][p.job]
 for(let i=0;i<22;i++){
 const a=i*.286+t*4,r=12+35*t
 const u=x+r*Math.cos(a),v=y-10+r*.6*Math.sin(a)-t*22
 box(u-2,v,5,1,col);box(u,v-2,1,5,P)
 }
}
