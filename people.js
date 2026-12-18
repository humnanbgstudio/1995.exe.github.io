const clubNames=['컴퓨터','게임','음악 감상','대학생','영화','만화','창작 소설','프로그래밍','연애 상담']
const roomNames=['전국 대학생들의 모임','잠이 안오는 사람들','음악 좋아하는 사람','서울사는 사람들','방가방가 아무나 들어오세요','컴퓨터 초보들의 모임','만화 좋아하세요?','오늘도 시험공부는 포기']
const cast=[
 ['WINTER','하얀겨울',20,'춘천','대학 1학년','다정함',' ^^','첫눈',3,19,'창문 열어 보셨어요? 여긴 눈이 와요.'],
 ['BIT','컴도사',24,'대전','전산실 근무','꼼꼼함','.','메모리',0,20,'램을 더 꽂으니 창이 뜨는 게 다르더군요'],
 ['ORBIT','별빛소녀',18,'광주','고2','호기심',' ^_^','별자리',2,18,'오늘 라디오에 신청한 곡이 나왔어요!'],
 ['ROAD','나그네',26,'부산','회사원','느긋함','~','기차 여행',4,6,'밤기차 타고 정동진 가보신 분 계세요?'],
 ['PEN','잉크병',22,'서울','국문과','차분함','...','시집',6,21,'통신에서 만난 사람을 소재로 글을 쓰고 있어요'],
 ['MINT','박하',19,'수원','고3','활발함',' ^^;','순정만화',5,17,'만화책 빌려간 친구가 방학을 해버렸어여'],
 ['BYTE','초보군',17,'청주','고1','수줍음',' -_-;','조립 컴퓨터',0,18,'저기... 모뎀이 자꾸 끊기는데 저만 그런가요?'],
 ['NOTE','낮은음',23,'인천','기타 강사','명랑함',' ^^','통기타',2,21,'테이프 한 면에 좋아하는 노래만 녹음했어요'],
 ['GOAL','골대',21,'울산','대학 2학년','외향적','!','축구',1,20,'일요일에 축구할 분 구합니다'],
 ['PAGE','책갈피',24,'공주','서점 직원','사려 깊음',' :)','추리소설',6,9,'헌책 사이에서 옛날 극장표를 찾았어요'],
 ['SKY','푸른하늘',20,'서울','대학 1학년','유쾌함',' ^^','사진',3,20,'기말고사 끝나고 어디 놀러 가세요?'],
 ['CUBE','모눈종이',18,'대구','고2','진지함','.', '베이직',7,17,'도스에서 한글을 직접 찍는 걸 연습하고 있어요'],
 ['STILL','한장면',25,'서울','극장 매표원','과묵함','...','영화',4,12,'오늘도 마지막 회가 매진됐습니다'],
 ['DICE','주사위',16,'전주','중3','장난기',' 히히','오락실',1,16,'백 원 하나로 끝판까지 갔다는 건 비밀'],
 ['POST','빨간우체통',22,'원주','대학생','낭만적','~','편지',8,19,'크리스마스 카드 벌써 보내셨어요?'],
 ['LINE','연필선',19,'제주','고3','솔직함',' T.T','만화 그리기',5,18,'그리던 원고에 커피를 쏟았어요'],
 ['LOOP','반복문',27,'성남','프로그래머','분석적','.', 'C 언어',7,22,'한 글자 고치느라 밤을 꼬박 샜습니다'],
 ['BEAN','커피콩',23,'강릉','다방 직원','온화함',' ^.^','음악',2,0,'이 시간에는 조용한 노래가 좋죠?']
].map(([id,name,age,area,job,style,end,interest,club,hour,line],i)=>({id,name,age,area,job,style,end,interest:interest||'메모리',club,hour,line,i}))
const pick=list=>list[Math.floor(Math.random()*list.length)]
class OfflineProvider{
  person(id){return cast.find(p=>p.id===String(id).toUpperCase()||p.name===id)}
  online(){return cast.filter(p=>(date95().getUTCHours()-p.hour+24)%24<7)}
  room(index){
    const online=this.online()
    const offset=(index*3+Math.floor(profile.clock/180))%online.length
    return [...online.slice(offset),...online.slice(0,offset)].slice(0,[5,3,4,3,6,2,4,3][index]||1)
  }
  remember(p,text){
    let m=profile.memory.find(m=>m.id===p.id)
    if(!m){m={id:p.id,level:0,text:''};profile.memory.push(m)}
    m.level++;m.text=text.slice(0,48);save()
  }
  response(p,text){
    const m=profile.memory.find(m=>m.id===p.id)
    let msg
    if(/안녕|방가|하이|반갑|어서|^hi/i.test(text))msg=m?'또 뵙네요, '+profile.id+'님':'반가워요. 저는 '+p.area+'에 살아요'
    else if(/어디|지역|사는/.test(text))msg='저는 '+p.area+'예요. 그쪽은요?'
    else if(/나이|몇 살|몇살/.test(text))msg='올해 '+p.age+'살입니다'
    else if(/시험|공부/.test(text))msg=pick(['책 펴놓고 여기 들어온 분 또 계신가요?','시험 끝나면 한숨 돌리시겠네요'])
    else if(/음악|노래|라디오/.test(text))msg='밤에 듣는 라디오가 좋더라구요. 신청곡도 보내세요?'
    else if(/통신|전화|모뎀/.test(text))msg='저희 집은 전화 오면 바로 끊겨요'
    else if(/뭐해|취미|좋아/.test(text))msg='전 요즘 '+p.interest+'에 빠졌어요'
    else if(/잘자|나갈|이만/.test(text))msg='조심히 들어가세요. 다음에 또 봐요'
    else msg=pick([p.line,'그 얘기 좀 더 해주세요','그렇군요. 저는 요즘 '+p.interest+' 생각뿐이에요'])
    this.remember(p,text)
    return msg+p.end
  }
  mail(p,body){
    return profile.id+'님께\n\n편지 잘 받았습니다. '+this.response(p,body)+'\n'+clubNames[p.club]+' 동호회에도 한번 들러주세요.\n\n'+p.name+' 드림'
  }
}
const provider=new OfflineProvider()
