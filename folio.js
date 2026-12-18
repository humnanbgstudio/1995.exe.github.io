// One sprite pixel per background pixel in the chapter scenes.
const Folio=(()=>{
 const ink='#130f19',gold='#e7c990'
 function portrait(g,id,x,y,scale=1,active=false){
  const width=68
  g.save()
  g.translate(x,y);g.scale(scale,scale)
  g.fillStyle='#0908199c';g.fillRect(3,3,width,98)
  const colors=[ink,active?'#ffef93':gold,active?'#ffbb38':'#80512d',ink]
  colors.forEach((c,i)=>{g.fillStyle=c;g.fillRect(i,i,width-i*2,98-i*2)})
  g.imageSmoothingEnabled=false
  Sprites95.draw(g,'face'+id,4,4)
  g.restore()
 }
 return {portrait}
})()
