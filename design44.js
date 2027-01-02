'use strict';
(()=>{
const $=id=>document.getElementById(id),on=(id,fn)=>$(id).onclick=fn
const canvas=$('canvas'),g=canvas.getContext('2d'),clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
const uid=()=>crypto.randomUUID?.()||crypto.getRandomValues(new Uint32Array(4)).join('-')
const title=(text,x=50,y=75,size=10,o={})=>({kind:'text',text,x,y,size,color:'#ffffff',font:'Inter',bold:true,italic:false,box:false,align:'center',opacity:100,...o})
const base={brightness:100,saturation:100,contrast:100,shade:30,zoom:100,dx:50,dy:50,rotation:0,flip:false}
const presetNames=['Langkah Baru','Game Night','Orbit','Jeruk Segar','Podcast','Pola Ungu']
const topics=['LANGKAH BARU','GAME NIGHT','DI LUAR ORBIT','100% SEGAR','SUARA KITA','IDE HARI INI']
function model(i){
 const decor={size:3.2,box:true,italic:false}
 const layers=i<0?[]:[title(topics[i],50,83,9.6,{italic:[0,1,3].includes(i)}),title(['KOLEKSI  /  01','LIVE  •  20.00','SERIAL  /  01','EDISI MUSIM PANAS','EPISODE  01','STUDIO  /  01'][i],22,9,3,{...decor})]
 return {name:presetNames[i]||'Desain baru',format:'1080x1080',src:i===0?'sprint44.webp':i<0?'':i===5?'gradient':'tools44.webp',tile:i-1,bg:'#302360',...base,shade:i===5?0:56,layers}
}
let state=model(0),sel=0,tab='templates',draftId=null,dirty=false,busy=false,noticeTimer,drag,original=false,boxes=[]
const history=[],future=[],cache=new Map()
function note(text,ms=4700){clearTimeout(noticeTimer);$('notice').textContent=text;$('notice').hidden=false;if(ms)noticeTimer=setTimeout(()=>$('notice').hidden=true,ms)}
function image(src){
 if(!src||src==='gradient'||cache.has(src))return
 if(!['tools44.webp','sprint44.webp'].includes(src)&&!/^data:image\/(png|jpeg|webp);base64,/.test(src))throw Error('Gambar tidak valid.')
 const im=new Image();im.src=src;cache.set(src,im)
 return im.decode().catch(()=>{cache.delete(src);throw Error('Gambar tidak terbaca. Pilih PNG, JPG atau WebP.')})
}
async function prepare(s){
 await Promise.all([s.src,...s.layers.map(l=>l.src)].map(image))
}
function cleanCache(){
 const used=new Set(['tools44.webp','sprint44.webp'])
 for(const s of [state,...history.map(h=>h.state),...future.map(h=>h.state)]){
  used.add(s.src);for(const l of s.layers)used.add(l.src)
 }
 for(const k of cache.keys())if(!used.has(k))cache.delete(k)
}
function photo(ctx,s,w,h,raw){
 ctx.fillStyle=s.bg;ctx.fillRect(0,0,w,h)
 if(!s.src)return
 if(s.src==='gradient'){
  const m=ctx.createLinearGradient(0,0,w,h);m.addColorStop(0,s.bg);m.addColorStop(.5,'#8c42ff');m.addColorStop(1,'#36d7e1');ctx.fillStyle=m;ctx.fillRect(0,0,w,h);return
 }
 const im=cache.get(s.src);if(!im?.naturalWidth)return
 let x=0,y=0,iw=im.naturalWidth,ih=im.naturalHeight
 if(s.src==='tools44.webp'){
  iw/=2;ih/=2;x=(s.tile%2)*iw+3;y=Math.floor(s.tile/2)*ih+3;iw-=6;ih-=6
 }
 let r=raw?0:s.rotation,turn=r%180!==0
 const k=Math.max(w/(turn?ih:iw),h/(turn?iw:ih))*(raw?1:s.zoom/100)
 const excessX=Math.max(0,(turn?ih:iw)*k-w),excessY=Math.max(0,(turn?iw:ih)*k-h)
 ctx.save()
 ctx.translate(w/2+excessX*(raw?0:s.dx-50)/100,h/2+excessY*(raw?0:s.dy-50)/100)
 ctx.scale(!raw&&s.flip?-1:1,1);ctx.rotate(r*Math.PI/180)
 if(!raw)ctx.filter='brightness('+s.brightness+'%) contrast('+s.contrast+'%) saturate('+s.saturation+'%)'
 ctx.drawImage(im,x,y,iw,ih,-iw*k/2,-ih*k/2,iw*k,ih*k);ctx.restore()
 if(!raw&&!('filter' in ctx)&&(s.brightness!==100||s.contrast!==100||s.saturation!==100)){
  const frame=ctx.getImageData(0,0,w,h),pixels=frame.data
  for(let i=0;i<pixels.length;i+=4){
   const luma=.213*pixels[i]+.715*pixels[i+1]+.072*pixels[i+2]
   for(let j=i;j<i+3;j++){
    const color=luma+(pixels[j]-luma)*s.saturation/100
    pixels[j]=(color*s.brightness/100-127.5)*s.contrast/100+127.5
   }
  }
  ctx.putImageData(frame,0,0)
 }
 if(!raw&&s.shade){
  const fade=ctx.createLinearGradient(0,h*.35,0,h);fade.addColorStop(0,'transparent');fade.addColorStop(1,'rgba(4,2,16,'+s.shade/100+')');ctx.fillStyle=fade;ctx.fillRect(0,0,w,h)
 }
 return [excessX,excessY]
}
function paintLayer(ctx,l,w,h){
 const unit=Math.min(w,h)/100
 let size=l.size*unit,bw,bh,lines=[]
 ctx.save();ctx.globalAlpha=l.opacity/100
 if(l.kind==='text'){
  ctx.textBaseline='middle';ctx.textAlign=l.align
  for(let a=0;a<14;a++){
   ctx.font=(l.italic?'italic ':'')+(l.bold?'900 ':'500 ')+size+'px '+l.font+',sans-serif'
   lines=[]
   for(const p of l.text.split('\n')){
    let str=''
    for(const word of p.split(/\s+/)){
     const next=str?str+' '+word:word
     if(str&&ctx.measureText(next).width>w*.88){lines.push(str);str=word}else str=next
    }
    lines.push(str)
   }
   bw=Math.max(...lines.map(t=>ctx.measureText(t).width),size*.3)
   bh=lines.length*size*1.09
   if(bw<=w*.89&&bh<=h*.88)break
   size*=Math.min(.91,w*.88/bw,h*.88/bh)
  }
 }else{
  const im=cache.get(l.src);if(!im?.naturalWidth){ctx.restore();return null}
  bw=size;bh=size*im.height/im.width
  if(bh>h){bw*=h/bh;bh=h}
 }
 const pad=l.box?unit*1.5:unit
 const x=clamp(w*l.x/100-bw/2,pad,w-pad-bw),y=clamp(h*l.y/100-bh/2,pad,h-pad-bh)
 if(l.kind==='text'){
  if(l.box&&l.text){ctx.fillStyle='#0d0c19dc';ctx.fillRect(x-pad,y-pad,bw+pad*2,bh+pad*2)}
  ctx.fillStyle=l.color;ctx.shadowColor='#0b021a88';ctx.shadowBlur=size*.16;ctx.shadowOffsetY=size*.04
  lines.forEach((t,j)=>ctx.fillText(t,x+({center:bw/2,left:0,right:bw})[l.align],y+size*(.57+1.09*j)))
 }else ctx.drawImage(cache.get(l.src),x,y,bw,bh)
 ctx.restore()
 return {x:x-pad,y:y-pad,w:bw+2*pad,h:bh+2*pad}
}
let extra
function render(){
 const [w,h]=state.format.split('x').map(Number)
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 extra=photo(g,state,w,h,original)||[0,0]
 boxes=original?[]:state.layers.map(l=>paintLayer(g,l,w,h))
 $('compare').setAttribute('aria-pressed',original)
 $('dim').textContent=w+' × '+h+' px'
 $('selection').textContent=original?'Foto asli':sel<0?'Latar dipilih':('Lapisan '+(sel+1)+' · Seret di kanvas')
 $('undo').disabled=!history.length;$('redo').disabled=!future.length
}
function snapshot(){return {state:structuredClone(state),sel,id:draftId}}
let last='',tick=0
function checkpoint(control=''){
 if(!control||last!==control||Date.now()-tick>650){
  history.push(snapshot());if(history.length>20)history.shift()
 }
 last=control;tick=Date.now();future.length=0;dirty=true;original=false
}
function restore(src,dest){
 if(!src.length)return
 dest.push(snapshot());const t=src.pop();state=t.state;sel=t.sel;draftId=t.id;dirty=true;last='';original=false;sync()
}
function change(fn){checkpoint();fn();sync()}
function panel(id){
 tab=id
 document.querySelectorAll('aside article').forEach(a=>a.hidden=a.id!==id)
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===id))
 $('templates').parentNode.scrollTop=0
 if(id==='type'&&state.layers[sel]?.kind!=='text')sel=state.layers.findIndex(l=>l.kind==='text')
 if(id==='photo')sel=-1
 if(id==='layers'&&sel<0)sel=state.layers.length-1
 if(innerWidth<=850&&scrollY>58)scrollTo(0,58)
 sync()
}
function layer(){return state.layers[sel]}
function select(i){sel=i;sync()}
function button(text,action){const b=document.createElement('button');b.textContent=text;b.onclick=action;return b}
const sliders=[]
function make(id,fields){
 for(const [key,name,min,max] of fields){
  const line=document.createElement('label')
  line.innerHTML='<span>'+name+'<output></output></span><input type="range" min="'+min+'" max="'+max+'" aria-label="'+name+'">'
  const input=line.querySelector('input'),output=line.querySelector('output')
  const obj=()=>id==='adjust'?state:layer()
  input.id=id+'-'+key
  input.oninput=()=>{checkpoint(input.id);obj()[key]=+input.value;output.value=input.value;render()}
  sliders.push(()=>{const val=obj()?.[key];line.hidden=val==null;input.value=val;output.value=val})
  $(id).append(line)
 }
}
make('adjust',[['zoom','Zoom',100,350],['dx','Posisi horizontal',0,100],['dy','Posisi vertikal',0,100],['brightness','Cahaya',50,150],['contrast','Kontras',50,160],['saturation','Saturasi',0,200],['shade','Bayangan bawah',0,90]])
make('letters',[['size','Ukuran',2,30],['x','Posisi horizontal',0,100],['y','Posisi vertikal',0,100]])
make('positions',[['x','Posisi horizontal',0,100],['y','Posisi vertikal',0,100],['size','Ukuran',2,100],['opacity','Opasitas',0,100]])
function sync(){
 $('name').value=state.name;$('format').value=state.format;$('bg').value=state.bg
 $('which').replaceChildren();$('stack').replaceChildren()
 state.layers.forEach((l,i)=>{
  const name=(i+1)+' · '+(l.kind==='text'?(l.text.slice(0,30)||'Teks kosong'):'Gambar')
  if(l.kind==='text')$('which').add(new Option(name,i))
  const b=button(name,()=>select(i));b.className='full';b.setAttribute('aria-pressed',i===sel)
  if(l.kind==='text')b.ondblclick=()=>panel('type')
  $('stack').prepend(b)
 })
 $('stack').append(button('Latar belakang',()=>panel('photo')))
 $('typeFields').hidden=layer()?.kind!=='text'
 if(!$('typeFields').hidden){
  $('which').value=sel;$('words').value=layer().text;$('color').value=layer().color;$('font').value=layer().font
  for(const key of ['bold','box','italic'])$(key).setAttribute('aria-pressed',layer()[key])
  $('align').textContent={left:'Kiri',center:'Tengah',right:'Kanan'}[layer().align]
 }
 $('up').disabled=sel<0||sel>=state.layers.length-1;$('down').disabled=sel<1
 $('duplicate').disabled=$('remove').disabled=sel<0
 sliders.forEach(f=>f());cleanCache();render()
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>panel(b.dataset.tab))
on('undo',()=>restore(history,future));on('redo',()=>restore(future,history))
on('compare',()=>{original=!original;render()})
$('format').onchange=()=>change(()=>{state.format=$('format').value})
for(const [id,key] of [['name','name'],['bg','bg'],['words','text'],['color','color'],['font','font']]){
 $(id).oninput=()=>{checkpoint(id);(id==='name'||id==='bg'?state:layer())[key]=$(id).value;render()}
}
$('words').onchange=()=>{const el=$('which').selectedOptions[0];if(el)el.textContent=(sel+1)+' · '+layer().text.slice(0,30)}
$('which').onchange=()=>select(+$('which').value)
for(const key of ['bold','box','italic'])on(key,()=>change(()=>layer()[key]=!layer()[key]))
on('align',()=>change(()=>layer().align=({left:'center',center:'right',right:'left'})[layer().align]))
on('rot',()=>change(()=>state.rotation=(state.rotation+90)%360))
on('flip',()=>change(()=>state.flip=!state.flip))
on('reset',()=>change(()=>Object.assign(state,base,{shade:0})))
for(const [name,brightness,contrast,saturation] of [['Asli',100,100,100],['Pop',108,116,141],['Mono',108,130,0],['Film',93,120,82]]){
 $('filters').append(button(name,()=>change(()=>Object.assign(state,{brightness,contrast,saturation,shade:0}))))
}
function add(l){
 if(state.layers.length>=15)return note('Maksimum 15 lapisan. Hapus satu lapisan dahulu.')
 change(()=>{sel=state.layers.push(l)-1})
}
on('newText',()=>{add(title('Teks baru',50,50,8));if(!$('typeFields').hidden){$('words').focus();$('words').select()}})
for(const [key,n] of [['up',1],['down',-1]])on(key,()=>change(()=>{const l=state.layers.splice(sel,1)[0];sel+=n;state.layers.splice(sel,0,l)}))
on('duplicate',()=>add({...layer(),y:(layer().y+8)%96}))
on('remove',()=>change(()=>{state.layers.splice(sel,1);sel=Math.min(sel,state.layers.length-1)}))
canvas.onpointerdown=e=>{
 if(original||drag||busy||!e.isPrimary)return
 const rect=canvas.getBoundingClientRect()
 const x=(e.clientX-rect.left)/rect.width*canvas.width,y=(e.clientY-rect.top)/rect.height*canvas.height
 sel=boxes.findLastIndex(r=>r&&x>=r.x&&y>=r.y&&x<=r.x+r.w&&y<=r.y+r.h)
 const l=layer(),r=boxes[sel]
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,rect,
  ox:l?(r.x+r.w/2)/canvas.width*100:state.dx,oy:l?(r.y+r.h/2)/canvas.height*100:state.dy}
 canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 const a=(e.clientX-drag.x)/drag.rect.width*100,b=(e.clientY-drag.y)/drag.rect.height*100
 if(!drag.changed&&Math.abs(a)+Math.abs(b)<.6)return
 if(!drag.changed){checkpoint();drag.changed=true}
 if(sel<0){
  if(extra[0])state.dx=clamp(drag.ox+a*canvas.width/extra[0],0,100)
  if(extra[1])state.dy=clamp(drag.oy+b*canvas.height/extra[1],0,100)
 }else{layer().x=clamp(drag.ox+a,0,100);layer().y=clamp(drag.oy+b,0,100)}
 render()
}
canvas.onlostpointercapture=e=>{
 if(drag?.id!==e.pointerId)return
 const tap=!drag.changed;drag=null
 if(tap||tab==='type'&&layer()?.kind!=='text')panel(sel<0?'photo':layer().kind==='text'?'type':'layers')
 else sync()
}
function buffer(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
function mini(s,sz,renderLayers){
 const [w,h]=s.format.split('x').map(Number),scale=sz/Math.max(w,h),c=buffer(w*scale,h*scale),ctx=c.getContext('2d')
 photo(ctx,s,c.width,c.height,false)
 if(renderLayers)for(const l of s.layers)paintLayer(ctx,l,c.width,c.height)
 return c
}
function fresh(i){
 change(()=>{state=model(i);sel=state.layers.length-1;draftId=null})
}
on('blank',()=>{fresh(-1);panel('photo')})
let logo=false
for(const id of ['upload','replace','addLogo'])on(id,()=>{logo=id==='addLogo';$('file').click()})
$('file').onchange=async()=>{
 const f=$('file').files[0];$('file').value=''
 if(!f)return
 try{
  if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>20*1024**2)throw Error('Pilih JPG, PNG atau WebP maksimal 20 MB.')
  const im=await createImageBitmap(f),k=Math.min(1,(logo?1024:2400)/Math.max(im.width,im.height))
  const c=buffer(Math.max(1,Math.round(im.width*k)),Math.max(1,Math.round(im.height*k)))
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);im.close()
  const src=c.toDataURL(logo||f.type==='image/png'?'image/png':'image/jpeg',.94)
  await image(src)
  if(logo)add({kind:'image',src,x:50,y:50,size:30,opacity:100})
  else{
   change(()=>{
    if(tab==='templates'){state=model(-1);state.name=f.name.replace(/\.[^.]+$/,'').slice(0,60);draftId=null}
    Object.assign(state,base,{src,shade:0});sel=-1
   });panel('photo')
  }
 }catch(e){note('Gagal memuat foto. '+e.message)}
}
// Brightness of two strips helps choose the less busy side for local headlines.
on('instant',()=>{
 const text=$('brief').value.trim()
 if(!text)return note('Isi judul desain instan dahulu.')
 if(state.layers.filter(l=>l.kind!=='text').length>=15)return note('Hapus satu lapisan untuk menambah judul.')
 const ctx=mini(state,128,false).getContext('2d')
 function variance(y){
  const w=ctx.canvas.width,h=ctx.canvas.height
  const a=ctx.getImageData(0,y*h,w,h*.24).data
  let l=0,v=0
  for(let i=0;i<a.length;i+=4){const n=(a[i]+2*a[i+1]+a[i+2])/4;l+=n;v+=n*n}
  return v*4/a.length-(l*4/a.length)**2
 }
 const top=variance(.03)<variance(.72)
 change(()=>{
  state.layers=state.layers.filter(l=>l.kind!=='text').slice(0,14)
  const t=title(text,50,top?18:80,text.length>24?7:10,{box:top,italic:true})
  state.shade=top?0:70;state.name=text.slice(0,60);sel=state.layers.push(t)-1
 })
 panel('type');note('Judul disusun secara lokal. Geser untuk mengubah posisi.')
})
function pass(){
 try{
  let p=JSON.parse(localStorage.getItem('clipora.studio.pass1'))
  if(!(p?.expires*1000>Date.now()&&p.token.startsWith('studio1.')))p={host:sessionStorage.cp25host,token:sessionStorage.cp25token}
  if(p.token&&!p.token.startsWith('clip1.')&&new URL(p.host).origin===p.host&&p.host.startsWith('https://'))return p
 }catch{}
 return {}
}
function status(){
 $('connection').textContent=pass().token?'Sesi tersedia · Koneksi Studio ↗':'Hubungkan Studio AI ↗'
}
function quota(k){
 const key='clipora41-usage-'+new Date().toISOString().slice(0,10)
 let q
 try{q=JSON.parse(localStorage.getItem(key)||'{"text":0,"image":0,"audio":0}')}catch{}
 if(!q||!['text','image','audio'].every(x=>Number.isSafeInteger(q[x])&&q[x]>=0))throw Error('Penghitung Studio tidak valid. Tunggu reset harian.')
 if(q.image+q.audio+q.text>=(+localStorage.cap41||60))throw Error('Batas harian Studio tercapai. Cek Koneksi AI.')
 q[k]++;localStorage.setItem(key,JSON.stringify(q))
}
async function api(p,path,data){
 quota(path==='studio41'?'image':'text')
 const r=await fetch(p.host+'/api/'+path,{method:'POST',body:JSON.stringify(data),cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
  signal:AbortSignal.timeout(145000),headers:{Authorization:'Bearer '+p.token,'Content-Type':'application/json'}})
 const o=await r.json().catch(()=>({}))
 if(!r.ok)throw Error(r.status===401?'Sesi ditolak. Hubungkan ulang Studio.':r.status===404?'Unggah backend V4.4 terlebih dahulu.':o.detail||'Permintaan gagal '+r.status)
 return o
}
async function lock(fn){
 if(busy)return
 busy=true;document.querySelector('main').inert=true;document.querySelector('header').inert=true
 try{await fn()}catch(e){note(e.message||'Proses gagal. Periksa koneksi.')}
 finally{busy=false;document.querySelector('main').inert=false;document.querySelector('header').inert=false}
}
for(const key of ['generate','editAI','auto'])on(key,()=>lock(async()=>{
 const p=pass(),prompt=$('prompt').value.trim()
 if(!prompt)return note('Isi instruksi untuk AI.')
 if(!p.token)return note('Hubungkan Studio AI melalui tautan di bawah.')
 const create=key!=='editAI',arrange=key!=='generate'
 const consent=create?(arrange?'Kirim instruksi ke Cloudflare dan pratinjau gambar baru ke Gemini? Teks akan diganti.':'Kirim instruksi ke Cloudflare untuk mengganti foto latar?'):'Kirim instruksi dan pratinjau latar (maks. 600 px) ke Gemini? Cahaya, warna, dan teks akan diatur ulang.'
 if(!confirm(consent+' Melalui '+p.host+'. Kuota atau biaya akun berlaku.'))return
 const brief=prompt+' · '+$('style').value
 if(create){
  note('FLUX sedang membuat foto…',0)
  const {result}=await api(p,'studio41',{kind:'picture',prompt:brief})
  if(!/^data:image\/(png|jpeg);base64,/.test(result))throw Error('Gambar FLUX tidak terbaca.')
  await image(result)
  change(()=>{Object.assign(state,base,{src:result,shade:0});state.name=prompt.slice(0,60)
   if(arrange){state.layers=[];sel=-1}
  })
 }
 if(arrange){
  note('Gemini sedang menata desain…',0)
  const preview=mini({...state,brightness:100,contrast:100,saturation:100,shade:0},600,false).toDataURL('image/jpeg',.75).split(',')[1]
  const d=await api(p,'design44',{prompt:brief+(create?' · Sertakan judul singkat.':''),preview})
  if(typeof d.title!=='string'||!['brightness','saturation','contrast','shade','x','y','size'].every(k=>Number.isFinite(d[k]))||!['left','center','right'].includes(d.align)||!/^#[0-9a-f]{6}$/i.test(d.color))throw Error('Saran tata letak tidak lengkap.')
  change(()=>{
   for(const k of ['brightness','saturation','contrast','shade'])state[k]=d[k]
   state.layers=state.layers.filter(l=>l.kind!=='text')
   if(d.title&&state.layers.length<15)sel=state.layers.push(title(d.title,d.x,d.y,d.size,{color:d.color,align:d.align}))-1
   else sel=-1
  })
 }
 note('Hasil sudah diterapkan. Gunakan Urungkan untuk kembali.')
}))
function exportBlob(type='png'){
 original=false;render()
 return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Ekspor gagal.')),'image/'+type,.93))
}
async function download(type){
 const url=URL.createObjectURL(await exportBlob(type)),a=document.createElement('a')
 a.download=(state.name||'Clipora').replace(/[^\w .-]/g,'_')+'.'+(type==='jpeg'?'jpg':'png')
 a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
 $('downloads').close()
}
on('export',()=>{$('size').textContent=$('dim').textContent+' · Tanpa watermark';$('downloads').showModal()})
for(const k of ['png','jpeg','manual'])on(k,()=>download(k==='manual'?'png':k).catch(e=>note(e.message)))
on('motion',()=>lock(async()=>{
 $('downloads').close()
 if(!window.MediaRecorder||!canvas.captureStream)throw Error('Browser ini belum mendukung ekspor video.')
 const mime=['video/mp4;codecs=avc1.42E01F','video/webm;codecs=vp8','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))
 if(!mime)throw Error('Format rekaman tidak tersedia.')
 const k=Math.min(1,1280/Math.max(canvas.width,canvas.height))
 const output=buffer(2*Math.round(canvas.width*k/2),2*Math.round(canvas.height*k/2)),ctx=output.getContext('2d')
 const w=output.width,h=output.height,background=buffer(w,h)
 photo(background.getContext('2d'),state,w,h,false)
 const stream=output.captureStream(30),parts=[]
 let rec
 try{
  rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:5000000})
  const done=new Promise((resolve,reject)=>{
   rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
   rec.onstop=resolve
   rec.onerror=()=>reject(Error('Perekaman gagal. Coba browser lain.'))
  })
  note('Merekam poster bergerak…',0)
  rec.start(1000)
  const start=performance.now()
  await new Promise(resolve=>{
   function frame(now){
    const t=Math.max(0,(now-start)/1000),z=.04*(1-Math.cos(t*Math.PI/3))
    ctx.drawImage(background,-w*z/2,-h*z/2,w*(1+z),h*(1+z))
    state.layers.forEach((l,i)=>{
     const a=1-Math.pow(1-clamp((t-.12*i)/.8,0,1),3)
     paintLayer(ctx,{...l,y:l.y+(1-a)*9,opacity:l.opacity*a},w,h)
    })
    if(t<6&&rec.state==='recording')requestAnimationFrame(frame);else resolve()
   }
   requestAnimationFrame(frame)
  })
  if(rec.state==='recording')rec.stop()
  await done
  if(!parts.length)throw Error('Rekaman kosong.')
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(parts,{type:rec.mimeType}));a.download='Clipora-Poster.'+(mime.includes('mp4')?'mp4':'webm')
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  note('Poster bergerak siap. Periksa video di Unduhan.')
 }finally{stream.getTracks().forEach(t=>t.stop())}
}))
on('toCanva',()=>{$('downloads').close();panel('canva')})
on('send',()=>lock(async()=>{
 const p=pass()
 await window.sendCanva44(await exportBlob(),p.host,p.token,note)
}))
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.parentNode.close())
let database
function db(){
 return database||=new Promise((resolve,reject)=>{
  const q=indexedDB.open('clipora-design-44',1)
  q.onupgradeneeded=()=>{q.result.createObjectStore('designs');q.result.createObjectStore('thumbs')}
  q.onerror=()=>reject(Error('Penyimpanan perangkat tidak tersedia.'));q.onsuccess=()=>resolve(q.result)
 })
}
async function read(store,id){
 const database=await db()
 return new Promise((resolve,reject)=>{
  const s=database.transaction(store).objectStore(store),r=id?s.get(id):s.getAll()
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(Error('Tidak dapat membaca desain.'))
 })
}
async function list(){
 const items=(await read('thumbs')).sort((a,b)=>b.time-a.time)
 try{localStorage.setItem('cp44.recents',JSON.stringify(items.slice(0,4)))}catch{}
 return items
}
async function write(id,remove=false){
 const database=await db()
 await new Promise((resolve,reject)=>{
  const tx=database.transaction(['designs','thumbs'],'readwrite')
  tx.onabort=()=>reject(Error('Penyimpanan gagal, periksa ruang kosong di HP.'))
  tx.oncomplete=resolve
  if(remove){for(const k of ['designs','thumbs'])tx.objectStore(k).delete(id)}
  else{
   tx.objectStore('designs').put(state,id)
   tx.objectStore('thumbs').put({id,name:state.name||'Tanpa judul',time:Date.now(),thumb:mini(state,240,true).toDataURL('image/jpeg',.78)},id)
  }
 })
 return list()
}
on('save',()=>lock(async()=>{
 const id=draftId||uid();await write(id)
 dirty=false;draftId=id
 historyReplace('#draft-'+id);note('Desain disimpan di perangkat ini.')
}))
function historyReplace(hash){if(location.protocol!=='file:')window.history.replaceState(null,'',location.pathname+location.search+hash)}
async function loadDraft(id){
 if(dirty&&!confirm('Buka desain lain dan tinggalkan perubahan yang belum disimpan?'))return
 const s=await read('designs',id);if(!s)throw Error('Desain tidak ditemukan di perangkat ini.')
 await prepare(s);state=s;draftId=id;dirty=false;history.length=future.length=0;sel=s.layers.length-1;original=false
 historyReplace('#draft-'+id);$('shelf').close();panel('templates')
}
async function library(){
 const arr=await list();$('saved').replaceChildren()
 if(!arr.length)$('saved').textContent='Belum ada desain. Tekan Simpan untuk menyimpan desain pertama.'
 for(const d of arr){
  const row=document.createElement('div');row.className='row'
  const b=button(d.name,()=>lock(()=>loadDraft(d.id)));b.className='full fill'
  const img=new Image();img.src=d.thumb;b.prepend(img)
  row.append(b,button('Hapus',async()=>{
   if(!confirm('Hapus desain “'+d.name+'” dari perangkat ini?'))return
   try{
    await write(d.id,true)
    if(d.id===draftId){draftId=null;dirty=true;historyReplace('')}
    await library()
   }catch(e){alert(e.message)}
  }));$('saved').append(row)
 }
 if(!$('shelf').open)$('shelf').showModal()
}
on('library',()=>library().catch(e=>note(e.message)))
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}})
window.addEventListener('pageshow',status)
window.addEventListener('storage',status)
window.addEventListener('keydown',e=>{
 if(busy||document.querySelector('dialog[open]')||e.target.matches('input,textarea,select'))return
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click()}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();$('save').click()}
})
lucide.createIcons()
lock(async()=>{
 await Promise.all([image('tools44.webp'),image('sprint44.webp'),document.fonts.load('900 40px Inter')])
 presetNames.forEach((name,i)=>{
  const b=button('',()=>fresh(i)),n=document.createElement('span')
  n.textContent=name;b.append(mini(model(i),300,true),n);$('presets').append(b)
 })
 status();panel('templates')
 if(location.hash==='#library')await library()
 else if(location.hash.startsWith('#draft-'))await loadDraft(location.hash.slice(7))
})
})()
