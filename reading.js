// BlueNet's December edition. No remote requests are made when reading sources.
const edition95=(()=>{
  const articles=sections95.flatMap(s=>s.items)
  const find=code=>sections95.find(s=>s.code===code)
  const formatted=a=>[a.title,'1995 '+a.date+'   /   '+a.source+'   #'+a.id,'',a.body].join('\n')
  const collection=s=>['BLUENET 1995   /   '+s.title,'1995.12.16   편집부 갈무리','',...s.items.map(formatted)].join('\n\n')
  const storeText=(name,text)=>addFile(name,text,new Blob([text]).size)
  const index=()=>sections95.map(s=>[s.code,s.title,s.items.length].join('  ')).join('\n')
  const deskFiles=[
    ['DEC95.TXT','12월 16일 토요판',['블루넷 주말 소식지   1995.12.16 토요일','',...articles.filter(a=>['12/16','12/15'].includes(a.date)).map(formatted)].join('\n\n')],
    ['GUIDE.TXT','분야별 접속 안내','통신 접속 후 GO와 아래 영문 약호를 입력하십시오.\n\n'+index()+'\n\nGO 95   통합 검색과 갈무리\nGO QUIZ   송년 퀴즈'],
    ['TAPE.TXT','녹음 수첩','1995년 내 맘대로 고른 열 곡   /   음원 없음\n\n'+find('DISC').items.map((a,i)=>(i<5?'A':'B')+(i%5+1)+'   '+a.title+'    [     ]').join('\n')]
  ]
  const bundles=sections95.map(s=>{
    const body=collection(s)
    return [s.title,s.code+'95.TXT',Math.ceil(new Blob([body]).size/1024),s.items.length+'편 모음',body]
  })
  const letters=[
    ['12/16','토요판 편집실에서','오늘의 첫 소식은 남해군의 민원 공개법정입니다. 통신비가 걱정되시면 내 컴퓨터에서 DEC95.TXT를 여세요. 주말 소식만 따로 모아 두었습니다.','NEWS'],
    ['12/15','금요일 방송 놓치신 분께','밤 9시 50분부터 어미새 이야기가 두 편 이어졌습니다. 녹화한 테이프에 적을 제목을 방송란 첫머리에 옮겨 놓았습니다.','TV'],
    ['12/11','수험생 여러분께','지원할 대학 이름만 적어서는 헷갈립니다. 수첩을 펴고 원서 마감과 시험일을 따로 적으세요. 하이텔에서 찾아볼 수 있는 자료를 생활란에 정리했습니다.','LIVING'],
    ['12/09','용산에 가기 전에','한글 윈도우 95 가격을 적어 달라는 편지가 많았습니다. 이번에 알아본 물건은 업그레이드판입니다. 용산에 가실 분은 판매점별 가격표를 먼저 보세요.','PC'],
    ['12/06','겨울 독서회 안내','이번 모임에서는 외딴방과 여수의 사랑을 놓고 이야기합니다. 새 책을 모두 사기 어려우면 한 권씩 나눠 읽고 서로 바꿔 오셔도 됩니다.','ART'],
    ['12/01','겨울호 음악 수첩 동봉','이번 호 부록 TAPE.TXT는 내 컴퓨터에 있습니다. 곡 사이에 적어 둔 빈칸은 재생 시간 대신 집 카세트의 카운터를 적는 자리입니다.','DISC']
  ]
  let group,list,word,pos,at,origin,round,points,questions,answer,finished
  const number=s=>/^\d+$/.test(s)?Number(s)-1:-1
  const dates=Array.from({length:349},(_,i)=>new Date(Date.UTC(1995,0,i+1)).toISOString().slice(5,10).replace('-',''))
  let day=348,weatherBack='life'
  function weather(i,from=weatherBack){
    if(i<0||i>=dates.length)return error95('1995년 1월 1일부터 12월 15일까지 네 자리로 입력하십시오.')
    day=i;weatherBack=from;page='weather'
    const date=dates[i].slice(0,2)+'월 '+dates[i].slice(2)+'일'
    const table=Object.entries(daily95).map(([city,values])=>'      '+pad(city,13)+values[i].map(x=>x.toFixed(1).padStart(6)).join('       '))
    draw([...head('전국 기온 일지   /   1995년 '+date),['      관측지          최저         평균         최고      (섭씨)','stripe'],'',
      ...table,'',foot,'   NOAA 세계시 기준   /   대구는 공군기지   /   1월 1일~12월 15일',
      '   날짜 네 자리 입력   예) 0815 광복절    1122 수능일    1215 어제',
      ['   B 전날     N 다음 날     D 이 날의 기록 저장     P 이전','cyan']],'날짜 또는 명령어 >>')
  }
  function home(from='main'){
    origin=from;page='edition'
    draw([...head('95년 송년 특집    /    12월 16일 토요판'),
      ['   분야별 정보 서비스                         수록 자료 '+articles.length+'건','stripe'],
      ...sections95.map((s,i)=>['    '+pad(two(i+1),5)+pad(s.title,24)+pad('GO '+s.code,18)+two(s.items.length)+'건','',i+1]),
      foot,['   S 검색어   전체 찾기     예) S 윈도우     S 야구     S 하이텔','cyan'],
      ['   W 전국 기온 일지    /    6개 관측지 349일','yellow','GO WEATHER'],
      ['   Q 송년 퀴즈     /     5문제에 도전','yellow','GO QUIZ'],
      '   신문·방송·서지 기록을 바탕으로 쓴 요약과 가상 편집부의 메모입니다.',
      '   자료별 출전은 본문에서 F로 확인하십시오.    P 이전    M 첫화면'])
  }
  function open(s,from='edition',q=''){
    origin=from;group=s;word=q;pos=0
    list=s?s.items:articles.filter(a=>(a.title+' '+a.body+' '+a.source+' '+a.date).toLowerCase().includes(q.toLowerCase()))
    show()
  }
  function show(){
    page='digest'
    const pages=Math.max(1,Math.ceil(list.length/9))
    pos=Math.max(0,Math.min(pos,pages-1))
    const title=group?group.title:'통합 검색   '+word.slice(0,18)
    draw([...head(title),['   번호    95년     자료 제목','stripe'],'',
      ...list.slice(pos*9,pos*9+9).map((a,i)=>['    '+pad(i+1,7)+pad(a.date,9)+a.title,'',i+1]),
      ...(!list.length?['   찾는 자료가 없습니다. S 다음에 다른 낱말을 적으세요.']:[]),
      '',foot,'   '+list.length+'건   '+(pos+1)+' / '+pages+'쪽    N 다음 쪽   B 앞 쪽   S 검색어   P 이전',
      ['   D 목록 전체 갈무리     /     내 컴퓨터에서 읽기','cyan','D']])
  }
  function story(ref=false){
    page=ref?'citation':'feature'
    const a=list[at]
    draw([...head(ref?'자료 출전':sections95.find(s=>s.items.includes(a)).title),
      ['   '+a.title,'yellow'],'','   1995년 '+a.date+'      '+a.source+'     자료 번호 '+a.id,foot,'',
      ...(ref?['   원 자료 위치   /   통신망 밖의 참고 주소','',a.url,'','   출전은 당시 보도와 후대에 정리된 기록을 함께 사용했습니다.',
        '   화면 본문과 사용 예시는 블루넷 편집부의 재구성입니다.','',foot,['   P 본문으로','cyan','P']]:
        [a.body,'',foot,'   '+(at+1)+' / '+list.length+'건    N 다음 글    B 앞 글    P 목록    M 첫화면',
        ['   D 이 글 갈무리','cyan','D'],['   F 출전과 편집 안내','cyan','F']])])
  }
  function mail(){
    page='bulletins'
    draw([...head('전자우편   /   편집부 소식지'),['   개인 편지와 별도로 보는 가상 회보입니다.','cyan'],'',
      ...letters.map(([date,title],i)=>['     '+(i+1)+'.   '+date+'    '+title,'',i+1]),'',foot,'   P 받은 편지함'])
  }
  function bulletin(i){
    page='bulletin';at=i
    const [date,title,body,code]=letters[i]
    draw([...head('편집부 소식지   /   95/'+date),['   '+title,'yellow'],foot,'',body,'',foot,
      ['   1 관련 자료실로 이동   GO '+code,'cyan',1],'   P 소식지 목록'])
  }
  const quiz=[
    ['한국시리즈에서 롯데에 4승 3패로 우승한 팀은?','OB','해태','LG','SPORT'],
    ['한글 윈도우 95가 국내 발매된 달은?','11월','8월','3월','PC'],
    ['일화의 우승을 결정한 헤딩 골의 주인공은?','이상윤','김민호','강동희','SPORT'],
    ['이브의 경고를 부른 가수는?','박미경','이소라','룰라','DISC'],
    ['서울 지하철 5호선이 11월에 연결한 구간은?','왕십리~상일동','방화~여의도','종로~신촌','LIVING'],
    ['미르에 도킹한 미국 우주왕복선은?','애틀랜티스','디스커버리','컬럼비아','SCI'],
    ['갈릴레오 탐사정이 대기에 진입한 행성은?','목성','금성','화성','SCI'],
    ['첫 광주비엔날레의 주제는?','경계를 넘어','새로운 아침','우주와 나','ART'],
    ['영화 영원한 제국에서 정조 역을 맡은 배우는?','안성기','한석규','문성근','CINE'],
    ['하이텔에서 GO FISH로 들어가는 게임은?','낚시광','하데스','홍길동전 2','NET'],
    ['DJ DOC 2집에서 머피의 법칙 바로 뒤의 곡은?','오피스텔','부디','달팽이','DISC'],
    ['달팽이를 부른 그룹은?','패닉','룰라','알이에프','DISC'],
    ['SBS 모래시계에서 혜린 역을 맡은 배우는?','고현정','하희라','김혜수','TV'],
    ['HTML 2.0을 정리한 문서 번호는?','RFC 1866','RFC 1808','RFC 1855','WWW'],
    ['천리안의 9월 공개자료 모음 CD 이름은?','자료왕국','PC뱅크','실루엣','NET'],
    ['국내 케이블TV 본방송이 시작된 달은?','3월','7월','10월','TV'],
    ['올해 한국시리즈 최우수선수는?','김민호','김상진','권명철','SPORT'],
    ['올해 첫 영상만화대상의 대상작은?','홍길동','꼬비꼬비','바람날다','ART'],
    ['올해 나온 외딴방의 작가는?','신경숙','한강','황미나','ART'],
    ['닥터봉에 등장하는 아버지의 직업은?','치과의사','교사','기자','CINE']
  ]
  function start(){
    const pool=quiz.slice()
    questions=Array.from({length:5},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0])
    round=points=0;question()
  }
  function question(){
    page='quiz';finished=false
    const [title,...options]=questions[round]
    options.pop();answer=Math.floor(Math.random()*3)
    options.unshift(...options.splice(3-answer))
    draw([...head('송년 장학 퀴즈   /   제 '+(round+1)+'문   '+points+'점'),'', ['   '+title,'yellow'],'',
      ...options.map((v,i)=>['     '+(i+1)+'. '+v,'',i+1]),'',foot,'   번호 선택    P 게임방'])
  }
  function backPage(){
    if(page==='weather')weatherBack==='edition'?home(origin):go(weatherBack)
    else if(page==='citation')story()
    else if(page==='feature')show()
    else if(page==='digest')origin==='edition'?home():origin==='bulletin'?bulletin(mailIndex):go(origin)
    else if(page==='edition')go(origin)
    else if(page==='bulletins')go('mail')
    else if(page==='bulletin')mail()
    else if(page==='quiz')go('game')
    else return false
    return true
  }
  let mailIndex=0
  function route(raw,u){
    if(['room','chat','live'].includes(page))return false
    const code=u.replace(/^GO\s+/,'')
    const n=number(u)
    if(u==='GO 95'||u==='GO INFO'||page==='main'&&['95','A'].includes(u))home()
    else if(u==='GO WEATHER'||page==='edition'&&u==='W'||page==='life'&&u==='5')weather(348,page==='edition'?'edition':'life')
    else if(page==='weather'&&/^\d+$/.test(u))weather(dates.indexOf(u))
    else if(page==='weather'&&['N','B'].includes(u))weather(day+(u==='N'?1:-1))
    else if(page==='weather'&&u==='D')storeText('WX'+dates[day]+'.TXT',screen95().textContent.split('날짜 네 자리')[0])
    else if(u==='GO QUIZ'||page==='game'&&u==='2')start()
    else if(u.startsWith('GO ')&&find(code))open(find(code))
    else if(page==='mail'&&u==='A')mail()
    else if(page==='bulletins'&&letters[n])bulletin(mailIndex=n)
    else if(page==='bulletin'&&n===0)open(find(letters[at][3]),'bulletin')
    else if(page==='life'&&u==='A')home('life')
    else if(page==='life'&&['1','2','3','4'].includes(u))open(find(['LIVING','NEWS','PC','SPORT'][n]),'life')
    else if(page==='game'&&u==='3')open(find('PLAY'),'game')
    else if(page==='edition'&&sections95[n])open(sections95[n])
    else if(['edition','digest'].includes(page)&&/^S( |$)/.test(u))open(null,'edition',raw.slice(2).trim())
    else if(page==='digest'){
      if(u==='N'||u==='B'){pos+=u==='N'?1:-1;show()}
      else if(n>=0&&n<9&&list[pos*9+n]){at=pos*9+n;story()}
      else if(u==='D'&&list.length)storeText((group?.code||'FIND')+'95.TXT',list.map(formatted).join('\n\n'))
      else return false
    }else if(page==='feature'){
      if(u==='F')story(true)
      else if(u==='D')storeText('BN'+String(list[at].id).padStart(4,'0')+'.TXT',formatted(list[at]))
      else if(['N','B'].includes(u)){at=Math.min(list.length-1,Math.max(0,at+(u==='N'?1:-1)));pos=Math.floor(at/9);story()}
      else return false
    }else if(page==='quiz'){
      if(finished&&u==='N'){if(++round===5)start();else question()}
      else if(!finished&&n>=0&&n<3){
        const q=questions[round],ok=n===answer
        finished=true;if(ok)points+=20
        draw([...head('송년 장학 퀴즈'),['   '+(ok?'정답입니다!':'아쉽습니다.')+'    '+points+'점','yellow'],'',
          '   '+q[0],'   정답   '+q[1],'   관련 정보   GO '+q[4],foot,
          [round===4?'   N 새로 도전하기':'   N 다음 문제','cyan','N'],'   P 게임방'])
      }else return false
    }else return false
    return true
  }
  return {deskFiles,bundles,route,backPage}
})()
