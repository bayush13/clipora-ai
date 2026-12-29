const $=id=>document.getElementById(id), icon=n=>'<i data-lucide="'+n+'"></i>', esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pages=['Dashboard','Studio','Radar','Planner','Workspace'],icons=['layout-dashboard','clapperboard','radar','calendar-days','folder-open']
const nav=pages.map((n,i)=>'<button onclick="go('+i+')">'+icon(icons[i])+n+'</button>')
side.innerHTML='<small>MENU UTAMA</small>'+nav.slice(0,3).join('')+'<small>PERSONAL</small>'+nav.slice(3).join('')
document.querySelector('nav').innerHTML=nav.join('')
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon('fast-forward'))
const palette=['#ac82ff','#52e4da','#ff9e69','#66baff','#ff85be','#c9e85c']
const tile=(i,x)=>'<div class=tile style="color:'+palette[i%6]+';background:'+palette[i%6]+'22">'+x+'</div>'
quick.innerHTML=['Auto Clip','Montage','Content Planner'].map((n,i)=>'<button class=card onclick="shortcut('+i+')">'+tile(i,icon(['scissors','layers','calendar-days'][i]))+'<div>'+n+'<small>'+['Cari momen seru','Gabungkan beberapa klip','Atur jadwal posting'][i]+'</small></div>'+icon('chevron-right')+'</button>').join('')
function shortcut(i){if(i<2)kind.selectedIndex=i;go(i===2?3:1)}
function go(i){if(busy)return;document.querySelectorAll('section').forEach((e,j)=>e.hidden=i!==j);document.querySelectorAll('aside button,nav button').forEach((e,j)=>e.classList.toggle('on',+(e.dataset.page??j%5)===i));$('title').textContent=pages[i];if(i!==1)v.pause();if(i===4)projects();window.scrollTo(0,0)}
const data=[['Mobile Legends','MOBA','ML','Lord dicuri di detik terakhir!'],['Free Fire','Battle Royale','FF','Sendirian lawan satu squad'],['Valorant','FPS','VA','Clutch dengan peluru terakhir'],['Roblox','Sandbox','RB','Tantangan tanpa checkpoint'],['PUBG Mobile','Battle Royale','PM','Selamat dengan 1 HP'],['Minecraft','Sandbox','MC','Rumah rahasia di balik air terjun'],['Neon Run','Racing','NR','Siapa yang bisa salip?']]
function radar(f='Semua'){
filters.innerHTML=['Semua',...new Set(data.map(a=>a[1]))].map(n=>'<button class="'+(n===f?'on':'')+'" onclick="radar(\''+n+'\')">'+n+'</button>').join('')
const rows=data.map(([n,g,t,h],i)=>'<div class=item data-game="'+i+'">'+tile(i,t)+'<b>'+esc(n)+'<small>'+g+' · Ide editorial</small></b><span class="desk muted">'+esc(h)+'</span><button onclick="detail('+i+')">Lihat ide ↗</button></div>')
featured.innerHTML=rows.slice(0,3).join('');games.innerHTML=rows.filter((_,i)=>(f==='Semua'||data[i][1]===f)&&data[i][0].toLowerCase().includes(findGame.value.toLowerCase())).join('')}
function detail(i){const [n,g,t,h]=data[i];content.innerHTML='<h2>'+esc(n)+'</h2><h3>'+esc(h)+'</h3><p>Buka dengan cuplikan klimaks, tunjukkan situasi sebelumnya, lalu ulangi detik penentu.</p><p>#'+esc(n.replaceAll(' ',''))+' #GamingIndonesia #Highlight</p><div class="row wrap"><button class=primary onclick="use('+i+',1)">Buat klip</button><button onclick="use('+i+',3)">Ke planner</button><a target=_blank href="https://www.youtube.com/results?search_query='+encodeURIComponent(n+' highlights')+'">YouTube ↗</a></div>';modal.showModal()}
function use(i,p){modal.close();hook.value=data[i][3];idea.value=hook.value+' #'+data[i][0].replaceAll(' ','')+' #GamingIndonesia';go(p)}
async function trends(){if(!key.value)return feed.textContent='Masukkan kunci API.';feed.textContent='Memuat…';try{let r=await fetch('https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&chart=mostPopular'+(region.value?'&regionCode=ID':'')+'&videoCategoryId=20&maxResults=20&key='+encodeURIComponent(key.value));if(!r.ok)throw Error();let a=(await r.json()).items;rankVideos(a);feed.innerHTML='<p>'+new Date().toLocaleString('id-ID')+' · '+a.length+' video</p>'+a.map(x=>'<a target=_blank href="https://youtu.be/'+encodeURIComponent(x.id)+'">'+esc(x.snippet.title)+' · '+Number(x.statistics.viewCount).toLocaleString('id-ID')+' views</a>').join('')}catch{feed.textContent='Tidak bisa memuat. Periksa jaringan, kuota, dan izin API.'}}
function reference(){try{let u=new URL(yt.value);if(u.protocol==='https:'&&/(^|\.)(youtube\.com|youtu\.be)$/.test(u.hostname))return window.open(u.href,'_blank','noopener')}catch{}alert('Gunakan link HTTPS YouTube.')}
let list=JSON.parse(localStorage.cpPlans||'[]'),hist=JSON.parse(localStorage.cpHist||'[]')
function saveIdea(){if(!idea.value.trim())return;list.unshift([idea.value,day.value,platform.value,0]);idea.value='';drawList()}
function drawList(){localStorage.cpPlans=JSON.stringify(list);localStorage.cpHist=JSON.stringify(hist.slice(0,60));tot.textContent=list.length+' catatan · '+list.reduce((s,a)=>s+a[3],0)+' views';plans.innerHTML=list.map(([n,d,p,w],i)=>'<div class=panel style="overflow-wrap:anywhere">'+esc(n)+'<p>'+esc(p+' '+d)+'</p><label>Views<input type=number min=0 value="'+w+'" onchange="list['+i+'][3]=Math.max(0,+this.value);drawList()"></label><button onclick="list.splice('+i+',1);drawList()">Hapus</button></div>').join('');historyList.innerHTML=hist.map(n=>'<p>'+esc(n)+'</p>').join('')||'Belum ada ekspor.'}
let busy=false,cancel=false,queue=[],clips=[],out=[],url,ctx,src,dest
const msg=t=>$('status').textContent=t,check=()=>{if(cancel)throw Error('Dibatalkan')}, sleep=n=>new Promise(r=>setTimeout(r,n))
function lock(b){busy=b;document.querySelectorAll('section:nth-of-type(2) input,section:nth-of-type(2) select,section:nth-of-type(2) button').forEach(e=>e.disabled=b);$('stop').hidden=!b;$('stop').disabled=false;v.controls=!b;if(b)cancel=false}
async function guard(fn){if(busy)return;lock(true);try{await fn()}catch(e){msg(e.message)}finally{v.pause();lock(false)}}
async function load(file){currentFile=file;autoSubs=[];aiInfo.textContent="";if(url)URL.revokeObjectURL(url);v.src=file?(url=URL.createObjectURL(file)):(v.canPlayType('video/mp4; codecs="avc1.42E01E"')?'demo.mp4':'demo.webm');source.textContent=(file?file.name:'Neon Run • Demo')+' · '+queue.length+' video';clips=[];show();await new Promise((r,j)=>{v.onloadeddata=r;v.onerror=()=>j(Error('Format tidak terbaca. Coba MP4 H.264.'))});if(!Number.isFinite(v.duration))throw Error('Durasi tidak terbaca');msg(v.duration.toFixed(1)+' detik · Siap');bar.value=0}
files.onchange=()=>{if(files.files.length){queue=[...files.files];mode.selectedIndex=queue.length>1?3:0;guard(()=>load(queue[0]))}}
function demo(){if(busy)return;go(1);queue=[null];neon.checked=true;files.value='';len.value=5;guard(()=>load(null))}
function show(){timeline();cuts.innerHTML=clips.map(([a,b],i)=>'<div class=row><button class=mini onclick="v.currentTime=clips['+i+'][0];v.play()">▶ '+(i+1)+'</button>'+[a,b].map((t,j)=>'<label>'+(j?'Akhir':'Mulai')+' (s)<input type=number step=.1 min=0 value="'+t.toFixed(2)+'" onchange="clips['+i+']['+j+']=+this.value;mode.selectedIndex=1"></label>').join('')+'<button class=mini onclick="clips.splice('+i+',1);mode.selectedIndex=1;show()">×</button></div>').join('')}
function add(){if(!v.duration)return msg('Pilih video dahulu');mode.selectedIndex=2;clips.push([v.currentTime,Math.min(v.duration,v.currentTime+Number(len.value))]);show()}
async function seek(t){check();v.currentTime=Math.max(0,Math.min(v.duration-.02,t));for(let i=0;v.seeking||v.readyState<2;i++){check();if(i>600)throw Error('Video lambat dibaca');await sleep(10)}}
function scan(){mode.selectedIndex=1;guard(analyze)}
async function analyze(){if(!v.duration)throw Error('Pilih rekaman dulu');v.pause();let c=document.createElement('canvas');c.width=64;c.height=36;let g=c.getContext('2d',{willReadFrequently:true}),prev,rank=[],D=v.duration,L=Math.min(D,+len.value);msg('Mencari perubahan visual…')
for(let t=0;t<D;t+=Math.max(.33,D/360)){await seek(t);g.drawImage(v,0,0,64,36);let a=g.getImageData(0,0,64,36).data,s=0;if(prev)for(let i=0;i<a.length;i+=4)s+=Math.abs(a[i+1]-prev[i+1])+.45*Math.abs(a[i]-prev[i])+.45*Math.abs(a[i+2]-prev[i+2]);rank.push([s,t]);prev=a;bar.value=t/D}
clips=[];for(let [s,t] of rank.sort((a,b)=>b[0]-a[0])){let x=Math.max(0,Math.min(D-L,t-L*.6));if(clips.every(([a,b])=>x>=b-.01||x+L<=a+.01))clips.push([x,x+L,t]);if(clips.length>=+count.value)break}
clips.sort((a,b)=>a[0]-b[0]);show();await seek(clips[0][0]);bar.value=1;msg(clips.length+' klip pilihan • waktu bisa diubah')}

