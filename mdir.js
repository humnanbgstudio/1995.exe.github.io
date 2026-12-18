// File shell over BlueDOS. Only WorkDisk accepts changes.
function openManager95(box,start,tree,read,leave){
  const disk=WorkDisk, panes=[start,start===disk.root?'C:':disk.root].map(path=>({path,pos:0,rows:[]}))
  const screen=document.createElement('section')
  screen.id='mdir';screen.tabIndex=0
  screen.innerHTML='<div class="mdTop"><b> Mdir · 파일 관리 </b><nav></nav><span>BlueDOS 6.20 </span></div><div class="mdPanels"></div><div class="mdInfo"></div><div class="mdMessage"></div><nav class="mdKeys"></nav>'
  box.append(screen)
  $('#console95').hidden=true
  let active=0,modal=null
  const current=()=>panes[active], item=()=>current().rows[current().pos]
  const pathLabel=p=>p.length===2?p+'\\':p
  const message=s=>$('.mdMessage',screen).textContent=s
  function refresh(msg=''){
    const files=tree()
    const panels=$('.mdPanels',screen)
    panels.replaceChildren()
    panes.forEach((p,i)=>{
      if(!files[p.path])p.path='C:'
      const panel=document.createElement('div')
      panel.className='mdPanel'+(i===active?' mdActive':'')
      panels.append(panel)
      const title=button(pathLabel(p.path),()=>{active=i;refresh()},panel)
      title.title=title.textContent
      const list=document.createElement('div')
      panel.append(list)
      p.rows=files[p.path].map(name=>{
        const path=p.path+'\\'+name.toUpperCase()
        return {name,path,dir:!!files[path]}
      }).sort((a,b)=>b.dir-a.dir||a.name.localeCompare(b.name,'ko'))
      if(p.path.length>2)p.rows.unshift({name:'..',path:disk.parent(p.path),dir:true})
      if(p.select){
        p.pos=p.rows.findIndex(r=>r.path===p.select)
        delete p.select
      }
      p.pos=Math.max(0,Math.min(p.rows.length-1,p.pos))
      const first=Math.floor(p.pos/18)*18
      p.rows.slice(first,first+18).forEach((r,j)=>{
        const row=button(r.name,()=>{
          if(i===active&&p.pos===first+j)return action('Enter')
          active=i;p.pos=first+j;refresh()
        },list)
        row.title=r.name
        row.className=r.dir?'mdDir':/\.(EXE|COM|BAT)$/i.test(r.name)?'mdExe':''
        if(p.pos===first+j)row.classList.add('mdPick')
        const kind=document.createElement('span')
        const content=r.dir?null:read(r.path)
        kind.textContent=r.dir?r.name==='..'?'〈상위〉':'〈DIR〉':content==null?'':new Blob([content]).size.toLocaleString('en-US')+' B'
        row.prepend(kind)
      })
      const foot=document.createElement('div')
      foot.textContent=(disk.dir(p.path)?'쓰기 가능':'읽기 전용')+'     '+(p.pos+1)+' / '+p.rows.length
      panel.append(foot)
    })
    $('.mdInfo',screen).textContent='► '+(item()?.path||current().path)
    message(msg||'Tab 창 전환   Enter 열기   BS 상위   N 새 문서   R 이름 변경   U 복원')
    screen.focus()
  }
  function go(path){
    const p=current(),old=p.path
    p.path=path;p.pos=0;refresh()
    const idx=p.rows.findIndex(r=>r.path===old)
    if(idx>=0){p.pos=idx;refresh()}
  }
  function dialog(title,value,apply){
    modal=document.createElement('div')
    modal.className='mdDialog'
    screen.append(modal)
    const caption=document.createElement('div')
    caption.textContent=title
    modal.append(caption)
    const field=document.createElement(apply?'input':'pre')
    if(apply){field.value=value;field.maxLength=120;field.setAttribute('aria-label',title)}
    else {field.textContent=value;field.tabIndex=0}
    modal.append(field)
    function close(ok){
      if(!modal)return
      modal.remove();modal=null
      refresh(ok&&apply?apply(field.value.trim().toUpperCase()):'')
    }
    if(apply)button(' 확인 ',()=>close(true),modal)
    button(apply?' 취소 ':' Esc 닫기 ',()=>close(false),modal)
    modal.onkeydown=e=>{
      e.stopPropagation()
      if(e.isComposing)return
      if(e.key==='Escape'||(e.key==='Enter'&&e.target===field)){
        e.preventDefault();close(e.key==='Enter')
      }else if(e.key==='Tab'){
        e.preventDefault()
        const controls=[field,...modal.querySelectorAll('button')]
        controls[(controls.indexOf(e.target)+(e.shiftKey?-1:1)+controls.length)%controls.length].focus()
      }
    }
    field.focus()
    if(apply)field.select()
  }
  function action(k){
    if(modal)return
    const p=current(),r=item(),other=panes[1-active]
    const move={ArrowUp:-1,ArrowDown:1,PageUp:-18,PageDown:18,Home:-p.pos,End:p.rows.length}
    if(Object.hasOwn(move,k)){p.pos+=move[k];return refresh()}
    if(['Tab','ArrowLeft','ArrowRight'].includes(k)){
      active=k==='Tab'?1-active:Number(k==='ArrowRight');return refresh()
    }
    if(k==='Backspace')return p.path.length>2&&go(disk.parent(p.path))
    if(k==='Escape'||k==='F10')return quit()
    if(k==='F1')return dialog('Mdir  /  조작 안내',[
      '↑ ↓ 이동   PgUp PgDn 쪽 이동   Home End 처음과 끝',
      'Tab 또는 ← → 창 전환   Enter 열기   Backspace 상위',
      '마우스로 선택한 항목을 한 번 더 누르면 엽니다.',
      'A C D 드라이브   W 작업 폴더   N 새 문서',
      'F3 보기   F4 편집   F5 복사   F6 이동   R 이름 변경',
      'F7 폴더 만들기   F8 삭제   U 마지막 파일 복원',
      '복사·이동할 때 반대편 폴더가 기본 목적지입니다.',
      'C:\\WORK 안에서만 저장합니다. 빈 폴더 삭제는 복원 불가.',
      'Esc 또는 F10 현재 폴더에서 DOS로 돌아갑니다.'
    ].join('\n'))
    if(['a','c','d','w'].includes(k))return go(k==='w'?disk.root:k.toUpperCase()+':')
    if(k==='u')return refresh(disk.edit('UNDO')||'마지막으로 삭제한 파일을 복원했습니다.')
    if(k==='F7'||k==='n'||k==='r'){
      if(!disk.dir(p.path))return message('C:\\WORK에서만 가능합니다. W 키로 이동하세요.')
      if(k==='r'&&!disk.get(r?.path))return message('이름을 바꿀 파일을 선택하세요.')
      return dialog(k==='r'?'이름 변경':k==='n'?'새 문서':'새 폴더',k==='r'?r.name:'',name=>{
        if(!name||/[\\/]/.test(name))return '이름을 확인하세요.'
        const dest=p.path+'\\'+name
        if(k==='F7')return disk.edit('MD',dest)||'폴더를 만들었습니다.'
        if(k==='r'){
          if(disk.dir(dest))return '같은 이름의 폴더가 있습니다.'
          const error=disk.edit('REN',r.path,dest,read(r.path))
          if(!error)p.select=dest
          return error||'이름을 변경했습니다.'
        }
        const err=disk.put(dest,'')
        if(err)return err
        p.select=dest
        return '문서를 만들었습니다. F4로 편집하세요.'
      })
    }
    if(!r)return
    if(k==='Enter'&&r.dir)return go(r.path)
    if(k==='F8'||k==='Delete'){
      if(r.name==='..'||!disk.dir(p.path))return message('작업 폴더 안에서만 삭제할 수 있습니다.')
      return dialog(r.name+(r.dir?' 빈 폴더 영구 삭제':' 휴지통으로 이동')+'  (Y/N)','N',
        answer=>answer==='Y'?disk.edit(r.dir?'RD':'DEL',r.path)||'삭제했습니다.':'취소했습니다.')
    }
    if(r.dir)return message('파일을 선택하세요.')
    const text=read(r.path)
    if(k==='Enter'&&text==null&&['COMMATE.EXE','EDIT.EXE','SETUP.EXE','INSTALL.EXE','MENU.BAT','TRADE.EXE'].includes(r.name))return quit(r.name)
    if(text==null)return message('열 수 없는 파일입니다.')
    if(k==='Enter'||k==='F3')return dialog(r.name,text)
    if(k==='F4'){
      if(!disk.get(r.path))return message('먼저 F5로 작업 폴더에 복사하세요.')
      return note({name:r.name,path:r.path,text})
    }
    if(k==='F5'||k==='F6'){
      if(k==='F6'&&!disk.get(r.path))return message('읽기 전용입니다. F5로 복사하세요.')
      return dialog(r.name+(k==='F5'?' 복사':' 이동')+' → 대상 폴더 또는 파일',other.path,dest=>
        disk.edit(k==='F5'?'COPY':'MOVE',r.path,dest,text)||'완료했습니다.')
    }
  }
  function quit(cmd){
    screen.remove();$('#console95').hidden=false;leave(current().path,cmd)
  }
  for(const key of ['a','c','d','w'])button(key==='w'?'W 작업':key.toUpperCase()+':',()=>action(key),$('nav',screen))
  for(const [key,label] of Object.entries({F1:'도움',F3:'보기',F4:'편집',F5:'복사',F6:'이동',F7:'폴더',F8:'삭제',F10:'종료'})){
    button(key+' '+label,()=>action(key),$('.mdKeys',screen))
  }
  screen.onkeydown=e=>{
    if(e.isComposing||e.metaKey||e.ctrlKey||e.altKey)return
    e.stopPropagation();e.preventDefault()
    action(e.key.length===1?e.key.toLowerCase():e.key)
  }
  return {refresh}
}
