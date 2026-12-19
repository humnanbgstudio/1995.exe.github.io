// Keep local saves on their original origin. Never send them to the shared world.
const dosRoot=new URL('https://humnanbgstudio.github.io/1995.exe.github.io/')
const launcher=location.origin===dosRoot.origin&&new URLSearchParams(location.search).get('solo')!=='1'
let launchMessage='',dialing=null
// The DOS sound engine reads these two controls. Only load it on Pages.
const opt={modem:true,volume:55}
if(launcher){
 const modem=document.createElement('script')
 modem.src=new URL('sound.js',dosRoot)
 document.head.append(modem)
}
function hangup(message=''){
 dialing?.controller.abort()
 dialing=null
 if(typeof Sound!=='undefined')Sound.stop()
 launchMessage=message
}
addEventListener('pagehide',()=>hangup())
function finishCall(){
 if(!dialing)return
 dialing.skip=true
 if(typeof Sound!=='undefined')Sound.stop()
 if(dialing.url){
  const url=dialing.url
  hangup()
  location.assign(url)
 }
}
async function sharedWorld(){
 if(dialing)return
 const call=dialing={start:performance.now(),controller:new AbortController()}
 launchMessage=''
 if(!muted&&typeof Sound!=='undefined'){
  try{Sound.enable();Sound.dial('0141085')}catch{} // Audio can be blocked independently.
 }
 const timeout=setTimeout(()=>call.controller.abort(),9000)
 try{
  const response=await fetch(dosRoot,{cache:'no-store',signal:call.controller.signal})
  if(!response.ok)throw Error()
  const root=new DOMParser().parseFromString(await response.text(),'text/html').querySelector('meta[name=blue95-web]')
  const endpoint=new URL(root.content)
  if(endpoint.protocol!=='https:'||root.dataset.home!==location.origin)throw Error()
  call.url=new URL('/naru/',endpoint)
  if(call===dialing&&call.skip)finishCall()
 }catch{if(call===dialing)hangup('연결 실패 · 다시 선택해 주세요.')}
 finally{clearTimeout(timeout)}
}
function modemScreen(ms){
 const elapsed=ms-dialing.start
 if(elapsed>=12350){finishCall();if(!dialing)return}
 const steps=[[0,'ATZ'],[300,'OK'],[1100,'ATDT 0141085'],[2850,'전화 거는 중…'],[4170,'응답 신호 수신'],[6350,'속도 협상'],[9380,'동기화'],[11700,'CONNECT 33600']]
 const ready=dialing.url
 bevel(97,82,446,312,'#080873','#68efef','#10102a')
 bevel(101,86,438,304,'#09097a','#79e6ed','#79e6ed')
 box(114,99,412,26,'#007f83')
 txt(320,118,'달빛전기  /  초승달 서버 접속', '#ffffff',16,true)
 steps.forEach(([at,text],i)=>{
  if((elapsed>=at||dialing.skip)&&(i!==7||ready))txt(133,152+i*22,text,i===7?G:'#eefcff',15)
 })
 if(!ready&&dialing.skip)txt(133,306,'서버 주소 확인 중…',G,14)
 for(let i=0;i<34;i++)box(133+11*i,325,9,9,i*360<elapsed||dialing.skip?'#64ffff':'#333386')
 txt(221,369,'Esc  취소',P,14,true)
 txt(415,369,'Space  건너뛰기',P,14,true)
 button(108,342,199,44,()=>hangup())
 button(309,342,221,44,finishCall)
}
