const trade95=(()=>{
 const V=Voyage,{C,G,boats,crew,capacity,load,has,take,item,note,advance,routes}=V,A=PortArt
 const cv=$('#vga'),g=cv.getContext('2d'),key=namespace+'.sangdan.1.'
 const ink='#101c30',navy='#192f47',gold='#ffcb72',paper='#fff1c6',aqua='#80e0cf'
 let s,mode,screen,back,buttons=[],areas=[],cursor,hover,clock,t=0,active=false,keys={},path=[],door,room,prev,slot=0,cache={},err='',msg='',speed=1,beat=0,at=0
 const saved=(i=0)=>{try{return V.restore(JSON.parse(cache[i]||localStorage.getItem(key+i)||'null'))}catch{return null}}
 function save(i=0){
  if(s?.story)i+=s.story.jinok?8:4
  if(!s)return
  cache[i]=JSON.stringify(s)
  try{localStorage.setItem(key+i,cache[i]);err=''}catch{err='저장 실패 · 현재 실행 중에만 유지됩니다'}
 }
 function clear(){cache={};for(let i=0;i<=11;i++)localStorage.removeItem(key+i)}
 function launch(){
  hero=null;active=true;prev=[cv.onkeydown,cv.onkeyup,cv.onpointermove,cv.onclick,cv.onblur]
  cv.onkeydown=press;cv.onkeyup=e=>{if(mode==='town'&&moving())save();delete keys[({w:'arrowup',s:'arrowdown',a:'arrowleft',d:'arrowright'})[e.key.toLowerCase()]||e.key.toLowerCase()]}
  cv.onblur=()=>{keys={}}
  cv.onpointermove=e=>{const b=hit(e);hover=b?.i;cv.style.cursor=b?'pointer':'default'}
  cv.onclick=e=>{cv.focus();if(suppress){suppress=false;return}let b=hit(e);if(b)act(b.fn)}
  $('#dos').inert=true;cv.hidden=false;cv.focus();s=null;t=0;speed=1;title()
  clock=setInterval(tick,40);paint()
 }
 function exit(){
  save();resolution(1);drag=null;active=false;clearInterval(clock);cv.hidden=true
  ;[cv.onkeydown,cv.onkeyup,cv.onpointermove,cv.onclick,cv.onblur]=prev
  cv.style.cursor='';$('#dos').inert=false;DOS.focus()
 }
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function box(x,y,w,h,c=navy,b='#c19762'){
  rect(x,y,w,h,'#0e1224');rect(x+2,y+2,w-4,h-4,b);rect(x+4,y+4,w-8,h-8,c)
  rect(x+4,y+4,w-8,1,'#fff6bf38');rect(x+4,y+h-6,w-8,2,'#08051960')
  if(w>=145&&h>=34)for(const a of [x+3,x+w-5])for(const d of [y+3,y+h-5]){
   rect(a-1,d-1,4,4,'#633d2c');rect(a,d,2,2,'#ffe29a')
  }
 }
 function text(v,x,y,c=paper,size=16,align='left',w=620){
  g.textAlign=align;g.textBaseline='top';g.fillStyle=c;g.font=size+'px Dot,monospace';g.fillText(v,x,y,w)
 }
 function blit(){g.imageSmoothingEnabled=false;g.drawImage(A.c,0,0,640,480)}
 function hit(e){
  let r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*640/r.width,y=(e.clientY-r.top)*480/r.height
  at={x:x/2,y:y/2};return areas.slice().reverse().find(a=>x>=a.x&&x<a.x+a.w&&y>=a.y&&y<a.y+a.h)
 }
 function zone(x,y,w,h,fn,i){areas.push({x,y,w,h,fn,i})}
 function btn(label,fn,x,y,w,h=30,number=true){
  const i=buttons.length,on=(hover??cursor)===i
  buttons.push(fn);zone(x,y,w,h,fn,i)
  box(x,y,w,h,on?'#884432':'#203f53',on?gold:'#54768a')
  text((number&&i<9?(i+1)+'  ':'')+label,x+10,y+Math.floor((h-16)/2),on?'#fffbd4':paper,16,'left',w-20)
 }
 let arrivalAt=null
 function change(m){
  arrivalAt=null
  mode=m;cursor=0;hover=undefined;msg='';keys={};path=[];door=null;at=0
 }
 function act(fn){
  if(!fn)return
  const before=s?.day;msg='';const result=fn()
  if(typeof result==='string')msg=result
  if(active){
   if(room===2&&mode==='menu'&&s?.story?.node==='rice.roam'&&s.day>before&&RiceStory.news(s))chapter()
   save();paint()
  }
 }
 function title(){change('title');back=exit}
 function resume(v){hero=null;s=v;if(s.battle)return battle();if(s.story?.open)return chapter();if(s.trip)s.trip.event?encounter():sail();else town()}
 function town(){Lanes.spawn(s);hero=null;change('town');back=pause;room=-1}
 function panel(draw,returnTo=town){change('menu');screen=draw;back=returnTo}
 function menu(head,lines,list,ret=town,speaker){
  panel(()=>card(head(),lines(),list(),speaker),ret)
 }
 // Portrait variants indexed by the port IDs in ports.js.
 const resident=[
  0,4,7,5,6,4,2,7,4,7,6,3,2,1,5,4,
  8,9,9,9,8,8,9,8,9,8,9,6,9,
  11,10,11,10,11,10,11,
  5,2,6,3,5,4,2,7,6,7,4,11,11,10,10,11
 ]
 function card(head,lines,list,speaker){
  A.room(Math.max(room||0,0),s?.port||0,t);blit()
  const p=s?.port||0
  const id=speaker!=null?speaker:head.startsWith('진옥전')?1:head.startsWith('연화전')?0:
   !s||room<0?null:host(p)!==C[p].person?6:resident[p]??6
  if(id!=null)Folio.portrait(g,id,269,s?40:20,1.5)
  box(12,191,616,254)
  text(head,30,205,gold,22,'left',575)
  lines.slice(0,3).forEach((l,i)=>text(l,30,235+i*21,i===0?aqua:paper,16,'left',580))
  list.slice(0,8).forEach(([label,fn],i)=>btn(label,fn,26+i%2*296,302+Math.floor(i/2)*34,292,32))
  footer('Esc  돌아가기',back)
 }
 function footer(label,fn){
  rect(0,446,640,34,ink);text(err||msg||(mode==='inside'?'1 주인   2 왼쪽   3 오른쪽   4 출구   5 화물':mode==='town'?Lanes.phase(s)+' '+Lanes.weather(s.port,s.day,Lanes.phase(s))+'  R 대화  B 상단  I 투자  G 물길  T 객주':'방향키로 선택  /  Enter 결정'),13,455,err||msg?gold:aqua,16,'left',460)
  if(hero&&mode==='menu'&&fn===town){fn=()=>inside(room);label='Esc  실내로'}
  if(fn){text(label,622,455,paper,16,'right',146);zone(480,445,160,35,fn)}
 }
 function header(){
  const p=s.port
  box(0,0,640,38)
  text(s.story?.open&&s.trip?(s.story.node==='shoal'?'안흥량':C[s.trip.to].name+' 앞바다'):C[p].name+(V.fair(s)?' 장날':''),14,10,gold,18)
  text('봄여름가을겨울'.match(/봄|여름|가을|겨울/g)[V.season(s)]+' '+(s.day+1)+'일',135,11)
  text(s.money+'냥',277,11,gold)
  text('짐 '+load(s.hold)+'/'+capacity(s)+'   식량 '+s.food+'   선체 '+s.hull,625,11,aqua,16,'right',272)
 }
 function jinokTitle(){
  const v=saved(8),other=saved(4),begin=()=>resume(Jinok.start(other))
  menu(()=> '진옥전  /  뒤에 남은 배',()=>[
   '마산의 호송 선장 진옥. 한 척을 맡았는데 같은 깃발이 두 개다.',
   v?'기록  '+C[v.port].name+'  /  '+Jinok.goal(v)[2]:'제1장  둘로 갈린 깃발   /   제2장  빈 배의 추격',
   '새 항해에 반영할 연화전 기록  ·  '+Jinok.echo(other)+'   /   저장 칸 별도'
  ],()=>[...(v?[['진옥전 이어하기',()=>resume(v)]]:[]),
   ['제1장 시작',()=>v?menu(()=> '진옥전 새로 시작',()=>['진옥전 자동 기록만 교체합니다. 수동 장부는 유지합니다.'],()=>[['시작',begin],['취소',jinokTitle]],jinokTitle):begin()],
   ['진옥전 장부',()=>slots(false,8)],['처음으로',title]],title)
 }
 function storyTitle(){
  const v=saved(4)
  menu(()=> '연화전  /  돌아온 배의 이름',()=>[
   '마포에서 장부를 맡은 연화에게 사흘 전 가라앉은 배의 짐이 왔다.',
   v?'기록  '+C[v.port].name+'  '+(v.day+1)+'일   '+Waterbird.goal(v)[2]:'제1장  두 번 찍힌 도장    /    제2장  쌀값을 낮춘 도둑',
   '자유 장사와 별도로 기록합니다. 거리에서 Q를 누르면 수첩이 열립니다.'
  ],()=>[...(v?[['연화전 이어하기',()=>resume(v)]]:[]),
   ['제1장 시작',()=>v?menu(()=> '연화전 새로 시작',()=>['연화전 자동 기록을 교체합니다. 수동 장부는 유지합니다.'],()=>[['시작',()=>resume(Waterbird.start())],['취소',storyTitle]],storyTitle):resume(Waterbird.start())],
   ['연화전 장부',()=>slots(false,4)],['처음으로',title]],title)
 }
 function host(p){return s.story?.jinok&&p===13?'대리인 길남':s.story&&!s.story.jinok&&p===0?'대리인 수복':C[p].person}
 function isSite(i){
  if(!s.story||s.story.node==='done')return false
  if(RiceStory.active(s.story))return RiceStory.site(s,i)
  const [p,b]=Waterbird.goal(s)
  return s.port===p&&b===i
 }
 function sideSite(i){
  if(!s.story||s.story.returnTo||Waterbird.goal(s)[1]<0)return false
  const e=Waterbird.errand(s)
  return e&&e[0]===s.port&&e[1]===i
 }
 function book(page=0){
  const q=s.story,[p,b,task]=Waterbird.goal(s),entries=q.clues.slice().reverse()
  const here=p===s.port
  const next=here?null:V.itinerary(s,p).stops[0]
  menu(()=> (q.jinok?'진옥':'연화')+'의 수첩   /   '+(page+1)+'쪽',()=>[task,...entries.slice(page*2,page*2+2)],()=>[
   [q.node==='done'?'제2장 시작':q.node==='rice.outcome'?'제2장 결산':here?(b===-1?'장면 계속하기':'현장 찾아가기'):C[next].name+'행 준비',()=>{
    if(q.node==='done'){RiceStory.start(s);return chapter()}
    if(here&&b===-1)return chapter()
    if(!here)return booking(next)
    town();let u=buildings().find(z=>z.i===b);walk(u.x,u.y+7,u)
   }],['다음 기록',()=>book((page+1)*2<entries.length?page+1:0)],
   ['항해 일지',()=>journal(town)],['거리로',town],
   [q.jinok?'호송대 일지':'평판과 소문',()=>reputation(page)],
   ...(Waterbird.errand(s)&&!q.returnTo&&b>=0?[['곁이야기 · '+Waterbird.errand(s)[2],()=>{
    const [to,i]=Waterbird.errand(s)
    if(to!==s.port)return planRoute(to)
    town();const u=buildings().find(z=>z.i===i);walk(u.x,u.y+7,u)
   }]]:[])],town)
 }
 function reputation(page){
  const q=s.story
  if(q.jinok)return menu(()=> '호송대 일지',()=>['기함 '+(q.lead||'미정')+'  /  대열 신뢰 '+q.trust+'  /  호송 중 손상 '+q.damage,'연화와의 인연  ·  '+q.echo,RiceStory.summary(s)],()=>[['수첩으로',()=>book(page)],['거리로',town]],()=>book(page))
  const extra=q.node==='rice.hunt'?
   [q.rice.weaver?'한산의 실밥 확인 완료':'한산 직물전에서 자루의 실밥을 확인하세요.',
    q.rice.captain?'진옥의 문서 확보':'뱃길에서 진옥을 만나거나 나루에 전갈을 남기세요.']:
   ['상인 평판은 수요품 이익 판매 또는 납품으로 오릅니다.',
   '제2장 첫 소식은 하루 뒤 상인 1, 답사 5, 구조·호위 1 중 하나로 도착합니다.']
  menu(()=> '연화의 평판',()=>[RiceStory.summary(s),...extra],()=>[['수첩으로',()=>book(page)],['거리로',town]],()=>book(page))
 }
 function chapter(){
  hero=null;change('story');s.story.open=true
  const [site,b]=Waterbird.goal(s)
  back=()=>{if(s.trip)return pause()
   if(s.story.returnTo){
    const q=s.story,i=Waterbird.errand(s)[1]
    q.node=q.returnTo;delete q.returnTo;q.open=false;return enter(i,true)
   }
   s.story.open=false
   if(b>=0&&site===s.port&&s.story.node!=='done')return enter(b,true)
   town()
  }
 }
 function drawChapter(){
  const q=s.story,d=Waterbird.scene(s)
  WaterbirdArt.paint(d.art,t,q);blit()
  box(0,258,640,190)
  if(d.art==='market')text('쌀  7냥',365,144,'#8d3823',17,'center')
  if(d.art==='audit'){
   for(let i=0;i<2;i++){
    const x=48+i*302
    text(i?'구조선 운임':'강경 쌀전',x,76,'#753625',18)
    const rows=i?['예인선   두 척','한 척     여섯 냥','지급처   진옥','남은 돈   ?']:['판매량   네 짐','한 짐     일곱 냥','화주      물새','예금주   연화']
    rows.forEach((v,j)=>text(v,x,114+j*26,'#392723'))
   }
  }
  if(d.art==='proof'){
   for(let i=0;i<2;i++){
    const x=48+i*302
    text(i?'군산  /  선박 검량부':'마포  /  입항 장부',x,76,'#753625',18)
    ;['선명    물새','입항    '+(i?'삼월 초이틀':'삼월 초닷새'),'쌀      '+(i?'열두 짐':'열 짐'),'길이    '+(i?'마흔세 자':'마흔 자')].forEach((v,j)=>text(v,x,114+j*26,'#392723'))
   }
  }
  text(d.who,22,272,gold,21,'left',490)
  text(q.jinok?(['flags','muster','strait','shoals','wakeup','dock'].includes(q.node)?'진옥전  一':'진옥전  二'):q.returnTo?'곁이야기':RiceStory.active(q)?'연화전  二':'연화전  一',614,276,aqua,16,'right')
  d.lines.forEach((v,j)=>text(v,22,307+j*23,j===0?paper:'#d4e4db',16,'left',594))
  d.actions.forEach(([label,fn],i)=>btn(label,()=>{
   const result=fn()
   if(result?.to!=null)return booking(result.to)
   if(result==='exit')return exit()
   if(result==='book')return booking(5)
   if(result==='chart')return chart()
   if(result==='resumeVoyage')return sail()
   if(typeof result==='string')return result
   if(q.open)chapter();else town()
  },16+i%2*306,378+Math.floor(i/2)*33,302,32))
  footer(s.trip?'Esc  저장 메뉴':q.returnTo||isSite(Waterbird.goal(s)[1])&&Waterbird.goal(s)[1]!==-1?'Esc  일반 업무':'Esc  거리로',back)
 }
 let appearance='merchant'
 const looks=Object.keys(CaptainArt.choices)
 function newVoyage(){resume({...V.initial(),appearance})}
 function intro(){
  A.title(t);blit()
  nav.vessel(485,287,t,Math.PI,4.48,0)
  nav.caption('조선상인',21,49,'#823422',64,'left',300)
  nav.caption('조선상인',18,44,'#ffebac',64,'left',300)
  box(18,124,250,34);text('한강에서  먼 바다까지',143,133,gold,16,'center')
  box(40,169,249,66,ink)
  text('새 항해  V',95,183,gold,16,'center')
  text(CaptainArt.choices[appearance],95,207,paper,16,'center')
  looks.forEach((id,j)=>{
   const x=146+j*34,on=id===appearance
   if(on)rect(x,175,34,54,'#893d2e')
   CaptainArt.draw(g,x+17,226,id,t,on,1,1,0,'',2,false)
   zone(x,174,34,56,()=>{appearance=id})
  })
  let opts=[['자유 장사  ·  새 항해',()=>saved()?confirmNew():newVoyage()],['기록 불러오기',()=>slots(false)],['게임 설명',()=>guide(title)],['DOS로',exit]]
  if(saved())opts.unshift(['이어하기  ·  '+C[saved().port].name,()=>resume(saved())])
  opts.forEach(([k,f],i)=>btn(k,f,40,241+i*40,249,38))
  for(const [id,name,fn] of [[0,'연화전  Y',storyTitle],[1,'진옥전  J',jinokTitle]]){
   const x=317+id*152,i=buttons.length,on=(hover??cursor)===i
   buttons.push(fn);zone(x,304,144,138,fn,i)
   box(x,304,144,138,on?'#884432':ink,on?gold:'#bd935e')
   Folio.portrait(g,id,x+38,311,1,on)
   text((i+1)+'  '+name,x+72,417,on?paper:gold,16,'center')
  }
  nav.caption('TRADE   /   DOS EDITION',616,451,gold,16,'right')
 }
 function confirmNew(){menu(()=> '새 항해',()=>['현재 자동 기록을 새 장부로 바꿉니다.','직접 저장한 세 장부는 남아 있습니다.'],()=>[['마포에서 시작',()=>newVoyage()],['취소',title]],title)}
 function slots(write,offset=s?.story?.jinok?8:s?.story?4:0){
  menu(()=>write?'장부 보관':'장부 불러오기',()=>['자동 기록은 입항과 행동 뒤에 갱신됩니다.','기존 여섯 고을판 기록은 별도로 남습니다.'],()=>[0,1,2,3].slice(write?1:0).map(i=>{
   let v=saved(i+offset)
   return [(i?'장부 '+i:'자동')+'   '+(v?C[v.port].name+' '+(v.day+1)+'일 '+v.money+'냥':'비어 있음'),()=>{
    if(!write)return v?resume(v):'기록이 없습니다.'
    if(v)return menu(()=> '덮어쓰기',()=>['이 장부의 이전 기록을 바꿀까요?'],()=>[['보관',()=>{save(i);pause();return '장부를 보관했습니다.'}],['취소',()=>slots(true)]],()=>slots(true))
    save(i);return '장부를 보관했습니다.'
   }]
  }),s?pause:offset===8?jinokTitle:offset?storyTitle:title)
 }
 function pause(){
  menu(()=> (s.company||'경강상단')+'  /  '+(s.captain||'선주')+'의 장부',()=>[Y.label(s)+'  /  신용 '+s.rep+'  /  방문 '+s.visits.length+'곳','선원  '+(s.crew.map(i=>crew[i]).join(' · ')||'없음')+'   품삯 '+V.wage(s)+'냥/일'],()=>[
   ['계속하기',()=>resume(s)],['저장하기',()=>slots(true)],['불러오기',()=>slots(false)],['항해 일지',()=>journal(pause)],['도움말',()=>guide(pause)],['결산 보기',ending],s.story?[s.story.jinok?'진옥전 기록':'연화전 기록',()=>journal(pause)]:['선주와 상호',()=>Harbor.identity(s,()=>{save();paint()})],['저장 후 DOS',exit]],()=>resume(s))
 }
 function effect(k){if(!s?.quiet)Sound.harbor(k)}
 function music(){opt.music=opt.music===false;prefs()}
 function guide(ret){
  menu(()=> '뱃길 안내',()=>['Tab 고을 지도 · 간판 클릭 이동 · 거리에서 1~6 업무 바로가기','장터 첫 거래 → 나루에서 강화 선택 → 강화 객주에서 무명 납품','B 상단 동향  ·  주막 동료 모집  ·  F 선단  J 장부  H 해도'],()=>[
   ['교역과 선창',()=>help('장사','시세는 장날과 재고에 따라 달라집니다. 생선은 사흘 후 상합니다.','창고에 맡긴 짐은 그 고을에 남습니다. 급전은 주막에서 버세요.')],
   ['항해와 위험',()=>help('항로','방향키로 조타합니다. H 해도에서 항구를 누르면 기항합니다.','매일 식량 1과 품삯을 씁니다. 보급이 떨어지면 예인됩니다.')],
   ['상단 운영',()=>help('성장','객주에서 지역 일감을 해결하고 신용을 쌓아 지점을 여세요.','방문, 구조, 지역 사건, 자산과 발견물에 따라 칭호가 달라집니다.')],['돌아가기',ret],['실시간 해전',()=>help('실시간 해전','거리의 F에서 선단을 편성합니다. 모의전은 피해와 지출이 없습니다.','6 배 선택  7 포격 전환  8 발사  9 접선 후 백병전')],['해상 날씨와 상선',()=>help('뱃길의 날씨','비 · 안개 · 폭풍은 진행을 늦춥니다. 안개 속에선 가까이 가세요.','상선에 다가가 R 또는 배를 누르면 보급이나 수리를 받을 수 있습니다.')],['탐험과 발견',()=>help('탐험과 발견','주막 7번으로 단서를 듣고 X 도감에서 출항 구간을 확인하세요.','세 곳을 조사하면 보물지도가 완성됩니다. 열 곳을 모두 찾으면 대탐험가가 됩니다.')]],ret)
  function help(h,a,b){menu(()=>h,()=>[a,b],()=>[['돌아가기',()=>guide(ret)]],()=>guide(ret))}
 }
 function ending(){
  const titles=[s.branches.length>=2&&s.money+s.deposit-s.debt>=1000&&s.profit>0?'거상':'',Array.from({length:16},(_,i)=>i).every(i=>s.visits.includes(i))&&s.help>=2?'뱃길 개척자':'',s.visits.length===C.length?'동아시아 일주':'',s.arcs.every(n=>n===2)&&s.rep>=16?'신망 높은 객주':'',V.finds(s)===V.sites.length?'대탐험가':''].filter(Boolean)
  menu(()=>titles.join(' · ')||'아직 길 위의 선주',()=>[
   '거상  지점 '+s.branches.length+'/2  순현금 '+(s.money+s.deposit-s.debt)+'/1000냥  매매·위탁 이익 '+Math.floor(s.profit)+'냥',
   '개척자  조선 '+s.visits.filter(i=>i<16).length+'/16  전체 '+s.visits.length+'/'+C.length+'   구조 '+s.help+'/2',
   '객주  위기 해소 '+s.arcs.filter(n=>n===2).length+'/4  신용 '+s.rep+'/16'],()=>[['계속 장사하기',()=>resume(s)],['저장 후 DOS',exit],['발견물 '+V.finds(s)+'/10 · 명성 '+V.fame(s),()=>fieldBook(0,ending)]],pause)
 }
 function journal(ret,page=0){
  const lines=[...s.log]
  menu(()=> '항해 일지  '+(page+1),()=>lines.slice(page*3,page*3+3),()=>[
   ['이전 기록',()=>journal(ret,(page+1)*3<lines.length?page+1:0)],['최근 기록',()=>journal(ret)],['고을별 위기',()=>arcBook(ret)],['탁송과 예약',()=>jobs(ret)],['화물 명세',()=>cargo(ret)],['닫기',ret],[s.quiet?'효과음 켜기':'효과음 끄기',()=>{s.quiet=!s.quiet}],['발견물 도감 X',()=>fieldBook(0,()=>journal(ret,page))]],ret)
 }
 function cargo(ret){
  const list=[...new Set(s.hold.map(o=>o.k))].map(k=>{
   const a=s.hold.filter(o=>o.k===k),cost=a.reduce((n,o)=>n+o.c,0)
   return k+' '+a.length+'짐 · 원가 '+Math.round(cost)+'냥 · 현지 매각 '+V.bill(s,k,false,a.length)+'냥'+(k==='생선'?' · '+(3-s.day+a[0].d)+'일 남음':'')
  })
  let i=0;menu(()=> '화물 명세  '+load(s.hold)+'/'+capacity(s)+'칸',()=>list.length?list.slice(i,i+3):['빈 선창입니다.'],()=>[['다음',()=>{i=i+3<list.length?i+3:0}],['닫기',ret]],ret)
 }
 function jobs(ret){
  let list=s.jobs.map(j=>C[j.to].name+' '+(j.due+1)+'일 '+(j.goods?'탁송':'정산 '+j.pay+'냥'))
  s.local.forEach((l,i)=>{if(l.work||l.store.length)list.push(C[i].name+' 창고 '+l.store.length+'짐 '+(l.work?l.work.k+' '+(l.work.due+1)+'일':''))})
  let i=0;menu(()=> '운송장',()=>list.length?list.slice(i,i+3):['맡긴 물건이 없습니다.'],()=>[['다음',()=>{i=i+3<list.length?i+3:0}],['닫기',ret]],ret)
 }
 function arcBook(ret){
  let i=0;menu(()=>V.arcs[i][0],()=>{let step=V.arcs[i][s.arcs[i]+1];return step?[C[step[0]].name+' 객주 · '+step[1],step[2]]:['해결했습니다.']},()=>V.arcs.map(([h],j)=>[h,()=>{i=j}]),ret)
 }
 function buildings(){return Lanes.plan(s.port).houses}
 let hero=null
 function face(who,dx,dy){
  if(dx)who.dir=Math.sign(dx)
  who.facing=dx?0:Math.sign(dy)
 }
 function inside(i){
  change('inside');room=i;back=town
  if(!hero){hero={x:160,y:160,dir:1};effect('door')}
 }
 function free(x,y){
  return x>=20&&x<=300&&y>=128&&y<=176&&!(y<152&&(x<=116||x>=194))
 }
 // Counter services share the market, stock and sailing rules with the main menus.
 function marketBoard(ret){
  const p=s.port,goods=C[p].sell
  let a=0,b=0
  const nearby=routes(p)
  menu(()=>C[p].name+' 장터  /  이웃 고을 시세',()=>{
   const k=goods[a],[to,d]=nearby[b],days=V.passage(s,p,to,d)
   const buy=V.quote(s,p,k,true),sell=V.quote(s,to,k,false),gap=sell-buy
   return [k+' 한 짐  '+buy+'냥 → '+C[to].name+' '+sell+'냥  /  차액 '+(gap>0?'+':'')+gap+'냥',
    '현재 시세 기준 · '+days+'일 거리 · 품삯 '+days*V.wage(s)+'냥 · 신고세 별도',
    k==='생선'?'하루 뒤 값이 떨어지고 사흘 지나면 상합니다.':V.crossing(p,to)?'국경을 건넙니다. 통행 방법과 검문을 확인하세요.':'재고와 장날에 따라 도착할 때 값이 달라질 수 있습니다.']
  },()=>[['다음 품목',()=>{a=(a+1)%goods.length}],['다음 고을',()=>{b=(b+1)%nearby.length}],
   [goods[a]+' 매입',()=>amount(goods[a],true)],['여비 확인',()=>booking(nearby[b][0])]],ret)
 }
 function kitchen(ret){
  const p=s.port,l=s.local[p],food=V.land(p,p)?'주먹밥':C[p].river?'나루 국밥':'생선구이 정식'
  menu(()=>C[p].name+' 주막  /  부엌',()=>[food+'  ·  2냥  /  식량 +5',
   l.meal===s.day?'오늘 준비한 음식은 다 나갔습니다.':'하루 한 상만 내드립니다. 남은 음식은 길에 싸 가세요.',
   '숙박은 하루가 지나고 식량 두 몫을 더 받습니다.'],()=>[
   ['한 상 주문',()=>{
    if(l.meal===s.day)return '내일 다시 오세요.'
    return spend(2,()=>{l.meal=s.day;s.food+=5;return note(s,food+' · 식량 +5')})
   }],['하룻밤  2냥',()=>spend(2,()=>{advance(s);s.food+=2;return note(s,'주막에서 하룻밤 · 식량 +2')})],
   ['여각 장날표',()=>guestHouse(ret,'부엌')],['자리로',ret]],ret)
 }
 function stacks(ret){
  const l=s.local[s.port]
  let out=false,at=0
  const source=()=>out?l.store:s.hold
  const types=()=>[...new Set(source().map(o=>o.k))]
  const choose=()=>types()[at]
  const move=n=>{
   const k=choose()
   if(!k)return '옮길 물건이 없습니다.'
   if(out&&load(s.hold)+G[k][1]*n>capacity(s))return '선창이 좁습니다. 한 짐씩 꺼내세요.'
   const lots=take(source(),k,n)
   if(!lots.length)return '수량을 다시 확인하세요.'
   ;(out?s.hold:l.store).push(...lots)
   at=Math.min(at,Math.max(0,types().length-1))
   return note(s,k+' '+n+'짐 '+(out?'출고':'입고'))
  }
  menu(()=>C[s.port].name+' 창고  /  '+(out?'짐 찾기':'짐 맡기기'),()=>{
   const k=choose()
   return [k?k+' '+has(source(),k)+'짐 · 한 짐에 '+G[k][1]+'칸':'옮길 짐이 없습니다.',
    '창고 '+l.store.length+'짐  /  선창 '+load(s.hold)+'칸 사용 · '+(capacity(s)-load(s.hold))+'칸 남음',
    '매입 증표와 원가를 유지합니다. 생선은 창고에서도 상합니다.']
  },()=>[['한 짐 이동',()=>move(1)],['같은 품목 전부',()=>move(has(source(),choose()))],
   ['다음 품목',()=>{at=(at+1)%Math.max(1,types().length)}],[out?'맡기기로':'찾기로',()=>{out=!out;at=0}]],ret)
 }
 function materials(ret){
  const p=s.port,c=C[p],l=s.local[p],r=V.recipes[p]
  const wanted=r?r[0]:p===0?c.sell:[({3:'인삼',4:'먹',6:'쌀',7:'모시',10:'젓갈',11:'귤',13:'콩',14:'비단',15:'명태'})[p]||c.buy[2]]
  const items=[...new Set(wanted)]
  let a=0
  const sources=items.map(k=>C.flatMap((o,q)=>o.sell.includes(k)?[{q,d:V.itinerary(s,q).cost}]:[]).sort((x,y)=>x.d-y.d))
  menu(()=>c.shop+'  /  재료 수첩',()=>{
   const k=items[a],near=sources[a][0]
   return [k+'  /  선창 '+has(s.hold,k)+'짐 · 이곳 창고 '+has(l.store,k)+'짐',
    l.work?l.work.k+' 작업 중 · '+(l.work.due+1)+'일 입고':r?r[0].join(' + ')+' → '+r[1]+' '+r[2]+'짐 · '+r[3]+'일 소요':c.desc,
    near?'가까운 장터  '+C[near.q].name+' · '+near.d+'일 · 한 짐 '+V.quote(s,near.q,k,true)+'냥':'겨울에 과원 주인에게 진상 운송을 문의하세요.']
  },()=>{const near=sources[a][0];return [
   ...(r?[['작업 의뢰  2냥',()=>V.craft(s)]]:[]),
   ...(items.length>1?[['다음 품목',()=>{a=(a+1)%items.length}]]:[]),
   ...(near?[[near.q===p?'장터로 이동':'장터 길 찾기',()=>near.q===p?goTo(0):planRoute(near.q,ret)]]:[]),
   ['창고로 이동',()=>goTo(3)],['자리로',ret]]},ret)
 }
 function provision(ret){
  const p=s.port,options=routes(p)
  let a=0
  function cost(){
   const [to,d]=options[a],days=V.passage(s,p,to,d)
   const food=Math.max(0,Math.ceil((days-s.food)/10)),fix=s.hull<days&&!V.land(p,to)
   return {to,days,food,fix,price:food*5+(fix?10:0)}
  }
  menu(()=>C[p].name+'  /  출발 준비',()=>{
   const {to,days,food,fix,price}=cost()
   return [C[to].name+'행 '+days+'일 · 품삯 '+days*V.wage(s)+'냥 · 식량 '+days+' 필요',
    price?'식량 '+food*10+'일분'+(fix?' · 선체 수리':'')+'  /  합계 '+price+'냥':'예정 구간에 필요한 보급을 마쳤습니다.',
    V.crossing(p,to)?'국경 통행료는 출발할 때 별도입니다.':'우회나 돌발 상황에 대비해 여분의 식량을 챙기세요.']
  },()=>[['다음 행선지',()=>{a=(a+1)%options.length}],['부족분만 보급',()=>{
   const {food,fix,price}=cost()
   if(!price)return '추가 보급이 필요 없습니다.'
   return spend(price,()=>{s.food+=food*10;if(fix)s.hull=100;return note(s,'출발 준비 · '+price+'냥 지출')})
  }],['출발 확인',()=>booking(cost().to)],['식량 10일분  5냥',()=>spend(5,()=>{s.food+=10;return note(s,'식량 +10')})]],ret)
 }
 function spots(){
  const ret=()=>inside(room)
  const right=['장터 시세표','거래첩','부엌','묶음 입출고','재료 수첩','출발 준비']
  const actions=[marketBoard,r=>guildBook(null,0,r),kitchen,stacks,materials,provision]
  return [
   [160,128,'주인과 대화',()=>enter(room)],
   [62,156,['시세 수첩','고을별 위기','소문 듣기','운송장','작업 기록',V.land(s.port,s.port)?'육로 지도':'해도 보기'][room],()=>{
    if(room===0)return prices(ret)
    if(room===1)return arcBook(ret)
    if(room===3||room===4)return jobs(ret)
    if(room===5){chart();back=ret;return}
    const c=C[s.port],l=s.local[s.port]
    menu(()=>c.name+'의 소문',()=>[c.desc,l.level<2?(c.voices||Harbor.voices[s.port])[l.level]:'객주에서 선주님 칭찬이 자자합니다.',c.name+' 장터에서 찾는 물건  '+c.buy.join(' · ')],()=>[['자리를 뜬다',ret],['탐험 단서 듣기',()=>fieldBook(V.rumor(s),ret)]],ret)
   }],
   [256,156,right[room],()=>actions[room](ret)],
   [160,174,'밖으로',town]
  ]
 }
 function approach(u){
  if(!u)return
  path=[];door=null
  let [x,y,,fn]=u
  x=Math.round(Math.max(20,Math.min(300,x))/2)*2
  y=Math.round(Math.max(128,Math.min(176,y))/2)*2
  if(!free(x,y))return
  let a=hero.x,b=hero.y
  const vertical=v=>{while(b!==v){b+=2*Math.sign(v-b);path.push([a,b])}}
  if(x!==a&&(!free(x,b)||!free(a,y)))vertical(154)
  while(x!==a){a+=2*Math.sign(x-a);path.push([a,b])}
  vertical(y)
  if(!path.length)fn?.()
  else door={fn}
 }
 function nearest(){
  return spots().find(([x,y])=>Math.abs(x-hero.x)<38&&Math.abs(y-hero.y)<(y===174?8:22))
 }
 function hall(){
  const n=nearest(),c=C[s.port]
  const walk=path.length||moving()
  const pose=!walk&&n&&n[1]!==174&&t%3200<520?(n[1]===128?'greet':'inspect'):''
  A.hall(t,s.port,room,{...hero,walk,pose},s);blit()
  zone(16,184,608,174,()=>approach([at.x,at.y]))
  spots().forEach((u,j)=>{
   const [a,b,label]=u,y=[22,163,163,176][j]*2,x=a*2
   box(x-51,y,102,24,hover===j||n?.[2]===label?'#963e2e':ink,gold)
   text(label,x,y+4,gold,16,'center',96)
   zone(x-76,[42,155,155,346][j],152,[156,196,196,32][j],()=>approach(u),j)
  })
  box(0,378,640,68)
  text(c.name+'  /  '+buildings().find(b=>b.i===room).label,16,389,gold,18)
  text(n?'Enter  '+n[2]:'사람이나 물건을 눌러 보세요.',16,417,paper,16,'left',318)
  btn('5 화물 명세',()=>cargo(()=>inside(room)),343,397,126,34,false)
  btn('주인에게 가기',()=>approach(spots()[0]),471,397,154,34,false)
  footer('Esc  거리로',town)
 }
 function stepInside(){
  if(path.length){
   const [x,y]=path.shift()
   face(hero,x-hero.x,y-hero.y)
   hero.x=x;hero.y=y
   if(!path.length&&door?.fn)act(door.fn)
  }else if(moving()){
   const dx=2*((keys.arrowright?1:0)-(keys.arrowleft?1:0)),dy=2*((keys.arrowdown?1:0)-(keys.arrowup?1:0))
   face(hero,dx,dy)
   if(free(hero.x+dx,hero.y))hero.x+=dx
   if(free(hero.x,hero.y+dy))hero.y+=dy
  }
 }
 function enter(i,normal=false){
  if(!normal&&sideSite(i)&&Waterbird.beginErrand(s))return chapter()
  if(!normal&&isSite(i)&&(!RiceStory.active(s.story)||RiceStory.enter(s,i)))return chapter()
  if(!hero)effect('door')
  room=i;[market,broker,inn,store,special,pier][i]()
 }
 function visit(i){
  if(i===-2){
   const bell=s.port===64,part=Lanes.phase(s)
   return menu(()=>bell?'종루  /  시전 소식':'부벽루  /  대동강 조망',()=>[
    bell?'누각 아래로 포목을 실은 수레가 오간다.':'청류벽 아래로 강물이 돌아 나가고 강 건너로 들이 펼쳐진다.',
    part+'  ·  '+Lanes.weather(s.port,s.day,part)+'  /  '+({아침:'상인들이 가게 문을 연다.',한낮:'장터에 사람이 모인다.',저녁:'상인들이 좌판을 걷는다.',밤:'등불을 든 순라군이 지나간다.'})[part],
    bell?'마포와 개성으로 가는 길은 성문에서 갈라진다.':'개성과 의주로 가려면 성문에서 육로를 택해야 한다.'
   ],()=>[['시세 수첩',()=>prices(()=>visit(-2))],['성문까지 걷기',()=>{town();goTo(6)}],['거리로',town]],town)
  }
  const e=s.errand
  if(e&&s.port===e.port&&e.to===i){
   delete s.errand;s.errandDay=s.day;s.money+=6
   visit(i)
   msg=note(s,e.task+' 전달 완료  ·  사례 6냥')
   return
  }
  if(i<6)return inside(i)
  room=i
  const c=C[s.port]
  if(i===6){
   const roads=routes(s.port).filter(([p])=>V.land(p,s.port))
   return menu(()=>c.name+' 성문  /  길 안내',()=>[
    roads.length?'이 성문에서 육로로 떠날 수 있습니다.':'다른 고을로 가는 배는 나루에서 탑니다.',
    c.desc,'여비와 식량은 출발 전에 확인하세요.'
   ],()=>[...roads.slice(0,5).map(([p])=>[C[p].name+'행 여비 확인',()=>booking(p)]),
    ['동아시아 해도',()=>chart(true)],['고을 지도',directory],['거리로',town]])
  }
  const local=s.local[s.port]
  menu(()=>c.name+' 관청  /  방문객 안내',()=>[
   '상단 신용 '+s.rep+'  ·  고을 신뢰 '+local.level+'  ·  구조 '+s.help+'회',
   local.level<2?'객주에서 '+c.buy[local.level]+' 한 짐을 구합니다.':'객주의 부탁을 모두 마쳤습니다.',
   s.order?'진행 중인 계약  '+s.order.k+'  ·  기한 '+(s.order.due+1)+'일':'이 고을 수요  '+c.buy.join(' · ')
  ],()=>[['고을별 위기',()=>arcBook(()=>visit(7))],['운송장 열람',()=>jobs(()=>visit(7))],
   ['객주 찾아가기',()=>goTo(1)],['거리로',town],['고을 투자 I',()=>investment(()=>visit(7))],['물길 안내 G',()=>waterways()],['수배 조회 · 속전',nightOffice]])
 }
 function goTo(i){
  town()
  const a=buildings()[i]
  walk(a.x,a.y+10,a)
 }
 function walk(x,y,b){
  path=Lanes.path(s,x,y)
  door=b
  if(!path.length&&b)visit(b.i)
 }
 function near(){return Lanes.plan(s.port).objects.find(b=>b.i!==-1&&Math.abs(b.x-s.x)<32&&s.y>b.y&&s.y-b.y<=20)}
 function directory(){
  change('directory');back=town
  screen=()=>{
   const city=Lanes.plan(s.port)
   nav.frame(4,42,632,399)
   rect(11,49,618,385,'#ce9f65')
   const px=x=>32+Math.round(x*.9),py=y=>69+Math.round(y*.88)
   A.overview(city)
   g.imageSmoothingEnabled=false
   g.drawImage(A.c,0,0,320,182,32,69,576,320)
   rect(11,py(365),618,42,city.land?'#95693e':'#31687d')
   for(let j=0;j<95;j++)rect(14+A.noise(j)*596,py(365)+A.noise(j+7)*36,9,1,'#ffe9c150')
   nav.caption(C[s.port].name+'  /  고을 지도',320,53,paper,19,'center',410)
   for(const a of city.objects){
    const x=px(a.x),y=py(a.y)
    if(a.i<0)continue
    const on=(hover??cursor)===a.i
    const target=(a.i<6&&(isSite(a.i)||sideSite(a.i)))||(s.errand?.port===s.port&&s.errand.to===a.i)
    box(x-46,y-17,92,26,on?'#913b27':ink,on?paper:gold)
    text((target?'! ':'')+(a.i+1)+' '+a.label,x,y-12,on?paper:gold,16,'center',82)
    zone(x-46,y-51,92,60,()=>goTo(a.i),a.i)
   }
   for(const a of city.houses)buttons.push(()=>goTo(a.i))
   const x=px(s.x),y=py(s.y)+7
   rect(x-6,y-6,13,13,ink);rect(x-4,y-4,9,9,'#59ffdc');rect(x-2,y-2,5,5,ink)
   nav.caption('청록색 점  내 위치     목적지 선택  1~8 / Enter',320,401,paper,16,'center',555)
   footer('Esc  거리로',town)
  }
 }
 function converse(a){
  const c=C[s.port],b=buildings(),at=b[a.at].label
  const place=a.walk?at+' 가는 길':at+' 앞'
  const task=['짐표','관청 문서','주문서','견본','쪽지','외상 장부','출고표','통행 문서','서책','부채','물동이','순찰 일지'][a.role]
  const goods=c.sell[0],l=s.local[s.port]
  const words=[
   s.port===0?'다리 건너 장터에 무명 짐이 산더미야. 지게를 몇 번이나 졌는지 몰라.':goods+' 짐을 옮기는데, 오늘은 유난히 어깨가 뻐근하구먼.',
   '관청에 들르면 다른 고을에 무슨 일이 났는지도 알 수 있소.',
   V.fair(s)?'오늘이 장날이야. 다들 좋은 자리를 잡겠다고 새벽부터 나왔지.':'다음 장은 '+(5-(s.day+s.port)%5)+'일 뒤에 서요. 그때 다시 들러요.',
   s.port===11?'돌담 사이로 바람이 매서워요. 진상 귤은 겨울에만 내주지요.':s.port===31?'통역소로 오시려면 가운데 다리를 건너세요. 의원이 인삼을 찾더군요.':c.desc,
   l.level<2?host(s.port)+' 어른이 '+c.buy[l.level]+' 한 짐을 찾고 계셔요.':'객주 어른이 선주님 이야기를 자주 하셔요.',
   '주막에서 하룻밤 묵고 가요. 품을 팔고 싶으면 일도 드릴게요.',
   '창고에 맡긴 짐은 여기 남아요. 다른 고을에선 찾을 수 없지요.',
   '성문에 가면 육로가 있는지, 길 떠날 돈이 얼마나 드는지 알려 주오.',
   s.port===65?'부벽루에 올라 강을 보니 붓 잡은 손이 한참을 멈추더이다.':'고을 지도를 펴 보셨소? 성문에 가면 육로를 일러 줄 게요.',
   s.port===64?'종이 울리기 전에 비단 한 필만 봐 두려구요.':'한낮에는 객주 마당이 북적여요. 저녁에는 주막으로 오세요.',
   '장터 우물에서 길어 온 물이오. 주막에 한 동이 더 갖다 줘야지.',
   '밤에는 성문에서 나루까지 순찰을 돕니다. 등불을 보고 길을 찾으시오.'
  ]
  if(s.port===3)words[2]='송방에서 삼을 사셨소? 의주 객주에 매입 증표를 내보이시오.'
  if(s.port===4)words[7]='책문으로 나가려거든 먼저 허가를 받으시오. 짐도 신고해야 하오.'
  if(s.port===14)words[1]='왜관 개시에 나갈 상인은 신용 둘을 쌓고 열다섯 냥을 내시오.'
  if([2,11,15].includes(s.port))words[7]='여기서 곧장 외국으로 짐을 빼면 밀무역이오. 의주나 부산포로 가시오.'
  const done=s.errandDay===s.day
  const dest=a.from===a.to?0:a.to===a.at?a.from:a.to
  const ask=()=>s.errand?deliveryHint():done?'오늘 심부름은 다 끝났어요.':b[dest].label+'에 '+task+' 좀 전해 주시겠어요? 사례는 6냥이에요.'
  const portrait=(p=>p>=29&&p<36||p>=47&&p<=51?[10,11]:p>=16&&p<=28?[8,9]:null)(s.port)
  const faceId=portrait?portrait[[2,5,9].includes(a.role)?1:0]:[4,5,7,2,3,7,6,5,5,7,4,5][a.role]
  menu(()=>c.name+'  /  '+a.name+'   ·   '+Lanes.phase(s)+'  '+(a.action||place),
   ()=>[words[a.role],goods+' 매입가 '+V.quote(s,s.port,goods,true)+'냥  ·  '+c.buy[0]+' 판매가 '+V.quote(s,s.port,c.buy[0],false)+'냥',ask()],
   ()=>[
    ...(!s.errand&&!done?[['심부름 맡기',()=>{s.errand={port:s.port,to:dest,task};town()}]]:[]),
    ...(s.errand?[s.errand.port===s.port?['전달하러 가기',()=>goTo(s.errand.to)]:['맡은 고을로 길 찾기',()=>planRoute(s.errand.port)],['심부름 그만두기',()=>{delete s.errand;town()}]]:[]),
    [at+' 길 안내',()=>goTo(a.at)],['시세 수첩',()=>prices(()=>converse(a))],['거리로',town]
   ],town,faceId)
 }
 function deliveryHint(){
  const e=s.errand
  return C[e.port].name+' '+Lanes.plan(e.port).houses[e.to].label+'에 '+e.task+' 전달  ·  Tab 지도'
 }
 function hint(){
  if(s.errand&&!s.story)return deliveryHint()
  if(s.story?.node==='done')return 'Q 수첩  /  제2장 「쌀값을 낮춘 도둑」 시작하기'
  if(s.target!=null&&s.port!==s.target){const trip=V.itinerary(s,s.target);return C[s.target].name+'행  /  H → '+C[trip.stops[0]].name+' 선택  ·  남은 거리 '+trip.cost+'일'}
  if(s.story&&s.story.node!=='end'&&s.story.node!=='rice.outcome'){
   const [p,b,task]=Waterbird.goal(s)
   if(p!==s.port)return 'Q  '+task+'  /  H → '+C[V.itinerary(s,p).stops[0]].name
   return 'Q 수첩  /  '+task
  }
  if(s.order&&s.order.k==='귤')return '진상 귤 · 마포 객주로 '+(s.order.due+1)+'일까지'
  if(s.order)return C[s.order.to].name+' 객주로 '+s.order.k+' '+s.order.n+'짐 · '+(s.order.due+1)+'일까지'
  if(s.first<4)return ['장터에서 무명 3짐을 사서 강화로 가세요.','강화 객주에 무명 3짐을 납품하세요.','강화 장터에서 삿자리 2짐을 사세요.','마포 객주에 삿자리 2짐을 넘기세요.'][s.first]
  return C[s.port].desc
 }
 function street(){
  const city=Lanes.plan(s.port),b=city.houses,n=near(),cam=Lanes.camera(s)
  const people=Lanes.residents(s)
  A.town(t,city,cam,[{x:s.x,y:s.y,i:0,state:s,walk:path.length||moving(),dir:s.dir,facing:s.facing},...people],
   V.season(s),arrivalAt==null?1:Math.min(1,(t-arrivalAt)/1440),path,Lanes.phase(s),V.development(s),s.day)
  if(s.port===6&&s.story?.released){
   const ctx=A.c.getContext('2d')
   ctx.save();ctx.translate(160-cam.x,188-cam.y);ctx.scale(.35,.35)
   for(let j=0;j<Math.min(8,s.story.released,s.local[6].stock['쌀']);j++)WaterbirdArt.sack(282+j*46,495)
   ctx.restore()
  }
  blit()
  zone(0,38,640,340,()=>walk(at.x+cam.x,at.y+cam.y))
  g.save();g.beginPath();g.rect(0,38,640,340);g.clip()
  for(const a of b){
   let x=(a.x-cam.x)*2,y=(a.y-cam.y)*2-52,on=n?.i===a.i||hover===a.i
   if(x< -80||x>720||y<0||y>455)continue
   if(y>226&&Math.abs(x-2*(s.x-cam.x))<84&&s.y<=a.y-38)continue
   const doorY=y
   if(Math.abs(x-2*(s.x-cam.x))<62&&Math.abs(y-2*(s.y-cam.y)+49)<42)y-=44
   if(a.i<6&&(isSite(a.i)||sideSite(a.i))){
    const top=y-31+Math.round(3*Math.sin(t/200))
    box(x-12,top,24,28,sideSite(a.i)?'#14766f':'#952f29',gold);text(sideSite(a.i)?'+':'!',x,top+5,gold,18,'center')
   }
   const sign=20+a.label.length*8
   box(x-sign,y,sign*2,24,on?'#963e2e':'#422a21',on?paper:'#e9b353')
   text((a.i+1)+' '+a.label,x,y+5,on?'white':gold,16,'center',83)
   const top=Math.max(38,y-44),bottom=Math.min(378,doorY+56)
   if(top<bottom)zone(x-68,top,136,bottom-top,()=>walk(a.x,a.y+10,a),a.i)
  }
  g.restore()
  const sight=city.objects.find(b=>b.i===-2)
  if(sight){
   const x=(sight.x-cam.x)*2,y=(sight.y-cam.y)*2
   if(x>=-70&&x<710&&y>=44&&y<475){
    zone(x-72,Math.max(38,y-104),144,Math.min(378,y)-Math.max(38,y-104),()=>walk(sight.x,sight.y+10,sight),19)
    if(hover===19)nav.caption(sight.label,x,Math.max(44,y-123),paper,16,'center',110)
   }
  }
  for(const a of people){
   const x=(a.x-cam.x)*2,y=(a.y-cam.y)*2
   if(y<76||y>378||x<0||x>640)continue
   zone(x-13,y-38,26,39,()=>converse(a),20+a.id)
   if(hover===20+a.id)nav.caption(a.name+(a.action?' · '+a.action:''),Math.max(93,Math.min(547,x)),Math.max(40,y-61),paper,16,'center',184)
  }
  box(0,378,640,68)
  text(door?'이동 중  ·  '+door.label+'   /   방향키로 중단':hint(),16,389,gold,16,'left',422)
  box(445,383,187,26,hover===8?'#963e2e':ink,gold)
  text('Tab 지도  /  '+Lanes.district(s),538,389,paper,16,'center',174)
  zone(445,383,187,26,directory,8)
  text(n?'Enter  '+n.label+' 입장':'E 동아시아  L 정기선',16,416,paper,16,'left',149)
  text('N 밤',163,416,gold);zone(159,407,49,35,nightOffice)
  text('P 해역',216,416,aqua);zone(209,407,65,35,openPatrol)
  ;[['F 선단',()=>flotilla(town)],['H 해도',chart],['J 장부',()=>journal(town)],['Esc 저장',pause]].forEach(([k,f],i)=>{
   text(k,286+i*87,416,aqua);zone(279+i*87,406,86,38,f)
  })
  if(!err&&!msg){
   zone(150,446,69,34,()=>exchange())
   zone(219,446,65,34,()=>investment())
   zone(284,446,78,34,()=>waterways())
   zone(362,446,90,34,()=>guildBook())
  }
  if(s.story){zone(0,378,444,31,()=>book());footer('Q  수첩',()=>book())}
  else footer('F1  도움말',()=>guide(town))
 }

 function nightOffice(){
  const p=s.port,night=Lanes.phase(s)==='밤',q=V.standing(s)
  const contacts=V.coves.map(([home,to,name],i)=>({home,to,name,i})).filter(o=>o.home===p)
  const pay=()=>{const m=V.pardon(s);nightOffice();return m}
  const rows=[]
  if(!night&&contacts.length)rows.push(['밤까지 기다리기',()=>{s.streetTicks=1800;nightOffice()}])
  if(night)for(const {name,to,i} of contacts){
   if(s.hideouts?.includes(i))rows.push([name+' 경유 · '+C[to].name,()=>booking(to)])
   else rows.push([C[to].name+'행 약도  '+(10+5*i)+'냥',()=>{const m=V.discover(s,i);nightOffice();return m}])
  }
  if(!contacts.length)for(const home of [2,11,14,15])rows.push([C[home].name+' 길 찾기',()=>planRoute(home,nightOffice)])
  if(q.heat&&!V.crossing(p,0))rows.push(['관청 속전 '+q.pardon+'냥',pay])
  rows.push(['거래 기록',()=>menu(()=> '두 갈래의 장삿길',()=>[
   q.title+' · 신고 운송 '+q.legal+'회 · 신고세 −'+q.discount+'냥',
   q.shadow+' · 조직 신망 '+q.trust+' · 포구 할인 '+Math.min(q.trust,6)*3+'%',
   '수배도 3부터 국내 추적 · 신고 통행 시 수배도 1 감소'
  ],()=>[['비밀 포구 '+(s.hideouts?.length||0)+' / 5',nightOffice]],nightOffice)])
  if(rows.length<6)rows.push(['거리로',town])
  panel(()=>{
   if(night&&contacts.length)A.moonPier(t,p,null,s)
   else A.town(t,Lanes.plan(p),{x:160,y:211},[{x:320,y:348,i:0,state:s,dir:1,facing:1}],V.season(s),1,[],Lanes.phase(s),V.development(s),s.day)
   blit()
   box(9,301,622,144)
   text((night&&contacts.length?'밤 중개인':'뒷골목 소식')+'  /  '+C[p].name,24,312,gold,20)
   text(q.wanted+' '+q.heat+'  ·  '+q.shadow+' '+q.trust,610,315,aqua,16,'right',257)
   text(!contacts.length?'강화·제주·부산포·원산 나루에서 밤에 중개인을 찾으시오.':night?'약도를 얻고 밀무역으로 떠나면 비밀 포구에 들를 수 있소.':'해가 지면 등불 두 개가 걸린 나루에 중개인이 나옵니다.',24,340,paper,16,'left',590)
   rows.forEach(([k,f],i)=>btn(k,f,19+i%3*201,365+Math.floor(i/3)*36,198,34))
   footer('Esc 거리로',town)
  })
 }
 function guildBook(i,j=0,ret=town){
  const groups=V.guilds
  if(i==null){
   i=groups.findIndex(g=>g[3].some(r=>r.includes(s.port)))
   if(i<0)i=0
   j=Math.max(0,groups[i][3].findIndex(r=>r.includes(s.port)))
  }
  const again=()=>guildBook(i,j,ret)
  panel(()=>{
   const [name,place,line]=groups[i],{from,to,k,n,lots,price,bonus,total,runs}=V.orderBook(s,i,j)
   const ready=lots.length===n,dest=ready?to:from,here=s.port===dest
   const eta=V.itinerary(s,dest).cost,wait=V.untilFair(s,dest,eta)
   const sep='#86603d',red='#91362c',leaf='#215749',sheet='#ead09a'
   box(6,40,628,404,'#49302a')
   box(14,49,612,386,sheet,sep)
   for(let y=74;y<424;y+=28){rect(24,y,4,10,sep);rect(17,y+2,12,4,'#fff2ce')}
   text('객주 거래첩',40,67,red,22)
   groups.forEach(([title],a)=>{
    btn(title,()=>guildBook(a,0,ret),39,106+a*43,135,37)
    if(a===i)rect(39,108+a*43,5,33,'#ec9542')
   })
   rect(185,64,2,259,sep)
   Folio.portrait(g,[4,5,6,2,7][i],200,65,1)
   text(name+' · '+place,283,72,red,20)
   text('납품 '+runs+'회   단골 수당 +'+Math.min(3,Math.floor(runs/2))*4+'냥',284,102,leaf)
   text(line,200,171,ink,16,'left',409)
   rect(200,194,405,2,sep)
   text(C[from].name+' → '+C[to].name+'   '+k+' '+n+'짐',200,201,red,20)
   text('매입 증표 '+lots.length+'/'+n+'   현재 시세 '+price+' + 수당 '+bonus+' = '+total+'냥',200,228,ink,16,'left',407)
   text('장날 수당 +'+(i===4?16:8)+'냥'+(V.fair(s,to)?' 포함':' 별도')+'   두 번 납품마다 단골 수당 상승',200,251,leaf,16,'left',405)
   rect(200,275,405,1,sep)
   text(C[dest].name+' '+(here?'현재 위치':eta+'일 거리')+'   '+(s.day+eta+1)+'일 기준 '+(wait?'다음 장까지 '+wait+'일':'장날'),200,285,ink,16,'left',405)
   btn('다른 의뢰 '+(j+1)+'/2',()=>guildBook(i,1-j,ret),38,333,176,36)
   btn(here?(ready?'객주 납품':'장터에서 사기'):C[dest].name+' 길 찾기',()=>here?(ready?V.deliverGuild(s,i,j):market()):planRoute(dest,again),218,333,199,36)
   btn('여각 · 장날표',()=>guestHouse(again),421,333,182,36)
   text('지정 장터에서 직접 산 짐만 받습니다. 대금은 납품 당일에 정합니다.',40,390,ink,16,'left',560)
   footer('Esc 돌아가기',ret)
  },ret)
 }
 function guestHouse(ret,label='거래첩'){
  const p=s.port,near=[p,...routes(p).map(r=>r[0])]
  panel(()=>{
   box(8,42,624,400)
   text(C[p].name+' 여각  /  닷새 장날표',28,59,gold,21)
   text('고을         거리',30,101,aqua)
   for(let j=0;j<5;j++)text(s.day+j+1+'일',263+j*74,101,aqua,16,'center')
   near.forEach((q,i)=>{
    const y=130+i*26
    rect(25,y-4,589,24,i%2?navy:ink)
    text(C[q].name,31,y);text(i?V.itinerary(s,q).cost+'일':'여기',138,y)
    for(let j=0;j<5;j++)text(V.untilFair(s,q,j)?'·':'장',263+j*74,y,gold,16,'center')
   })
   const wait=V.untilFair(s)||5
   text('숙박 하루 2냥 · 도시락 둘 제공   /   생선과 운송 기한을 살피세요.',28,312,aqua,16,'left',584)
   const stay=d=>spend(2*d,()=>{advance(s,d);s.food+=2*d;return note(s,'여각 '+d+'박 · 식량 +'+d*2)})
   btn('하룻밤',()=>stay(1),24,346,177,35)
   btn('다음 장까지 '+wait+'박',()=>stay(wait),204,346,226,35)
   btn('창고 · 위탁',store,433,346,180,35)
   btn('운송장',()=>jobs(()=>guestHouse(ret,label)),24,387,177,35)
   btn('장터로',market,204,387,226,35)
   btn(label,ret,433,387,180,35)
   footer('Esc '+label,ret)
  },ret)
 }
 function investment(ret=town){
  panel(()=>{
   const d=V.development(s),p=s.port,c=C[p],land=V.land(p,p)
   const names=[s.company||'내 상단',...V.firms.map(f=>f[0])]
   box(8,42,624,400)
   text(c.name+'  /  고을 투자',24,55,gold,21)
   text(['미개발','하역장','상단 깃발','대형 창고'][d.tier]+'  '+d.tier+'단계',608,59,aqua,16,'right')
   const city=Lanes.plan(p)
   A.town(t,city,{x:160,y:211},[{x:320,y:354,i:0,state:s,dir:1,facing:1}],V.season(s),1,[],'한낮',d,s.day)
   g.imageSmoothingEnabled=false
   g.drawImage(A.c,10,86,300,88,20,83,600,132)
   text('투자 '+d.total+'냥'+(d.tier<3?'  /  다음 단계 '+V.stages[d.tier+1]+'냥':'  /  최고 단계'),24,227,gold)
   text('기본 재고 '+d.stock+'   하루 보충 '+d.output,610,227,aqua,16,'right')
   d.funds.forEach((value,i)=>{
    const y=256+i*21,col=i?V.firms[i-1][4]:aqua
    text(names[i],25,y,col,16,'left',131)
    rect(164,y+2,236,11,ink)
    if(value)rect(164,y+2,Math.round(236*value/d.total),11,col)
    text(value+'냥',494,y,paper,16,'right')
    if(d.leader===i)text('주도 상단',609,y,gold,16,'right')
   })
   text('단독 1위는 장터 매입가 5% 할인 · 투자금은 돌려받지 못합니다.',25,365,paper,16,'left',580)
   ;[30,60,90].forEach((n,i)=>btn(n+'냥 투자',()=>V.invest(s,n),22+149*i,391,144,36))
   btn('돌아가기',ret,469,391,144,36)
   footer('Esc  돌아가기',ret)
  },ret)
 }
 function waterways(page=0){
  const groups=[
   ['남한강','뚝섬 → 두물머리 → 여주 → 흥원창 → 가흥창','섬강 어귀의 흥원창과 충주 가흥창에서 세곡을 실어 내렸다.',[1,52,53,54,55]],
   ['북한강','두물머리 → 춘천','북한강과 소양강이 만나는 우두벌에 소양강창이 있었다.',[52,56]],
   ['금강','군산 → 강경 → 부여 → 공주','강경에서 젓갈과 소금을 싣고 백마강을 따라 공주로 오른다.',[6,8,57,58]],
   ['낙동강','부산포 → 구포 → 삼랑진','구포 감동창과 밀양 삼랑창은 시대에 따라 역할이 달라졌다.',[14,59,60]],
   ['아산만과 안성천','제물포 → 공세곶 → 군물진 → 안성장','군물진에서 배를 내려 안성장까지 육로로 간다.',[36,61,62,63]],
   ['영산강','목포진 → 영산포','나주의 영산창은 1512년에 폐지되어 법성포창에 통합됐다.',[38,10]]
  ]
  const [name,path,info,ids]=groups[page],ret=()=>waterways(page)
  menu(()=>name+' 물길  /  '+(page+1)+' · '+groups.length,()=>[path,info,'목적지를 고르면 현재 위치에서 가는 길을 안내합니다.'],()=>[
   ...ids.map(p=>[C[p].name+(p===s.port?'  ·  현 위치':''),()=>p===s.port?chart():planRoute(p,ret)]),
   ['다음 물길',()=>waterways((page+1)%groups.length)],['앞 물길',()=>waterways((page+groups.length-1)%groups.length)],['거리로',town]
  ],town)
 }

 function market(){
  const p=s.port,c=C[p],l=s.local[p]
  let selling=false,start=0
  panel(()=>{
   let items=selling?[...new Set(s.hold.map(o=>o.k))]:c.sell
   const first=p===0&&s.first===0||p===2&&s.first===2
   box(8,42,624,398)
   text(c.name+' 장터  /  '+(selling?'내 짐 팔기':'물건 사기'),26,57,gold,22)
   text('이 고을 수요   '+c.buy.join(' · '),26,92,aqua,16,'left',581)
   text('품목           보유      재고      매입가    판매가       부피',26,125)
   if(!items.length)text('팔 짐이 없습니다.',28,185)
   if([4,14].includes(p)&&!l.permit&&!selling)text('비단과 구리는 중개소 허가가 필요합니다.',28,275,gold)
   items.slice(start,start+5).forEach((k,i)=>{
    let y=150+i*37
    btn(k+(selling&&V.competitors(s,k).length?' 경쟁':V.exclusive(s,p,k)?' 독점':''),()=>amount(k,!selling),25,y,145,34)
    ;[has(s.hold,k),l.stock[k]??'—',V.quote(s,p,k,true)||'—',V.quote(s,p,k,false),G[k][1]+'칸'].forEach((v,j)=>text(v,191+j*92,y+10,j===3?gold:paper))
   })
   if(first)btn(s.first?'첫 계약 · 삿자리 2짐 30냥':'첫 계약 · 무명 3짐 30냥',()=>{
    let k=s.first?'삿자리':'무명',n=s.first?2:3
    if(s.money<30||load(s.hold)+n>capacity(s))return '30냥과 빈 선창을 준비하세요.'
    s.money-=30;s.first++;for(let i=0;i<n;i++)s.hold.push(item(s,k,30/n))
    town();return note(s,k+' 구매 · '+hint())
   },24,346,310,36)
   if(items.length>5)btn('다음',()=>{start=start+5<items.length?start+5:0},350,346,150)
   btn(selling?'사기':'팔기',()=>{selling=!selling;start=cursor=0},24,393,159,34)
   btn('시세 수첩',()=>prices(market),188,393,190,34)
   btn('거리로',town,385,393,191,34)
   btn('상단 동향',()=>exchange(market,true),454,51,150,34,false)
   footer('Esc  거리로',town)
  })
 }
 function prices(ret,p=s.port){
  menu(()=> C[p].name+'  /  오늘의 매입가',()=>[C[p].buy.filter(k=>k!=='귤').map(k=>k+' '+V.quote(s,p,k,false)).join('  '),'파는 물건  '+C[p].sell.map(k=>k+' '+V.quote(s,p,k,true)).join('  '),C[p].desc],()=>[['다음 고을',()=>{p=(p+1)%C.length}],['앞 고을',()=>{p=(p+C.length-1)%C.length}],['닫기',ret]],ret)
 }
 function amount(k,buy){
  const rivals=buy?[]:V.competitors(s,k)
  let n=1
  menu(()=>k+(buy?' 매입':' 판매')+'   '+n+'짐   '+V.bill(s,k,buy,n)+'냥',()=>[
   '부피 '+G[k][1]*n+'칸 · 선창 여유 '+(capacity(s)-load(s.hold))+'칸 · 보유 '+has(s.hold,k)+'짐',
   '찾는 고을  '+C.filter(c=>c.buy.includes(k)).map(c=>c.name).join(' · '),rivals.length?'선점 시 내 판매액 −10% · 상대 −25% · 우호도 −5 · 신용 +1':k==='생선'?'사흘 뒤 상합니다.': '한 짐씩 변하는 시세가 견적에 반영됩니다.'],()=>[
   ['거래 확정',()=>{const m=V.trade(s,k,buy,n);market();return m}],['한 짐 더',()=>{n=Math.min(40,n+1)}],['한 짐 덜',()=>{n=Math.max(1,n-1)}],['취소',market],...(rivals.length?[['선점 판매 '+Math.floor(V.bill(s,k,false,n)*.9)+'냥',()=>{
    const m=V.trade(s,k,false,n,true);market();return m
   }]]:[])],market)
 }
 function spend(cost,f){if(s.money<cost)return '돈이 모자랍니다.';s.money-=cost;return f()}
 function broker(){
  const p=s.port,c=C[p],l=s.local[p]
  menu(()=>(host(p))+'의 객주',()=>[hint(),l.level<2?(c.voices||Harbor.voices[p])[l.level]: '이 고을은 당신을 기억합니다.',l.level<2?'부탁할 물건  '+c.buy[l.level]+' 한 짐':c.desc],()=>{
   let list=[]
   if(p===2&&s.first===1||p===0&&s.first===3){
    let k=p?'무명':'삿자리',n=p?3:2,v=p?45:44
    list.push(['첫 납품  '+k+'  +'+v+'냥',()=>{
     if(!take(s.hold,k,n).length)return k+' '+n+'짐이 필요합니다.'
     s.money+=v;s.first++;s.rep++;s.profit+=v-30;town();return note(s,'납품 완료 · '+hint())
    }])
   }
   if(l.level<2){
    let k=c.buy[l.level],v=G[k][0]*2+8
    list.push([c.events[l.level]+'  +'+v+'냥',()=>{
     if(!take(s.hold,k).length)return k+' 한 짐이 필요합니다.'
     s.money+=v;s.rep+=2;l.level++;return note(s,c.events[l.level-1]+' 해결 · 신용 +2')
    }])
   }
   let i=V.arcs.findIndex((a,i)=>a[s.arcs[i]+1]?.[0]===p)
   if(i>=0)list.push([V.arcs[i][0],()=>arc(i)])
   list.push(['운송 계약',contract],['회계소',bank],['상단 지점',branch],['고을별 위기',()=>arcBook(broker)],['거리로',town],['거래첩 · 여각',()=>guildBook(null,0,broker)])
   return list
  })
 }
 function arc(i){
  let a=V.arcs[i],step=a[s.arcs[i]+1]
  function done(){
   s.arcs[i]++;s.rep+=3;s.money+=30
   if(s.arcs[i]===2){s.money+=85;s.bonus++}
   broker();return note(s,a[0]+(s.arcs[i]===2?' 해결! 선창 +1':' · 다음 소식은 장부에서 확인하세요.'))
  }
  menu(()=>a[0],()=>[step[2],'납품 또는 비용 지원 · 보상 30냥과 신용 3','두 고을을 도우면 추가 85냥과 선창 한 칸을 받습니다.'],()=>[
   [step[1]+' 전달',()=>take(s.hold,step[1]).length?done():'물건이 필요합니다.'],['지원금 65냥',()=>spend(65,done)]],broker)
 }
 function contract(){
  const p=s.port
  menu(()=> '운송 계약',()=>[s.order?hint():'목적지에서 필요한 물건을 구해 객주로 전하세요.','물건은 직접 마련합니다. 지각하면 신용 1을 잃습니다.'],()=>{
   if(s.order){
    const o=s.order
    return [['전달  +'+o.pay+'냥',()=>{
     if(p!==o.to||(o.n&&!take(s.hold,o.k,o.n).length))return '목적지와 짐을 확인하시오.'
     s.money+=o.pay;s.order=null;s.rep+=2;s.deliveries++;broker();return note(s,'운송 완료 +'+o.pay+'냥')
    }],['포기',()=>{s.order=null;broker()}]]
   }
   return routes(p).map(([to,d])=>{
    let k=C[p].sell.find(k=>C[to].buy.includes(k))||C[p].sell[0],pay=G[k][0]*3+12+d*3
    return [C[to].name+' '+k+' 2짐 +'+pay+'냥',()=>{s.order={k,n:2,to,due:s.day+d+5,pay};town()}]
   })
  },broker)
 }
 function bank(){
  menu(()=> '회계소',()=>['맡긴 돈 '+s.deposit+'냥   빚 '+s.debt+'냥','매 30일마다 이자 5%가 붙습니다.'],()=>[
   ['50냥 예금',()=>spend(50,()=>{s.deposit+=50})],['50냥 찾기',()=>{if(!s.deposit)return '예금이 없습니다.';s.deposit-=50;s.money+=50}],
   ['100냥 대부',()=>{if(s.debt)return '먼저 빚을 갚으시오.';s.debt=100;s.money+=100}],['빚 전액 갚기',()=>spend(s.debt,()=>{s.debt=0})]],broker)
 }
 function lines(ret=town){
  const runs=s.runs||[0,0,0]
  menu(()=> '정기 운항  /  선장 명부',()=>V.masters.map((name,i)=>{
   const j=s.lines?.[i]
   return name+' '+runs[i]+'회  '+(j?C[j.base].name+' → '+C[j.to].name+'  '+j.k+'  '+(j.revenue==null?'운송':'귀환')+' '+(j.due-s.day)+'일'+(j.stop?' · 종료 예정':''):'대기 중')
  }),()=>[...V.masters.map((name,i)=>[name+'  ·  숙련 '+Math.min(5,Math.floor(runs[i]/3)),()=>{
   const j=s.lines?.[i]
   if(!j)return choose(i)
   menu(()=> name+'의 정기선',()=>[C[j.base].name+' → '+C[j.to].name+'  '+j.k+' 두 짐  /  원가와 운임 '+j.cost+'냥',
    j.revenue==null?'출발 당시 예상 순익 '+j.expected+'냥':'판매 완료 · 귀환 시 '+j.revenue+'냥 입금','귀항할 때 자동으로 다음 두 짐을 삽니다.'],()=>[
    [j.stop?'자동 운항 재개':'이번 왕복 후 중지',()=>{j.stop=!j.stop;lines(ret)}],['명부로',()=>lines(ret)]],()=>lines(ret))
  }]),['돌아가기',ret]],ret)
  function choose(i,page=0){
   const p=s.port
   if(!s.branches.includes(p))return '이 고을 객주에서 지점을 연 뒤 선장을 선택하세요.'
   const options=C[p].sell.filter(k=>k!=='생선').flatMap(k=>C.flatMap((c,to)=>to!==p&&c.buy.includes(k)?[V.quoteLine(s,p,to,k,i)]:[])).filter(o=>!o.border).sort((a,b)=>b.expected-a.expected)
   menu(()=> V.masters[i]+'  /  '+C[p].name+' 지점 출발',()=>[
    '두 짐씩 반복 운송합니다. 시세와 자금에 따라 귀환 후 멈출 수 있습니다.',
    '왕복 3회마다 운임 1냥 절약 · 최고 5단계. 생선은 제외합니다.',
    '행선지 · 상품 · 왕복 일수 · 선불 비용 · 예상 순익'
   ],()=>[...options.slice(page,page+6).map(o=>[C[o.to].name+' '+o.k+' '+o.days*2+'일 '+o.cost+'냥 '+(o.expected>=0?'+':'')+o.expected,()=>{
    const m=V.assign(s,p,o.to,o.k,i)
    if(s.lines?.[i])lines(ret)
    return m
   }]),...(options.length>6?[['다음 쪽',()=>choose(i,page+6<options.length?page+6:0)]]:[]),['명부로',()=>lines(ret)]],()=>lines(ret))
  }
 }

 function branch(){
  const p=s.port
  menu(()=> '상단 운영',()=>['지점  '+(s.branches.map(i=>C[i].name).join(' · ')||'없음')+'   신용 '+s.rep,'신용 3부터 개설 가능 · 현지 지점에 왕복 운항을 맡깁니다.','한 번에 한 척씩, 서기를 고용하면 수익이 늘어납니다.'],()=>s.branches.includes(p)?
   [...routes(p).filter(([q])=>!V.crossing(p,q)).map(([to,d])=>[C[to].name+' 왕복 '+d*2+'일 / 40냥',()=>{
    if(s.jobs.some(j=>j.base===p))return '선장이 아직 돌아오지 않았소.'
    return spend(40,()=>{s.jobs.push({base:p,to:p,due:s.day+d*2,pay:48+d*3+(s.crew.includes(2)?6:0),cost:40});return note(s,'위탁선 출발')})
   }]),['정기 운항 L',()=>lines(branch)]]:[['지점 열기 120냥',()=>s.rep<3?'신용이 부족합니다.':spend(120,()=>{s.branches.push(p);return note(s,C[p].name+' 지점 개설')})]],room===4?town:broker)
 }
 function fieldBook(i=0,ret=town){
  const n=V.sites.length,site=V.sites[i],[a,b,,name,type,clue]=site
  const seen=V.known(s,i),found=s.discoveries?.[i],total=V.finds(s),score=V.fame(s)
  const title=total===n?'대탐험가':score>=60?'해도 장인':score>=30?'길잡이':'견습 탐험가'
  const here=s.port===a||s.port===b,home=here?s.port:a,dest=home===a?b:a
  const again=()=>fieldBook(i,ret)
  function pin(){
   chart()
   const [x,y]=V.sitePoint(i)
   view.cx=x;view.cy=y;view.site=i
   const length=Pilot.length(Pilot.path(a,b))
   while(view.level<10&&length*view.z<205)Nautical.zoom(view,1)
   while(view.level>0&&length*view.z>360)Nautical.zoom(view,-1)
   back=again
  }
  panel(()=>{
   const brown='#593324',rust='#983528',green='#225958'
   box(8,42,624,400,'#573126')
   box(16,49,608,385,'#ebd3a1','#987247')
   text('발견물 도감',36,66,rust,23)
   text(title+'   명성 '+score+'   발견 '+total+'/'+n,600,70,green,16,'right')
   rect(35,97,567,2,'#875b36')
   for(let k=0;k<n;k++){
    const y=111+k*25
    if(k===i)rect(32,y-3,172,23,brown)
    const label=s.discoveries?.[k]?V.sites[k][3]:V.known(s,k)?V.sites[k][4]+' 단서':'미답사'
    text((k+1+'').padStart(2,'0')+' '+label,40,y,k===i?paper:V.known(s,k)?green:'#846a50',16,'left',161)
    zone(30,y-4,176,25,()=>fieldBook(k,ret))
   }
   rect(212,108,1,248,'#96724d')
   text(seen?name+'  /  '+type:'아직 빈 장입니다',229,114,rust,20,'left',369)
   if(seen){
    text(C[a].name+' ↔ '+C[b].name+'   양방향 탐사',229,150,green)
    const end=clue.length>22?clue.lastIndexOf(' ',21):clue.length
    text(clue.slice(0,end),229,184,brown,16,'left',369)
    text(clue.slice(end).trim(),229,206,brown,16,'left',369)
    text(found?site[8]:'해도에 붉은 깃발을 꽂았습니다.',229,246,rust,18)
    text(found?(found.day+1)+'일 발견  ·  명성 +'+found.points:'표시된 구간을 항해하면 탐사할 수 있습니다.',229,278,brown,16,'left',368)
   }else{
    text('주막에서 7번으로 단서를 들으세요.',230,161,brown)
    text('이 고을에서 갈 수 있는 곳부터 알려 줍니다.',230,192,brown,16,'left',367)
   }
   text(total>=3?'보물지도 완성  ·  10번 장을 확인하세요.':'보물지도 조각   '+total+' / 3',229,328,green)
   btn('이전',()=>fieldBook((i+n-1)%n,ret),28,378,106,38)
   btn('다음',()=>fieldBook((i+1)%n,ret),136,378,106,38)
   if(seen&&!s.trip){
    btn(i===n-1?'보물지도':'해도 보기',pin,245,378,144,38)
    btn(here?C[dest].name+'행 예약':C[home].name+' 길 찾기',()=>here?booking(dest):planRoute(home,again),392,378,216,38)
   }else btn('돌아가기',ret,392,378,216,38)
   footer('Esc 돌아가기',ret)
  },ret)
 }
 function landing(){
  const v=s.trip,i=v.landing,o=V.sites[i]
  const leave=()=>{v.event='';sail()}
  const inspect=k=>{v.spot=k;return V.searchSite(s,k)}
  panel(()=>{
   const found=s.discoveries?.[i]
   A.shoreVisit(t,i,v.spot??1,!!found,s);blit()
   box(8,302,624,143)
   text(o[3]+'  /  '+o[4],25,314,gold,20)
   text('탐험 명성 '+V.fame(s),609,317,aqua,16,'right')
   text(found?o[8]+' 발견 · '+v.reward:o[5],25,350,paper,16,'left',590)
   if(found){
    btn('항해 계속',leave,27,390,282,39)
    btn('도감 보기',()=>fieldBook(i,landing),319,390,286,39)
   }else o[6].forEach((title,k)=>{
    const x=110+k*210
    box(x-13,221,26,23,ink,gold);text(k+1,x,224,gold,16,'center')
    zone(x-58,170,116,119,()=>inspect(k),k)
    btn((v.searched&1<<k?'빈 곳 · ':'')+title,()=>inspect(k),18+k*202,390,196,39)
   })
   footer(found?'Esc 항해':'Esc 지나가기',leave)
  },leave)
 }
 function inn(){
  let p=s.port
  menu(()=>C[p].name+' 주막',()=>[host(p)+'  “'+C[p].desc+'”','오늘의 일당 12냥 · 숙박이나 품팔이는 하루가 갑니다.',s.injury?'부상 중 · 치료 전까지 느리게 움직입니다.':'요즘 찾는 물건  '+C[p].buy.join(' · ')],()=>[
   ['품팔이  +12냥',()=>{advance(s);s.money+=12;return note(s,'품삯 +12냥')}],['하룻밤  2냥',()=>spend(2,()=>{advance(s);s.food+=2;return '하루가 지나고 도시락 두 개를 받았다.'})],
   ['동료 모집',hire],['의원  5냥',()=>s.injury?spend(5,()=>{s.injury=0;return '상처가 나았습니다.'}):'건강합니다.'],['시세 묻기',()=>prices(inn)],['거리로',town],['탐험 단서 듣기',()=>fieldBook(V.rumor(s),inn)],['발견물 도감 X',()=>fieldBook(0,inn)]])
 }
 function hire(){
  panel(()=>{
   box(8,42,624,399)
   text(C[s.port].name+' 주막  /  동료 모집',30,61,gold,22)
   text('계약금 20냥    항해·이동일당 1냥',610,65,aqua,16,'right')
   const chosen=hover??cursor
   crew.forEach((job,i)=>{
    const x=26+148*i,on=chosen===i,inCrew=s.crew.includes(i)
    const pick=()=>mate(i)
    buttons.push(pick);zone(x,102,142,208,pick,i)
    box(x,102,142,208,on?'#683629':ink,on?gold:'#966843')
    Folio.portrait(g,12+i,x+20,111,1.5,on)
    text(V.mates[i][0]+'  '+job,x+71,266,paper,16,'center')
    text(inCrew?'승선 중':'모집 중',x+71,286,inCrew?aqua:gold,16,'center')
   })
   const i=chosen<4?chosen:0
   text(V.mates[i][1],32,329,paper)
   text('항해 경력 '+(s.seaDays?.[i]||0)+'일  ·  '+V.mates[i][2],32,355,aqua,16,'left',571)
   text('초상 선택  /  승선과 하선',32,398,gold)
   btn('주막으로',inn,448,389,157,34,false)
   footer('Esc  주막',inn)
  },inn)
 }
 function mate(i){
  const [name,ability,bonus]=V.mates[i],on=s.crew.includes(i)
  menu(()=>name+'  /  '+crew[i]+'  ·  '+['초행','경험자','숙련자'][V.rank(s,i)],()=>[
   ability,'해상 3일과 8일에 승급  ·  누적 '+(s.seaDays?.[i]||0)+'일',bonus
  ],()=>[[on?'하선  ·  경력 유지':'승선  ·  계약금 20냥',()=>{
   if(!on&&s.money<20)return '계약금 20냥이 필요합니다.'
   if(on){s.crew=s.crew.filter(n=>n!==i);note(s,name+' 하선')}
   else V.recruit(s,i)
   hire();cursor=i
  }],['동료 명부',hire]],hire,12+i)
 }
 function exchange(ret=town,local=false){
  panel(()=>{
   const values=V.shares(s,local?s.port:null),total=values.reduce((a,b)=>a+b,0)
   box(8,42,624,400)
   text('상단 동향  /  '+(local?C[s.port].name:'동아시아'),26,57,gold,21)
   text('최근 30일  ·  장터 및 정기선 판매액',610,62,aqua,16,'right')
   const row=(i,label,y,color)=>{
    const ratio=total?values[i]/total:0
    text(label,25,y,paper,16,'left',144)
    rect(178,y+2,230,12,ink);rect(178,y+2,Math.round(230*ratio),12,color)
    text(total?(100*ratio).toFixed(1)+'%':'—',487,y,color,16,'right')
    text(values[i]+'냥',610,y,paper,16,'right',112)
   }
   row(0,s.company||'내 상단',96,aqua)
   V.firms.forEach(([name,owner,base,limit,color],i)=>{
    const f=s.rivals[i],j=f.load,y=128+i*64
    const pick=()=>firm(i,ret,local),on=(hover??cursor)===i
    buttons.push(pick);zone(17,y-6,606,60,pick,i)
    rect(18,y-5,603,57,on?'#613629':'#142338')
    row(i+1,(i+1)+' '+name,y+3,color)
    text(j?C[f.port].name+' → '+C[j.to].name+'   '+(j.n?j.k+' '+j.n+'짐':'빈 배')+'   '+(j.cut?'선점됨':(j.due-s.day)+'일 후 도착'):C[f.port].name+'  ·  다음 거래 준비',28,y+28,color,16,'left',384)
    text(V.size(f)+'척   우호도 '+V.favor(f),606,y+28,paper,16,'right',176)
   })
   btn(local?'동아시아 전체':'이 고을 점유율',()=>exchange(ret,!local),24,389,230,36)
   btn('판매 기록',()=>receipts(ret,local),266,389,169,36)
   btn('돌아가기',ret,446,389,164,36)
   footer('Esc  뒤로',ret)
  },ret)
 }
 function firm(i,ret,local){
  const [name,owner]=V.firms[i],f=s.rivals[i],j=f.load,l=f.last
  const back=()=>exchange(ret,local)
  menu(()=>name+'  /  '+owner+'  ·  '+V.vessels[i][0],()=>[
   '우호도 '+V.favor(f)+'  ·  선단 '+V.size(f)+'척  ·  보유 '+f.cash+'냥  ·  순익 '+f.profit+'냥  ·  판매 '+f.runs+'회',
   j?C[f.port].name+' → '+C[j.to].name+'  '+(j.k||'빈 배')+'  '+j.n+'짐   매입·운임 '+j.cost+'냥   '+(j.due+1)+'일 도착':C[f.port].name+'에서 장을 살피는 중',
   l?'직전 운송  '+C[l.to].name+'  '+(l.k||'빈 배')+'  순익 '+l.net+'냥':j?'첫 운송 중입니다.':'첫 운송을 준비하고 있습니다.'
  ],()=>[['행선지 시세',()=>prices(()=>firm(i,ret,local),j?.to??f.port)],['상단 동향',back],['선박 위치 · 항로',()=>track(i,back)],['교섭 · 계약',()=>relations(i,()=>firm(i,ret,local))]],back,16+i)
 }
 function relations(i,ret){
  const [name,owner,,,color]=V.firms[i],f=s.rivals[i],fees=V.terms
  const ports=[s.port,...routes(s.port).map(([q])=>q)].filter(p=>V.demand(p).length)
  let city=0,good=0
  panel(()=>{
   const p=ports[city],items=V.demand(p),k=items[good],right=V.license(s)
   const partner=s.trip?.partner??s.pilotPartner
   box(8,42,624,398)
   Folio.portrait(g,16+i,25,58,1.5,true)
   text(name+'  /  '+owner,145,62,color,21)
   text(V.vessels[i][0]+' · 선단 '+V.size(f)+'척   보유 '+f.cash+'냥   누적 순익 '+f.profit+'냥',145,94,paper,16,'left',454)
   text('우호도 '+V.favor(f),145,124,gold)
   rect(267,124,331,15,ink)
   for(let j=0;j<20;j++)rect(270+j*16,127,14,9,j<V.favor(f)/5?color:'#354d61')
   text('해상 매입 +5    선물 +10    호송 완수 +10    선점 판매 −5',145,153,aqua,16,'left',456)
   text(partner==null?'우호도 10부터 · 다음 항해에 호위선 합류, 선체 마모 방지':V.firms[partner][0]+(s.trip?.partner!=null?' 공동 호송 중':' 공동 호송 예약 완료'),145,182,paper,16,'left',460)
   rect(24,217,589,1,'#966843')
   text('독점 계약',25,231,gold,18)
   if(right){
    text(V.firms[right.i][0]+'  /  '+C[right.port].name+'  '+right.k+'  ·  '+(right.until-s.day)+'일 남음',148,232,color)
   }else text(C[p].name+'  /  '+k+'    현재 판매가 '+V.quote(s,p,k,false)+'냥',148,232,paper)
   text('우호도 20 · '+fees.duration+'일간 판매가 20% 할증, 다른 상단의 신규 출하 차단',25,263,aqua,16,'left',585)
   text(s.trip?'항해 중에는 계약을 맺을 수 없습니다.':right?'계약 전에 출발한 물량은 예정대로 도착합니다.':'현재 고을 또는 인접 고을의 수요품을 고르세요. 선물은 하루 한 번입니다.',25,288,paper,16,'left',585)
   btn('선물  '+fees.gift+'냥',()=>V.pact(s,i,'gift'),24,321,188,42)
   btn('공동 호송  '+fees.escort+'냥',()=>V.pact(s,i,'escort'),220,321,194,42)
   btn('계약 체결  '+fees.rights+'냥',()=>V.pact(s,i,'rights',p,k),422,321,190,42)
   btn('고을 변경',()=>{if(right)return '독점 계약 기간 중입니다.';city=(city+1)%ports.length;good=0},24,374,188,42)
   btn('품목 변경',()=>{if(right)return '독점 계약 기간 중입니다.';good=(good+1)%items.length},220,374,194,42)
   btn('돌아가기',ret,422,374,190,42)
   footer('Esc  돌아가기',ret)
  },ret)
 }

 function receipts(ret,local,page=0){
  const rows=(s.salesBook||[]).filter(r=>!local||r.p===s.port).slice().reverse(),back=()=>exchange(ret,local)
  menu(()=> '판매 기록  /  '+(local?C[s.port].name:'동아시아')+'  '+(page+1)+'쪽',()=>rows.length?rows.slice(page*3,page*3+3).map(r=>
   (r.day+1)+'일  '+(r.owner?V.firms[r.owner-1][0]:'내 상단')+'  '+C[r.p].name+'  '+r.k+' '+r.n+'짐  '+r.value+'냥'
  ):['최근 30일 동안 판매 기록이 없습니다.'],()=>[
   ['다음 쪽',()=>receipts(ret,local,(page+1)*3<rows.length?page+1:0)],['상단 동향',back]
  ],back)
 }
 function store(){
  let l=s.local[s.port]
  menu(()=>C[s.port].name+' 창고',()=>['보관 '+l.store.length+'짐   '+(l.work?l.work.k+' 작업 중 · '+(l.work.due+1)+'일 완료':''),'다른 고을로 보낸 짐은 그곳 창고에서 찾으세요.'],()=>[
   ['한 짐 맡기기',()=>select(s.hold,o=>{l.store.push(take(s.hold,o.k)[0]);return '맡겼습니다.'})],
   ['한 짐 찾기',()=>select(l.store,o=>{if(load(s.hold)+G[o.k][1]>capacity(s))return '선창이 가득 찼습니다.';s.hold.push(take(l.store,o.k)[0]);return '찾았습니다.'})],
   ['탁송  3냥',()=>select(s.hold,o=>menu(()=>o.k+' 탁송',()=>['도착지 창고에 한 짐을 보냅니다.'],()=>routes(s.port).filter(([q])=>!V.crossing(s.port,q)).map(([to,d])=>[C[to].name+' '+d+'일',()=>spend(3,()=>{s.jobs.push({to,due:s.day+d,goods:take(s.hold,o.k)});store();return '탁송을 맡겼습니다.'})]),store))],
   ['위탁 판매',()=>select(s.hold,o=>{take(s.hold,o.k);s.jobs.push({to:s.port,due:s.day+3,pay:Math.ceil(V.quote(s,s.port,o.k,false)*1.2),cost:o.c});return '사흘 뒤 정산합니다.'})],['운송장',()=>jobs(store)],['거리로',town]])
  function select(a,fn){
   if(!a.length)return '짐이 비어 있습니다.'
   let j=0,ks=[...new Set(a.map(o=>o.k))]
   menu(()=> '짐 선택',()=>['종류를 선택하면 한 짐이 이동합니다.'],()=>[...ks.slice(j,j+6).map(k=>[k+' '+has(a,k)+'짐',()=>{const o=a.find(o=>o.k===k);store();return fn(o)}]),['다음',()=>{j=j+6<ks.length?j+6:0}]],store)
  }
 }
 function special(){
  const p=s.port,c=C[p],r=V.recipes[p],l=s.local[p]
  if(c.xy||c.coastal||c.river){
   const k=c.buy[2],pay=G[k][0]*2+6
   return menu(()=>c.name+'  /  '+c.shop,()=>[c.desc,'상단 주문  '+k+' 한 짐  '+pay+'냥 · 하루 한 번','객주 일감 '+l.level+'/2  ·  국외 지점 '+s.branches.filter(i=>i>=16&&i<36||i>=47&&i<=51).length+'곳'],()=>[
    ['주문 납품',()=>{
     if(l.last===s.day)return '오늘 주문은 마감됐습니다.'
     if(!take(s.hold,k).length)return k+' 한 짐을 구해 오세요.'
     l.last=s.day;s.money+=pay;s.deliveries++;s.rep++
     return note(s,c.name+' '+c.shop+' 납품 +'+pay+'냥')
    }],['상단 지점',branch],['시세 수첩',()=>prices(special)],['객주',broker],['거리로',town]])
  }
  if(!p)return branch()
  if(r)return menu(()=>c.shop,()=>[r[0].join(' + ')+' → '+r[1]+' '+r[2]+'짐   '+r[3]+'일 소요',l.work?'작업 중 · '+(l.work.due+1)+'일 완료':'완성품은 이 고을 창고로 보냅니다.'],()=>[['맡기기  2냥',()=>V.craft(s)],['창고로',store]])
  const offers={
   3:['인삼 감정', '인삼',103],4:['국경 중개','먹',32],6:['관곡 검량','쌀',22],7:['베 예약','모시',0],10:['나룻짐 환적','젓갈',42],11:['겨울 진상','귤',0],13:['선단 공급','콩',19],14:['역관 중개','비단',126],15:['덕장 일감','명태',34]
  }
  let [name,k,v]=offers[p]
  menu(()=>c.shop,()=>[c.desc,v?k+' 한 짐을 넘기면 '+v+'냥 · 하루 한 번':p===7?'모시 한 짐을 내일 창고에서 받습니다.':'겨울에 맡아 마포 객주에 35일 안에 전달하세요.'],()=>[[name,()=>{
   if(l.last===s.day)return '오늘 일은 끝났습니다.'
   if(p===11){
    if(V.season(s)!==3||s.order)return '겨울이며 다른 계약이 없어야 합니다.'
    if(load(s.hold)>=capacity(s))return '진상 짐 한 칸을 비워 주세요.'
    s.order={to:0,k,n:0,sealed:true,pay:230,due:s.day+35};l.last=s.day;return '진상 운송장을 받았습니다.'
   }
   if(p===7)return spend(16,()=>{l.last=s.day;s.jobs.push({to:p,due:s.day+1,goods:[item(s,k,16)]});return '예약했습니다.'})
   if(!take(s.hold,k).length)return k+' 한 짐이 필요합니다.'
   l.last=s.day;s.money+=v;return note(s,name+' +'+v+'냥')
  }],...([4,14].includes(p)?[[l.permit?'거래 허가 보유':'거래 허가 15냥',()=>{
    if(l.permit)return '이미 허가를 받았습니다.'
    if(s.rep<2)return '신용 2가 필요합니다. 객주에서 일을 받아 보세요.'
    return spend(15,()=>{l.permit=true;return note(s,c.name+' 외래품 거래 허가')})
   }]]:[]),['고을 사정',broker],['거리로',town]])
 }
 function pier(){
  menu(()=>[3,4,7,16,17,18,19,63,64,65].includes(s.port)?'마방':'나루',()=>[Y.label(s)+' · 하루 품삯 '+V.wage(s)+'냥과 식량 1 사용','미리 식량을 사 두세요. 식량이나 품삯이 떨어지면 예인됩니다.',hint()],()=>[
   ['행선지 선택',chart],['식량 10일분  5냥',()=>spend(5,()=>{s.food+=10;return '보급했습니다.'})],
   ['선체 수리  10냥',()=>spend(10,()=>{s.hull=100;return '수리했습니다.'})],[V.land(s.port,s.port)?'선박 도감':'조선소',()=>V.land(s.port,s.port)?catalog('all'):yard()],
   ['시세 보기',()=>prices(pier)],['거리로',town],['선단 편성 · 모의전 F',()=>flotilla()]])
 }
 const Y=Shipyard,ships=new Image()
 ships.src='ships.png'
 function model(k,x,y,w){
  const edges=[[0,255,506,762,1022,1275,1536],[0,256,498,765,1034,1258,1536],[0,258,505,769,1025,1277,1536]]
  const row=Math.floor(k/6),col=k%6,left=edges[row][col],width=edges[row][col+1]-left
  const water=y+Math.floor(w*.83)
  rect(x,y,w,w,'#738fa6')
  for(let j=0;j<8;j++)rect(x,y+Math.floor(w*j*.105),w,Math.ceil(w*.106),['#435c85','#607aa1','#7794ae','#97b2bf','#c5c8bc','#eed1a1','#ffda98','#ffc775'][j])
  rect(x,water,w,y+w-water,'#164662')
  for(let j=0;j<50;j++)rect(x+Math.floor(A.noise(j)*(w-12)),water+Math.floor(A.noise(j+5)*w*.15),3+j%9,1,j%2?'#4887a2':'#2a637c')
  if(ships.naturalWidth){
   g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
   const top=[46,363,683][row]
   g.drawImage(ships,left,top,width,250,x,y,w,w)
   g.restore()
  }
 }
 function dock(head){
  box(6,42,628,400)
  text(head,24,60,gold,21,'left',406)
  text('기함  '+Y.label(s),609,63,aqua,16,'right',177)
 }
 function stats(k,x,y,own=false){
  const h=Fleet.types[k],has=id=>own&&V.fitted(s,id)
  const cap=own?capacity(s):capacity({...s,boat:k,equipment:[]})
  const speed=+(boats[k][2]+(has('sail')?.25:0)).toFixed(2)
  const info=[['선창',cap+'칸'],['항속','×'+speed],['화력',h.power+(has('gun')?6:0)],['장갑',h.armor+(has('armor')?3:0)],['사거리',h.range],['유지비',V.upkeep[k]+'냥/일']]
  info.forEach(([a,v],i)=>{
   const u=x+i%2*156,b=y+Math.floor(i/2)*28
   text(a,u,b,aqua);text(String(v),u+129,b,paper,16,'right')
  })
 }
 function yard(){
  if(V.land(s.port,s.port))return pier()
  panel(()=>{
   const k=s.boat,j=s.build
   dock(C[s.port].name+' 조선소')
   nav.frame(22,95,236,236);model(k,29,102,222)
   text(boats[k][0]+'   /   선체 '+s.hull+'%',280,105,gold,20)
   stats(k,280,141,true)
   text('개조 자리  '+V.equipment(s).length+' / '+Y.sizes[k],280,232,aqua)
   text(Y.rigs.filter(([id])=>V.fitted(s,id)).map(a=>a[1]).join(' · ')||'기본 선체',280,257,paper,16,'left',325)
   text(j?C[j.port].name+'  '+boats[j.kind][0]+'  '+(j.due>s.day?'완공까지 '+(j.due-s.day)+'일':'인수 가능'):'새 배를 맡기면 다른 항구에 가도 작업을 계속합니다.',280,300,gold,16,'left',332)
   const opts=[['신규 건조',()=>catalog('new')],['중고선',()=>catalog('used')],['건조 현황',progress],['선명 등록',()=>Harbor.identity(s,()=>{save();paint()},true)],['선박 개조',refit],['선단 편성',()=>flotilla(yard)],['선박 도감',()=>catalog('all')],['나루로',pier]]
   opts.forEach(([a,f],i)=>btn(a,f,20+i%4*151,348+42*(i>>2),147,38))
   footer('Esc  나루',pier)
  },pier)
 }
 function catalog(type,page=0){
  const used=type==='used',all=type==='all'
  const entries=used?Y.offers(s):(all?boats.map((_,i)=>i):Y.list(s.port)).map(kind=>({kind}))
  const pages=Math.max(1,Math.ceil(entries.length/4))
  const ret=()=>catalog(type,page)
  panel(()=>{
   dock((used?'중고선 장터':all?'선박 도감':C[s.port].name+'  /  신규 건조')+'   '+(page+1)+' / '+pages)
   const batch=entries.slice(page*4,page*4+4)
   if(!batch.length)text('매물이 없습니다. 다음 장은 '+(7-s.day%7)+'일 뒤에 열립니다.',30,180)
   if(batch.length===1){
    const {kind:k}=batch[0]
    text(boats[k][0],215,121,gold,22)
    stats(k,215,167)
    text(all?Y.ports(k):'개조 자리 '+Y.sizes[k]+'곳',215,267,aqua,16,'left',366)
   }
   batch.forEach((o,i)=>{
    const k=o.kind,x=22+i*150,on=(hover??cursor)===i
    const fn=()=>inspectBoat(o,type,ret)
    buttons.push(fn);zone(x,98,145,221,fn,i)
    box(x,98,145,221,on?'#673924':ink,on?gold:'#92603b')
    model(k,x+8,106,129)
    text((i+1)+' '+boats[k][0],x+72,244,on?paper:gold,16,'center',133)
    text((used?o.cost:Y.price(k))+'냥',x+72,268,paper,16,'center')
    text(used?'선체 '+o.hp+'%':boats[k][1]+'칸 · '+Y.days[k]+'일',x+72,291,aqua,16,'center')
   })
   text(used?'7일마다 매물 교체  ·  다음 교체까지 '+(7-s.day%7)+'일':all?'배를 고르면 건조 가능한 항구를 볼 수 있습니다.':'건조비 선불  ·  배를 인수할 때 현재 기함을 정산합니다.',24,341)
   if(pages>1){
    btn('이전 쪽',()=>catalog(type,(page+pages-1)%pages),23,387,170,35)
    btn('다음 쪽',()=>catalog(type,(page+1)%pages),202,387,170,35)
   }
   btn(V.land(s.port,s.port)?'마방으로':'조선소로',yard,422,387,189,35)
   footer('Esc  조선소',yard)
  },yard)
 }
 function inspectBoat(o,type,ret){
  const k=o.kind,used=type==='used',pickup=type==='pickup',all=type==='all'
  panel(()=>{
   dock(boats[k][0]+'  /  '+(used?'중고선':pickup?'완공':all?'건조 기술':'건조 계약'))
   nav.frame(22,94,236,236);model(k,29,101,222)
   stats(k,280,110)
   text('개조 '+Y.sizes[k]+'곳   선체 '+(o.hp??100)+'%',280,202,aqua)
   text(all?'건조 항구':used?'매물 '+o.cost+'냥':pickup?'건조비 지불 완료':'건조비 '+Y.price(k)+'냥  ·  '+Y.days[k]+'일',280,241,gold,18)
   text(all?Y.ports(k):'현재 기함 정산  +'+Y.value(s)+'냥',280,273,paper,16,'left',321)
   text(used?(o.cost>=Y.value(s)?'정산 후 지출  ':'정산 후 수령  ')+Math.abs(o.cost-Y.value(s))+'냥':all?'가격 '+Y.price(k)+'냥  ·  '+Y.days[k]+'일':'인수 시점의 선체 상태로 정산합니다.',280,303,aqua,16,'left',323)
   text(all?'현지 조선소에서만 건조 계약을 맺을 수 있습니다.':'기함 교체 시 기존 선명과 개조 장비는 승계되지 않습니다.',25,347)
   btn(all?'현지 건조 확인':used||pickup?'기함 교체 확정':'건조비 지불',()=>{
    if(!Y.local(s.port,k))return '이곳에서는 건조할 수 없습니다.'
    if(all)return inspectBoat(o,'new',ret)
    if(used||pickup){
     const result=Y.acquire(s,used?o:null)
     if(used?!Y.offers(s).some(a=>a.kind===k):!s.build)yard()
     return result
    }
    const pending=s.build,result=Y.order(s,k)
    if(!pending&&s.build)progress()
    return result
   },23,387,285,36)
   btn('돌아가기',ret,317,387,294,36);footer('Esc  뒤로',ret)
  },ret)
 }
 function progress(){
  const job=s.build
  if(!job)return '주문한 배가 없습니다.'
  const left=job.due-s.day,here=job.port===s.port
  if(left<=0&&here)return inspectBoat(job,'pickup',yard)
  panel(()=>{
   dock(C[job.port].name+'  /  '+boats[job.kind][0]+' 건조')
   nav.frame(22,94,236,236);model(17,29,101,222)
   text(left>0?'남은 기간  '+left+'일':'완공 · 주문한 항구에서 인수',280,126,gold,20)
   rect(280,170,320,14,ink);rect(280,170,320*Math.min(1,(s.day-job.start)/(job.due-job.start)),14,aqua)
   text('완공일  '+(job.due+1)+'일  ·  선불 '+job.cost+'냥',280,215)
   text('기다리면 계약 기한과 시세도 변합니다.',280,258,aqua,16,'left',323)
   text('배를 찾을 때까지 현재 기함을 이용할 수 있습니다.',26,344)
   btn(left>0?'완공일까지 기다리기':'주문한 항구 길 찾기',()=>{
    if(left>0){advance(s,left);progress()}
    else planRoute(job.port)
   },23,387,285,36)
   btn('조선소로',yard,317,387,294,36);footer('Esc  조선소',yard)
  },yard)
 }
 function deck(){
  const k=s.boat,slots=Y.sizes[k],w=82+slots*10,h=22+slots*4
  const cx=157,cy=203
  nav.frame(21,96,272,218)
  rect(28,103,258,204,'#12395a')
  for(let x=29;x<286;x+=12)rect(x,103,1,204,'#235071')
  for(let y=104;y<307;y+=12)rect(28,y,258,1,'#235071')
  text(boats[k][0]+'  /  갑판도',cx,115,paper,16,'center')
  for(let x=-w;x<=w;x++){
   const v=x/w,r=Math.round(h*(1-Math.pow(Math.abs(v),v<0?5:2.5))**.64)
   rect(cx+x,cy-r,1,r*2+1,ink)
   if(r>3)rect(cx+x,cy-r+2,1,r*2-3,V.fitted(s,'armor')?'#a3dded':'#faac51')
   if(r>6)rect(cx+x,cy-r+5,1,r*2-9,x%9?'#9c5837':'#79402e')
  }
  const color=id=>V.fitted(s,id)?'#76ffd8':'#e7c79e'
  const masts=[1,1,2,2,1,0,2,1,3,1,1,3,2,3,0,2,3][k]
  const cells=Math.ceil(boats[k][1]/12)
  for(let i=0;i<cells;i++){
   const x=cx-52+i*19
   box(x,cy-10,18,21,'#533020',color('hold'))
   rect(x+6,cy-6,2,12,color('hold'))
  }
  for(let j=0;j<masts;j++){
   const x=cx+Math.round(((j+1)/(masts+1)-.5)*w*1.6)
   rect(x-3,cy-h+7,7,h*2-14,ink);rect(x-1,cy-h+9,3,h*2-18,color('sail'))
   rect(x-5,cy-5,11,11,ink);rect(x-3,cy-3,7,7,gold)
  }
  const guns=Math.floor(Fleet.types[k].power/7)+(V.fitted(s,'gun')?1:0)
  for(const side of [-1,1])for(let j=0;j<guns;j++){
   const x=cx-w/2+j*w/guns,y=cy+side*(h-6)
   rect(x-4,y-6,9,13,ink);rect(x-2,y-5,5,11,color('gun'))
  }
  text('선미',35,cy+48,paper);text('선수',276,cy+48,paper,16,'right')
  text('장비  '+V.equipment(s).length+' / '+slots,cx,282,aqua,16,'center')
 }
 function refit(){
  panel(()=>{
   dock('선박 개조')
   deck()
   Y.rigs.forEach(([id,k,label],i)=>{
    const y=96+i*56,on=V.fitted(s,id)
    btn((on?'해체  ':'장착  ')+k,()=>Y.refit(s,id),306,y,306,30)
    text(label,318,y+33,on?aqua:paper,16,'left',290)
   })
   text('장착 '+Y.fee(s)+'냥 · 해체 무료 · 작업마다 하루가 지납니다.',24,332,gold)
   text('장착 중  '+(Y.rigs.filter(([id])=>V.fitted(s,id)).map(a=>a[1]).join(' · ')||'없음'),24,367,aqua)
   btn('조선소로',yard,414,390,199,34)
   footer('Esc  조선소',yard)
  },yard)
 }
 const nav=Nautical.renderer(g,rect,text)
 let view,seaView,seaZoom=3,drag,suppress=false
 const seaLevels=[.65,1,1.6,2.6,4,6,9,12]
 function chart(world=false){
  view=Nautical.newChart(s.port,world===true)
  if(s.trip&&world!==true){[view.cx,view.cy]=Pilot.init(s.trip).pos;view.level=5;view.z=1.15}
  change('chart');back=s.trip?sail:town
 }
 function zoom(by,x,y){
  if(mode==='chart')Nautical.zoom(view,by,x,y)
  else seaZoom=Math.max(0,Math.min(seaLevels.length-1,seaZoom+by))
  paint()
 }
 function screenPoint(e){
  const b=cv.getBoundingClientRect()
  return [(e.clientX-b.left)*640/b.width,(e.clientY-b.top)*480/b.height]
 }
 cv.addEventListener('wheel',e=>{
  if(!active||!['chart','sea'].includes(mode))return
  e.preventDefault()
  const [x,y]=screenPoint(e)
  if(mode==='chart'&&x>439)return
  zoom(e.deltaY<0?1:-1,x,y)
 },{passive:false})
 cv.addEventListener('pointerdown',e=>{
  suppress=false
  if(!active||mode!=='chart')return
  const [x,y]=screenPoint(e)
  if(x<439&&y>40&&y<440){drag={x,y};cv.setPointerCapture(e.pointerId)}
 })
 cv.addEventListener('pointermove',e=>{
  if(!drag||mode!=='chart'||!active)return
  const [x,y]=screenPoint(e)
  if(!suppress&&Math.hypot(x-drag.x,y-drag.y)<4)return
  suppress=true;Nautical.pan(view,drag.x-x,drag.y-y);drag={x,y}
 })
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(ev,()=>{drag=null})
 function track(i,ret){
  const r=V.position(s,i)
  view=Nautical.newChart(s.rivals[i].port,false)
  view.track=i;[view.cx,view.cy]=r.pos
  view.level=5;view.z=1.15
  if(r.leg){
   const d=Pilot.distance(Pilot.ports[r.leg.from],Pilot.ports[r.leg.to])
   while(view.level>0&&view.z*d>164)Nautical.zoom(view,-1,222.5,242.5)
   while(view.level<9&&view.z*d<87)Nautical.zoom(view,1,222.5,242.5)
  }
  change('chart');back=ret
 }
 function patrolMap(index,ret){
  const {legs}=V.sectors[index]
  view=Nautical.newChart(legs[0].from,true)
  const pts=legs.flatMap(l=>Pilot.path(l.from,l.to))
  const bounds=[0,1].map(j=>[Math.min(...pts.map(a=>a[j])),Math.max(...pts.map(a=>a[j]))])
  const span=Math.max(...bounds.map(([lo,hi])=>hi-lo))
  while(view.level<10&&view.z*span<216)Nautical.zoom(view,1)
  ;[view.cx,view.cy]=bounds.map(([lo,hi])=>(lo+hi)/2)
  view.sector=index;change('chart');back=ret
 }
 function openPatrol(){
  const start=V.sectors.findIndex(z=>z.legs.some(l=>l.from===s.port||l.from===s.trip?.to))
  patrolMap(Math.max(0,start),s.trip?sail:town)
 }
 function patrolReport(){
  const i=view.sector,z=V.sectors[i],state=V.flotillas(s)[i],ret=back
  nav.atlas(view,s,t,()=>{})
  box(444,39,195,406)
  text(z.name+' 해역',541,57,gold,20,'center')
  for(const j of [0,1]){
   const u=V.seaLeg(s,i,j),y=95+94*j,color=j?'#ffa077':aqua
   rect(458,y-10,165,1,'#967550')
   text(j?z.raiders:z.navy,542,y,color,18,'center')
   text(C[u.from].name+' → '+C[u.to].name,542,y+26,paper,16,'center',165)
   text((u.rest?'수리 '+u.rest+'일':'항해 '+Math.floor(u.fraction*100)+'%')+' · '+u.wins+'승',542,y+50,color,16,'center',164)
  }
  rect(458,273,165,1,'#967550')
  text('교전 '+state.battles+'회',542,284,gold,16,'center')
  text(state.last,542,310,paper,16,'center',167)
  btn('이전',()=>patrolMap((i+3)%4,ret),455,347,84,36)
  btn('다음',()=>patrolMap((i+1)%4,ret),542,347,84,36)
  btn('돌아가기',ret,455,389,171,38)
  footer('Esc 복귀',ret)
  rect(0,446,480,34,ink)
  text('청록 수군  /  주홍 해적    휠 확대 · 드래그 이동',14,455,aqua)
 }
 function tracker(){
  const i=view.track,f=s.rivals[i],j=f.load,r=V.position(s,i)
  const [name,owner,,,color]=V.firms[i],[ship,kind]=V.vessels[i]
  nav.atlas(view,s,t,()=>{})
  nav.frame(443,39,197,407)
  rect(450,46,183,393,navy)
  Folio.portrait(g,16+i,507,52,1,true)
  text(name+'  '+owner,541,159,color,16,'center',170)
  text(ship+' · '+boats[kind][0],541,182,paper,16,'center',170)
  text(V.size(f)+'척  ·  '+f.cash+'냥 보유',541,205,gold,16,'center',164)
  rect(461,231,159,1,'#916e47')
  const lines=j?[C[r.leg.from].name+' → '+C[r.leg.to].name,(r.leg.road?'육로':'항해')+' '+Math.floor(100*r.fraction)+'%',j.n?j.k+' '+j.n+'짐':'빈 배',C[j.to].name+'까지 '+(j.due-s.day)+'일']:[C[f.port].name+' 정박','다음 거래 준비']
  lines.forEach((l,k)=>text(l,541,243+k*23,k===0?color:paper,16,'center',172))
  const ret=back
  btn('이전',()=>track((i+3)%4,ret),455,343,84,37)
  btn('다음',()=>track((i+1)%4,ret),543,343,84,37)
  btn('상단 동향',ret,455,387,172,39)
  rect(0,446,640,34,ink)
  text('Esc  돌아가기',622,455,paper,16,'right');zone(480,445,160,35,ret)
  text('상단 항로   /   휠 확대 · 드래그 이동 · 시간 정지',13,455,aqua)
 }
 function meetFirm(i){
  const f=s.rivals[i],j=f.load,deal=V.offer(s,i),[name,owner]=V.firms[i]
  panel(()=>{
   scenery(s.trip)
   box(8,261,624,184)
   Folio.portrait(g,16+i,20,278,1.5,true)
   text(name+'  /  '+owner+'  ·  '+V.vessels[i][0],137,277,gold,20)
   text(C[f.port].name+'에서 출발해 '+C[j.to].name+'까지 갑니다.',137,308)
   text(j.n?j.k+' '+j.n+'짐 운송 중 · 목적지 매입가 '+V.quote(s,j.to,j.k,false)+'냥':'지금은 빈 배로 이동하고 있습니다.',137,333,aqua)
   text(deal?'한 짐만 넘겨 드리지요. '+deal.price+'냥이면 됩니다.':j.receipt?'이미 한 짐을 건네드렸소.':'다음 항구에서 다시 봅시다.',137,358)
   if(deal)btn(deal.k+' 한 짐 매입',()=>{
    const result=V.purchase(s,i)
    if(j.receipt)sail()
    return result
   },137,390,234,39)
   btn('항해 계속',sail,deal?380:137,390,232,39)
   footer('Esc  항해',sail)
  },sail)
 }

 function map(){
  rect(0,38,640,442,ink)
  if(view.sector!=null)return patrolReport()
  if(view.track!=null)return tracker()
  const v=s.trip
  const options=routes(s.port)
  if(v)zone(8,46,429,393,()=>{
   const point=Nautical.locate(view,at.x*2,at.y*2).map(Math.round)
   if(!Pilot.navigable(point))return '육지입니다. 바다를 선택하세요.'
   sail();return Pilot.plot(v,point)
  })
  nav.atlas(view,s,t,(i,x,y,w,h)=>zone(x,y,w,h,()=>{
   if(v)return divert(i)
   if(i===s.port){view.cx=Pilot.ports[i][0];view.cy=Pilot.ports[i][1];return zoom(1)}
   return options.some(([p])=>p===i)?booking(i):planRoute(i)
  }))
  nav.frame(443,39,197,407)
  rect(450,46,183,393,'#192e3a')
  nav.compass(477,78,19)
  text(view.level<2?'동아시아':C[s.port].river&&s.port!==63?'내륙 수로':'연안 해도',507,58,gold,20)
  text(view.site!=null?V.sites[view.site][3]:'답사 '+s.visits.length+'/'+C.length,507,83,aqua,16,'left',122)
  if(v){
   text('항해 중  ·  시간 정지',541,128,gold,16,'center')
   text(C[v.to].name+' 방면',541,161,aqua,17,'center')
   text('항구를 눌러 기항',541,209,paper,16,'center')
   text('수면을 눌러 경유',541,235,paper,16,'center')
   text('금빛 점선은 예정 항로',541,263,gold,16,'center')
   btn('항해 계속  H',sail,452,312,179,35)
  }else{
  options.forEach(([p,d],i)=>btn(C[p].name+' '+V.passage(s,s.port,p,d)+'일'+(V.land(p,s.port)?' 육로':V.riverState(s,s.port,p)?.walk?' 결빙':V.river(s.port,p)?' 강길':''),()=>booking(p),452,111+i*33,179,32))
  if(options.length<5){
   const y=111+options.length*33
   rect(461,Math.floor((y+305)/2)-20,159,1,'#645742')
   text(Y.label(s)+'  ·  '+s.hull+'%',541,Math.floor((y+305)/2)-12,gold,16,'center',159)
   text('하루 품삯 '+V.wage(s)+'냥',541,Math.floor((y+305)/2)+10,aqua,16,'center')
  }
  btn(s.target!=null?C[s.target].name+'행 안내':'먼 고을 길 찾기',()=>planRoute((s.target!==s.port?s.target:null)??(s.port===29?19:29)),452,312,179,35)
  }
  btn(view.level<2?'근해로  E':'동아시아  E',()=>chart(view.level>=2),452,349,179,35)
  btn('−',()=>zoom(-1),452,390,42,40,false)
  btn('내 위치',()=>{view=Nautical.newChart(s.port,false);[view.cx,view.cy]=v?v.nav.pos:Pilot.ports[s.port];view.level=5;view.z=1.15},497,390,89,40,false)
  btn('＋',()=>zoom(1),589,390,42,40,false)
  text(msg||'휠 ± 확대   드래그 이동   '+(view.level+1)+'/12',12,455,aqua,16,'left',264)
  text('X 도감',288,455,gold);zone(280,445,74,35,()=>fieldBook(0,()=>chart()))
  text('P 해역',386,455,gold);zone(375,445,95,35,openPatrol)
  text(v?'Esc  항해':'Esc  거리로',622,455,paper,16,'right');zone(500,446,140,34,v?sail:town)
 }

 function planRoute(to,ret=chart){
  const q=V.itinerary(s,to)
  const borders=q.stops.flatMap((p,i)=>{
   const a=i?q.stops[i-1]:s.port
   if(!V.crossing(a,p))return []
   return [C[a].name+'→'+C[p].name+([a,p].some(r=>r===4||r===14)?' 허가 거래 가능':' 밀무역 구간')]
  })
  const other=step=>{let i=(to+C.length+step)%C.length;planRoute(i===s.port?(i+C.length+step)%C.length:i,ret)}
  menu(()=>C[to].name+' 길 찾기',()=>[C[s.port].name+' → '+q.stops.map(i=>C[i].name).join(' → '),'기본 '+q.cost+'일 · 식량 '+q.cost+' · 품삯 '+q.cost*V.wage(s)+'냥',borders.length?borders.join(' / '):C[to].desc],()=>[
   ['첫 구간 '+C[q.stops[0]].name,()=>{s.target=to;booking(q.stops[0])}],['길 안내 끄기',()=>{s.target=null;chart()}],['앞 고을',()=>other(-1)],['다음 고을',()=>other(1)]],ret)
 }
 function booking(p){
  const d=routes(s.port).find(o=>o[0]===p)[1],water=V.riverState(s,s.port,p),walk=V.land(p,s.port)||water?.walk,n=V.passage(s,s.port,p,d)
  const border=V.customs(s,p)
  if(border){
   const {office,home,permit,risk,fee,returning}=border
   const stop=V.coves.find(([a,b],i)=>a===s.port&&b===p&&s.hideouts?.includes(i))
   const go=mode=>{
    if(s.food<n||s.money<n*V.wage(s)||s.hull<n)return '보급과 수리를 먼저 하세요.'
    const error=V.depart(s,p,mode)
    if(error)return error
    sail();effect('rope')
   }
   return menu(()=>C[s.port].name+' → '+C[p].name+'  /  '+(office||'통상 금지 구간'),()=>[
    n+'일 · 식량 '+n+' · 여비 '+n*V.wage(s)+'냥   /   '+(office?C[home].name+(permit?' 허가 보유':' 허가 필요'):'정식 교역은 의주·부산포에서만 가능'),
    '밀무역 검문 '+risk+'%   /   '+(border.squad>=0?'수군 순찰 중 · 검문 확률 가산':'뇌물 · 도주 · 항복 중 선택'),
    stop?'밀무역 시 '+stop[2]+' 경유 · '+stop[3]+' 두 짐까지 매입 가능':returning?'짐 없이 귀환하면 검사와 세금이 면제됩니다.':office?'신고세 '+fee+'냥 · 허가는 해당 고을에서 발급':'이 길로 짐을 나르면 귀로에도 단속을 받습니다.'
   ],()=>[
    ...(returning?[[walk?'빈 짐 귀환':'빈 배 귀환',()=>go('return')]]:[]),
    ...(permit?[[office+' 신고  '+fee+'냥',()=>go('declare')]]:office&&home===s.port?[['허가 발급  15냥 · 신용 2',()=>{
     if(s.rep<2)return '객주에서 신용을 2까지 쌓으세요.'
     return spend(15,()=>{s.local[home].permit=true;booking(p);return note(s,office+' 거래 허가 발급')})
    }]]:[]),
    ['밀무역 감행  '+risk+'%',()=>go('smuggle')],['보급소',pier],['해도로',chart]
   ],chart,7)
  }
  const flow=V.river(s.port,p),raider=V.atSea(s,s.port,p,1),guard=V.atSea(s,s.port,p,0)
  menu(()=>C[s.port].name+' → '+C[p].name+(walk?'  육로':flow?'  '+flow.name+(flow.up?' 상행':' 하행'):'  뱃길'),()=>[
   n+'일 · 식량 '+n+' · 여비 '+n*V.wage(s)+'냥   '+(s.food<n||s.money<n*V.wage(s)||s.hull<n?'⚠ 보급 부족':'출발 가능'),
   s.heat>=3&&!V.crossing(s.port,0)?'지명수배 중 · 관군이 추적합니다. 거리에서 N으로 속전 납부':'현지 수요  '+C[p].buy.filter(k=>k!=='귤').map(k=>k+' '+V.quote(s,p,k,false)+'냥').join(' / '),
   guard>=0?V.sectors[guard].navy+' 순찰 중 · 이 구간에서 해적 접근 억제':raider>=0?V.sectors[raider].raiders+' 출몰 · 해역 동향을 확인하세요.':flow?flow.name+' · '+water.label+' +'+water.delay+'일'+(!walk&&boats[s.boat][1]>=35?' / 강배 환적 +1일':'')+' / 도착일 '+(V.untilFair(s,p,n)?'장까지 '+V.untilFair(s,p,n)+'일':'장날'):!walk&&s.pilotPartner!=null?V.firms[s.pilotPartner][0]+' 호위선 합류 · 회항 시 호송 종료':C[p].desc],()=>[[walk?'길 떠나기':'출항',()=>{
    if(s.food<n||s.money<n*V.wage(s)||s.hull<n)return '나루에서 보급과 수리를 먼저 하세요.'
    V.depart(s,p);sail();effect('rope')
   }],['보급소',pier],['해도로',chart]],chart)
 }
 function sail(){hero=null;change('sea');if(!speed)speed=1;back=pause}
 function scenery(v){
  if(v.event==='비밀 포구'){A.moonPier(t,v.from,v.customs.cove,s);blit();return}
  if(v.walk){
   A.sky(t,v.to,107);A.r(0,107,320,115,'#82a454');A.r(0,121,320,54,'#d2a468')
   for(let j=0;j<70;j++){let x=(A.noise(j)*320-v.progress*175%320+320)%320;A.r(x,127+A.noise(j+1)*45,5,1,'#b97f44')}
   for(let i=0;i<3;i++)A.person(110-i*21,148+i*3,i,t,true,1,0,false,null,V.season(s),s)
   if(v.patrol&&!v.checked)for(let i=0;i<3;i++)A.person(274-118*Math.min(1,v.progress/v.days/.66)+i*19,149+i*3,1,t,!v.event,-1,0,true,7)
   blit();return
  }
  const escorts=(s.fleet||[]).filter(u=>u.hp).map(u=>u.kind)
  if(v.partner!=null&&v.partnerHP!==0)escorts.unshift(7)
  if(v.convoy||Jinok.escorting(s))escorts.push(2,3)
  if(mode==='sea')zone(7,45,626,318,()=>Pilot.plot(v,Nautical.locate(seaView,at.x*2,at.y*2).map(Math.round)))
  seaView=nav.ocean(s,t,seaLevels[Math.min(7,seaZoom+(V.river(v.from,v.to)?2:0))],(i,x,y,w,h)=>{
   if(mode!=='sea')return
   zone(x,y,w,h,()=>divert(i))
  },escorts,mode==='sea'&&speed&&(v.auto||moving()))
  if(mode==='sea'){
   for(const {i,x,y} of seaView.contacts)zone(x-35,y-42,70,74,()=>meetFirm(i))
   zone(516,48,110,88,()=>chart(false))
  }
  if(v.event&&!['소나기','상선','관군 검문','비밀 포구'].includes(v.event))nav.vessel(482,224,t,Math.PI,1.1,3)
  if(mode==='sea'&&seaView.merchant){
   const [x,y]=seaView.merchant
   zone(x-30,y-44,60,70,hail)
  }
 }
 function hail(){
  if(!SeaWatch.merchant(s)?.near)return '상선에 더 가까이 다가가세요.'
  s.trip.event='상선';encounter()
 }
 function divert(i){
  const v=s.trip
  if(!Pilot.navigable(Pilot.ports[i])||[3,4,7,16,17,18,19,63,64,65].includes(i))return '육로로만 들어갈 수 있습니다.'
  if(i===v.to){sail();return Pilot.plot(v)}
  if(v.customs||V.crossing(v.from,i))return '국경 항로는 회항 후 다시 예약하세요.'
  const route=Pilot.search(v.nav.pos,Pilot.ports[i])
  if(!route)return '물길이 이어지지 않습니다.'
  const rate=72*(boats[s.boat][2]+(V.fitted(s,'sail')?.25:0))
  const days=Math.max(0,Math.ceil(v.progress+Pilot.length(route)/rate)-v.paid)
  menu(()=>C[i].name+' 기항',()=>['추가 식량 '+days+' · 품삯 '+days*V.wage(s)+'냥 · 보유 식량 '+s.food,'방향을 바꿔도 수락한 운송 계약 기한은 그대로입니다.',C[i].desc],()=>[
    ['항로 변경',()=>{
     if(s.food<days||s.money<V.wage(s)*days)return '여비가 부족합니다. 더 가까운 기항지를 찾으세요.'
     v.nav.rate=rate;sail();return Pilot.plot(v,null,i)
    }],['기존 항로 유지',sail]],sail)
 }
 function autopilot(){
  const v=s.trip
  if(v.walk){v.auto=!v.auto;return}
  if(v.auto){v.auto=false;return '방향키로 직접 조타합니다.'}
  return Pilot.plot(v)
 }

 function ocean(){
  const v=s.trip
  scenery(v)
  const flow=V.river(v.from,v.to)
  box(87,47,308,36)
  text(C[v.from].name+' → '+C[v.to].name+'  /  '+(v.walk?'육로':flow?flow.name+(flow.up?' 상행':' 하행'):v.convoy||Jinok.escorting(s)?s.story.lead+' 선두':v.partner!=null?(v.partnerHP===0?'호위선 파손':V.firms[v.partner][0]+' 호송'):Y.label(s)),99,57,gold,16,'left',286)
  if(v.walk){
   box(87,83,203,32)
   text((v.auto?'자동':'직접')+'  육로',99,91,aqua)
   text(speed?'×'+speed:'정지',279,91,paper,16,'right')
  }else{
   const w=SeaWatch.read(s)
   box(87,82,308,46)
   SeaWatch.horizon(rect,w,t)
   nav.caption(String(w.hour).padStart(2,'0')+'시 '+w.weather,98,97,paper,16,'left')
   nav.caption((v.auto?'자동':'직접')+' '+['맞바람','잔잔함','순풍'][(v.wind||0)+1]+' '+(speed?'×'+speed:'정지'),384,97,aqua,16,'right')
   if(seaView.canHail){
    box(241,323,158,34,'#483124',gold)
    text('R  상선 부르기',320,332,gold,16,'center')
    zone(241,323,158,34,hail)
   }
  }
  box(0,368,640,78)
  text(Math.floor(v.progress/v.days*100)+'%    '+(v.days-v.progress).toFixed(1)+'일 남음',17,380)
  rect(212,383,405,10,ink);rect(212,383,Math.floor(405*v.progress/v.days),10,gold)
  btn(v.auto?'직접 조타':'자동 항해',autopilot,12,406,175)
  btn('속도 변경',cycle,195,406,149);btn('일시 정지',pause,354,406,143)
  btn('회항',()=>{s.trip=null;town();return note(s,'출발지로 돌아왔다.')},508,406,117)
  footer('Esc  장부',pause)
  if(!msg){rect(0,447,480,30,ink);text(v.walk?'→ 전진   Space 정지':seaView.contacts.length?'T '+V.firms[seaView.contacts[0].i][0]+' 교섭   B 상단 동향   H 해도   휠 ±':'방향키 조타   수면 경유   B 상단 동향   H 해도   휠 ±',13,455,aqua,16,'left',458)}
 }
 function cycle(){speed=speed===1?3:1}
 function flotilla(ret=pier){
  const a=s.fleet??=[]
  menu(()=> '선단 편성  /  '+(a.length+1)+'척 중 기함 1척',()=>[
   Fleet.label(s.boat),'동행선 한 척당 하루 1냥 · 파손된 배는 수리해야 참전합니다.',
   '대형  '+Fleet.forms[s.formation||0]+(a.length?'  /  호위는 앞을 막고 추격은 돌진, 후방은 엄호':'  /  모의전에서는 동행선 두 척을 무료로 빌려줍니다.')
  ],()=>[...a.map((u,i)=>[(i+2)+'번선 '+boats[u.kind][0]+' '+u.hp+'% '+Fleet.roles[u.role],()=>inspect(i)]),
   ['동행선 고용',hireShip],['대형 변경',()=>{s.formation=((s.formation||0)+1)%3}],
   ['모의전 시작',()=>startBattle(true)],['돌아가기',ret]],ret)
  function hireShip(page=0){
   menu(()=> '동행선 고용  /  최대 4척',()=>['계약금 외에 하루 품삯 1냥. 해약 시 계약금은 돌아오지 않습니다.',
    '화물을 싣는 곳은 기함입니다. 동행선은 호위와 전투를 맡습니다.',
    '종류를 고르면 성능을 비교하고 고용할 수 있습니다.'],()=>Fleet.types.map((h,i)=>[boats[i][0]+'   '+h.fee+'냥',()=>{
     if(a.length>=4)return '선단이 가득 찼습니다.'
     menu(()=> '고용 계약',()=>[Fleet.label(i),'재장전 '+(h.reload/25).toFixed(2)+'초  /  계약금 '+h.fee+'냥'],()=>[
      ['계약',()=>spend(h.fee,()=>{a.push({kind:i,hp:100,role:0});flotilla(ret)})],['취소',()=>hireShip(page)]],()=>hireShip(page))
    }]).slice(page*4,page*4+4).concat([['다음 선박',()=>hireShip((page+1)%Math.ceil(Fleet.types.length/4))]]),()=>flotilla(ret))
  }
  function inspect(i){
   const u=a[i],cancel=()=>flotilla(ret)
   menu(()=> (i+2)+'번선  /  '+Fleet.roles[u.role],()=>[Fleet.label(u.kind),'선체 '+u.hp+'%   ·   파손 시 다음 전투에서 제외됩니다.','선체 23% 미만이면 명령과 관계없이 후방으로 이동합니다.'],()=>[
    ...Fleet.roles.map((r,j)=>[r,()=>{u.role=j;cancel()}]),
    ['수리 10냥',()=>u.hp===100?'이미 수리했습니다.':spend(10,()=>{u.hp=100;cancel()})],
    ['계약 해지',()=>menu(()=> '계약 해지',()=>['계약금은 돌려받지 못합니다.'],()=>[['해지',()=>{a.splice(i,1);cancel()}],['취소',cancel]],cancel)],['돌아가기',cancel]],cancel)
  }
 }
 function startBattle(practice){
  Fleet.begin(s,practice);battle()
 }
 function battle(){
  hero=null;change('battle');back=pause
  if(s.battle.duel)delete s.battle.duel.at
 }
 function battleView(){
  const b=s.battle,idx=Fleet.selected(b),f=b.units[idx],ctrl=idx?f:b,aim=Fleet.target(b),h=Fleet.types[f.kind]
  if(b.duel){
   const d=b.duel
   BattleArt.deck(t,d,0,CaptainArt.look(s));blit()
   box(0,0,640,64)
   text((d.friend?d.friend+1+'번선':'기함')+'  '+boats[b.units[d.friend].kind][0],18,11,aqua)
   text('백 병 전',320,19,gold,24,'center')
   text('약탈선  '+boats[b.units[d.enemy].kind][0],622,11,'#ff9466',16,'right')
   for(let i=0;i<6;i++){
    rect(18+i*34,38,30,10,i<d.stamina*2?aqua:ink)
    rect(592-i*34,38,30,10,i<d.morale?'#fa6841':ink)
   }
   box(0,360,640,120)
   text(Fleet.tells[d.tell],320,375,paper,16,'center')
   ;['막기','우회','돌격','물러나기'].forEach((name,i)=>btn(name,()=>{
    d.move=i;d.at=t;effect('clash')
    return Fleet.duel(s,i)
   },12+i*155,401,150,40))
   text(d.report||'적의 사기를 꺾으면 배를 나포합니다.',320,450,gold,16,'center')
   return
  }
  const {r,line}=A,time=b.frame*40
  BattleArt.sea(b)
  for(let i=44;i<184;i+=6){r(4,i,1,3,'#7de9bb');r(315,i,1,3,'#f59373')}
  for(let j=0;j<108;j++){
   const a=j*Math.PI/54,y=f.y+Math.sin(a)*h.range
   if(y<185)r(f.x+Math.cos(a)*h.range,y,1,1,'#a0e3c6')
  }
  if(ctrl.dest&&!ctrl.auto)for(const d of [-1,1])line(ctrl.dest.x-3,ctrl.dest.y-3*d,ctrl.dest.x+3,ctrl.dest.y+3*d,gold)
  for(const u of b.units.filter(Fleet.live).sort((a,b)=>a.y-b.y))BattleArt.ship(u,time)
  for(const [i,u] of b.units.entries()){
   if(!Fleet.live(u))continue
   const color=u.foe?'#eb5c40':i?'#61e4ce':'#ffcf54'
   if(u===aim)for(const d of [-1,1]){
    r(u.x+d*14,u.y-5,1,10,gold);r(u.x+d*14-(d>0?3:0),u.y-5,4,1,gold)
   }
   r(u.x-10,u.y+9,20,3,ink);r(u.x-9,u.y+10,Math.ceil(u.hp*.18),1,u.hit?paper:color)
   if(i===idx)for(let j=0;j<4;j++)r(u.x-3+j,u.y-16+j,7-2*j,1,gold)
  }
  for(const p of b.shots){line(p.x,p.y,p.x-p.dx,p.y-p.dy,p.foe?'#ff925f':aqua);r(p.x-1,p.y-1,3,3,paper)}
  for(const z of b.sparks)for(let j=0;j<11;j++)r(z.x+(12-z.life)*Math.cos(j*3),z.y+(12-z.life)*Math.sin(j*3),2,2,j%2?gold:'#ff8453')
  blit()
  box(0,0,640,70)
  text((b.practice?'모의전':'해전')+'   '+(f.partner?'지원선':idx?(idx+1)+'번선':'기함')+' '+boats[f.kind][0]+'  '+f.hp+'%    '+(b.wind>0?'바람 →':b.wind<0?'바람 ←':'무풍')+'   '+Math.floor(b.frame/25)+'초',14,9,gold)
  text((b.retreat?'이탈 중':f.board!=null?'접선 중':ctrl.auto===false?'직접 조타':'자동 조타')+' / '+(idx?Fleet.roles[f.role]:Fleet.forms[b.form])+' / '+(f.manual?'수동':'자동')+' 포격 '+(f.cd?(f.cd/25).toFixed(1)+'초':'준비'),14,37,aqua)
  text(aim?'표적 '+boats[aim.kind][0]+' '+aim.hp+'%':'적선 없음',624,37,paper,16,'right')
  if(b.result){
   const prizes=!b.practice&&Fleet.victory(b)?b.prizes||[]:[],{sold,cargo}=Fleet.loot(s)
   box(66,88,508,163+(prizes.length?56+prizes.length*36:0))
   text(b.result,320,102,gold,24,'center')
   text(b.practice?'훈련 종료 · 선체와 자금은 그대로입니다.':({'기함 파손':'구조선이 출발지로 예인합니다.','전원 격퇴':'포상 35냥 · 신용 +2','적선 퇴각':'포상 12냥 · 신용 +1'}[b.result]||'항해를 계속합니다.'),320,139,paper,16,'center')
   btn(b.practice?'선단으로':'결산 확인',()=>{
    const result=Fleet.finish(s)
    if(b.practice)return flotilla(town)
    if(s.trip)sail();else town()
    return result
   },180,182+(prizes.length?56+prizes.length*36:0),280,42)
   if(prizes.length){
    text('나포 '+prizes.length+'척    매각금 '+sold+'냥    전리품 쌀 '+cargo+'짐',320,169,aqua,16,'center')
    prizes.forEach((p,j)=>btn(boats[p.kind][0]+' '+p.hp+'%    '+(p.keep?'편입 → 매각하기':'매각 '+Fleet.price(p)+'냥 → 편입하기'),()=>Fleet.togglePrize(s,j),95,195+j*36,450,34))
    text(msg||'나포한 배를 선택하면 처분 방식을 바꿉니다.',320,204+prizes.length*36,gold,16,'center')
   }
   return
  }
  zone(0,71,640,296,()=>{
   const j=b.units.findIndex(u=>Fleet.live(u)&&Math.hypot(at.x-u.x,at.y-u.y)<12)
   if(j<0)Fleet.steer(b,{x:at.x,y:at.y})
   else if(j<b.count)Fleet.select(b,j)
   else Fleet.focus(b,j)
  })
  if(b.paused)text('정지 중',622,9,gold,16,'right')
  box(0,370,640,110)
  const options=[
   [ctrl.auto===false?'자동':'직접',()=>{ctrl.auto=ctrl.auto===false;ctrl.dest=null;b.retreat=false;delete f.board}],
   ['표적',()=>Fleet.cycle(b)],[idx?'임무':'대형',()=>{if(idx)f.role=(f.role+1)%3;else b.form=(b.form+1)%3}],
   [b.retreat?'복귀':'이탈',()=>{b.retreat=!b.retreat;for(const u of b.units)delete u.board}],
   [b.paused?'계속':'정지',()=>b.paused=!b.paused],['배 선택',()=>Fleet.select(b)],
   [f.manual?'자동 포격':'수동 포격',()=>f.manual=!f.manual],['발사',()=>Fleet.arm(b)],[f.board!=null?'접선 취소':'접선',()=>Fleet.grapple(b)]]
  options.forEach(([name,fn],j)=>btn(name,fn,10+(j<5?j*124:(j-5)*155),378+(j<5?0:35),j<5?121:152,33))
  text(msg||(f.board!=null?'적선으로 접근 중 · 접선 후 백병전': '아군 선택 · 적선 조준 · 바다 클릭 이동 · Space 정지 · Esc 저장'),320,453,aqua,16,'center')
 }

 function encounter(){
  const v=s.trip
  if(v.event==='탐사')return landing()
  function next(m){
   if(s.hull<=0){const r=V.rescue(s);town();return r}
   if(v.event==='상선')v.traded=true
   v.event='';sail();return note(s,m)
  }
  function fight(action){
   effect('clash');const block=v.round%3===1
   if(action===0){v.hp-=s.crew.includes(3)?2:1;s.hull-=block?20:5}
   if(action===1){if(block)v.hp--;else s.hull-=2}
   v.round++
   if(s.hull<=0)return next('')
   if(v.hp<=0){V.repel(s);if(s.story)s.story.escorts=(s.story.escorts||0)+1;s.money+=35;s.rep+=2;return next('격퇴 포상 +35냥')}
   v.event='갑판전';return '선체 '+s.hull+' · 상대 사기 '+v.hp
  }
  panel(()=>{
   scenery(v)
   let list=[],desc=''
   if(v.event==='비밀 포구'){
    const o=V.coveOffer(s)
    desc=o.name+' · '+o.k+' '+o.left+'짐 남음  /  매입하면 검문 확률 상승 · 현재 '+v.customs.risk+'%'
    list=[['한 짐 '+o.price+'냥',()=>V.coveBuy(s)],['출항',()=>next(o.name+'에서 떠났다.')]]
   }else if(v.event==='관군 검문'){
    const {bribe,chance,damage}=V.watchTerms(s)
    const reply=action=>()=>{
     const m=V.patrolChoice(s,action)
     if(!v.event)sail()
     return m
    }
    desc=v.customs?'도주 시 선체 −'+damage+' · 적발 시 짐 절반 압수, 최대 25냥, 신용 −2':'지명수배 · 항복 시 최대 25냥, 수배도 −2 / 도주 실패 시 화물 압수'
    list=[['뇌물 '+bribe+'냥',reply('pay')],['도주 '+chance+'%',reply('run')],['항복',reply('yield')]]
   }else if(v.event==='표류선'){
    desc='식량 두 몫을 건네면 표류자를 구할 수 있습니다.'
    list=[['구조',()=>{if(s.food<2)return '식량이 모자랍니다.';s.food-=2;s.help++;s.rep+=2;return next('표류자를 구조했다.')}]]
   }else if(v.event==='상선'){
    const goods=C[v.to].buy[0]
    desc=goods?C[v.to].name+' 소식 · '+goods+' 한 짐을 '+V.quote(s,v.to,goods,false)+'냥에 사들인답니다.':'식량을 나누고 가겠소?'
    list=[['식량 8일분 3냥',()=>spend(3,()=>{s.food+=8;return next('상선에서 식량 8일분을 샀다.')})],['지나가기',()=>next('상선과 인사를 나누었다.')],['선체 +12  4냥',()=>{
     if(s.hull>=100)return '선체가 온전합니다.'
     return spend(4,()=>{const hp=Math.min(12,100-s.hull);s.hull+=hp;return next('상선 목수가 선체를 '+hp+'만큼 수리했다.')})
    }]]
   }else if(v.event==='소나기'){
    desc='돛을 내리고 하루를 기다리거나 거친 물살을 헤칩니다.'
    list=[['피항',()=>{advance(s);return next('하루를 기다렸다.')}],['돌파',()=>{s.hull-=V.fitted(s,'armor')?4:12;return next('파도에 선체가 상했다.')}]]
   }else{
    desc=v.event==='약탈선'?'실시간 해전은 자동 사격합니다. 방향키로 조타하고 4로 이탈하세요.':v.round%3===1?'상대가 달려든다. 막아내면 반격할 수 있다.':'상대가 틈을 보인다. 지금 밀어붙이자.'
    list=[v.event==='갑판전'?['밀어붙이기',()=>fight(0)]:['실시간 해전',()=>startBattle(false)],v.event==='갑판전'?['막고 반격',()=>fight(1)]:['갑판전',()=>fight(0)],['이탈',()=>{s.hull-=s.crew.includes(3)?0:6;return next('적선에서 벗어났다.')}]]
    if(v.event==='갑판전'){
     BattleArt.deck(t,{},-20,CaptainArt.look(s));blit()
    }
   }
   if(list.length===1)list.push(['지나가기',()=>next('항해를 계속한다.')])
   if(v.event==='관군 검문'){
    box(8,260,624,38)
    text('뇌물 수배 +1   /   도주 수배 +2   /   수배도 3부터 국내 추적',21,271,aqua,16,'left',595)
   }
   box(0,302,640,144);text((v.raider!=null?V.sectors[v.raider].raiders+' · ':'')+v.event+(v.hp<3?'   상대 사기 '+v.hp:''),20,315,gold,22);text(desc,20,355,paper,16,'left',598)
   list.forEach(([k,f],i)=>btn(k,f,18+i*202,389,196,39))
   footer('Esc  장부',pause)
  },pause)
 }
 function resolution(ratio){
  if(cv.width===640*ratio)return
  cv.width=640*ratio;cv.height=480*ratio;g.setTransform(ratio,0,0,ratio,0,0)
 }
 function paint(){
  resolution(mode==='title'||mode==='chart'||mode==='sea'||mode==='menu'&&s?.trip?.event?2:1)
  buttons=[];areas=[]
  if(mode==='story')drawChapter()
  else if(mode==='title')intro()
  else if(mode==='inside')hall()
  else if(mode==='town')street()
  else if(mode==='battle')battleView()
  else if(mode==='sea')ocean()
  else if(mode==='chart')map()
  else screen()
  if(s&&mode!=='battle')header()
  const label='조선상인 '+mode+' '+(s?C[s.port].name:'')+(mode==='story'?' '+s.story.node:'')
  if(cv.getAttribute('aria-label')!==label)cv.setAttribute('aria-label',label)
 }
 const moving=()=>keys.arrowup||keys.arrowdown||keys.arrowleft||keys.arrowright
 function press(e){
  if(e.metaKey||e.altKey||e.ctrlKey)return
  e.preventDefault()
  let k=e.key.toLowerCase()
  k=({w:'arrowup',s:'arrowdown',a:'arrowleft',d:'arrowright'})[k]||k
  if(mode==='chart'&&k.startsWith('arrow')){
   Nautical.pan(view,k==='arrowleft'?-38:k==='arrowright'?38:0,k==='arrowup'?-38:k==='arrowdown'?38:0)
   return paint()
  }
  if((mode==='chart'||mode==='sea')&&['+','=','-','_'].includes(k))return zoom(k==='-'||k==='_'?-1:1)
  if(e.repeat)return
  if(k==='v'&&mode==='title'){appearance=looks[(looks.indexOf(appearance)+1)%looks.length];return paint()}
  if(k==='j'&&mode==='title')return act(jinokTitle)
  if(k==='y'&&mode==='title')return act(storyTitle)
  if(mode==='battle'){
   const b=s.battle
   if(k==='escape')return act(pause)
   if(b.duel)return /^[1-4]$/.test(k)?act(buttons[+k-1]):undefined
   if(b.result&&/^[2-5]$/.test(k))return act(buttons[+k-1])
   if(b.result)return k==='enter'||k==='1'||k===' '?act(buttons[0]):undefined
   if(k===' ')return act(buttons[4])
   if(k.startsWith('arrow')){keys[k]=true;Fleet.steer(b,null);return}
   if(/^[1-9]$/.test(k))return act(buttons[+k-1])
   return
  }
  if(mode==='directory'&&k.startsWith('arrow'))hover=undefined
  if(k==='tab'&&['town','directory'].includes(mode))return act(mode==='town'?directory:town)
  if(k==='t'&&mode==='town')return act(()=>guildBook())
  if(k==='x'&&['town','sea','chart'].includes(mode))return act(()=>fieldBook(0,mode==='chart'?()=>chart():s.trip?sail:town))
  if(k==='p'&&['town','sea','chart'].includes(mode))return act(mode==='chart'&&view.sector!=null?back:openPatrol)
  if(k==='n'&&mode==='town')return act(nightOffice)
  if(k==='i'&&mode==='town')return act(()=>investment())
  if(k==='g'&&mode==='town')return act(()=>waterways())
  if(k==='b'&&mode==='town')return act(()=>exchange())
  if(k==='b'&&mode==='sea'&&!s.trip.walk)return act(()=>exchange(sail))
  if(k==='t'&&mode==='sea'&&seaView?.contacts?.length&&!s.trip.walk)return act(()=>meetFirm(seaView.contacts[0].i))
  if(k==='l'&&mode==='town')return act(()=>lines(town))
  if(k==='h'&&s?.trip&&!s.trip.walk&&(mode==='chart'||mode==='sea'))return act(mode==='chart'?sail:chart)
  if(k==='e'&&(mode==='town'||mode==='chart'))return act(()=>chart(mode==='town'||view.level>=2))
  if(k==='f'&&mode==='town')return act(()=>flotilla(town))
  if(k==='q'&&mode==='town'&&s.story)return act(()=>book())
  if(k==='escape')return act(hero&&mode==='menu'&&back===town?()=>inside(room):back)
  if(mode==='inside'){
   if(k.startsWith('arrow')){keys[k]=true;path=[];door=null;stepInside();return}
   if(k==='enter'||k===' ')return act(()=>approach(nearest()||spots()[0]))
   if(k==='5')return act(()=>cargo(()=>inside(room)))
   if(/^[1-4]$/.test(k))return act(()=>approach(spots()[+k-1]))
  }
  if(k==='m')return act(music)
  if(k==='f1')return act(()=>guide(mode==='inside'?()=>inside(room):s?()=>resume(s):title))
  if(k==='j'&&s)return act(()=>journal(mode==='inside'?()=>inside(room):()=>resume(s)))
  if(mode==='town'){
   if(k==='r'){
    const cam=Lanes.camera(s)
    const dist=a=>Math.hypot(s.x-a.x,s.y-a.y)
    const a=Lanes.residents(s).filter(a=>a.x>cam.x&&a.x<cam.x+320&&a.y>cam.y+37&&a.y<cam.y+189).sort((a,b)=>dist(a)-dist(b))[0]
    return act(()=>a?converse(a):'화면에 보이는 주민이 없습니다.')
   }
   if(k==='h')return act(chart)
   if(/^[1-6]$/.test(k))return act(()=>enter(+k-1))
   if(k==='enter'||k===' ')return act(()=>near()?visit(near().i):'문 가까이에서 Enter를 누르세요.')
  }
  if(mode==='sea'&&!s.trip.walk&&k==='r')return act(hail)
  if(mode==='sea'&&k===' ')return act(()=>{speed=speed?0:1})
  if((mode==='town'||mode==='sea')&&k.startsWith('arrow')){
   keys[k]=true;path=[];door=null
   if(mode==='sea')s.trip.auto=false
   else move()
   return
  }
  if(/^[1-9]$/.test(k))return act(buttons[+k-1])
  if(k==='enter'||k===' ')return act(buttons[cursor])
  if(k.startsWith('arrow')&&buttons.length){
   hover=undefined;cursor=(cursor+buttons.length+(['arrowup','arrowleft'].includes(k)?-1:1))%buttons.length;paint()
  }
 }
 function move(){
  if(path.length){
   const [x,y]=path.shift()
   face(s,x-s.x,y-s.y)
   s.x=x;s.y=y
   if(!path.length){if(door)visit(door.i);save()}
  }else if(moving()){
   let dx=(keys.arrowright?2:0)-(keys.arrowleft?2:0),dy=(keys.arrowdown?2:0)-(keys.arrowup?2:0)
   face(s,dx,dy)
   if(Lanes.plan(s.port).free(s.x+dx,s.y))s.x+=dx
   if(Lanes.plan(s.port).free(s.x,s.y+dy))s.y+=dy
  }
 }
 function tick(){
  if(document.hidden)return
  t+=40
  if(mode==='inside'){stepInside();if(path.length)stepInside();if(path.length)stepInside()}
  if(mode==='town'){
   s.streetTicks=((s.streetTicks||0)+1)%2400
   const walking=moving()
   move()
   if(path.length||walking)move()
   if(path.length)move()
   if(walking&&t%400===0)save()
  }
  if(mode==='battle'&&!s.battle.result&&!s.battle.paused&&!s.battle.duel){
   if(Fleet.step(s,keys))effect('clash')
   if(s.battle.duel||s.battle.result||s.battle.frame%15===0)save()
  }
  if(mode==='sea'&&speed){
   let v=s.trip
   if(v.auto)v.lane+=Math.sign(-22-v.lane)
   else v.lane=Math.max(-27,Math.min(25,v.lane+(keys.arrowdown?2:0)-(keys.arrowup?2:0)))
   if(v.auto||moving()||s.hull<=0){
    const flow=V.river(v.from,v.to)
    let m=s.hull<=0?V.rescue(s):Pilot.step(s,keys,.017*speed*(flow&&!v.walk?flow.up?.8:1.2:1)*(v.walk?1:SeaWatch.read(s).rate)*(1+(v.wind||0)*.2)*(s.injury?.7:1))
    if(!s.trip){
     town();effect('rope')
     if(!v.walk&&s.port===v.to)arrivalAt=t
     if(s.port===v.to&&RiceStory.news(s))chapter()
     else msg=m
     save()
    }
    else if(s.story?.open){chapter();save()}
    else if(v.event){encounter();save()}
    else{if(m)msg=m;else if(msg.startsWith('얕은'))msg='';if(t%800===0)save()}
   }
  }
  if(t%3200===0&&mode==='sea'&&!s.trip.walk)effect('water')
  if(t%400===0&&opt.music!==false){
   const melody=mode==='story'?(s.trip?[50,57,62,65,57,60,62,53,50,57,64,65,69,62,57,53]:[62,69,72,74,72,69,65,67,62,65,60,62,57,60,55,57]):[57,64,69,71,69,64,62,57,60,64,67,69,67,62,60,55]
   Sound.fm(melody[beat++%16],beat%4===1)
  }
  paint()
 }
 return {name:'조선상인',genre:'상단 경영과 항해',help:'장터에서 첫 계약을 고르고 H로 해도를 여세요.',ports:C.map(c=>c.name),launch,saved,clear}
})()
