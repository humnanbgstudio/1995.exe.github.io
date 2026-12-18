// Rules shared by the DOS game and the offline economy tests.
const Voyage=(()=>{
 const {cities:C,goods:G}=Joseon
 const links=[[0,1,1],[0,2,2],[2,3,2],[3,4,8],[2,5,3],[5,6,2],[6,7,1],[7,8,1],[6,8,2],[6,9,2],[9,10,3],[9,11,4],[10,12,4],[11,12,4],[12,13,1],[13,14,2],[14,15,9],...Joseon.eastLinks]
 const xy=[[195,130],[283,113],[111,122],[156,79],[73,43],[94,175],[109,219],[198,209],[246,247],[87,266],[119,318],[175,380],[260,331],[331,310],[404,288],[358,47]]
 const boats=[['나룻배',10,1,0],['연안선',18,1,180],['대형 상선',35,.85,460],['쾌속선',15,1.6,320],
  ['어선',12,1.1,90],['마상이',8,1.4,130],['조운선',46,.8,570],['호위선',17,1.3,580],
  ['해상 정크',42,1.3,790],['세키부네',21,1.7,840],['사선',30,1.55,730],['원양 상선',60,1.2,1120],
  ['판옥선',32,.95,980],['복선',68,1.05,1290],['안택선',39,.78,1170],
  ['류큐 무역선',48,1.48,1060],['서양 범선',56,1.35,1560]]
 const upkeep=[0,0,2,0,0,0,2,3,3,4,2,5,5,5,6,4,7]
 const crew=['사공','목수','서기','호위장']
 const arcs=[
 ['서해의 불씨',[5,'장작','젖은 땔감을 바꿔 가마에 불을 지펴 주시오.'],[8,'소금','독마다 소금을 채우면 젓갈 장이 다시 설 거요.']],
 ['낮아진 금강',[6,'목재','수위가 내려갔소. 나루를 더 길게 놓아야 하오.'],[10,'철물','잔교를 고쳐야 작은 배로 곡식을 나를 수 있소.']],
 ['끊긴 자갯길',[11,'약재','풍랑으로 다친 해녀들을 돌볼 약이 필요해요.'],[12,'전복껍데기','마지막 한 상자만 있으면 공방을 열 수 있소.']],
 ['국경의 외상',[4,'종이','빚 문서를 다시 적어 두 상단에 전해야 하오.'],[14,'인삼','북쪽 상단이 맡긴 빚을 삼으로 갚아 주시오.']]]
 const recipes={1:[['목재'],'장작',3,1],2:[['왕골','왕골'],'삿자리',1,1],5:[['장작'],'소금',2,1],8:[['생선','소금'],'젓갈',1,2],9:[['생선','소금'],'말린조기',1,2],12:[['전복껍데기','옻'],'칠기',1,3]}
 const localPort=c=>({level:0,stock:Object.fromEntries(c.sell.map(k=>[k,10])),store:[],last:-1,work:null})
 // Existing crew IDs remain the source of membership for old saves and combat.
 const mates=[
  ['강무','여울을 읽어 암초 피해를 막습니다.','항해 4일마다 식량 1 회수 · 숙련 시 3일마다'],
  ['석봉','항해 중 선체 마모를 막습니다.','항해일마다 선체 1 수리 · 숙련 시 2 수리'],
  ['소담','지점 위탁 정산 때 6냥을 더 받습니다.','수요품 판매가 5% 상승 · 숙련 시 10%'],
  ['태겸','갑판전 공격 2배 · 기함 화력 +5 · 이탈 피해 방지','기함 화력 추가 +2 · 숙련 시 +4']
 ]
 // Contributions from the player (0) and four rival firms belong to this town.
 const stages=[0,30,90,180]
 function development(s,p=s.port){
  const funds=s.local[p].funds||[0,0,0,0,0]
  const total=funds.reduce((a,b)=>a+b,0),top=Math.max(...funds)
  const leader=top&&funds.indexOf(top)===funds.lastIndexOf(top)?funds.indexOf(top):-1
  const tier=stages.filter(q=>q<=total).length-1
  return {funds,total,leader,tier,output:2+tier,stock:10+tier*3}
 }
 function invest(s,n,owner=0){
  const f=owner?s.rivals[owner-1]:null,p=f?f.port:s.port,l=s.local[p]
  if(![30,60,90].includes(n)||owner&&!f)return '투자액을 확인하세요.'
  if(!owner&&s.trip)return '도착한 고을에서 투자하세요.'
  if((f?f.cash:s.money)<n)return '투자금이 모자랍니다.'
  const before=development(s,p)
  if(f){f.cash-=n;f.profit-=n}else s.money-=n
  const funds=l.funds??=[0,0,0,0,0]
  funds[owner]+=n
  const after=development(s,p)
  const name=owner?firms[owner-1][0]:(s.company||'내 상단')
  if(after.tier>before.tier)for(const k of C[p].sell)l.stock[k]=(l.stock[k]??0)+after.stock-before.stock
  return note(s,name+' · '+C[p].name+' '+n+'냥 투자'+(after.tier>before.tier?' / 발전 '+after.tier+'단계':''))
 }
 // Positive direction runs upstream. Durations are game values, not historical estimates.
 const channels=[[0,1,'한강'],[1,52,'한강'],[52,53,'남한강'],[53,54,'남한강'],[54,55,'남한강'],[52,56,'북한강'],[6,8,'금강'],[8,57,'금강'],[57,58,'금강'],[38,10,'영산강'],[14,59,'낙동강'],[59,60,'낙동강'],[61,62,'안성천']]
 function river(a,b){
  const row=channels.find(([x,y])=>x===a&&y===b||x===b&&y===a)
  return row?{name:row[2],up:row[0]===a}:null
 }

 function rank(s,i){
  const days=s.seaDays?.[i]||0
  return days>=8?2:days>=3?1:0
 }
 function recruit(s,i){
  if(!mates[i]||s.crew.includes(i))return '이미 승선한 동료입니다.'
  if(s.money<20)return '계약금 20냥이 필요합니다.'
  s.crew.push(i);s.money-=20
  return note(s,mates[i][0]+' 승선 · 계약금 20냥')
 }
 function train(s){
  const days=s.seaDays??=[0,0,0,0]
  for(const i of s.crew){
   const before=rank(s,i)
   days[i]++
   const level=rank(s,i)
   if(before!==level)note(s,mates[i][0]+' · '+(level===1?'경험자':'숙련자')+' 승급')
   if(i===0&&level&&(level===1?days[i]%4===0:(days[i]-8)%3===0))s.food++
   if(i===1&&level)s.hull=Math.min(100,s.hull+level)
  }
 }
 const firms=[
  ['백로상단','한치수',0,3,'#ffb350'],
  ['해송상단','오월선',6,4,'#74debb'],
  ['금파상행','진문산',26,5,'#fb8d87'],
  ['미나토야','사요',30,3,'#aabaff']
 ]
 // Existing saves use the original coastal transport schedule until the next departure.
 const vessels=[['백로호',1],['솔바람호',7],['금파호',8],['아사히마루',10]]
 // Patronage, charters and market rights are per save. Firm 0 is a valid partner.
 const favor=f=>f.favor??0
 function goodwill(f,n){f.favor=Math.min(100,Math.max(-50,favor(f)+n))}
 const size=f=>1+(f.extra||0)
 const license=s=>s.license?.until>s.day?s.license:null
 const exclusive=(s,p,k)=>license(s)?.port===p&&s.license.k===k
 const demand=p=>C[p].buy.filter(k=>G[k]?.[0]>0&&!C[p].sell.includes(k))
 const terms={gift:4,escort:6,rights:12,duration:10}
 function pact(s,i,type,p,k){
  const f=s.rivals[i],name=firms[i][0],fee=terms[type]
  if(s.trip)return '고을에 도착한 뒤 계약할 수 있습니다.'
  if(!['gift','escort','rights'].includes(type))return '계약을 확인하세요.'
  if(s.money<fee)return '계약금이 부족합니다.'
  let detail
  if(type==='gift'){
   if(f.giftDay===s.day)return '오늘은 이미 선물을 보냈습니다.'
   if(favor(f)>=100)return '이미 가장 가까운 사이입니다.'
   f.giftDay=s.day;goodwill(f,10);detail='선물 전달 · 우호도 '+favor(f)
  }else if(type==='escort'){
   if(s.pilotPartner!=null)return '다음 항해의 호송이 이미 정해졌습니다.'
   if(favor(f)<10)return '우호도 10부터 호송을 맡길 수 있습니다.'
   s.pilotPartner=i;detail='다음 항해에 호위선 한 척 지원'
  }else{
   if(license(s))return '기존 독점 계약이 끝나야 합니다.'
   if(favor(f)<20)return '독점 계약은 우호도 20부터 가능합니다.'
   if(!C[p]||!demand(p).includes(k))return '대상 고을과 수요품을 확인하세요.'
   s.license={i,port:p,k,until:s.day+terms.duration}
   detail=C[p].name+' '+k+' 독점 '+terms.duration+'일'
  }
  s.money-=fee;f.cash+=fee;f.profit+=fee
  return note(s,name+' · '+detail+' · '+fee+'냥 지불')
 }
 function competitors(s,k){
  return s.rivals.filter(f=>f.load?.to===s.port&&f.load.k===k&&f.load.n&&!f.load.cut)
 }
 function expand(s,f,i){
  const count=size(f)
  if(count>=3||f.runs<count*5||f.cash<360+boats[1][3])return
  // A coastal carrier sails with the flagship. Its purchase is expensed immediately.
  f.extra=count;f.cash-=boats[1][3];f.profit-=boats[1][3]
  note(s,firms[i][0]+' · 연안선 매입, 총 '+size(f)+'척')
 }

 function manifest(from,to,kind){
  let start=from
  return route(from,to,kind).stops.map(end=>{
   const days=passage({boat:kind},start,end,routes(start).find(([q])=>q===end)[1])
   const leg={from:start,to:end,days,road:land(start,end)}
   start=end
   return leg
  })
 }
 function position(s,i){
  const f=s.rivals[i],job=f.load
  if(!job)return {pos:Pilot.ports[f.port],port:f.port,legs:[],fraction:0}
  const legs=job.legs||manifest(f.port,job.to,1)
  const v=s.trip
  const fraction=v&&v.progress<v.paid?v.progress%1:0
  let day=Math.max(0,s.day-job.depart+fraction)
  for(const leg of legs){
   if(day>=leg.days&&leg!==legs.at(-1)){day-=leg.days;continue}
   const fraction=Math.min(1,day/leg.days)
   const points=Pilot.path(leg.from,leg.to)
   let left=Pilot.length(points)*fraction
   for(let j=1;j<points.length;j++){
    const p=points[j-1],q=points[j],d=Pilot.distance(p,q)
    if(left>d&&j<points.length-1){left-=d;continue}
    const v=d?Math.min(1,left/d):0
    const pos=p.map((x,k)=>x+(q[k]-x)*v)
    return {pos,angle:Math.atan2(q[1]-p[1],q[0]-p[0]),leg,legs,fraction}
   }
  }
 }
 // A passenger may buy one lot directly. This receipt isn't a town market sale.
 function offer(s,i){
  const f=s.rivals[i],j=f.load
  if(!j?.n||j.receipt)return null
  return {k:j.k,price:Math.max(1,Math.ceil(j.cost/j.n),Math.floor(marketRate(s,j.to,j.k,false)*.9))}
 }
 function purchase(s,i){
  if(s.trip?.customs&&s.trip.customs.mode!=='smuggle')return '신고를 마친 배에는 짐을 더 실을 수 없습니다.'
  const deal=offer(s,i)
  if(!deal)return '거래할 짐이 없습니다.'
  const {k,price}=deal
  if(price>s.money)return '돈이 모자랍니다.'
  if(load(s.hold)+G[k][1]>capacity(s))return '선창이 가득 찼습니다.'
  const f=s.rivals[i]
  s.money-=price;s.hold.push(item(s,k,price))
  goodwill(f,5)
  f.cash+=price;f.load.n--;f.load.receipt=price
  return note(s,firms[i][0]+'에서 '+k+' 한 짐 매입 · '+price+'냥')
 }

 const companies=()=>firms.map(([, ,port])=>({port,cash:360,profit:0,runs:0}))
 function sale(s,owner,p,k,n,value){
  const records=s.salesBook??=[]
  const row=records.findLast(r=>r.day===s.day&&r.owner===owner&&r.p===p&&r.k===k)
  if(row){row.n+=n;row.value+=value}
  else records.push({day:s.day,owner,p,k,n,value})
 }
 // Gross sales for ordinary town trades and automatic branch deliveries.
 function shares(s,p){
  const totals=[0,0,0,0,0]
  for(const r of s.salesBook||[])if(p==null||p===r.p)totals[r.owner]+=r.value
  return totals
 }
 // A rival chooses a load using current stock, marginal prices, freight and travel time.
 // Cargo is paid for on departure. The sale price is not locked in.
 const paths=new Map()
 function route(from,to,boat=1){
  const key=(boat*C.length+from)*C.length+to
  if(!paths.has(key))paths.set(key,itinerary({port:from,boat},to))
  return paths.get(key)
 }
 function dispatch(s,f,i){
  const p=f.port,stock=s.local[p].stock,kind=vessels[i][1]
  const discount=s.local[p].funds&&development(s,p).leader===i+1
  let best
  for(const k of C[p].sell){
   if(k==='생선'||!G[k][0])continue
   const max=Math.min(firms[i][3]*size(f),stock[k]-2,Math.floor((boats[kind][1]+(size(f)-1)*boats[1][1])/G[k][1]))
   for(let to=0;to<C.length;to++){
    if(p===to||exclusive(s,to,k)||!C[to].buy.includes(k))continue
    const {cost:days}=route(p,to,kind)
    // Count competing consignments likely to reach the same buyer first.
    const incoming=s.rivals.reduce((sum,r)=>{
     const j=r.load
     return sum+(j?.to===to&&j.k===k&&j.due<=s.day+days?j.n:0)
    },0)
    const repeats=(f.recent||[]).filter(q=>q===to).length
    let cost=days*size(f),expected=0
    for(let n=1;n<=max;n++){
     cost+=Math.max(1,Math.floor(marketRate(s,p,k,true,1-n)*(discount?.95:1)))
     if(cost>f.cash)break
     expected+=marketRate(s,to,k,false,n-1+incoming)
     const score=(expected-cost)/((days+1)*(1+repeats*1.5))
     if(score>0&&(!best||score>best.score))best={to,k,n,cost,score,days}
    }
   }
  }
  if(!best){
   // Reposition without cargo when no profitable exports are available.
   const options=routes(p).map(([q])=>[q,route(p,q,kind).cost]).filter(([q,d])=>d<=f.cash)
   if(!options.length)return
   const [to,days]=options[(s.day+i)%options.length]
   best={to,days,n:0,cost:days}
  }
  const {to,k,n,cost,days}=best
  if(n)stock[k]-=n
  f.cash-=cost
  f.load={to,k,n,cost,depart:s.day,due:s.day+days,legs:manifest(p,to,kind)}
 }
 function competition(s){
  const all=s.rivals??=companies()
  if(s.salesBook)s.salesBook=s.salesBook.filter(r=>s.day-r.day<30)
  all.forEach((f,i)=>{
   const job=f.load
   if(!job)return dispatch(s,f,i)
   if(s.day<job.due)return
   const {to,k,n,cost}=job
   let revenue=0
   if(n){
    for(let j=0;j<n;j++)revenue+=marketRate(s,to,k,false,j)
    if(job.cut)revenue=Math.floor(revenue*.75)
    const stock=s.local[to].stock
    stock[k]=(stock[k]??10)+n
    sale(s,i+1,to,k,n,revenue)
   }
   if(n||job.receipt)f.runs++
   const net=revenue+(job.receipt||0)-cost
   f.last={from:f.port,to,k,n,net,day:s.day}
   f.recent=[...(f.recent||[]),to].slice(-6)
   f.port=to;f.cash+=revenue;f.profit+=net
   delete f.load
   expand(s,f,i)
   if(n&&net>0&&f.runs%3===0&&f.cash>=435){
    const d=development(s,to)
    if(d.tier<3||d.leader!==i+1)invest(s,30,i+1)
   }
  })
 }
 function restore(s){
  if(s?.local)s.rivals??=companies()
  if(s?.local)while(s.local.length<C.length)s.local.push(localPort(C[s.local.length]))
  return s
 }
 const initial=()=>({rivals:companies(),port:0,day:0,money:120,food:14,hull:100,hold:[],boat:0,rep:0,help:0,first:0,visits:[0],jobs:[],branches:[],crew:[],debt:0,deposit:0,arcs:[0,0,0,0],log:[],profit:0,deliveries:0,trip:null,order:null,bonus:0,guide:0,injury:0,local:C.map(localPort),x:160,y:164})
 const routes=p=>links.filter(([a,b])=>p===a||p===b).map(([a,b,n])=>[a===p?b:a,n])
 const land=(a,b)=>[3,4,7,16,17,18,19,63,64,65].some(i=>i===a||i===b)
 const equipment=s=>s.equipment??(s.rig?[s.rig]:[])
 const fitted=(s,key)=>equipment(s).includes(key)
 const capacity=s=>boats[s.boat][1]+s.bonus+(fitted(s,'hold')?5:0)-(s.order?.sealed?1:0)
 const load=a=>a.reduce((n,o)=>n+G[o.k][1],0)
 const item=(s,k,c=0)=>({k,d:s.day,c})
 const has=(a,k)=>a.filter(o=>o.k===k).length
 function take(a,k,n=1){
  if(has(a,k)<n)return []
  return Array.from({length:n},()=>a.splice(a.findIndex(o=>o.k===k),1)[0])
 }
 function note(s,m){s.log.unshift(s.day+1+'일  '+m);s.log.length=Math.min(60,s.log.length);return m}
 const season=s=>Math.floor(s.day/90)%4
 const fair=(s,p=s.port)=>(s.day+p)%5===0
 // Fictional standing orders. A receipt follows a lot even through a warehouse.
 const guilds=[
  ['경강상인','한강 나루','여주 쌀을 마포에 내리고, 돌아갈 때는 무명을 실어 주시오.',[[53,0,'쌀',3,17],[0,52,'무명',2,13]]],
  ['송상','개성 송방','개성에서 산 삼을 의주로 보내고 비단을 들여오시오.',[[3,4,'인삼',1,24],[4,3,'비단',1,26]]],
  ['만상','의주 책문길','국경 너머에서 녹각을 구해 오시오. 갈 때는 종이가 귀하오.',[[16,4,'녹각',2,25],[0,16,'종이',3,38]]],
  ['내상','동래 왜관','왜관에서 약재를 실어 보내고 섬에서 기름을 받아 오시오.',[[14,30,'약재',2,16],[30,14,'동백기름',2,16]]],
  ['보부상','장돌림','안성 쇠붙이를 지고 나루로 가거나 한산 모시를 강경에 푸시오.',[[63,62,'철물',2,14],[7,8,'모시',2,14]]]
 ]
 const untilFair=(s,p=s.port,after=0)=>(5-(s.day+after+p)%5)%5
 function orderBook(s,i,j){
  const [from,to,k,n,fee]=guilds[i][3][j],runs=s.guildRuns?.[i]||0
  const lots=s.hold.filter(o=>o.k===k&&o.origin===from).slice(0,n)
  const bonus=fee+Math.min(3,Math.floor(runs/2))*4+(fair(s,to)?(i===4?16:8):0)
  let price=0
  for(let a=0;a<n;a++)price+=quote(s,to,k,false,a)
  return {from,to,k,n,runs,lots,bonus,price,total:price+bonus}
 }
 function deliverGuild(s,i,j){
  const {from,to,k,n,lots,total,runs}=orderBook(s,i,j)
  if(s.trip||s.port!==to)return C[to].name+' 객주에 납품하세요.'
  if(lots.length<n)return C[from].name+' 장터에서 산 '+k+' '+n+'짐이 필요합니다.'
  s.hold=s.hold.filter(o=>!lots.includes(o))
  const l=s.local[to]
  l.stock[k]=(l.stock[k]??10)+n
  sale(s,0,to,k,n,total)
  s.money+=total;s.profit+=total-lots.reduce((v,o)=>v+o.c,0)
  ;(s.guildRuns??={})[i]=runs+1
  s.rep++
  return note(s,guilds[i][0]+' · '+k+' '+n+'짐 납품 +'+total+'냥 · 신용 +1')
 }
 function riverState(s,a,b,day=s.day){
  const r=river(a,b),d=day%360
  if(!r)return null
  if(d>=300&&d<340&&['한강','남한강','북한강','안성천'].includes(r.name))
   return {label:'결빙 · 강변 육로',walk:true,delay:2}
  if(d>=110&&d<152)return {label:'장마 · '+(r.up?'거센 물살':'나루 대기'),delay:r.up?2:1}
  if(d>=45&&d<75)return {label:'갈수기 · 여울 통과',delay:boats[s.boat][1]>=35?2:1}
  return {label:'평수',delay:0}
 }
 function quote(s,p,k,buy,shift=0){
  const base=marketRate(s,p,k,buy,shift)
  if(buy&&base&&s.local[p].funds&&development(s,p).leader===0)return Math.max(1,Math.floor(base*.95))
  const rate=!buy&&exclusive(s,p,k)?base+Math.ceil(base*.2):base
  if(buy||!s.crew.includes(2)||!C[p].buy.includes(k))return rate
  return rate+Math.floor(rate*rank(s,2)/20)
 }
 function marketRate(s,p,k,buy,shift=0){
  const l=s.local[p],base=G[k][0],src=C[p].sell.includes(k)
  if(!base||buy&&!src)return 0
  const stock=(l.stock[k]??10)+shift
  const scarcity=Math.max(.7,Math.min(1.3,1+(10-stock)*.038))
  const premium=season(s)===1&&['모시','삿자리'].includes(k)||season(s)===3&&k==='명태'
  const crisis=(p===8&&k==='소금'&&s.arcs[0]===0)||(p===6&&k==='목재'&&s.arcs[1]===0)||(p===12&&k==='전복껍데기'&&s.arcs[2]===0)||(p===14&&k==='인삼'&&s.arcs[3]<2)
  const rate=(crisis?1.22:1)*(src?.8:C[p].buy.includes(k)?1.25:.66)*scarcity*(premium?1.16:1)*(fair(s,p)?.95:1)
  return buy?Math.ceil(base*rate*1.05):Math.floor(base*rate*.95)
 }
 function bill(s,k,buy,n){
  let v=0
  const lots=s.hold.filter(o=>o.k===k)
  for(let i=0;i<n;i++)v+=Math.floor(quote(s,s.port,k,buy,buy?-i:i)*(!buy&&k==='생선'&&s.day>lots[i]?.d?0.7:1))
  return v
 }
 function trade(s,k,buy,n=1,cut=false){
  if(buy&&['비단','구리'].includes(k)&&!s.local[s.port].permit)return '중개소에서 거래 허가를 받아 오시오.'
  const l=s.local[s.port],opponents=cut?competitors(s,k):[]
  if(cut&&(buy||!opponents.length))return '먼저 도착할 경쟁 물량이 없습니다.'
  const v=Math.floor(bill(s,k,buy,n)*(cut?.9:1))
  if(!Number.isInteger(n)||n<1||!v)return '이 물건은 거래할 수 없소.'
  if(buy){
   if((l.stock[k]||0)<n)return '장터에 그만큼 남아 있지 않소.'
   if(load(s.hold)+G[k][1]*n>capacity(s))return '선창이 가득 찼소. 창고를 써 보시오.'
   if(s.money<v)return '돈이 모자랍니다.'
   for(let i=0;i<n;i++)s.hold.push({...item(s,k,v/n),origin:s.port})
  }else{
   if(has(s.hold,k)<n)return '가진 짐을 확인해 주시오.'
   if(cut){
    for(const f of opponents){f.load.cut=true;goodwill(f,-5)}
    s.rep++
   }
   const sold=take(s.hold,k,n)
   sale(s,0,s.port,k,n,v)
   const margin=v-sold.reduce((sum,o)=>sum+o.c,0)
   s.profit+=margin
   if(s.story&&margin>0&&C[s.port].buy.includes(k)){
    const sales=s.story.sales??=[]
    const id=s.port+'-'+k
    if(!sales.includes(id))sales.push(id)
   }
  }
  s.money+=buy?-v:v;l.stock[k]=(l.stock[k]??10)+(buy?-n:n)
  return note(s,(cut?'선점 · 신용 +1 / ':'')+C[s.port].name+' '+k+' '+n+'짐 '+(buy?'매입 −':'판매 +')+v+'냥')
 }
 // A branch buys two loads, sells at destination, then settles on returning.
 const masters=['도경','채운','태성']
 function quoteLine(s,base,to,k,idx){
  const {cost:days,stops}=itinerary({...s,port:base,boat:1,rig:null,equipment:[]},to)
  const border=stops.some(p=>crossing(base,p))
  const rank=Math.min(5,Math.floor((s.runs?.[idx]||0)/3))
  const cost=bill({...s,port:base},k,true,2)+Math.max(2,days*2-rank)
  const expected=bill({...s,port:to},k,false,2)-cost
  return {base,to,k,idx,cost,days,expected,rank,border}
 }
 function assign(s,base,to,k,idx){
  const lines=s.lines??=[null,null,null]
  if(k==='생선'||lines[idx]||!s.branches.includes(base)||!C[base].sell.includes(k)||!C[to].buy.includes(k)||base===to)return '노선을 다시 확인하세요.'
  if(['비단','구리'].includes(k)&&!s.local[base].permit)return '출발지에서 먼저 거래 허가를 받으세요.'
  const job=quoteLine(s,base,to,k,idx)
  if(job.border)return '국경을 넘는 짐은 직접 운송하세요.'
  if(job.expected<=0)return '예상 이익이 없어 운항을 보류했습니다.'
  if(s.money<job.cost+(s.trip?(s.trip.days-s.trip.paid)*wage(s):0)||s.local[base].stock[k]<2)return '운항 자금 또는 출발지 재고가 부족합니다.'
  s.money-=job.cost;s.local[base].stock[k]-=2
  lines[idx]={...job,due:s.day+job.days}
  return note(s,masters[idx]+' 출발 · '+C[to].name+'행 '+k+' 두 짐')
 }
 function service(s){
  s.lines?.forEach((j,i)=>{
   if(!j||j.due>s.day)return
   if(j.revenue==null){
    j.revenue=bill({...s,port:j.to},j.k,false,2)
    sale(s,0,j.to,j.k,2,j.revenue)
    const stock=s.local[j.to].stock
    stock[j.k]=(stock[j.k]??10)+2
    j.due+=j.days
    note(s,masters[i]+' · '+C[j.to].name+'에서 '+j.revenue+'냥에 매각')
   }else{
    s.money+=j.revenue;s.profit+=j.revenue-j.cost
    const runs=s.runs??=[0,0,0]
    runs[i]++;s.lines[i]=null
    note(s,masters[i]+' 귀환 · 순익 '+(j.revenue-j.cost)+'냥')
    if(!j.stop){
     const result=assign(s,j.base,j.to,j.k,i)
     if(!s.lines[i])note(s,masters[i]+' · '+result)
    }
   }
  })
 }

 // Both sides travel the same circuit in opposite directions. One tick = one sailing day.
 const sectors=[
  ['서해','경기 수영','검은돛', [2,5,6,9,37,5,36]],
  ['남해','통영 수군','붉은갈매기',[11,12,41,14,30,31]],
  ['동해','동해 수군','북풍단',[15,34,33,32,31,30,14,42,43,44,45,46]],
  ['남중국해','연해 순방대','비취단',[23,24,25,28,29,35,31]]
 ].map(([name,navy,raiders,ports])=>{
  let length=0
  const legs=ports.map((from,i)=>{
   const to=ports[(i+1)%ports.length],days=routes(from).find(([p])=>p===to)[1]
   const leg={from,to,start:length,days}
   length+=days;return leg
  })
  return {name,navy,raiders,legs,length}
 })
 function flotillas(s){
  return s.waters??=sectors.map(({length},i)=>({
   units:[{at:i,rest:0,wins:0},{at:Math.floor(length*.55),rest:0,wins:0}],
   battles:0,last:'아직 교전 기록이 없습니다.'
  }))
 }
 function sectorStep(s){
  flotillas(s).forEach((zone,i)=>{
   const {length,navy,raiders}=sectors[i], [a,b]=zone.units
   const gap=(b.at-a.at+length)%length,both=!a.rest&&!b.rest
   for(const [j,u] of zone.units.entries()){
    if(u.rest){u.rest--;continue}
    u.at=(u.at+length+(j?-1:1))%length
   }
   if(!both||gap>2)return
   zone.battles++
   // Mix the encounter day and battle count so a fixed circuit cannot lock the outcome.
   const seed=Math.imul(s.day+1,2654435761)^Math.imul(zone.battles+13*i,1597334677)
   const winner=((seed^(seed>>>16))>>>0)%13<7?0:1
   zone.units[winner].wins++
   zone.units[1-winner].rest=3
   zone.last=(s.day+1)+'일 '+(winner?raiders:navy)+' 승리'
  })
 }
 function seaLeg(s,i,j){
  const {length,legs}=sectors[i],u=flotillas(s)[i].units[j]
  const v=s.trip,remain=v&&v.paid>v.progress?Math.min(1,v.paid-v.progress):0
  const dir=j?-1:1
  let at=u.at,rest=u.rest
  if(remain&&v.previousWaters){
   const old=v.previousWaters[i][j]
   at=old.at;rest=old.rest
   if(!rest)at+=dir*(1-remain)
  }
  at=(at+length)%length
  if(j&&at===0)at=length
  const leg=legs.find(l=>j?at<=l.start+l.days:at<l.start+l.days)
  const f=(at-leg.start)/leg.days
  return {from:j?leg.to:leg.from,to:j?leg.from:leg.to,fraction:j?1-f:f,rest,wins:u.wins}
 }
 function seaPosition(s,i,j){
  const unit=seaLeg(s,i,j),pts=Pilot.path(unit.from,unit.to)
  let left=Pilot.length(pts)*unit.fraction
  for(let k=1;k<pts.length;k++){
   const a=pts[k-1],b=pts[k],d=Pilot.distance(a,b)
   if(left>d&&k<pts.length-1){left-=d;continue}
   const t=Math.min(1,left/(d||1))
   return {...unit,pos:a.map((x,h)=>x+(b[h]-x)*t),angle:Math.atan2(b[1]-a[1],b[0]-a[0])}
  }
 }
 function atSea(s,a,b,j){
  return sectors.findIndex((z,i)=>{
   const u=seaLeg(s,i,j)
   return !u.rest&&(u.from===a&&u.to===b||u.to===a&&u.from===b)
  })
 }
 function repel(s){
  const i=s.trip?.raider
  if(i==null)return
  const zone=flotillas(s)[i]
  zone.units[1].rest=4
  if(s.trip.previousWaters)s.trip.previousWaters[i][1].rest=4
  zone.last=(s.day+1)+'일 '+(s.company||'내 상단')+' 격퇴 성공'
  delete s.trip.raider
 }
 function advance(s,n=1){
  for(let j=0;j<n;j++){
   s.day++
   sectorStep(s)
   if(s.license&&s.day>=s.license.until){
    note(s,C[s.license.port].name+' '+s.license.k+' 독점 계약 만료')
    delete s.license
   }
   if(s.build?.due===s.day)note(s,C[s.build.port].name+' 조선소 · '+boats[s.build.kind][0]+' 완공')
   for(let [p,l] of s.local.entries()){
    const town=l.funds?development(s,p):null
    for(let k in l.stock){
     const local=C[p].sell.includes(k),target=local?(town?.stock??10)+(fair(s,p)?8:0):10
     l.stock[k]+=Math.sign(target-l.stock[k])*Math.min(local&&town?town.output:2,Math.abs(target-l.stock[k]))
    }
    if(l.work&&l.work.due<=s.day){
     const {k,n,c}=l.work
     for(let i=0;i<n;i++)l.store.push(item(s,k,c/n))
     note(s,C[p].name+' 창고에 '+k+' 입고');l.work=null
    }
   }
   for(const a of [s.hold,...s.local.map(l=>l.store)]){
    for(let i=a.length-1;i>=0;i--)if(a[i].k==='생선'&&s.day-a[i].d>=3){a.splice(i,1);note(s,'생선 한 짐이 상했다.')}
   }
   for(const job of s.jobs.filter(o=>o.due===s.day)){
    if(job.goods){
     s.local[job.to].store.push(...job.goods.filter(o=>o.k!=='생선'||s.day-o.d<3));note(s,C[job.to].name+' 탁송 도착')
    }else{
     s.money+=job.pay;s.profit+=job.pay-job.cost
     note(s,'위탁 정산 +'+job.pay+'냥')
    }
   }
   s.jobs=s.jobs.filter(o=>o.due>s.day)
   service(s)
   competition(s)
   if(s.order&&s.order.due<s.day){s.order=null;s.rep=Math.max(0,s.rep-1);note(s,'운송 기한 만료 · 신용 하락')}
   if(s.day%30===0&&s.debt)s.debt=Math.ceil(s.debt*1.05)
  }
 }
 function craft(s){
  const [input,k,n,d]=recipes[s.port],l=s.local[s.port]
  if(l.work)return '이미 작업 중입니다.'
  if(s.money<2||input.some(k=>has(s.hold,k)<input.filter(x=>x===k).length))return '재료나 품삯 2냥이 부족합니다.'
  const c=input.reduce((v,x)=>v+take(s.hold,x)[0].c,2)
  s.money-=2;l.work={k,n,c,due:s.day+d}
  return note(s,d+'일 뒤 이 고을 창고에서 찾으시오.')
 }
 function passage(s,from,to,d,day=s.day){
  if(land(from,to))return d
  const water=riverState(s,from,to,day)
  if(water?.walk)return d+water.delay
  return Math.ceil(d/(boats[s.boat][2]+(fitted(s,'sail')?.25:0)))+(boats[s.boat][1]>=35&&water?1:0)+(water?.delay||0)
 }
 function itinerary(s,to){
  const paths=C.map(()=>({cost:Infinity})),pending=new Set(C.map((_,i)=>i))
  paths[s.port]={cost:0,stops:[]}
  while(pending.size){
   const p=[...pending].sort((a,b)=>paths[a].cost-paths[b].cost)[0]
   pending.delete(p)
   if(p===to)return paths[p]
   for(const [q,d] of routes(p)){
    const cost=paths[p].cost+passage(s,p,q,d,s.day+paths[p].cost)
    if(cost<paths[q].cost)paths[q]={cost,stops:[...paths[p].stops,q]}
   }
  }
 }
 // Historical setting, fictional rates. The crossing record travels with the save.
 const foreign=p=>p>=16&&p<=35||p>=47&&p<=51
 const crossing=(a,b)=>foreign(a)!==foreign(b)
 // The night network is optional. Its ledger and every unresolved roll live in the save.
 const coves=[
  [2,21,'갈대섬','인삼'],[11,23,'돌고래굴','다시마'],[11,31,'검은여','흑설탕'],
  [14,30,'솔등포','모시'],[15,34,'달그늘개','무명']
 ]
 function standing(s){
  const heat=s.heat||0,trust=s.trust||0,legal=s.legal||0
  return {heat,trust,legal,wanted:['평민','요주의','감시 대상','지명수배'][Math.min(3,heat)],
   shadow:trust>=6?'밀상 대방':trust>=2?'밀상':'심부름꾼',
   title:legal>=6?'공인 거상':legal>=2?'허가 상인':'행상',
   discount:Math.min(3,Math.floor(legal/2)),pardon:heat*18}
 }
 function discover(s,i){
  const row=coves[i]
  if(!row||s.trip||row[0]!==s.port||Math.floor((s.streetTicks||0)/600)!==3)return '밤에 해당 나루에서 중개인을 만나세요.'
  if(s.hideouts?.includes(i))return '이미 약도를 받았습니다.'
  const fee=10+5*i
  if(s.money<fee)return '약도 값이 부족합니다.'
  s.money-=fee;(s.hideouts??=[]).push(i)
  return note(s,row[2]+' 약도를 얻었다. 밀무역 항해 중 기항 가능.')
 }
 function pardon(s){
  const {pardon:cost}=standing(s)
  if(!cost||foreign(s.port)||s.trip)return '조선 관청에서 수배 기록을 확인하세요.'
  if(s.money<cost)return '속전이 부족합니다.'
  s.money-=cost;s.heat=0
  return note(s,'속전 '+cost+'냥 납부 · 수배 해제')
 }
 function coveOffer(s){
  const c=s.trip?.customs,row=coves[c?.cove]
  if(!row)return null
  const k=row[3],price=Math.max(1,Math.floor(G[k][0]*(.75-.03*Math.min(6,s.trust||0))))
  return {name:row[2],k,price,left:2-(c.bought||0)}
 }
 function coveBuy(s){
  const o=coveOffer(s)
  if(!o||s.trip.event!=='비밀 포구'||!o.left)return '남은 짐이 없습니다.'
  if(s.money<o.price+wage(s)*(s.trip.days-s.trip.paid))return '여비를 남겨 두세요.'
  if(load(s.hold)+G[o.k][1]>capacity(s))return '선창이 가득 찼습니다.'
  s.money-=o.price;s.hold.push(item(s,o.k,o.price))
  const c=s.trip.customs;c.bought=(c.bought||0)+1;c.risk=Math.min(95,c.risk+3*G[o.k][1])
  return note(s,o.name+' · '+o.k+' 한 짐 매입')
 }
 function watchTerms(s){
  const v=s.trip
  return {bribe:14+4*(s.heat||0),chance:Math.min(85,Math.max(15,Math.round(40+boats[s.boat][2]*20+(fitted(s,'sail')?8:0)-load(s.hold)-4*(s.heat||0)))),
   damage:v.walk?0:6}
 }
 function patrolChoice(s,choice){
  const v=s.trip
  if(v?.event!=='관군 검문')return
  const {bribe,chance,damage}=watchTerms(s),c=v.customs
  let result
  if(choice==='pay'){
   if(s.money<bribe+wage(s)*(v.days-v.paid))return '남은 여비와 뇌물이 부족합니다.'
   s.money-=bribe;s.profit-=bribe;s.heat=Math.min(6,(s.heat||0)+1)
   result='뇌물 '+bribe+'냥 · 수배도 +1'
  }else if(choice==='run'){
   if(s.hull<=damage)return '선체가 버티지 못합니다.'
   s.hull-=damage;s.heat=Math.min(6,(s.heat||0)+2)
   result=v.escapeRoll<chance?'추격을 따돌렸다 · 수배도 +2':'도주 실패 · '+seize(s)
  }else if(choice==='yield'){
   if(c){result=seize(s);s.heat=Math.max(0,s.heat-1)}
   else{
    const fine=Math.min(25,s.money)
    s.money-=fine;s.profit-=fine;s.heat=Math.max(0,s.heat-2)
    result='관청 출두 · 벌금 '+fine+'냥 · 수배도 −2'
   }
  }else return
  if(c)c.failed=choice==='yield'||choice==='run'&&v.escapeRoll>=chance
  v.event='';v.checked=true
  return note(s,result)
 }
 function seize(s){
  const lost=s.hold.splice(0,Math.ceil(s.hold.length/2)),fine=Math.min(s.money,25)
  s.money-=fine;s.rep=Math.max(0,s.rep-2);s.seizures=(s.seizures||0)+1
  s.heat=Math.min(6,(s.heat||0)+2);s.trust=Math.max(0,(s.trust||0)-1)
  s.profit-=fine+lost.reduce((n,o)=>n+o.c,0)
  return '적발 · '+lost.length+'짐 압수 · 벌금 '+fine+'냥 · 신용 −2'
 }
 function customs(s,to){
  if(!crossing(s.port,to))return null
  const home=foreign(s.port)?to:s.port
  const office=home===4?'책문 후시':home===14?'왜관 개시':''
  const permit=!!office&&!!s.local[home].permit
  const fee=4+load(s.hold)*2-standing(s).discount
  const risk=Math.min(85,25+load(s.hold)*3+Math.min(30,(s.heat||0)*5))
  const squad=atSea(s,s.port,to,0)
  return {office,permit,fee,risk:Math.min(85,risk+(squad>=0?10:0)),squad,home,returning:foreign(s.port)&&!s.hold.length&&!s.order?.sealed}
 }
 function inspect(s,v){
  const c=v.customs
  if(!c)return ''
  if(c.mode==='return')return '빈 짐 귀환'
  if(c.mode==='declare'){
   if(s.hold.length)s.legal=(s.legal||0)+1
   s.heat=Math.max(0,(s.heat||0)-1)
   return c.office+' 통과 · 세금 '+c.fee+'냥'
  }
  if(c.failed)return '검문 종료 · 압수 내역은 장부 확인'
  if(!v.checked&&c.roll<c.risk)return seize(s)
  if(!s.hold.length)return '밀항 통과'
  s.trust=(s.trust||0)+1
  return '밀무역 통과 · 조직 신망 '+s.trust
 }
 function depart(s,to,mode){
  if(s.trip)return '이미 이동 중입니다.'
  const road=routes(s.port).find(o=>o[0]===to)
  if(!road)return
  const walk=land(s.port,to)||!!riverState(s,s.port,to)?.walk,days=passage(s,s.port,to,road[1])
  const c=customs(s,to)
  if(c){
   if(mode==='declare'&&c.permit){
    if(s.money<c.fee+days*wage(s))return '세금과 여비가 부족합니다.'
    s.money-=c.fee;s.profit-=c.fee
   }else if(mode==='smuggle'){
    c.roll=Math.floor(Math.random()*100)
    c.cove=coves.findIndex(([a,b],i)=>a===s.port&&b===to&&s.hideouts?.includes(i))
   }
   else if(mode!=='return'||!c.returning)return '국경 통행 방식을 선택하세요.'
   c.mode=mode
  }
  s.trip={wind:walk?0:(s.day+s.port+to)%3-1,from:s.port,to,days,walk,progress:0,paid:0,auto:true,lane:0,event:'',seen:false,hp:3,round:0,start:s.money}
  if(c)s.trip.customs=c
  if(c?.mode==='smuggle'||!c&&!foreign(s.port)&&s.heat>=3){
   s.trip.patrol=true
   s.trip.escapeRoll=Math.floor(Math.random()*100)
  }
  if(!walk&&s.pilotPartner!=null){
   s.trip.partner=s.pilotPartner;delete s.pilotPartner
  }
 }
 const wage=s=>2+(s.fleet?.length||0)+s.crew.length+upkeep[s.boat]
 function rescue(s){
  s.money=Math.max(0,s.money-15);s.hull=55;s.food=3;s.trip=null;s.injury=1
  advance(s,2);return note(s,'구조선이 출발지로 예인했다. 주막에서 치료 가능.')
 }
 // Fictional points of interest on navigable legs. Nothing here changes the port IDs.
 const sites=[
  [0,2,.56,'갈대숲의 빈 배','난파선','키잡이가 떠나며 키 아래에 짐표를 감췄다네.',['밧줄 더미','부러진 키','젖은 돛'],1,'물새가 새겨진 청동패','종이'],
  [5,6,.35,'조개등','무인도','썰물에만 흰 조개껍질이 길게 이어진대.',['흰 모래톱','검은 바위','소나무 밑'],0,'달빛을 머금은 나선패','소금'],
  [9,11,.54,'노을 봉수대','유적','마지막 불씨를 덮은 돌이 아직도 검다지.',['무너진 담','마른 우물','그을린 돌'],2,'봉수군의 돌그림','먹'],
  [11,12,.42,'풍금 바위','명승','바람이 좁은 돌 틈을 지나며 피리 소리를 낸다오.',['푸른 웅덩이','바위 틈','동백 숲'],1,'파도 소리를 담은 악보','칠기'],
  [14,42,.61,'붉은 노을호','난파선','붉은 실로 꿰맨 천을 찾아보게.',['기운 돛','닻줄','닳은 노'],0,'옻칠한 나침반','돛감'],
  [15,34,.46,'새벽 눈섬','무인도','해가 솟는 쪽 벼랑에 새들이 모인대.',['서쪽 둔덕','조약돌 밭','동쪽 벼랑'],2,'푸른 부리 바다새','모피'],
  [30,31,.53,'안개 종루','유적','종소리가 멎은 뒤에도 쇠줄은 남아 있었대.',['돌계단','녹슨 사슬','해진 깃발'],1,'꽃무늬 범종 탁본','자기'],
  [23,24,.38,'쌍룡 물목','명승','두 물줄기가 맞닿는 곳에서만 무지개가 떠.',['합수 지점','대숲','흙길'],0,'두 겹 무지개 그림','차'],
  [32,33,.58,'흰 돛의 파편','난파선','뱃머리의 나무 새가 안쪽을 가리킨다네.',['선미','물통','선수 장식'],2,'상아빛 새 조각','목판화'],
  [28,29,.49,'세 달의 섬','보물섬','세 조각을 맞추니 가운데 초승달에 붉은 점이 찍혔다.',['왼쪽 만','가운데 만','오른쪽 만'],1,'별자리를 새긴 금궤','비단']
 ]
 const finds=s=>Object.keys(s.discoveries||{}).length
 const known=(s,i)=>!!s.discoveries?.[i]||!!s.clues?.includes(i)||(i===sites.length-1&&finds(s)>=3)
 function rumor(s){
  const indices=sites.map((_,i)=>i).slice(0,-1).filter(i=>!known(s,i))
  const i=indices.find(i=>sites[i].slice(0,2).includes(s.port))??indices[0]
  if(i==null)return sites.length-1
  ;(s.clues??=[]).push(i)
  note(s,C[s.port].name+' 주막에서 '+sites[i][4]+' 단서를 들었다.')
  return i
 }
 const points=[]
 function sitePoint(i){
  if(points[i])return points[i]
  const [a,b,f]=sites[i],path=Pilot.path(a,b)
  let d=f*Pilot.length(path)
  for(let n=1;n<path.length;n++){
   const u=path[n-1],v=path[n],len=Pilot.distance(u,v)
   if(d<=len)return points[i]=u.map((x,j)=>x+(v[j]-x)*d/len)
   d-=len
  }
 }
 function survey(s,v){
  if(v.walk||!v.nav)return
  const [x,y]=v.nav.pos
  ;(s.surveyed??={})[Math.floor(x/48)+64*Math.floor(y/48)]=1
  if(!s.clues?.length||v.landing!=null)return
  const i=sites.findIndex(([a,b],j)=>known(s,j)&&!s.discoveries?.[j]&&
   (a===v.from&&b===v.to||b===v.from&&a===v.to))
  if(i<0||Pilot.distance(v.nav.pos,sitePoint(i))>Math.max(4,v.nav.rate*.06))return
  v.landing=i;v.event='탐사'
  return sites[i][3]
 }
 function searchSite(s,k){
  const v=s.trip,i=v?.landing,o=sites[i]
  if(v?.event!=='탐사'||!o||!o[6][k]||s.discoveries?.[i])return
  if(k!==o[7]){
   v.searched=(v.searched||0)|(1<<k)
   return '여기에는 흔적이 없다. 단서를 다시 살펴보자.'
  }
  const fame=o[4]==='보물섬'?30:10
  ;(s.discoveries??={})[i]={day:s.day,points:fame}
  const goods=item(s,o[9]),store=!!v.customs||load(s.hold)+G[goods.k][1]>capacity(s)
  ;(store?s.local[v.from].store:s.hold).push(goods)
  const receipt=o[9]+' 한 짐 · '+(store?C[v.from].name+' 창고':'선창')
  v.reward=receipt
  return note(s,o[8]+' · 명성 +'+fame+' · '+receipt)
 }
 const fame=s=>Object.values(s.discoveries||{}).reduce((n,o)=>n+o.points,0)
 function travel(s,delta){
  const v=s.trip
  if(!v||v.event)return ''
  v.progress=Math.min(v.days,v.progress+delta)
  while(v.paid<Math.ceil(v.progress)){
   if(s.food<1||s.money<wage(s)||s.hull<=0)return rescue(s)
   v.previousWaters=flotillas(s).map(z=>z.units.map(({at,rest})=>({at,rest})))
   s.food--;s.money-=wage(s);v.paid++;advance(s)
   if(!v.walk){if(!s.crew.includes(1)&&(v.partner==null||v.partnerHP===0))s.hull--;train(s)}
  }
  const discovery=survey(s,v)
  if(discovery)return discovery
  if(v.patrol&&!v.checked){
   const c=v.customs
   if(c?.cove>=0&&!c.visited&&v.progress>=v.days*.28){
    c.visited=true;v.event='비밀 포구';return v.event
   }
   if(v.progress>=v.days*.66){
    if(!c||c.roll<c.risk){v.event='관군 검문';return v.event}
    v.checked=true
   }
  }
  if(s.story?.jinok&&Jinok.meet(s))return '호송대 신호'
  if(s.story?.node==='rice.hunt'&&RiceStory.meet(s))return '마산 호송선'
  const shoal=v.from===2&&v.to===5&&s.story?.node==='sail'
  if(!v.seen&&shoal&&v.progress>=v.days*.45){
   v.seen=true
   Object.assign(s.story,{node:'shoal',open:true,turn:0,lane:1})
   return '안흥 물목'
  }
  if(!shoal&&!v.seen&&!v.walk&&v.progress>=v.days*.15&&v.progress<v.days&&!s.story?.open){
   const i=atSea(s,v.from,v.to,1)
   if(i>=0&&atSea(s,v.from,v.to,0)<0){
    const u=seaLeg(s,i,1),fraction=u.from===v.from?u.fraction:1-u.fraction
    if(Math.abs(fraction-v.progress/v.days)<.12){
     v.seen=true;v.raider=i;v.event='약탈선'
     return sectors[i].raiders+' 접근!'
    }
   }
  }
  if(!v.seen&&!v.ambient&&v.progress>=v.days*.45&&s.day>4&&!v.walk){
   v.seen=true
   v.event=['표류선','약탈선','소나기','상선','', '약탈선',''][ (s.day+v.to)%7 ]
   if(v.event==='약탈선'&&sectors.some(z=>z.legs.some(l=>l.from===v.from&&l.to===v.to||l.to===v.from&&l.from===v.to))){
    v.event='';v.seen=false;v.ambient=true
   }
   if(v.event==='약탈선'&&river(v.from,v.to))v.event='표류선'
   if(v.event==='상선'&&v.traded)v.event=''
   if(v.event)return v.event+' 발견!'
  }
  if(v.progress<v.days)return ''
  if(v.partner!=null&&v.partnerHP!==0){
   const f=s.rivals[v.partner]
   goodwill(f,10);note(s,firms[v.partner][0]+' 공동 호송 완료 · 우호도 '+favor(f))
  }
  s.port=v.to;if(s.target===s.port)s.target=null;s.trip=null;s.x=160;s.y=164;delete s.streetPort
  if(!s.visits.includes(s.port))s.visits.push(s.port)
  if(v.customs)return note(s,C[s.port].name+' · '+inspect(s,v))
  return note(s,C[s.port].name+' 도착 · 여비 '+(v.start-s.money)+'냥')
 }
 return {sites,sitePoint,finds,fame,known,rumor,searchSite,sectors,flotillas,seaLeg,seaPosition,atSea,repel,standing,discover,pardon,coves,coveOffer,coveBuy,watchTerms,patrolChoice,crossing,customs,guilds,untilFair,orderBook,deliverGuild,riverState,development,invest,stages,river,channels,favor,size,license,exclusive,demand,terms,pact,competitors,equipment,fitted,firms,vessels,position,offer,purchase,shares,mates,recruit,rank,route,upkeep,masters,assign,quoteLine,restore,passage,itinerary,C,G,links,xy,boats,crew,arcs,recipes,initial,routes,land,capacity,load,item,has,take,note,season,fair,quote,bill,trade,advance,craft,depart,wage,rescue,travel}
})()