function start(pre=false){guard(async()=>{
if(!queue.length)throw Error('Pilih video atau coba demo')
if(!window.MediaRecorder||!window.AudioContext)throw Error('Coba Chrome terbaru')
if(!ctx){ctx=new AudioContext();src=ctx.createMediaElementSource(v);dest=ctx.createMediaStreamDestination();level=ctx.createGain();meter=ctx.createAnalyser();src.connect(level);level.connect(dest);level.connect(meter);src.connect(ctx.destination)}
await ctx.resume();level.gain.value=voice.value/100;let music,subs=autoSubs.slice()
if(bg.files.length)music=await ctx.decodeAudioData(await bg.files[0].arrayBuffer())
else if(neon.checked)music=await ctx.decodeAudioData(await (await fetch("neon.mp3")).arrayBuffer())
if(sub.files.length&&mode.selectedIndex!==3){let sec=s=>s.replace(',','.').split(':').reduce((a,x)=>60*a+Number(x),0);subs=(await sub.files[0].text()).replaceAll('\r','').split(/\n\n+/).flatMap(b=>{let m=b.match(/([\d:,.]+) --> ([\d:,.]+).*\n([\s\S]+)/);return m?[[sec(m[1]),sec(m[2]),m[3].trim().replaceAll('\n',' ')]]:[]})}
if(pre){if(!v.duration)throw Error('Pilih video dulu');let a=clips[0]?.[0]??v.currentTime;await render([[a,Math.min(v.duration,a+5,clips[0]?.[1]??Infinity)]],music,subs,'Preview');return}
let batch=mode.selectedIndex===3;if(batch)subs=[]
for(let f of batch?queue:[undefined]){
if(batch)await load(f)
if(batch||mode.selectedIndex===0||(!clips.length&&mode.selectedIndex===1))await analyze()
if(!clips.length||clips.some(([a,b])=>a<0||b<=a||b>v.duration+.01))throw Error('Periksa waktu mulai dan akhir klip')
let sets=kind.selectedIndex===1?[]:clips.map(x=>[x]);if(kind.selectedIndex>0)sets.push(clips)
for(let set of sets){check();await render(set,music,subs,set===clips?'Montage':'Short')}
}
msg('Selesai • Unduh hasil di bawah');bar.value=1
})}
async function render(set,music,subs,name){
let c=document.createElement('canvas'),g=c.getContext('2d'),r=ratio.selectedIndex,H=parseInt(res.value),w=c.width=r===1?H*16/9:H,h=c.height=r===0?H*16/9:H
let stream=c.captureStream(+fps.value);stream.addTrack(dest.stream.getAudioTracks()[0])
let type=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/webm;codecs=vp8,opus','video/mp4','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))
if(!type)throw Error('Encoder tidak tersedia')
let rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:H*6500}),parts=[],song,vol,done=new Promise(ok=>rec.onstop=ok),failed=false
rec.onerror=()=>failed=true;rec.ondataavailable=e=>parts.push(e.data)
let style=[0,1,2,3,1,0,2,0][styleSel.selectedIndex],accent=['#bfa1ff','#ffcf46','#70fafa','#fff'][style],fit=Math.min(w/v.videoWidth,h/v.videoHeight),W=v.videoWidth*fit,V=v.videoHeight*fit
function caption(s,y,size,color){g.textAlign='center';g.font='bold '+size+'px Inter,Arial';g.lineWidth=size*.13;g.strokeStyle='#080810';g.strokeText(s,w/2,y,w*.91);g.fillStyle=color;g.fillText(s,w/2,y,w*.91)}
try{
if(music){song=ctx.createBufferSource();song.buffer=music;song.loop=true;vol=ctx.createGain();vol.gain.value=mix.value/100;song.connect(vol).connect(dest)}
let samples=new Float32Array(meter.fftSize);let segments=set.flatMap(([a,b,t])=>{if(beat.checked&&name==="Montage"){let step=60/Math.min(240,Math.max(40,+bpm.value));if(b-a>=step)b=a+Math.floor((b-a)/step)*step}let p=t>a+.2&&t<b-.1?t:a+(b-a)*.62;return replay.checked?[[a,b,p,false],[Math.max(a,p-1.1),Math.min(b,p+.6),p,true]]:[[a,b,p,false]]})
for(let [j,[a,b,p,rep]] of segments.entries()){
msg('Ekspor '+name+' '+(out.length+1)+' • bagian '+(j+1)+'/'+segments.length)
if(j)rec.pause()
await seek(a);let hit=false,last=a,stalled=performance.now()
function frame(){
if(vol&&duck.checked){meter.getFloatTimeDomainData(samples);let loud=samples.some(n=>Math.abs(n)>.32);vol.gain.setTargetAtTime(mix.value/100*(loud?.38:1),ctx.currentTime,.09)}
let t=v.currentTime,d=t-p,z=zoom.checked&&style!==3?1+[.18,.29,.09][style]*Math.exp(-5*d*d):1
g.fillStyle='#100e1d';g.fillRect(0,0,w,h)
if(r!==1){g.globalAlpha=.22;g.drawImage(v,0,0,w,h);g.globalAlpha=1;g.fillStyle='#130e2780';g.fillRect(0,0,w,h)}
g.drawImage(v,(w-W*z)/2,(h-V*z)/2,W*z,V*z)
if(t-a<2.3||rep)caption(rep?'↻ REPLAY':hook.value,r===0?h*.28:h*.15,w*.052,accent)
let line=subs.find(x=>t>=x[0]&&t<x[1]);if(line)caption(line[2],h*.82,w*.045,'white')
if(d>=0&&!hit){hit=true;if(sfx.checked){let tone=ctx.createOscillator(),amp=ctx.createGain(),now=ctx.currentTime;tone.frequency.value=style===1?660:170;tone.frequency.exponentialRampToValueAtTime(style===1?280:45,now+.18);amp.gain.value=.23;amp.gain.exponentialRampToValueAtTime(.001,now+.24);tone.connect(amp).connect(dest);tone.start();tone.stop(now+.26)}}
v.playbackRate=slow.checked&&Math.abs(d)<.52?.6:1;bar.value=(j+(t-a)/(b-a))/segments.length
}
frame();if(!j){rec.start(500);song?.start()}else rec.resume()
await v.play()
while(v.currentTime<b&&!v.ended){check();if(failed)throw Error('Encoder gagal');frame();if(last!==v.currentTime){last=v.currentTime;stalled=performance.now()}if(performance.now()-stalled>9000)throw Error('Putar video di tab aktif');await sleep(1000/+fps.value)}
v.pause()
}
rec.stop();await done;if(failed||!parts.length)throw Error('Ekspor gagal. Coba resolusi lebih rendah.')
let blob=new Blob(parts,{type:rec.mimeType}),filename=name+'-'+(out.length+1)+(type.includes('mp4')?'.mp4':'.webm'),link=URL.createObjectURL(blob)
if(name==='Preview'){content.innerHTML='<h3>Pratinjau • hingga 5 detik sumber</h3><video autoplay controls playsinline src="'+link+'"></video>';modal.onclose=()=>{content.innerHTML='';URL.revokeObjectURL(link);modal.onclose=null};modal.showModal();msg('Pratinjau siap');return}
out.push([filename,blob,link]);hist.unshift(filename+' · '+new Date().toLocaleString('id-ID'));drawList()
results.innerHTML='<h2>Hasil ekspor</h2><button onclick="bundle()">Unduh ZIP</button>'+out.map(([n,b,u])=>'<p><video controls playsinline preload=metadata src="'+u+'"></video><a download="'+n+'" href="'+u+'">↓ '+n+' · '+(b.size/1e6).toFixed(1)+' MB</a></p>').join('')
}finally{if(rec.state!=='inactive')rec.stop();try{song?.stop()}catch{}stream.getVideoTracks()[0].stop();v.pause();v.playbackRate=1}
}
async function bundle(){let files={};for(let [n,b] of out)files[n]=new Uint8Array(await b.arrayBuffer());let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([fflate.zipSync(files,{level:0})]));a.download='Clipora.zip';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
