// Static hosting uses the same world as the multiplayer server, with browser-local profiles.
const solo=document.body.dataset.mode==='solo'?(()=>{
 let worker,ready,profile,key,initial
 function load(){
  if(!ready)ready=new Promise((resolve,reject)=>{
   worker=new Worker('solo-worker.js?v=865')
   worker.onerror=reject
   worker.onmessage=e=>e.data==='ready'?resolve():reject(Error('runtime'))
  }).catch(e=>{worker?.terminate();ready=null;throw e})
  return ready
 }
 async function verifier(password,salt){
  const encode=t=>new TextEncoder().encode(t)
  const material=await crypto.subtle.importKey('raw',encode(password),'PBKDF2',false,['deriveBits'])
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:encode(salt),iterations:600000,hash:'SHA-256'},material,256)
  return btoa(String.fromCharCode(...new Uint8Array(bits)))
 }
 async function account(d){
  if(d.a==='logout'){worker?.terminate();return {ok:true}}
  if(d.a==='choose'){
   if(!profile||![0,1,2].includes(d.look))return {authRequired:true}
   return navigator.locks.request(key,()=>{
    profile=JSON.parse(localStorage.getItem(key))
    if(profile.look==null){
     profile.look=d.look;profile.design=d.design
     localStorage.setItem(key,JSON.stringify(profile))
    }
    return {ok:true,look:profile.look}
   })
  }
  const login=d.login.toLowerCase()
  if(!/^[가-힣a-z0-9_]{3,18}$/.test(login))return {error:'아이디는 한글·영문·숫자·밑줄 3~18자입니다.'}
  key='naru.solo.v1.'+login
  await load()
  return navigator.locks.request(key,async()=>{
   const existing=JSON.parse(localStorage.getItem(key))
   if(d.a==='signup'){
    if(existing)return {error:'이미 사용 중인 아이디입니다.'}
    const salt=crypto.randomUUID()
    profile={salt,check:await verifier(d.password,salt),look:null}
    localStorage.setItem(key,JSON.stringify(profile))
   }else{
    if(!existing||await verifier(d.password,existing.salt)!==existing.check)return {error:'아이디 또는 비밀번호를 확인하세요.'}
    profile=existing
   }
   initial=localStorage.getItem(key+'.save')
   if(initial&&!JSON.parse(initial).version&&!localStorage.getItem(key+'.save.v04')){
    localStorage.setItem(key+'.save.v04',initial)
   }
   return {ok:true,look:profile.look}
  })
 }
 function play(action){
  return new Promise((resolve,reject)=>{
   worker.onerror=reject
   worker.onmessage=({data})=>{
    if(!data)return reject(Error('world'))
    const [state,snapshot]=data
    try{
     if(snapshot!==null)localStorage.setItem(key+'.save',snapshot)
     resolve(state)
    }catch(error){reject(error)}
   }
   worker.postMessage({action,look:profile.look,design:profile.design,initial})
   initial=undefined
  })
 }
 return {account,play}
})():null
