(()=>{
const $=x=>document.getElementById(x)
const remember=(k,v)=>{try{sessionStorage.setItem('cp24'+k,v)}catch{}}
const read=k=>{try{return sessionStorage.getItem('cp24'+k)||''}catch{return ''}}
let token=read('token'),base=read('base')||location.origin,job=read('job'),kind='both',active=false,connected=false,timer,shown=''
const pair=location.hash.match(/^#pair=([A-Za-z0-9_-]{32})$/)
if(pair){token=pair[1];base=location.origin;history.replaceState(null,'',location.pathname+location.search);remember('token',token);remember('base',base)}
function idFor(s){
 if(s==='DEMO')return s
 try{
 const u=new URL(s.includes('://')?s:'https://'+s),parts=u.pathname.split('/').filter(Boolean)
 if(!['https:','http:'].includes(u.protocol))return ''
 let id=u.hostname==='youtu.be'?parts[0]:['www.youtube.com','youtube.com','m.youtube.com','music.youtube.com'].includes(u.hostname)?parts[0]==='watch'?u.searchParams.get('v'):['live','shorts','embed'].includes(parts[0])?parts[1]:'':''
 return /^[\w-]{11}$/.test(id||'')?id:''
 }catch{return ''}
}
function update(){
 const text=$('src24').value.trim(),key=idFor(text)
 $('permit24').hidden=key==='DEMO'
 $('hint24').textContent=!text?'Video biasa, Shorts, atau rekaman live yang sudah selesai.':key==='DEMO'?'Demo bawaan • 15 detik • Tanpa akses YouTube':key?'File lokal yang cocok • Sumber/'+key+'.mp4':'Tempel link untuk satu video YouTube.'
 $('bad24').textContent=''
 $('allow24').checked=false
}
async function call(path,data){
 const r=await fetch(base+'/api/'+path,{cache:'no-store',redirect:'error',headers:{'Authorization':'Bearer '+token,...(data?{'Content-Type':'application/json'}:{})},method:data?'POST':'GET',body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(8000)})
 if(!r.ok){let e=new Error((await r.json().catch(()=>({}))).detail||'Server tidak tersedia.');e.status=r.status;throw e}
 return r.json()
}
function online(ok){
 connected=ok;$('conn24').textContent=ok?'● Laptop terhubung':'Hubungkan laptop'
 $('conn24').classList.toggle('paired24',ok)
}
async function connect(){
 try{
 if(!token)throw Error()
 const data=await call('status')
 if(data.version!=='2.4')throw Error()
 online(true);remember('token',token);remember('base',base);$('address24').value='';$('pair24').hidden=true
 if(job)poll()
 }catch{online(false);$('pair24').hidden=false;$('pairMsg24').textContent='Jika browser memblokir koneksi, buka tautan laptop atau pindai QR langsung. Proyek lama tetap di alamat semula.'}
}
$('conn24').onclick=()=>{$('pair24').hidden=!$('pair24').hidden;$('desk24').scrollTop=0}
$('join24').onclick=()=>{
 try{
 let u=new URL($('address24').value.trim()),m=u.hash.match(/^#pair=([\w-]{32})$/)
 if(!m||u.protocol!=='http:'||!/^((127|10)\.\d+|192\.168|172\.(1[6-9]|2\d|3[01]))\.\d+\.\d+$/.test(u.hostname)||u.username||u.password)throw Error()
 base=u.origin;token=m[1];connect()
 }catch{$('pairMsg24').textContent='Gunakan tautan lengkap termasuk #pair= dari terminal laptop.'}
}
function progress(p,title){$('fill24').style.width=p+'%';$('percent24').textContent=p+'%';$('stage24').textContent=title}
function working(b){active=b;for(const el of $('desk24').querySelectorAll('.cols24>.pane24:first-child :is(button,select,input)'))el.disabled=b}
function view(d){
 progress(d.progress,d.message)
 if(d.error){$('info24').textContent=d.error;$('bad24').textContent=d.error;return}
 if(!d.done){$('info24').textContent='Progres per tahap • Biarkan server laptop menyala.';return}
 if(shown===job)return
 shown=job
 if(innerWidth<741&&$('desk24').open)setTimeout(()=>{if($('desk24').open)$('desk24').scrollTo({top:$('desk24').scrollHeight,behavior:'smooth'})},180)
 $('info24').textContent=(d.key==='DEMO'?'Demo Neon Run':d.key)+' · '+d.files.length+' video · Clipora24/Hasil'
 const video=$('player24');$('visualText').hidden=true;video.hidden=false;$('files24').replaceChildren()
 d.files.forEach((f,i)=>{
 const url=base+'/media/'+job+'/'+encodeURIComponent(f)
 const row=document.createElement('div'),play=document.createElement('button'),link=document.createElement('a')
 play.textContent=f==='Montage.mp4'?'▶  Montage':'▶  Klip '+(i+1)+' · '+d.starts[i]+'s'
 play.onclick=()=>{video.src=url;video.play().catch(()=>{});video.scrollIntoView({behavior:'smooth',block:'center'})}
 link.href=url+'?save=1';link.download=f;link.textContent='Unduh ↓'
 row.append(play,link);$('files24').append(row)
 if(!i)video.src=url
 })
}
async function poll(){
 clearTimeout(timer)
 try{
 const d=await call('jobs/'+job);working(!d.done);view(d)
 if(!d.done)timer=setTimeout(poll,800)
 }catch(e){
 working(false)
 if(e.status===404){job='';remember('job','');$('info24').textContent=e.message}
 else{online(false);$('bad24').textContent='Koneksi putus. Hubungkan lagi atau periksa folder Hasil di laptop.'}
 }
}
$('make24').onclick=async()=>{
 if(active)return
 let key=idFor($('src24').value.trim())
 if(!key){$('bad24').textContent='Masukkan link atau pilih Demo Neon Run.';$('src24').focus();return}
 if(!connected){$('pair24').hidden=false;$('desk24').scrollTop=0;$('pairMsg24').textContent='Sambungkan laptop terlebih dahulu.';return}
 const line=[key==='DEMO'?key:'https://youtu.be/'+key,kind,...['length24','count24','ratio24','res24'].map(k=>$(k).value)].join('|')
 working(true);$('bad24').textContent=''
 try{
 const res=await call('jobs',{line,allowed:$('allow24').checked})
 job=res.id;remember('job',job);$('files24').replaceChildren();$('player24').pause();$('player24').hidden=true;$('visualText').hidden=false;$('visualText').textContent=key==='DEMO'?'Demo Neon Run':key
 progress(1,'Memulai');poll()
 if(innerWidth<741)$('result24').scrollIntoView({block:'start',behavior:'smooth'})
 }catch(e){working(false);$('bad24').textContent=e.status?e.message:'Gagal tersambung. Buka ulang tautan dari laptop.';if(!e.status||e.status===401)online(false)}
}
$('src24').oninput=update
$('try24').onclick=()=>{$('src24').value='DEMO';$('length24').value=5;update()}
document.querySelectorAll('[data-kind24]').forEach(btn=>btn.onclick=()=>{kind=btn.dataset.kind24;document.querySelectorAll('[data-kind24]').forEach(x=>x.classList.toggle('picked24',x===btn))})
window.openDirect=(s='')=>{if(s&&!active){$('src24').value=s;update()}$('desk24').showModal();$('desk24').scrollTop=0;if(!connected)$('pair24').hidden=false}
$('desk24').onclose=()=>$('player24').pause()
if(token)connect()
})()