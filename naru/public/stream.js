// One in-flight action per socket. Never replay a purchase, attack or trade
// after a lost reply. The next poll obtains a fresh snapshot.
const sharedLink=(()=>{
 let socket=null,pending=null,base=null,retryAt=0,delay=750
 function reset(ws){
  if(ws!==socket)return
  socket=null;base=null
  retryAt=performance.now()+delay
  delay=Math.min(12000,delay*2)
  const job=pending;pending=null
  job?.reject(Error('연결이 끊겼습니다.'))
  ws.close()
 }
 function merge(frame){
  if(!frame.delta)return frame
  if(!base?.me)throw Error('missing snapshot')
  const next={...base,...frame,me:{...base.me,...frame.me},terrain:null,city:null,grove:null}
  for(const key of frame.unset)delete next.me[key]
  for(const name of ['players','mobs']){
   if(!frame[name])continue
   const [gone,changed]=frame[name]
   const rows=new Map(base[name].map(row=>[row.id,row]))
   for(const id of gone)rows.delete(id)
   for(const row of changed)rows.set(row.id,row)
   next[name]=Array.from(rows.values())
  }
  return next
 }
 function request(action){
  return new Promise((resolve,reject)=>{
   if(pending)return reject(Error('busy'))
   if(!socket){
    const url=new URL('stream',location.href)
    url.protocol=location.protocol==='https:'?'wss:':'ws:'
    const ws=socket=new WebSocket(url)
    ws.onclose=ws.onerror=()=>reset(ws)
    ws.onopen=()=>{if(socket===ws&&pending)ws.send(pending.body)}
    ws.onmessage=e=>{
     if(ws!==socket||!pending)return
     try{
      base=merge(JSON.parse(e.data))
      delay=750
      pending.resolve({...base,me:base.me&&{...base.me}})
      pending=null
     }catch{reset(ws)}
    }
   }
   const ws=socket,timer=setTimeout(()=>reset(ws),5500)
   pending={body:JSON.stringify(action),resolve:v=>{clearTimeout(timer);resolve(v)},reject:e=>{clearTimeout(timer);reject(e)}}
   if(ws.readyState===WebSocket.OPEN)ws.send(pending.body)
  })
 }
 addEventListener('pagehide',()=>{if(socket)reset(socket)})
 return {
  enabled:document.body.dataset.stream==='1'&&typeof WebSocket!=='undefined',
  available:()=>performance.now()>=retryAt,
  request
 }
})()
