// Numeric role keys and the first seven storage slots predate the new schools.
const sects=[null,
 ['검사','검과 방패 · 중갑','근접 1칸 · 5성마다 공격과 방어 +1','내려베기 → 방어태세 → 위압','송곳니 · 달빛들판 들개'],
 ['자객','쌍검 · 경갑','근접 1칸 · 빠른 연타 · 5성마다 공격 +2','쾌속참 → 기습 → 은신','여우실 · 달그늘숲 불여우'],
 ['술사','법장 · 도포','마법 5칸 · 5성마다 공격 +3','불씨탄 → 얼음살 → 낙뢰','밤날개 · 달그늘숲 박쥐'],
 ['영사','지팡이 · 부적','원거리 3칸 · 10성마다 방어 +1','생기회복 → 수호부 → 소생술','토끼털 · 달빛들판 산토끼']]
function previewSect(j){
 const [role,wear,style,path,trial]=sects[j],teacher=masters[j]
 menu(jobs[j]+'  /  '+role,[wear,style,path,'8성 수련 · '+trial,
  zones[teacherHome[teacher]]+' · '+s.npcs[teacher][2]+'에게 F',
  '5성 가입 · 9성까지 한 번 변경 가능'],
  [['이 사문에 가입',()=>send('job',{i:j})],['수련 장소 안내',()=>guideToZone(teacherHome[teacher])],['뒤로',()=>key('KeyJ')]])
}
function skillIds(){
 if(!me.job)return []
 return [...me.manual.map(r=>r.id),...me.school.map((_,i)=>i===5?10:i)]
  .sort((a,b)=>Number(me.arts.includes(b))-Number(me.arts.includes(a)))
}
function hotkeys(id){return me.bar.flatMap((v,k)=>v===id?[(k+4)%10]:[]).join('·')||'–'}
function school(learn=false,page=0){
 if(!me.job)return key('KeyJ')
 const ids=skillIds().slice(page*7,page*7+7)
 const rows=ids.map(id=>{
  const r=lesson(id),state=me.arts.includes(id)?'배움  ['+hotkeys(id)+']':'잠금'
  return [(id<20?'구전 ':'')+r.name+'  '+r.lv+'성  '+state+'  마력 '+manaCost(r),()=>detailSkill(id,learn)]
 })
 rows.push([page?'앞쪽':'다음 쪽',()=>school(learn,1-page)],['단축바 설정',()=>assign(null)])
 if(me.lv>=12&&me.bosses.includes(12))rows.push(['징 울리기 · 중단',()=>send('skill',{i:16})])
 menu(jobs[me.job]+'  /  기술 '+(page+1)+' / 2',[me.manual[0].teacher+' · '+zones[teacherHome[masters[me.job]]]+'  F 사사','기술 선택 후 Shift + 숫자로 등록'],rows)
 dialog.icons=ids
}
function manaCost(r){return r.mp??Math.ceil(r.mpPct*.3)}
// Each pair of hex digits is a native pixel coordinate. Spaces lift the pen.
const emblems=[
 ['727b 828b 4bcb 7d8d','1b5382b3eb 486686a6c8 79ab5b79','22438cd8d33a22 323989c9c332 638b','1c294583c5eb a3c5d9','2881e88828 858a 478cc7','292571 6955a1 a995e1','1277e2 779a6d 3577cb 2738'],
 ['1b5685c1b6851b 58ac','1664 3866 5a88 72b2e59a5c','18c8 83d88d 1464 1c6c','8176574a6cacaad881 6a88','2a4481c4ea 4aaac6 58698bba','22578bbcde 3b75a2 8bca','285282c5e8cb8e4b28 4184bc 4a87b4'],
 ['1b657481a4b6cabb8d5c38 586984a9','2878 828e 4488cc c4884c 5884b88858','9139876ed67891','2b3c8ddcebb888482b 467293b7','828e 2888e8 4488cc c4884c 8245 82c5 8ecb 8e4b','18852c bb65c2 85b8ed','21a5d8dbad795421 167c 41b8'],
 ['887483bdc7 884736298d 888e','1a5784c7da 588ba8 2cc2','3281d4adbede52 5686a8 85ab','28657296c8 4b89cb 8186 63a3','822888e882 8e84 4c8edc','1477 4174 9477 a4d7 58bd 85b8','1881e88e18 4884c88c48 828d']
]
function schoolIcon(j,n,x,y){
 const ink=['','#ffbf72','#9bc8fb',['#ff8640','#91e6fc','#eee0ff'][n%3],'#95efbd'][j]
 if(j===4&&n===1){
  oval(x,y+2,5,5,'#4bad70',P);bevel(x-2,y-6,5,6,'#96d78a',P,D)
  box(x-3,y-7,7,2,G);box(x-2,y,1,4,P);return
 }
 if(j===4&&n===2){
  bevel(x-5,y-7,10,15,'#ffcf62',P,D)
  for(let i=-4;i<4;i+=3)box(x-3,y+i,6,1,'#ac3530')
  box(x-1,y-5,1,11,'#ac3530');return
 }
 if(j===4&&n===4){
  for(const e of [-1,1])for(let i=0;i<3;i++)stick(x+e*2,y+3-i*2,x+e*(6-i),y-i*3,ink)
  oval(x,y,3,5,'#42b796',P);box(x-1,y-2,2,2,P);return
 }
 if(j===1&&n===2){oval(x,y,6,7,'#9a4333',G);box(x-1,y-5,2,11,G);box(x-4,y-2,8,2,G);return}
 for(const path of emblems[j-1][n].split(' ')){
  const pts=path.match(/../g).map(pair=>[x+parseInt(pair[0],16)-8,y+parseInt(pair[1],16)-8])
  for(let k=1;k<pts.length;k++){
   const [a,b]=pts[k-1],[u,v]=pts[k]
   stick(a,b,u,v,ink);line(a,b+1,u,v+1,['','#a44224','#4651a3','#684883','#267152'][j])
  }
  box(...pts[0],2,2,'#fff1ba')
 }
}
function lesson(i){return i>=20?me.manual[i-20]:me.school[i===10?5:i]}
// Impact points are snapshots from the authoritative cast, even for lethal hits.
function artEffect(p,x,y){
 const fx=p.artFx
 if(!fx||fx[4]!==me.z)return
 const [id,start,a,b,,origin,marks=[]]=fx,n=id-20,j=p.job,age=s.now-start
 const t=age/.59,h=Math.max(0,(t-.16)/.84)
 if(t<0)return
 const point=([x,y])=>pos({x,y})
 const [u,v]=point([a,b]),[ox,oy]=point(origin||[a,b])
 const targets=marks.length?marks:[[a,b]]
 const ice='#87d6f6',gold='#ffb54c',mint='#98ebac',violet='#c69cfc'
 function ring(x,y,w,r,col,count=24){
  for(let i=0;i<count;i++){
   const angle=i*6.283/count+t
   box(x+Math.sin(angle)*w,y+Math.cos(angle)*r,2,1,col)
  }
 }
 function burst(x,y,col,k){
  if(k<0||k>1)return
  for(let i=0;i<9;i++){
   const dx=Math.cos(i*2.8),dy=Math.sin(i*2.8)
   line(x+dx*k*15,y+dy*k*13,x+dx*(4+10*k),y+dy*(4+9*k),i%2?P:col)
  }
 }
 function bolt(x,y,u,v){
  for(let i=0;i<8;i++){
   const at=k=>[x+(u-x)*k/8+(k%2?4:0),y+(v-y)*k/8+(k%2?-4:0)]
   const [a,b]=at(i),[d,e]=at(i+1)
   line(a-1,b,d-1,e,'#7865c9');line(a+1,b,d+1,e,ice);line(a,b,d,e,'#fffce4')
  }
 }
 if(j===4&&n===4){
  if(!p.casting||age>=3)return
  const k=Math.min(1,age*2)
  ring(u,v,21*k,9*k,G);ring(u,v,16*k,6*k,mint)
  for(let i=0;i<4;i++){
   const angle=age*3+i*Math.PI/2
   const X=u+Math.cos(angle)*20*k,Y=v+Math.sin(angle)*8*k-age*4
   bevel(Math.round(X)-2,Math.round(Y)-8,5,8,G,P,D);box(X,Y-6,1,4,'#ae3432')
  }
  if(age>1.8)for(let k=-2;k<=2;k++)line(u+k*3,v,u+k*3,v-(age-1.8)*32,k%2?mint:P)
  for(let i=-2;i<=2;i++){
   const dy=(age*24+i*11+48)%48
   line(u+i*6,v-dy,u+i*6,v-dy-6,i%2?G:P)
  }
  return
 }
 if(t>1)return
 if(t<.16){
  if(j===3&&n===2){ring(u,v,14,5,ice);ring(x+(p.face===1?-11:11),y-46,5,5,P)}
  else ring(x,y-21,7*t*6,4,G,10)
  return
 }
 if(j===1&&n===0){
  if(age<.16)return
  const end=v-51+Math.min(1,(age-.16)/.08)*49
  if(age>.30){burst(u,v-8,gold,(age-.30)/.14);return}
  for(let i=-2;i<=2;i++)line(u+i-3,end-14+Math.abs(i)*3,u+i,end-Math.abs(i),i===0?'#fffce0':i%2?gold:'#c84e26')
  burst(u,v-4,gold,(h-.51)*2)
 }else if(j===2&&n===2){
  for(let i=1;i<=3;i++){
   c.save();c.globalAlpha=.14*i
   traveler.draw(ox+(x-ox)*i/4,oy+(y-oy)*i/4,p.face,{weapon:1},[0,0,p.design?.hair||0,p.design||{},0,2]);c.restore()
  }
  line(x,y-18,u,v-17,P);line(x,y-15,u,v-14,ice);burst(u,v-16,ice,h)
 }else if(j===3&&n===2){
  if(h<.74){
   for(const offset of [-1,0,1])bolt(u-5+offset,v-79,u+offset,v-9)
   line(u,v-40,u+12,v-33,ice);line(u+12,v-33,u+9,v-26,P)
   line(u-2,v-26,u-14,v-16,violet)
  }
  for(const side of [-1,1])line(u,v-8,u+side*16,v-11,h>.7?violet:P)
  burst(u,v-11,violet,h);ring(u,v,16*h,5*h,ice)
 }else if(j===1){
  if(n===1){
   for(let i=0;i<8;i++)line(x+Math.sin(i*2)*20*(1-h),y-7-h*13,x+Math.sin(i*2)*16*(1-h),y-11-h*13,mint)
  }else if(n===2){
   for(let i=-9;i<10;i++)box(x+i,y-31+Math.abs(i>>2),1,18-Math.abs(i),i%4?ice:P)
  }else if(n===3){
   for(let i=0;i<23;i++){
    const angle=h*3.6-.28-i*.044
    box(x-31*Math.cos(angle),y-11+12*Math.sin(angle),2,i<14?3:1,i<6?P:gold)
   }
  }else if(n===4){
   ring(x,y,47*h,23*h,gold,40)
   for(const m of marks){const [X,Y]=point(m);line(X,Y-39,X,Y-32,G);box(X-1,Y-30,3,2,G)}
  }else if(n===5){
   for(let k=0;k<3;k++){
    const r=h*3-k
    if(r>=0&&r<1.45)line(u-12,v-19+(k%2?-10:10),u-12+23*Math.min(1,r),v-19+(k%2?1:-1)*(r*17-10),k%2?G:P)
   }
  }else{
   for(let i=0;i<6;i++)for(let a=0;a<33*h;a++){
    const X=x+a*Math.sin(i*1.05)+(a%10>5?2:0),Y=y+a*.55*Math.cos(i*1.05)
    box(X,Y,3,2,D);dot(X,Y-1,gold)
   }
  }
 }else if(j===2){
  if([1,4,5].includes(n)){
   for(let i=1;i<5;i++){
    c.save();c.globalAlpha=(1-h)*i*.14
    traveler.draw(ox+(x-ox)*i/5-(n===4?5:0),oy+(y-oy)*i/5,p.face,{weapon:1},[0,0,p.design?.hair||0,p.design||{},0,2]);c.restore()
   }
  }
  if(n===3)burst(u,v-18,'#56ee63',h)
  if(n===0||n===3||n===5||n===6){
   for(const m of targets){
    const [X,Y]=point(m)
    for(let k=0;k<(n===6?4:2);k++){
     const r=h*(n===6?4:2)-k
     if(r<0||r>1.5)continue
     const d=k%2?-1:1,b=Math.min(1,r)
     line(X-d*14,Y-9+k*2,X+d*(28*b-14),Y-9+k*2-b*21,n===3?mint:n===5?violet:k%2?ice:P)
    }
   }
  }
 }else if(j===3){
  if(n<=1){
   const r=Math.min(1,h*1.63),X=x+(u-x)*r,Y=y-29+(v-y+13)*r
   if(!n){
    for(let k=4;k>=0;k--)disk(X-(u-x)*k*.04,Y-(v-y)*k*.04,5-k,5-k,k>1?'#ab3725':'#ff792e')
    disk(X,Y,3,3,P)
   }else for(let k=-1;k<=1;k++)line(X-5,Y+k*2,X+6,Y,k?ice:P)
   burst(u,v-16,n?ice:gold,(h-.58)*2.4)
  }else if(n===5){
   let last=[x,y-27]
   for(const m of targets){
    const [X,Y]=point(m)
    if(h<.75)bolt(...last,X,Y-15)
    burst(X,Y-15,ice,h);last=[X,Y-15]
   }
  }else for(const m of targets){
   const [X,Y]=point(m)
   if(n===4){
    for(let i=-2;i<=2;i++)for(let k=0;k<(16-3*Math.abs(i))*Math.sin(h*3.14);k++)
     box(X+5*i+Math.floor(k/5),Y-k,4-Math.floor(k/5),1,k>9?P:ice)
   }else if(n===6){
    const H=Y-72+Math.min(1,h*1.7)*64
    for(let i=0;i<5;i++)disk(X+i,H-i*3,6-i,7-i,i?'#f26732':G)
    burst(X,Y-9,gold,(h-.52)*2)
   }else for(let i=-3;i<=3;i++){
    const r=Math.sin(Math.max(0,h-.05*(i+3))*3.14)
    if(r>.1)for(let k=0;k<15*r;k++)box(X+i*4+Math.round(2*Math.sin(k*.4+i)),Y-k,4-k/5|0,1,k>6?'#ff682d':G)
   }
  }
 }else if(j===4)for(const m of targets){
  const [X,Y]=point(m)
  if(n===1)burst(X,Y-19,violet,h)
  else if(n===2||n===6){
   ring(X,Y,18,7,mint)
   for(let i=0;i<4;i++){
    const a=h*4+i*1.57,U=X+16*Math.cos(a),V=Y-22+7*Math.sin(a)
    box(U,V,5,9,n===2?G:P);box(U+2,V+1,1,6,'#b44223');box(U+1,V+3,3,1,B)
   }
   if(n===6)ring(x,y,53,23,ice,42)
  }else{
   const col=n===3?gold:mint
   if(n===5)line(x,y-22,X,Y-16,col)
   ring(X,Y-32*h,12,4,col)
   for(let i=-2;i<=2;i++)box(X+i*5,Y-(h*36+i*i*4)%36,2,6,i%2?col:P)
  }
 }
}
