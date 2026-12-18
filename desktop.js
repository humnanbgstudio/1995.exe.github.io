const names={pc:'내 컴퓨터',com:'ComMate',note:'메모장',calc:'계산기',settings:'제어판',trash:'휴지통',phone:'전화 접속',info:'시스템 정보'}
const wins=new Map(),desk=$('#desk'),pc=$('#pc'),menu=$('aside')
let zoom=1,z=1,topWin,noticeTimer
function resize(){
  zoom=Math.min(innerWidth/800,innerHeight/600)
  pc.style.setProperty('--zoom',zoom)
}
window.addEventListener('resize',resize);resize()
function notice(text){
  let n=$('#notice')
  if(!n){n=document.createElement('div');n.id='notice';desk.append(n)}
  n.textContent=text
  n.onclick=()=>n.remove()
  clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.remove(),4200)
}
function button(label,action,parent){
  const el=document.createElement('button')
  el.textContent=label;el.onclick=action
  if(parent)parent.append(el)
  return el
}
// Hand-drawn on a sixteen-pixel grid, shared by window and toolbar.
function icon(key){
  const c=document.createElement('canvas')
  c.width=c.height=16
  const g=c.getContext('2d')
  const rect=(x,y,w,h,color='black')=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
  const box=(x,y,w,h,color='silver')=>{
    rect(x,y,w,h);rect(x+1,y+1,w-2,h-2,color)
    rect(x+1,y+1,w-2,1,'white');rect(x+1,y+1,1,h-2,'white')
  }
  if(['pc','com','info'].includes(key)){
    box(1,1,13,11);rect(3,3,9,7,'navy');box(0,12,15,4);rect(9,13,4,1)
    if(key==='com'){
      for(let i=0;i<3;i++){rect(4,4+i*2,6-i,1,'cyan')}
      for(let j=0;j<7;j++)rect(8+j,14-j,2,2,'#ff0')
    }else{rect(4,4,7,5,'#008080');rect(5,5,5,2,'white')}
  }else if(['phone','dial','stop'].includes(key)){
    const color=key==='stop'?'#d00':'#009340'
    box(2,5,12,9);rect(1,2,14,4);rect(2,3,12,2,color)
    for(const x of [1,11]){rect(x,3,4,5);rect(x+1,3,2,4,color)}
    for(let j=0;j<9;j++)rect(5+j%3*2,7+Math.floor(j/3)*2,1,1)
  }else if(key==='calc'){
    box(2,0,12,16);rect(4,2,8,3,'#134444')
    for(let i=0;i<12;i++)rect(4+i%3*3,7+Math.floor(i/3)*2,2,1,i%3?'black':'red')
  }else if(key==='trash'||key==='clear'){
    box(3,4,10,12);box(2,2,12,4);rect(6,0,4,2)
    for(let i=0;i<3;i++)rect(5+i*2,7,1,7,'gray')
  }else if(key==='settings'){
    box(0,1,16,14)
    for(let j=0;j<3;j++){rect(2,4+4*j,12,1);box(3+(j*5)%8,2+4*j,4,4,'navy')}
  }else if(key==='save'){
    box(1,1,14,14,'navy');rect(4,2,8,4,'silver');rect(9,2,2,3);rect(4,8,8,6,'white');rect(5,9,6,1,'red')
  }else if(key==='help'){
    box(1,1,14,14,'#ff0');g.fillStyle='navy';g.font='bold 13px monospace';g.fillText('?',4,13)
  }else if(key==='data'){
    box(0,5,15,10,'#dd9');box(2,1,8,7,'white');rect(9,0,3,7,'navy')
    for(let j=0;j<4;j++)rect(6+j,5+j,9-j*2,1,'navy')
  }else{
    box(2,1,12,15,'white')
    for(let j=0;j<5;j++)rect(5,5+j*2,7,1,'#3877ce')
    for(let j=0;j<5;j++)rect(3+2*j,0,1,3)
  }
  return c
}
function focusWin(w){
  for(const a of wins.values()){a.classList.toggle('active',a===w);a.task.classList.toggle('down',a===w)}
  topWin=w
  if(!w)return
  w.hidden=false;w.style.zIndex=++z
  if(w.key==='com')$('#cmd')?.focus()
  else if(desk.classList.contains('dos'))w.querySelector('header button:last-child')?.focus()
}
function nextWindow(){focusWin([...wins.values()].filter(a=>!a.hidden).sort((a,b)=>b.style.zIndex-a.style.zIndex)[0])}
function minimize(w){w.hidden=true;nextWindow()}
function closeWindow(w){
  if(w.key==='note'&&w.body.dataset.modified&&!confirm('저장하지 않은 메모를 닫을까요?'))return false
  if(w.key==='com'){hangup();clearTimers();composing=false;history95=[]}
  w.task.remove();w.remove();wins.delete(w.key);nextWindow();if(!topWin)DOS.focus()
}
function win(key,width,height,title=names[key]){
  let w=wins.get(key)
  if(w){focusWin(w);return w.body}
  w=document.createElement('article');w.key=key;w.dataset.app=key
  w.innerHTML='<header><b></b><button aria-label="최소화">_</button><button aria-label="최대화">□</button><button aria-label="닫기">×</button></header><div class="content"></div>'
  w.body=$('.content',w)
  const head=$('header',w)
  head.prepend(icon(key));$('b',head).textContent=title
  const [min,max,close]=$$('button',head)
  min.onclick=()=>minimize(w);close.onclick=()=>closeWindow(w)
  let x=Math.round((800-width)/2)+(key==='com'?29:0),y=Math.round((568-height)/2)
  function layout(){
    Object.assign(w.style,{left:(w.max?0:x)+'px',top:(w.max?0:y)+'px',width:(w.max?800:width)+'px',height:(w.max?568:height)+'px'})
  }
  max.onclick=()=>{w.max=!w.max;max.textContent=w.max?'❐':'□';layout()}
  head.ondblclick=e=>{if(!e.target.closest('button'))max.click()}
  head.onpointerdown=e=>{
    if(e.button||w.max||e.target.closest('button'))return
    head.setPointerCapture(e.pointerId)
    const a=x,b=y
    head.onpointermove=m=>{
      x=Math.max(0,Math.min(800-width,a+(m.clientX-e.clientX)/zoom))
      y=Math.max(0,Math.min(568-height,b+(m.clientY-e.clientY)/zoom))
      layout()
    }
    head.onlostpointercapture=()=>head.onpointermove=null
  }
  w.onpointerdown=()=>{if(w!==topWin)focusWin(w)}
  w.task=button(' '+title,()=>topWin===w?minimize(w):focusWin(w),$('#tasks'))
  w.task.prepend(icon(key));wins.set(key,w);$('#windows').append(w);layout();focusWin(w)
  return w.body
}
function popup(anchor,items,start=false){
  menu.owner95=null;menu.replaceChildren()
  for(const [text,fn,key] of items){
    const b=button((key?'  ':'')+text,()=>{menu.hidden=true;Sound.key();fn();if(topWin?.key==='com')$('#cmd')?.focus()},menu)
    if(key)b.prepend(icon(key))
  }
  menu.hidden=false
  const rect=anchor.getBoundingClientRect(),base=pc.getBoundingClientRect()
  menu.style.left=Math.min(800-menu.offsetWidth,(rect.left-base.left)/zoom)+'px'
  menu.style.top=(start?568-menu.offsetHeight:(rect.bottom-base.top)/zoom)+'px'
  $('button',menu).focus()
}
document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target))menu.hidden=true})
function shortcut(key){
  const b=button('',e=>{if(!e.detail||e.pointerType==='touch')openApp(key)})
  b.className='icon';b.ondblclick=()=>openApp(key)
  const span=document.createElement('span');span.textContent=names[key]
  b.append(icon(key),span);return b
}
function start(){
  popup($('#start'),[...Object.keys(names).map(k=>[names[k],()=>openApp(k),k]),['DOS로 돌아가기',DOS.resume],['시스템 종료',powerOff,'stop']],true)
}
$('#start').onclick=start;$('#start').prepend(icon('pc'))
for(const key in names)$('#icons').append(shortcut(key))
async function powerOff(){
  if(wins.get('note')?.body.dataset.modified&&!confirm('저장하지 않은 메모를 버리고 종료할까요?'))return
  hangup();await save()
  profile=blank('')
  location.reload()
}
function desktop(){
  $('#bios').hidden=true;desk.hidden=false
  pc.classList.toggle('crt',opt.crt);pc.classList.toggle('curve',opt.curve)
  opt.seen=true;prefs()
  DOS.boot()
}
async function power(){
  Sound.enable();$('#power').hidden=true
  await WorkDisk.loaded
  if(opt.skip&&opt.seen)return desktop()
  Sound.boot()
  const bios=$('#bios');bios.hidden=false
  const base='BlueLine Personal Computer\nSystem BIOS Version 1.95\n\nCPU         : Pentium 90 MHz\nMemory      : '
  const messages=['16384 KB OK','Hard Disk   : 850 MB','Modem       : 28800 bps','Sound Card  : Detected','','Initializing system...','','1995.exe','A small project dedicated to the memories of 1995.','All characters, services and stories are fictional.','This project is free and non-commercial.','','Booting from C: ...\nStarting BlueDOS 6.2 ...']
  let n=0
  const timer=setInterval(()=>{
    n++
    bios.textContent=base+(n<8?(n*2048)+' KB':messages.slice(0,n-7).join('\n'))
    if(n===messages.length+7){clearInterval(timer);desktop()}
  },275)
}
$('#again').hidden=!opt.seen
$('#again input').checked=opt.skip
$('#again input').onchange=e=>{opt.skip=e.target.checked;prefs()}
$('#switch').onclick=power;$('#switch').focus()
function openApp(key){
  if(key==='com')return commate()
  if(key==='phone')return phonebook()
  if(key==='settings')return settings()
  if(key==='note')return note()
  if(key==='calc')return calculator()
  if(key==='info'){
    const b=win(key,405,255)
    b.innerHTML='<div class="pad"><h3>Velo 95　 /　1995.exe</h3>BlueLine Communications<hr>Pentium 90 MHz　　16 MB RAM<br>850 MB HDD　　　V.34 Modem<p>1995년 12월 16일 · 블루넷 공개 광장</p>표시된 컴퓨터 사양과 요금은 가상입니다.</div>'
    return
  }
  const b=win(key,464,340)
  b.innerHTML='<div class="bar"></div><div class="well grow"></div><div class="small pad"></div>'
  const work=WorkDisk.data,trash=key==='trash'
  const files=trash?work.trash:work.files,disk=$('.well',b)
  const refresh=err=>{
    if(err)return notice(err)
    for(const k of ['pc','trash'])if(wins.has(k))openApp(k)
    focusWin(wins.get(key))
  }
  if(trash){
    button('모두 비우기',()=>{WorkDisk.empty();refresh()},$('.bar',b))
    if(!files.length)disk.textContent='휴지통이 비어 있습니다.'
  }else{
    for(const k of ['com','note','settings','trash'])button(names[k],()=>openApp(k),$('.bar',b))
    disk.append('C:\\WORK  작업 디스크',document.createElement('hr'))
    for(const path of work.folders)disk.append('[ '+path+' ]',document.createElement('br'))
  }
  for(const f of files){
    const row=document.createElement('div');row.className='workRow';disk.append(row)
    const label=f.path.slice(8)+'   '+new Blob([f.text]).size+' B'
    if(trash){row.append(label);button('복원',()=>refresh(WorkDisk.undo(f)),row)}
    else{
      button(label,()=>note({...f,name:WorkDisk.leaf(f.path)}),row)
      button('삭제',()=>refresh(WorkDisk.remove(f.path)),row)
    }
  }
  if(!trash){
    const downloads=(profile.id?profile:stored||profile).files
    disk.append(document.createElement('hr'),'C:\\COMMATE\\DOWNLOAD'+(profile.id==='GUEST'?'  (손님 임시)':''),document.createElement('hr'))
    downloads.forEach(f=>button(f.name+'   '+f.size+' B',()=>note(f),disk))
    disk.append(document.createElement('hr'),'D:  블루넷 공개 광장  [읽기 전용]',document.createElement('hr'))
    for(const [name,label,text] of edition95.deskFiles)button(name+'   '+label,()=>note({name,text}),disk)
  }
  $('.small',b).textContent=files.length+'개 파일    '+(db&&!failed?'작업 디스크':'임시 저장')
}
function note(file){
  if(wins.has('note')&&!file)return focusWin(wins.get('note'))
  if(file&&wins.has('note')&&wins.get('note').body.dataset.modified&&!confirm('저장하지 않은 메모를 닫고 다른 파일을 열까요?'))return
  const b=win('note',470,350)
  b.innerHTML='<div class="bar"><input class="grow" maxlength="50" aria-label="파일 이름"><button>저장</button></div><textarea class="grow" maxlength="60000" spellcheck="false"></textarea>'
  const name=$('input',b),area=$('textarea',b)
  delete b.dataset.modified
  name.oninput=area.oninput=()=>b.dataset.modified='1'
  name.value=file?.name||'문서.txt';area.value=file?.text||''
  let original=file?.path,prior=file?.text
  const folder=original?WorkDisk.parent(original):WorkDisk.root
  $('header b',b.parentElement).textContent='메모장  -  '+folder
  $('button',b).onclick=()=>{
    const path=folder+'\\'+(name.value.trim()||'문서.txt').toUpperCase()
    const existing=WorkDisk.get(path)
    if(existing&&(original!==path||prior!==existing.text)&&!confirm(path+' 파일을 덮어쓸까요?'))return
    const error=WorkDisk.put(path,area.value,true)
    if(error)return notice(error)
    original=path;prior=area.value;name.value=WorkDisk.leaf(path)
    delete b.dataset.modified
    if(db&&!failed)notice(path+' 저장')
    if(wins.has('pc')){openApp('pc');focusWin(wins.get('note'))}
  }
  b.onkeydown=e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){
      e.preventDefault();$('button',b).click()
    }
  }
  area.focus()
}
function calculator(){
  const b=win('calc',230,302)
  b.innerHTML='<div class="pad"><input readonly style="width:100%;text-align:right" value="0"><div class="calc"></div></div>'
  let first=0,op='',reset=true
  const field=$('input',b)
  for(const ch of '789/456*123-0.=+C')button(ch,()=>{
    if(ch==='C'){field.value=0;first=0;op='';reset=true;return}
    if(/[\d.]/.test(ch)){
      if(reset)field.value=''
      if(ch!=='.'||!field.value.includes('.'))field.value+=ch
      reset=false;return
    }
    const x=Number(field.value)
    first=op?({'+':first+x,'-':first-x,'*':first*x,'/':first/x})[op]:x
    field.value=isFinite(first)?first:'오류';reset=true;op=ch==='='?'':ch
  },$('.calc',b))
}
function settings(){
  const b=win('settings',550,455)
  b.innerHTML=`<div class="pad"><fieldset><legend>소리와 화면</legend>
  <div class="row">전체 음량 <input type="range" id="volume" value="${opt.volume}"><label><input type="checkbox" id="modem">모뎀 소리</label><button id="full">전체 화면</button></div>
  <div class="grid"><label><input type="checkbox" id="crt"> CRT 주사선</label><label><input type="checkbox" id="curve"> 브라운관 테두리</label><label><input type="checkbox" id="skip"> 부팅 건너뛰기</label>
  <label><input type="checkbox" id="instant"> 연결 과정 건너뛰기</label><label><input type="checkbox" id="events"> 돌발 상황 허용</label><label><input type="checkbox" id="music"> 게임 FM 음악</label></div>
  <label>출력 속도<select id="speed"><option value="normal">연출 속도</option><option value="real">실제 전송률 근사</option><option value="fast">즉시 출력</option></select></label></fieldset>
  <fieldset><legend>저장 자료 관리</legend><p id="storeInfo"></p>
  <div class="row"><button id="backup">백업</button><button id="import">불러오기</button><button id="wipe">전체 삭제</button><input type="file" hidden accept=".json"></div>
  <p class="small">백업 대상은 개인 ID와 작업 디스크입니다. 전체 삭제 시 게임 기록도 지워집니다.</p></fieldset><div class="row right"><button id="done">확인</button></div></div>`
  $('#storeInfo',b).textContent=failed||!db?'저장소 사용 불가':stored?'개인 ID   '+stored.id:'광장 별명은 저장되지 않습니다.'
  for(const el of $$('input[type=checkbox]',b)){
    el.checked=opt[el.id]
    el.onchange=()=>{
      opt[el.id]=el.checked;prefs();pc.classList.toggle('crt',opt.crt);pc.classList.toggle('curve',opt.curve)
      if(!opt.modem)Sound.stop()
    }
  }
  $('#volume',b).oninput=e=>{opt.volume=+e.target.value;Sound.volume();prefs()}
  $('#speed',b).value=opt.speed
  $('#speed',b).onchange=e=>{opt.speed=e.target.value;prefs()}
  $('#full',b).onclick=async()=>{try{await(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}catch{notice('전체 화면을 지원하지 않습니다.')}}
  $('#backup',b).onclick=backup;$('#wipe',b).onclick=wipe
  const input=$('[type=file]',b)
  $('#import',b).onclick=()=>input.click()
  input.onchange=()=>restore(input.files[0])
  $('#done',b).onclick=()=>closeWindow(b.parentElement)
}
document.addEventListener('keydown',e=>{
  if(desk.hidden||e.isComposing||!$('#vga').hidden)return
  if(!menu.hidden){
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();menu.hidden=true;focusWin(topWin)}
    else if(['ArrowDown','ArrowUp'].includes(e.key)){
      const list=$$('button',menu),i=list.indexOf(document.activeElement)
      list[(i+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus();e.preventDefault()
    }
    return
  }
  if(!desk.classList.contains('dos')&&e.ctrlKey&&e.key==='Escape'){e.preventDefault();start();return}
  if(e.key==='F2'){e.preventDefault();commate();phonebook();return}
  if(e.key==='Escape'&&topWin&&topWin.key!=='com')closeWindow(topWin)
})
