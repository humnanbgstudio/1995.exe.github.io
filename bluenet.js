const bar='='.repeat(80),dash='-'.repeat(80)
const head=title=>[[bar,'cyan'],[center('B L U E N E T    /    '+title),'yellow'],[bar,'cyan'],'']
const foot=[dash,'cyan']
const error95=message=>append95('! '+message,'red')
const mainKeys=['help','chat','mail','club','free','humor','data','game','life','who']
const titles=['도움말','대화실','전자우편','동호회','자유게시판','유머게시판','공개자료실','게임/오락','생활정보','이용자 정보']
let lastLogin='',draft=null
function loginScreen(){
  page='login'
  const rows=['','',...head('블 루 넷  PC통신'),[center('새로운 세상과 만나는 즐거움'),'cyan'],'',
    center('BlueLine Communications   ·   1995. 12. 16'),'','',
    ['          GUEST     손님으로 둘러보기 (종료하면 기록이 지워집니다.)','yellow','GUEST']]
  if(plaza95.enabled)rows.push(['          GO PLAZA  열린 광장 회원 가입 · 로그인','cyan','GO PLAZA'])
  if(stored)rows.push(['          '+pad(stored.id,10)+'저장한 개인 ID로 접속','cyan',stored.id])
  else if(db)rows.push(['          NEW       새 개인 ID 만들기 (이 브라우저에 저장)','cyan','NEW'])
  else rows.push(['          개인 저장소를 열 수 없습니다. GUEST로 접속하십시오.','red'])
  rows.push('','          비밀번호는 필요 없습니다. 실제 개인정보는 입력하지 마세요.','',foot,
    '          기본 대화실은 모의 통신입니다. 실제 친구와 대화하려면 GO LIVE.')
  draw(rows,'이용자 ID >>')
}
function signIn(id){
  if(id==='GO PLAZA'&&page==='login'&&plaza95.enabled){
    signIn('GUEST')
    return plaza95.open()
  }
  if(id==='NEW'&&!stored&&db){
    page='newid'
    draw([...head('신규 이용자 등록'),'   영문자로 시작하는 영문, 숫자, 밑줄 3~12자.','   ID와 활동 기록을 이 브라우저에 저장합니다. ESC 취소.'],'새 ID >>')
    return
  }
  if(id==='GUEST')profile={...blank(id),files:profile.files,extra:profile.extra}
  else if(stored?.id===id)profile=stored
  else if(page==='newid'&&validId(id)&&!['NEW','BYE','M','HELP'].includes(id)&&!provider.person(id))profile={...blank(id),files:profile.files,extra:profile.extra}
  else return error95('등록되지 않았거나 사용할 수 없는 ID입니다.')
  lastLogin=profile.last||'첫 접속'
  if(!profile.clock)profile.clock=liveClock
  profile.last=stamp()
  const date=stamp().slice(0,8)
  if(profile.usage.at(-1)?.date!==date)profile.usage.push({date,sec:0})
  profile.usage.at(-1).sec+=session
  line='on';stage='온라인';save()
  go('main')
}
function main(){
  const now=date95()
  const date=stamp().slice(0,8)+'  '+'일월화수목금토'[now.getUTCDay()]+'요일   '+stamp().slice(-5)
  const count=profile.mail.filter(m=>!m.read&&m.from!==profile.id).length
  const rows=[
    ['  '+pad('BLUENET   /   종합 안내',50)+date,'stripe'],'',
    [center('B L U E N E T'),'yellow'],[center('블 루 넷    P C 통 신'),'cyan'],'',
    ['     '+pad(profile.id+' 님, 안녕하세요.',39)+'지난 접속  '+lastLogin,''],
    ['     읽지 않은 편지 '+count+'통'+(online95.invitation?'    [초대장 도착] GO LIVE':''),'yellow'],
    ['  '+ '-'.repeat(76),'cyan'],'']
  for(let i=1;i<=5;i++)rows.push([['         '+pad(i+'. '+titles[i],34),(i+5)%10+'. '+titles[(i+5)%10]],'', [i,(i+5)%10]])
  rows.push(['  '+'-'.repeat(76),'cyan'],
    ['         GO PLAZA   열린 광장   /   회원 가입 · 로그인','cyan','GO PLAZA'],
    ['         L. 실제 친구 대화실   /   초대장 만들기 · 참여하기','yellow','L'],
    ['         95. 송년 특집   /   뉴스·가요·영화·생활 등 12개 자료실','cyan','95'],[['     GO 약호 찾기','   GO CHAT 가상 대화실','   WHO 접속자','   M 첫화면','   BYE 종료'],'',['GO','GO CHAT','WHO','M','BYE']],
    ['     ↑ ↓ 선택   ← → 열 이동   Enter 확인   Ctrl+↑ 이전 명령','cyan'],'',
    ['  '+pad('BlueLine Communications',48)+'가상 회선   과금 없음','stripe'])
  draw(rows)
}
function back(){
  if(line==='login'){if(page==='newid')loginScreen();else hangup();return}
  if(line!=='on')return
  if(page==='compose'){cacheDraft();go(draft.back);return}
  if(page==='plaza'&&plaza95.back())return
  if(page==='live'){online95.stop();return go('main')}
  if(page==='transfer')return cancelTransfer()
  if(edition95.backPage())return
  go(({room:'chat',letter:sent?'out':'mail',out:'mail',article:'board',board:clubNames.includes(board)?'club':'main',person:'who',category:'data',gameplay:'game'})[page]||'main')
}
function go(where){
  if(page==='transfer')clearInterval(transferTimer)
  if(where!=='room')roomSerial++
  page=where
  if(where==='main')return main()
  if(where==='help')return draw([...head('이용 안내'),
    '   메뉴 번호를 입력한 뒤 Enter를 누르십시오. 항목을 눌러도 됩니다.','',
    '   GO         약호 목록          GO 대화    대화 서비스 찾기',
    '   GO 95      송년 특집          GO QUIZ    장학 퀴즈',
    '   GO NEWS    뉴스               GO DISC    가요 음반 수첩',
    '   GO CHAT    대화실             GO MAIL    전자우편',
    '   GO CLUB    동호회             GO MUSIC   음악 감상 동호회',
    '   GO FREE    자유게시판         GO HUMOR   유머게시판',
    '   GO GAME    게임               GO LOVE    연애 상담 동호회',
    '   GO DATA    공개자료실         WHO        가상 이용자 명단','',
    '   M 첫화면   P 이전   N 다음 쪽   B 앞 쪽   BYE 접속 종료',
    '   ↑↓ 선택   Ctrl+↑↓ 명령 기록   PgUp/PgDn 스크롤   ESC 뒤로',
    '   F2 전화번호부   Space 출력 생략   CLS 화면 지우기',
    '   대화실에서 /도움말    글 작성 중 한 줄에 마침표만 입력하면 등록',
    '   다시 쓰기는 W, 임시 글을 버리려면 작성 중 /취소','',foot,
    '   기록은 개인 ID 접속 시에만 저장됩니다. GUEST 기록은 종료 시 삭제.'])
  content(where)
}
let goResults=[]
function serviceDirectory(term){
  const entries=[...mainKeys.map((code,i)=>[code.toUpperCase(),titles[i]]),
    ['LIVE','실제 친구 대화실'],['PLAZA','열린 광장'],['95','송년 특집'],['WEATHER','날씨'],['QUIZ','장학 퀴즈'],
    ['MUSIC','음악 동호회'],['LOVE','연애 상담'],...sections95.map(s=>[s.code,s.title])]
  const matches=entries.filter(([code,name])=>(code+' '+name).toUpperCase().includes(term))
  roomSerial++
  page='directory'
  goResults=matches.map(([code])=>'GO '+code)
  const lines=[]
  for(let i=0;i<matches.length;i+=2){
    const pair=matches.slice(i,i+2)
    lines.push([pair.map(([code,name],j)=>pad(' '+pad((i+j+1)+'.',4)+pad('GO '+code,13)+name.slice(0,10),40)),'',goResults.slice(i,i+2)])
  }
  draw([...head('서비스 약호 찾기    /    '+(term.slice(0,16)||'전체')), ...lines,
    ...(lines.length?[]:['   일치하는 서비스가 없습니다.']),foot,
    '   번호 선택    GO 검색어    GO 전체 목록    M 첫화면'],'이동 >>')
}
function submit(raw){
  skipPrint()
  const u=raw.toUpperCase()
  if(line==='off'){
    if(['D','전화','전화걸기',''].includes(u))return dial()
    if(u==='F2')return phonebook()
    if(u==='O')return settings()
    if(u==='H'||u==='HELP')return notice('D 전화걸기 / F2 전화번호부 / O 환경설정')
    return error95('D 또는 F2로 접속하십시오.')
  }
  if(line==='dial')return
  if(line==='login'){if(page==='idle')return;if(u==='BYE')return hangup();return signIn(u)}
  if(page==='compose')return writeLine(raw)
  if(page==='live')return online95.command(raw)
  if(page==='plaza'){
    if(plaza95.command(u,raw))return
    if(!['M','처음','BYE','종료','P','이전','GO LIVE','GO PLAZA','L'].includes(u))return error95('메뉴에 표시된 명령을 입력하세요.')
    plaza95.stop()
    if(u==='L')return online95.open()
  }
  if(u==='GO PLAZA'&&page!=='transfer')return plaza95.open()
  if(u==='GO LIVE'||page==='main'&&u==='L')return online95.open()
  if(['BYE','종료'].includes(u))return hangup()
  if(u==='CLS'){screen95().replaceChildren();choices=[];return}
  if(['M','처음'].includes(u))return go('main')
  if(['P','이전'].includes(u))return back()
  if(page==='directory'&&/^\d+$/.test(u)&&goResults[Number(u)-1])return submit(goResults[Number(u)-1])
  if(u==='GO'&&!['room','transfer'].includes(page))return serviceDirectory('')
  if(edition95.route(raw,u))return
  const target=u.replace(/^GO\s+/,'').toLowerCase()
  if(target==='music'||target==='love')return openBoard(clubNames[target==='music'?2:8])
  const idx=titles.indexOf(raw)
  const route=idx>=0?mainKeys[idx]:page==='main'&&/^\d$/.test(u)?mainKeys[+u]:target
  if(mainKeys.includes(route)){
    if(['free','humor'].includes(route))return openBoard(route==='free'?'자유게시판':'유머게시판')
    return go(route)
  }
  if(u.startsWith('GO ')&&!['room','transfer'].includes(page))return serviceDirectory(target.toUpperCase())
  handle(raw,u)
}
document.addEventListener('keydown',e=>{
  if(page!=='main'||e.target!==$('#cmd')||e.target.value||e.isComposing||!['ArrowLeft','ArrowRight'].includes(e.key))return
  skipPrint()
  if(!choices.length)return
  choices[selected]?.el.classList.remove('picked')
  if(selected>=10)selected=10
  else selected=Math.min(8,Math.max(0,selected))&~1
  if(e.key==='ArrowRight')selected++
  choices[selected].el.classList.add('picked')
})

