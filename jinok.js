// Each run keeps a snapshot. A later save by Yeonhwa never rewrites a voyage.
const Jinok=(()=>{
 const V=Voyage
 function echo(other){
  const r=other?.story?.rice
  return !r?.captain?'독립 항해':r.messenger?'나루의 답장':r.promiseKept?'두만의 약속':r.captain==='line'?'식량 두 몫':'바다의 사본'
 }
 function start(other){
  const s=V.initial()
  Object.assign(s,{port:13,visits:[13],captain:'진옥',company:'갈매기 호송대',first:4,boat:1,crew:[0],food:24})
  s.story={version:1,jinok:true,node:'flags',open:true,anchor:13,clues:[],echo:echo(other),trust:0,damage:0}
  return s
 }
 const legs={strait:[13,12,'마산에서 통영으로 두 배를 호송하자.'],wake:[12,10,'통영에서 영산포로 출항해 뒤를 살피자.'],crossing:[9,6,'법성포에서 군산으로 호송장을 옮기자.']}
 function goal(s){
  const q=s.story,l=legs[q.node]
  if(l)return [l[0],5,l[2]]
  switch(q.node){
   case 'muster':return [13,1,'마산 객주에서 두 선장의 말을 듣자.']
   case 'dock':return [12,4,'통영 공방에서 깃발의 자개 단추를 확인하자.']
   case 'witness':return [10,2,'영산포 주막에서 빈 배를 몰던 아이를 찾자.']
   case 'tally':return [9,3,'법성포 창고에서 인부들의 삯을 대조하자.']
   case 'hearing':return [6,1,'군산 객주에서 호송료를 정산하자.']
   case 'end':return [s.port,-1,'진옥전 제2장 결산 다시 보기']
   default:return [q.anchor,-1,'수첩에서 대화를 계속하자.']
  }
 }
 function escorting(s){
  const v=s.trip,l=legs[s.story?.node]
  return !!(s.story?.jinok&&v&&l&&v.from===l[0]&&v.to===l[1])
 }
 function meet(s){
  const q=s.story,v=s.trip
  if(!escorting(s)||v.seen||v.progress<v.days*.45)return false
  v.seen=true;v.convoy=true;q.open=true
  q.node={strait:'shoals',wake:'pursuit',crossing:'message'}[q.node]
  return true
 }
 function scene(s){
  const q=s.story,n=q.node,slow=q.lead==='벼리'
  const page=(art,who,lines,...actions)=>({art,who,lines,actions})
  const go=(node,open=true)=>{Object.assign(q,{node,open,anchor:s.port})}
  const log=m=>{q.clues.push(m);V.note(s,m)}
  const pick=(name,f)=>[name,typeof f==='string'?()=>go(f):f]
  const leave=node=>()=>go(node,false)
  const sail=node=>()=>{go(node,false);return 'resumeVoyage'}
  const lead=name=>()=>{q.lead=name;log('기함 '+name+' · 후미 '+(name==='벼리'?'제비':'벼리'));go('strait',false)}
  function command(move){
   const safe=slow?move===1:move===2
   q.order=move
   if(safe){q.trust++;s.rep++;log('두 깃발이 나란히 물목을 지났다.')}
   else if(move===3){V.advance(s);log('밀물을 기다려 하루를 썼다.')}
   else{q.damage+=8;s.hull=Math.max(1,s.hull-8);log('후미를 건져 내다 선체가 8 상했다.')}
   go('wakeup')
  }
  function intercept(move){
   q.move=move
   if(move===1){s.hull=Math.max(1,s.hull-5);q.damage+=5;q.proof='빈 배의 노';q.trust++}
   if(move===2){q.proof='답신 깃발';if(q.trust)s.rep+=2;else V.advance(s)}
   if(move===3){q.proof='물에 뜬 나막신';s.money+=8}
   log('영산포 물길 · '+q.proof);go('aftermath')
  }
  function resolve(shared){
   if(q.verdict)return
   q.verdict=shared?'두 척의 선장':'한 척의 대리인'
   q.pay=shared?12:30;s.money+=q.pay-(q.paid?0:12);s.rep+=shared?3:1
   log(q.verdict+' · 호송료 '+q.pay+'냥');go('letter')
  }
  if(legs[n]){
   const [,to,task]=legs[n]
   return page('fleet','갈매기 호송대  /  '+V.C[to].name+'행',[task,'기함 '+q.lead+'  ·  대열 신뢰 '+q.trust+'  ·  호송 중 손상 '+q.damage,'다른 항로에서는 자유롭게 거래할 수 있다.'],
    pick('출항 준비',()=>{q.open=false;return {to}}),pick('거리로',leave(n)))
  }
  switch(n){
   case 'flags':return page('convoy','진옥전  一   둘로 갈린 깃발',[
    '아버지가 마지막으로 돌아온 날, 나는 닻을 올리지 못했다.',
    '선장의 귀항을 알리는 북이 울렸는데도 맨 뒤의 배가 오지 않았다.',
    '그날부터 나는 배를 뒤에서부터 센다. 오늘은 한 척이 더 있다.'],pick('마산 객주로 간다',leave('muster')))
   case 'muster':return page('fleet','마산  /  호위 한 척, 깃발 둘',[
    '벼리  ·  쌀 열두 짐. 흘수가 깊다. 노 선장은 물때를 기다린다.',
    '제비  ·  빈 쌀자루. 발이 빠르다. 어린 선장은 먼저 달려 나간다.',
    '앞배가 속도를 정한다. 뒷배는 내 북소리만 들을 수 있다.'],
    pick('벼리를 기함으로',lead('벼리')),pick('제비를 기함으로',lead('제비')))
   case 'shoals':return page('fleet','통영 물목  /  '+q.lead+' 선두',[
    slow?'벼리가 얕은 여울 앞에서 멎었다. 뒤의 제비가 들이닥친다.':'제비가 여울을 건넜다. 벼리가 같은 길로 들어서면 바닥이 닿는다.',
    '짧게 두 번은 후미 정지, 길게 한 번은 후미를 바깥골로 돌린다.',
    slow?'바깥골 입구는 앞배가 막고 있다.':'여기서 멈추면 벼리는 썰물에 얹힌다.'],
    pick('두 번 짧게  /  후미 정지',()=>command(1)),pick('한 번 길게  /  바깥골',()=>command(2)),pick('둘 다 닻 내리기  /  하루',()=>command(3)))
   case 'wakeup':return page('fleet','마지막 배의 대답',[q.clues.at(-1),'북을 거두자 배 뒤에서 세 번째 북소리가 났다.','두 배의 뱃머리에 똑같은 자개 단추가 빛났다.'],pick('통영까지 호송한다',sail('dock')))
   case 'dock':return page('convoy','통영 공방  /  잘린 자개',[
    '“이건 둘이 맞물려야 새 한 마리가 돼요. 한쪽은 화주가,',
    '다른 쪽은 구조선이 갖지요. 두 척을 한 척 값에 부린 겁니다.”',
    '공방 주인이 내민 본에는 우리 아버지 이름이 새겨져 있었다.'],pick('두 조각을 포갠다',()=>{log('통영 · 아버지가 주문한 한 쌍의 자개');go('second')}))
   case 'second':return page('fleet','진옥전  二   빈 배의 추격',[
    '사공이 뒤를 짚었다. 돛도 짐도 없는 작은 배가 거리를 좁힌다.',
    '마산에서 듣지 못한 세 번째 북소리. 저 배다.',
    '영산포로 가는 동안 누구의 신호를 따르는지 알아내자.'],pick('통영 나루로',leave('wake')))
   case 'pursuit':return page('chase','영산포 앞바다  /  세 번째 북',[
    '빈 배가 후미에 붙었다. 노를 젓는 손이 너무 작다.',
    q.trust?'물목에서 호흡을 맞춘 덕에 거짓 신호를 바로 보낼 수 있다.':'거짓 신호를 맞추려면 하루 동안 배를 세워야 한다.',
    '가로막으면 선체가 5 상한다. 먼저 닿으면 급행 삯 8냥이다.'],
    pick('옆을 막고 배를 댄다',()=>intercept(1)),pick('거짓 귀항 신호를 보낸다',()=>intercept(2)),pick('속도를 높여 따돌린다',()=>intercept(3)))
   case 'aftermath':return page('chase',q.proof,[
    ['','노에 이름이 열둘이나 새겨져 있다. 아이가 내 손에 노를 쥐여 준다.','답신 깃발에 열두 매듭이 묶여 있다. 아이가 주막 쪽을 가리킨다.','나막신에 열두 금이 그어져 있다. 주막 주인이 아이를 건졌다.'][q.move],
    '열둘. 아버지가 돌아온 날, 뒤에 남은 배의 선원 수와 같다.',
    '그날 밤 나는 이름을 하나씩 부르며 잠들곤 했다.'],pick('영산포로 들어간다',sail('witness')))
   case 'witness':return page('convoy','영산포 주막  /  막내 사공',[
    '“제 아버지도 그 배에 탔어요. 우리 열두 집이 구조선을 냈어요.”',
    '“그런데 장부엔 선장 한 사람만 삯을 받았대요. 진옥이란 사람.”',
    '아이의 눈앞에서 나는 입을 열었다. “내가 진옥이다.”'],pick('아이와 법성포 창고를 찾는다',leave('tally')))
   case 'tally':return page('fleet','법성포 창고  /  열두 사람의 엽전',[
    '강경 쌀 네 짐 값 28냥. 예인선 두 척에 여섯 냥씩, 남은 돈 16냥.',
    '내 앞으로 온 열두 냥은 한 푼도 쓰지 않았다. 누굴 줘야 할지 몰라서.',
    '받을 사람들의 명부는 물새의 연화가 찾고 있다.'],pick('군산행 호송장에 이름을 붙인다',()=>{log('예인선 두 척 · 열두 집의 삯 12냥');go('crossing',false)}))
   case 'message':{
    const reply=q.echo==='나루의 답장'
    return page(reply?'fleet':'meeting',reply?'나루에서 온 전갈':'물새의 두 번째 선주  /  연화',[
     {'두만의 약속':'“두만 어른과 약속했어요.” 연화가 예인줄을 잡았다.','식량 두 몫':'연화가 뒤처진 배에 식량 두 몫을 건넸다.','나루의 답장':'사공이 연화의 편지를 내밀었다. 명세를 베껴 보낼 차례다.','바다의 사본':'“명세만 베껴 갈게요.” 연화가 종이를 펼쳤다.','독립 항해':'“진옥 선장님, 저도 이름 하나를 찾으러 왔어요.”'}[q.echo],
     '나는 열두 집의 이름을 읽었다. 마지막은 아까 그 아이의 집이다.',
     '명세에는 배 두 척이, 원본에는 배를 밀어 낸 사람들이 남는다.'],
     pick(['두만의 약속','식량 두 몫'].includes(q.echo)?'명부 원본을 펼친다':'호송비 명세를 베껴 준다',()=>{log('물새와 나눈 기록 · '+q.echo);go('decision')}))
   }
   case 'decision':return page('convoy','진옥  /  삯을 받을 사람',[
    '“저도 아버지 이름으로 받으면 돼요?” 아이가 물었다.',
    '예인료 열두 냥을 지금 나누면 군산까지 남은 길은 내 돈으로 간다.',
    '먼저 군산에 닿으면 아이와 함께 객주에 맡길 수 있다.'],
    pick('열두 집에 지금 지급  /  12냥',()=>{if(s.money<12+(s.trip.days-s.trip.paid)*V.wage(s))return '돈이 모자랍니다. 군산 객주에 맡길 수 있습니다.';s.money-=12;s.rep+=2;q.paid=true;return sail('hearing')()}),
    pick('군산에서 호송료로 지급',sail('hearing')))
   case 'hearing':return page('fleet','군산 객주  /  내 이름이 들어갈 자리',[
    q.paid?'아이가 열두 집의 수결을 내밀었다. 이번에는 빈칸이 없다.':'아래 호송료에서 열두 집의 삯 12냥을 추가로 뗀다.',
    '두 선장을 모두 올리면 내 몫은 12냥, 신용은 3 오른다.',
    '한 척의 대리인으로 남으면 내 몫은 30냥, 신용은 1 오른다.'],
    pick('두 선장의 이름을 올린다',()=>resolve(true)),pick('내 이름 하나로 받는다',()=>resolve(false)))
   case 'letter':return page('convoy','진옥의 항해 일지',[
    '아버지, 그날 남은 배의 열두 집을 오늘 다 만났어요.',
    q.pay===12?'오늘은 선장의 이름을 둘 다 적었어요. 다음엔 삯도 둘로 적겠지요.':'오늘도 장부에는 이름 하나만 남았어요. 제 일지엔 모두 적었지만요.',
    '뭍에 닿은 아이가 마지막으로 북을 쳤다. 이번엔 내가 답했다.'],pick('호송 결산','end'))
   case 'end':return page('fleet','진옥전  /  제2장 끝',[q.verdict+'  ·  호송료 '+q.pay+'냥  /  '+q.echo,'기함 '+q.lead+'  ·  '+q.proof+'  ·  호송 중 손상 '+q.damage,'열두 집의 삯  /  '+(q.paid?'해상 지급':'군산 위탁')],pick('자유롭게 장사하기',leave('end')),pick('저장 후 DOS로',()=> 'exit'))
   default:throw Error('Unknown escort scene '+n)
  }
 }
 return {echo,start,goal,scene,meet,escorting}
})()
