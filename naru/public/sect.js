// Numeric role keys and the first seven storage slots predate the new schools.
const sects=[null,
 ['검사','검과 방패 · 중갑','근접 1칸 · 5성마다 공격과 방어 +1','내려베기 → 방어태세 → 위압','송곳니 · 달빛들판 들개'],
 ['자객','쌍검 · 경갑','근접 1칸 · 빠른 연타 · 5성마다 공격 +2','쾌속참 → 기습 → 은신','여우실 · 달그늘숲 불여우'],
 ['술사','법장 · 도포','마법 5칸 · 5성마다 공격 +3','불씨탄 → 얼음살 → 낙뢰','밤날개 · 달그늘숲 박쥐'],
 ['영사','부채 · 약포','원거리 3칸 · 10성마다 방어 +1','생기회복 → 수호부 → 소생술','토끼털 · 달빛들판 산토끼']]
function previewSect(j){
 const [role,wear,style,path,trial]=sects[j],teacher=masters[j]
 menu(jobs[j]+'  /  '+role,[wear,style,path,'8성 수련 · '+trial,
  zones[teacherHome[teacher]]+' · '+s.npcs[teacher][2]+'에게 F',
  '5성 가입 · 9성까지 한 번 변경 가능'],
  [['이 사문에 가입',()=>send('job',{i:j})],['수련 장소 안내',()=>guideToZone(teacherHome[teacher])],['뒤로',()=>key('KeyJ')]])
}
function school(learn=false){
 if(!me.job)return key('KeyJ')
 const rows=me.manual.map(r=>{
  const has=me.arts.includes(r.id),missing=r.check.find(v=>!v[1])
  return [r.lv+'성  '+r.name+'  '+(has?'◆ 습득':missing?'· '+missing[0]+' 필요':'◇ 배우기'),()=>detailSkill(r.id,learn)]
 })
 menu(jobs[me.job]+'  /  '+sects[me.job][0],[me.manual[0].teacher+' · '+zones[teacherHome[masters[me.job]]]+'  F 사사',
 '기술 선택 → 사용 또는 단축바 등록'],[...rows,['기존 기술과 징',()=>oldSchool(learn)],['단축바 설정',()=>assign(null)]])
}
function lesson(i){return i>=20?me.manual[i-20]:me.school[i===10?5:i]}
function artEffect(p,x,y){
 if(!p.artFx||p.artFx[4]!==me.z)return
 const [id,start,a,b]=p.artFx,t=(s.now-start)/.56
 if(t<0||t>=1)return
 const [u,v]=pos({x:a,y:b}),n=id-20
 const px=Math.round(x+(u-x)*t),py=Math.round(y+(v-y)*t)-16
 if(p.job===1||p.job===2){
  const hue=p.job===1?'#ffc468':'#a5e8ec'
  if(p.job===1&&n===0){
   for(let i=0;i<16;i++)line(u-3+i%3,v-42+i+t*37,u+4+i%3,v-46+i+t*37,i<12?hue:P)
  }else if(p.job===1&&n===1){
   for(let i=0;i<7;i++)box(x-12+4*i,y-6-t*26-i%2*4,2,4,'#bcda92')
  }else if(p.job===1&&n===4){
   for(let j=0;j<32;j++)box(x+Math.cos(j*.196)*39*t,y+Math.sin(j*.196)*18*t,4,2,'#ee8b55')
  }else if(p.job===2&&n===3){
   for(let j=0;j<9;j++)box(u+Math.sin(j*4)*10,v-27+17*t+j,2,4,'#bde676')
  }else if(p.job===1&&n===2||p.job===2&&[1,4].includes(n)){
   for(let i=0;i<8;i++)line(x-15+i*4,y-2-14*t,x-16+i*4,y-8-14*t,hue)
  }else for(let j=0;j<(p.job===2||n===5?2:1);j++){
   const angle=(n%2?1:-1)*(t*3.7-2)+j*3.14,r=14+n*2
   for(let i=0;i<15;i++)box(u+r*Math.cos(angle-i*.07),v-16+r*.6*Math.sin(angle-i*.07),2,2,i<5?P:hue)
  }
 }else if(p.job===3){
  const frost=n===1||n===4
  if(n===2||n===5){
   if(n===5)for(const d of [-1,1])line(u,v-36,u+d*21,v-7,'#b6e4ff')
   for(let j=0;j<6;j++)line(u+(j%2?5:-3),v-57+j*8,u+(j%2?-3:5),v-49+j*8,t<.55?'#b6e4ff':P)
  }else for(let i=0;i<(n>2?5:1);i++){
   const xx=px+Math.sin(i*9)*15,yy=py-(n===6?45*(1-t):i*2)
   if(frost){line(xx-5,yy,xx+5,yy,'#7fdef0');line(xx,yy-7,xx,yy+6,P)}
   else{disk(xx,yy,4,5,'#bb3928');disk(xx,yy-1,2,4,G);dot(xx,yy-6,P)}
  }
 }else if(n===2||n===6){
  for(let j=0;j<(n===2?1:2);j++)for(let i=0;i<48;i++){
   const angle=i*Math.PI/24+t*2
   box(u+(16+8*j)*Math.cos(angle),v-18+19*Math.sin(angle),2,2,i%4?P:'#79c8ed')
  }
 }else{
  if(n===4)line(u,v-6,u,v-52*t,G)
  for(let i=0;i<8;i++){
   const h=i*.785+t*2,xx=u+Math.sin(h)*(13+n),yy=v+Math.cos(h)*6-32*t
   line(xx-2,yy,xx+2,yy,n===1?'#b9db60':n===3?'#88baf3':'#96ffc4');line(xx,yy-2,xx,yy+2,n===4?G:P)
  }
 }
}
