// DOS and the graphical shell share one local working drive, separate from guest sessions.
const WorkDisk=(()=>{
  const root='C:\\WORK',parent=p=>p.slice(0,p.lastIndexOf('\\')),leaf=p=>p.slice(p.lastIndexOf('\\')+1)
  let data={folders:[],files:[],trash:[]}
  const valid=p=>typeof p==='string'&&p.startsWith(root+'\\')&&p.length<=120&&p===p.toUpperCase()&&p.slice(root.length+1).split('\\').every(n=>n&&n.trim()===n&&!/[. ]$|[\x00-\x1f/:*?"<>|]/.test(n))
  function validate(d){
    if(!d||![d.folders,d.files,d.trash].every(Array.isArray))throw Error()
    const dirs=new Set([root,...d.folders]),paths=[...d.folders,...d.files.map(f=>f.path)]
    if(new Set(paths).size!==paths.length||paths.some(p=>!valid(p)||!dirs.has(parent(p))))throw Error()
    for(const f of [...d.files,...d.trash])if(!valid(f.path)||typeof f.text!=='string')throw Error()
    return d
  }
  const load=async()=>{
    await ready
    if(!db)return
    const read=db.transaction('disk').objectStore('disk').get('work')
    await new Promise(resolve=>{
      read.onsuccess=()=>{try{if(read.result)data=validate(read.result)}catch{failed=true}resolve()}
      read.onerror=()=>{failed=true;resolve()}
    })
  }
  const loaded=load()
  const get=p=>data.files.find(f=>f.path===p)
  const dir=p=>p===root||data.folders.includes(p)
  const exists=p=>get(p)||dir(p)
  function persist(){
    if(!db||failed){notice('작업 디스크를 저장할 수 없습니다. 이번 실행에만 반영됩니다.');return}
    try{
      const tx=db.transaction('disk','readwrite')
      tx.objectStore('disk').put(data,'work')
      tx.commit?.()
      tx.onabort=()=>{failed=true;notice('저장 실패. 작업 디스크를 백업하세요.')}
    }catch{failed=true;notice('저장 실패. 작업 디스크를 백업하세요.')}
  }
  function put(path,text,overwrite=false){
    if(!valid(path)||!dir(parent(path))||dir(path))return '경로와 파일 이름을 확인하세요.'
    const f=get(path)
    if(f&&!overwrite)return '같은 이름의 파일이 있습니다.'
    if(f)f.text=text
    else data.files.unshift({path,text})
    persist()
  }
  function remove(path){
    const f=get(path)
    if(!f)return '작업 디스크에 파일이 없습니다.'
    data.files.splice(data.files.indexOf(f),1);data.trash.unshift(f);persist()
  }
  function undo(f){
    if(!f||!data.trash.includes(f))return '휴지통이 비어 있습니다.'
    const path=dir(parent(f.path))?f.path:root+'\\'+leaf(f.path)
    if(exists(path))return '이름이 겹칩니다. 기존 파일 이름을 먼저 바꾸세요.'
    data.trash.splice(data.trash.indexOf(f),1)
    data.files.unshift({...f,path});persist()
  }
  function edit(cmd,path,dest,text){
    if(cmd==='DEL'||cmd==='ERASE')return remove(path)
    if(cmd==='UNDO')return undo(data.trash[0])
    if(cmd==='MD'||cmd==='MKDIR'){
      if(!valid(path)||!dir(parent(path))||exists(path))return 'C:\\WORK 아래에 새 디렉터리 이름을 지정하세요.'
      data.folders.push(path)
    }else if(cmd==='RD'||cmd==='RMDIR'){
      if(!data.folders.includes(path)||data.files.some(f=>parent(f.path)===path)||data.folders.some(p=>parent(p)===path))return '비어 있는 작업 폴더만 지울 수 있습니다.'
      data.folders.splice(data.folders.indexOf(path),1)
    }else{
      if(text==null||!dest)return '원본과 대상 이름을 확인하세요.'
      if(dir(dest))dest+='\\'+leaf(path)
      if(cmd==='COPY')return put(dest,text)
      const f=get(path)
      if(!f||!valid(dest)||!dir(parent(dest))||exists(dest))return '작업 디스크에서 새 이름이나 경로를 지정하세요.'
      f.path=dest
    }
    persist()
  }
  function tree(files){
    files['C:'].push('WORK')
    for(const p of [root,...data.folders])files[p]=[]
    for(const p of data.folders)files[parent(p)].push(leaf(p))
    for(const f of data.files)files[parent(f.path)].push(leaf(f.path))
  }
  return {root,parent,leaf,dir,loaded,get,put,remove,undo,edit,tree,validate,get data(){return data},
    empty(){if(data.trash.length&&confirm('휴지통의 파일을 모두 영구 삭제할까요?')){data.trash=[];persist()}}}
})()
