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
    frame.title='블루넷 회원 접속'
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
  async function identify(op){
    checkTime()
    await init()
    frame.hidden=false
    document.querySelector('#pc').inert=true
    frame.focus()
    try{return await request('identity',op)}
    finally{
      frame.hidden=true
      document.querySelector('#pc').inert=false
      document.querySelector('#cmd')?.focus()
    }
  }
  return {request,identify}
})()
const plaza95=(()=>{
  const enabled=!!website95||location.hostname==='127.0.0.1'&&!!document.querySelector('meta[name="blue95-pilot"]')
  let serial=0,member,options={},openSignup=false
  function show(rows,actions={}){
    options=actions
    draw([...head('열린 광장     GO PLAZA'),...rows,'',foot,
      ['    M  종합 안내로 돌아가기','cyan','M']],'광장 >>',false)
  }
  async function request(op,data={}){
    if(website95)return website95.request(op,data)
    const controller=new AbortController()
    const timer=setTimeout(()=>controller.abort(),5000)
    try{
      const res=await fetch('/api/plaza/'+op,{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify(data),cache:'no-store',signal:controller.signal})
      const body=await res.json()
      if(!res.ok)throw {notice:body.error,status:res.status}
      return body
    }catch(e){
      throw Object.assign(Error(e.notice||'회선 연결 실패. 서버를 확인하고 다시 시도하세요.'),{status:e.status})
    }finally{clearTimeout(timer)}
  }
  let channel='',mode='',people=[],timer,epoch=0
  let rooms=[],currentRoom='',roomPage=0,startRooms=false,roomNote=''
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
    if(key==='M'||key==='BYE'||key==='종료'||key==='처음')return false
    if(key==='P'||key==='N'){
      roomPage=Math.max(0,roomPage+(key==='P'?-1:1));directory()
    }else if(key==='A'||key==='/개설'||raw.startsWith('/개설 ')){
      if(raw.startsWith('/개설 '))connect('chat',{title:raw.slice(4).trim()})
      else{
        mode='createRoom'
        draw([...head('공개 대화방 개설'),'',
          ['    방 이름을 입력하고 Enter를 누르세요.  (1~20자)','yellow'],
          '    예) 밤참 이야기    /    주말 야구 모임','',
          '    광장 회원은 누구나 승인 없이 입장할 수 있습니다.',
          ['    실명이나 연락처 등 개인정보를 입력하지 마세요.','yellow'],
          '    마지막 사람이 나가면 방이 닫힙니다.','',foot,'    ESC  방 목록으로'],'방 이름 >>',false)
      }
    }else if(rooms.some(r=>r.id===key))connect('chat',{room:key})
    else error95('방 번호 또는 A를 입력하세요.')
    return true
  }
  function release(id){
    if(id&&website95){website95.request('leave',{channel:id}).catch(()=>{});return}
    if(id)fetch('/api/plaza/leave',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({channel:id}),keepalive:true}).catch(()=>{})
  }
  function stop(logout=false){
    bulletin='';muted=false
    ++epoch; ++view; actions={};entry=null
    inboxCounts={mail:0,replies:0}
    clearTimeout(timer)
    if(!logout)release(channel)
    channel='';mode='';people=[]
  }
  const boxes={board:'자유게시판',inbox:'받은 편지함',sent:'보낸 편지함'}
  let inboxCounts={mail:0,replies:0},view=0,box,offset,entry,part,actions={}
  function short(s,n){
    if(width(s)<=n)return s
    let result=''
    for(const c of s){
      if(width(result+c)>n-2)break
      result+=c
    }
    return result+'..'
  }
  function date(seconds){
    const d=new Date(seconds*1000)
    return two(d.getMonth()+1)+'/'+two(d.getDate())+' '+two(d.getHours())+':'+two(d.getMinutes())
  }
  function link(label,key,fn,color='cyan'){
    actions[key]=fn
    return [label,color,key]
  }
  function buttons(...items){
    return [items.map(a=>a[0]),'cyan',items.map(a=>a[1])]
  }
  function flip(rows,number,more,load){
    const nav=[]
    if(number)nav.push(link('   P 이전 쪽','P',()=>load(number-1)))
    if(more)nav.push(link('   N 다음 쪽','N',()=>load(number+1)))
    if(nav.length)rows.push(buttons(...nav))
  }
  function dataRequest(op,args){
    return request(op,{...args,number:String(member.number)})
  }
  async function readBox(name,index=0,item=null,comments=0){
    const ticket=++view
    mode='letters';box=name;offset=index;entry=null;part=comments;actions={}
    draw([...head(boxes[box]),'   읽는 중입니다.'],'선택 >>',false)
    try{
      const data=await dataRequest(item?'read':'list',{box,page:String(item?part:offset),id:String(item||0)})
      if(ticket!==view||page!=='plaza'||mode!=='letters')return
      if(item){entry=data.entry;detail(data)}
      else if(!data.rows.length&&offset)readBox(box,offset-1)
      else listing(data)
    }catch(err){
      if(ticket!==view||mode!=='letters')return
      if(err.status===401)return open()
      draw([...head(boxes[box]),['    '+err.message,'red'],link('    R 목록으로','R',()=>readBox(box,offset))],'Esc 광장 >>',false)
    }
  }
  function listing(data){
    const board=box==='board',sent=box==='sent'
    const rows=[...head(boxes[box]+'   '+(offset+1)+' 쪽'),
      ['  번호   제목                                 '+(board?'글쓴이':sent?'받는이':'보낸이')+'            날짜','stripe']]
    if(!data.rows.length)rows.push('','    '+(board?'아직 글이 없습니다. 첫 글을 남겨 보세요.':'편지함이 비어 있습니다.'),'')
    for(const r of data.rows){
      const mark=r.unread||r.fresh?'★':'  '
      const suffix=r.comments?' ['+r.comments+']':''
      const subject=short(r.deleted?'삭제된 글':r.subject,34-width(suffix))+suffix
      const name=r.deleted?'-':sent?r.destination:r.nick
      rows.push(link(' '+pad(String(r.id),6)+mark+pad(subject,37)+pad(short(name,16),18)+date(r.created),
        String(r.id),()=>readBox(box,offset,r.id),r.unread||r.fresh?'yellow':''))
    }
    flip(rows,offset,data.more,n=>readBox(box,n))
    rows.push('',foot)
    const tools=[link(board?'   W 글쓰기':'   W 편지 쓰기','W',()=>compose(board?'post':'mail'))]
    if(!board)tools.push(link(sent?'   I 받은 편지함':'   S 보낸 편지함',sent?'I':'S',()=>readBox(sent?'inbox':'sent')))
    tools.push(link('   R 새로 고침','R',()=>readBox(box,offset)),link('   Esc 광장','ESC',back))
    rows.push(buttons(...tools))
    if(!sent)rows.push(['   ★ '+(board?'내 글에 새 댓글이 있습니다.':'읽지 않은 편지입니다.'),'yellow'])
    draw(rows,'번호 또는 명령 >>',false)
  }
  async function removeItem(id,comment=false){
    const msg=box!=='board'?'내 편지함에서만 삭제합니다.':comment?'댓글을 삭제합니다.':'본문을 삭제합니다. 다른 회원의 댓글은 남습니다.'
    if(!confirm(msg+' 계속할까요?'))return
    const ticket=view
    try{
      await dataRequest('remove',{id:String(id)})
      if(ticket===view&&mode==='letters')readBox(box,offset,comment?entry.id:null)
    }catch(e){if(ticket===view&&mode==='letters')error95(e.message)}
  }
  function detail(data){
    const r=entry,board=box==='board'
    const rows=[['  '+pad(boxes[box]+'  /  '+r.id+'번',56)+date(r.created),'stripe'],
      ['  '+(r.deleted?'삭제된 글':r.subject),'yellow'],
      '  '+(board?'글쓴이  ':box==='sent'?'받는이  ':'보낸이  ')+(r.deleted?'-':box==='sent'?r.destination:r.nick),foot,
      r.deleted?'  작성자가 삭제한 글입니다.':r.body,'']
    if(board){
      rows.push(['  댓글     '+(part+1)+' 쪽','stripe'])
      if(!data.comments.length)rows.push('  아직 댓글이 없습니다.')
      for(const c of data.comments){
        const label='  '+pad(c.nick,26)+date(c.created)
        rows.push(c.mine?link(label+'   D'+c.id+' 삭제','D'+c.id,()=>removeItem(c.id,true)):[label,'cyan'],c.body,'')
      }
      flip(rows,part,data.more,n=>readBox(box,offset,r.id,n))
    }
    const tools=[link('   L 목록','L',()=>readBox(box,offset))]
    if(!r.deleted){
      if(board)tools.push(link('   R 댓글 쓰기','R',()=>compose('comment')))
      if(!r.mine)tools.push(link(board?'   E 편지 쓰기':'   R 답장',board?'E':'R',()=>compose('mail',r.nick,board?'':'Re: '+r.subject)))
      if(!r.mine)tools.push(link('   X 차단·신고','X',()=>safety(r.nick)))
      if(!board||r.mine)tools.push(link('   D 삭제','D',()=>removeItem(r.id)))
    }
    draw([...rows,foot,buttons(...tools)],'명령 >>',false)
    screen95().scrollTop=0
  }
  function compose(kind,to='',title=''){
    const mail=kind==='mail',reply=kind==='comment'
    const label=mail?'편지 보내기':reply?'댓글 등록':'글 등록'
    const dialog=document.createElement('dialog')
    dialog.id='plazaDialog'
    dialog.innerHTML='<div>블루넷  /  '+label+'</div><form autocomplete="off">'+
      (mail?'<label>받는 별명<input name="to" maxlength="12" required></label>':'')+
      (reply?'':'<label>제목<input name="subject" maxlength="40" required></label>')+
      '<textarea aria-label="내용" name="body" maxlength="'+(reply?300:2000)+'" required></textarea>'+
      '<div>'+(mail?'보낸 사람과 받는 사람만 열람할 수 있습니다.':'광장 회원에게 공개됩니다.')+'  Ctrl+Enter 등록</div>'+
      '<p role="alert"></p><button>'+label+'</button> <button type="button">취소</button></form>'
    document.body.append(dialog)
    const form=$('form',dialog),req=crypto.randomUUID(),ticket=view,author=String(member.number)
    const parent=reply?String(entry.id):'0'
    if(mail)form.elements.to.value=to
    if(!reply)form.elements.subject.value=short(title,40)
    let busy=false
    function cancel(){
      if(!busy&&(!form.elements.body.value||confirm('작성 중인 내용을 버릴까요?')))dialog.close()
    }
    dialog.onkeydown=e=>{
      e.stopPropagation()
      if(!e.isComposing&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();form.requestSubmit()}
    }
    dialog.oncancel=e=>{e.preventDefault();cancel()}
    dialog.onclose=()=>{dialog.remove();$('#cmd')?.focus()}
    $('button[type=button]',dialog).onclick=cancel
    form.onsubmit=async e=>{
      e.preventDefault()
      if(busy)return
      busy=true
      const payload={...Object.fromEntries(new FormData(form)),request:req,kind,id:parent,number:author}
      for(const control of form.elements)control.disabled=true
      try{
        const saved=await request('write',payload)
        dialog.close()
        if(ticket!==view||mode!=='letters'){open();return}
        if(mail)readBox('sent',0,saved.id)
        else readBox('board',reply?offset:0,reply?entry.id:saved.id)
      }catch(err){
        busy=false
        for(const control of form.elements)control.disabled=false
        $('[role=alert]',dialog).textContent=err.message
      }
    }
    dialog.showModal()
    if(to)(title?form.elements.body:form.elements.subject).focus()
  }
  let bulletin='',muted=false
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
      $('#policy',dialog).textContent=reason.hidden?'차단하면 서로의 대화가 보이지 않고 새 편지를 주고받을 수 없습니다. 상대의 게시글과 댓글도 내게 숨겨집니다.':'신고자와 대상의 번호, 작성한 내용만 운영자에게 전송됩니다. 대화는 자동 첨부되지 않습니다. 신고는 30일간 보관합니다.'
    }
    sel.onchange()
    const list=data=>{$('#blockList',dialog).textContent='차단한 회원  '+(data.blocks.join(', ')||'없음')}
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
  function lobby(){
    show([['    회원 접속 중    /    '+member.nick+' 님','yellow'],
      '    통신번호  '+String(member.number).padStart(6,'0'),
      ...(bulletin?[['    공지  '+bulletin,'yellow']]:[]),
      ...(muted?[['    현재 글쓰기와 대화가 제한되어 있습니다.','red']]:[]),
      [channel?'    열린 광장  '+people.length+'명 접속     사랑방  '+count()+'명 대화 중':'    접속자 확인 중…','stripe'],'',
      ['    R  공개 대화방      방 만들기 · 목록 · 바로 입장','yellow','R'],
      ['    C  사랑방 입장      회원 공개 대화','cyan','C'],
      ['    W  광장 접속자      대화 중인 회원 확인','cyan','W'],'',
      ['    B  자유게시판       새 댓글 '+inboxCounts.replies+'개','cyan','B'],
      ['    E  전자우편         새 편지 '+inboxCounts.mail+'통',inboxCounts.mail?'yellow':'cyan','E'],'',
      ['    X  회원 차단 · 신고','cyan','X'],
      ['    1  이 브라우저 로그아웃','cyan','1'],
      ['    2  모든 기기 로그아웃','cyan','2'],'',
      '    로그아웃하기 전에 로그인 코드를 보관하세요.'],{'1':'logout','2':'all'})
  }
  function roster(){
    show([['    접속자 명단    '+people.length+'명 접속   /   '+count()+'명 대화 중','yellow'],
      ['    통신번호    별명                         위치','stripe'],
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
    const notified=bulletin!==data.notice||muted!==data.muted||data.counts.mail!==inboxCounts.mail||data.counts.replies!==inboxCounts.replies
    bulletin=data.notice;muted=data.muted
    inboxCounts=data.counts
    people=data.people
    if(mode==='rooms'&&roomChange)directory()
    if(mode==='lobby'&&(changed||notified))lobby()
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
    if(err.status===401)return open()
    show([['    '+err.message,'red'],'    대화 전송 여부를 확인할 수 없습니다.',
      ['    R  광장 다시 연결','cyan','R']],{R:'me'})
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
    if(mode==='createRoom'){directory();return true}
    if(mode==='letters'){
      if(entry)readBox(box,offset)
      else{++view;actions={};mode='lobby';lobby()}
      return true
    }
    if(mode==='chat'){leaveRoom();return true}
    if(mode==='rooms'){roomNote='';mode='lobby';lobby();return true}
    if(mode==='list'){mode='lobby';lobby();return true}
    stop()
    return false
  }
  function menu(){
    if(member){
      connect(startRooms?'rooms':'lobby');startRooms=false
    }else{
      show([['    블루넷 시험 개통    /    회원 안내','yellow'],'',
        ['    1  신규 가입       '+(openSignup?'별명만 입력하세요':'일회용 가입권 필요'),'cyan','1'],
        ['    2  회원 로그인     별명과 로그인 코드','cyan','2'],
        ['    3  계정 복구       별명과 복구 코드','cyan','3'],'',
        ['    ※ 실명·연락처 등 개인정보를 입력하지 마세요.','yellow'],
        '    기존 모의 통신의 편지와 개인 파일은 가져오지 않습니다.',
        website95?'    로그인은 이 화면에서 최대 8시간 유지됩니다. 새로고침하면 다시 로그인하세요.':'    로그인은 30일간 유지됩니다. 공용 PC에서는 로그아웃하세요.'],
        {'1':'join','2':'login','3':'recover'})
    }
  }
  async function open(op='me',directoryFirst=false){
    startRooms=directoryFirst
    stop(op==='logout'||op==='all')
    const ticket=++serial
    page='plaza'
    if(!enabled){
      return show([['    회원 서비스는 현재 운영자 PC에서 시험 중입니다.','yellow'],'',
        '    일반 개통 전에는 가입권이나 로그인 코드를 입력하지 마세요.','',
        ['    L  초대받은 친구 대화실로 이동','cyan','GO LIVE']])
    }
    show(['    회원 서버에 연결 중입니다.'])
    try{
      const reply=await request(op)
      if(ticket!==serial||page!=='plaza')return
      openSignup=reply.openSignup===true
      member=reply.member
      menu()
    }catch(e){
      if(ticket===serial&&page==='plaza')show([['    '+e.message,'red'],['    R  다시 연결','cyan','R']],{R:'me'})
    }
  }
  async function form(op){
    if(!website95)return identity95(op,request,m=>{member=m;menu()},()=>$('#cmd')?.focus())
    try{
      const reply=await website95.identify(op)
      if(reply.member&&page==='plaza'){member=reply.member;menu()}
    }catch(e){if(page==='plaza')error95(e.message)}
  }
  function command(key,raw){
    if(mode==='createRoom'){
      if(raw.trim())connect('chat',{title:raw.trim()})
      else directory()
      return true
    }
    if(mode==='chat'){
      if(key==='BYE')hangup()
      else chatCommand(raw)
      return true
    }
    if(key==='X'&&['lobby','list','letters'].includes(mode)){
      safety(entry&&!entry.mine?entry.nick:'')
      return true
    }
    if(mode==='letters'){
      if(Object.hasOwn(actions,key)){actions[key]();return true}
      if(key==='P'){back();return true}
      if(!['M','BYE','GO PLAZA','GO LIVE','종료','처음','이전'].includes(key)){
        error95('화면에 표시된 번호나 명령을 선택하세요.')
        return true
      }
      return false
    }
    if(mode==='rooms')return chooseRoom(key,raw)
    if(mode==='lobby'||mode==='list'){
      if(key==='R'){roomPage=0;roomNote='';directory();return true}
      if(key==='B'||key==='E'){readBox(key==='B'?'board':'inbox');return true}
      if(key==='C'){connect('chat');return true}
      if(key==='W'||key==='WHO'){mode='list';roster();return true}
      if(key==='P'&&mode==='list'){back();return true}
    }
    const op=Object.hasOwn(options,key)&&options[key]
    if(!op)return false
    if(['join','login','recover'].includes(op))form(op)
    else if(op==='me'||confirm('로그인 코드를 보관했나요? '+(op==='all'?'모든 기기에서 ':'')+'로그아웃합니다.'))open(op)
    return true
  }
  window.addEventListener('pagehide',()=>{stop();$('#plazaDialog')?.remove()})
  return {open,command,enabled,stop,back,help}
})()
