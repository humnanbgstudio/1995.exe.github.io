const form=document.querySelector('#account'),notice=form.querySelector('output')
let choosingLook=false
let accountAction='',submitting=false
function openAccount(action){
 accountAction=action
 const find=action==='find',signup=action==='signup'
 let saved=''
 try{saved=localStorage.getItem('naruLogin')||''}catch{}
 form.reset()
 form.hidden=false
 notice.textContent=''
 form.querySelector('h2').textContent=find?'계정 찾기':signup?'회원 가입':'로그인'
 form.querySelector('p').textContent=find?
 (saved?'이 브라우저에 저장된 아이디입니다.':'이 브라우저에 저장한 아이디가 없습니다.')+' 비밀번호 재설정은 지원하지 않습니다.':
 signup?'실명과 이메일은 쓰지 마세요. 비밀번호를 잊으면 재설정할 수 없습니다.':'게임 전용 아이디와 비밀번호를 입력하세요.'
 if(!solo&&!find)form.querySelector('p').textContent=signup?'초승달 서버에 새 계정을 만듭니다. 실명·이메일과 다른 서비스 비밀번호는 쓰지 마세요. 비밀번호는 재설정할 수 없습니다.':'초승달 서버 계정으로 로그인하세요. 이전 1인용 계정은 별도입니다.'
 if(solo&&!find)form.querySelector('p').textContent='이 브라우저에만 저장됩니다. 실명과 다른 곳에서 쓰는 비밀번호는 입력하지 마세요.'
 const field=form.elements.login
 field.value=signup?'':saved
 field.readOnly=find
 field.hidden=find&&!saved
 field.placeholder='아이디 · 한글, 영문, 숫자, _  3~18자'
 field.maxLength=18
 field.autocomplete='username'
 form.elements.password.hidden=form.querySelector('label').hidden=find
 form.querySelector('label').style.display=find?'none':'block'
 form.elements.remember.checked=!!field.value
 form.elements.password.required=!find
 form.elements.password.placeholder='비밀번호 · 8자 이상'
 form.elements.password.autocomplete=signup?'new-password':'current-password'
 const submit=form.querySelector('button[type=submit]')
 submit.textContent=signup?'가입하고 입장':'로그인'
 if(find)submit.focus()
 else if(field.value)form.elements.password.focus()
 else field.focus()
}
function closeAccount(){
 if(submitting)return
 form.reset();form.hidden=true
}
form.querySelector('#cancel').onclick=closeAccount
form.onsubmit=async e=>{
 e.preventDefault()
 if(submitting)return
 if(accountAction==='find'){openAccount('login');return}
 submitting=true
 notice.textContent=solo?'게임 준비 중 · 처음에는 조금 걸릴 수 있어요.':'확인 중…'
 try{
 const login=form.elements.login.value.trim()
 const data=await accountRequest({a:accountAction,login,password:form.elements.password.value})
 if(data.error){notice.textContent=data.error;return}
 try{
 if(form.elements.remember.checked)localStorage.setItem('naruLogin',login)
 else localStorage.removeItem('naruLogin')
 }catch{}
 form.reset();form.hidden=true
 if(data.look==null)villager.begin()
 else startCharacter(data.look)
 }catch(err){notice.textContent=err.name==='TimeoutError'?'응답 시간이 초과됐습니다. 가입을 시도했다면 먼저 로그인해 보세요.':solo?'게임을 열 수 없어요. 인터넷 연결과 브라우저 저장 권한을 확인하세요.':'서버에 연결하지 못했습니다. 다시 시도하세요.'}
 finally{submitting=false}
}
async function accountRequest(data){
 if(solo)return solo.account(data)
 const slow=setTimeout(()=>{if(submitting&&!form.hidden)notice.textContent='서버 응답 대기 중 · 잠시만 기다려 주세요.'},3500)
 try{
 const res=await fetch('account',{signal:AbortSignal.timeout(18000),method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(res.status===429)return {error:'요청이 많습니다. 잠시 후 다시 시도하세요.'}
 return await res.json()
 }finally{clearTimeout(slow)}
}
let lookMessage=''
async function enterGame(){
 if(!choosingLook||submitting)return
 const name=nickname.value.trim()
 if(!/^[가-힣a-zA-Z0-9]{0,7}$/.test(name)){lookMessage='별명은 한글, 영문, 숫자만 가능합니다.';return}
 submitting=true;lookMessage='선택을 저장하고 있어요…'
 try{
  const data=await accountRequest({a:'choose',look:villager.selected,design:{...draft,name}})
  if(data.authRequired)return location.reload()
  if(!data.ok)throw Error()
  startCharacter(data.look)
 }catch{lookMessage='저장하지 못했어요. Enter로 다시 시도하세요.'}
 finally{submitting=false}
}
function startCharacter(look){
 nickname.hidden=true;villager.restore(look)
 choosingLook=false;titleOpen=false;buttons=[];document.body.classList.remove('intro');poll()
}
let loggingOut=false
async function logout(){
 if(loggingOut)return
 loggingOut=true;held='';routeWalk=null;queue=[]
 try{await accountRequest({a:'logout'});location.reload()}
 catch{loggingOut=false;add('로그아웃 실패 · 연결을 확인해 주세요.')}
}
