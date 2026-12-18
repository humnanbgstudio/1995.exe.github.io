function identity95(op,request,onMember,onClose){
    const $=(selector,root=document)=>root.querySelector(selector)
    const dialog=document.createElement('dialog')
    dialog.id='plazaDialog'
    const joining=op==='join'
    const openSignup=joining&&document.body.dataset.signup==='open'
    const [title,key,help]={
      join:['신규 가입','가입권','한글·영문·숫자·밑줄 1~12자. 별명과 통신번호가 저장됩니다.'],
      login:['회원 로그인','로그인 코드','가입할 때 보관한 로그인 코드를 입력하세요.'],
      recover:['계정 복구','복구 코드','기존 코드와 모든 기기의 접속이 해제되고 새 코드가 발급됩니다.']
    }[op]
    dialog.innerHTML='<div>블루넷  /  '+title+'</div><p>'+help+'</p>'+
      (joining?'<p id="privacy95"><strong>※ 개인정보를 입력하지 마세요!</strong><br>별명은 다른 회원에게 보입니다. 실명·전화번호·생년월일·이메일·주소는 쓰지 마세요.</p>':'')+
      '<form autocomplete="off"><label>별명<input required maxlength="12" name="nick" spellcheck="false"'+
      (joining?' aria-describedby="privacy95" placeholder="예) 파란달, 소나기95"':'')+'></label>'+
      (openSignup?'':'<label>'+key+'<input name="key" required type="password" autocomplete="off" maxlength="64"></label>')+
      '<p role="alert"></p><button>'+title+'</button> <button type="button">취소</button></form>'
    document.body.append(dialog)
    let busy=false
    dialog.onkeydown=e=>e.stopPropagation()
    dialog.oncancel=e=>{if(busy)e.preventDefault()}
    dialog.onclose=()=>{dialog.remove();onClose()}
    $('button[type=button]',dialog).onclick=()=>dialog.close()
    const fields=$('form',dialog)
    fields.onsubmit=async e=>{
      e.preventDefault()
      if(busy)return
      busy=true
      for(const b of fields.querySelectorAll('button'))b.disabled=true
      try{
        const data=await request(op,Object.fromEntries(new FormData(fields)))
        onMember(data.member)
        if(!data.login){busy=false;return dialog.close()}
        dialog.innerHTML='<div>블루넷  /  회원 코드 발급</div>'+
          '<p>두 코드는 지금만 표시됩니다. 각각 안전한 곳에 보관하세요.</p>'+
          '<label>로그인 코드<input readonly></label><label>복구 코드<input readonly></label>'+
          '<p>코드를 모두 잃으면 계정을 복구할 수 없습니다.</p><button>코드를 보관했습니다</button>'
        const codes=dialog.querySelectorAll('input')
        codes[0].value=data.login;codes[1].value=data.recovery
        for(const input of codes)input.onclick=()=>input.select()
        $('button',dialog).onclick=()=>dialog.close()
        codes[0].focus()
      }catch(err){
        busy=false
        for(const b of fields.querySelectorAll('button'))b.disabled=false
        $('[role=alert]',dialog).textContent=err.message
      }
    }
    dialog.showModal()
  }
