const DOS=(()=>{
  const box=$('#dos'),log=$('#scroll95'),input=$('input',box),form=$('form',box)
  const games=Arcade.catalog,ids=Object.keys(games),history=[]
  let cwd='C:',idx=0,swap='',free=607
  let manager
  const prompt=()=>cwd+(cwd.length===2?'\\':'')+'>'
  const say=(s,color='#bbb',action)=>{
    const el=document.createElement(action?'button':'span')
    el.textContent=s;el.style.color=color
    if(action)el.onclick=()=>execute(action)
    log.append(el,'\n')
    while(log.childNodes.length>500)log.firstChild.remove()
  }
  function focus(){
    if(box.hidden||topWin||!$('#vga').hidden)return
    if(manager)return manager.refresh()
    $('span',form).textContent=prompt()
    input.focus();$('#console95').scrollTop=1e7
  }
  function catalog(){
    say('  HUMNANBG SOFT    /    1995 겨울호                 [ VGA · FM SOUND ]','#ff5')
    say('  '+'='.repeat(70),'#0aa')
    ids.forEach((id,i)=>say('  '+(i+1)+'.  '+pad(games[id].name,26)+pad(id+'.EXE',17)+games[id].genre,'#5ff',id))
    say('  N   '+pad('달빛전기',26)+pad('DALBIT.EXE',17)+'온라인 RPG · 초승달','#5ff','DALBIT')
    say('  COM  PC통신                    COMMATE.EXE     블루넷','#5ff','COM')
    say('  M    파일 관리                 MDIR.EXE        보기 · 복사 · 이동','#5ff','M')
    say('  SET  환경 설정                 SETUP.EXE       소리 · 화면','#5ff','SETUP')
    say('  '+'='.repeat(70),'#0aa')
    say('  CD \\WORK  작업 디스크  /  HELP 명령어 안내','#5ff','CD \\WORK')
    say('  CD GAMES   →   CD TRADE   →   TRADE.EXE','#aaa')
    say('\n  번호 또는 명령 입력    DIR 파일 목록    HELP 도움말    Enter 통신','#eee')
  }
  function resume(){
    const editor=wins.get('note')
    if(editor?.body.dataset.modified&&closeWindow(editor)===false)return
    if(!tree()[cwd])cwd='C:'
    menu.hidden=true
    for(const w of [...wins.values()])if(w.isConnected)closeWindow(w)
    box.hidden=false;desk.classList.add('dos');focus()
  }
  function boot(){
    resume()
    say('BlueDOS 6.2   Korean Edition     (C) 1995 BlueLine Communications\n')
    say('C:\\>LH HANGUL.COM\nHangul BIOS installed.    16 x 16   [KS]\nC:\\>SET BLASTER=A220 I5 D1 T4\nC:\\>MENU\n')
    catalog();focus()
  }
  function resolve(path){
    path=path.replaceAll('/','\\')
    const device=path.match(/^[A-Z]:/)?.[0]
    const parts=(device||path.startsWith('\\')?[device||cwd.slice(0,2)]:cwd.split('\\'))
    for(const part of path.replace(/^[A-Z]:/,'').split('\\')){
      if(part==='..'){if(parts.length>1)parts.pop()}
      else if(part&&part!=='.')parts.push(part)
    }
    return parts.join('\\')
  }
  function tree(){
    const files={'C:':['DOS','GAMES','COMMATE','AUTOEXEC.BAT','CONFIG.SYS','MENU.BAT','README.TXT'],
      'C:\\DOS':['COMMAND.COM','MDIR.EXE','EDIT.EXE','SETUP.EXE'],'C:\\COMMATE':['COMMATE.EXE','DOWNLOAD'],
      'C:\\COMMATE\\DOWNLOAD':(profile.id?profile:stored||profile).files.map(f=>f.name),
      'C:\\GAMES':[...ids,'DALBIT'],'C:\\GAMES\\DALBIT':['DALBIT.EXE'],'A:':['INSTALL.EXE','DISK1.DAT'],'D:':edition95.deskFiles.map(f=>f[0])}
    for(const id of ids)files['C:\\GAMES\\'+id]=[id+'.EXE','README.TXT','SETUP.EXE','INSTALL.EXE',...(Arcade.saved(id)?[id+'.SAV']:[])]
    WorkDisk.tree(files)
    return files
  }
  function read(file){
    const path=resolve(file),id=path.split('\\')[2]
    if(WorkDisk.get(path))return WorkDisk.get(path).text
    if(path==='C:\\AUTOEXEC.BAT')return '@ECHO OFF\nPATH C:\\DOS;C:\\COMMATE\nLH HANGUL.COM\nSET BLASTER=A220 I5 D1 T4\nMENU'
    if(path==='C:\\CONFIG.SYS')return 'DEVICE=C:\\DOS\\HIMEM.SYS\nDOS=HIGH,UMB\nFILES=30\nBUFFERS=20'
    if(path==='C:\\README.TXT')return 'HUMNANBG SOFT 1995\nCD GAMES → DIR → CD TRADE → TRADE.EXE\nCOM 통신 실행 / D 전화걸기 / 별명 입력 / C 사랑방 / R 공개 대화방'
    if(ids.includes(id)&&path==='C:\\GAMES\\'+id+'\\README.TXT')return games[id].name+'\n'+games[id].help+'\n숫자 행동 선택   F1 도움말   J 기록   M 음악   ESC 저장 후 종료'
    return edition95.deskFiles.find(f=>path==='D:\\'+f[0])?.[2]??(profile.id?profile:stored||profile).files.find(f=>path==='C:\\COMMATE\\DOWNLOAD\\'+f.name.toUpperCase())?.text
  }
  function execute(raw){
    if(manager||topWin||!$('#vga').hidden)return
    const s=raw.trim().toUpperCase()
    input.value=''
    if(s)history.push(raw)
    idx=history.length
    say(prompt()+raw,'#ddd')
    runCommand(s);focus()
  }
  function runCommand(s){
    if(swap){
      if(s==='ESC'){swap='';return say('Installation cancelled.')}
      if(s)return say('Enter 계속 / Esc 취소')
      if(swap==='1'){swap='2';return say('DISK 1  [##########..........]  50%\n두 번째 디스켓을 넣어 주십시오.   [Enter]')}
      swap='';return say('DISK 2  [####################] 100%\n가상 설치 완료. 기존 게임과 저장 파일을 유지합니다.','#5f5')
    }
    const [verb,...rest]=s.replace(/^CD(?=[.\\/])/,'CD ').split(/\s+/),arg=rest.join(' ')
    const cmd=verb.split('\\').pop().replace(/\.(EXE|COM|BAT)$/,'')
    const files=tree()
    if(['COPY','MOVE','REN','RENAME','MD','MKDIR','RD','RMDIR','DEL','ERASE','UNDO'].includes(cmd)){
      const args=arg.match(/"[^"]+"|[^\s"]+/g)?.map(v=>v.replace(/^"|"$/g,''))||[]
      const pair=['COPY','MOVE','REN','RENAME'].includes(cmd)
      if(args.length!==(cmd==='UNDO'?0:pair?2:1))return say('명령 형식을 확인하세요. HELP')
      const path=resolve(args[0]||'')
      if(['RD','RMDIR'].includes(cmd)&&(cwd===path||cwd.startsWith(path+'\\')))return say('현재 디렉터리입니다.')
      const dest=pair?(['REN','RENAME'].includes(cmd)?WorkDisk.parent(path)+'\\'+args[1]:resolve(args[1])):''
      const err=WorkDisk.edit(cmd,path,dest,pair?read(path):null)
      return say(err||'완료',err?'#f88':'#5f5')
    }
    if(verb.includes('\\')&&!files[resolve(verb).split('\\').slice(0,-1).join('\\')]?.some(f=>f===cmd+'.EXE'||f===cmd+'.BAT'))return say('Bad command or file name')
    if(cmd==='M'||cmd==='MDIR'){
      const start=arg?resolve(arg):cwd
      if(!files[start])return say('Invalid directory')
      manager=openManager95(box,start,tree,read,(path,command)=>{
        manager=null;cwd=path
        if(command)execute(command)
        else focus()
      })
      return
    }
    if(['N','NARU','DALBIT','달빛전기'].includes(cmd))return location.assign('naru/public/')
    const id=cmd==='2'?'TRADE':ids[Number(cmd)-1]||cmd
    if(ids.includes(id)){
      if(free<580)return say('Not enough conventional memory. 580 KB required.\nCLEAN 명령으로 상주 프로그램을 내린 후 다시 실행하세요.','#f55')
      return Arcade.launch(id)
    }
    if(cmd==='CD'||cmd==='CHDIR'||/^[ACD]:$/.test(cmd)){
      const path=resolve(cmd.endsWith(':')?cmd:arg)
      if(!files[path])return say('Invalid directory')
      cwd=path;return
    }
    if(cmd==='DIR'){
      const path=resolve(arg),rows=files[path]
      if(!rows)return say('File not found')
      say(' Directory of '+path+(path.length===2?'\\':'')+'\n')
      for(const f of rows){
        const folder=files[path+'\\'+f],launch=WorkDisk.get(path+'\\'+f)?'EDIT '+path+'\\'+f:folder?'CD '+path+'\\'+f:/\.(TXT|HTM|C)$/i.test(f)?'TYPE '+path+'\\'+f:/\.EXE$/i.test(f)?f:null
        say(' '+pad(f,24)+(folder?'<DIR>    ':'         ')+'12-16-95   9:15p',launch?'#5ff':'#aaa',launch)
      }
      return say('        '+rows.length+' item(s)')
    }
    if(cmd==='EDIT'&&arg&&resolve(arg).startsWith(WorkDisk.root+'\\')){
      const path=resolve(arg)
      if(!WorkDisk.dir(WorkDisk.parent(path))||WorkDisk.dir(path))return say('Invalid directory')
      return note({name:WorkDisk.leaf(path),path,text:read(arg)||''})
    }
    if(cmd==='TYPE'||cmd==='EDIT'&&arg){const text=read(arg);if(cmd==='EDIT'&&text!=null)return note({name:arg.split('\\').pop(),text});return say(text??'File not found')}
    if(cmd==='CLS')return log.replaceChildren()
    if(cmd==='HELP'||cmd==='?')return say('M 또는 MDIR [경로]   파일 관리   F1 도움말   F10 종료\nCD \\WORK  →  MD MEMO  →  EDIT NOTE.TXT  →  COPY NOTE.TXT MEMO\nMOVE 원본 대상   REN 원본 새이름   DEL 파일   UNDO 삭제 복원   RD 빈폴더\nDIR   CD   CD..   CD\\   TYPE   EDIT   CLS   DATE   TIME   VER   MEM\nGAMES 게임 목록   COM 통신   SETUP 설정   WIN 그래픽 모드   EXIT 재부팅\nINSTALL 디스켓 설치 체험   TSR 메모리 부족 체험   CLEAN 메모리 정리\nD: 부록   C: 하드   ↑↓ 명령 기록   Tab 자동완성\n예) CD GAMES  →  CD TRADE  →  TYPE README.TXT  →  TRADE.EXE')
    if(['MENU','GAME','GAMES'].includes(cmd))return catalog()
    if(['','COM','COMMATE','4','BLUE'].includes(cmd))return commate()
    if(['SET','SETUP','5'].includes(cmd))return settings()
    if(cmd==='EDIT')return note()
    if(cmd==='WIN'){desk.classList.remove('dos');box.hidden=true;$('#icons button').focus();return}
    if(cmd==='EXIT'||cmd==='REBOOT')return powerOff()
    if(cmd==='INSTALL'){swap='1';return say('HUMNANBG SOFT   A: → C:\\GAMES    [설치 체험]\n첫 번째 디스켓을 넣어 주십시오.   [Enter]   취소 [Esc]')}
    if(cmd==='VER')return say('BlueDOS Version 6.20')
    if(cmd==='TIME'||cmd==='DATE')return say(stamp())
    if(cmd==='TSR')free=519
    if(cmd==='CLEAN')free=607
    if(['MEM','TSR','CLEAN'].includes(cmd))return say(' 640 KB conventional memory    '+free+' KB available\n  16 MB total memory')
    say('Bad command or file name   /   HELP 명령 목록')
  }
  form.onsubmit=e=>{e.preventDefault();execute(input.value)}
  input.onkeydown=e=>{
    if(e.isComposing)return
    if(['ArrowUp','ArrowDown'].includes(e.key)){
      idx=Math.max(0,Math.min(history.length,idx+(e.key==='ArrowUp'?-1:1)))
      input.value=history[idx]||''
    }else if(e.key==='Tab'){
      const parts=input.value.toUpperCase().split(' '),last=parts.pop()
      input.value=[...parts,tree()[cwd].find(f=>f.startsWith(last))||last].join(' ')
    }else if(e.key==='Escape'){if(swap)execute('ESC');else input.value=''}
    else return
    e.preventDefault()
  }
  box.onclick=e=>{if(!manager&&!e.target.closest('button')&&!getSelection().toString())focus()}
  if($('#power').hidden){
    for(const event of ['pointerdown','keydown'])document.addEventListener(event,Sound.enable,{once:true})
    WorkDisk.loaded.then(desktop)
  }
  return {boot,resume,focus}
})()
