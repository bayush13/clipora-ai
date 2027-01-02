/* Desain AI. References stay in memory until the user stores a character or sends a request. */
window.Creative452=function(editor){
 'use strict'
 const {$,on,pass,api,lock,note,buffer,button,uid}=editor
 const sizes={'1080x1080':[768,768],'1080x1350':[768,960],'1080x1920':[576,1024],'1280x720':[1024,576],'1200x628':[960,512]}
 const styleText={
  'Foto realistis':'Photorealistic live-action photograph, realistic proportions and fine material textures, natural light and shadows, lifelike detail. Avoid illustration, CGI and cartoon rendering.',
  'Ikuti referensi':'Match the visual style, colors and materials of the supplied image.',
  'Fotografi produk':'Professional commercial product photography, accurate materials and controlled studio light.',
  'Sinematik':'Cinematic live-action film still, realistic lighting, rich subtle color grading.',
  'Ilustrasi editorial':'Stylized editorial illustration, dynamic composition.',
  'Animasi 3D':'A single stylized 3D animation still with soft studio lighting.',
  'Minimalis':'Minimalist composition with clean negative space.',
  'Retro':'Vintage photographic print, authentic retro palette and subtle grain.'
 }
 const modes=[...document.querySelectorAll('#modes452 button')]
 const value=id=>$(id).value.trim()
 const checked=id=>$(id).checked
 const raw=s=>s.slice(s.indexOf(',')+1)
 const isImage=s=>typeof s==='string'&&/^data:image\/(png|jpeg|webp);base64,/.test(s)
 const size=()=>sizes[editor.format()]
 let mode='text',reference=null,mask=null,profile='',profileID='',lastFormat=editor.format()
 function traits(prompt){
  // Optional local hints for ambiguous short briefs. Explicit user descriptions and photos win.
  if(mode!=='text'||value('identity452')||prompt.length>100)return ''
  if(/\bfanny\b/i.test(prompt)&&/mobile\s*legends?|\bml(bb)?\b/i.test(prompt)&&!(/skin|cosplay|versi lain/i.test(prompt)))
   return 'Fanny, Blade Dancer from Mobile Legends: Bang Bang. Adult female hero, tied-back blonde hair, blue scarf, twin blades and steel cables at the hips. Preserve the requested costume.'
  if(/\bsi oyen\b/i.test(prompt))return 'Si Oyen, orange tabby cat with a pale muzzle and striped fur.'
  if(/\baruna\b/i.test(prompt)&&/pilot/i.test(prompt))return 'Aruna, adult Indonesian pilot, dark ponytail, navy scarf, orange flight jacket and silver star earrings.'
  return ''
 }
 function data(){
  const prompt=value('prompt'),style=value('style'),negative=value('negative452')
  return {prompt,style,negative,identity:value('identity452')||traits(prompt),mode}
 }
 function localBrief(d){
  return [d.prompt,d.identity&&'Stable appearance: '+d.identity,styleText[d.style],
   mode==='inpaint'?'Make only the requested change in the marked area.':mode==='reference'?'Keep the subject recognisable, including proportions and distinct features.':'',
   'No extra lettering, captions, logos or watermark.'].filter(Boolean).join('\n')
 }
 function label(){
  const d=data(),ref=mode!=='text',paint=mode==='inpaint'
  $('reviewRow452').hidden=!checked('smart452')
  const legacy=!ref&&value('model452')==='schnell'
  $('counter452').textContent=$('prompt').value.length+' / 800'
  $('cost452').textContent=(legacy?'FLUX.1':'FLUX.2')+' · 1 gambar'+(checked('smart452')?' + 1 Smart Prompt Gemini':'')+'. Poster memakai 1 saran Gemini tambahan. Kuota akun berlaku.'
  $('action452').textContent=paint?'Ubah area dengan AI':ref?'Buat dengan referensi':'Buat gambar saja'
  $('local452').textContent=d.prompt?localBrief(d)+(d.negative?'\nAvoid: '+d.negative:''):'Ketik instruksi untuk melihat arahan.'
  $('active452').hidden=!profile&&!d.identity
  $('active452').textContent=profile?'Karakter aktif · '+profile:d.identity?(value('identity452')?'Ciri karakter aktif':'Petunjuk ciri lokal')+' · '+d.identity:''
  $('pct452').textContent=$('strength452').value+'%'
 }
 function show(){
  const photo=mode!=='text',paint=mode==='inpaint'
  for(const b of modes)b.setAttribute('aria-pressed',b.dataset.mode===mode)
  $('source452').hidden=$('strengthRow452').hidden=!photo
  $('modelRow452').hidden=photo
  $('style').options[1].disabled=!photo
  if(!photo&&$('style').selectedIndex===1)$('style').selectedIndex=0
  $('thumb452').hidden=$('remove452').hidden=$('localActions452').hidden=!reference
  if(reference)$('thumb452').src=reference.src
  else $('thumb452').removeAttribute('src')
  $('filename452').textContent=reference?.name||'Pilih foto referensi'
  $('refHint452').textContent=reference?(mask&&paint?'Area ditandai · ':'')+'Salinan lokal':'JPG, PNG atau WebP · 20 MB'
  $('brush452').hidden=!paint
  $('brush452').textContent=mask?'Perbaiki area':'Tandai area'
  $('tint452').hidden=!paint||!mask
  $('help452').textContent=paint?'Tandai bagian yang ingin diganti. Area di luarnya memakai foto sumber. Pewarnaan lokal tidak memakai AI.':'Gunakan foto yang jelas. Referensi membantu menjaga kemiripan. Pakai di kanvas memasang salinan JPEG tanpa API.'
  $('prompt').placeholder=paint?'Misalnya, ganti jaket dengan jaket denim biru':photo?'Misalnya, buat versi dunia nyata dengan wajah dan pakaian yang sama':'Misalnya, Fanny Mobile Legends versi dunia nyata'
  document.querySelector('.chips452').hidden=photo
  label()
 }
 function switchMode(next){
  mode=next;$('suggest452').hidden=true
  if(mode==='inpaint')$('style').value='Ikuti referensi'
  show()
 }
 for(const b of modes)b.onclick=()=>switchMode(b.dataset.mode)
 for(const id of ['prompt','style','negative452','identity452','strength452','smart452','model452'])$(id).addEventListener('input',label)
 for(const b of document.querySelectorAll('[data-sample]'))b.onclick=()=>{
  $('prompt').value={pilot:'Pilot Aruna saat matahari terbenam',oyen:'Si Oyen bermain di antara bunga matahari',product:'Sepatu lari putih di atas batu vulkanik'}[b.dataset.sample]
  label();$('prompt').focus()
 }
 function detach(){
  if(profileID)$('identity452').value=''
  profile='';profileID='';$('suggest452').hidden=true
 }
 const clearPhoto=()=>{reference=null;mask=null;detach();show()}
 const release=()=>{$('identity452').value='';clearPhoto()}
 function clear(){
  for(const id of ['negative452','prompt','rewrite452'])$(id).value=''
  $('keep452').checked=false
  for(const id of ['info452','suggestion452','finalText452','steps452'])$(id).replaceChildren()
  $('strength452').value='100';$('style').selectedIndex=0
  $('log452').hidden=$('suggest452').hidden=true;release();switchMode('text')
 }
 on('unlock452',()=>{release();note('Ciri dan referensi dilepas. Profil tersimpan tetap ada.')})
 on('remove452',clearPhoto)
 function jpeg(c,max=1000000){
  for(const q of [.93,.83,.68,.5]){
   const src=c.toDataURL('image/jpeg',q)
   if(src.startsWith('data:image/jpeg;')&&raw(src).length*3/4<=max)return src
  }
  throw Error('Foto terlalu besar untuk diproses. Coba potong lebih dekat.')
 }
 async function decode(src){
  if(!isImage(src))throw Error('Gambar tidak terbaca.')
  const i=new Image();i.src=src
  await i.decode().catch(()=>{throw Error('Foto tidak dapat dibuka. Coba JPG atau PNG lain.')})
  return i
 }
 async function fit(src,w,h){
  const im=await decode(src),c=buffer(w,h),ctx=c.getContext('2d')
  const z=Math.max(w/im.width,h/im.height)
  ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h)
  ctx.drawImage(im,(w-im.width*z)/2,(h-im.height*z)/2,im.width*z,im.height*z)
  return c
 }
 function setRef(src,name){
  detach();reference={src,name};mask=null
  show()
 }
 on('pick452',()=>$('input452').click())
 $('input452').onchange=e=>{
  const f=e.target.files[0];e.target.value=''
  if(!f)return
  lock(async()=>{
   if(f.size>20*1024**2||!['image/jpeg','image/png','image/webp'].includes(f.type))throw Error('Gunakan JPG, PNG atau WebP maksimal 20 MB.')
   const bmp=await createImageBitmap(f).catch(()=>{throw Error('File tidak terbaca. Pilih foto lain.')})
   try{
    const z=Math.min(1,1600/Math.max(bmp.width,bmp.height))
    const c=buffer(Math.max(1,Math.round(bmp.width*z)),Math.max(1,Math.round(bmp.height*z)))
    const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(bmp,0,0,c.width,c.height)
    setRef(jpeg(c),f.name)
   }finally{bmp.close()}
  })
 }
 on('use452',()=>lock(async()=>setRef(jpeg(editor.background(...size())),'Latar kanvas')))
 on('apply452',()=>lock(async()=>{
  if(!reference)return
  await editor.apply(reference.src,reference.name,true);note('Foto dipasang tanpa AI. Atur posisi di Foto.')
 }))
 function resetMask(){
  if(editor.format()===lastFormat)return
  lastFormat=editor.format()
  if(mask){mask=null;show();note('Ukuran berubah. Tandai ulang bagian yang ingin diedit.')}
 }
 $('format').addEventListener('change',resetMask)
 const cropped=async()=>jpeg(await fit(reference.src,...size()))
 on('brush452',()=>lock(async()=>{
  if(!reference)return
  resetMask()
  if(!window.Mask452)throw Error('Pasang mask452.js dari paket frontend.')
  const selected=await Mask452.edit(await cropped(),mask)
  if(selected){
   if(raw(selected).length*.75>500000)throw Error('Penanda terlalu rumit. Coba goresan yang lebih lebar.')
   mask=selected;show()
  }
 }))
 on('tintGo452',()=>lock(async()=>{
  resetMask()
  if(!reference||!mask)throw Error('Tandai area lebih dahulu.')
  const c=await fit(reference.src,...size()),ctx=c.getContext('2d')
  const before=ctx.getImageData(0,0,c.width,c.height)
  ctx.globalCompositeOperation='color';ctx.fillStyle=value('color452');ctx.fillRect(0,0,c.width,c.height)
  const after=ctx.getImageData(0,0,c.width,c.height)
  const m=await fit(mask,c.width,c.height)
  const pixels=m.getContext('2d').getImageData(0,0,c.width,c.height).data
  for(let k=0;k<pixels.length;k+=4)if(pixels[k]){
   const a=pixels[k]/255*Number(value('strength452'))/100
   for(let j=0;j<3;j++)before.data[k+j]+=a*(after.data[k+j]-before.data[k+j])
  }
  ctx.putImageData(before,0,0)
  await editor.apply(c.toDataURL('image/png'),'Warna lokal',true)
  note('Warna diterapkan di perangkat. Foto referensi tetap sama.')
 }))
 // Keep saved character photos separate from the existing designs and their thumbnails.
 let database
 async function records(method,key){
  if(!database)database=await new Promise((resolve,reject)=>{
   const db=indexedDB.open('clipora-characters-452',1)
   db.onupgradeneeded=()=>db.result.createObjectStore('portraits',{keyPath:'id'})
   db.onsuccess=()=>resolve(db.result)
   db.onerror=()=>reject(Error('Penyimpanan perangkat tidak tersedia.'))
  })
  return new Promise((resolve,reject)=>{
   const tx=database.transaction('portraits',method==='getAll'?'readonly':'readwrite')
   const store=tx.objectStore('portraits')
   const req=method==='getAll'?store.getAll():store[method](key)
   tx.oncomplete=()=>resolve(req.result)
   tx.onabort=()=>reject(Error('Gagal menyimpan. Periksa ruang di perangkat.'))
  })
 }
 on('saveProfile452',()=>lock(async()=>{
  const identity=data().identity,photo=mode==='text'?null:reference
  if(!photo&&!identity)throw Error('Isi ciri karakter atau pilih foto di Referensi.')
  const name=prompt('Nama karakter di HP ini. '+(photo?'Salinan foto dan ciri ikut disimpan.':'Hanya ciri yang disimpan.'),profile||'')?.trim().slice(0,50)
  if(!name)return
  const id=uid()
  await records('put',{id,name,identity,photo,time:Date.now()})
  profileID=id
  profile=name;$('identity452').value=identity;show();note('Karakter tersimpan di perangkat ini.')
 }))
 async function shelf(){
  const entries=(await records('getAll')).sort((a,b)=>b.time-a.time)
  const root=$('items452');root.replaceChildren()
  for(const r of entries){
   const row=document.createElement('div');row.className='row'
   const pick=button(r.name,()=>{
    reference=r.photo;mask=null;profile=r.name;profileID=r.id;$('identity452').value=r.identity
    $('shelf452').close();switchMode(reference?'reference':'text')
   })
   pick.className='fill'
   if(r.photo&&isImage(r.photo.src)){
    const thumb=new Image();thumb.src=r.photo.src;thumb.alt='';pick.prepend(thumb)
   }
   const remove=button('Hapus',async()=>{
    if(!confirm('Hapus profil '+r.name+' dari perangkat?'))return
    try{await records('delete',r.id);if(profileID===r.id)release();await shelf()}catch(e){alert(e.message)}
   })
   row.append(pick,remove);root.append(row)
  }
  if(!entries.length)root.textContent='Belum ada karakter. Buka Karakter & pengaturan untuk menyimpan ciri dan foto.'
  if(!$('shelf452').open)$('shelf452').showModal()
 }
 on('profiles452',()=>lock(shelf))
 function confirmSend(host,lines,src){
  const modal=$('consent452'),info=$('info452')
  info.replaceChildren()
  if(src){
   const img=new Image();img.src=src;img.alt='Pratinjau untuk dikirim';info.append(img)
  }
  for(const t of [...lines,'Server Studio · '+host]){
   const p=document.createElement('p');p.textContent=t;info.append(p)
  }
  return new Promise(resolve=>{
   return ask(modal,resolve)
  })
 }
 function ask(modal,resolve){
   modal.returnValue=''
   modal.addEventListener('close',()=>resolve(modal.returnValue==='ok'),{once:true})
   modal.showModal()
 }
 function progress(text,pending=false){
  $('log452').hidden=false;$('notice452').textContent=text
  const step=document.createElement('div');step.textContent=text;$('steps452').append(step)
  note(text,pending?0:6300)
 }
 async function process(action){
  resetMask()
  const d=data(),create=action!=='editAI',poster=action==='auto',arrange=action!=='generate'
  const photo=create&&mode!=='text',paint=photo&&mode==='inpaint'
  const smart=create&&checked('smart452'),legacy=create&&!photo&&value('model452')==='schnell'
  if(!d.prompt)throw Error('Ketik instruksi terlebih dahulu.')
  if(photo&&!reference)throw Error('Pilih foto dari Galeri atau Dari kanvas.')
  if(paint&&!mask)throw Error('Tandai area yang ingin diubah dahulu.')
  const p=pass()
  if(!p.token)throw Error('Hubungkan Studio AI lewat tautan di bawah. Fitur lokal tetap tersedia.')
  const lines=[]
  const src=photo?await cropped():null
  const preview=photo?jpeg(await fit(src,...size().map(n=>Math.round(n*.5))),480000):null
  if(smart&&checked('review452'))lines.push('Kamu dapat memeriksa arahan sebelum pembuatan gambar.')
  if(smart)lines.push('Gemini · Rinci instruksi dan ciri'+(photo?' dengan pratinjau referensi.':'.'))
  if(create){
   lines.push('Cloudflare · '+(legacy?'FLUX.1 Schnell':'FLUX.2 Klein 4B')+' menerima instruksi'+(photo?', foto yang terlihat'+(paint?' dan penanda area.':'.'):'.'))
   lines.push(poster?'Lapisan lama akan diganti.':checked('keep452')?'Lapisan lama tetap di kanvas.':'Gambar baru tanpa lapisan lama. Gunakan Urungkan jika perlu.')
  }
  const oldPreview=!create?jpeg(editor.preview(),420000):null
  if(arrange)lines.push('Gemini · Atur cahaya, warna dan judul dari instruksi dan pratinjau '+(poster?'gambar baru.':'latar kanvas saat ini. Teks lama diganti.'))
  if(create&&d.identity)lines.push('Ciri yang disertakan · '+d.identity)
  if(!await confirmSend(p.host,lines,src||oldPreview))return
  $('suggest452').hidden=true
  $('steps452').replaceChildren();$('final452').hidden=true
  let applied=false,step=''
  try{
   if(create){
    let prompt=localBrief(d)
    if(smart){
     step='Smart Prompt';progress('Gemini sedang merinci instruksi…',true)
     const result=await api(p,'smart452',{...d,...(photo?{preview:raw(preview)}:{})})
     if(typeof result.prompt!=='string'||!result.prompt.trim()||result.prompt.length>1200||typeof result.identity!=='string'||result.identity.length>400)
      throw Error('Rincian Gemini tidak lengkap.')
     prompt=result.prompt.trim()
     // Keep the explicit brief anchors if the expansion omitted a known character.
     if(d.identity&&!prompt.toLowerCase().includes(d.identity.toLowerCase())){
      const pinned=prompt+'\nMaintain these traits unless changed in the brief: '+d.identity
      if(pinned.length<=1800)prompt=pinned
     }
     if(checked('review452')){
      $('rewrite452').value=prompt
      if(!await new Promise(resolve=>ask($('check452'),resolve))){
       progress('Dibatalkan setelah Smart Prompt. Cloudflare belum dipanggil.');return
      }
      prompt=value('rewrite452')
      if(!prompt)throw Error('Arahan kosong. Cloudflare belum dipanggil.')
     }
     if(!value('identity452')&&result.identity.trim()){
      $('suggestion452').textContent=result.identity.trim()
      $('suggest452').hidden=false
     }
    }
    $('final452').hidden=false
    $('finalText452').textContent=prompt+(d.negative?'\nHindari · '+d.negative:'')
    step=legacy?'FLUX.1':'FLUX.2'
    progress(step+' sedang membuat gambar…',true)
    const [width,height]=size()
    const payload={mode,prompt,negative:d.negative,width,height}
    if(photo){
     payload.image=raw(src);payload.strength=Number(value('strength452'))/100
     if(paint)payload.mask=raw(mask)
    }
    const full=prompt+(d.negative?'\nAvoid: '+d.negative:'')
    if(legacy&&full.length>1950)throw Error('Persingkat instruksi untuk FLUX.1.')
    const result=legacy?await api(p,'studio41',{kind:'picture',prompt:full}):await api(p,'visual452',payload)
    if(!isImage(result.result))throw Error('Gambar tidak terbaca.')
    await editor.apply(result.result,d.prompt,!poster&&checked('keep452'))
    applied=true
   }
   if(arrange){
    step='Tata letak Gemini';progress('Gemini sedang mengatur tata letak…',true)
    const extra=' · '+d.style+(create?' · Sertakan judul singkat.':'')
    const brief=Array.from(d.prompt).slice(0,800-extra.length).join('')+extra
    const preview=raw(oldPreview||jpeg(editor.preview(),420000))
    editor.arrange(await api(p,'design44',{prompt:brief,preview}))
   }
   progress((create?(legacy?'FLUX.1':'FLUX.2')+(smart?' + Smart Prompt':''):'Gemini')+' · '+(poster?'Poster siap.':create?'Gambar siap.':'Tata letak diterapkan.'))
  }catch(err){
   const reason=err.name==='TimeoutError'?'Waktu tunggu habis. Periksa koneksi.':err.message
   progress((applied?'Gambar sudah ada di kanvas. ':'')+step+' gagal. '+reason)
  }
 }
 for(const id of ['generate','editAI','auto'])on(id,()=>lock(()=>process(id)))
 on('accept452',()=>{
  $('identity452').value=$('suggestion452').textContent;$('suggest452').hidden=true;label()
 })
 $('prompt').addEventListener('input',()=>$('suggest452').hidden=true)
 show()
 return {clear,resetMask}
}
