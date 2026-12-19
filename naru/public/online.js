// Static Pages is a launcher. Keep old browser-only characters on their original origin.
const dosRoot=new URL('https://humnanbgstudio.github.io/1995.exe.github.io/')
if(location.origin===dosRoot.origin && new URLSearchParams(location.search).get('solo')!=='1'){
 document.body.dataset.mode='launcher'
 document.querySelector('main').style.display='none'
 document.querySelector('nav').remove()
 const status=document.createElement('p'),previous=document.createElement('a')
 status.textContent='저문성 중앙 서버에 연결 중…'
 previous.href='?solo=1'
 previous.style.color='#ffe6a7'
 previous.textContent='예전 브라우저 캐릭터로 혼자 하기'
 document.body.append(status,previous)
 fetch(dosRoot,{cache:'no-store'}).then(r=>r.text()).then(text=>{
  const root=new DOMParser().parseFromString(text,'text/html').querySelector('meta[name=blue95-web]')
  const endpoint=new URL(root.content)
  if(endpoint.protocol!=='https:'||root.dataset.home!==location.origin)throw Error()
  location.replace(new URL('/naru/',endpoint))
 }).catch(()=>status.textContent='중앙 서버 주소를 가져오지 못했어요. 새로고침해 주세요.')
}
