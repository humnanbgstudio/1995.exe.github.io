'use strict'
const $=(selector,root=document)=>root.querySelector(selector)
const $$=(selector,root=document)=>Array.from(root.querySelectorAll(selector))
const namespace='blueline.1995.v1'
const defaults={volume:32,music:true,modem:true,rate:28800,port:'COM1',skip:false,instant:false,crt:false,curve:false,events:false,speed:'normal',auto:false,retries:0,init:'AT&F',number:'01495',seen:false}
let opt={...defaults}
try{Object.assign(opt,JSON.parse(localStorage.getItem(namespace)||'{}'))}catch{}
function prefs(){try{localStorage.setItem(namespace,JSON.stringify(opt))}catch{}}
const blank=id=>({id,mail:[],posts:[],clubs:[],friends:[],memory:[],logs:[],files:[],extra:[],draft:'',usage:[],last:'',wins:0,log:false,clock:0})
let profile=blank(''),stored=null,db,failed=false
const ready=new Promise(resolve=>{
  try{
    const request=indexedDB.open(namespace,1)
    request.onupgradeneeded=()=>request.result.createObjectStore('disk')
    request.onerror=request.onblocked=()=>resolve()
    request.onsuccess=()=>{
      db=request.result
      const read=db.transaction('disk').objectStore('disk').get('personal')
      read.onsuccess=()=>{stored=read.result||null;resolve()}
      read.onerror=resolve
    }
  }catch{resolve()}
})
function commit(value,work){
  if(!db)return
  const tx=db.transaction('disk','readwrite'),disk=tx.objectStore('disk')
  const before=stored
  if(value)disk.put(value,'personal')
  else if(work)disk.delete('personal')
  else disk.clear()
  if(work)disk.put(work,'work')
  tx.commit?.()
  stored=value
  return new Promise(resolve=>{
    tx.onabort=()=>{if(stored===value)stored=before;failed=true;notice('저장 실패. 저장 공간을 확인하고 백업하십시오.');resolve(false)}
    tx.oncomplete=()=>resolve(true)
  })
}
function save(){if(profile.id&&profile.id!=='GUEST')return commit(profile)}
const validId=s=>typeof s==='string'&&/^[A-Z][A-Z0-9_]{2,11}$/.test(s)&&s!=='GUEST'
function validate(v){
  if(!v||!validId(v.id))throw Error()
  const schema={mail:['from to title body date','due','read'],posts:['author board title body date','hits'],memory:['id text','level'],files:['name text','size'],usage:['date','sec']}
  const out=blank(v.id)
  for(const key of Object.keys(out)){
    const a=v[key]
    if(Array.isArray(out[key])){
      if(!Array.isArray(a)||a.length>5000)throw Error()
      out[key]=a.map(entry=>{
        if(schema[key]){
          const [strings,numbers='',flags='']=schema[key],row={}
          for(const k of strings.split(' ')){
            if(typeof entry[k]!=='string'||entry[k].length>100000)throw Error()
            row[k]=entry[k]
          }
          if(numbers){
            if(!Number.isSafeInteger(entry[numbers])||entry[numbers]<0)throw Error()
            row[numbers]=entry[numbers]
          }
          if(flags)row[flags]=!!entry[flags]
          return row
        }
        if(typeof entry!=='string'||entry.length>1000)throw Error()
        return entry
      })
    }else{
      if(typeof a!==typeof out[key]||typeof a==='number'&&(!Number.isSafeInteger(a)||a<0))throw Error()
      out[key]=a
    }
  }
  if(out.clock>315360000)throw Error()
  return out
}
function backup(){
  const work=WorkDisk.data
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify({version:2,data:stored,work})],{type:'application/json'}))
  link.download='BlueNet-1995.json'
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500)
}
async function restore(file){
  if(!file)return
  if(profile.id||line!=='off')return notice('접속을 종료한 후 불러오십시오.')
  try{
    if(!db||file.size>64*1024*1024)throw Error()
    const parsed=JSON.parse(await file.text())
    if(![1,2].includes(parsed.version))throw Error()
    const work=parsed.version===2?WorkDisk.validate(parsed.work):undefined
    const value=work&&parsed.data===null?stored:validate(parsed.data)
    const scope=work?(parsed.data?'개인 ID와 작업 디스크':'작업 디스크'):'개인 ID'
    if(line==='off'&&confirm(scope+' 자료를 백업 내용으로 교체할까요?')){
      if(!await commit(value,work))throw Error()
      location.reload()
    }
  }catch{notice('백업 형식 또는 저장 공간을 확인하십시오.')}
}
async function wipe(){
  if(!confirm('1995.exe의 모든 ID, 파일, 기록, 환경 설정을 삭제할까요?'))return
  hangup();profile=blank('')
  if(db&&!await commit(null))return notice('저장소를 지우지 못했습니다.')
  try{localStorage.removeItem(namespace);Arcade.clear()}catch{}
  location.reload()
}
function addFile(name,text,size=text.length){
  profile.files.unshift({name,text,size});save()
  notice('C:\\COMMATE\\DOWNLOAD\\'+name+' 저장 완료'+(profile.id==='GUEST'?' (임시)':''))
  if(wins.has('pc'))openApp('pc')
}