let board='',offset=0,query='',roomIndex=0,occupants=[],customRooms=[],roomSerial=0
let category=0,currentPerson,article,letter,sent=false,visible=[],guess=0,turns=0,warned=false
function seedBoard(name){
  if(name===clubNames[1]){
    const retired=['[공략] 공대생 · 학점부터','[공략] 대통신시대 첫 회선','[공략] 비디오가게 연체료']
    profile.posts=profile.posts.filter(p=>p.board!==name||p.author===profile.id||!retired.includes(p.title)||!['BIT','LOOP','SKY'].includes(p.author))
  }
  const existing=new Set(profile.posts.filter(p=>p.board===name).map(p=>p.author+'|'+p.title+'|'+p.body))
  for(const post of editionPosts(name)){
    if(!existing.has(post.author+'|'+post.title+'|'+post.body))profile.posts.push(post)
  }
}
function openBoard(name){board=name;offset=0;query='';seedBoard(name);go('board')}
const rooms=()=>[...roomNames,...customRooms]
const roomTalk=new Set()
function enterRoom(i){
  if(!rooms()[i])return error95('해당 대화방이 없습니다.')
  roomIndex=i;roomSerial++
  occupants=provider.room(i)
  roomTalk.clear();occupants.slice(0,3).forEach(p=>roomTalk.add(p.id))
  page='room'
  const familiar=occupants.find(p=>profile.memory.some(m=>m.id===p.id))
  const p=familiar||occupants[0]
  const prev=profile.memory.find(m=>m.id===p?.id)
  draw([...head(rooms()[i]),['  가상 대화실     /누구  /귓속말  /초대  /기록  /도움말  /퇴장','cyan'],foot,
    ...occupants.slice(0,3).map(p=>'<'+p.name+'> '+p.line+p.end),
    ['*** '+profile.id+' 님이 입장하셨습니다 ***','yellow'],
    p?'<'+p.name+'> '+(prev?'지난번에 “'+prev.text.slice(0,14)+'” 하신 분 맞죠? 반가워요':'어서 오세요, '+profile.id+'님')+p.end:'아직 접속한 분이 없습니다.'],'대화 >>')
}
function chatLine(text,cls=''){
  append95(text,cls)
  if(profile.log){profile.logs.push(stamp()+' '+text);profile.logs=profile.logs.slice(-300);save()}
}
function speak(text){
  const actions={'/웃음':'님이 배를 잡고 웃습니다. ^^','/인사':'님이 꾸벅 인사합니다.','/박수':'님이 힘차게 박수를 칩니다. 짝짝짝!','/한숨':'님이 긴 한숨을 내쉽니다.'}
  if(Object.hasOwn(actions,text))return chatLine('*** '+profile.id+actions[text],'yellow')
  const [cmd,id,...rest]=text.split(/\s+/),target=provider.person(id)
  if(cmd==='/퇴장')return go('chat')
  if(cmd==='/입장')return enterRoom(Number(id)-1)
  if(cmd==='/누구')return append95([...occupants.map(p=>p.name+'('+p.id+')'),profile.id].join('  '),'cyan')
  if(cmd==='/도움말')return append95('/입장 번호   /퇴장   /누구   /초대 ID   /귓속말 ID 내용\n/기록 저장 켜기·끄기   /기록보기    /웃음 /박수 /인사 /한숨    /친구 ID    /쪽지 ID 내용','cyan')
  if(cmd==='/기록보기')return append95(profile.logs.slice(-40).join('\n')||'저장한 대화가 없습니다.')
  if(cmd==='/기록'){profile.log=!profile.log;save();return append95('대화 기록 저장 '+(profile.log?'시작':'중지'),'yellow')}
  if(cmd==='/친구')return friend(target)
  if(cmd==='/초대'){
    if(!target||!provider.online().includes(target)||occupants.includes(target)||occupants.length>=9)return error95('초대할 수 없는 ID입니다. WHO로 접속자를 확인하세요.')
    occupants.push(target);return chatLine('*** '+target.name+' 님이 초대를 받고 입장했습니다.','cyan')
  }
  if(cmd==='/쪽지'&&target&&rest.length)return sendMail(target,'쪽지',rest.join(' '))
  const whisper=cmd==='/귓속말'
  if(cmd.startsWith('/')&&!whisper)return error95('/도움말을 참고하십시오.')
  const p=whisper?target:occupants.find(q=>text.includes(q.name))||pick(occupants)
  if(!p||!occupants.includes(p)||whisper&&!rest.length)return error95('대화 상대와 내용을 확인하십시오.')
  const body=whisper?rest.join(' '):text,token=roomSerial
  chatLine((whisper?'[귓속말 → '+p.name+'] ':'<'+profile.id+'> ')+body,whisper?'yellow':'')
  const reply=provider.response(p,body)
  later(750+Math.random()*1100,()=>{
    if(page==='room'&&roomSerial===token&&occupants.includes(p))chatLine((whisper?'[귓속말] ':'')+'<'+p.name+'> '+reply,whisper?'yellow':'cyan')
  })
}
function friend(p){
  if(!p)return error95('이용자 ID를 확인하십시오.')
  const f=profile.friends
  if(f.includes(p.id))f.splice(f.indexOf(p.id),1);else f.push(p.id)
  save();append95(p.name+(f.includes(p.id)?' 친구 등록':' 친구 해제'),'yellow')
}
function sendMail(p,title,body){
  const mail={from:profile.id,to:p.id,title,body,date:stamp(),read:true,due:Date.now()+8000+Math.floor(Math.random()*5000)}
  profile.mail.unshift(mail);save();append95('편지를 보냈습니다.','yellow')
}
function incoming(p,title,body){
  profile.mail.unshift({from:p.id,to:profile.id,title,body,date:stamp(),read:false,due:0})
  save();Sound.bell();notice(p.name+' 님의 편지 도착!  GO MAIL')
}
function cacheDraft(){
  if(!draft)return
  draft.input=$('#cmd')?.value||''
  profile.draft=JSON.stringify(draft);save()
}
function compose(kind,reply=false){
  if(profile.draft&&!reply){
    try{
      const old=JSON.parse(profile.draft)
      if(old.back===(kind==='mail'?'mail':'board')&&typeof old.title==='string'&&typeof old.to==='string'&&old.kind===kind&&['to','title','body'].includes(old.step)&&Array.isArray(old.lines)&&old.lines.every(s=>typeof s==='string')&&typeof old.input==='string'&&(kind==='mail'||old.board===board)){
        draft=old;page='compose';showDraft();$('#cmd').value=old.input;cursor();return
      }
    }catch{}
  }
  if(profile.draft&&!confirm('이전에 작성하던 임시 글을 지우고 새로 쓸까요?'))return
  draft={kind,back:kind==='mail'?'mail':'board',board,step:reply?'body':kind==='mail'?'to':'title',to:reply&&kind==='mail'?letter.from:'',title:reply?'Re: '+(kind==='mail'?letter:article).title:'',lines:[],input:''}
  page='compose';showDraft();cacheDraft()
}
function showDraft(){
  draw([...head(draft.kind==='mail'?'전자우편 쓰기':board+' 글쓰기'),
    '   마침표(.) 한 줄로 등록 / ESC 임시 보관 / /취소 폐기',
    ...(draft.kind==='mail'?['   받는이  '+(draft.to||'가상 ID 입력 (예: WINTER, SKY, NOTE)')]:[]),
    '   제목    '+draft.title,foot,...draft.lines],{to:'받는이 >>',title:'제목 >>',body:'본문 >>'}[draft.step],false)
}
function writeLine(s){
  if(s==='/취소'){profile.draft='';save();return go(draft.back)}
  if(draft.step==='to'){
    const p=provider.person(s)
    if(!p)return error95('가상 이용자 ID를 확인하십시오.')
    draft.to=p.id;draft.step='title'
  }else if(draft.step==='title'){
    if(!s)return error95('제목을 입력하십시오.')
    draft.title=s.slice(0,50);draft.step='body'
  }else if(s==='.'){
    const body=draft.lines.join('\n')
    if(!body.trim())return error95('본문을 입력하십시오.')
    if(draft.kind==='mail'){
      const p=provider.person(draft.to)
      if(!p)return error95('받는이를 확인하십시오.')
      sendMail(p,draft.title,body);notice('편지를 보냈습니다.')
    }else{
      profile.posts.unshift({board,title:draft.title,body,date:stamp(),hits:0,author:profile.id});offset=0;query=''
    }
    profile.draft='';save();return go(draft.back)
  }else if(draft.lines.length<80)draft.lines.push(s)
  else return error95('80줄까지 작성할 수 있습니다.')
  cacheDraft();showDraft()
}
const shelf=[
 ['기상자료','TEMP95.TXT',1,'6개 관측지 일평균표',
   ['1995년 기온 일지 / NOAA GSOD / 세계시 / 섭씨','월일    '+Object.keys(daily95).join('    '),
    ...daily95.서울.map((_,i)=>new Date(Date.UTC(1995,0,i+1)).toISOString().slice(5,10)+' '+Object.values(daily95).map(v=>v[i][1].toFixed(1).padStart(7)).join(' '))].join('\n')],
 ['게임','SCORE95.TXT',1,'한국시리즈 기록지',edition95.bundles.find(x=>x[1]==='SPORT95.TXT')[4]],
 ['그림','CARD95.TXT',1,'문자 연하장',[
 '    +----------------------------------+',
 '    |    *      /\\       *           * |',
 '    |         /  \\         1995       |',
 '    |   *    /____\\      12 . 16      |',
 '    |       /      \\     *            |',
 '    |      /________\\         *       |',
 '    |           ||                     |',
 '    +----------------------------------+',
 '     새해에는 기쁜 소식으로 만납시다.', '     보내는 이   ____________'].join('\n')],
 ['음악','TAPE.TXT',1,'올해의 녹음 수첩',edition95.deskFiles[2][2]],
 ['문서','README.TXT',1,'블루넷 이용 방법',edition95.deskFiles[1][2]],
 ['프로그래밍','HANGUL.C',1,'한글 출력 예제','#include <stdio.h>\nint main(void) {\n    puts("안녕하세요, 블루넷입니다.");\n    return 0;\n}'],
 ['통신강좌','FIRST.HTM',1,'HTML 2.0 문서 예문','<!DOCTYPE HTML PUBLIC "-//IETF//DTD HTML 2.0//EN">\n<HTML>\n<HEAD><TITLE>BlueNet 95</TITLE></HEAD>\n<BODY>\n<H1>BlueNet</H1>\n<P>1995.12.16 Saturday</P>\n</BODY></HTML>'],
 ...edition95.bundles
]
for(const entry of shelf)entry[2]=Math.ceil(new Blob([entry[4]]).size/1024)
function transfer(){
  const [,name,,,body]=shelf[category],size=new Blob([body]).size,cps=Math.floor(opt.rate/10*.96),start=Date.now()
  page='transfer'
  function progress(){
    const done=Math.min(size,Math.floor((Date.now()-start)*cps/1000)),n=Math.floor(30*done/size)
    draw([...head('ZMODEM Receive'),'   Filename : '+name,'   Size     : '+size+' Bytes','   Speed    : '+cps+' Bytes/sec','',
      ['   ['+'#'.repeat(n)+'.'.repeat(30-n)+']  '+Math.floor(done*100/size)+'%','yellow'],'','   ESC 전송 취소     가상 디스크에만 저장합니다.'],'수신 중',false)
    if(done===size){
      clearInterval(transferTimer)
      addFile(name,body,size)
      go('data')
    }
  }
  progress();transferTimer=setInterval(progress,200)
}
function cancelTransfer(){clearInterval(transferTimer);go('data')}

