// District-specific dialogue. Each line is paired with the requested cargo.
const Harbor={
 voices:[
 ['쌀 한 되도 남지 않았어요. 일꾼들 아침부터 먹여야죠.','밥은 지었으니 대청에 깔 자리를 구해주세요.'],
 ['물살에 쌀독을 잃었소. 며칠째 맨죽이오.','소금에 절인 반찬이 있으면 강을 오래 탈 수 있지.'],
 ['새색시가 입을 옷감이 모자라요.','잔칫집 아궁이에 넣을 장작도 부탁해요.'],
 ['볕에 삼잎이 말라 가네. 가릴 것이 필요해.','사환이 처음 적을 장부에 쓸 종이가 없구나.'],
 ['통사가 쓰러졌소. 의원이 삼을 구한다오.','나루에 쌓인 사연들을 서찰에 옮겨야지.'],
 ['가마 밑이 싸늘하오. 한 단이면 다시 끓일 텐데.','소금 굽는 이들과 군졸들이 함께 먹을 쌀이오.'],
 ['비 새는 곡간에 들보부터 대야겠어.','물고기가 상하기 전에 소금부터 구해 주게.'],
 ['베틀 앞을 떠나지 못해요. 콩을 좀 삶아 먹을까 해요.','베를 희게 손질할 소금도 부탁해요.'],
 ['빈 독을 보시오. 어선 한 척이 아니 와요.','장이 섰으니 장꾼들에게 뜨끈한 국밥을 팔아야죠.'],
 ['조기 천지여도 소금이 없으면 소용없네.','그물을 기울 실이 필요하니 무명을 좀 풀어주게.'],
 ['곡식은 흔해도 밥상에 올릴 젓이 귀하오.','잔교에 박을 못 없이는 큰 배를 못 받지.'],
 ['지난 바람에 밭이 다 쓸렸어요. 쌀이 남았나요?','물질을 마치고 입을 마른 옷이 한 벌 있어야죠.'],
 ['껍데기 안쪽에 바다가 다 들어 있지요. 한 짐만 구해줘요.','이제 검은 빛을 입힐 차례입니다.'],
 ['배마다 밥 지을 쌀을 나눠야 하는데 모자라네.','저 배에도 젓갈 한 독 보내주지 않겠나.'],
 ['답례로 약속한 삼을 구하지 못했습니다.','여름 연회라 모시옷을 맞추자는군요.'],
 ['눈길에 곡식 수레가 끊어졌소.','덕장에 서면 손이 얼어. 천을 덧대야겠어.']
 ],
 identity(s,finish,ship=false){
  const form=document.createElement('form')
  form.style.cssText='position:absolute;z-index:900010;background:#192f47;color:#ffcb72;border:4px double #ffcb72;left:170px;top:163px;width:460px;padding:22px;font:22px Dot;box-shadow:8px 8px #101c30'
  form.innerHTML='<strong>상단 명부</strong><p>선주 이름　<input name="captain" maxlength="8" required autocomplete="off"></p><p>상단 이름　<input name="company" maxlength="10" required autocomplete="off"></p><button type="submit">기록하기</button> <button type="button">취소</button>'
  const look=document.createElement('select')
  if(!ship&&!s.story){
   const row=document.createElement('p')
   look.name='appearance'
   for(const [id,label] of Object.entries(CaptainArt.choices))look.add(new Option(label,id))
   look.value=CaptainArt.look(s)
   row.append('선주 외형　',look)
   form.querySelector('button').before(row)
  }
  for(const e of form.querySelectorAll('input,button,select'))e.style.cssText='font:20px Dot;background:#101c30;color:#fff1c6;padding:6px;border:1px solid #829aa5'
  const [a,b]=form.querySelectorAll('input')
  a.value=s.captain||'선주';b.value=s.company||'경강상단'
  if(ship){
   form.querySelector('strong').textContent='조선소  /  선명 등록'
   b.parentElement.remove()
   a.parentElement.firstChild.nodeValue='배 이름　'
   a.name='shipName';a.maxLength=10;a.value=s.shipName||Voyage.boats[s.boat][0]
  }
  const close=()=>{form.remove();$('#vga').focus();finish()}
  form.onsubmit=e=>{e.preventDefault();if(!a.value.trim())return;if(ship)s.shipName=a.value.trim();else if(b.value.trim()){s.captain=a.value.trim();s.company=b.value.trim();if(!s.story)s.appearance=look.value}else return;close()}
  form.querySelector('[type=button]').onclick=close
  form.onkeydown=e=>{if(!e.isComposing&&e.key==='Escape')close()}
  $('#desk').append(form);a.select()
 }
}
