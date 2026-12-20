// Instance IDs stay private. Other players get only four appearance tiers.
const rarity=['#fff9eb','#b5ee92','#84caff','#dc9aff','#ffdb60']
function wornTiers(p){
 if(p.wardrobe)return p.wardrobe
 return (p.wear||[]).slice(0,4).map((id,i)=>i===3&&p.hideHat?0:city.gear[p.kit.find(r=>r.uid===id)?.key]?.tier||0)
}
function inventoryArt(r){
 const {job:j,slot:k,tier:t}=r
 const mid=['#bd8050','#98433b','#485782','#754e92','#42887d'][j]
 const hi=['#c3b09a','#d8d5c5','#ebbe7d','#a9cee7','#df6559','#9edbd2','#ffcc58'][t]
 const metal=['#997554','#8f8580','#9d7042','#486587','#983731','#528588','#a5682d'][t]
 const gem=(x,y)=>oval(x,y,t>3?4:3,4,mid,hi)
 if(r.key==='chief-cloak'){
  for(let j=0;j<18;j++){
   const w=4+Math.floor(j/3)
   box(-w,j-9,w*2,1,D);box(1-w,j-9,w*2-2,1,j===16?G:'#932c33')
   if(j<16)box(-2,j-9,3,1,'#d5784d')
  }
  box(-3,-8,6,2,G);return
 }
 if(r.zone===1||r.zone===25){
  const tusk=r.zone===1
  for(let i=0;i<17;i++){
   const x=tusk?Math.round((i-3)**2/15)-7:Math.floor(i/2)-5,w=7-Math.floor(i*.4)
   box(x-1,i-9,w+2,2,D);box(x,i-9,w,1,i<3?'#92563a':'#dab87a');box(x,i-9,Math.ceil(w/2),1,P)
  }
  return
 }
 if(r.zone===4){
  for(let a of [-4,4]){bevel(a-2,-7,6,12,'#80452a','#e8ad6d',D);bevel(a-5,3,9,5,'#945637','#e7ad72',D);box(a-2,-5,6,2,G)}
  return
 }
 if(r.zone===5){
  for(let d of [-4,0,4])stick(d,1,d+1,-(d?6:10),'#fa802c')
  for(let i=-6;i<=6;i++){let w=6-Math.abs(i);box(-w,i+1,w*2+1,1,'#c43228');box(-w,i+1,w,1,'#ff8450')}
  box(-2,-1,3,3,G);return
 }
 if(r.zone===2){
  for(let i=0;i<16;i++){let w=3+Math.floor(i*.4);box(-w,i-8,2*w+1,1,'#343251');box(-w+1,i-8,w,1,'#685998');dot(w,i-8,G)}
  oval(0,-6,2,2,G,P);return
 }
 if(r.zone===24){
  for(let i=4;i>=-3;i--)oval(0,i,8,5,i%3?'#aa6338':'#ecaa51',G)
  oval(0,-3,6,3,D,B);box(-2,3,5,4,'#59928c');return
 }
 if(k===1&&j===3){
  oval(0,0,5+t,6+t,hi,P);oval(0,0,3+t,4+t,mid,P)
  for(let i=0;i<t;i++)line(-2+i*2,2,0,-4,G)
 }else if(k===0||k===1&&j===2){
  if(j<3){
   for(let side of j===2&&!k?[-1,1]:[1]){
    const b=j===2?side*3:0
    stick(b-side*5,8,b+side*4,-5,metal)
    for(let pass=0;pass<2;pass++)for(let y=0;y<8+t;y++){
     const x=b+side*(Math.floor(y*.66)-2+(t===4&&y>5?Math.floor((y-5)**2/8):0))
     if(!pass){box(x-1,3-y,t>4?5:4,2,D);continue}
     box(x,3-y,t>4?3:2,1,hi)
     if(t>=2)dot(x+1,3-y,metal)
     if(t===6&&y%3===1)dot(x+2,3-y,P)
    }
    stick(b-side*5,0,b+side,5,G)
   }
  }else{
   stick(-5,9,4,-6,metal)
   if(t>=3){stick(0,-3,0,-8,G);stick(6,-1,9,-5,G)}
   if(j===3){
    gem(4,-6);box(3,-6,2,3,hi)
    if(t>4)for(const side of [-1,1])stick(4+side*3,-5,4+side*5,-10,G)
   }
   else{oval(4,-6,4,4,hi,P);box(4,-6,5,4,D);box(7,-3,2,6,mid)}
   if(t%2===0)box(-4,2,6,2,hi)
  }
 }else if(k===1){
  if(j===4){bevel(-5,-8,11,17,G,P,D);for(let n=0;n<t+1;n++)box(-3,-5+n*3,6,1,'#932728');line(0,-6,1,6,B)}
  else{oval(0,0,6+t,7+t,mid,hi);box(-1,-5,3,12,hi);box(-5,-1,11,2,hi);gem(0,0)}
 }else if(k===2||k===10){
  bevel(-6,-7,13,14+t,mid,hi,D)
  for(const s of [-1,1]){
   bevel(s*7-2,-7,5,5+t,metal,hi,D)
   line(s*4,-7,0,-2,hi)
   for(let n=0;n<t;n++)box(s*4-1,2+n*2,3,1,hi)
  }
  if(j===2)box(-4,4,9,6,mid)
  if(j===4||j===3)line(-5,6,5,6,P)
  if(k===10)box(-2,-3,5,13,D)
  else box(-6,0,13,2,G)
 }else if(k===3){
  oval(0,0,8,7,mid,hi);box(-5,0,11,7,D);box(-8,-2,17,2,hi)
  if(j===2)box(-8,-2,17,3,mid)
  if(j===4)stick(-7,-3,0,-9,P)
  for(let n=0;n<t;n++)stick(-2+n*2,-4,n*3-4,-8-n,metal)
 }else if(k===7||k===6){
  oval(0,2,7,7,hi,P);disk(0,2,4,4,D)
  if(k===6)gem(0,6);else gem(0,-4)
 }else if(k===9){bevel(-9,-3,18,7,metal,G,D);bevel(-3,-4,7,9,G,P,B)}
 else if(k===5){bevel(-3,-8,9,14,metal,hi,D);bevel(-8,4,14,5,metal,hi,D)}
 else{bevel(-5,-4,11,12,metal,hi,D);for(let i=0;i<4;i++)box(i*3-5,-8+i%2,2,6,hi);stick(-5,3,-9,-2,hi)}
 if(r.zone){
  const hue=['#e6d5a9','#a5c1eb','#73bfab','#f3965a','#f7cd62'][r.zone%5]
  if(k===6&&[1,25].includes(r.zone)){
   for(let y=0;y<9;y++)box(-2+Math.floor(y*y/24),y,Math.max(1,5-Math.floor(y/2)),1,r.zone===25?'#eb845f':P)
  }else if(k===7){oval(0,-5,4,3,r.zone===31?'#dba7ff':r.zone===17?'#63b8e7':'#c4d3ea',P)}
  else if(k===5){box(-2,-7,7,2,hue);if(r.zone===33)stick(-4,2,-8,-5,G);if(r.zone===14)box(-6,6,9,1,'#7dc8ed')}
  else if(k===4){bevel(-5,2,11,6,hue,G,D);if(r.zone===24)box(-2,2,5,4,metal);if(r.zone===18)line(-4,5,4,2,B)}
  else if(k===9){oval(0,0,3,3,hue,P);if(r.zone===5)stick(-2,0,2,-7,'#ff6f43');if(r.zone===30)for(let x of [-7,7])box(x,-3,2,5,'#72788a')}
  else if(k===10)for(let e of [-1,1])line(0,-3,e*5,r.zone===32?6:1,hue)
  else if(r.zone===19)stick(0,5,3,-1,'#fc823c')
 }
}
function installGear(data){
 for(const r of Object.values(data.gear||{})){
  if(itemArt.has(canon(r.name)))continue
  registerItem(r.name,r.zone?data.names[r.zone]:r.buy?'사문 상점':'대장간',data.parts[r.slot],()=>inventoryArt(r),'장비')
  catalog.get(canon(r.name)).gear=r
 }
}
const kitTabs=['착용','장비','소지품','상점']
function cabinet(page=0,index=0){
 if(me.death)return
 held='';nextTile=null;routeWalk=null;dialog={cab:true,page,index,opts:[]}
}
function gearRows(page){
 const owned=id=>me.kit.find(r=>r.uid===id)
 if(page===0)return me.wear.map(owned)
 if(page===1)return me.kit
 if(page===2)return [...pack(me).keys()].sort()
 return Object.values(city.gear).filter(r=>r.buy&&r.job===me.job)
}
function kitAction(op,r,slot){
 send('kit',{op,uid:r?.uid,key:r?.key,slot})
}
function gearInfo(item,page,index){
 if(!item){
  if(page===0)cabinet(1)
  return
 }
 const back=()=>cabinet(page,index)
 if(page===2){itemDetail(item);dialog.opts.push(['가방으로',back]);return}
 const r=city.gear[item.key],active=!!item.uid&&me.wear.includes(item.uid)
 const slot=active?me.wear.indexOf(item.uid):r.slot
 const prev=me.kit.find(q=>q.uid===me.wear[slot]),base=city.gear[prev?.key]
 const stat=k=>{
  const n=r[k]+(k==='attack'?item.plus||0:0)
  const delta=n-(base?.[k]||0)-(k==='attack'?prev?.plus||0:0)
  return n+' ('+(delta>0?'+':'')+delta+')'
 }
 const act=(op,part)=>()=>{kitAction(op,item,part);back()}
 const opts=page===3?[
  [r.buy+'냥 구매',act('buy')],
  [materials[r.recipe[0]]+' '+r.recipe[1]+'개 · '+r.recipe[2]+'냥 제작',act('craft')],
  ...(!r.slot&&r.lv===5&&!me.starterClaimed?[[me.quest?'의뢰 보상 받기':'달조각 의뢰 후 무료',act('claim')]]:[])
 ]:[
  [active?'해제':'착용',act(active?'off':'wear')],
  ...(!active&&slot===7?[['오른반지에 착용',act('wear',8)]]:[]),
  ...(item.plus<city.forge[0].length?[[city.forge[1][item.plus]+'냥 강화 · 공격 +1',()=>forgeConfirm(item,back)]]:[]),
  ...(!active?[[r.sell+'냥 판매',()=>menu('판매 확인',[r.name+' +'+item.plus+' · 미착용',r.sell+'냥 수령 · 능력치 변동 없음'],[[r.sell+'냥에 판매',act('sell')],['취소',back]])]]:[])]
 menu(r.name+' +'+(item.plus||0),[
  city.grades[r.grade]+' · '+city.parts[slot]+' · '+(jobs[r.job]&&r.job?jobs[r.job]:'공용')+' '+r.lv+'성',
  '공격 '+stat('attack')+'  방어 '+stat('defense'),'체력 '+stat('hp')+'  마력 '+stat('mp'),
  '마법·회복 '+stat('bonus')+'  내구 '+(item.life??100)+'/100',
  item.origin!=null?'획득 · '+zones[item.origin]+' / '+(item.rat||beasts[item.monster]):({claim:'달조각 의뢰',craft:'제작',buy:'구매'}[item.method]||'사문 상점')+' · '+me.coin+'냥 보유'
 ],[...opts,['돌아가기',back]])
}
function cabinetKey(k){
 const {page,index}=dialog,rows=gearRows(page)
 if(k==='Escape'){dialog=null;return}
 if(k==='KeyW'){dialog=null;return key(k)}
 if(k==='KeyS'||k==='KeyI'){tab=k==='KeyS'?0:1;return cabinet(tab)}
 if(k==='ArrowLeft'||k==='ArrowRight')return cabinet((page+(k==='ArrowLeft'?3:1))%4)
 if(k==='ArrowDown'||k==='ArrowUp')dialog.index=(index+(k==='ArrowDown'?1:-1)+rows.length)%Math.max(1,rows.length)
 if(k==='Enter')gearInfo(rows[index],page,index)
 if(k==='KeyH')kitAction('hat')
 if(k==='KeyO')kitAction('sort')
}
function previewGear(x,y){
 c.save();c.translate(x,y);c.scale(2,2)
 if(!art06.draw(0,0,me))traveler.draw(0,0,0,{weapon:me.armed?1:0,attack:Infinity},[me.slots[1]?me.slots[1]-2:0,0,me.design?.hair||0,me.design,me.hideHat?0:me.slots[2],me.job,wornTiers(me),me.finery])
 c.restore()
}
function paperDoll(rows,selected){
 const spots=[[58,144],[290,144],[58,106],[175,67],[58,182],[175,229],[290,106],[58,220],[290,220],[290,182],[290,68]]
 bevel(158,103,127,122,'#ad906c','#71503a',G)
 previewGear(221,214)
 spots.forEach(([x,y],idx)=>{
  const item=rows[idx],r=city.gear[item?.key],chosen=idx===selected
  bevel(x,y,94,32,chosen?'#873f31':'#483639',chosen?G:'#775b47',D)
  bevel(x+3,y+3,26,26,'#2d2128','#261720','#765247')
  if(r)icon(r.name,x+16,y+16)
  txt(x+33,y+20,city.parts[idx],r?rarity[r.grade]:P,11)
  button(x,y,94,32,()=>gearInfo(item,0,idx))
 })
 chip(58,69,94,30,me.hideHat?'H 투구 보이기':'H 투구 숨김',()=>kitAction('hat'))
 const v=rows[selected]
 txt(222,279,v?city.gear[v.key].name+' +'+v.plus:city.parts[selected]+' · 비어 있음',G,13,true)
 txt(222,300,me.name+' '+me.lv+'성   체력 '+me.maxHP+'   마력 '+me.maxMP+'   '+me.coin+'냥',P,12,true)
 txt(222,319,'공격 '+me.power+'    방어 '+me.armor+'    마법 '+me.magic+'    회복 '+me.healing,P,12,true)
 txt(222,345,'← → 탭   ↑ ↓ 부위   Enter 상세   Esc 닫기',G,11,true)
}
function paintCabinet(){
 buttons=[]
 const {page}=dialog,rows=gearRows(page)
 const i=dialog.index=Math.max(0,Math.min(rows.length-1,dialog.index)),start=Math.floor(i/8)*8
 wood(39,24,367,342);bevel(45,30,355,330,'#2c2127',G,D)
 kitTabs.forEach((t,n)=>chip(51+n*86,37,83,23,t,()=>cabinet(n),page===n))
 if(page===0)return paperDoll(rows,i)
 const x=54
 bevel(x,68,118,125,'#ae906b','#5f483d','#d1ac78')
 previewGear(112,179)
 txt(113,213,me.name+'  '+me.lv+'성',G,12,true)
 ;['공격 '+me.power+'  방어 '+me.armor,'체력 '+me.maxHP+'  마력 '+me.maxMP,'마법 '+me.magic+'  회복 '+me.healing,me.coin+'냥'].forEach((t,n)=>txt(112,233+18*n,t,P,11,true))
 chip(54,301,118,21,'H 투구 '+(me.hideHat?'표시':'숨김'),()=>kitAction('hat'))
 rows.slice(start,start+8).forEach((v,n)=>{
  const idx=start+n,y=68+n*28,r=page===2?null:city.gear[v?.key]
  const name=page===2?v:r?.name
  const worn=v?.uid&&me.wear.includes(v.uid)
  box(179,y,213,26,idx===i?'#834132':'#483337')
  if(name)icon(name,194,y+13)
  txt(210,y+17,(page===0?city.parts[idx]+'  ':worn?'◆ ':'')+(name||'—')+(v?.plus?' +'+v.plus:'')+(page===2?' ×'+pack(me).get(v):page===3?' '+r.buy+'냥':''),r?rarity[r.grade]:P,11)
  button(179,y,213,26,()=>gearInfo(v,page,idx))
 })
 if(!rows.length)txt(285,171,page===3?'5성부터 J로 전직':'장비를 모아 보세요',P,12,true)
 txt(180,311,(rows.length?i+1:0)+' / '+rows.length+'   가방 '+me.kit.length+'/32',G,11)
 txt(220,345,'← → 탭   ↑ ↓ 선택   Enter 상세   O 정렬   Esc 닫기',P,11,true)
}
