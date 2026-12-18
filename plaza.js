// The operator embeds both origins at packaging time. Never trust URL parameters.
const website95=(()=>{
  const config=document.querySelector('meta[name=blue95-web]')
  if(!config||location.origin!==config.dataset.home||location.protocol!=='https:')return null
  const origin=config.content
  const until=Number(config.dataset.until)*1000
  function checkTime(){
    if(until&&Date.now()>=until)throw Error('이번 시험 개통이 끝났습니다. 홈페이지를 새로 고침하세요.')
  }
  let port,frame,ready,sequence=0
  const pending=new Map()
  function init(){
    if(ready)return ready
    frame=document.createElement('iframe')
    frame.title='블루넷 공개 광장'
    frame.id='webIdentity95'
    frame.hidden=true
    frame.referrerPolicy='no-referrer'
    const pair=new MessageChannel()
    port=pair.port1
    ready=new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>{
        frame.remove();port.close();ready=null
        reject(Error('광장 서버 연결 실패. 잠시 후 다시 시도하세요.'))
      },9000)
      port.onmessage=({data})=>{
        if(data.ready){clearTimeout(timeout);resolve();return}
        pending.get(data.id)?.(data)
      }
      frame.addEventListener('load',()=>frame.contentWindow.postMessage('blue95-connect',origin,[pair.port2]),{once:true})
      frame.src=origin+'/bridge.html'
      document.body.append(frame)
    })
    return ready
  }
  async function request(op,data={}){
    checkTime()
    await init()
    const id=++sequence
    return new Promise((resolve,reject)=>{
      const timeout=op==='identity'?null:setTimeout(()=>{
        pending.delete(id)
        reject(Error('회선 연결 실패. 잠시 후 다시 시도하세요.'))
      },10000)
      pending.set(id,result=>{
        clearTimeout(timeout);pending.delete(id)
        if(result.error)reject(Object.assign(Error(result.error),{status:result.status}))
        else resolve(result.body)
      })
      port.postMessage({id,op,data})
    })
  }
  return {request}
})()
const plaza95=(()=>{
  let member,joining=false
  function show(rows){
    draw([...head('블루넷    /    공개 광장'),...rows,'',foot,
      ['    ESC 돌아가기     BYE 접속 종료','cyan']],'광장 >>',false)
  }
  async function request(op,data={}){
    if(!website95)throw Error('공식 홈페이지에서 접속하세요.')
    return website95.request(op,data)
  }
  let channel='',mode='',people=[],timer,epoch=0
  let rooms=[],currentRoom='',roomPage=0,roomNote=''
  const count=()=>people.filter(p=>p.rooms?.includes('1')??p.chat).length
  const here=()=>people.filter(p=>p.rooms?.includes(currentRoom)??p.chat)
  const activeRoom=()=>rooms.find(r=>r.id===currentRoom)
  function directory(){
    mode='rooms'
    roomPage=Math.min(roomPage,Math.max(0,Math.ceil(rooms.length/8)-1))
    show([['    공개 대화방    /    번호를 누르면 바로 입장합니다.','yellow'],
      ['    번호    방 이름                                      인원','stripe'],
      ...rooms.slice(roomPage*8,roomPage*8+8).map(r=>[
        '    '+pad(r.id,8)+pad(r.title,43)+String(r.count).padStart(3)+'명'+(r.owner===member.number?'  내 방':''),'cyan',r.id]),
      ...(rooms.length>8?[[['    P 이전   ','N 다음'],'yellow',['P','N']]]:[]),
      '', ['    A  방 만들기     또는  /개설 방 이름','yellow','A'],
      '    /닫기  개설자만 방 안에서 사용    마지막 퇴장 시 자동 종료',
      '    방 이름과 대화에 개인정보를 쓰지 마세요.    ESC 광장으로',
      ...(roomNote?[[roomNote,'yellow']]:[])])
  }
  function chooseRoom(key,raw){
    if(key==='M'||key==='처음'){back();return true}
    if(key==='P'||key==='N'){
      roomPage=Math.max(0,roomPage+(key==='P'?-1:1));directory()
    }else if(key==='A'||key==='/개설'||raw.startsWith('/개설 ')){
      if(raw.startsWith('/개설 '))connect('chat',{title:raw.slice(4).trim()})
      else{
        mode='createRoom'
        draw([...head('공개 대화방 개설'),'',
          ['    방 이름을 입력하고 Enter를 누르세요.  (1~20자)','yellow'],
          '    예) 밤참 이야기    /    주말 야구 모임','',
          '    누구나 승인 없이 입장할 수 있습니다.',
          ['    실명이나 연락처 등 개인정보를 입력하지 마세요.','yellow'],
          '    마지막 사람이 나가면 방이 닫힙니다.','',foot,'    ESC  방 목록으로'],'방 이름 >>',false)
      }
    }else if(rooms.some(r=>r.id===key))connect('chat',{room:key})
    else error95('방 번호 또는 A를 입력하세요.')
    return true
  }
  let bulletin='',muted=false
  const release=id=>request('leave',{channel:id}).catch(()=>{})
  function stop(){
    boards.cancel()
    ++epoch
    clearTimeout(timer)
    if(channel)release(channel)
    channel='';mode='';people=[]
  }
  function logout(){
    stop()
    if(member)request('logout').catch(()=>{})
    member=null;rooms=[];roomPage=0
    $('#plazaDialog')?.remove()
  }
  function dataRequest(op,args){
    return request(op,{...args,number:String(member.number)})
  }
  function safety(nick='',action='block'){
    if($('#plazaDialog'))return
    const dialog=document.createElement('dialog')
    dialog.id='plazaDialog'
    dialog.innerHTML='<div>열린 광장  /  차단 · 신고</div><form autocomplete="off">'+
      '<label>대상 별명<input name="nick" required maxlength="12"></label>'+
      '<label>선택<select name="action"><option value="block">차단</option><option value="unblock">차단 해제</option><option value="report">운영자에게 신고</option></select></label>'+
      '<div id="blockList"></div><textarea name="reason" aria-label="신고 내용" maxlength="300" placeholder="발생 시각과 상황, 관련 글 번호 등을 적어주세요."></textarea>'+
      '<div id="policy"></div><p role="status"></p><button>적용</button> <button type="button">닫기</button></form>'
    document.body.append(dialog)
    const form=$('form',dialog),sel=form.elements.action,reason=form.elements.reason,status=$('[role=status]',dialog)
    form.elements.nick.value=nick
    sel.value=action
    sel.onchange=()=>{
      status.textContent=''
      reason.hidden=sel.value!=='report'
      reason.required=!reason.hidden
      $('#policy',dialog).textContent=reason.hidden?'차단하면 현재 접속 중인 두 사람의 대화가 서로에게 보이지 않습니다.':'신고자와 대상의 번호, 작성한 내용만 운영자에게 전송됩니다. 대화는 자동 첨부되지 않습니다. 신고는 30일간 보관합니다.'
    }
    sel.onchange()
    const list=data=>{$('#blockList',dialog).textContent='차단한 손님  '+(data.blocks.join(', ')||'없음')}
    const button=$('button',dialog)
    button.disabled=true
    dataRequest('safety',{action:'list'}).then(list).catch(e=>status.textContent=e.message).finally(()=>button.disabled=false)
    dialog.onkeydown=e=>e.stopPropagation()
    dialog.onclose=()=>{dialog.remove();$('#cmd')?.focus()}
    $('button[type=button]',dialog).onclick=()=>dialog.close()
    form.onsubmit=async e=>{
      e.preventDefault()
      if(button.disabled)return
      button.disabled=true
      const op=sel.value
      sel.disabled=true
      try{
        list(await dataRequest('safety',{nick:form.elements.nick.value,action:op,reason:op==='report'?reason.value:''}))
        status.textContent=op==='report'?'신고가 접수되었습니다.':'차단 목록을 갱신했습니다.'
        reason.value=''
      }catch(err){status.textContent=err.message}
      finally{button.disabled=false;sel.disabled=false}
    }
    dialog.showModal()
  }
  const boards=publicBoards95(dataRequest,()=>{boards.cancel();mode='lobby';lobby()})
  function lobby(){
    show([['    '+member.nick+' 님, 어서 오세요.','yellow'],
      ...(bulletin?[['    공지  '+bulletin,'yellow']]:[]),
      [channel?'    현재 접속 '+people.length+'명     대화방 '+rooms.length+'개':'    접속자 확인 중…','stripe'],'',
      ['    C  사랑방           '+count()+'명 대화 중','yellow','C'],
      ['    R  공개 대화방      목록 · 바로 입장','cyan','R'],
      ['    A  새 대화방 만들기','cyan','A'],
      ['    B  게시판           자유 · 유머 · 동호회','yellow','B'],
      ['    W  접속자 명단','cyan','W'],'',
      ['    X  차단 · 신고','cyan','X'],
      ['    BYE  접속 종료','cyan','BYE'],'',
      ['    ※ 공개 대화입니다. 실명이나 연락처를 쓰지 마세요.','yellow'],
      '    접속을 종료하면 다른 사람도 같은 별명을 쓸 수 있습니다.'])
  }
  function roster(){
    show([['    접속자 명단    '+people.length+'명 접속   /   '+count()+'명 대화 중','yellow'],
      ['    접속번호    별명                         위치','stripe'],
      ...people.map(p=>'    '+String(p.number).padStart(6,'0')+'      '+pad(p.nick+(p.number===member.number?' (나)':''),29)+(p.chat?rooms.filter(r=>p.rooms?.includes(r.id)).map(r=>r.title).join(', ')||'사랑방':'광장')),
      '',['    C  사랑방 입장       ESC  광장으로','cyan','C']])
  }
  function chatHeader(){
    const r=activeRoom()
    draw([['  BLUENET  /  ROOM '+currentRoom+'   '+(r?.title||'입장 중…'),'stripe'],
      ...(r?.owner===member.number?[['  /닫기  이 방 닫기','yellow','/닫기']]:[]),
      ['  '+member.nick+' 님   ·   입장 후의 대화만 표시됩니다.','yellow'],
      ['  /누구  접속자     /w 별명 내용  귓속말    /신고 별명    Esc 퇴장','cyan'],foot],
      '대화 >>',false)
  }
  function update(data){
    const roomChange=JSON.stringify(rooms)!==JSON.stringify(data.rooms)
    rooms=data.rooms||[]
    const changed=JSON.stringify(people)!==JSON.stringify(data.people)
    const notified=bulletin!==data.notice||muted!==data.muted
    bulletin=data.notice;muted=data.muted
    people=data.people
    if(mode==='rooms'&&roomChange)directory()
    if(mode==='lobby'&&(changed||notified||roomChange))lobby()
    if(mode==='list'&&changed)roster()
    if(mode!=='chat')return
    for(const e of data.events){
      if(e.kind==='enter'||e.kind==='exit'){
        append95('  * '+e.nick+(e.kind==='enter'?' 님이 들어왔습니다.':' 님이 나갔습니다.'),'cyan')
      }else if(e.kind==='private')append95('  [귓속말 '+e.nick+' → '+e.to+'] '+e.text,'yellow')
      else append95('  <'+e.nick+'> '+e.text)
    }
  }
  function lost(err){
    stop()
    member=null
    line='login'
    loginScreen(err.message)
  }
  async function connect(next,selection={},note=''){
    stop()
    mode=next
    roomNote=note
    currentRoom=''
    const id=epoch
    if(mode==='chat')chatHeader()
    else if(mode==='rooms')directory()
    else lobby()
    async function poll(){
      if(id!==epoch)return
      if(page!=='plaza'||line!=='on')return stop()
      try{
        const entering=!channel
        const data=await request(entering?'enter':'poll',entering?{mode,number:String(member.number),...selection}:{channel})
        if(id!==epoch||page!=='plaza'||line!=='on'){
          if(entering)release(data.channel)
          return
        }
        if(data.closed)return connect('rooms',{},'    개설자가 방을 닫았습니다.')
        channel=data.channel
        if(entering&&mode==='chat'){
          currentRoom=data.room||'1'
          rooms=data.rooms||[]
          chatHeader()
        }
        update(data)
        timer=setTimeout(poll,mode==='chat'?600:1400)
      }catch(err){
        if(id!==epoch||page!=='plaza')return
        if(next==='chat'&&!channel&&[400,403,404,429].includes(err.status))return connect('rooms',{},'    '+err.message)
        lost(err)
      }
    }
    await poll()
  }
  async function speak(data){
    const id=epoch
    try{await request('send',{channel,...data})}
    catch(err){
      if(id!==epoch||page!=='plaza')return
      if([400,403,429].includes(err.status))error95(err.message)
      else lost(err)
    }
  }
  function leaveRoom(){return connect(currentRoom&&currentRoom!=='1'?'rooms':'lobby')}
  function chatCommand(raw){
    if(raw==='/닫기'){
      if(activeRoom()?.owner!==member.number)return error95('직접 만든 방만 닫을 수 있습니다.')
      if(confirm('모두 퇴장하고 이 방을 닫을까요?'))speak({action:'close'})
      return
    }
    if(['/나가기','/exit','/q'].includes(raw.toLowerCase()))return leaveRoom()
    if(!channel)return error95('입장 중입니다. 잠시 후 다시 입력하세요.')
    const protect=raw.match(/^\/(차단|해제|신고)(?:\s+(\S+))?$/)
    if(protect)return safety(protect[2],{'차단':'block','해제':'unblock','신고':'report'}[protect[1]])
    if(['/누구','/who'].includes(raw.toLowerCase())){
      append95('  '+(activeRoom()?.title||'사랑방')+' '+here().length+'명  /  '+here().map(p=>p.nick).join(', '),'cyan')
    }else if(raw.startsWith('/')){
      const parts=raw.match(/^\/(?:w|귓속말)\s+(\S+)\s+(.+)$/i)
      if(!parts)return error95('/w 별명 내용   /누구   /나가기')
      speak({to:parts[1],text:parts[2]})
    }else if(raw)speak({text:raw})
  }
  function help(){
    notice(mode==='chat'?'/누구  /w 별명 내용  /차단 별명  /해제 별명  /신고 별명  /나가기':'광장 메뉴의 약호를 입력하거나 마우스로 선택하세요.')
  }
  function back(){
    if(mode==='boards')return boards.back()
    if(mode==='createRoom'){directory();return}
    if(mode==='chat'){leaveRoom();return}
    if(mode==='rooms'||mode==='list'){roomNote='';mode='lobby';lobby();return}
    hangup()
  }
  async function enter(nick){
    if(joining)return
    joining=true
    const ticket=epoch
    try{
      const reply=await request('guest',{nick})
      if(ticket!==epoch||line!=='login'){await request('logout');return}
      member=reply.member
      profile={...blank('GUEST'),files:profile.files,clock:liveClock}
      line='on';stage='온라인';status95()
      connect('lobby')
    }catch(e){if(ticket===epoch&&line==='login')loginScreen(e.message)}
    finally{joining=false}
  }
  function command(key,raw){
    if(key==='BYE'||key==='종료')return hangup()
    if(mode==='chat')return chatCommand(raw)
    if(mode==='createRoom')return raw.trim()?connect('chat',{title:raw.trim()}):directory()
    if(mode==='boards')return boards.command(key,raw)
    if(['B','게시판','GO BOARD','GO FREE','GO HUMOR'].includes(key)){
      mode='boards'
      return boards.index(key==='GO FREE'?1:key==='GO HUMOR'?2:0)
    }
    if(key==='X')return safety()
    if(key==='C')return connect('chat')
    if(key==='R'){roomPage=0;roomNote='';return directory()}
    if(key==='W'||key==='WHO'){mode='list';return roster()}
    if(key==='HELP'||key==='H')return help()
    if(mode==='rooms'||key==='A'||raw.startsWith('/개설'))return chooseRoom(key,raw)
    if(key==='M'||key==='GO PLAZA'){mode='lobby';return lobby()}
    error95('C 사랑방   R 대화방   A 방 만들기   B 게시판   W 접속자   BYE 종료')
  }
  window.addEventListener('pagehide',logout)
  function listRooms(){
    if(mode==='boards')boards.cancel()
    if(mode==='chat')connect('rooms')
    else if(member)directory()
  }
  return {enter,logout,back,command,help,directory:listRooms}
})()
