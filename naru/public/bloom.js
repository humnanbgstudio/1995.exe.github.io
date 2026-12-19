function blossom(x,y){
 for(const [u,v] of [[-3,-1],[3,-1],[0,-3],[-2,2],[2,2]]){
  disk(x+u,y+v,2,2,'#b63756');disk(x+u,y+v-1,2,1,'#ff99ac')
 }
 disk(x,y,1,1,'#ffef87')
}
function bloom(x,y,ms,o){
 const dt=ms-(o?.bloomAt??-3000)
 if(dt<670){
  const r=83*Math.sin(dt/670*Math.PI*.5)
  c.save();c.globalAlpha=Math.min(1,(670-dt)/250)
  for(let i=0;i<48;i++){
   let a=i*Math.PI/24+dt*.003,u=x+Math.cos(a)*r,v=y-7+Math.sin(a)*r*.83
   if(i%4===0)blossom(u,v)
   else{box(u-1,v,3,1,P);box(u,v-1,1,3,'#fff')}
  }
  c.restore()
 }
}
