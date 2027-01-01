'use strict';
// Shared canvas coordinates keep the original Oyen rig for solo scenes.
const Cast43=(()=>{
const defaults=[
 {name:'Oyen',type:'Kucing',color:'#ff9426',voice:'Puck'},
 {name:'Nara',type:'Manusia',color:'#ac58fc',voice:'Kore'},
 {name:'Bimo',type:'Robot',color:'#33dfee',voice:'Charon'}]
const valid=a=>a&&typeof a.name==='string'&&/^[\p{L}\d ._-]{1,22}$/u.test(a.name)&&a.name.trim()&&['Kucing','Manusia','Robot'].includes(a.type)&&/^#[0-9a-f]{6}$/i.test(a.color)&&['Puck','Kore','Aoede','Charon','Zephyr'].includes(a.voice)
function actors(p){return Array.isArray(p.cast43)?p.cast43.filter(valid).slice(0,3):[]}
function find(list,name){
 const norm=x=>String(x).trim().toLowerCase().replace(/^si /,'')
 return list.find(a=>norm(a.name)===norm(name))
}
function parse(p,line){
 const list=actors(p),i=line.indexOf(':'),who=i>0&&find(list,line.slice(0,i))
 return who&&line.slice(i+1).trim()?{actor:who.name,line:line.slice(i+1).trim(),voiceid:who.voice}:{}
}
function puppet(g,a,t,act,mouth){
 const bot=a.type==='Robot',ink='#151632',skin=bot?'#c9dbee':'#edab78',col=a.color
 const sin=Math.sin,step=sin(t*(act==='Berlari'?13:7)),walk=['Berjalan','Berlari'].includes(act),jump=act==='Lompat'?Math.max(0,sin(t*4)):0
 function oval(x,y,w,h,f){g.fillStyle=f;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
 function box(x,y,w,h,r,f){g.fillStyle=f;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
 function limb(x,y,X,Y,f,r){g.strokeStyle=f;g.lineWidth=r;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
 oval(0,0,86,12,'#12102255')
 g.translate(0,-10-52*jump-(bot?13+7*sin(t*4):walk?8*Math.abs(step):2*sin(t*4)))
 g.rotate(act==='Terpeleset'?-.36*Math.abs(step):.025*sin(t*3))
 for(let s of [-1,1]){
  const x=s*(25+(walk?step*26:0)),y=-10-(walk?Math.max(0,s*Math.cos(t*7))*19:0)
  limb(23*s,-90,x,y,ink,31);box(x-22,y-10,45,23,11,bot?skin:'#fff8e6')
  g.save();g.translate(46*s,-150)
  g.rotate(s*(act==='Melambai'&&s===1?2.38+.43*step:act==='Terkejut'||jump?2.1:act==='Makan'?-.75:walk?.35-.85*step:.26+.08*sin(4*t)))
  limb(0,0,0,77,col,29);oval(0,80,17,19,skin);g.restore()
 }
 box(-52,-171,104,111,32,col);box(-25,-114,50,27,9,'#0002')
 if(bot)oval(0,-135,10,10,'#fff')
 g.translate(0,-233);g.rotate(act==='Menoleh'?.21*sin(3*t):.045*sin(4*t))
 if(bot){
  limb(0,-57,0,-96,skin,8);oval(0,-96,13,13,col)
  box(-104,-28,208,59,18,col);box(-92,-75,184,151,48,skin);box(-80,-60,160,120,38,ink)
 }else{
  oval(0,-8,94,98,ink);oval(0,0,83,78,skin)
  for(let s of [-1,1]){oval(81*s,8,13,20,skin);oval(53*s,26,13,6,'#e9896c')}
  oval(-26,-62,60,30,ink);oval(49,-55,35,30,ink)
  box(-94,-32,18,58,9,col);box(76,-32,18,58,9,col)
 }
 const blink=Math.min(1,Math.abs((t+.4)%2.6-1.25)*10)
 for(let s of [-1,1]){
  oval(32*s,0,12,2+17*blink,bot?col:ink)
  if(blink>.6)oval(32*s-4,-6,4,4,'white')
 }
 oval(0,34,14,2+13*mouth,bot?col:ink)
}
function draw(g,p,c,t,mouth){
 const list=actors(p),w=g.canvas.width,h=g.canvas.height,n=list.length
 const speaker=find(list,c.actor)
 list.forEach((a,i)=>{
  const active=a===speaker,act=active?c.act:'Tenang'
  const k=Math.min(1,w/n/(Math.min(w/425,h/576)*324))
  const x=(i+.5)*w/n,move=active&&['Berjalan','Berlari'].includes(act)?(t/c.sec-.5)*w/n*.14:0
  g.save();g.translate(x+move,h*(n>1?.67:.79))
  if(a.type==='Kucing'){
   g.scale(k,k);g.translate(-w/2,-h*.79)
   Oyen42.draw(g,{...c,act},t,active?mouth:0,a.color)
  }else{
   const r=Math.min(w/425,h/576)*k;g.scale(r,r)
   puppet(g,a,t,act,active?mouth:0)
  }
  g.restore()
 })
}
return {defaults,actors,valid,find,draw,parse}
})()
