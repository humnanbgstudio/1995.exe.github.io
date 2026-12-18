// Yeonhwa, chapter I. Persist only story facts, never callbacks or pixels.
const Waterbird=(()=>{
 const V=Voyage
 function start(){
  const s=V.initial()
  s.captain='연화';s.company='물새 객주';s.first=4
  s.story={version:1,node:'dawn',open:true,clues:[],reserve:8,ledger:false,sack:false}
  return s
 }
 const errands=[
  [0,3,'마포 창고 · 품삯 봉투','payroll'],
  [2,4,'강화 자리방 · 수결 대조','mat'],
  [5,4,'안흥 소금가마 · 옥단','kiln'],
  [6,1,'군산 객주 · 품삯 지급','payday']
 ]
 function errand(s){if(s.story.jinok)return null;return errands[s.story.wages||0]}
 function beginErrand(s){
  const q=s.story,e=errand(s)
  if(!e||s.port!==e[0]||q.returnTo||goal(s)[1]<0)return false
  q.returnTo=q.node;q.node=e[3];q.open=true
  return true
 }
 function goal(s){
  if(s.story.jinok)return Jinok.goal(s)
  if(RiceStory.active(s.story))return RiceStory.goal(s)
  const q=s.story
  switch(q.node){
   case 'job':return [0,0,'마포 장터에서 강화로 갈 일감을 고르자.']
   case 'delivery':return q.job==='cloth'?[2,1,'강화 객주에 무명 세 짐을 넘기자.']:[2,2,'강화 주막에서 두만의 조수에게 서찰을 전하자.']
   case 'family':return [0,1,'마포 객주에 삿자리를 전하고 선수금을 나누자.']
   case 'sail':return [2,5,'강화 나루에서 안흥 물목으로 출항하자.']
   case 'landing':return [5,2,'안흥 주막에서 표류한 배의 행방을 묻자.']
   case 'witness':return [6,2,'군산 주막에서 구조선의 선원을 찾자.']
   case 'salvage':return [6,5,'군산 나루의 어부에게 목함을 찾아 달라고 하자.']
   case 'timber':return [6,3,'군산 창고 옆에서 배의 본을 떠 보자.']
   case 'inspect':return q.public?[6,5,'짐꾼의 소개로 군산 나루 검량대를 조사하자.']:[6,3,'군산 창고에서 보관증 원본을 찾자.']
   case 'proof':return [6,4,'군산 검량소에서 입항 기록 두 장을 대조하자.']
   case 'sunset':return [6,5,'군산 나루에서 검량꾼의 마지막 말을 듣자.']
   case 'done':return [8,0,'제1장 끝 · Q 수첩에서 제2장을 시작하세요.']
   default:return [q.anchor??s.port,-1,'Q 수첩에서 중단한 장면을 계속하세요.']
  }
 }
 const rocks=[[0,2],[1],[2,0],[1]]
 function scene(s){
  if(s.story.jinok)return Jinok.scene(s)
  if(RiceStory.active(s.story))return RiceStory.scene(s)
  const q=s.story
  const go=node=>{q.node=node;q.open=true;q.anchor=s.port}
  const clue=m=>{q.clues.push(m);V.note(s,m)}
  const leave=node=>{go(node);q.open=false;delete q.returnTo}
  const choice=(name,fn)=>[name,typeof fn==='string'?()=>go(fn):fn]
  const page=(art,who,lines,...actions)=>({art,who,lines,actions})
  const next=(name,node)=>choice(name,node)
  const mark=k=>{
   q[k]=true;clue(k==='sack'?'파란 실로 두 번 기운 쌀자루':'사흘 전 난파한 물새가 오늘 입항')
   go(k==='sack'?'stitch':'ink')
  }
  const deliver=cloth=>{
   if(cloth&&!V.take(s.hold,'무명',3).length)return '무명 세 짐이 필요합니다. 장터에서 다시 살 수 있어요.'
   const pay=cloth?45:10
   s.money+=pay;s.rep++;if(cloth)s.profit+=15
   clue((cloth?'무명 납품':'서찰 전달')+' 완료 · '+pay+'냥 수령')
   go('thread')
  }
  function steer(lane){
   if(rocks[q.turn].includes(lane)){
    q.result='tow';q.outcome='예인';go('wreck');return
   }
   q.lane=lane
   if(++q.turn===rocks.length)go('split')
  }
  function recover(result){
   q.result=result
   q.outcome={man:'선원',chest:'목함',both:'선원과 목함'}[result]
   q.man=result!=='chest';q.chest=result!=='man'
   if(q.man){s.help++;s.rep+=2}
   if(result==='both')q.promise=true
   go('caught')
  }
  function land(){
   if(q.result==='tow'){
    s.money=Math.max(0,s.money-15);s.hull=55;s.injury=1;V.advance(s,2)
   }
   // Finish the crossing with the normal day's pay and ration accounting.
   const v=s.trip
   while(v.paid<v.days){
    v.paid++;V.advance(s);s.money=Math.max(0,s.money-V.wage(s));s.food=Math.max(0,s.food-1)
   }
   s.trip=null;s.port=5;s.x=160;s.y=164;s.target=null
   if(!s.visits.includes(5))s.visits.push(5)
   clue('안흥 물목 · '+q.outcome+(q.promise?' / 두만에게 구조 약속':''))
   leave('landing')
  }
  const sub=q.wages||0
  function settle(m){
   q.wages=sub+1;clue(m);leave(q.returnTo);delete q.returnTo
  }
  function release(n){
   if(q.released)return
   q.released=n;q.reserve-=n;s.local[6].stock['쌀']+=n;s.rep+=2
   clue('같은 인장, 다른 길이 · 군산 쌀 '+n+'짐 방출')
   go('opened')
  }
  switch(q.node){
   case 'payroll':return page('ledger','곁이야기  /  주인 없는 품삯',['한 명 몫의 품삯이 석 달째 찾아가지 않은 채다.','받을 이의 이름 대신 파란 점 셋이 찍혀 있다.','곽 서방은 지게꾼들의 수결부터 살피라고 한다.'],next('수결을 비교한다','marks'),choice('지금은 덮어 둔다',()=>leave(q.returnTo)))
   case 'marks':return page('sack','곽 서방',['“글 모르는 일꾼은 손마디를 대고 줄을 긋지요.”','포목전의 자루와 품삯 봉투에는 같은 쪽빛 자국이 있다.','점은 번졌지만 종이에는 세 줄의 골이 남았다.'],choice('빛에 비춰 골의 간격을 옮긴다',()=>settle('품삯 봉투의 수결 · 강화 자리방에서 대조')),next('인주를 덧칠한다','smear'))
   case 'smear':return page('ledger','연화',['“덧칠하면 얕은 골까지 메워지겠어. 다른 수가 없을까?”'],next('다시 살핀다','marks'))
   case 'mat':return page('rope','강화 자리방  /  복례',['“이 손가락 간격을 아는 사람이 있어요. 자리를 짜던 언니가','겨울마다 군산으로 일하러 갔거든요.”','주인이 기다리는 동안 왕골 두 짐을 손질해 달라 한다.'],choice('왕골 두 짐 건넨다',()=>{
    if(!V.take(s.hold,'왕골',2).length)return '강화 장터에 왕골이 있습니다. 없으면 일을 거들어도 됩니다.'
    s.rep++;settle('복례의 소개 · 안흥 소금가마의 옥단')
   }),choice('하루 동안 직접 돕는다',()=>{V.advance(s);settle('하루를 함께 일하다 · 안흥 소금가마의 옥단')}),choice('장터에 다녀온다',()=>leave(q.returnTo)))
   case 'kiln':return page('harbor','안흥 소금가마  /  옥단',['“내 손이 맞아요. 그런데 그 품삯은 내 몫이 아니에요.”','“그날은 다친 나 대신 세 사람이 짐을 날랐어요.','군산에서 만날 텐데, 똑같이 나누진 말아 줘요.”'],next('세 사람의 몫을 묻는다','shares'))
   case 'shares':return page('ledger','품삯 열두 냥',['“늦게 온 동이는 두 냥. 남은 것 중 막내가 셋을 받을 때','형은 둘을 받기로 했어요. 형이 먼저 돌아갔거든요.”','동이, 막내, 형 순서로 장부에 적어 보자.'],next('2냥 · 4냥 · 6냥','recount'),choice('2냥 · 6냥 · 4냥',()=>settle('옥단의 수결 확인 · 군산 객주에서 품삯 지급')),next('2냥 · 5냥 · 5냥','recount'))
   case 'recount':return page('ledger','옥단',['“두 냥을 빼고 열 냥을 다섯 몫으로 쪼개요. 막내가 세 몫.”'],next('다시 계산한다','shares'))
   case 'payday':return page('sack','군산 객주  /  마지막 품삯',['세 사람이 줄지어 앉았다. 곽 서방이 따로 봉해 둔 열두 냥을','나눠 주자, 동이가 작은 주머니를 하나 꺼냈다.','“파란 실은 제가 묶었어요. 두 배의 짐이 섞이지 말라고.”'],choice('세 사람의 수결을 남긴다',()=>{
    s.rep+=3;settle('품삯 지급 완료 · 파란 실은 두 배의 짐을 가르는 표식')
   }))
   case 'dawn':return page('harbor','제1장   두 번 찍힌 도장',['마포  /  이른 새벽','아버지가 보증한 곡물선 물새가 가라앉은 지 사흘째.','스물세 집의 보관금을 돌려줄 날이 다가온다.'],next('객주의 문을 열다','porter'))
   case 'porter':return page('sack','짐꾼  곽 서방',['“아씨, 웬일로 여기 계시오? 물새 짐은 다 내렸는데.”','“물새요? ……그 배 상 치른 지 오늘로 사흘인데요.”','짐꾼이 젖은 쌀자루와 입항 장부를 번갈아 본다.'],choice('쌀자루 살피기',()=>mark('sack')),choice('장부 펼치기',()=>mark('ledger')))
   case 'stitch':return page('sack','연화',['“이건 내가 돌려보낸 자루예요. 실밥이 파랗잖아요.”','겉실 아래, 같은 매듭이 한 번 더 숨어 있다.'],q.ledger?next('짐꾼의 말을 듣는다','disclose'):choice('입항 장부 확인',()=>mark('ledger')))
   case 'ink':return page('ledger','입항 장부',['오늘 새벽  /  강화에서 온 물새  /  쌀 두 짐','인주가 채 마르지 않았다. 창고의 도장도 틀림없다.'],q.sack?next('짐꾼의 말을 듣는다','disclose'):choice('자루의 실밥 확인',()=>mark('sack')))
   case 'disclose':return page('ledger','곽 서방',['“증인 노릇이라면 하지요. 다만 여기서 책을 펴면','군산 쪽에도 금세 말이 돌 겁니다.”','공개하면 증인이 남고, 사본을 뜨면 조용히 조사할 수 있다.'],
    choice('부두에서 장부 공개',()=>{q.public=true;clue('곽 서방의 서명 · 공개 장부');leave('job')}),
    choice('몰래 사본을 떠 둔다',()=>{q.public=false;clue('접어 둔 사본 · 창고 인장');leave('job')}))
   case 'job':return page('harbor','마포 포목전',['“강화행이오? 객주에 무명 세 짐만 넘겨주면 좋겠소.”','무명은 30냥을 내고 45냥을 받는다.','빈 배로 가려면 주막에 서찰 한 통을 전해도 좋다.'],choice('무명 세 짐 매입  −30냥',()=>{
    if(s.money<30||V.load(s.hold)+3>V.capacity(s))return '30냥과 빈칸 셋이 필요해요. 서찰은 짐칸이 필요 없습니다.'
    s.money-=30;for(let i=0;i<3;i++)s.hold.push(V.item(s,'무명',10))
    q.job='cloth';clue('강화 객주 · 무명 세 짐');leave('delivery')
   }),choice('서찰을 맡는다',()=>{q.job='letter';clue('강화 주막 · 조수에게 줄 서찰');leave('delivery')}))
   case 'delivery':return q.job==='cloth'?page('ledger','강화 객주  복례',['“천을 기다리던 집이 셋이나 돼요. 고마워요.”','복례가 내민 인수증 뒤로 물새 선주의 서명이 비친다.'],choice('무명 세 짐 납품  +45냥',()=>deliver(true))):page('rope','두만의 조수  길동',['“제 편지네요. 뒤에 그려진 닻 모양이 보입니까?”','그는 창밖에 매어 둔 배를 가리켰다.'],choice('서찰 전달  +10냥',()=>deliver(false)))
   case 'thread':return page('rope','강화  /  나룻가',['파란 닻줄 끝에 매듭이 두 개. 쌀자루와 같은 솜씨다.','“두만 어른께 배웠어요. 혼자 두 줄을 잡을 수 있죠.”','안흥으로 떠나기 전에 한 가지 일을 더 할 수 있다.'],
    next('매듭을 배운다','knot'),choice('마포로 삿자리 두 짐  −30냥',()=>{
     if(s.money<30||V.load(s.hold)+2>V.capacity(s))return '30냥과 빈칸 둘이 필요합니다.'
     s.money-=30;s.hold.push(V.item(s,'삿자리',15),V.item(s,'삿자리',15));leave('family')
    }),choice('나루로 바로 간다',()=>leave('sail')))
   case 'family':return page('sack','마포  /  빈 대청',['“아직 물새 소식이 없어요? 아이가 밤마다 문을 열어 봐요.”','삿자리 값 44냥 가운데 12냥을 선원 가족에게 건넨다.'],choice('두 짐 인도 · 내 몫 32냥',()=>{
    if(!V.take(s.hold,'삿자리',2).length)return '삿자리 두 짐이 필요합니다.'
    s.money+=32;s.profit+=2;s.rep+=2;q.family=true;clue('물새 선원의 가족에게 선수금 전달');leave('sail')
   }))
   case 'knot':return page('rope','길동의 매듭 수업',['“파란 줄은 고리 아래로. 흰 줄은 위로. 당길 때는 둘을 같이.”','물살이 세어질수록 두 줄이 서로를 붙잡아 준다.'],next('한번 묶어 본다','tie'))
   case 'tie':return page('rope','어느 줄을 먼저 넣을까?',['고리를 한 손에 쥐었다. 반대쪽에서 길동이 줄을 당긴다.'],next('흰 줄부터 아래로','loose'),next('파란 줄부터 아래로','pull'))
   case 'loose':return page('rope','길동',['“어이쿠, 풀렸네. 파란 줄이 아래에 와야 해요.”'],next('다시 묶는다','tie'),choice('그만두고 출발',()=>leave('sail')))
   case 'pull':return page('rope','흰 줄을 위로 넘겼다',['“자, 이제 당겨 보세요!”'],choice('두 줄을 함께 당긴다',()=>{q.knot=true;clue('길동에게 두 줄 매듭을 배웠다');leave('sail')}),next('한 줄씩 당긴다','loose'))
   case 'sail':return page('harbor','강화 나루',['“안흥 여울은 어제와 오늘이 다릅니다. 표목만 믿지 마세요.”','해도에서 안흥을 골라 출항하면 물목에 닿는다.'],choice('안흥행 준비',()=>{q.open=false;return 'book'}))
   case 'shoal':return page('reef','안흥량  /  사라진 표목',['거품 사이로 검은 바위가 드러난다. 물살이 갈라진다.','왼쪽에서 오른쪽으로, 한 칸씩 안전한 수로를 고르자.','첫 줄은 가운데가 깊다. 바위에 닿으면 예인된다.'],next('직접 키를 잡는다','steer'),next('두만에게 키를 맡긴다','split'))
   case 'steer':return page('reef','수로 선택   '+(q.turn+1)+' / 4',['금빛 테두리가 다음 물길이다. 검은 암초를 피하자.','파란 물살을 고르면 한 칸 전진한다.'],...[0,1,2].map(i=>choice(['위쪽','가운데','아래쪽'][i],()=>steer(i))))
   case 'wreck':return page('drift','좌초',['배 밑이 긁히고 키가 꺾였다. 가까스로 예인줄을 잡았다.','어선이 선원을 구했지만 목함은 바다에 남았다.','이틀 경과 · 예인료 최대 15냥 · 주막에서 치료 가능'],choice('안흥 나루로',land))
   case 'split':return page('drift','두만  /  갈라지는 물살',['“왼편에 사람이다! 오른편엔 물새의 인장이 찍힌 궤짝이야!”',q.knot||s.crew.includes(0)?'줄 두 개를 함께 던질 수 있다. 대신 두만에게 빚이 남는다.':'한쪽을 잡으면 다른 쪽은 멀어진다. 뒤에서 어선이 다가온다.'],choice('선원에게 줄을 던진다',()=>recover('man')),choice('목함부터 붙잡는다',()=>recover('chest')),...(q.knot||s.crew.includes(0)?[choice('두만과 함께 둘 다 구조',()=>recover('both'))]:[]))
   case 'caught':return page('drift',q.outcome+' 확보',[q.man?'“물새가 둘이었소. 나도 내 눈을 못 믿겠더이다.”':'뒤따르던 어선이 물에 빠진 선원을 끌어올렸다.',q.chest?'목함 뚜껑 사이로 통영 공방의 영수증이 보인다.':'목함은 여울 너머로 떠내려갔다.',q.promise?'“다음에는 내 배가 부르면 꼭 와 주시오.”':'안흥으로 뱃머리를 돌렸다.'],choice('안흥에 입항',land))
   case 'landing':return page('harbor','안흥 주막  /  불 꺼진 가마',['“군산에 같은 깃발을 단 배가 또 들었다던데.”',q.public?'“마포에서 소문이 나서 창고가 닫혔어. 곽 서방 이름을 대 봐.”':'“아직 창고 문은 열려 있어. 조용히 들어가.”'],choice('가진 증거로 군산행',()=>leave(q.man||q.chest?'inspect':'timber')),...(!q.man?[choice('군산에서 선원 수소문',()=>leave('witness'))]:[]),...(!q.chest?[choice('군산에 목함 인양 부탁',()=>leave('salvage'))]:[]))
   case 'witness':return page('rope','군산 주막  /  젖은 버선',['어선에서 내린 선원이 부러진 자를 꺼낸다.','“원래 타던 배보다 꼭 이만큼 더 길었소.”'],choice('증언을 받아 적는다',()=>{q.man=true;clue('다른 배에 옮겨 탄 선원의 증언');leave('inspect')}))
   case 'salvage':return page('drift','군산 나루  /  인양꾼',['“바위틈에 걸린 궤짝 말이오? 품삯이 들 텐데.”'],choice('인양료 8냥 지불',()=>{
    if(s.money<8)return '돈이 모자라면 목재 본을 뜰 수 있습니다.'
    s.money-=8;q.chest=true;clue('인양한 목함에서 공방 영수증 확보');leave('inspect')
   }),choice('목재 본으로 대신한다',()=>leave('timber')))
   case 'timber':return page('rope','창고 옆 목재장',['목수가 배 밑판의 본 위에 먹 묻은 종이를 댄다.','“본이 둘이라오. 짧은 쪽을 여기 포개 보시오.”'],choice('탁본을 챙긴다',()=>{q.rubbing=true;clue('배 밑판의 탁본 두 장');leave('inspect')}))
   case 'inspect':return page('ledger',q.public?'군산 나루  /  부두 검량대':'군산 창고  /  원본 대조',[q.public?'“곽 서방이 보냈다면 믿을 만하지. 이쪽으로 오시오.”':'“입항 장부를 베껴 왔다고요? 이 보관증과 맞춰 보시오.”','두 장의 인장에 같은 이가 빠져 있다. 어느 쪽도 위조가 아니다.','검량소에 무엇을 내밀까?'],...[q.man&&'선원 증언',q.chest&&'공방 영수증',q.rubbing&&'목재 탁본'].filter(Boolean).map(k=>choice(k,()=>{q.evidence=k;clue('검량 근거 · '+k);leave('proof')})))
   case 'proof':return page('proof','군산 검량소  /  '+q.evidence,['두 기록이 한 배의 것일 수 없다는 증거를 짚어 보자.'],next('쌀 무게','weight'),next('입항 날짜','date'),next('선체 길이','length'))
   case 'weight':return page('proof','검량꾼',['“쌀 두 짐은 마포에서 내렸소. 그러니 무게가 다르지.”'],next('다시 대조','proof'))
   case 'date':return page('proof','검량꾼',['“사흘이면 배 한 척이 여기까지 올 수 있소.”'],next('다시 대조','proof'))
   case 'length':return page('proof','연화',['“배가 사흘 만에 석 자나 자랐다는 말씀입니까?”','검량꾼이 봉인된 쌀 여덟 짐의 처분을 내게 맡겼다.','전부 내놓을까, 절반은 선원 가족의 몫으로 남길까?'],choice('장터에 여덟 짐 방출',()=>release(8)),choice('네 짐 방출 · 네 짐 보관',()=>release(4)))
   case 'opened':return page('sack','군산  /  열리는 곡간',['수레가 지나갈 때마다 비어 있던 장터가 채워진다.','쌀 '+q.released+'짐이 시장에 들어갔다. 남은 보관분 '+q.reserve+'짐.','검량꾼이 저녁 나루에서 만나자고 한다.'],choice('나루로 가자',()=>leave('sunset')))
   case 'sunset':return page('sunset','검량꾼',['“도장은 맞아요. 두 번 다 내가 찍었소.”','“……강경 장이 서는 날, 쌀을 제일 싸게 파는 집을 찾으시오.”',q.wages===4?'동이가 가리킨 두 번째 깃발이 저녁 강을 건넌다.':'저물녘, 물새의 깃발이 다시 강을 건넌다.'],choice('장부에 마지막 줄을 적는다',()=>{clue('강경 장날 · 가장 싼 쌀을 파는 집');go('done')}))
   case 'done':return page('sunset','제1장 끝   /   두 번 찍힌 도장',[q.public?'곽 서방의 서명이 온전한 증언으로 남았다.':'접어 둔 사본은 아직 나만의 비밀이다.',q.outcome+'  ·  '+q.evidence+'  ·  쌀 '+q.released+'짐 방출','다음 이야기  「쌀값을 낮춘 도둑」'],choice('제2장으로',()=>RiceStory.start(s)),choice('자유롭게 장사하기',()=>leave('done')),choice('저장 후 DOS로',()=> 'exit'))
  }
 }
 return {start,goal,rocks,scene,errand,beginErrand}
})()
