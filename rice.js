// Yeonhwa II. World actions earn introductions. Each scene stores only its facts.
const RiceStory=(()=>{
 const V=Voyage
 const active=q=>q?.node?.startsWith('rice.')
 function fame(s){
  const q=s.story
  const trade=(q?.sales?.length||0)+s.deliveries+s.local.reduce((n,l)=>n+l.level,0)
  return {trade,chart:s.visits.length,aid:s.help+(q?.escorts||0)}
 }
 const summary=s=>{
  const f=fame(s)
  return '상인 평판 '+f.trade+'   답사 '+f.chart+'곳   구조·호위 '+f.aid+'회'
 }
 function source(s){
  const f=fame(s)
  return f.trade?'거래처':f.aid?'선원':f.chart>=5?'뱃사공':null
 }
 function go(s,node,open=true){
  Object.assign(s.story,{node:'rice.'+node,anchor:s.port,open})
 }
 function start(s){
  const q=s.story
  if(q.node!=='done'||q.rice)return
  q.rice={start:s.day,prior:s.visits.includes(8)}
  go(s,'home')
 }
 const until=s=>(5-(s.day+8)%5)%5
 const waiting=s=>s.day>s.story.rice.start&&source(s)
 function goal(s){
  const q=s.story,r=q.rice,p=s.port
  switch(q.node){
   case 'rice.roam':
    if(waiting(s))return [p,2,'주막에 나를 찾는 사람이 있다.']
    return [p,2,source(s)?'하루 뒤 주막 또는 다음 기항지에서 소식을 듣자.':'납품·구조 1회 또는 다섯 고을 답사 후 주막으로.']
   case 'rice.fair':
    return [8,0,until(s)?'강경 오일장까지 '+until(s)+'일 · 장터에서 대기 가능.':'강경 장날이다. 쌀 좌판을 찾아보자.']
   case 'rice.hunt':
    if(!r.weaver)return [7,4,r.captain?'진옥의 문서를 한산 직물전으로 가져가자.':'한산 직물전에서 자루 확인 · 해로에선 진옥 수소문.']
    if(!r.captain)return [s.port,5,'뱃길로 떠나 진옥을 찾거나 나루에 전갈을 맡기자.']
    return [0,1,'마포 객주로 돌아가 보증 장부를 열자.']
   case 'rice.return':return [0,1,'마포 객주로 돌아가 보증 장부를 열자.']
   case 'rice.outcome':return [p,-1,'제2장 끝 · Q 수첩에서 결산을 다시 볼 수 있다.']
   default:return [q.anchor,-1,'수첩에서 대화를 이어 가자.']
  }
 }
 function clue(s,msg){
  s.story.clues.push(msg)
  V.note(s,msg)
 }
 function news(s){
  const q=s.story
  if(q?.node!=='rice.roam'||!waiting(s))return false
  q.rice.source=source(s)
  clue(s,q.rice.source+'의 전갈 · 강경 오일장의 싼 쌀')
  go(s,'letter')
  return true
 }
 function meet(s){
  const q=s.story,v=s.trip
  if(q?.node!=='rice.hunt'||q.rice.captain||!v||v.seen||v.walk||v.progress<v.days*.45||!v.paid)return false
  v.seen=true
  go(s,'signal')
  return true
 }
 function site(s,i){
  const q=s.story
  if(!active(q))return false
  if(q.node==='rice.hunt'){
   return (i===5&&!q.rice.captain)||(i===4&&s.port===7&&!q.rice.weaver)
  }
  const [p,b]=goal(s)
  return s.port===p&&i===b
 }
 function enter(s,i){
  if(!site(s,i))return false
  const q=s.story
  if(q.node==='rice.roam')return news(s)
  if(q.node==='rice.hunt')go(s,i===5?'messenger':'loom')
  else if(q.node==='rice.fair'&&!until(s))go(s,'stall')
  else q.open=true
  return true
 }
 function scene(s){
  const q=s.story,r=q.rice
  const page=(art,who,lines,...actions)=>({art,who,lines,actions})
  const pick=(name,fn)=>[name,typeof fn==='string'?()=>go(s,fn):fn]
  const record=msg=>clue(s,msg)
  const out=node=>go(s,node,false)
  const next=()=>out(r.weaver&&r.captain?'return':'hunt')
  const offer=(name,route)=>pick(name,()=>{
   if(route==='buy'){
    if(s.money<14||V.capacity(s)-V.load(s.hold)<4)return '14냥과 네 칸이 필요합니다. 좌판을 돕는 길도 있어요.'
    s.money-=14;s.hold.push(V.item(s,'쌀',7),V.item(s,'쌀',7))
    record('강경에서 쌀 두 짐 매입 · 한 짐에 7냥')
   }else{
    V.advance(s);s.rep++
    s.local[8].stock['쌀']=(s.local[8].stock['쌀']??10)+2
    record('강경 장꾼에게 쌀 두 짐을 풀고 나룻삯 증언을 얻었다.')
   }
   r.route=route;go(s,'scar')
  })
  function pledge(kind){
   const atSea=!!s.trip
   r.captain=kind
   if(kind==='line'){
    if(!q.promise){if(s.food<3)return '나눠 줄 식량이 부족합니다. 사본을 부탁할 수 있어요.';s.food-=2}
    else r.promiseKept=true
    s.rep+=2
   }
   record(kind==='line'?'진옥의 원본 · 구조선 선원 명부':'진옥의 필사본 · 호송 비용 명세')
   next()
   if(atSea)return 'resumeVoyage'
  }
  function evidence(){
   r.weaver=true
   record('한산 직물전 · 파란 실은 어머니가 쓰던 보증 표식')
   next()
  }
  function finish(publicBook){
   if(r.verdict)return
   r.verdict=publicBook?'공동 장부':'사인 보증'
   if(publicBook){s.rep+=3;r.debt=0}
   else{s.debt+=24;s.money+=24;r.debt=24}
   record(r.verdict+' · 스물세 번째 이름은 연화')
   go(s,'closing')
  }
  switch(q.node){
   case 'rice.home':return page('memory','제2장   쌀값을 낮춘 도둑',[
    '열두 살 때 나는 어머니의 수결을 꼭 닮게 따라 그렸다.',
    '어머니는 종이를 반으로 찢었다. “네 이름은 네가 써.”',
    '군산에서 본 쌀자루에는 그 수결이 박혀 있었다.'],
    pick('어머니가 남긴 종이를 편다','fold'))
   case 'rice.fold':return page('ledger','연화  /  스물세 번째 이름',[
    '아버지가 맡은 돈은 스물세 집 몫. 집에서 가져온 명부에는',
    '스물두 집만 있다. 맨 아래의 빈 한 줄에 파란 실밥이 걸렸다.',
    q.public?'장부를 공개했으니 벌써 내 이름이 돌고 있을 테지.':'사본은 품에 있다. 어느 집부터 물어야 할까.'],
    pick('사람들 사이에 소문을 놓는다',()=>{record('물새 객주 · 보관금 명부에서 한 집이 비었다.');out('roam')}))
   case 'rice.roam':return page('harbor','소식 기다리기',[summary(s),'주막에 들르거나 항해를 계속하자.'],pick('거리로',()=>out('roam')))
   case 'rice.letter':return page('sack',r.source+'에게서 온 전갈',[
    r.source==='거래처'?'“외상 떼먹을 사람은 아니라기에 장부 한 장을 보냅니다.”':r.source==='선원'?'“구조받은 배에서 들었소. 다음 장에 그 자가 또 온다오.”':'“이만큼 돌아다닌 선주라면 저 깃발을 아시겠지.”',
    r.prior?'지난번 강경에서 본 빈 좌판. 장날에만 그 집이 문을 연다.':'강경 장날, 파란 실로 꿰맨 쌀을 절반 값에 파는 집이 있다.',
    q.released===4?'보관한 네 짐에는 손댄 흔적이 없다. 어디서 난 쌀일까?':'군산에서 여덟 짐을 다 풀었다. 또 남은 물량이 있었을까?'],
    pick('강경 장날을 수첩에 적는다',()=>out('fair')))
   case 'rice.fair':return page('market','강경  /  접힌 좌판',[
    '장꾼이 손가락으로 바닥의 다섯 금을 짚었다.',
    '다음 장까지 '+until(s)+'일. 좌판을 펴는 일을 도우며 묵을 수 있다.',
    '기다리면 납기와 생선의 기한도 흐른다.'],pick('장날까지 일을 돕는다',()=>{V.advance(s,until(s));go(s,'stall')}),pick('다른 일을 먼저 한다',()=>out('fair')))
   case 'rice.stall':return page('market','강경  /  한 짐에 일곱 냥',[
    '“싸다고 다 훔친 쌀인가? 오늘 안 팔면 배를 댄 값이 더 드는데.”',
    '좌판 밑에 네 짐 중 두 짐이 남았다. 사면 영수증을 받을 수 있다.',
    '직접 장꾼들에게 나눠 팔면 일손을 보탠 품으로 사정을 듣는다.'],
    offer('두 짐 사서 영수증 확인','buy'),offer('하루 동안 판매를 돕는다','share'))
   case 'rice.scar':return page('memory','연화  /  오래된 버릇',[
    r.route==='buy'?'영수증의 수취인 칸에 내 이름이 있다. 나는 아직 이름을 말하지 않았다.':'“그때 보증서에 이름을 쓴 애가 연화라던데. 열두 살이랬지.”',
    '연 자의 마지막 획을 바깥으로 빼는 버릇. 그날 내가 쓴 글씨다.',
    q.wages===4?'동이가 짐을 가른 파란 실을 가리킨다. “한산 베예요.”':'자루는 한산에서, 호송장은 마산 선장 진옥에게서 왔다.'],
    pick('두 단서를 따로 기록한다',()=>{record('한산의 자루와 호송 선장 진옥 · 순서 자유');out('hunt')}))
   case 'rice.loom':return page('rope','한산 직물전  /  소월',[
    '“여기 세 땀을 보세요. 돈을 빌린 표가 아니라 갚은 표예요.”',
    r.captain?'진옥의 문서를 포개자 빈 줄과 실밥의 폭이 같다.':'“호송장도 가져가세요. 진옥 선장이 뒷면에 적어 뒀을 거예요.”',
    q.family?'“마포에서 선수금을 받은 집이 이 반쪽을 지켜 줬어요.”':'낡은 베에 열두 살 내 손의 폭이 고스란히 남아 있다.'],
    pick('실밥을 풀어 뒷면을 본다','stitches'))
   case 'rice.stitches':return page('ledger','소월',['“아씨 어머니가 선원들의 삯을 먼저 내셨어요.”','“대신 자기 집 쌀을 팔아 그 돈을 메우라고 한 거죠.”','그날 밤 어머니가 찢은 종이는 보증서 한 쌍이었다.'],pick('남은 절반을 챙긴다',evidence))
   case 'rice.messenger':return page('harbor','나루  /  진옥에게 닿는 길',['물길로 출항하면 진옥의 호송선을 만날 수 있다.','배를 띄우기 어렵다면 이틀 뒤 선장의 답장을 받자.','기다리면 기한이 있는 화물과 계약에도 이틀이 흐른다.'],
    pick('직접 찾아간다',()=>{out('hunt');return 'chart'}),pick('이틀 뒤 답장을 받는다',()=>{r.messenger=true;V.advance(s,2);return pledge('copy')}))
   case 'rice.signal':return page('convoy','바다에서  /  마산 선장 진옥',[
    '“물새의 두 번째 선주가 당신이오? 이름은 숱하게 봤소.”',
    r.weaver?'한산에서 가져온 반쪽짜리 보증서가 진옥의 손에서 펄럭인다.':'“파란 매듭은 한산 사람만 알아볼 거요. 한번 물어보시오.”',
    q.promise?'두만과의 약속을 들은 진옥이 빈 예인줄을 건넨다.':'뒤처진 배가 있다. 식량 두 몫을 나눠 주면 원본을 볼 수 있다.'],
    pick(q.promise?'약속대로 배를 예인한다':'식량 두 몫을 나눈다',()=>pledge('line')),pick('명세만 베껴 간다',()=>pledge('copy')))
   case 'rice.return':return page('memory','마포  /  수복이 감춰 둔 상자',[
    q.public?'“곽 서방이 이미 서명했네. 자네 이름을 더 숨길 수가 없어.”':'“자네가 베낀 사본 말이야. 뒷면에 숯가루를 문질러 봐.”',
    r.captain==='line'?'호송 명부에서 어머니 이름 밑에 내 손도장이 나타났다.':'호송비 명세의 빈 줄에 얹으니 내 이름이 나타났다.',
    '“어머니가 맡긴 스물세 번째 집의 보관금, 그게 네 몫이다.”'],
    pick('쌀값 장부와 나란히 놓는다','audit'))
   case 'rice.audit':return page('audit','누가 이익을 보았나',[
    '쌀 네 짐을 팔아 받은 돈에서 구조선의 비용을 빼 보자.',
    '가족에게 돌아가지도, 장부에서 사라지지도 않은 돈은 얼마일까?'],
    pick('여덟 냥','wrong'),pick('열여섯 냥','truth'),pick('스물여덟 냥','wrong'))
   case 'rice.wrong':return page('audit','수복',['“쌀 한 짐 값이 일곱 냥. 구조선 두 척에 여섯 냥씩 썼지.”','“남은 돈을 누구 이름으로 맡겼는지가 중요해.”'],pick('다시 셈한다','audit'))
   case 'rice.truth':return page('ledger','연화',['어머니는 내 이름으로 열여섯 냥을 남겼다. 그런데 아버지는','그 돈까지 스물세 집의 공동 보관금으로 적었다.','도둑을 찾으러 왔다가 내가 돈을 두 번 청구할 뻔했다.'],pick('내 이름으로 새 장부를 쓴다','sign'))
   case 'rice.sign':return page('memory','내 이름은 내가 쓴다',[
    '공동 장부를 열면 내 몫까지 모두에게 알린다. 신용이 3 오른다.',
    '내 이름으로 24냥을 빌리면 사람들 이름을 가릴 수 있다.',
    '차입금은 회계소에서 갚는다. 30일마다 이자가 붙는다.'],
    pick('스물세 집과 함께 서명',()=>finish(true)),pick('내 이름으로 24냥 차입',()=>finish(false)))
   case 'rice.closing':return page('sunset','연화가 처음 쓴 편지',[
    '어머니, 오늘 처음으로 제 이름을 똑바로 썼어요.',
    r.verdict==='공동 장부'?'글씨가 서툰 사람들과 나란히 손도장을 눌렀어요.':'제 이름으로 빚을 졌어요. 이자도 제가 내야겠지요.',
    r.promiseKept?'두만과의 약속을 지킨 덕에 진옥이 개성 소개장을 보냈다.':'수복이 개성에서 온 기한 나흘짜리 어음을 내밀었다.'],
    pick('제2장 결산',()=>go(s,'outcome')))
   case 'rice.outcome':return page('sunset','제2장 끝   /   쌀값을 낮춘 도둑',[
    r.verdict+'  ·  '+(r.route==='buy'?'매입 영수증':'장꾼의 증언')+'  ·  '+(r.captain==='line'?'명부 원본':'명세 사본'),
    summary(s),'다음 이야기  「나흘짜리 신용」  /  제3장 예고'],
    pick('자유롭게 장사하기',()=>out('outcome')),pick('저장 후 DOS로',()=> 'exit'))
   default:throw new Error('Unknown RiceStory scene '+q.node)
  }
 }
 return {active,start,goal,scene,site,enter,news,meet,summary,fame}
})()
