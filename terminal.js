let line='off',session=0,stage='',retry=0,attempted=false,seconds=0
let page='idle',choices=[],selected=-1,history95=[],histPos=0,composing=false
let outputTimer,finishPrint,transferTimer,liveClock=0
const alarms=new Set()
const width=s=>Array.from(s).reduce((v,c)=>v+(c.charCodeAt(0)>127?2:1),0)
const pad=(s,n)=>String(s)+' '.repeat(Math.max(0,n-width(String(s))))
const center=s=>' '.repeat(Math.max(0,Math.floor((80-width(s))/2)))+s
const two=n=>String(n).padStart(2,'0')
const elapsed=n=>two(Math.floor(n/3600))+':'+two(Math.floor(n%3600/60))+':'+two(n%60)
const date95=()=>new Date(Date.UTC(1995,11,16,21,15)+1000*(profile.clock||liveClock))
const stamp=()=>date95().toISOString().slice(2,16).replaceAll('-','/').replace('T',' ')
const screen95=()=>$('#screen')
function later(ms,fn){
  const t=setTimeout(()=>{alarms.delete(t);fn()},ms);alarms.add(t)
}
function clearTimers(){
  for(const t of alarms)clearTimeout(t)
  alarms.clear();clearInterval(transferTimer);skipPrint()
}
function skipPrint(){finishPrint?.()}
function cursor(){
  const input=$('#cmd')
  if(!input)return
  const pos=width(input.value.slice(0,input.selectionStart))
  $('#cursor').style.left=($('#prompt span').offsetWidth+pos*8-input.scrollLeft)+'px'
  $('#cursor').hidden=document.activeElement!==input||composing||input.selectionStart!==input.selectionEnd
}
function prompt95(label){
  $('#prompt span').textContent=label+' '
  cursor()
}
function draw(lines,label='선택 또는 명령어 >>',animate=true){
  const out=screen95()
  if(!out)return
  skipPrint();out.replaceChildren();selected=-1
  choices=[]
  prompt95(label)
  const cells=[]
  function textPart(text,el){
    let col=0
    for(const c of String(text).replace(/[\x00-\x09\x0b-\x1f]/g,'')){
      const n=c.charCodeAt(0)>127?2:1
      if(c==='\n'){cells.push([el,'\n',0]);col=0;continue}
      if(col+n>80){cells.push([el,'\n',0]);col=0}
      cells.push([el,c,n]);col+=n
    }
  }
  lines.forEach((row,i)=>{
    const [s,cls='',key]=Array.isArray(row)?row:[row]
    if(Array.isArray(key)){
      for(const [j,text] of s.entries()){
        const link=document.createElement('a')
        link.className=cls
        choices.push({key:String(key[j]),el:link})
        link.onclick=()=>{if(!getSelection().toString())submit(String(key[j]))}
        textPart(text,link);out.append(link)
      }
      const br=document.createTextNode('');out.append(br);cells.push([br,'\n',0])
      return
    }
    const el=document.createElement(key!=null?'a':'span')
    el.className=cls
    if(key!=null){
      choices.push({key:String(key),el})
      el.onclick=()=>{if(!getSelection().toString())submit(String(key))}
    }
    textPart(s,el);out.append(el)
    if(i!==lines.length-1){const br=document.createTextNode('');out.append(br);cells.push([br,'\n',0])}
  })
  let pos=0
  function print(limit){
    while(pos<cells.length&&limit>0){
      const [node,c,cost]=cells[pos++]
      let part=c;limit-=cost
      while(pos<cells.length&&cells[pos][0]===node&&limit>0){
        part+=cells[pos][1];limit-=cells[pos++][2]
      }
      node.textContent+=part
    }
    out.scrollTop=out.scrollHeight
    if(pos===cells.length){clearInterval(outputTimer);finishPrint=null}
  }
  const cps=opt.rate/10*(opt.speed==='real'?1:2)
  if(!animate||opt.speed==='fast')print(Infinity)
  else{
    finishPrint=()=>print(Infinity)
    outputTimer=setInterval(()=>print(Math.max(1,Math.round(cps*.024))),24)
  }
}
function append95(text,cls=''){
  const out=screen95()
  if(!out)return
  skipPrint()
  let wrapped='',col=0
  for(const c of text){
    if(c==='\n'){wrapped+=c;col=0;continue}
    if(col+width(c)>80){wrapped+='\n';col=0}
    wrapped+=c;col+=width(c)
  }
  const span=document.createElement('span')
  span.className=cls;span.textContent='\n'+wrapped
  out.append(span);while(out.childNodes.length>600)out.firstChild.remove();out.scrollTop=out.scrollHeight
}
function commandKey(e){
  if(composing||e.isComposing||e.keyCode===229||!menu.hidden)return
  if(!e.repeat&&e.key==='Enter'&&line!=='dial')Sound.key()
  const input=$('#cmd'),out=screen95()
  if(e.key==='Enter'){
    e.preventDefault()
    if(line==='dial')return
    const value=input.value.trim()||choices[selected]?.key||''
    input.value='';cursor()
    if(value&&!['compose','room','newid','live','plaza'].includes(page))history95.push(value)
    histPos=history95.length;submit(value)
  }else if(['Escape',' '].includes(e.key)&&finishPrint&&!input.value){
    e.preventDefault();skipPrint()
  }else if(e.key==='Escape'){
    e.preventDefault()
    if(line==='dial')hangup()
    else if(page==='compose'){cacheDraft();go(draft.back)}
    else if(page==='transfer')cancelTransfer()
    else back()
  }else if(['PageUp','PageDown'].includes(e.key)){
    e.preventDefault();skipPrint()
    if(['board','digest','feature'].includes(page))submit(e.key==='PageDown'?'N':'B')
    else out.scrollTop+=(e.key==='PageDown'?1:-1)*352
  }else if(['ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault();skipPrint()
    const dir=e.key==='ArrowDown'?1:-1
    if(choices.length&&!input.value&&!e.ctrlKey){
      choices[selected]?.el.classList.remove('picked')
      if(page==='main'){
        if(selected<0)selected=dir>0?0:choices.length-1
        else if(selected>=10)selected=dir>0?(selected+1)%choices.length:selected-1
        else if(dir>0)selected=selected>=8?10:selected+2
        else selected=selected<2?choices.length-1:selected-2
      }else selected=selected<0?(dir>0?0:choices.length-1):(selected+dir+choices.length)%choices.length
      choices[selected].el.classList.add('picked')
      choices[selected].el.scrollIntoView({block:'nearest'})
    }else{
      histPos=Math.max(0,Math.min(history95.length,histPos+dir))
      input.value=history95[histPos]||'';cursor()
    }
  }
}
function commate(){
  if(wins.has('com'))return focusWin(wins.get('com'))
  const b=win('com',672,526,'ComMate 1.0  -  통신 에뮬레이터')
  b.innerHTML='<div class="menus"></div><div class="bar"></div><div class="ttyFrame"><div class="tty"><pre id="screen"></pre><div id="prompt"><span class="yellow"></span><input id="cmd" aria-label="명령어" maxlength="500" autocomplete="off" spellcheck="false"><i id="cursor"></i></div></div></div><div class="status"></div>'
  const input=$('#cmd')
  input.onkeydown=commandKey
  input.addEventListener('paste',e=>{
    const raw=e.clipboardData.getData('text')
    if(line==='on'&&page==='main'&&online95.acceptLink(raw)){e.preventDefault();online95.open()}
  })
  input.addEventListener('compositionstart',()=>{composing=true;cursor()})
  input.addEventListener('compositionend',()=>{composing=false;cursor()})
  input.oninput=()=>{
    $('#lang').textContent=/[ㄱ-힣]/.test(input.value.slice(-1))?'한':'영'
    if(page==='compose')cacheDraft()
    cursor()
  }
  input.onkeyup=input.onfocus=input.onblur=input.onclick=cursor
  $('.tty',b).onclick=()=>{if(!getSelection().toString())input.focus()}
  const capture=()=>addFile('CAP'+Date.now().toString().slice(-5)+'.TXT',screen95().textContent)
  const reset=()=>{skipPrint();screen95().replaceChildren();choices=[]}
  const copyText=async()=>{
    const value=getSelection().toString()||screen95().textContent
    try{await navigator.clipboard.writeText(value);notice('화면 글자를 복사했습니다.')}
    catch{getSelection().selectAllChildren(screen95());notice('Ctrl+C를 누르세요.')}
  }
  const transfer=()=>page==='plaza'?notice('광장을 나간 뒤 파일 전송을 선택하세요.'):line==='on'&&!['compose','live'].includes(page)?submit('GO DATA'):notice('BlueNet에 먼저 로그인하십시오.')
  const help=()=>page==='plaza'?plaza95.help():line==='on'&&!['compose','live'].includes(page)?submit('HELP'):notice('F2 전화번호부  /  D 전화걸기  /  ESC 취소')
  const tools=[['전화걸기',dial,'dial'],['연결 종료',hangup,'stop'],['전화번호부',phonebook,'phone'],['파일 전송',transfer,'data'],['화면 저장',capture,'save'],['화면 지우기',reset,'clear'],['환경설정',settings,'settings'],['도움말',help,'help']]
  const groups=[[tools[4],['끝내기',()=>closeWindow(b.parentElement)]],tools.slice(0,2),[tools[2]],[tools[3]],[tools[5],['복사',copyText],['전체 선택',()=>getSelection().selectAllChildren(screen95())]],[tools[6]],[tools[7]]]
  const tabs=['파일(F)','통신(C)','전화번호부(D)','전송(T)','편집(E)','환경설정(O)','도움말(H)']
  const triggers=tabs.map((label,i)=>{
    const el=button(label,()=>openTab(i),$('.menus',b))
    el.setAttribute('aria-keyshortcuts','Alt+'+label.at(-2))
    el.onpointerenter=()=>{if(!menu.hidden&&menu.owner95===b&&menu.tab95!==i)openTab(i)}
    return el
  })
  function openTab(i){
    popup(triggers[i],groups[i])
    menu.owner95=b;menu.tab95=i
    const hints={'끝내기':'F10','전화번호부':'F2','도움말':'F1'}
    for(const el of $$('button',menu)){
      const hint=hints[el.textContent.trim()]
      if(hint)el.dataset.hint=hint
    }
  }
  b.levelMenu=e=>{
    const i=e.altKey&&!e.ctrlKey?tabs.findIndex(t=>t.at(-2)===e.key.toUpperCase()):-1
    if(i>=0){openTab(i);return true}
    if(!menu.hidden&&menu.owner95===b&&['ArrowLeft','ArrowRight'].includes(e.key)){
      openTab((menu.tab95+tabs.length+(e.key==='ArrowRight'?1:-1))%tabs.length);return true
    }
  }
  for(const [name,fn,k] of tools){
    const el=button(k==='dial'?' 전화걸기':'',()=>{fn();if(topWin?.key==='com')input.focus()},$('.bar',b))
    el.title=name;el.setAttribute('aria-label',name);el.append(icon(k))
    if(k==='dial')el.prepend(el.lastChild)
  }
  const brand=document.createElement('span');brand.className='brand';brand.textContent='COM★MATE'
  $('.bar',b).append(brand)
  $('.status',b).innerHTML='<span id="port"></span><span id="rate"></span><span>8-N-1</span><span id="state"></span><span id="time"></span><span id="bill"></span><span id="lang">영</span>'
  if(desk.classList.contains('dos')){
    button('F10 DOS',()=>closeWindow(wins.get('com')),$('.menus',b))
    $('.bar',b).hidden=true
  }
  input.focus();idle()
}
function idle(reason=''){
  page='idle';stage='대기';status95()
  const logo=['01110 01110 10001  10001 01110 11111 11111',
              '10001 10001 11011  11011 10001 00100 10000',
              '10000 10001 10101  10101 11111 00100 11110',
              '10001 10001 10001  10001 10001 00100 10000',
              '01110 01110 10001  10001 10001 00100 11111']
  const row=(left,right,a,b)=>[[pad('             '+left,40),'    '+right],'cyan',[a,b]]
  draw(['',['  '+pad(' COM MATE  /  한글 통신 프로그램',59)+'VERSION 1.0     ','stripe'],'',
    ...logo.map(l=>[center(l.replaceAll('0',' ').replaceAll('1','#')),'phosphor']),
    [center('B L U E L I N E    C O M M U N I C A T I O N S'),'cyan'],'',
    ['  '+'='.repeat(76),'cyan'],
    [center('블루넷   /   '+opt.number+'     '+opt.port+'     '+opt.rate+' bps     8-N-1'),'yellow'],
    ['  '+'-'.repeat(76),'cyan'],'',
    row('D   전화걸기','F2  전화번호부','D','F2'),'',
    row('O   환경설정','H   도움말','O','H'),'',
    ['  '+'='.repeat(76),'cyan'],
    center('D를 입력하고 Enter를 누르거나 전화걸기를 선택하세요.'),
    [center('가상 회선   /   실제 친구와 대화하려면 접속 후 GO LIVE'),'cyan'],'',
    [center(reason),'red']],'명령 >>',false)
}
function phonebook(){
  const b=win('phone',520,404,'전화번호부  -  ComMate')
  const services=['BlueNet','StarLink BBS','Campus BBS','GameLine','개인 사설 BBS',...profile.extra]
  b.innerHTML='<div class="pad"><select size="5" id="phoneList" aria-label="서비스 목록"></select><fieldset><legend>전화 접속 설정</legend><div class="grid"><label>서비스 <input id="svc" maxlength="24"></label><label>가상 번호 <input id="number" maxlength="8"></label><label>통신 속도 <select id="rateChoice"></select></label><label>포트 <select id="comPort"><option>COM1</option><option>COM2</option></select></label><label>초기화 <input id="init" maxlength="18"></label><label>재다이얼 <input type="number" min="0" max="3" id="retries"></label><label><input type="checkbox" id="auto"> 자동 로그인</label></div></fieldset><div class="small">가상 번호 014로 시작하는 5~8자리만 사용합니다.</div><div class="row right" style="margin-top:9px"><button id="call">전화걸기</button><button id="edit">수정</button><button id="add">추가</button><button id="cancel">취소</button></div></div>'
  const list=$('#phoneList'),field=$('#svc')
  for(const r of [2400,9600,14400,28800])$('#rateChoice').add(new Option(r+' bps',r))
  services.forEach((title,i)=>list.add(new Option(pad(' '+(i+1)+'. '+title,30)+(i?'준비 중':opt.number+'    PC통신'))))
  list.onchange=()=>{
    field.value=services[list.selectedIndex];field.readOnly=true
    $('#call').disabled=$('#edit').disabled=list.selectedIndex!==0
  }
  list.selectedIndex=0;list.onchange()
  $('#rateChoice').value=opt.rate;$('#comPort').value=opt.port
  for(const k of ['init','number','retries'])$('#'+k).value=opt[k]
  $('#auto').checked=opt.auto
  function apply(){
    if(list.selectedIndex!==0||line!=='off'){notice('회선 상태를 확인하십시오.');return false}
    if(!/^014\d{2,5}$/.test($('#number').value)||!/^AT[A-Z0-9&+ ]{0,16}$/i.test($('#init').value)){
      notice('가상 번호 및 AT 초기화 명령을 확인하십시오.');return false
    }
    Object.assign(opt,{number:$('#number').value,init:$('#init').value.toUpperCase(),port:$('#comPort').value,rate:+$('#rateChoice').value,auto:$('#auto').checked,retries:Math.min(3,Math.max(0,Math.floor(+$('#retries').value)))})
    prefs();closeWindow(b.parentElement);status95();return true
  }
  $('#call').onclick=()=>{if(apply()){commate();dial()}}
  $('#edit').onclick=apply
  $('#add').onclick=()=>{
    if(field.readOnly){
      list.selectedIndex=-1;field.readOnly=false;field.value='';field.focus()
      $('#call').disabled=$('#edit').disabled=true;$('#add').textContent='등록'
    }else if(field.value.trim()){
      profile.extra.push(field.value.trim());save();phonebook()
    }
  }
  $('#cancel').onclick=()=>closeWindow(b.parentElement)
  list.ondblclick=()=>$('#call').click()
  list.onkeydown=e=>{if(e.key==='Enter')$('#call').click()}
  list.focus()
}
function dial(){
  if(!$('#cmd'))return
  if(line!=='off')return notice('이미 회선을 사용하고 있습니다.')
  Sound.enable();clearTimers()
  line='dial';stage='회선 연결';status95()
  const fail=attempted&&opt.events&&Math.random()<.18?['BUSY','NO CARRIER','NO DIALTONE'][Math.floor(Math.random()*3)]:''
  const rows=['ATZ']
  const render=()=>draw([...rows,'','',['  '+pad('회선 상태   '+stage,30)+opt.port+'   '+opt.rate+' bps   8-N-1','cyan']],'ESC 취소  /  SPACE 건너뛰기',false)
  render()
  const step=(ms,label,...lines)=>later(ms,()=>{stage=label;status95();rows.push(...lines);render()})
  if(opt.instant){connect();return}
  Sound.dial(opt.number,fail)
  step(260,'모뎀 초기화','OK',opt.init)
  step(810,'전화걸기','OK','ATDT'+opt.number)
  step(2840,'응답 대기')
  step(4170,'응답 신호')
  step(6350,'속도 협상')
  step(7350,'회선 검사')
  step(9380,'동기화')
  if(fail)later(fail==='BUSY'?5300:fail==='NO DIALTONE'?1810:9600,()=>{
    Sound.stop();clearTimers();stage=fail;status95()
    rows.push([fail,'red'])
    if(retry<opt.retries){
      retry++;rows.push('30초 후 다시 시도합니다. ESC 취소');render()
      later(30000,()=>{line='off';dial()})
    }else{line='off';retry=0;idle(fail)}
  })
  later(12350,connect)
}
function connect(){
  clearTimers();Sound.stop();retry=0;attempted=true;line='login';session=0;stage='접속';status95()
  const input=$('#cmd');input.value=''
  draw(['ATZ','OK',opt.init,'OK','ATDT'+opt.number,['CONNECT '+opt.rate,'yellow']],'',false)
  later(580,async()=>{
    await ready
    if(line!=='login')return
    if(opt.auto&&stored)signIn(stored.id)
    else loginScreen()
  })
}
function hangup(){
  if(page==='plaza')plaza95.stop()
  if(line==='off')return
  $('#notice')?.remove()
  if(page==='compose')cacheDraft()
  clearTimers();Sound.stop();retry=0
  if(profile.id){
    profile.last=stamp();save()
    resetSession()
    for(const key of ['pc','note','phone','settings'])if(wins.has(key))closeWindow(wins.get(key))
  }
  line='off';session=0;profile=blank('');history95=[];histPos=0;composing=false
  if($('#cmd')){$('#cmd').value='';idle('NO CARRIER     회선이 끊어졌습니다.')}
}
function usage(){
  const today=stamp().slice(0,8)
  let day=0,month=0
  for(const u of profile.usage){
    if(u.date===today)day+=u.sec
    if(u.date.slice(0,5)===today.slice(0,5))month+=u.sec
  }
  return {day,month,fee:Math.ceil(month/180)*40}
}
function status95(){
  $('#clock').textContent=stamp().slice(-5)
  if(!$('#state'))return
  const {day,month,fee}=usage()
  $('#state').textContent=stage;$('#state').dataset.line=line
  $('#rate').textContent=opt.rate+' bps';$('#port').textContent=opt.port
  $('#time').textContent=elapsed(session)
  $('#bill').textContent='오늘 '+elapsed(day)+' 월 '+elapsed(month)+' 가상 '+fee+'원'
}
setInterval(()=>{
  if(desk.hidden)return
  liveClock++
  if(line==='on'||line==='login'){
    session++
    if(line==='on'){
      profile.clock++
      const date=stamp().slice(0,8)
      if(profile.usage.at(-1)?.date!==date)profile.usage.push({date,sec:0})
      profile.usage.at(-1).sec++
      tickWorld()
      if(session%15===0)save()
    }
  }
  status95()
},1000)
window.addEventListener('pagehide',()=>{if(page==='compose')cacheDraft();save();Sound.stop()})
document.addEventListener('keydown',e=>{
  if(topWin?.key!=='com'||e.isComposing||!$('#vga').hidden)return
  if(topWin.body.levelMenu?.(e)){e.preventDefault();return}
  if(!menu.hidden)return
  if(e.key==='F10'){menu.hidden=true;e.preventDefault();closeWindow(topWin);return}
  if(e.key===' '&&line==='dial'){e.preventDefault();connect()}
  if(e.key==='F1'){menu.hidden=true;e.preventDefault();if(page==='plaza')plaza95.help();else if(line==='on')submit('HELP');else notice('전화번호부 F2 / 전화걸기 D')}
  if(e.key==='Escape'&&e.target!==$('#cmd')){e.preventDefault();$('#cmd').focus();if(line==='dial')hangup();else back()}
})
