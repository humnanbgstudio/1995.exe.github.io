const head=title=>[['='.repeat(80),'cyan'],[center('B L U E N E T    /    '+title),'yellow'],['='.repeat(80),'cyan'],'']
const foot=['-'.repeat(80),'cyan']
const error95=message=>append95('! '+message,'red')
const edition95={deskFiles:[['BLUENET.TXT','공개 광장 안내','COM → D → 별명 입력 → C 사랑방 또는 R 공개 대화방']]}
function loginScreen(message=''){
  page='plaza'
  draw(['','',...head('블 루 넷    공 개 광 장'),'',
    [center('별명을 입력하고 Enter를 누르세요.'),'yellow'],'',
    center('한글 · 영문 · 숫자 · 밑줄  1~12자     예) 소나기95'),'',
    [center('※ 실명, 전화번호, 생년월일 등 개인정보는 입력하지 마세요.'),'yellow'],
    center('다른 사람도 나중에 같은 별명을 사용할 수 있습니다.'),'',
    [center(message),'red'],'',foot,'    ESC 연결 종료'],'별명 >>',false)
  $('#cmd').focus()
}
function submit(raw){
  skipPrint()
  const key=raw.toUpperCase()
  if(line==='off'){
    if(key==='D'||key==='전화'||!key)return dial()
    if(key==='F2')return phonebook()
    if(key==='O')return settings()
    return notice('D 전화걸기  /  F2 전화번호부  /  O 환경설정')
  }
  if(line==='login'&&page==='plaza'){
    if(key==='GO PLAZA')return loginScreen()
    if(!/^[가-힣A-Za-z0-9_]{1,12}$/.test(raw)||/\d{7}/.test(raw.replaceAll('_','')))
      return loginScreen('개인정보 없이 1~12자의 별명을 입력하세요.')
    return plaza95.enter(raw)
  }
  if(line==='on')plaza95.command(key,raw)
}
function back(){
  if(line==='on')plaza95.back()
  else if(line!=='off')hangup()
}
