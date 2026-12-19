const jobs=['떠돌이','철위','비연','화령','약선'],dyes=[0,4,3,1,2]
const beasts=['산토끼','불여우','그늘박쥐','들쥐','월식왕','들개','멧돼지','물뱀','수달','물귀신','숯도깨비','불씨귀','가마지기','바위사슴','잿빛늑대','광맥돌이','갱도박쥐','산채도적','산채궁수']
const materials=['토끼털','여우실','밤날개','낡은 가죽','월식핵','송곳니','질긴가죽','고기','단단가죽','철광석','석탄','물비늘','숯불','부활부적','갈대심','먹빛 숯','쥐꼬리','회색가죽','붉은송곳니','거대쥐가죽','흑요석','은광석','산채패','숯솔방울']
const skills=['전직 필요','방패울림','섬광찌르기','불꽃나비','봄비 치유']
function menu(title,lines,opts){
 held='';nextTile=null;dialog={title,lines,opts}
}
function groupMenu(){
 if(solo)return menu('함께 사냥하기',['혼자 하기에서는 다른 모험가와 만날 수 없어요.','중앙 서버 계정과 브라우저 저장은 별개입니다.'],[
 ['닫기',()=>{}],['게임 메인 메뉴',()=>location.assign(new URL('naru/public/',dosRoot))]])
 const i=me.invite
 if(i)return menu('일행 초대',[i.name+'님의 파티에 합류할까요?','같은 지역 · 처치 지점 10칸 안에서 경험치 분배'],
 [['수락',()=>send('accept',{id:i.from})],['거절',()=>send('decline')]])
 const opts=[]
 if(!me.leader||me.id===me.leader&&s.party.length<4)opts.push(['별명으로 초대',()=>write('invite')])
 if(me.leader)opts.push(['약초 건네기 · '+me.pot+'개',()=>menu('약초 한 개 전달',['두 칸 안의 일행을 선택하세요.'],
  [...s.party.filter(q=>q.id!==me.id).map(q=>[q.name+' · '+zones[q.z]+' · 체력 '+q.hp,()=>send('herb',{id:q.id})]),['취소',()=>{}]])])
 if(me.leader===me.id)opts.push(['파티장 위임',()=>menu('새 파티장',[],s.party.slice(1).map(v=>[v.name,()=>send('pass',{id:v.id})]))])
 if(me.leader)opts.push(['파티 탈퇴  Shift+G',()=>send('leave')])
 opts.push(['닫기',()=>{}])
 menu('일행  '+(s.party.length||1)+' / 4',[
 ...s.party.map((p,i)=>(i?'　':'★')+p.name+' · '+jobs[p.job]+' · '+p.lv+'성 · '+zones[p.z]+' '+p.x+','+p.y+' MP'+p.mp),
 '처치 지점 10칸 · 최근 20초 기여자 분배','기여 인원별 경험치 · 전리품 개별 지급'],opts)
}
function adventureKey(k,shift){
 if(k==='KeyG'||k==='KeyP'&&!shift){
 if(shift&&me.leader)send('leave')
 else groupMenu()
 }
 if(k==='KeyY')journey()
 if(k==='KeyK')school()
 if(k==='KeyL')bags()
 if(k==='KeyP'&&shift)menu('회복약',['공용 대기 3초'],medicine.map((n,i)=>[n+' × '+[me.pot,...me.med][i],()=>send('pot',{i})]))
 if(k==='KeyT')menu('나루 길잡이',me.z?['주막 앞으로 돌아갈까요?']:['목적지를 선택하세요. T를 다시 누르면 귀환해요.'],
 me.z?[['주막 귀환',()=>send('travel',{i:0})]]:['1성　달빛들판 · 산토끼와 들쥐','3성　달그늘 숲 · 불여우와 박쥐','5성　월식굴 · 동쪽 끝 월식왕','3성　갈대여울 · 물귀신','10성　빈 숯가마 · 불씨 셋 먼저'].map((t,j)=>[(me.lv<[1,3,5,3,10][j]?'[잠김] ':'')+t,()=>send('travel',{i:j+1})]))
 if(k==='KeyJ')menu('사문 선택',[me.job?(me.changes||me.lv>=10?'직업 확정 · '+jobs[me.job]:'9성까지 변경 한 번 · 단계 유지'):'5성부터 마을에서 가입 · 직업을 살펴보세요.'],
  sects.slice(1).map(([role,wear],i)=>[jobs[i+1]+'  '+role+'   '+wear,()=>previewSect(i+1)]))
 if(k==='KeyC')menu('마을 공방',['의뢰 완료 후 설정에서 자동 줍기 선택',materials.slice(0,3).map((t,i)=>t+' '+me.bag[i]).join('   '),'낡은 가죽 '+me.bag[3]+'   월식핵 '+me.bag[4],'조끼는 방어 +2, 매듭과 옥은 검·술 +3, +5'],
 ['토끼털 조끼　털 2 · 낡은 가죽 1','여우 매듭　여우실 2 · 밤날개 1','월영옥　밤날개 2 · 월식핵 1'].map((t,j)=>[(me.gear&(1<<j)?'착용 ':'')+t,()=>send('craft',{i:j})]))
 if(k==='Digit3')send('skill')
}
function guide(p){
 const target=s.mobs.find(m=>Math.abs(m.x-p.x)+Math.abs(m.y-p.y)<=1)
 const ready=Math.max(0,Math.ceil(3-(s.now-(p.legacy??0))))
 const next=p.lv<5?'5성 전직 · 갈대여울':!p.job?'마을에서 J 전직':!p.arts.length?'F 사부 · '+s.npcs[masters[p.job]][2]:p.z===5?'불씨 셋 먼저 · 동쪽':p.z===4?'물귀신  (024,008)':p.lv<10?'10성 빈 숯가마 개방':p.z===3?'월식왕  (024,008)':'T 길잡이 · 빈 숯가마'
 const list=[p.invite?'★ G 초대 확인':target?mobName(target)+'  '+target.hp+' / '+target.maxhp:'T 이동   G 파티',
 p.job?'3 '+skills[p.job]+(ready?'  '+ready+'초':'  준비'):'J 직업   C 제작',next,
 p.grave?'묘비 '+zones[p.grave[0]]+' '+p.grave[1]+','+p.grave[2]:p.quest?'K 기술 · L 재료 · Shift+P 약':'달조각 '+Math.min(3,p.shard)+'/3 · '+(p.shard>=3?'연화 F':'쉼표 줍기')]
 list.forEach((t,i)=>txt(450,316+i*16,t,i===3||!i&&p.invite?'#872b28':D))
}
function roster(offset=0){
 if(me.invite){
 bevel(8,7+offset,228,22,'#62352d',G,D)
 txt(15,23+offset,me.invite.name+'님의 초대 · G 확인',P)
 button(18,22+offset,228,22,groupMenu)
 }
 if(s.party.length){
  const y=offset+(me.invite?35:5)
  bevel(6,y,80,19,'#412625',G,B)
  txt(46,y+14,foldParty?'일행 펼치기':'일행 접기',P,12,true)
  button(16,y+15,80,19,()=>foldParty=!foldParty)
  if(foldParty)return
 }
 s.party.forEach((p,i)=>{
 const y=offset+(me.invite?62:27)+i*39
 const danger=p.hp*4<=p.maxHP,dist=Math.abs(p.x-me.x)+Math.abs(p.y-me.y)
 const casting=s.party.find(q=>q.casting?.[0]===p.id)
 const status=[p.death?'혼령':'',p.guard?'방어':'',p.protection?'보호 '+p.protection:'',p.poisoned?'중독':'',s.now-p.healed<1?'회복':''].filter(Boolean)
 const ch=casting||p.casting&&p
 if(ch)status.push('소생 '+Math.max(0,ch.casting[1]-s.now).toFixed(1)+'초')
 box(6,y,193,38,danger?'#701c1bea':'#211921dd')
 txt(10,y+11,(i?'·':'★')+p.name,i?P:G,11)
 txt(96,y+11,zones[p.z]+(p.z===me.z?' '+dist+'칸':''),P,10)
 box(9,y+14,Math.floor(88*p.hp/p.maxHP),11,'#904033')
 box(102,y+14,Math.floor(92*p.mp/p.maxMP),11,'#384e90')
 txt(53,y+23,'체 '+p.hp+'/'+p.maxHP,P,10,true,true)
 txt(146,y+23,'마 '+p.mp+'/'+p.maxMP,P,10,true,true)
 txt(10,y+35,status.join(' · ')||jobs[p.job],danger?G:'#9eeed3',10)
 })
}

function newLands(grove,terrain){
 maps[4]=marsh(false,grove);maps[5]=marsh(true,grove)
 maps[2]=maps[1]
 maps[1]=layer(W,H,()=>{
  c.drawImage(maps[2],0,0)
  box(0,0,W,H,'#c9ff760b')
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
 const t=(s.now-(p.legacy??0))/.65
 if(t<0||t>1)return
 const col=['',G,'#dba0ff','#ff794d','#81ffb3'][p.job]
 for(let i=0;i<22;i++){
 const a=i*.286+t*4,r=12+35*t
 const u=x+r*Math.cos(a),v=y-10+r*.6*Math.sin(a)-t*22
 box(u-2,v,5,1,col);box(u,v-2,1,5,P)
 }
}
