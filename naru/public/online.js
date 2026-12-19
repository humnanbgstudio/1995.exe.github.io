// Keep local saves on their original origin. Never send them to the shared world.
const dosRoot=new URL('https://humnanbgstudio.github.io/1995.exe.github.io/')
const launcher=location.origin===dosRoot.origin&&new URLSearchParams(location.search).get('solo')!=='1'
let launchMessage=''
async function sharedWorld(){
 launchMessage='중앙 서버 주소를 확인하는 중…'
 try{
  const response=await fetch(dosRoot,{cache:'no-store',signal:AbortSignal.timeout(6000)})
  const root=new DOMParser().parseFromString(await response.text(),'text/html').querySelector('meta[name=blue95-web]')
  const endpoint=new URL(root.content)
  if(endpoint.protocol!=='https:'||root.dataset.home!==location.origin)throw Error()
  location.assign(new URL('/naru/',endpoint))
 }catch{launchMessage='연결 실패 · 다시 선택해 주세요.'}
}
