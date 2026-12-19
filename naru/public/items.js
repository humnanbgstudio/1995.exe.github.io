// Draw the same native pixels on the ground, in the bag and on the action bar.
const itemArt=new Map(),catalog=new Map()
const canon=n=>n.replaceAll(' ','').replace('단단가죽','단단한가죽')
function registerItem(name,source,use,paint,type='재료'){
 name=canon(name)
 if(itemArt.has(name))throw Error(name)
 const icons=layer(24,24,()=>{
  c.translate(12,12)
  paint()
 })
 const groundSpriteId=traveler.groundItems.find(o=>o.name===name)?.groundSpriteId||
  (name.includes('가죽')&&!name.includes('갑옷')?'hide':name)
 catalog.set(name,{source,use,type,groundSpriteId,limit:type==='장비'?1:Infinity})
 itemArt.set(name,icons)
}
function icon(n,x,y){
 const img=itemArt.get(canon(n))
 if(img)c.drawImage(img,Math.round(x)-12,Math.round(y)-12)
 else txt(x,y,n,'#ff5544',12,true,true)
}
function oval(x,y,w,h,col,hi){
 disk(x,y,w,h,D);disk(x,y,w-1,h-1,col)
 if(hi)box(x-w+2,y-h+1,Math.max(1,w-1),1,hi)
}
function stick(x,y,a,b,col){
 for(const [u,v] of [[-1,0],[1,0],[0,-1],[0,1]])line(x+u,y+v,a+u,b+v,D)
 line(x,y,a,b,col)
}
function coin(x,y){
 oval(x,y,6,6,'#cd8635',P);box(x-2,y-2,5,5,G);box(x-1,y-1,3,3,D);line(x-4,y+3,x+3,y+4,'#905321')
}
registerItem('엽전','사냥 · 판매','물품 구입과 수련비',()=>coin(0,0),'화폐')
registerItem('동전주머니','들쥐','즉시 15냥으로 교환',()=>{oval(0,2,6,5,'#995027',G);stick(-3,-6,3,-6,P);box(-3,-3,7,2,G);txt(0,5,'+',P,10,true)},'화폐')
registerItem('달조각','들쥐 · 산토끼','주모 연화에게 세 개 전달',()=>{oval(0,0,7,7,'#64b8e4',P);c.globalCompositeOperation='destination-out';disk(3,-2,6,6,D);c.globalCompositeOperation='source-over';line(-5,-3,-5,2,P);dot(4,-3,P)},'의뢰')
registerItem('토끼털','산토끼','토끼털 조끼',()=>{for(const [x,y] of [[-3,2],[2,2],[3,-2],[-2,-2]])oval(x,y,4,4,'#ddd6bb','#fff');disk(0,0,4,4,'#fff1d5')})
registerItem('여우실','불여우','여우 매듭',()=>{oval(0,0,6,5,'#ae4026',P);for(let i=-3;i<4;i+=2)line(i-2,-3,i+2,3,'#ffae61');line(4,2,7,6,D)})
registerItem('밤날개','그늘박쥐','여우 매듭 · 월영옥',()=>{for(const i of [-1,1])for(let x=0;x<8;x++)line(x*i,-x+2,x*i,5-Math.floor(x/3)*3,x%3?'#70527b':D);oval(0,2,2,4,D,G)})
registerItem('낡은가죽','들쥐','토끼털 조끼',()=>{bevel(-6,-5,12,10,'#cb8b51',D,D);oval(4,0,3,5,'#93502b',G);box(-5,-3,2,6,P);box(-1,1,2,1,B)})
registerItem('월식핵','월식왕','월영옥',()=>{oval(0,0,6,7,'#542b72','#deb9ff');oval(0,0,3,4,'#ba61bd',P);dot(0,0,P)})
registerItem('송곳니','들개','약방 매입',()=>{for(let j=0;j<13;j++){let x=2-Math.floor(j*j/22),w=7-Math.floor(j/2);box(x-3,j-6,w,1,D);if(j>0&&w>2)box(x-2,j-6,w-2,1,j<4?'#be935f':P)}})
registerItem('질긴가죽','들개 · 수달','약방 매입',()=>{for(let i=-1;i<=1;i++)stick(-5,i*4+1,5,i*4-1,'#ae693b');stick(0,-5,0,5,G)})
registerItem('고기','멧돼지','약방 매입',()=>{stick(-6,6,5,-5,P);oval(1,-1,6,5,'#a62f22','#ffc0a2');disk(2,-1,2,2,'#e47659');disk(-6,6,2,1,P)})
registerItem('단단한가죽','멧돼지 · 수달','철갑옷 15개',()=>{for(let j=0;j<3;j++)bevel(-6+j,1-3*j,12,5,'#834221','#ed9f58',D);stick(-3,-5,-2,6,'#dcb36f')})
for(let j=0;j<2;j++)registerItem(['철광석','석탄'][j],j?'숯도깨비 · 가마지기':'숯도깨비 · 멧돼지',j?'철갑옷 10개':'철갑옷 30개',()=>{
 for(let y=-5;y<=5;y++){const a=Math.floor((5-y)/3)+Math.max(0,y-3),b=6-Math.max(0,-y-1);box(a-7,y,8+b-a,1,D);if(Math.abs(y)<5)box(a-6,y,b+6-a,1,j?'#352e3c':'#798690')}
 line(-3,-4,1,2,j?'#565462':'#dfeced');line(1,2,5,-1,j?'#726572':P)
 if(j)oval(-4,3,4,3,'#26232c','#63596c')
})
registerItem('물비늘','물뱀 · 물귀신','약방 매입',()=>{for(let i=0;i<3;i++)oval(i*3-3,i*3-3,4,4,'#428994','#a8f8dc')})
registerItem('숯불','불씨귀','약방 매입',()=>{oval(0,3,6,4,'#382338','#dc5219');for(let x=-4;x<=4;x++)line(x,2,x,-6+Math.abs(x)+rand(3),x%2?'#fb6a23':G)})
registerItem('부활부적','월식왕 · 물귀신 · 가마지기','혼령일 때 U로 사용',()=>{bevel(-4,-7,9,15,G,D,D);for(let i=-4;i<5;i+=3)box(-2,i,5,1,'#b32826');line(0,-5,1,5,'#ae3524')},'소모품')
;['쥐꼬리','회색가죽','붉은송곳니','거대쥐가죽'].forEach((name,i)=>registerItem(name,'창고쥐굴 · '+['들쥐','회색쥐','붉은쥐','거대쥐'][i],'약초방에서 매입',()=>{
 if(i===0){for(let j=0;j<13;j++)box(j-6,Math.round(Math.sin(j*.5)*4),2,2,'#d59475')}
 else if(i===2){for(let j=0;j<13;j++)box(-4+Math.floor(j/3),j-6,7-Math.floor(j/2),1,j<4?'#b43728':P)}
 else{for(let j=-6;j<=6;j++)box(-5+Math.round(Math.cos(j)),j,10+Math.round(Math.sin(j)),1,i===1?'#93908e':'#af6a35');line(-3,-4,2,3,P)}
}))
registerItem('갈대심','서문 → 갈대여울 물뱀·수달','5성부터 사부에게 기술 전수',()=>{for(const i of [-2,2]){stick(i-3,7,i+2,-5,P);oval(i+2,-5,2,3,'#fff1b8',P)}box(-4,2,7,2,'#a35b2a')})
registerItem('먹빛숯','남문 → 빈 숯가마','사부에게 상위 기술 전수',()=>{for(let j=-2;j<4;j++)stick(j-4,5,j+3,-5,j%2?'#514046':'#1e1820');line(-5,4,-1,6,'#aa8267')})
medicine.forEach((n,i)=>registerItem(n,i?'약방':'약방 · 사냥','체력 회복 · 공용 3초',()=>{
 if(!i){stick(-2,6,2,-3,'#91b452');for(const [x,y] of [[-4,0],[1,-4],[4,2]])oval(x,y,3,3,'#54843b','#badf72');return}
 if(i===1){for(let a=-2;a<=2;a++)stick(-2,6,a*3,-5+Math.abs(a),'#bab05b');box(-4,1,7,2,B);return}
 oval(0,2,4+i%3,6,['','','#be5638','#66855a','#6697a5','#944d87'][i],P);bevel(-3,-7,7,5,G,D,B);box(-2,1,5,3,P);box(0,0,1,5,B)
},'소모품'))
for(const [i,n] of ['목검',...itemNames.slice(1)].entries())registerItem(n,['처음 지급','불여우','멧돼지 · 물귀신','산토끼','그늘박쥐','대장간 제작','들쥐','월식왕','들개'][i],['기본 무기','공격 +1','공격 +5','방어 +1','방어 +3','방어 +5','방어 +1','방어 +2','공격 +3'][i],()=>{
 if(i<3){stick(-7,8,8,-8,i===2?'#edf6ff':'#da9851');if(i!==1)stick(-8,0,0,7,i===2?G:B);else stick(3,-3,2,-8,B);return}
 if(i<=5){const col=['','','','#e1c389','#96502a','#76818e'][i]
 bevel(-6,-7,13,16,col,D,D);for(let j of [-1,1])bevel(j*7-2,-7,i===5?6:5,10,col,D,D)
 line(-4,-6,3,3,P);line(4,-6,-3,4,D);box(-5,3,11,2,B);if(i===5)for(let y of [-4,-1,5])box(-5,y,11,1,'#b5cacf');return}
 if(i===8){bevel(-5,-3,10,11,'#8f4e2e',D,D);for(let j=-5;j<5;j+=3)stick(j,1,j,-6+Math.abs(j%3),'#c68548');stick(3,2,7,-1,'#9e623c');return}
 oval(0,-1,7,6,i===6?'#844240':'#737989',P);box(-7,0,15,3,D);if(i===6)stick(-5,0,-9,7,'#b44335');else{stick(0,-8,0,1,G);box(5,1,3,6,D);box(-7,1,3,6,D)}
},'장비')
;['토끼털 조끼','여우 매듭','월영옥'].forEach((n,i)=>registerItem(n,'마을 공방','제작 즉시 효과 적용',()=>{
 if(!i){bevel(-6,-6,13,13,'#ddd1b9',B,D);box(-2,-6,5,5,B);line(0,-1,0,6,D)}
 if(i===1)for(const x of [-4,4]){oval(x,0,4,4,'#bb391c',G);stick(0,0,x,7,'#db6426')}
 if(i===2){oval(0,0,7,7,'#378f83',P);oval(0,0,3,3,D,G)}
},'제작'))
function pack(p){
 const counts=new Map()
 function put(n,q){if(q)counts.set(canon(n),q)}
 put('엽전',p.coin);put('달조각',p.shard);put('목검',1)
 p.owned.forEach(i=>put(itemNames[i],1))
 medicine.forEach((n,i)=>put(n,[p.pot,...p.med][i]))
 materials.forEach((n,i)=>put(n,p.bag[i]))
 ;['토끼털조끼','여우매듭','월영옥'].forEach((n,i)=>put(n,p.gear>>i&1))
 return counts
}
;['흑요석','은광석','산채패','숯솔방울'].forEach((n,i)=>registerItem(n,['검은바위길','폐은광','산적소굴','숯가마산길'][i],'약초방에서 매입',()=>{
 if(i<2)for(const j of [-4,3,0]){
  oval(j,j,5,4,i?'#737386':'#352936',i?'#dce6eb':'#6c5477')
  line(j-2,j-2,j+1,j-3,i?'#ffffff':'#b896c3')
 }
 if(i===2){bevel(-5,-7,11,15,'#943728',G,D);line(-3,4,0,-3,P);line(0,-3,3,4,P)}
 if(i===3)for(let j=-2;j<=2;j++)for(let x=-1;x<=1;x++)oval(3*x,j*3,2,2,'#402320','#986239')
}))
