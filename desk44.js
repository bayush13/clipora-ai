'use strict';
(()=>{
 // Hand off a short local file, never credentials or a backend media URL.
 document.querySelector('.speech44').onclick=e=>{
  if(!currentFile||!window.BroadcastChannel)return
  e.preventDefault()
  if(busy)return msg('Tunggu ekspor selesai.')
  if(currentFile.size>80*1024**2||v.duration>120.05)return msg('Ekspor klip hingga 120 detik dan 80 MB, lalu buka file itu di Subtitle AI.')
  const file=currentFile,nonce=crypto.randomUUID(),channel=new BroadcastChannel('subtitle-'+nonce)
  const timeout=setTimeout(()=>{channel.close();msg('Transfer kedaluwarsa. Buka file melalui galeri di Subtitle AI.')},45000)
  channel.onmessage=e=>{
   if(e.data==='ready')channel.postMessage(file)
   if(e.data==='received'){clearTimeout(timeout);channel.close()}
  }
  v.pause();window.open('subtitle44.html#clip-'+nonce,'_blank','noopener')
  msg('Video sumber akan dibuka di tab Subtitle AI tanpa efek editor. Jika diblokir, buka dari galeri.')
 }
 $('from45').onclick=e=>{
  if(!currentFile||!window.BroadcastChannel)return
  e.preventDefault()
  if(busy)return msg('Tunggu ekspor selesai.')
  if(currentFile.size>80*1024**2||v.duration>120.05)return msg('Ekspor klip hingga 120 detik dan 80 MB, lalu buka dari galeri di Auto Edit.')
  const file=currentFile instanceof File?currentFile:new File([currentFile],'Klip.mp4',{type:currentFile.type})
  const nonce=crypto.randomUUID(), channel=new BroadcastChannel('auto45-'+nonce)
  const timeout=setTimeout(()=>{channel.close();msg('Transfer kedaluwarsa. Buka video dari galeri di Auto Edit.')},45000)
  channel.onmessage=e=>{
   if(e.data==='ready')channel.postMessage(file)
   if(e.data==='received'){clearTimeout(timeout);channel.close()}
  }
  v.pause();window.open('auto45.html#clip-'+nonce,'_blank','noopener')
  msg('Video sumber dibuka di Auto Edit. Untuk menyertakan efek lama, ekspor dahulu.')
 }
 $('gaming44').onclick=()=>{
  open25()
  if($('go25').disabled)return
  $('cloudGenre3').value='gaming'
  $('ratio25').value='9:16'
  $('split44').checked=true
  $('split44').dispatchEvent(new Event('input',{bubbles:true}))
  $('ratio25').dispatchEvent(new Event('change',{bubbles:true}))
 }
 document.querySelector('.videoLinks44').append(document.querySelector('.speech44'))
 const small=matchMedia('(max-width:760px)')
 function placeAssistant(){
  if(small.matches)$('bar44').append($('orb43'))
  else document.body.append($('orb43'))
 }
 placeAssistant();small.addEventListener('change',placeAssistant)
 const studio='studio40.html?v=44'
 const tools=[
 ['scissors','AI Clipper','Highlight, game, podcast, kamera',()=>open25()],
 ['panels-top-left','Editor video','Potong, gabung, musik dan filter',()=>go(1)],
 ['image','Desain AI','Foto, Canva, poster, thumbnail','design44.html'],
 ['captions','Subtitle AI','Transkrip audio, SRT, video','subtitle44.html'],
 ['sparkles','Content Studio','Generate All dari judul',studio],
 ['youtube','YouTube → Shorts','Link, channel & tren',()=>{go(2);changeTab(1)}],
 ['users','Karakter','Pemeran 2D, Oyen dan tim',studio+'#cast'],
 ['film','Animasi','Gerak, latar dan adegan',studio+'#edit'],
 ['mic','Suara AI','Dubbing dan rekaman',studio+'#audio'],
 ['folder-open','Proyek','Klip dan statistik ekspor',()=>go(4)],
 ['calendar-days','Planner','Kalender konten',()=>go(3)],
 ['compass','Discover','Radar YouTube & berita',()=>go(2)],
 ['unplug','Koneksi','Railway, Gemini, Cloudflare',()=>hub432.showModal()],
 ['settings','Pengaturan','RGB, bahasa dan ekspor',()=>go(5)],
 ['wand-sparkles','Assistant','Perintah lokal',()=>$('orb43').click()],
 ['video','Klip baru','Pilih video, demo atau tautan',()=>new3.showModal()],
 ['folder','Desain tersimpan','Draf foto dan poster','design44.html#library'],
 ['wand-sparkles','Auto Edit','Ikuti wajah, potong & subtitle lokal','auto45.html']
 ]
 function item(i,desc=false){
  const [symbol,name,hint,act]=tools[i],b=document.createElement('button')
  b.innerHTML=icon(symbol)+'<span>'+name+(desc?'<small>'+hint+'</small>':'')+'</span>'
  b.title=name;b.dataset.page=-1
  b.onclick=()=>{search44.close();if(typeof act==='string')location.href=act;else act()}
  return b
 }
 const old=i=>side.querySelector('[data-page="'+i+'"]')
 const label=t=>{let l=document.createElement('small');l.textContent=t;return l}
 const add=old(1);add.onclick=()=>go(1);add.querySelector('span').textContent='Editor video';add.title='Editor video'
 side.replaceChildren(label('RUANG KERJA'),old(0),old(2),old(4),old(3),label('STUDIO'),item(17),item(0),add,item(2),item(3),item(4),label('SISTEM'),item(12),old(5))
 const list=()=>{
  const q=query44.value.trim().toLowerCase()
  results44.replaceChildren()
  tools.forEach((t,i)=>{if(t.slice(1,3).join(' ').toLowerCase().includes(q))results44.append(item(i,true))})
  if(!results44.children.length)results44.textContent='Alat tidak ditemukan. Coba kata lain.'
  lucide.createIcons({root:results44})
 }
 const open=()=>{query44.value='';list();search44.showModal();query44.focus()}
 query44.oninput=list;query44.onkeydown=e=>{if(e.key==='Enter')results44.querySelector('button')?.click()}
 for(const id of ['seek44','all44','create44'])document.getElementById(id).addEventListener('click',open)
 document.querySelector('nav [data-page="1"]').onclick=open
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]')){e.preventDefault();open()}})
 lucide.createIcons()
 function recents(){
  designs44.hidden=true;drafts44.replaceChildren()
  try{
   const arr=JSON.parse(localStorage.getItem('cp44.recents')||'[]')
   for(const d of arr.slice(0,4)){
    if(!d.thumb.startsWith('data:image/jpeg;base64,'))continue
    const a=document.createElement('a'),img=new Image(),span=document.createElement('span')
    img.src=d.thumb;span.textContent=d.name;a.href='design44.html#draft-'+encodeURIComponent(d.id)
    a.append(img,span);drafts44.append(a);designs44.hidden=false
   }
  }catch{}
 }
 window.addEventListener('pageshow',recents)
 window.addEventListener('storage',e=>{if(e.key==='cp44.recents')recents()})
})()
