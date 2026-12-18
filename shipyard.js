// Prices, elapsed time, dock inventory and ownership all live in the voyage save.
const Shipyard=(()=>{
 const V=Voyage,{boats,C}=V
 const sizes=[1,2,3,2,1,1,3,2,3,2,2,4,3,4,3,3,4]
 const days=[1,2,4,3,1,1,5,4,6,5,4,8,7,9,9,7,12]
 const yards=[null,null,null,null,null,null,[0,6,9,10,36],[12,13,14,38,40,41],
  [20,21,22,23,24,25,26,27,28],[30,31,32,33,34,35,47,48,49,50,51],
  [5,12,14,15,29,31,39,43],[14,22,26,27,31,32],
  [12,38,40],[23,24,25],[32,33,50],[29],[27,31]]
 const rigs=[
  ['hold','확장 선창','적재량 +5칸'],['sail','겹돛','항속 +0.25 · 해전 속력 +4'],
  ['armor','장갑판','장갑 +3 · 풍랑과 암초 피해 감소'],['gun','함포','해전 포격 +6']
 ]
 const price=k=>boats[k][3]||40
 const label=s=>s.shipName||boats[s.boat][0]
 const ports=k=>yards[k]?.map(p=>C[p].name).join(' · ')||'모든 나루'
 const local=(p,k)=>!!boats[k]&&!V.land(p,p)&&(!yards[k]||yards[k].includes(p))
 const list=p=>boats.map((_,k)=>k).filter(k=>local(p,k))
 const value=s=>Math.floor(Math.min(s.shipBasis??boats[s.boat][3],price(s.boat))*Math.max(0,s.hull)/200)
 function offers(s){
  const week=Math.floor(s.day/7),kinds=list(s.port)
  return Array.from({length:Math.min(3,kinds.length)},(_,i)=>{
   const k=kinds[(s.port*7+week+i)%kinds.length]
   const hp=46+(k*19+week*23+s.port*7)%45
   return {kind:k,hp,cost:Math.ceil(price(k)*(.24+hp*.005)),week}
  }).filter(o=>s.local[s.port].sold?.[o.kind]!==week)
 }
 function order(s,k){
  if(s.build)return '이미 맡긴 배가 있습니다.'
  if(!local(s.port,k))return '이곳에서 건조할 수 없습니다.'
  if(s.money<price(k))return '건조비가 부족합니다.'
  s.money-=price(k)
  s.build={port:s.port,kind:k,start:s.day,due:s.day+days[k],cost:price(k)}
  return V.note(s,boats[k][0]+' 주문 · '+(s.build.due+1)+'일 완공')
 }
 function acquire(s,used){
  const job=used?offers(s).find(o=>o.kind===used.kind&&o.week===used.week):s.build
  if(!job)return '거래할 배가 없습니다.'
  if(!used&&(s.port!==job.port||s.day<job.due))return '완공 후 주문한 조선소에서 인수하세요.'
  const next={...s,boat:job.kind,equipment:[],rig:null}
  if(V.load(s.hold)>V.capacity(next))return '새 선창이 작습니다. 창고에 짐을 먼저 맡기세요.'
  const balance=value(s)-(used?job.cost:0)
  if(s.money+balance<0)return '인수할 자금이 부족합니다.'
  if(used)(s.local[s.port].sold??={})[job.kind]=job.week
  else delete s.build
  s.money+=balance;s.shipBasis=job.cost;s.boat=job.kind;s.hull=job.hp??100
  delete s.shipName;delete s.rig;s.equipment=[]
  return V.note(s,label(s)+' 인수 · 정산 '+(balance>=0?'+':'')+balance+'냥')
 }
 const fee=s=>s.port===12?30:60
 function refit(s,id){
  const spec=rigs.find(a=>a[0]===id)
  if(!spec)return '장비를 다시 선택하세요.'
  const current=V.equipment(s),remove=current.includes(id)
  if(remove&&id==='hold'&&V.load(s.hold)>V.capacity(s)-5)return '선창의 짐을 먼저 내려 주세요.'
  if(!remove&&current.length>=sizes[s.boat])return '빈 자리가 없습니다. 장비를 먼저 떼세요.'
  if(!remove&&s.money<fee(s))return '작업비가 부족합니다.'
  if(!remove)s.money-=fee(s)
  s.equipment=remove?current.filter(k=>k!==id):[...current,id]
  s.rig=s.equipment.at(-1)||null
  V.advance(s)
  return V.note(s,spec[1]+(remove?' 해체':' 장착'))
 }
 return {sizes,days,rigs,price,label,ports,local,list,value,offers,order,acquire,fee,refit}
})()
