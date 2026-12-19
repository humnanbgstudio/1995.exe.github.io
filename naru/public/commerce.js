// Every trade button captures the exact offer revision the player reviewed.
function selectPage(title,lines,rows,page=0){
 const options=rows.slice(page*6,page*6+6)
 if(page)options.push(['◀ 이전',()=>selectPage(title,lines,rows,page-1)])
 if((page+1)*6<rows.length)options.push(['다음 ▶',()=>selectPage(title,lines,rows,page+1)])
 menu(title,lines,options.length?options:[['비어 있음',()=>{}]])
}
let amountAction=null
function amount(label,max,fn){
 write('amount');input.maxLength=10;input.placeholder=label+' (0~'+max+') · Enter'
 amountAction=n=>Number.isSafeInteger(n)&&n>=0&&n<=max?fn(n):add('수량을 확인하세요.','#8a2218')
}
function gearName(item){return city.gear[item.key].name+' +'+item.plus}
function gearSummary(o){
 const r=city.gear[o.key]
 return [gearName(o)+' ×1 · 내구 '+o.life+'/100',
 '공격 '+(r.attack+o.plus)+' 방어 '+r.defense+' 체력 '+r.hp+' 마력 '+r.mp+' 술 '+r.bonus]
}
function forgeConfirm(o,back){
 const [rates,fees,stones,drop]=city.forge,n=o.plus,v=city.gear[o.key].attack+n
 menu('장비 강화 · '+gearName(o),[
 (me.wear.includes(o.uid)?'착용 중':'미착용')+' · 성공률 '+rates[n]+'%',
 '성공   +'+(n+1)+' · 장비 공격 '+v+' → '+(v+1),
 '실패   '+(n+1>=drop?'한 단계 하락 · 공격 '+(v-1):'단계 유지')+' · 파괴 없음',
 '비용   '+fees[n]+'냥 / 보유 '+me.coin+'냥',
 '연마석 '+stones[n]+'개 / 보유 '+me.stones+'개',
 '대장장이에게 철광석 2개로 연마석 제작'
 ],[['강화 시도',()=>send('kit',{op:'upgrade',uid:o.uid,level:n})],['취소',back]])
}
function storeMenu(){
 function goods(put){
  const rows=materials.flatMap((name,i)=>{
   const count=put?me.bag[i]:me.stored?.[i]
   return count?[[name+' × '+count,()=>amount(name,count,n=>send('stash',{op:put?'putGoods':'getGoods',n,i}))]]:[]
  })
  selectPage(put?'맡길 재료':'찾을 재료',['재료 한 종류당 한 칸'],rows)
 }
 const rows=put=>(put?me.kit.filter(o=>!me.wear.includes(o.uid)):me.vault||[]).map(o=>[gearName(o),()=>menu(put?'맡기기':'찾기',gearSummary(o),[['확인',()=>send('stash',{op:put?'put':'get',uid:o.uid})],['취소',storeMenu]])])
 menu('연화의 보관함',['장비·재료 '+((me.vault?.length||0)+Object.keys(me.stored||{}).length)+' / '+me.capacity+'칸 · 장착품 제외','지갑 '+me.coin+'냥   보관 '+me.bank+'냥'],[
 ['장비 맡기기',()=>selectPage('맡길 장비',[],rows(true))],
 ['장비 찾기',()=>selectPage('찾을 장비',[],rows(false))],
 ['재료 맡기기',()=>goods(true)],['재료 찾기',()=>goods(false)],
 ['부위·강화순 정렬',()=>send('stash',{op:'sort'})],
 ['금전 맡기기',()=>amount('맡길 금액',me.coin,n=>send('stash',{op:'deposit',n}))],
 ['금전 찾기',()=>amount('찾을 금액',me.bank,n=>send('stash',{op:'withdraw',n}))],
 ...(me.capacity<160?[['16칸 확장 · 500냥',()=>menu('보관함 확장',[me.capacity+' → '+(me.capacity+16)+'칸 · 최대 160칸'],[['500냥 지불',()=>send('stash',{op:'expand'})],['취소',storeMenu]])]]:[])])
}
function workshopMenu(npc){
 const recipes=[]
 function equipment(r,cost,lines,fn){
  recipes.push([r.name+' · '+cost+'냥',()=>{
   const old=me.kit.find(o=>me.wear[r.slot]===o.uid)
   const stats=(a,n=0)=>[a.attack+n,a.defense,a.hp,a.mp,a.bonus].join(' / ')
   menu(r.name+' 제작',[(r.job?'본인 사문':'공용')+' '+r.lv+'성 · '+city.parts[r.slot]+' · 공격/방어/체력/마력/술',
    '완성  '+stats(r),'현재  '+(old?stats(city.gear[old.key],old.plus):'미착용'),...lines,
    '비용 '+cost+'냥 · 보유 '+me.coin+'냥'],[['제작하기',fn],['돌아가기',()=>workshopMenu(npc)]])
   dialog.preview=r
  }])
 }
 if(npc===2&&city.cloak){
  const {key,fee,goods,stamps}=city.cloak
  equipment(city.gear[key],fee,['두령의 인장 '+me.stamps+'/'+stamps+' · 산채두령',
   ...goods.map(([i,n])=>materials[i]+' '+me.bag[i]+'/'+n+' · '+(i===22?'산적소굴':'들개 · 수달'))],()=>send('make',{key}))
 }
 const sources={0:'들판 · 산토끼',7:'멧돼지 숲 · 멧돼지',9:'멧돼지 · 광맥돌이',16:'창고쥐굴',21:'폐은광 · 광맥돌이'}
 function recipe(name,i,n,cost,fn){
  recipes.push([name+' · '+cost+'냥',()=>menu(name+' 제작',[materials[i]+' '+me.bag[i]+' / '+n+'개',sources[i],'비용 '+cost+'냥 · 보유 '+me.coin+'냥'],[['제작하기',fn],['돌아가기',()=>workshopMenu(npc)]])])
 }
 for(const [key,[name,i,n,cost,shop]] of Object.entries(city.workshop))if(shop===npc){
  const fn=()=>send('make',{key})
  if(city.gear[key])equipment(city.gear[key],cost,[materials[i]+' '+me.bag[i]+'/'+n+' · '+sources[i]],fn)
  else recipe(name,i,n,cost,fn)
 }
 if(npc===2)for(const r of gearRows(3)){
  const [i,n,cost]=r.recipe
  equipment(r,cost,[materials[i]+' '+me.bag[i]+'/'+n+' · '+sources[i]],()=>kitAction('craft',r))
 }
 selectPage(npc===2?'대장간 제작':'약초방 조제',['제작 성공률 100% · 목록에서 재료 확인'],recipes)
}
function tradeHistory(entries){
 const detail=o=>[...o.gear.map(gearName),...Object.entries(o.goods).map(([k,n])=>materials[k]+' ×'+n)]
 const rows=entries.map(([stamp,give,take])=>{
  const when=new Date(stamp*1000).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})
  return [when+' · '+(take.coin-give.coin)+'냥',()=>menu(when,['보낸 물품 · '+give.coin+'냥',...detail(give),'받은 물품 · '+take.coin+'냥',...detail(take)],[['목록',()=>tradeHistory(entries)]])]
 })
 selectPage('거래 기록',['완료된 거래 · 최근 10건'],rows)
}
function tradeMenu(){
 if(solo)return menu('개인 거래',['중앙 서버에서 이용할 수 있습니다.'],[])
 const d=s.deal
 if(!d){
  const rows=s.players.filter(q=>q.id!==me.id&&!q.death&&Math.abs(q.x-me.x)+Math.abs(q.y-me.y)<=2).map(q=>[q.name,()=>send('trade',{op:'ask',peer:q.id})])
  rows.push(['최근 거래 기록',()=>send('history')])
  return selectPage('개인 거래',['두 칸 안의 모험가 · 장착한 장비 제외'],rows)
 }
 const tx=(op,args={})=>send('trade',{op,id:d.id,rev:d.rev,...args})
 const mine=d.mine,peer=d.names[1-mine],cancel=['거래 취소',()=>tx('cancel')]
 if(!d.accepted){
  menu(peer+' · 개인 거래',[mine?'거래 요청이 도착했습니다.':'상대방의 수락을 기다립니다.'],mine?[['수락',()=>tx('accept')],cancel]:[cancel])
 }else{
  const info=i=>{
   const o=d.offers[i]
   return [(mine===i?'나':peer)+' · '+o.coin+'냥  '+(d.ok[i]?'승인':'검토 중'),
     ...o.gear.map(gearName),...Object.entries(o.goods).map(([k,n])=>materials[k]+' ×'+n)]
  }
  const details=d.offers.flatMap((o,i)=>o.gear.map(v=>[(mine===i?'나':peer)+' · '+gearName(v),()=>menu('거래 장비',gearSummary(v),[['돌아가기',tradeMenu]])]))
  const kit=me.kit.filter(o=>!me.wear.includes(o.uid)).map(o=>[(d.offers[mine].gear.some(g=>g.uid===o.uid)?'빼기 ':'추가 ')+gearName(o),()=>tx('item',{uid:o.uid})])
  const goods=me.bag.flatMap((n,k)=>n?[[materials[k]+' ×'+n,()=>amount('등록 수량 · 0은 취소',n,v=>tx('goods',{k,n:v}))]]:[])
  menu('거래 · '+peer,[...info(mine),...info(1-mine)],[
   ['장비 등록 / 빼기',()=>selectPage('장비 선택',['각자 세 종류까지'],kit)],
   ['재료 수량',()=>selectPage('재료 선택',[],goods)],
   ['금전 입력',()=>amount('보낼 금액',me.coin,n=>tx('coin',{n}))],
   ['양쪽 장비 상세',()=>selectPage('능력치 확인',[],details)],
   [d.ok[mine]?'승인 완료 · 상대 대기':'최종 승인',()=>menu('내용 변경 시 승인 초기화',[...info(mine),...info(1-mine)],[['이대로 승인',()=>tx('approve')],['돌아가기',tradeMenu]])],cancel])
 }
 dialog.trade=true
}
function updateDeal(previous,next){
 if(!next){if(previous&&dialog?.trade)dialog=null;return}
 if(!previous){add('거래 · O 키로 확인하세요.','#753821');if(!dialog&&input.hidden)tradeMenu()}
 else if(next.rev!==previous.rev||String(next.ok)!==String(previous.ok)){
  if(input.hidden)tradeMenu()
 }
}
