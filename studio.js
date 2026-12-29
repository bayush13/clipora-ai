let tint={},currentFile,level,meter,autoSubs=[],slide=0
pages.splice(0,5,'Dashboard','Studio','Discover','Planner','Proyek','Pengaturan')
const links=['layout-dashboard','clapperboard','compass','calendar-days','folder-open','settings']
function navItem(i,m=false){return '<button title="'+pages[i]+'" data-page="'+i+'" class="'+(m&&i===1?'plus':'')+'" onclick="go('+i+')">'+icon(m&&i===1?'plus':links[i])+(m&&i===1?'':'<span>'+pages[i]+'</span>')+'</button>'}
side.innerHTML=[0,2,1,4,3,5].map(i=>navItem(i)).join('')
document.querySelector('nav').innerHTML=[0,2,1,4,3].map(i=>navItem(i,true)).join('')
const prefs=[lighting,strength,rotateBanner,adaptive],options=[mode,kind,ratio,res,fps,len,count,styleSel,hook,zoom,sfx,slow,replay,neon,voice,mix,duck,beat,bpm]
const read=arr=>Object.fromEntries(arr.map(e=>[e.id,e.type==='checkbox'?e.checked:e.value]))
function apply(arr,obj){for(let e of arr)if(e.id in obj)e[e.type==='checkbox'?'checked':'value']=obj[e.id]}
apply(prefs,JSON.parse(localStorage.rgb||'{}'));apply(options,JSON.parse(localStorage.defaults2||'{}'))
function lightingUpdate(){document.body.dataset.light=lighting.selectedIndex;percent.textContent=strength.value+'%';document.body.style.setProperty('--power',strength.value/100);localStorage.rgb=JSON.stringify(read(prefs));document.body.style.setProperty('--tone',adaptive.checked?tint[slide]||['#992cff','#fa4488',...colors][slide]||'#9121ff':'#9121ff')}
prefs.forEach(e=>e.oninput=lightingUpdate)
const colors=['#118aff','#26ebeb','#f633ca','#ffbd27'],choices=[0,1,2,5]
let gamesExtra=JSON.parse(localStorage.custom2||'[]'),steamMap=JSON.parse(localStorage.steam2||'{}'),posters={}
data.push(...gamesExtra)
function changeBanner(n){slide=n;art.innerHTML=n?'<img class=wide src="'+(n===1?'hero.jpg':posters[choices[n-2]])+'">':'<img src="obsidian.png">';dots.innerHTML=slides().map((x,i)=>'<button title="Banner '+(i+1)+'" onclick="changeBanner('+x+')" class="'+(x===n?'active':'')+'"></button>').join('');lightingUpdate();if(n){let img=art.firstChild;img.onload=()=>{try{let c=document.createElement('canvas');c.width=c.height=16;let g=c.getContext('2d');g.drawImage(img,0,0,16,16);let d=g.getImageData(0,0,16,16).data,sum=[0,0,0],w=0;for(let j=0;j<d.length;j+=4){let m=Math.max(...d.slice(j,j+3))-Math.min(...d.slice(j,j+3))+1;w+=m;sum=sum.map((x,k)=>x+d[j+k]*m)}tint[n]='rgb('+sum.map(x=>Math.round(x/w)).join(',')+')';lightingUpdate()}catch{}}}}
function slides(){return [0,1,...choices.map((i,j)=>posters[i]?j+2:0).filter(Boolean)]}
setInterval(()=>{if(rotateBanner.checked&&!home.hidden&&!document.hidden){const arr=slides();changeBanner(arr[(arr.indexOf(slide)+1)%arr.length])}},8000)
function paint(){covers.innerHTML=choices.map((i,k)=>'<button title="'+esc(data[i][0])+'" class=cover style="--x:'+[-119,-222,-326,-430][k]+'%;--c:'+colors[k]+'" onclick="detail('+i+')">'+(posters[i]?'<img src="'+posters[i]+'"><b>'+esc(data[i][0])+'</b>':'<img class=sprite src="obsidian.png" alt="'+esc(data[i][0])+'">')+'</button>').join('');radar();document.querySelectorAll('#games .item').forEach((el,i)=>{if(posters[i])el.firstChild.innerHTML='<img style="width:100%;height:100%;object-fit:cover;border-radius:10px" src="'+posters[i]+'">'})}
const db=new Promise((resolve,reject)=>{let r=indexedDB.open('clipora-v2',1);r.onupgradeneeded=()=>{for(let n of ['media','covers','drafts'])r.result.createObjectStore(n)};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
async function store2(name,op,...args){let d=await db;return new Promise((res,rej)=>{let tx=d.transaction(name,op.startsWith('get')?'readonly':'readwrite'),q=tx.objectStore(name)[op](...args);tx.oncomplete=()=>res(q.result);tx.onabort=()=>rej(tx.error)})}
function fileKey(f){return f?[f.name,f.size,f.lastModified].join('|'):'demo'}
let saving
function draft(){if(currentFile===undefined||!v.duration||busy)return;let id=fileKey(currentFile),entry={name:currentFile?.name||'Neon Run',cuts:clips.map(x=>x.slice()),opts:read(options),time:Date.now()};localStorage.defaults2=JSON.stringify(entry.opts);store2('drafts','put',entry,id).then(projects).catch(()=>msg('Penyimpanan lokal gagal'))}
async function saveMedia(){if(currentFile===undefined)return msg('Pilih video');try{if(currentFile)await store2('media','put',currentFile,fileKey(currentFile));draft();msg('Proyek disimpan di perangkat ini')}catch{msg('Gagal menyimpan. Cek kapasitas perangkat.')}}
let ids=[]
async function projects(){
let [all,keys,stored]=await Promise.all([store2('drafts','getAll'),store2('drafts','getAllKeys'),store2('media','getAllKeys')])
let ordered=keys.map((id,i)=>({...all[i],id})).sort((a,b)=>b.time-a.time);ids=ordered.map(x=>x.id)
const cards=ordered.map((x,i)=>'<button class=project onclick="restore('+i+')"><img src="hero.jpg"><div>'+esc(x.name)+'<small>'+x.cuts.length+' klip · '+(stored.includes(x.id)||x.id==='demo'?'Buka proyek':'Pilih ulang sumber')+'</small><i></i></div></button>')
recent.innerHTML=cards.slice(0,2).join('')+(!cards.length?'<button class=project onclick="demo()"><img src=hero.jpg><div>Neon Run<small>Coba demo • 00:15</small><i></i></div></button><button class=project onclick="go(1);files.click()">'+icon('plus')+'Proyek baru</button>':'')
library.innerHTML=cards.map((c,i)=>'<div class=row>'+c+'<button class=mini onclick="removeProject('+i+')">Hapus</button></div>').join('')||'<p>Belum ada proyek.</p>'
if(navigator.storage?.estimate){let s=await navigator.storage.estimate();space.textContent='Penyimpanan situs sekitar '+(s.usage/1048576).toFixed(1)+' MB dari '+(s.quota/1073741824).toFixed(1)+' GB kuota browser.'}
}
async function removeProject(i){if(!confirm('Hapus proyek beserta salinan sumber lokal?'))return;let id=ids[i];await store2('drafts','delete',id);await store2('media','delete',id);projects()}
async function restore(i){let id=ids[i],record=await store2('drafts','get',id),file=await store2('media','get',id)
function reopen(f){if(fileKey(f)!==id)return alert('Pilih file yang sama dengan proyek.');go(1);queue=[f];guard(async()=>{await load(f);apply(options,record.opts);clips=record.cuts;show();msg('Proyek dipulihkan • pilih ulang musik eksternal dan SRT bila perlu')})}
if(!file&&id!=='demo'){let pick=document.createElement('input');pick.type='file';pick.onchange=()=>reopen(pick.files[0]);pick.click()}else reopen(file||null)}
const oldLock=lock;lock=b=>{oldLock(b);if(!b)draft()}
document.addEventListener('change',e=>{if(options.includes(e.target)||cuts.contains(e.target)){timeline();draft()}})
cuts.addEventListener('click',()=>setTimeout(draft))
function time(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function timeline(){track.innerHTML=clips.map(([a,b],i)=>'<button title="Klip '+(i+1)+'" style="left:'+a/v.duration*100+'%;width:'+(b-a)/v.duration*100+'%" onclick="if(!busy)v.currentTime='+a+'">'+(i+1)+'</button>').join('')}
v.ontimeupdate=()=>{scrub.max=v.duration||1;scrub.value=v.currentTime;clock.textContent=time(v.currentTime)+' / '+time(v.duration||0)}
function previewCut(){start(true)}
function preset(){let i=styleSel.selectedIndex;zoom.checked=![3,5].includes(i);sfx.checked=![3,5,6].includes(i);slow.checked=[2,7].includes(i);replay.checked=[1,4].includes(i);neon.checked=[0,2,4,7].includes(i);beat.checked=i===7;ratio.selectedIndex=[2,5].includes(i)?1:0;if(i===7)kind.selectedIndex=1;hook.value=['Tunggu sampai akhir!','Kok bisa?!','Detik penentu','', 'Lihat detik terakhir!','Fokus ke mekanik','Reaksinya…','Best moments'][i]}
for(let ev of ['dragover','dragleave','drop'])document.addEventListener(ev,e=>{e.preventDefault();document.body.classList.toggle('drag',ev==='dragover');if(ev==='drop'&&!busy&&e.dataTransfer.files.length){go(1);files.files=e.dataTransfer.files;files.onchange()}})
async function newGame(){
let n=gameName.value.trim(),f=picture.files[0],s=steam.value;if(!n||/[<>]/.test(n)||s&&!/^\d+$/.test(s))return alert('Periksa nama dan App ID.')
let i=data.findIndex(x=>x[0].toLowerCase()===n.toLowerCase())
if(i<0){let x=[n,'Custom','+','Momen terbaik '+n];i=data.push(x)-1;gamesExtra.push(x);localStorage.custom2=JSON.stringify(gamesExtra)}
if(f&&f.type.startsWith('image/')){await store2('covers','put',f,i);posters[i]=URL.createObjectURL(f)}
if(s){steamMap[i]=s;localStorage.steam2=JSON.stringify(steamMap);refreshCovers(true)}
findGame.value='';paint();changeBanner(0);sync.textContent='Game tersimpan';gameName.value=steam.value=picture.value=''}
async function refreshCovers(force=false){let ok=0
for(let [k,id] of Object.entries(steamMap)){let i=+k;if(!force&&Date.now()-Number(localStorage['checked'+id]||0)<86400000)continue
try{let r=await fetch('https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/'+id+'/header.jpg',{cache:'reload'});if(!r.ok)throw Error();let blob=await r.blob();(await createImageBitmap(blob)).close();await store2('covers','put',blob,i);posters[i]=URL.createObjectURL(blob);localStorage['checked'+id]=Date.now();ok++}catch{}}
if(force)sync.textContent=Object.keys(steamMap).length?ok+' cover diperbarui. Cover lama dipakai bila akses gagal.':'Tambahkan Steam App ID terlebih dahulu.';paint()}
function rankVideos(a){let rows=data.map(x=>[x[0],a.filter(y=>y.snippet.title.toLowerCase().includes(x[0].toLowerCase())).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);sync.textContent='Frekuensi nama game di judul video populer • '+(rows.map(x=>x.join(' × ')).join(' · ')||'belum ada kecocokan')}
paint();changeBanner(0);drawList();go(0);lucide.createIcons()
projects().catch(()=>recent.textContent='Aktifkan penyimpanan browser untuk proyek.')
;(async()=>{for(let i=0;i<data.length;i++){let f=await store2('covers','get',i);if(f)posters[i]=URL.createObjectURL(f)}refreshCovers()})()
function speech(){guard(async()=>{
if(!currentFile)throw Error('Pilih rekaman bersuara dari perangkat.')
aiInfo.textContent='Menyiapkan Whisper Tiny dan membaca audio…'
try{
const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.2')
env.allowLocalModels=false;env.backends.onnx.wasm.numThreads=1
const ac=new AudioContext({sampleRate:16000})
let audio
try{audio=(await ac.decodeAudioData(await currentFile.arrayBuffer())).getChannelData(0)}finally{await ac.close()}
check();let asr=await pipeline('automatic-speech-recognition','onnx-community/whisper-tiny',{device:'wasm',dtype:'q8'})
let rows=[]
try{for(let i=0;i<audio.length;i+=448000){check();aiInfo.textContent='Transkripsi '+Math.round(i/16000)+' detik…';let result=await asr(audio.slice(i,i+448000),{language:'indonesian',task:'transcribe',return_timestamps:true});for(let part of result.chunks||[])rows.push([i/16000+(part.timestamp[0]||0),i/16000+(part.timestamp[1]??28),part.text.trim()])}}finally{await asr.dispose()}
autoSubs=rows;sub.value='';aiInfo.textContent=rows.length+' subtitle • cek pratinjau sebelum ekspor.'
}catch(e){aiInfo.textContent='Transkripsi tidak selesai. Coba SRT jika format, RAM atau akses model terbatas.';throw e}
})}
function ocr(){guard(async()=>{
if(!v.duration)throw Error('Pilih video dulu')
let worker
try{v.pause();aiInfo.textContent='Memuat pembaca teks…'
if(!window.Tesseract)await new Promise((ok,fail)=>{let s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';s.onload=ok;s.onerror=()=>fail(Error('OCR tidak tersedia'));document.head.append(s)})
worker=await Tesseract.createWorker('eng');let c=document.createElement('canvas');c.width=560;c.height=168;let g=c.getContext('2d'),found=[]
for(let t=0;t<v.duration;t+=Math.max(1.5,v.duration/180)){await seek(t);g.drawImage(v,v.videoWidth*.2,0,v.videoWidth*.6,v.videoHeight*.35,0,0,560,168);let r=await worker.recognize(c);if(/SAVAGE|MANIAC/i.test(r.data.text)&&found.every(x=>t-x[2]>5))found.push([Math.max(0,t-len.value*.65),Math.min(v.duration,t+len.value*.35),t]);bar.value=t/v.duration;aiInfo.textContent='OCR • '+time(t)}
if(found.length){clips=found;show();mode.selectedIndex=1}aiInfo.textContent=found.length+' kandidat Savage / Maniac dari teks layar.'}catch(e){aiInfo.textContent='Pemindaian tidak selesai.';throw e}finally{await worker?.terminate()}
})}
const newsBox=document.createElement('div');$('feed').parentNode.after(newsBox)
async function latest(){if(!location.hostname.endsWith('.github.io'))return;try{let r=await fetch('https://raw.githubusercontent.com/'+location.hostname.split('.')[0]+'/'+location.pathname.split('/')[1]+'/main/radar.json',{cache:'no-store'}),d=await r.json();if(!d.at)return
newsBox.innerHTML='<h2>Radar terjadwal</h2><p>'+new Date(d.at).toLocaleString('id-ID')+'</p>'+d.news.map(([id,t,g])=>'<a target=_blank href="https://store.steampowered.com/news/app/'+Number(id)+'/view/'+encodeURIComponent(g)+'">'+esc(t)+'</a>').join('')+d.videos.map(([id,t,w])=>'<a target=_blank href="https://youtu.be/'+encodeURIComponent(id)+'">'+esc(t)+' · '+Number(w)+' views</a>').join('');if(d.videos.length)rankVideos(d.videos.map(x=>({snippet:{title:x[1]}})))}catch{}}
latest()
function thumbnails(){for(let el of games.querySelectorAll('[data-game]')){let i=Number(el.dataset.game);if(posters[i])el.firstChild.innerHTML='<img style="width:100%;height:100%;object-fit:cover;border-radius:10px" src="'+posters[i]+'">'}}
new MutationObserver(thumbnails).observe(games,{childList:true})
