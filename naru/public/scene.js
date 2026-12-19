'use strict'
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
let c=ctx,seed=735
const D='#21151a',B='#49231a',G='#f5cc77',P='#fbe9b9'
function rand(n){seed=seed*16807%2147483647;return seed%n}
function pick(a){return a[rand(a.length)]}
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
function dot(x,y,color){box(x,y,1,1,color)}
function line(x,y,u,v,color){
 const n=Math.max(1,Math.abs(u-x),Math.abs(v-y))
 for(let i=0;i<=n;i++)dot(x+(u-x)*i/n,y+(v-y)*i/n,color)
}
function disk(x,y,a,b,color){
 for(let j=-b;j<=b;j++){let d=Math.round(a*Math.sqrt(1-j*j/(b+.25)**2));box(x-d,y+j,2*d+1,1,color)}
}
function speck(x,y,w,h,n,colors){while(n-->0)dot(x+rand(w),y+rand(h),pick(colors))}
function txt(x,y,s,col=D,size=12,center=false,outline=false){
 c.textAlign=center?'center':'left';c.textBaseline='alphabetic';c.font=size+'px neo,monospace'
 if(outline)for(let [i,j] of [[0,1],[0,-1],[-1,0],[1,0],[1,1]]){c.fillStyle='#241414';c.fillText(s,x+i,y+j)}
 c.fillStyle=col;c.fillText(s,x,y)
}
function layer(w,h,fn){
 let prev=c,b=document.createElement('canvas');b.width=w;b.height=h;c=b.getContext('2d');fn();c=prev;return b
}
function bevel(x,y,w,h,base,top,bottom){
 box(x,y,w,h,base);box(x,y,w,1,top);box(x,y,1,h,top)
 box(x,y+h-1,w,1,bottom);box(x+w-1,y,1,h,bottom)
}
function wood(x,y,w,h){
 bevel(x,y,w,h,'#895033','#dc9860','#37171a')
 for(let i=0;i<w*h/8;i++)box(x+rand(w-1),y+rand(h-1),1,1+rand(3),pick(['#30151c55','#ffce8538','#4a190c44']))
}
function shade(x,y,w,h){disk(x,y,w,h,'#351a1c54')}
function stone(x,y,w,h){
 bevel(x,y,w,h,pick(['#9b8069','#ae957b','#9c8979','#b99c79']),'#ebc18d','#4e3f39')
 speck(x+1,y+1,w-2,h-2,w*h/6,['#422e303f','#ffefb150'])
}
function wall(x,y,w){
 for(let i=0;i<3;i++)for(let j=0;j<w;j+=14)stone(x+j+(i%2?4:0),y+6*i,14,6)
 box(x,y-5,w+5,6,'#302027')
 for(let i=0;i<w+4;i+=5)bevel(x+i,y-7,5,6,'#735c56','#c99869','#241a21')
}
function lamp(x,y){
 box(x,y-14,1,41,D);box(x-3,y-3,7,22,D)
 disk(x,y+6,6,9,'#551e17');disk(x,y+6,5,8,'#b32a17');disk(x-1,y+5,3,7,'#f36a26')
 for(let j=0;j<4;j++)box(x-5,y+j*4,11,1,'#78161a77')
 box(x-2,y,1,11,'#ffce64');box(x-3,y-3,7,1,G);box(x-3,y+15,7,2,G)
 for(let j=-1;j<=1;j++)box(x+j*2,y+19,1,6-rand(3),'#be3018')
}
function roof(x,y,w,h,clay){
 const pal=clay?['#47211d','#734030','#af6640','#d18b53','#f2ac6d']:['#1f1921','#39323a','#574c4d','#86756c','#b4a18a']
 for(let i=0;i<w;i++){
  let k=Math.abs(2*i/w-1),rise=Math.round(13*k**5),a=y+Math.round(k**4*7),b=y+h-rise
  for(let j=a;j<=b;j++){
   let stripe=(i+Math.round((i-w/2)*(b-j)*.004))%7
   dot(x+i,j,pal[(j+rise)%6===0?1:stripe===0?0:stripe===1?3:stripe===2?4:stripe===6?1:2])
  }
  box(x+i,a-3,1,5,pal[1]);dot(x+i,a-3,pal[4])
  box(x+i,b,1,8,D);box(x+i,b+1,1,3,pal[2]);dot(x+i,b+1,pal[4])
  if(i%6===0){disk(x+i,b+4,2,2,pal[0]);disk(x+i,b+3,1,1,pal[3]);dot(x+i,b+3,pal[1])}
 }
 for(let a of [x,x+w-2]){disk(a,y+h-15,4,5,pal[1]);box(a,y+h-23,1,6,G);disk(a,y+h-17,2,2,pal[3])}
}
function inn(x,y,w,name,clay){
 let u=x+Math.floor(w*.52)
 box(x+7,y-60,w,69,'#49221d6e')
 for(let j=0;j<3;j++)for(let i=0;i<w;i+=18)stone(x+i,y-13+j*6,18,6)
 box(x,y-65,w,55,'#ab5e32')
 for(let i=0;i<w-15;i+=26){
   let a=x+i
   bevel(a,y-55,25,43,'#6a301e','#c47643',B)
   box(a+2,y-52,21,29,'#edbc7b')
   for(let j=0;j<10;j++)box(a+2,y-52+3*j,21,1,'#9d502e')
   for(let j=0;j<5;j++)box(a+3+j*4,y-52,1,30,'#a45631')
   box(a,y-30,23,2,B)
   wood(a-1,y-59,4,48)
 }
 box(u-21,y-55,42,46,'#30181b');box(u-18,y-54,36,44,'#160f14')
 for(let j=0;j<4;j++)wood(u-23-j,y-11+j*4,46+j*2,4)
 for(let a of [x,u-25,u+20,x+w-5]){wood(a,y-56,6,45);stone(a-1,y-14,8,6)}
 box(x,y-62,w,12,'#294339')
 for(let i=x;i<x+w;i+=7){box(i,y-59,6,6,'#476345');box(i+1,y-57,4,2,'#d18042');dot(i+2,y-56,G)}
 roof(x-9,y-96,w+17,38,clay)
 for(let i of [-1,1])lamp(u+31*i,y-45)
 bevel(u-30,y-57,60,19,D,G,B);bevel(u-28,y-55,56,15,'#412018','#81472d','#ad7c4a')
 txt(u,y-43,name,G,12,true)
}
function jar(x,y,s){
 shade(x+3,y,s,3);disk(x,y-s,s,s+1,D);disk(x,y-s,s-1,s,'#522c26')
 disk(x-2,y-s-1,Math.max(1,s-4),s-2,'#844832');box(x-s+2,y-s-2,2,4,'#d49156')
 disk(x,y-2*s,s-1,3,D);disk(x,y-2*s-1,s-2,2,'#a16842');box(x-2,y-2*s-3,4,2,B)
}
function tree(x,y,red){
 const pal=red?['#522034','#94324c','#bc4c66','#ed7786','#ffacaa','#ffe1c6']:['#25231b','#284334','#3c683e','#54813b','#94b448','#cebe59']
 shade(x+5,y,32,8)
 for(let i=0;i<50;i++){
 const u=x+Math.round(Math.sin(i*.17)*3)
 box(u-6,y-i,11,1,D);box(u-5,y-i,8,1,'#57301e');box(u-4,y-i,3,1,'#916039');dot(u-3+rand(6),y-i,B)
 if(i>14)for(let a of [-1,1]){box(x+a*(i-14),y-i,5,2,B);dot(x+a*(i-14),y-i,'#9c6038')}
 if(i<10)for(let a of [-1,1])box(x+a*(14-i),y-i,4,1,B)
 }
 for(let [a,b,w] of [[1,-32,27],[-23,-36,20],[25,-43,19],[4,-51,27],[-18,-60,17],[7,-69,19]]){
  disk(x+a,y+b,w,12,pal[0])
  for(let j=0;j<95;j++){
   let i=rand(2*w)-w,v=b+rand(17)-12+Math.floor(Math.abs(i)*.27),u=x+a+i,k=v<b-5?3:v<b+1?2:1
   disk(u,y+v,2+rand(4),2+rand(3),pal[k])
   for(let h=0;h<6;h++)box(u+rand(7)-4,y+v-rand(4),1+rand(3),1,pal[k+rand(3)])
  }
 }
}
function stall(x,y){
 shade(x,y+3,45,9);wood(x-37,y-47,4,47);wood(x+32,y-47,4,47)
 for(let j=0;j<3;j++)bevel(x-38,y-9+4*j,76,4,'#994821','#dc9051',B)
 for(let j=0;j<56;j++){
 let a=x-34+rand(67),b=y-10-rand(8)
 disk(a,b,3,3,B);disk(a,b-1,2,2,a<x?'#ef811a':'#99a143');dot(a-1,b-2,P)
 }
 for(let j=-44;j<44;j++){
 let v=Math.round(j*j*.005),k=Math.floor((j+44)/11)
 box(x+j,y-49+v,1,23,D)
 box(x+j,y-48+v,1,17,k%2?'#d79c55':'#99391d')
 box(x+j,y-47+v,1,13,k%2?'#f1cb85':'#c45625')
 if(j%2===0)dot(x+j,y-36+v,G)
 }
}
function village(){return layer(420,357,()=>{
 seed=153
 box(0,0,420,357,'#cb884c')
 speck(0,0,420,357,92000,['#ffde8426','#54251322','#682c1721','#ffca7a3a'])
 for(let j=0;j<5200;j++){
 let x=rand(420),y=rand(357)
 box(x,y,rand(4),1,pick(['#5c301735','#fbce733d']))
 }
 {
 for(let x=0;x<420;x+=25)tree(x,68,rand(3))
 wall(0,68,420)
 for(let i=0;i<14;i++)stone(201+rand(3),89+i*8,54,8)
 inn(4,106,186,'저문주막',false);inn(267,100,149,'약초방',true)
 for(let [x,y,s] of [[15,131,10],[35,135,8],[52,128,7],[170,119,7],[187,121,9],[275,112,9],[298,119,10]])jar(x,y,s)
 for(let x of [48,368]){wood(x,114,4,70);box(x-8,117,19,1,D);lamp(x,128);box(x-5,144,15,29,'#942e19');txt(x+2,156,'주',P,12,true);txt(x+2,169,'막',P,12,true)}
 tree(8,177,1);tree(416,168,1)
 wall(0,319,96);wall(331,319,92)
 stall(60,270)
 for(let i=0;i<5;i++)jar(328+i*15,188+rand(5),7)
 tree(388,314,1);tree(356,343,0);tree(30,336,0);tree(4,366,1)
 roof(68,334,266,42,false)
 for(let j=0;j<5;j++)jar(90+j*16,320+rand(7),7)
 }
 for(let i=0;i<260;i++){
 let x=rand(420),y=rand(357)
 if(x<60||x>352||y>300){box(x,y,3,1,'#a1481d');dot(x+1,y-1,'#ffad39')}
 }
})}