function content(where){
  const rows=(list,fn)=>list.map((item,i)=>['   '+pad((i+1)+'.',5)+fn(item,i),'',i+1])
  switch(where){
    case 'chat':
      return draw([...head('대화실   /   오프라인 가상 대화방'),'   번호   인원     대화방 제목',foot,
        ...rows(rooms(),(r,i)=>two(provider.room(i).length)+'/10    '+r),'',foot,
        '   번호 입력    /만들기 제목    /입장 번호    WHO 접속자    M 첫화면',
        '   대화 상대는 이 컴퓨터에서만 동작하는 가상 이용자입니다.'])
    case 'mail':case 'out':
      sent=where==='out'
      visible=profile.mail.filter(m=>(m.from===profile.id)===sent)
      return draw([...head(sent?'보낸 편지함':'받은 편지함'),
        ['  W 쓰기    S 보낸 편지    I 받은 편지    번호 읽기    P 이전','cyan'],'',
        ...(!sent?[[ '  A 편집부 소식지   /   12월호 6통','yellow','A']]:[]),
        '   번호  '+(sent?' 받는이':' 보낸이')+'          날짜            제 목',foot,
        ...rows(visible,m=>(m.read?'  ':'* ')+pad(sent?m.to:m.from,13)+'  '+m.date+'  '+m.title),
        ...(!visible.length?['   편지가 없습니다. 친구에게 먼저 편지를 보내 보세요.']:[])])
    case 'letter':
      letter.read=true;save()
      return draw([...head('전자우편'),'   보낸이   '+letter.from+'    받는이   '+letter.to,'   날짜     '+letter.date,
        '   제목     '+letter.title,foot,'',letter.body,'',foot,'   '+(sent?'':'R 답장   ')+'D 삭제    P 목록'])
    case 'club':
      return draw([...head('동호회 안내'),...rows(clubNames,n=>pad(n+' 동호회',30)+(profile.clubs.includes(n)?'[가입]':'')),foot,
        '   번호 입장    J 번호 가입    L 번호 탈퇴    M 첫화면'])
    case 'board':{
      const posts=profile.posts.filter(p=>p.board===board&&(p.body+p.title+p.author).toLowerCase().includes(query))
      offset=Math.max(0,Math.min(offset,Math.max(0,Math.ceil(posts.length/8)-1)))
      visible=posts.slice(offset*8,offset*8+8)
      return draw([...head(board+(clubNames.includes(board)?' 동호회':'')+'   /   회원 글 재구성'),
        '   번호  글쓴이          날짜   조회   제목',foot,
        ...rows(visible,p=>pad(p.author,15)+p.date.slice(3,8)+'  '+pad(p.hits,6)+p.title.slice(0,20)),
        ...(!visible.length?['   검색 결과가 없습니다.']:[]),'',foot,
        '   '+(offset+1)+' / '+Math.max(1,Math.ceil(posts.length/8))+'쪽   W 글쓰기   S 검색어   S 전체보기   N 다음   B 앞쪽',
        clubNames.includes(board)?'   J 가입   L 탈퇴   P 동호회 목록':'   P 첫화면'])
    }
    case 'article':
      return draw([...head(board),'   '+article.title,'   '+article.author+'     '+article.date+'     조회 '+article.hits,foot,'',article.body,'',foot,
        '   R 답변    I 글쓴이 정보    P 목록'])
    case 'who':
      visible=provider.online()
      return draw([...head('현재 접속자   /   가상 이용자'),'   번호  ID           대화명        지역       관심사',
        ...rows(visible,p=>pad(p.id,13)+pad(p.name,14)+pad(p.area,11)+p.interest+(profile.friends.includes(p.id)?'  *':'')),
        foot,'   번호 또는 ID 입력   /   친구 표시 *','   친구 목록  '+(profile.friends.join(', ')||'등록한 친구가 없습니다.')])
    case 'person':{
      const p=currentPerson,m=profile.memory.find(x=>x.id===p.id)
      return draw([...head('가상 이용자 정보'),'   '+p.name+' ('+p.id+')    '+p.age+'세    '+p.area+'   '+p.job,
        '   '+p.style+'   /   '+p.interest+'   /   '+clubNames[p.club]+' 동호회','   주 접속 시간 '+p.hour+'시부터    친밀도 '+(m?.level||0),
        '   지난 대화   '+(m?.text||'없음'),foot,'   F 친구 '+(profile.friends.includes(p.id)?'해제':'등록')+'   P 이용자 명단'])
    }
    case 'data':
      return draw([...head('공개자료실   /   95년 12월호').slice(0,3),...rows(shelf,([label,name,size,desc])=>pad(label,15)+pad(name,16)+pad(size+' KB',10)+desc),
        ['   메모장용 자료 19건   내 컴퓨터에 저장    번호 입력 후 D 수신','cyan']])
    case 'category':{
      const [label,name,kb,desc]=shelf[category]
      return draw([...head(label+' 자료실'),['   1. '+name+'    '+kb+' KB   '+desc,'yellow',1],foot,'   1 또는 D 받기    P 자료실 목록'])
    }
    case 'game':
      return draw([...head('게임 / 오락'),['   1. 숫자 알아맞히기    최고 기록 '+(profile.wins||'-')+' 회','yellow',1],'',
        '   1에서 100 사이의 수를 적은 횟수로 맞혀 보세요.',foot,
        ['   2. 송년 장학 퀴즈    20문항 중 무작위 5문제','yellow',2],
        ['   3. 올해의 PC 게임과 오락 소식','cyan',3],foot,
        ['   4. 흠난비지 소프트    게임 동호회 · 공략 게시판','yellow',4],
        '   F10으로 통신 종료 후 DOS에서 GAMES를 입력하면 게임이 실행됩니다.'])
    case 'gameplay':
      guess=1+Math.floor(Math.random()*100);turns=0
      return draw([...head('숫자 알아맞히기'),'   1~100 중 한 숫자를 정했습니다.'],'숫자 >>')
    case 'life':{
      const u=usage()
      return draw([...head('생활정보 / 전화 사용 내역'),
        ['   1. 생활·교통·대학 진학 안내','yellow',1],
        ['   2. 오늘의 뉴스와 올해의 사건','',2],
        ['   3. 용산 전자상가와 컴퓨터 시세','',3],
        ['   4. 프로야구·축구·농구 소식','',4],
        ['   5. 전국 기온 일지   GO WEATHER','yellow',5],
        ['   A. 송년 특집 전체 보기','cyan','A'],foot,'   현재 시각   '+stamp(),'   이번 접속   '+elapsed(session),
        '   오늘 누적   '+elapsed(u.day),'   이달 누적   '+elapsed(u.month),'   이달 요금   '+u.fee+'원','',foot,
        '   가상 요금은 3분당 40원입니다. 실제 청구되지 않습니다.',
        '   모뎀을 사용할 때는 집 전화가 연결되지 않는다고 가족에게 알려주세요.'])
    }
  }
}
function membership(name,join){
  if(!clubNames.includes(name))return error95('동호회 번호를 확인하십시오.')
  profile.clubs=profile.clubs.filter(n=>n!==name)
  if(join)profile.clubs.push(name)
  save();go(page);append95(name+' 동호회 '+(join?'가입':'탈퇴')+' 완료','yellow')
}
function personInfo(p){
  if(!p)return error95('이용자 ID를 확인하십시오.')
  currentPerson=p;go('person')
}
function handle(raw,u){
  const n=/^\d+$/.test(u)?Number(u)-1:-1
  switch(page){
    case 'chat':
      if(/^\/만들기\s+/.test(raw)){
        customRooms.push(raw.slice(5).trim().slice(0,25))
        return enterRoom(rooms().length-1)
      }
      return enterRoom(raw.startsWith('/입장 ')?+raw.slice(4)-1:n)
    case 'room':return raw&&speak(raw)
    case 'mail':case 'out':
      if(u==='W'||u==='쓰기')return compose('mail')
      if(u==='S')return go('out')
      if(u==='I')return go('mail')
      if(visible[n]){letter=visible[n];return go('letter')}
      break
    case 'letter':
      if(u==='R'&&!sent)return compose('mail',true)
      if(u==='D'){
        profile.mail=profile.mail.filter(m=>m!==letter);save();return go(sent?'out':'mail')
      }
      break
    case 'club':
      if(clubNames[n])return openBoard(clubNames[n])
      if(/^[JL] \d/.test(u))return membership(clubNames[Number(u.slice(2))-1],u[0]==='J')
      break
    case 'board':
      if(['N','B'].includes(u)){offset+=u==='N'?1:-1;return go('board')}
      if(u==='W'||u==='쓰기')return compose('post')
      if(['J','L'].includes(u))return membership(board,u==='J')
      if(/^S( |$)/.test(u)){query=raw.slice(2).trim().toLowerCase();offset=0;return go('board')}
      if(visible[n]){article=visible[n];article.hits++;save();return go('article')}
      break
    case 'article':
      if(u==='R')return compose('post',true)
      if(u==='I'){
        if(article.author===profile.id)return append95('내가 작성한 글입니다.')
        return personInfo(provider.person(article.author))
      }
      break
    case 'who':return personInfo(visible[n]||provider.person(raw))
    case 'person':if(u==='F')return friend(currentPerson);break
    case 'data':if(shelf[n]){category=n;return go('category')}break
    case 'category':if(n===0||u==='D')return transfer();break
    case 'game':if(n===3)return openBoard(clubNames[1]);if(n===0)return go('gameplay');break
    case 'gameplay':
      if(n>=0&&n<100){
        turns++
        if(n+1===guess){
          profile.wins=Math.min(profile.wins||turns,turns);save();go('game')
          return append95('정답입니다! '+turns+'번 만에 맞히셨습니다.','yellow')
        }
        return append95(raw+'   '+(n+1<guess?'더 큽니다.':'더 작습니다.'))
      }
      break
  }
  error95('없는 메뉴 또는 명령입니다. HELP로 이용 방법을 확인하십시오.')
}
function resetSession(){
  online95.stop();draft=null;roomSerial++;customRooms=[];occupants=[];visible=[];letter=article=currentPerson=null
  warned=false;board=query=lastLogin='';offset=0
}
function tickWorld(){
  const waiting=profile.mail.find(m=>m.due&&m.due<=Date.now())
  if(waiting){
    waiting.due=0
    const p=provider.person(waiting.to)
    if(p)incoming(p,'Re: '+waiting.title,provider.mail(p,waiting.body))
  }
  if(page==='room'&&session%13===0){
    if(session%39===0){
      const next=pick(provider.online().filter(p=>!occupants.includes(p)))
      if(occupants.length>2){
        const p=occupants.shift()
        chatLine('*** '+p.name+' 님이 퇴장하셨습니다.','yellow')
      }
      if(next&&occupants.length<9){
        occupants.push(next)
        chatLine('*** '+next.name+' 님이 입장하셨습니다.','yellow')
      }
    }else if(occupants.length){
      const p=pick(occupants)
      chatLine('<'+p.name+'> '+p.line+p.end)
      if(occupants.length>1){
        const other=pick(occupants.filter(q=>q!==p)),token=roomSerial
        later(2000,()=>{if(page==='room'&&token===roomSerial)chatLine('<'+other.name+'> '+pick(['저도요','그런 일이 있었군요','좀 더 들려주세요'])+other.end)})
      }
    }
  }
  // One automated club note at a time, with at most one per writer each day.
  if(session%600===0){
    const p=pick(provider.online()),name=clubNames[p.club]
    if(!profile.posts.some(post=>post.author===p.id&&post.date.slice(0,8)===stamp().slice(0,8))){
      seedBoard(name)
      profile.posts.unshift({author:p.id,title:p.interest+' 이야기',body:p.line+p.end,date:stamp(),hits:0,board:name})
      save()
    }
  }
  if(!opt.events)return
  if(!warned&&usage().fee>30000){warned=true;notice('이번 달 가상 전화요금이 30,000원을 초과했습니다.')}
  const hhmmss=date95().toISOString().slice(11,19)
  if(hhmmss==='02:30:00')notice('새벽 두 시 반입니다. 내일 늦지 않도록 주의하세요.')
  if(hhmmss==='03:30:00')notice('오전 4시부터 정기 점검이 예정되어 있습니다.')
  if(session%120===0&&Math.random()<.3){
    const p=pick(cast)
    incoming(p,'안녕하세요',p.line+p.end)
  }
  if(session>300&&session%180===0&&Math.random()<.08&&profile.id!=='GUEST'){
    Sound.noise();hangup();notice('NO CARRIER   거실에서 누군가 전화기를 들었습니다.')
  }
}
