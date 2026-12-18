// Public boards use the same short-lived guest identity as the chat lobby.
function publicBoards95(api,exit){
  let version=0,view='',board=0,boards=[],page=1,pages=1,query='',posts=[],article
  const fit=(s,n)=>{
    if(width(s)<=n)return pad(s,n)
    let value=''
    for(const c of s){if(width(value+c)>n-2)break;value+=c}
    return pad(value+'..',n)
  }
  const date=t=>new Date(t*1000+9*3600000).toISOString().slice(2,10).replaceAll('-','/')
  const nav=(...items)=>[items.map(([k,name])=>'   '+k+' '+name),'cyan',items.map(([k])=>k)]
  const name=()=>boards[board-1].name+(board>2?' 동호회':'')
  const print=rows=>draw(rows,'게시판 >>',false)
  function cancel(){
    ++version
    $('#post95')?.remove()
  }
  async function load(action,args,render){
    const ticket=++version
    try{
      const result=await api('boards',{action,board:String(board),...args})
      if(ticket===version)render(result)
    }catch(e){if(ticket===version)error95(e.message)}
  }
  function index(direct=0){
    view='index'
    print([...head('게시판 안내'),'    목록을 불러오고 있습니다.'])
    load('index',{},data=>{
      boards=data.boards
      if(direct)return select(direct)
      print([...head('게시판 안내'),
        ['    번호    게시판                        등록 글 수','stripe'],
        ...boards.map(({name,count},i)=>['    '+pad(String(i+1),8)+pad(name+(i>1?' 동호회':''),30)+String(count).padStart(5)+' 건',i<2?'yellow':'cyan',i+1]),
        foot,'    번호 입력 또는 마우스 클릭으로 게시판에 들어갑니다.',
        nav(['L','새로 고침'],['M','광장'])])
    })
  }
  function select(n){
    if(!boards[n-1])return error95('게시판 번호를 확인하세요.')
    board=n;query='';list(1)
  }
  function list(n=page){
    view='list';posts=[]
    load('list',{page:String(n),query},data=>{
      ;({posts,page,pages}=data)
      print([...head(name()+'  /  '+data.count+'건'),
        ...(query?[['   검색  '+query,'yellow']]:[]),
        ['  번호    글쓴이           날짜       조회    제목','stripe'],foot,
        ...posts.map(p=>['  '+pad(p.id,8)+fit(p.nick,17)+date(p.created)+'  '+String(p.hits).padStart(5)+'    '+fit(p.title,32),'cyan',p.id]),
        ...(!posts.length?['',[center(query?'검색 결과가 없습니다.':'아직 등록된 글이 없습니다.'),'yellow'],'']:[]),
        foot,'   '+page+' / '+pages+'쪽     S 검색어    S 전체보기    번호로 읽기',
        nav(['W','글쓰기'],['L','새로 고침'],['B','앞쪽'],['N','다음'],['P','목록'])])
    })
  }
  function read(id){
    load('read',{id:String(id)},p=>{
      article=p;view='read'
      print([...head(name()+'  /  '+p.id+'번'),['  '+p.title,'yellow'],
        '  '+p.nick+'     '+date(p.created)+'     조회 '+p.hits,foot,'',p.body,'',foot,
        nav(['R','답글 쓰기'],...(p.mine?[['D','삭제']]:[]),['P','목록'])])
      screen95().scrollTop=0
    })
  }
  function write(reply=false){
    if($('#post95'))return
    const dialog=document.createElement('dialog')
    dialog.id='post95'
    dialog.innerHTML='<form><div>블루넷　/　공개 게시판 글쓰기</div>'+
      '<label>제목 <input name="title" maxlength="60" required autocomplete="off"></label>'+
      '<label>본문 <textarea name="body" rows="7" required maxlength="2000"></textarea></label>'+
      '<p>실명이나 연락처를 쓰지 마세요. 별명과 글은 접속 종료 후에도 공개됩니다. 삭제는 이번 접속에서만 가능합니다.</p>'+
      '<span role="alert"></span><button>등록 (Ctrl+Enter)</button> <button type="button">취소</button></form>'
    document.body.append(dialog)
    const form=$('form',dialog),save=$('button',form),title=form.elements.title,body=form.elements.body
    if(reply)title.value=('Re: '+article.title).slice(0,60)
    const request=crypto.randomUUID()
    dialog.onclose=()=>{dialog.remove();$('#cmd')?.focus()}
    dialog.oncancel=e=>{if(save.disabled)e.preventDefault()}
    $('button[type=button]',form).onclick=()=>{if(!save.disabled)dialog.close()}
    dialog.onkeydown=e=>{
      e.stopPropagation()
      if(!e.isComposing&&e.key==='Enter'&&(e.ctrlKey||e.metaKey)){
        e.preventDefault();form.requestSubmit()
      }
    }
    form.onsubmit=async e=>{
      e.preventDefault()
      if(save.disabled)return
      save.disabled=true
      try{
        await api('boards',{action:'write',board:String(board),title:title.value,body:body.value,request})
        if(!dialog.isConnected)return
        dialog.close();query='';list(1)
      }catch(err){save.disabled=false;$('[role=alert]',form).textContent=err.message}
    }
    dialog.showModal();(reply?body:title).focus()
  }
  function back(){
    if(view==='read')list()
    else if(view==='list')index()
    else exit()
  }
  function command(key,raw){
    if(key==='M')return exit()
    if(key==='P')return back()
    if(view==='index'){
      if(key==='L')return index()
      if(/^\d+$/.test(key))return select(Number(key))
    }else if(view==='list'){
      if(key==='W'||key==='쓰기')return write()
      if(key==='L')return list()
      if(key==='B'||key==='N')return list(Math.min(pages,Math.max(1,page+(key==='N'?1:-1))))
      if(/^S( |$)/.test(key)){query=raw.slice(1).trim().slice(0,40);return list(1)}
      if(posts.some(p=>String(p.id)===key))return read(key)
    }else if(view==='read'){
      if(key==='R')return write(true)
      if(key==='D'&&article.mine&&confirm('이 글을 삭제할까요?')){
        return load('delete',{id:String(article.id)},()=>list())
      }
    }
    error95('화면에 있는 번호나 명령을 입력하세요.')
  }
  return {index,command,back,cancel}
}
