(()=>{
const $=id=>document.getElementById(id)
const studio=$('cloud25'),src=$('url25'),file=$('file25'),player=$('play25'),settings=$('config25'),connect=$('connect25'),keyInput=$('key25'),hostInput=$('host25')
let host=sessionStorage.cp25host||localStorage.cp25host||'',token=sessionStorage.cp25token||'',job=localStorage.cp25job||'',busy=false,linked=false,timer,mode='both',source='yt',last=''
hostInput.value=host
function idFor(s){
 try{
 const u=new URL(s.includes('://')?s:'https://'+s),a=u.pathname.split('/').filter(Boolean)
 const id=u.hostname==='youtu.be'?a[0]:['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com'].includes(u.hostname)?a[0]==='watch'?u.searchParams.get('v'):['shorts','live','embed'].includes(a[0])?a[1]:'':''
 return ['https:','http:'].includes(u.protocol)&&/^[\w-]{11}$/.test(id||'')?id:''
 }catch{return ''}
}
function msg(s){$('notice25').textContent=s}
function selection(){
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
src.oninput=()=>{
 const a=src.value.trim().split('|')
 if(a.length===6&&idFor(a[0])){
 src.value=a[0]
 for(const b of studio.querySelectorAll('[data-mode25]'))if(b.dataset.mode25===a[1])b.click()
 ;['sec25','num25','ratio25','size25'].forEach((id,i)=>{if([...$(id).options].some(o=>o.value===a[i+2]))$(id).value=a[i+2]})
 }
 $('allow25').checked=false
 msg(src.value&&!idFor(src.value)?'Periksa link satu video YouTube.':'');selection()
}
settings.onchange=selection
async function request(path,opt={}){
 const r=await fetch(host+path,{...opt,headers:{Authorization:'Bearer '+token,...opt.headers},redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(opt.body?600000:45000)})
 const d=await r.json().catch(()=>({}))
 if(!r.ok){const e=Error(d.detail||'Server belum siap. Periksa deployment Railway.');e.status=r.status;throw e}
 return d
}
function online(ok){
 linked=ok
 $('status25').classList.toggle('ok25',ok)
 $('status25').textContent=ok?(/localhost|127\.0\.0\.1/.test(host)?'● Uji lokal':'● Terhubung'):'Hubungkan Railway'
}
function openPanel(){connect.hidden=false;studio.scrollTop=0}
$('status25').onclick=()=>{connect.hidden=!connect.hidden;studio.scrollTop=0}
$('skip25').onclick=()=>connect.hidden=true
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
 if(u.origin!==host){reset();job='';localStorage.removeItem('cp25job');sessionStorage.removeItem('cp25token');sessionStorage.removeItem('cp25host')}
 host=u.origin
 token=keyInput.value.trim()||token
 if(!/^[\w-]{24,}$/.test(token)){err.textContent='Masukkan CLIPORA_KEY minimal 24 karakter.';return}
 $('join25').disabled=true;err.textContent='Memeriksa layanan…'
 try{
 const d=await request('/api/status')
 if(d.version!=='3.0')throw Error()
 compatible=true;online(true);localStorage.cp25host=sessionStorage.cp25host=host;sessionStorage.cp25token=token
 keyInput.value='';err.textContent='';connect.hidden=true;msg('')
 if(job)poll()
 }catch(e){online(false);openPanel();err.textContent=e.status===401?'Kunci tidak cocok.':'Gagal terhubung. Periksa domain, variabel dan status Railway.'}
 finally{$('join25').disabled=busy}
}
$('join25').onclick=join
$('forget25').onclick=()=>{
 if(busy){$('err25').textContent='Tunggu ekspor selesai.';return}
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
 if(!i)player.src=url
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
 job=localStorage.cp25job=r.id;poll()
 }catch(e){lock(false);progress(0,'Belum diproses');$('note25').textContent=e.status?e.message:'Periksa koneksi atau coba file lebih kecil.';msg($('note25').textContent)}
}
window.open25=(s='')=>{
 if(s&&!busy){choose(s==='DEMO'?'demo':'yt');if(s!=='DEMO'){src.value=s;src.oninput()}}
 if(!studio.open)studio.showModal()
 studio.scrollTop=0
 connect.hidden=linked||!!token
 if(!linked&&token)join()
}
studio.onclose=()=>player.pause()
selection()
})()
