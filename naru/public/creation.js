const nickname=document.querySelector('#nickname')
const draft={gender:0,body:0,hair:0,face:0,skin:0,ink:0,cloth:0}
const femaleHair=['긴 머리','댕기머리','올림머리']
const options=[
 ['gender','성별',['남성','여성']],
 ['body','옷깃',['솔빛','연지']],['hair','댕기',['기본','금빛','묶음','홍색','옥색','미색']],
 ['face','얼굴',['온화','예리','당당','굳셈','장난','차분']],
 ['skin','피부색',['살구','햇살','황토','밤빛']],['ink','머리색',['먹빛','밤색','남빛','적갈','은빛']],
 ['cloth','옷 색',['삼베','쪽빛','쑥색','연지','자주','황토']]]
let editRow=0
function changeOption(i,delta){
 if(submitting)return
 editRow=i
 const [key,,choices]=options[i]
 const list=key==='hair'&&draft.gender?femaleHair:choices
 draft[key]=(draft[key]+delta+list.length)%list.length
 if(key==='gender'&&draft.gender)draft.hair%=3
}
function creator(){
 box(0,0,640,480,'#140e2160')
 bevel(58,64,524,366,'#251830',G,D)
 bevel(63,69,514,356,'#392636','#975e44',D)
 txt(320,98,'◆   달빛전기  ·  새 인물   ◆',P,20,true,true)
 bevel(82,116,190,213,'#cfad7c','#ffdea0',D)
 for(let j=0;j<4;j++){
  let x=129+j%2*93,y=218+Math.floor(j/2)*103
  c.save();c.translate(x,y);c.scale(2,2);shade(0,0,10,3)
  if(!art06.draw(0,0,{design:draft,armed:true},j))traveler.draw(0,0,j,{weapon:1},[0,2,draft.hair,draft]);c.restore()
 }
 txt(177,326,"기본 모습은 성별만 반영",P,11,true,true)
 options.forEach(([key,label,list],i)=>{
  const y=116+31*i
  if(key==='hair'&&draft.gender){list=femaleHair;label='머리 모양'}
  bevel(288,y,265,27,i===editRow?'#804138':'#271c2b','#ad7557',D)
  txt(299,y+20,label,P,13)
  txt(453,y+20,list[draft[key]],G,14,true)
  for(const d of [-1,1]){
   const x=453+d*77
   txt(x,y+20,d===1?'▶':'◀',G,12,true)
   button(x-20,y,40,27,()=>changeOption(i,d))
  }
 })
 bevel(122,336,153,26,'#f2e2b9',D,G);txt(128,354,nickname.value||'별명',B,13)
 txt(85,354,'별명',G,13)
 txt(420,355,'실명 금지 · 한글, 영문, 숫자 7자 이내',P,12,true)
 bevel(210,369,220,31,'#913838','#ffdf94',D)
 txt(320,390,'확정하고 입장  ↵',P,16,true)
 button(210,369,220,31,enterGame)
 txt(320,417,lookMessage||'확정 후 외형은 변경할 수 없습니다. 빈 이름은 자동으로 정해집니다.',P,12,true)
}
