// Separate, opt-in, transient WebRTC room. Never transmit the offline profile.
const online95=(()=>{
  let peer,host,room,secret,nick,invite='',members=[],posts=[],running=false,joined=false,serial=0,timeout
  const links=new Map(),pending=new Map(),pattern=/^([a-f0-9]{32})\.([a-f0-9]{32})$/
  const valid=name=>typeof name==='string'&&/^[가-힣A-Za-z0-9_]{1,12}$/.test(name)
  function acceptLink(s){
    const code=s.trim().split('#blue95=').at(-1)
    if(!pattern.test(code))return false
    invite=code;return true
  }
  function readHash(){
    if(location.hash.startsWith('#blue95=')&&acceptLink(location.hash)){
      history.replaceState(null,'',location.pathname+location.search)
      if(!running&&line==='on'&&page==='main')open()
    }
  }
  readHash();addEventListener('hashchange',readHash)
  const uuid=()=>crypto.randomUUID().replaceAll('-','')
  const link=()=>location.href.split(/[?#]/)[0]+'#blue95='+room+'.'+secret
  const say=(s,cls='cyan')=>{if(page==='live')append95(s,cls)}
  function stop(){
    running=joined=false;serial++;clearTimeout(timeout)
    peer?.destroy();peer=null;host=null;secret=room=''
    links.clear();pending.clear();members=[];posts=[]
    $('#liveControls')?.remove()
    const bar=$('.content .bar.brandbar')
    if(bar)bar.hidden=false
  }
  function open(){
    if(running)return
    if(page==='transfer')clearInterval(transferTimer)
    page='live'
    draw([...head('실제 친구 대화실    /    초대 전용'),'',
      ['     1  방 만들기       1 별명','yellow','1'],
      ['     2  초대받은 방     2 별명','yellow','2'],'',
      '     친구가 보낸 링크를 아래 명령 칸에 붙여넣고 Enter를 누르세요.',
      '     별명은 한글·영문·숫자 1~12자입니다. 예) 1 여울','',
      ['     '+(invite?'[초대장 도착] 2와 별명을 입력하세요.':'초대장 대기 중'),'cyan'],'',foot,
      '     방을 만들거나 참여할 때만 PeerJS 공개 중개 서비스와 WebRTC를',
      '     사용합니다. 상대방에게 IP 주소가 알려질 수 있습니다.',
      '     귓속말도 방장 컴퓨터를 거칩니다. 대화와 게시판은 임시 보관됩니다.',
      '     방장이 나가면 모임이 끝납니다. 최대 8명. ESC 돌아가기.'],'선택 >>',false)
  }
  function fail(message){
    if(!running)return
    stop();open();error95(message)
  }
  function showRoom(){
    clearTimeout(timeout);joined=true
    draw([...head('실제 친구 대화실   /   '+nick),
      ['  /누구    /귓속말 별명 내용    /글 내용    /목록    /퇴장','cyan'],
      host?'  방장이 접속을 승인했습니다.':'  초대 링크를 복사해 친구에게 보내세요. /승인 별명 또는 /거절 별명',
      foot],'실제 대화 >>',false)
    if(host)return
    const bar=$('#cmd').closest('.content').querySelector('.bar')
    bar.classList.add('brandbar');bar.hidden=true
    const box=document.createElement('div')
    box.id='liveControls';bar.after(box)
    const input=document.createElement('input')
    input.readOnly=true;input.value=link();input.onclick=()=>input.select()
    box.append('초대장 ',input)
    button('링크 복사',async()=>{
      try{await navigator.clipboard.writeText(input.value);notice('초대 주소를 복사했습니다.');$('#cmd').focus()}
      catch{input.select();notice('Ctrl+C로 복사하세요.')}
    },box)
    button('새 링크',()=>{
      secret=uuid();input.value=link()
      for(const c of pending.values())c.close()
      pending.clear();updateRequests();say('기존 초대장이 만료되었습니다.');$('#cmd').focus()
    },box)
    button('나가기',()=>back(),box)
  }
  async function proof(key,label){
    const bytes=s=>new TextEncoder().encode(s)
    const k=await crypto.subtle.importKey('raw',bytes(key),{name:'HMAC',hash:'SHA-256'},false,['sign'])
    return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC',k,bytes(label)))))
  }
  function receive(d){
    if(d.kind==='list'&&Array.isArray(d.names)&&d.names.length<=8&&d.names.every(valid)){
      members=d.names
      say('*** '+members.join(', ')+'  ('+members.length+'/8)')
    }else if(['talk','whisper','post'].includes(d.kind)&&valid(d.from)&&typeof d.body==='string'&&d.body.length<=360){
      const msg='<'+d.from+'> '+d.body.replace(/[\x00-\x1f]/g,' ')
      if(d.kind==='post'){posts.unshift(msg);posts.length=Math.min(posts.length,30)}
      say(d.kind==='post'?'[게시판] '+msg:d.kind==='whisper'?'[귓속말] '+msg:msg,d.kind==='talk'?'':'yellow')
    }
  }
  function send(to,d){
    if(to===nick)receive(d)
    else if(links.get(to)?.open)links.get(to).send(d)
  }
  function broadcast(d){for(const n of [nick,...links.keys()])send(n,d)}
  const list=()=>broadcast({kind:'list',names:[nick,...links.keys()]})
  function route(from,d){
    if(!['talk','whisper','post'].includes(d.kind)||typeof d.body!=='string'||!d.body.trim())return
    const packet={kind:d.kind,body:d.body.slice(0,360).replace(/[\u2028\u2029]/g,' '),from}
    if(d.kind==='whisper'){
      if(!valid(d.to)||!members.includes(d.to))return
      for(const id of new Set([from,d.to]))send(id,packet)
    }else broadcast(packet)
  }
  function updateRequests(){
    const box=$('#liveControls')
    if(!box)return
    $('#joinRequests')?.remove()
    if(!pending.size)return
    const pane=document.createElement('span')
    pane.id='joinRequests'
    const list=document.createElement('select')
    list.setAttribute('aria-label','접속 요청')
    for(const name of pending.keys())list.add(new Option(name,name))
    pane.append(list)
    for(const [label,allow] of [['승인',true],['거절',false]]){
      button(label,()=>{decide(list.value,allow);$('#cmd').focus()},pane)
    }
    box.append(pane)
  }
  function decide(name,allow){
    const c=pending.get(name)
    if(!c?.open)return say('대기 중인 별명을 확인하세요.','red')
    pending.delete(name);updateRequests()
    if(!allow||links.size>=7){c.send({deny:true});setTimeout(()=>c.close(),200);return}
    links.set(name,c);c.send({ok:true})
    for(const text of [...posts].reverse()){
      const [,from,body]=text.match(/^<([^>]+)> (.*)$/)
      c.send({kind:'post',from,body})
    }
    list()
  }
  function accept(c,gen){
    if(host||!joined||pending.size+links.size>=7)return c.close()
    const key=secret,nonce=uuid()
    let who='',last=0,phase=0,challenge
    const timer=setTimeout(()=>{if(!who||links.get(who)!==c)c.close()},65000)
    c.on('error',()=>c.close())
    c.on('close',()=>{
      clearTimeout(timer)
      if(gen!==serial)return
      if(pending.get(who)===c){pending.delete(who);updateRequests()}
      if(links.get(who)===c){links.delete(who);list()}
    })
    c.on('data',async d=>{
      if(!d||gen!==serial||JSON.stringify(d).length>1500)return c.close()
      if(links.get(who)===c){
        if(Date.now()-last>=150){last=Date.now();route(who,d)}
        return
      }
      if(key!==secret)return c.close()
      if(!phase&&valid(d.nick)&&/^[a-f0-9]{32}$/.test(d.hello)){
        phase=1;who=d.nick;challenge=room+who+d.hello+nonce
        const auth=await proof(key,'host'+challenge)
        if(c.open)c.send({nonce,auth})
      }else if(phase===1&&challenge){
        phase=2
        if(await proof(key,'guest'+challenge)!==d.auth||gen!==serial||key!==secret||!c.open||pending.has(who)||members.includes(who)||links.size+pending.size>=7)return c.close()
        pending.set(who,c);updateRequests()
        say('*** '+who+' 님이 접속을 요청했습니다.  /승인 '+who+'   /거절 '+who,'yellow')
        Sound.bell()
      }else c.close()
    })
  }
  async function begin(create,name){
    if(!valid(name))return error95('별명을 확인하세요.')
    if(!create&&!invite)return error95('먼저 초대 링크를 붙여넣으세요.')
    if(!isSecureContext||location.protocol==='file:'||!window.RTCPeerConnection||!crypto.randomUUID)return error95('친구 연결은 HTTPS 홈페이지 또는 localhost에서 이용하세요.')
    running=true;nick=name
    const gen=++serial
    if(create){room=uuid();secret=uuid()}else [room,secret]=invite.split('.')
    say('통신망에 연결하고 있습니다. ESC 취소')
    timeout=setTimeout(()=>fail('연결 시간이 초과되었습니다.'),20000)
    try{
      if(!window.Peer)await new Promise((resolve,reject)=>{
        const el=document.createElement('script')
        el.src='peerjs.min.js';el.onload=resolve;el.onerror=reject;document.head.append(el)
      })
      if(gen!==serial)return
      peer=new Peer(create?'blue95-'+room:'blue95-v-'+uuid(),{secure:true,debug:0})
      peer.on('error',()=>{if(gen===serial&&!joined)fail('접속 실패. 방장과 초대 주소를 확인하세요.')})
      peer.on('connection',c=>gen===serial?accept(c,gen):c.close())
      peer.on('open',()=>{
        if(gen!==serial)return
        if(create){showRoom();list();return}
        const c=host=peer.connect('blue95-'+room,{reliable:true,serialization:'json'})
        const hello=uuid()
        let authed=false
        c.on('open',()=>c.send({hello,nick}))
        c.on('close',()=>{if(gen===serial)fail('회선이 닫혔습니다. 중복 별명 또는 방장 상태를 확인하세요.')})
        c.on('error',()=>c.close())
        c.on('data',async d=>{
          if(!d||gen!==serial||JSON.stringify(d).length>1500)return c.close()
          if(joined)return receive(d)
          if(!authed&&/^[a-f0-9]{32}$/.test(d.nonce)){
            const challenge=room+nick+hello+d.nonce
            if(await proof(secret,'host'+challenge)!==d.auth)return c.close()
            const auth=await proof(secret,'guest'+challenge)
            if(gen!==serial||!c.open)return
            authed=true;c.send({auth});say('방장 승인 대기 중 ...')
            clearTimeout(timeout);timeout=setTimeout(()=>fail('승인 대기 시간이 초과되었습니다.'),65000)
          }else if(d.deny)fail('입장이 거절되었습니다.')
          else if(authed&&d.ok)showRoom()
        })
      })
    }catch{if(gen===serial)fail('통신 프로그램을 열 수 없습니다.')}
  }
  function command(raw){
    if(raw==='/퇴장'||raw==='P'||raw==='M')return back()
    if(raw.toUpperCase()==='BYE')return hangup()
    if(!running){
      if(acceptLink(raw))return open()
      const [kind,name]=raw.split(/\s+/)
      if(['1','2'].includes(kind))return begin(kind==='1',name||profile.id)
      return error95('1 별명 또는 2 별명을 입력하세요.')
    }
    if(!joined||!raw)return
    const [cmd,name,...rest]=raw.split(/\s+/)
    if(cmd==='/누구')return say('접속 '+members.join(', ')+'    대기 '+[...pending.keys()].join(', '))
    if(cmd==='/목록')return say(posts.join('\n')||'게시물이 없습니다.')
    if(!host&&['/승인','/거절'].includes(cmd))return decide(name,cmd==='/승인')
    const whisper=cmd==='/귓속말'
    if(whisper&&!members.includes(name))return error95('접속한 별명을 확인하세요.')
    const packet={kind:whisper?'whisper':cmd==='/글'?'post':'talk',to:whisper?name:'',body:whisper?rest.join(' '):cmd==='/글'?raw.slice(3):raw}
    if(!packet.body||packet.body.length>360)return error95('내용은 1~360자로 입력하세요.')
    if(host?.open)host.send(packet);else if(!host)route(nick,packet)
  }
  window.addEventListener('pagehide',stop)
  return {open,command,stop,acceptLink,get invitation(){return !!invite}}
})()
