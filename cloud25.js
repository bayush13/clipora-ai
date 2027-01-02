(()=>{
const $=id=>document.getElementById(id)
const studio=$('cloud25'),src=$('url25'),file=$('file25'),player=$('play25'),settings=$('config25'),connect=$('connect25'),keyInput=$('key25'),hostInput=$('host25')
let host=sessionStorage.cp25host||localStorage.cp25host||'',token=sessionStorage.cp25token||'',job=localStorage.cp25job||'',busy=false,linked=false,timer,mode='both',source='yt',last=''
const passKey='clipora.clip.pass1'
try{
 const pass=JSON.parse(localStorage.getItem(passKey))
 if(pass?.expires*1000>Date.now()&&/^https:\/\/[a-z0-9-]+\.up\.railway\.app$/.test(pass.host)&&pass.token.startsWith('clip1.')){
  host=pass.host;token=pass.token;$('keep432').checked=true
 }
}catch{}
hostInput.value=host||'https://clipora-cloud-production.up.railway.app'
function idFor(s){
 try{
 const u=new URL(s.includes('://')?s:'https://'+s),a=u.pathname.split('/').filter(Boolean)
 const id=u.hostname==='youtu.be'?a[0]:['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com'].includes(u.hostname)?a[0]==='watch'?u.searchParams.get('v'):['shorts','live','embed'].includes(a[0])?a[1]:'':''
 return ['https:','http:'].includes(u.protocol)&&/^[\w-]{11}$/.test(id||'')?id:''
 }catch{return ''}
}
function msg(s){$('notice25').textContent=s}
// Gaming split is opt-in. A fixed camera crop is useful for a stream overlay,
// even when the player leaves the frame. Browser preview uses local files only.
const frame44=document.createElement('div')
const ranges44=[['camWidth','Lebar kamera',10,65,25],['gameZoom','Zoom game',100,180,100],['camX','Kamera ↔',0,100,0],['camY','Kamera ↕',0,100,100],['gameX','Game ↔',0,100,50],['gameY','Game ↕',0,100,50]]
frame44.id='frame44'
frame44.innerHTML=`
<style>
@media(min-width:761px){
 #cloud25 #output25{align-self:start;position:sticky;top:74px;max-height:calc(94dvh - 74px);overflow:auto}
}
#cloud25 #frame44{padding:12px 14px;margin:12px 0;border:1px solid #514278;border-radius:15px;background:linear-gradient(120deg,#201933,#151725)}
#cloud25 #frame44 label{margin:2px 0;color:#e1ddf2}
#cloud25 #frame44 input[type=range]{padding:0;display:block;height:24px;accent-color:#b397ff;background:none;border:0;margin:0;cursor:pointer}
#cloud25 #frame44 input[type=checkbox]{width:auto;accent-color:#9063ff}
#cloud25 #frame44 canvas{display:block;width:100%;height:auto;border-radius:9px;min-width:0;background:#0e0c1a}
#cloud25 #frame44 #source44{cursor:crosshair}
#cloud25 #frame44 p{font-size:12px;margin:5px 0 8px}
#cloud25 #frame44 output{color:#8ff1db;float:right;font-size:12px}
#cloud25 #frame44 .views44{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:12px;align-items:center;margin-bottom:7px}
#cloud25 #frame44 #overlap44{color:#ffce97}
#cloud25 #frame44 small{font-size:11px;font-weight:600;display:block;padding:4px 0;color:#bca6ff}
#cloud25 #frame44 .opts25{gap:3px 14px}
</style>
<label><input type="checkbox" id="split44"> <b>Kamera + game</b> · 9:16</label>
<div id="controls44" hidden>
<p>Kamera 30% di atas, game di bawah. Potongan tetap untuk semua klip. Sisi game dapat terpotong.</p>
<label><input type="checkbox" id="center44"> Klip lama dengan latar buram</label>
<p id="centerHint44" hidden>Hanya gunakan jika video 16:9 ada di tengah layar vertikal.</p>
<div class="views44">
<div><small id="previewLabel44">Sumber</small>
<canvas id="source44" width="576" height="324" aria-label="Area kamera ungu dan game hijau"></canvas>
<label id="seekLabel44" hidden>Waktu <output id="seconds44"></output><input type="range" id="camSeek44" min="0" max="1" step=".1" value="0"></label>
</div>
<div><small>Hasil 9:16</small><canvas id="result44" width="270" height="480" aria-label="Tata letak hasil"></canvas></div>
</div>
<p id="previewHint44"></p>
<p id="overlap44" hidden>Area kamera dan game bertumpuk. Geser atau perbesar game jika wajah muncul dua kali.</p>
<p>Ketuk gambar sumber untuk memusatkan kamera. Gunakan penggeser untuk penyesuaian.</p>
<label>Posisi kamera
<select id="corner44"><option value="0,100">Kiri bawah</option><option value="100,100">Kanan bawah</option><option value="0,0">Kiri atas</option><option value="100,0">Kanan atas</option><option value="custom" disabled>Manual</option></select>
</label>
<div class="opts25">${ranges44.map(([id,label,min,max,value])=>`<label>${label}<output id="${id}Out44"></output><input type="range" min="${min}" max="${max}" value="${value}" id="${id}44"></label>`).join('')}</div>
</div>`
$('ratio25').closest('label').after(frame44)
const video44=document.createElement('video')
video44.muted=true
video44.playsInline=true
video44.preload='auto'
let splitServer44=false,loaded44,blob44='',sourceRect44=null
const opts44=()=>Object.fromEntries([['center',$('center44').checked],...ranges44.map(([id])=>[id,+$(id+'44').value])])
const active44=()=>!frame44.hidden&&$('split44').checked

function unload44(){
 if(!loaded44)return
 loaded44=null
 video44.removeAttribute('src'); video44.load()
 if(blob44)URL.revokeObjectURL(blob44)
 blob44=''
}
function refresh44(){
 frame44.hidden=$('ratio25').value!=='9:16'||$('cloudGenre3').value!=='gaming'
 $('controls44').hidden=!active44()
 const next=active44()&&studio.open&&(source==='demo'?'demo.mp4':source==='file'&&file.files[0])
 if(next!==loaded44){
  unload44()
  $('seekLabel44').hidden=true
  if(next){
   loaded44=next
   video44.src=typeof next==='string'?next:(blob44=URL.createObjectURL(next))
  }
 }
 if(active44())draw44()
}
video44.onloadedmetadata=()=>{
 if(!loaded44)return
 const duration=video44.duration
 if(Number.isFinite(duration)&&duration>0){
  $('camSeek44').max=Math.max(0,duration-.1)
  $('camSeek44').value=Math.min(1,duration/2)
  $('seekLabel44').hidden=false
  video44.currentTime=+$('camSeek44').value
 }
 draw44()
}
video44.onloadeddata=video44.onseeked=video44.onerror=draw44

// Same percentage anchors and even pixel boundaries as cutter.gaming_filter.
function draw44(){
 if(!active44())return
 const o=opts44(),v=video44,ready=!!loaded44&&!v.error&&v.readyState>=2
 const even=n=>2*Math.floor(n/2)
 const W=ready?even(v.videoWidth):1280,H=ready?even(v.videoHeight):720
 const w=o.center?even(Math.min(W,H*16/9)):W,h=o.center?even(Math.min(H,W*9/16)):H
 if(w<4||h<4)return
 const x0=even((W-w)/2),y0=even((H-h)/2)
 const src=$('source44'),dst=$('result44')
 src.width=Math.max(2,Math.round(Math.min(576,420*w/h)))
 src.height=Math.max(2,Math.round(Math.min(420,576*h/w)))
 const a=src.getContext('2d'),b=dst.getContext('2d')
 const sx=src.width/w,sy=src.height/h
 if(ready)a.drawImage(v,x0,y0,w,h,0,0,src.width,src.height)
 else {a.fillStyle='#0e0c1a';a.fillRect(0,0,src.width,src.height)}
 function region(ratio,pct,X,Y,top,height,color,label,zoom=100){
  const rw=even(Math.min(w*pct/100,h*ratio)*100/zoom),rh=even(rw/ratio)
  const x=even((w-rw)*X/100),y=even((h-rh)*Y/100)
  a.strokeStyle=color;a.lineWidth=5
  a.strokeRect(x*sx,y*sy,rw*sx,rh*sy)
  if(ready&&rw&&rh)b.drawImage(v,x+x0,y+y0,rw,rh,0,top,270,height)
  else{
   a.fillStyle=b.fillStyle=color+'35';a.fillRect(x*sx,y*sy,rw*sx,rh*sy);b.fillRect(0,top,270,height)
   b.fillStyle=a.fillStyle=color;b.font='bold 25px Arial';a.font='bold 24px Arial';a.textAlign=b.textAlign='center'
   b.fillText(label,135,top+height/2+8);a.fillText(label,(x+rw/2)*sx,(y+rh/2)*sy+8,rw*sx)
  }
  return {rw,rh,w,h,x,y}
 }
 b.clearRect(0,0,270,480)
 const game=region(270/336,100,o.gameX,o.gameY,144,336,'#75f1d1','Game',o.gameZoom)
 sourceRect44=region(270/144,o.camWidth,o.camX,o.camY,0,144,'#bf92ff','Kamera')
 const cam=sourceRect44
 $('overlap44').hidden=game.x+game.rw<=cam.x||game.y+game.rh<=cam.y||cam.x+cam.rw<=game.x||cam.y+cam.rh<=game.y
 $('gameX44').disabled=game.rw===w
 $('gameY44').disabled=h-game.rh<4
 $('centerHint44').hidden=!o.center
 $('seconds44').textContent=(+$('camSeek44').value).toFixed(1)+' dtk'
 $('previewLabel44').textContent=ready?'Sumber':'Skema 16:9'
 $('previewHint44').textContent=ready?'Ungu = kamera · Hijau = game'+(!o.center&&H>W?' · Jika ada latar buram, centang opsi klip lama.':''):loaded44?(v.error?'Pratinjau gagal. Coba MP4 H.264.':'Memuat pratinjau…'):'Skema posisi saja. Pilih File video untuk melihat cuplikan asli.'
 for(const [id] of ranges44)$(id+'Out44').textContent=$(id+'44').disabled?'Pas':o[id]+'%'
}
$('source44').onclick=e=>{
 if(busy||!sourceRect44)return
 const {w,h,rw,rh}=sourceRect44,box=e.currentTarget.getBoundingClientRect()
 const anchor=(size,crop,t)=>Math.round(100*(t*size-crop/2)/Math.max(1,size-crop))
 $('camX44').value=anchor(w,rw,(e.clientX-box.left)/box.width)
 $('camY44').value=anchor(h,rh,(e.clientY-box.top)/box.height)
 $('corner44').value='custom'
 draw44()
}
frame44.oninput=e=>{
 const id=e.target.id
 if(id==='corner44')[$('camX44').value,$('camY44').value]=e.target.value.split(',')
 if(['camX44','camY44'].includes(id))$('corner44').value='custom'
 if(id==='camSeek44'&&loaded44)video44.currentTime=+e.target.value
 if(id==='split44')refresh44()
 else draw44()
}

function selection(){
 refresh44()
 const size=+$('size25').value, fps=+$('fps25').value
 $('warn25').textContent=(size>=1440?'Eksperimental • Untuk Railway Free, coba 1 klip 5 detik. Ekspor bisa gagal jika RAM habis.':size===0?'Otomatis memilih 480p atau 720p sesuai sumber.':size===1080?'Full HD bisa memerlukan lebih banyak RAM.':'')+(fps===60?' 60 fps jika sumber mendukung, selain itu 30 fps.':'')
 $('warn25').hidden=!$('warn25').textContent
 $('spec25').textContent=(size?size+'p':'Auto')+'  /  '+$('ratio25').value+'  /  '+fps+' FPS'
}
let compatible=false
const remote=$('remote261'),addr=$('address261'),permit=$('permit261'),fallback=$('fallback261')
addr.oninput=()=>permit.checked=false
studio.querySelectorAll('[data-alt]').forEach(b=>b.onclick=()=>{
 choose(b.dataset.alt)
 settings.scrollIntoView({behavior:'smooth',block:'start'})
})
function choose(k){
 fallback.hidden=true
 permit.checked=false
 remote.hidden=!['drive','link'].includes(k)
 if(k!==source)addr.value=''
 $('title261').textContent=k==='drive'?'Google Drive':'Tautan langsung'
 $('guide261').textContent=k==='drive'?'Tempel link satu file yang bisa diunduh tanpa login. Railway mengambil video langsung dari Drive.':'Gunakan URL HTTPS yang langsung mengunduh MP4, MOV, WebM atau MKV.'
 addr.placeholder=k==='drive'?'https://drive.google.com/file/d/…':'https://…/video.mp4'

 source=k
 studio.querySelectorAll('[data-source25]').forEach(b=>b.classList.toggle('sel25',b.dataset.source25===k))
 for(const n of ['yt','file','demo'])$(n+'Area25').hidden=k!==n
 $('allow25').checked=false
 if(k==='demo')$('sec25').value='5'
 msg('');selection()
}
studio.querySelectorAll('[data-source25]').forEach(b=>b.onclick=()=>choose(b.dataset.source25))
studio.querySelectorAll('[data-mode25]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode25;studio.querySelectorAll('[data-mode25]').forEach(x=>x.classList.toggle('sel25',x===b))})
let metaSeq=0,editJob=''
async function describe432(){
 const seq=++metaSeq,id=idFor(src.value.trim()),label=$('meta432')
 label.textContent=''
 if(!id)return
 const x=rows22.find(x=>x.id===id)
 if(x){
  label.textContent=x.title+' · '+(x.channel||'Channel tidak tersedia')+' · '+category432(x)+' · '+trend432(x)
  return
 }
 label.textContent='Mencari nama channel…'
 try{
  const r=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+id),{referrerPolicy:'no-referrer',signal:AbortSignal.timeout(6000)})
  if(!r.ok)throw Error()
  const data=await r.json()
  if(seq===metaSeq)label.textContent=data.title+' · '+data.author_name+' · Tren belum diketahui'
 }catch{if(seq===metaSeq)label.textContent='Channel dan tren belum tersedia. Link masih bisa diproses jika diizinkan.'}
}
window.short432=(url)=>{
 $('err432').textContent=''
 if(busy){$('err432').textContent='Tunggu proses Clipper selesai.';return}
 const id=idFor(url)
 if(!id){$('err432').textContent='Tempel URL satu video YouTube, Shorts atau youtu.be.';return}
 const item=rows22.find(x=>x.id===id)
 window.open25('https://youtu.be/'+id)
 studio.querySelector('[data-mode25=shorts]').click()
 $('ratio25').value='9:16';$('sec25').value='30';$('num25').value='1'
 $('cloudGenre3').value=(item?category432(item):$('cat432').value)==='Game'?'gaming':'podcast'
 $('auto432').checked=true
 selection()
}

src.oninput=()=>{
 const a=src.value.trim().split('|')
 if(a.length===6&&idFor(a[0])){
 src.value=a[0]
 for(const b of studio.querySelectorAll('[data-mode25]'))if(b.dataset.mode25===a[1])b.click()
 ;['sec25','num25','ratio25','size25'].forEach((id,i)=>{if([...$(id).options].some(o=>o.value===a[i+2]))$(id).value=a[i+2]})
 }
 $('allow25').checked=false
 describe432();msg(src.value&&!idFor(src.value)?'Periksa link satu video YouTube.':'');selection()
}
settings.onchange=selection
async function request(path,opt={}){
 const r=await fetch(host+path,{...opt,headers:{Authorization:'Bearer '+token,...opt.headers},redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(opt.body?600000:45000)})
 const d=await r.json().catch(()=>({}))
 if(r.status===401){online(false);if(token.startsWith('clip1.')){localStorage.removeItem(passKey);token=''}openPanel()}
 if(!r.ok){const e=Error(d.detail||'Server belum siap. Periksa deployment Railway.');e.status=r.status;throw e}
 return d
}
function online(ok){
 linked=ok
 $('status25').classList.toggle('ok25',ok)
 $('status25').textContent=ok?(/localhost|127\.0\.0\.1/.test(host)?'● Uji lokal':'● Terhubung'):'Hubungkan Railway'
}
function openPanel(){if(studio.open&&!connect.open)connect.showModal()}
$('status25').onclick=openPanel
$('skip25').onclick=()=>connect.close()
function lock(on){
 if(!on)stop.hidden=true
 busy=on
 settings.disabled=on
 $('go25').disabled=on
 $('go25').textContent=on?'Memproses…':'✦  Generate Highlight'
 $('join25').disabled=on
}
function reset(){
 fallback.hidden=true
 player.pause();player.removeAttribute('src');player.load();player.hidden=true;$('art25').hidden=false
 $('list25').replaceChildren();$('delete25').hidden=true;last=''
}
function progress(p,s){$('phase25').textContent=s;$('pct25').textContent=p+'%';$('fill25').style.width=p+'%'}
async function join(){
 if(busy)return
 const err=$('err25');err.textContent=''
 let u
 try{
 u=new URL(hostInput.value.trim())
 if(!(u.protocol==='https:'&&/^[a-z0-9-]+\.up\.railway\.app$/.test(u.hostname))&&!(location.hostname==='127.0.0.1'&&u.hostname==='127.0.0.1'&&u.protocol==='http:'))throw Error()
 if(u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error()
 }catch{err.textContent='Gunakan alamat https://nama-layanan.up.railway.app tanpa tambahan path.';return}
 if(u.origin!==host&&!keyInput.value.trim()){err.textContent='Masukkan kunci untuk domain ini.';return}
 if(u.origin!==host){token='';reset();job='';localStorage.removeItem('cp25job');sessionStorage.removeItem('cp25token');sessionStorage.removeItem('cp25host')}
 host=u.origin
 token=keyInput.value.trim()||token
 if(token.startsWith('clip1.')&&!$('keep432').checked){err.textContent='Tekan Lupakan untuk menghapus token tersimpan.';return}
 if(!token.startsWith('clip1.')&&!/^[\w-]{24,}$/.test(token)){err.textContent='Masukkan CLIPORA_KEY minimal 24 karakter.';return}
 $('join25').disabled=true;err.textContent='Memeriksa layanan…'
 try{
 const d=await request('/api/status')
 if(d.version!=='3.0')throw Error()
 if($('keep432').checked&&!token.startsWith('clip1.')){
  const pass=await request('/api/clip-session',{method:'POST'})
  if(!pass.token?.startsWith('clip1.')||pass.expires*1000<=Date.now())throw Error()
  localStorage.setItem(passKey,JSON.stringify({host,token:pass.token,expires:pass.expires}))
  token=pass.token
 }else if(!token.startsWith('clip1.')){
  localStorage.removeItem(passKey);sessionStorage.cp25host=host;sessionStorage.cp25token=token
 }
 splitServer44=d.gamingSplit===true
 compatible=true;online(true);localStorage.cp25host=host
 keyInput.value='';err.textContent='';connect.close();msg('')
 if(job)poll()
 }catch(e){online(false);openPanel();err.textContent=e.status===401?'Kunci tidak cocok.':'Gagal terhubung. Periksa domain, variabel dan status Railway.'}
 finally{$('join25').disabled=busy}
}
$('join25').onclick=join
$('forget25').onclick=()=>{
 if(busy){$('err25').textContent='Tunggu ekspor selesai.';return}
 localStorage.removeItem(passKey);$('keep432').checked=false
 clearTimeout(timer);sessionStorage.removeItem('cp25token');sessionStorage.removeItem('cp25host');localStorage.removeItem('cp25host');localStorage.removeItem('cp25job')
 token=host=job=hostInput.value=keyInput.value='';online(false);reset();progress(0,'Menunggu sumber');$('note25').textContent='Koneksi dilepas.';openPanel()
}
let scan='balanced'
const stop=$('stop26')
studio.querySelectorAll('[data-scan]').forEach(b=>b.onclick=()=>{
 scan=b.dataset.scan
 studio.querySelectorAll('[data-scan]').forEach(x=>x.classList.toggle('sel25',x===b))
 $('hint26').textContent={fast:'Prioritaskan kecepatan. Momen singkat bisa terlewat.',balanced:'Gerakan dan lonjakan audio · Periksa lebih banyak kandidat.',quality:'Pindai seluruh video dengan 2 sampel per detik.'}[scan]
})
stop.onclick=async()=>{
 stop.disabled=true
 try{await request('/api/jobs/'+job+'/cancel',{method:'POST'})}
 catch{stop.disabled=false;msg('Gagal membatalkan. Periksa koneksi.')}
}
function render(d){
 stop.hidden=d.done
 stop.disabled=!!d.cancel
 stop.textContent=d.cancel?'Membatalkan…':'Batalkan proses'

 progress(d.progress,d.message)
 if(d.error){fallback.hidden=!d.fallback;msg(d.error);$('note25').textContent=d.error;return}
 if(!d.done){$('note25').textContent=d.scan!=null?'Tahap ini '+d.scan+'%'+(d.eta!=null?' · Sisa tahap ± '+d.eta+' detik':' · Menghitung waktu…'):'Biarkan halaman terbuka hingga ekspor selesai.';return}
 if(last===job)return
 last=job
 $('note25').textContent='Sumber '+d.source.join(' × ')+' → '+d.width+' × '+d.height+' · '+d.fps+' fps. Unduh sebelum '+new Date(d.expires*1000).toLocaleTimeString('id-ID')+' atau sebelum server berhenti.'
 $('art25').hidden=true;player.hidden=false
 d.files.forEach((name,i)=>{
 const url=host+'/media/'+job+'/'+encodeURIComponent(name)
 const row=document.createElement('div'),b=document.createElement('button'),a=document.createElement('a')
 b.textContent=name==='Montage.mp4'?'▶  Montage':'▶  Klip '+(i+1)+'   ·   '+d.starts[i]+' dtk'
 b.onclick=()=>{player.src=url;player.play().catch(()=>{});player.scrollIntoView({block:'center',behavior:'smooth'})}
 a.href=url+'?save=1';a.rel='noreferrer';a.download=name;a.textContent='Unduh ↓'
 const card=document.createElement('div')
 card.className='clip3'
 const edit=document.createElement('button')
 edit.textContent='Edit'
 edit.onclick=()=>editCloud3(url,name,edit)
 row.className='row'
 if(name!=='Montage.mp4'&&d.ratings)card.innerHTML='<span class=score3>Viral Score · '+Number(d.ratings[i])+'/100</span>'
 row.append(b,edit,a);card.append(row);$('list25').append(card)
 if(!i){
  player.src=url
  if(editJob===job&&studio.open&&name!=='Montage.mp4'){
   editJob='';setTimeout(()=>{if(studio.open&&edit.isConnected)edit.click()},100)
  }
 }
 })
 const batch=document.createElement('button')
 batch.textContent='↓ Unduh semua · ZIP'
 batch.onclick=()=>cloudZip3(batch,Array.from($('list25').querySelectorAll('a')))
 $('list25').append(batch)
 $('delete25').hidden=false
 if(innerWidth<760&&studio.open)$('output25').scrollIntoView({block:'start',behavior:'smooth'})
}
async function poll(){
 clearTimeout(timer)
 try{
 const d=await request('/api/jobs/'+job)
 if(!Array.isArray(d.files))throw Error()
 lock(!d.done);render(d)
 if(!d.done)timer=setTimeout(poll,700)
 }catch(e){
 lock(false)
 if(e.status===404){job='';localStorage.removeItem('cp25job');reset();progress(0,'Sesi berakhir');$('note25').textContent=e.message}
 else{online(false);msg('Koneksi terputus. Hubungkan kembali untuk memeriksa hasil.')}
 }
}
$('delete25').onclick=async()=>{
 if(!confirm('Hapus hasil sesi ini di server?'))return
 try{await request('/api/jobs/'+job,{method:'DELETE'});job='';localStorage.removeItem('cp25job');reset();progress(0,'Menunggu sumber');$('note25').textContent='Hasil sesi dihapus.'}catch{msg('Hasil belum berhasil dihapus.')}
}
$('go25').onclick=async()=>{
 if(busy)return
 if(!linked){openPanel();return}
 const id=source==='yt'?idFor(src.value.trim()):source.toUpperCase()
 if(!id)return msg('Tempel link video YouTube yang lengkap.')
 if(source==='yt'&&!$('allow25').checked)return msg('Akses otomatis memerlukan izin YouTube dan pemegang hak. Gunakan File jika memiliki rekaman asli.')
 if(source==='file'&&(!file.files[0]||file.files[0].size>400*1024*1024))return msg('Pilih file video hingga 400 MB.')
 if(last&&!confirm('Daftar hasil akan diganti. Sudah mengunduh hasil sebelumnya?'))return
 const d={key:id,genre:cloudGenre3.value,mode,scan,allowed:$('allow25').checked}
 if(active44()){
  if(!splitServer44)return msg('Pembaruan Railway diperlukan untuk Kamera + game. Unggah server.py dan cutter.py terbaru, lalu hubungkan lagi.')
  d.gamingSplit=opts44()
 }
 if(!remote.hidden){
  if(!compatible)return msg('Perbarui server.py ke 2.6.1 di Railway lalu hubungkan ulang.')
  try{
   const u=new URL(addr.value.trim())
   if(u.protocol!=='https:'||u.username||u.password||u.href.length>4096)throw Error()
   if(source==='drive'&&!['drive.google.com','drive.usercontent.google.com'].includes(u.hostname))return msg('Gunakan link berbagi Google Drive.')
   d.url=u.href
  }catch{return msg('Periksa tautan HTTPS. Maksimal 4096 karakter.')}
  if(!permit.checked)return msg('Konfirmasi izin penggunaan video.')
  d.permit=true
 }
 for(const k of ['sec','num','size','ratio','fps'])d[k]=$(k+'25').value
 msg('');lock(true);reset();progress(0,source==='file'?'Mengunggah video':'Menyiapkan ekspor')
 $('note25').textContent='Menghubungi server…'
 if(innerWidth<760)$('output25').scrollIntoView({behavior:'smooth',block:'center'})
 try{
 const r=await request('/api/jobs',{method:'POST',headers:{'X-Clipora':JSON.stringify(d)},body:source==='file'?file.files[0]:undefined})
 if(!r.id)throw Error()
 job=localStorage.cp25job=r.id;editJob=$('auto432').checked?job:'';poll()
 }catch(e){lock(false);progress(0,'Belum diproses');$('note25').textContent=e.status?e.message:'Periksa koneksi atau coba file lebih kecil.';msg($('note25').textContent)}
}
window.open25=(s='',configure=false)=>{
 if(s&&!busy){choose(s==='DEMO'?'demo':'yt');if(s!=='DEMO'){src.value=s;src.oninput()}}
 if(!studio.open)studio.showModal()
 refresh44()
 studio.scrollTop=0
 if(configure){openPanel();return}
 if(!linked&&!token)openPanel()
 if(!linked&&token)join()
}
studio.onclose=()=>{player.pause();unload44()}
selection()
})()
