// One articulated vector rig shared by thumbnails, preview and MediaRecorder.
const Oyen42=(()=>{
function action(s,i){
 for(const [pattern,name] of [
 [/terpeleset|licin|meluncur|slip/i,'Terpeleset'],[/terbang|lompat|jump|fly/i,'Lompat'],
 [/makan|kunyah|eat/i,'Makan'],[/lari|run/i,'Berlari'],[/jalan|mengendap|cari|walk/i,'Berjalan'],
 [/halo|hai\b|dadah|besok|wave/i,'Melambai'],[/kaget|tolong|mandi\?|!\?|surprise/i,'Terkejut'],
 [/mana|kok|lihat|look/i,'Menoleh']])if(pattern.test(s))return name
 return ['Tenang','Menoleh','Terkejut','Lompat','Melambai'][i%5]
}
function draw(g,c,t,jaw,tint){
 const {width:w,height:h}=g.canvas,u=Math.min(w,h),r=Math.min(w/425,h/576)
 const a=c.act,run=a==='Berlari',walk=run||a==='Berjalan',slip=a==='Terpeleset',eat=a==='Makan',shock=a==='Terkejut'||slip
 const sin=Math.sin,pi=Math.PI,q=Math.min(1,t/c.sec),beat=t*(run?13:7),step=sin(beat),wave=sin(t*4)
 const leap=a==='Lompat'?Math.max(0,sin(t*4)):0
 const travel=walk?(q-.5)*.22*w:slip?-.08*w*Math.cos(pi*q):0
 const cream='#fff1d3',rust='#bd481d',ink='#381d28',orange=tint||'#ff9426'
 function oval(x,y,b,d,f,rot=0){g.beginPath();g.ellipse(x,y,b,d,rot,0,7);g.fillStyle=f;g.fill()}
 function path(f,...pts){g.beginPath();g.moveTo(...pts.shift());for(let p of pts)p.length===2?g.lineTo(...p):g.bezierCurveTo(...p);g.fillStyle=f;g.fill()}
 function line(f,n,...pts){g.beginPath();g.moveTo(...pts.shift());for(let p of pts)p.length===2?g.lineTo(...p):g.bezierCurveTo(...p);g.strokeStyle=f;g.lineWidth=n;g.stroke()}
 function fur(y,d){let f=g.createRadialGradient(-28,y-26,4,0,y,d);f.addColorStop(0,'#ffd169');f.addColorStop(.72,orange);f.addColorStop(1,tint||'#dc5a1d');return f}
 g.save();g.lineCap='round';g.translate(w/2+travel,h*.79);g.scale(r,r)
 oval(0,0,107-leap*34,13,'#21133355')
 g.translate(0,-10-63*leap-(walk?Math.abs(step)*10:2*wave));g.rotate(slip?-.41*sin(pi*q):walk?.08:.025*wave)
 // Curved tail with a cream tip
 let tip=125+16*wave,ty=-105+18*sin(t*3)
 line('#dc6219',29,[25,-52],[125,14,tip+24,ty+54,tip,ty])
 line(cream,29,[tip,ty],[tip+7,ty+17])
 for(let side of [-1,1]){
  let stride=walk?side*step:0,x=side*32+stride*34,y=-Math.max(0,side*Math.cos(beat))*Number(walk)*26-12*leap
  line('#e77221',32,[side*26,-56],[x,y-6]);oval(x,y,25,13,cream)
 }
 oval(0,-85,64,75,fur(-85,78));oval(0,-75,42,53,cream)
 for(let side of [-1,1]){
  g.save();g.translate(side*45,-119)
  g.rotate(side*(eat?-.85:shock||leap>.1?2.45:a==='Melambai'&&side===1?2.3+.46*sin(10*t):walk?.32-.95*side*step:.23+.1*wave))
  line(orange,32,[0,0],[0,64]);oval(0,64,19,21,cream)
  if(shock||a==='Melambai')oval(0,67,10,9,'#f69b88')
  g.restore()
 }
 if(eat){g.save();g.translate(0,-83+12*wave);path('#47b7cf',[20,0],[58,-20],[58,20]);oval(0,0,39,17,'#74ddec');oval(-23,-3,4,4,ink);g.restore()}
 oval(0,-132,56,17,'#d22542');oval(0,-113,15,16,'#ffbc0c');oval(-4,-118,6,5,'#fff4ae');line(rust,3,[0,-104],[0,-99])
 let turn=a==='Menoleh'?sin(t*3):walk?.55:.15*wave
 g.translate(turn*10,-216+(eat?13*wave:shock?-9:3*wave));g.rotate(turn*.13)
 for(let side of [-1,1]){
  g.save();g.scale(side,1);g.rotate(.04*sin(5*t+side))
  path('#eb731d',[26,-57],[88,-127,111,-139,101,-23],[26,-57])
  path('#ffab94',[50,-55],[89,-101,97,-106,92,-27],[50,-55]);g.restore()
 }
 oval(0,0,111,86,fur(-6,107))
 for(let i of [-1,0,1])oval(i*22,-66,7,i?14:20,rust,-i*.16)
 g.translate(turn*14,0)
 let blink=Math.min(1,Math.abs((t+.65)%2.65-1.32)*12)
 for(let side of [-1,1]){
  g.save();g.scale(side,1)
  oval(86,16,16,5,rust,-.28);oval(86,30,12,4,rust,-.22)
  oval(41,37,43,32,cream);oval(64,20,13,6,'#fa9572')
  line(ink,5,[24,-39-(shock?9:0)],[40,-48,51,-46,58,-39])
  g.save();g.translate(42,-8);g.scale(1,Math.max(.07,blink)*(shock?1.15:1))
  oval(0,0,25,30,ink);oval(0,1,22,26,'#91b947');oval(turn*side*4,-2,17,23,'#201525')
  oval(-side*7,-12,7,8,'white');oval(side*7,7,3,3,'white');g.restore()
  for(let j of [-1,1])line('#81452b',2,[63,36+j*4],[119,36+j*17])
  g.restore()
 }
 oval(0,48,15,2+16*jaw,ink);if(jaw>.32)oval(0,50+8*jaw,10,5*jaw,'#ff8094')
 for(let i of [-1,1]){oval(17*i,34,21,13,cream);line(ink,3,[0,35],[6*i,46,18*i,49,25*i,40])}
 oval(0,29,11,7,'#793436');oval(-3,27,4,2,'#ffa59c')
 g.restore()
}
// Map captions to cumulative audible time, skipping pauses.
function clock(buf){
 let data=buf.getChannelData(0),hop=Math.max(1,Math.round(buf.sampleRate*.04)),ticks=[0]
 for(let i=0;i<data.length;i+=hop){
  let peak=0
  for(let j=i;j<Math.min(data.length,i+hop);j+=4)peak=Math.max(peak,Math.abs(data[j]))
  ticks.push(ticks.at(-1)+(peak>.015?1:0))
 }
 return t=>ticks.at(-1)?ticks[Math.min(ticks.length-1,Math.floor(t*buf.sampleRate/hop))]/ticks.at(-1):t/buf.duration
}
return {draw,action,clock}
})()
