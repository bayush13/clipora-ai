/* CLIPORA 4.5.1. Video, playback clock, tracking and cues use source seconds.
   The edit list maps them onto a continuous output clock for export and SRT. */
;(() => {
'use strict'
const $=id=>document.getElementById(id), all=s=>[...document.querySelectorAll(s)]
const v=$('video'), canvas=$('output'), ctx=canvas.getContext('2d',{alpha:false})
const focus=$('focus'), fc=focus.getContext('2d'), clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const fmt=t=>{
 const tenths=Math.round(t*10),mins=Math.floor(tenths/600)
 return (mins>=60?Math.floor(mins/60)+':'+String(mins%60).padStart(2,'0'):mins)+':'+(tenths%600/10).toFixed(1).padStart(4,'0')
}
const rounded=n=>Math.round(n*1000)/1000
const el=(tag,text)=>{let e=document.createElement(tag);e.textContent=text;return e}
const checked=id=>$(id).checked, num=id=>Number($(id).value)
const mobile=matchMedia('(max-width:880px)')
let file, duration=0, segments=[], cues=[], path=[], waveform=[], peaks=[], thumbs=[]
let style='viral', manual=null, comparing=false, pos=0, selected=0, detected=0, image=null
let task, timer, playing=false, epoch=0, recording, audio, graph, wake, history=[], future=[], last
let total=0, url, downloadUrl, measured='', analysis=null
const controls='ratio target trim beats face subtitles engine lang asrQuality layout legacy gameZoom zoom pulse captionColor captionY grade volume voice title photoAt photoLen'.split(' ')
const presets={
 viral:['Kontras cerah dan zoom mengikuti momen ramai.','pop',1,1],
 podcast:['Utamakan dialog dan ratakan volume suara.','clean',0,1],
 gaming:['Kamera di atas, permainan di bawah. Pilih klip lama bila ada tepi buram.','pop',1,0],
 cinema:['Warna sejuk dengan gerak kamera halus.','cool',1,0],
 story:['Pertahankan alur narasi dan warna hangat.','warm',0,1]
}
function notify(msg){
 clearTimeout(timer);$('notice').textContent=msg;$('notice').hidden=false
 timer=setTimeout(()=>$('notice').hidden=true,5000)
}
function report(title,detail,correct=false){
 $('reportTitle').textContent=title;$('detail').textContent=detail;$('correct').hidden=!correct
 $('report').showModal()
}
$('accept').onclick=()=>$('report').close()
$('correct').onclick=()=>{$('report').close();panel('text')}
function panel(id){
 const inspect=['camera','look','text'].includes(id)
 if(mobile.matches){
  for(const key of ['source','assistant','timeline'])$(key).classList.toggle('active',id===key)
  $('inspector').classList.toggle('chosen',inspect)
  all('#mobile button').forEach(b=>b.classList.toggle('active',b.dataset.panel===id))
  window.scrollTo({top:0,behavior:'instant'})
 }
 if(inspect){
  for(const key of ['camera','look','text'])$(key).classList.toggle('active',id===key)
  all('#tabs button').forEach(b=>b.classList.toggle('active',b.dataset.panel===id))
 }
}
all('[data-panel]').forEach(b=>b.onclick=()=>panel(b.dataset.panel))
mobile.addEventListener('change',()=>panel('source'))
function settings(){
 return Object.fromEntries(controls.map(id=>[id,$(id).type==='checkbox'?checked(id):$(id).value]))
}
function apply(opts){
 for(let [id,value] of Object.entries(opts)){
  if(id==='style'){preset(value);continue}
  if(!controls.includes(id))continue
  if(id==='target'&&![...$('target').options].some(o=>o.value==value))
   $('target').add(new Option(value+' detik',value))
  if($(id).type==='checkbox')$(id).checked=!!value
  else $(id).value=value
 }
}
function preset(name){
 style=name
 const [,grade,pulse,voice]=presets[name]
 apply({grade,pulse,voice,layout:name==='gaming'?'game':'cover',legacy:name==='gaming'&&v.videoHeight>v.videoWidth,beats:['viral','gaming','cinema'].includes(name)})
}
function snapshot(){
 return {settings:settings(),style,segments,cues,path,manual,detected,measured,peaks,image,analysis,thumbs,waveform,span}
}
function save(){
 if(last&&file){history.push(last);if(history.length>25)history.shift();future=[]}
 last=snapshot()
 $('undo').disabled=!history.length;$('redo').disabled=!future.length
}
function restore(from,to){
 if(!from.length||task)return
 stop();to.push(last);last=from.pop()
 ;({style,segments,cues,path,manual,detected,measured,peaks,image,analysis}=last)
 apply(last.settings);refresh();invalidate();paintTakes();cueEditor();seekTo(Math.min(pos,total));$('undo').disabled=!history.length;$('redo').disabled=!future.length
}
$('undo').onclick=()=>restore(history,future)
$('redo').onclick=()=>restore(future,history)
function changed(){
 if(comparing)compare(false)
 refresh();save();invalidate();paintTakes()
}
all('[data-style]').forEach(b=>b.onclick=()=>{preset(b.dataset.style);changed()})
$('ask').onsubmit=e=>{
 e.preventDefault()
 const opts=Plan45.parse($('request').value)
 if(!Object.keys(opts).length){$('reply').textContent='Perintah tidak dikenal. Coba “gaming 15 detik, subtitle kuning, zoom 120%”.';return}
 apply(opts);changed()
 const titles={target:'durasi',style:'gaya',trim:'pangkas jeda',beats:'irama',face:'wajah',subtitles:'subtitle',captionColor:'warna teks',zoom:'zoom',volume:'volume',ratio:'rasio'}
 $('reply').textContent='Setelan diterapkan · '+Object.keys(opts).map(k=>titles[k]).join(', ')+'. Tekan Auto Edit All untuk potongan, pelacakan atau transkrip baru.'
}
controls.forEach(id=>{
 const field=$(id)
 field.oninput=()=>{
  if(id==='face'){manual=null;if(checked('face')&&!path.length)measured=''}
  if(id==='legacy'){path=[];detected=0;manual=null;measured='';notify('Jalankan Auto Edit lagi setelah mengubah area game.')}
  if(id==='layout'&&field.value==='fit')$('pulse').checked=false
  if(['engine','lang','asrQuality'].includes(id))analysis=null
  if(comparing)compare(false)
  refresh()
 }
 field.onchange=()=>{save();if(!['target','trim','engine','lang','asrQuality'].includes(id))invalidate()}
})
function refresh(){
 estimate()
 all('[data-style]').forEach(b=>b.classList.toggle('active',b.dataset.style===style))
 $('styleHint').textContent=presets[style][0]
 $('game').hidden=$('layout').value!=='game'
 $('engine').hidden=!checked('subtitles')
 $('asrQuality').hidden=$('lang').hidden=$('engine').hidden||$('engine').value!=='local'
 $('privacy').textContent=$('engine').hidden?'Tanpa teks pada video.':({
  local:'Tanpa kunci. Audio tetap di perangkat. Gunakan Wi-Fi untuk unduhan awal.',
  manual:'Gunakan tab Teks untuk impor atau koreksi.',
  cloud:'Audio dikirim ke Gemini setelah izin. Kuota atau biaya bisa berlaku.'
 })[$('engine').value]
 $('zoomValue').textContent=num('zoom').toFixed(2)+'×';$('volumeValue').textContent=Math.round(num('volume')*100)+'%'
 $('zoom').disabled=$('pulse').disabled=$('layout').value==='fit'
 $('clearPhoto').disabled=!image
 $('tracking').textContent=manual?'Fokus manual aktif. Atur ulang untuk kembali ke pelacakan.':!checked('face')?'Pelacakan dimatikan. Ketuk untuk memilih fokus.':measured||'Ketuk gambar untuk fokus manual atau jalankan Auto Edit untuk melacak wajah.'
 if(!file)return
 sizeCanvas(720);soundLevels();timeline();draw()
}
function area(){
 const w=v.videoWidth,h=v.videoHeight, strip=$('layout').value==='game'&&checked('legacy')&&h>w*9/16
 return {x:0,y:strip?(h-w*9/16)/2:0,w,h:strip?w*9/16:h}
}
function sizeCanvas(size){
 const [a,b]=$('ratio').value.split(':').map(Number),r=a/b
 const even=x=>Math.round(x/2)*2
 const w=even(size*Math.max(r,1)),h=even(size*Math.max(1/r,1))
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
}
function subject(t){
 if(manual)return manual
 if(!checked('face')||!path.length)return null
 const i=path.findIndex(p=>p.t>=t)
 if(i<0)return path.at(-1)
 if(!i)return path[0]
 const a=path[i-1],b=path[i],r=(t-a.t)/(b.t-a.t),p={}
 for(const k of ['x','y','w','h'])p[k]=a[k]*(1-r)+b[k]*r
 return p
}
function fitted(sw,sh,w,h){
 const r=Math.min(w/sw,h/sh)
 return [(w-sw*r)/2,(h-sh*r)/2,sw*r,sh*r]
}
function focusPaint(){
 fc.fillStyle='#080910';fc.fillRect(0,0,480,270)
 if(!file){
  fc.strokeStyle='#a489ff';fc.lineWidth=3
  for(const [x,y] of [[1,1],[1,-1],[-1,1],[-1,-1]]){
   fc.beginPath();fc.moveTo(240+36*x,135+58*y);fc.lineTo(240+58*x,135+58*y);fc.lineTo(240+58*x,135+36*y);fc.stroke()
  }
  fc.fillStyle='#ddd4ff';fc.font='500 21px Inter, sans-serif';fc.textAlign='center';fc.fillText('Fokus',240,142);return
 }
 const [x,y,w,h]=fitted(v.videoWidth,v.videoHeight,480,270)
 fc.drawImage(v,x,y,w,h)
 const p=subject(v.currentTime)
 if(!p)return
 fc.strokeStyle=manual?'#ffdb60':'#55ffcc';fc.lineWidth=3
 const rw=Math.max(16,p.w*w),rh=Math.max(16,p.h*h)
 fc.strokeRect(x+p.x*w-rw/2,y+p.y*h-rh/2,rw,rh)
}
focus.onclick=e=>{
 if(!file)return $('file').click()
 const b=focus.getBoundingClientRect(), [x,y,w,h]=fitted(v.videoWidth,v.videoHeight,b.width,b.height)
 const px=(e.clientX-b.left-x)/w,py=(e.clientY-b.top-y)/h
 if(px<0||px>1||py<0||py>1)return
 manual={x:px,y:py,w:.1,h:.135*v.videoWidth/v.videoHeight}
 if($('layout').value==='fit')$('layout').value='cover'
 changed()
}
$('center').onclick=()=>{manual=null;apply({zoom:1});changed()}
function crop(source,rect,p,dy,w,h,zoom){
 const scale=Math.max(w/rect.w,h/rect.h)*zoom,sw=w/scale,sh=h/scale
 const x=clamp(p.x-sw/2,rect.x,rect.x+rect.w-sw),y=clamp(p.y-sh/2,rect.y,rect.y+rect.h-sh)
 ctx.drawImage(source,x,y,sw,sh,0,dy,w,h)
}
function textLayer(text,y,color,scale,animate=1){
 const W=canvas.width,H=canvas.height
 let size=Math.min(W*.068,H*.087)*scale,lines
 do{
  ctx.font='850 '+size+'px Inter, sans-serif';lines=['']
  for(const word of text.trim().split(/\s+/)){
   const next=(lines.at(-1)+' '+word).trim()
   if(lines.at(-1)&&ctx.measureText(next).width>W*.85)lines.push(word)
   else lines[lines.length-1]=next
  }
  if(lines.length<=3||size<=W*.029)break
  size*=.91
 }while(true)
 const height=lines.length*size*1.2+size*.42
 ctx.save();ctx.translate(W/2,clamp(H*y,height/2,H-height/2));ctx.scale(animate,animate)
 ctx.fillStyle='#070611d9'
 const width=Math.min(W*.94,Math.max(...lines.map(s=>ctx.measureText(s).width))+size*.65)
 ctx.beginPath();ctx.roundRect(-width/2,-height/2,width,height,size*.24);ctx.fill()
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color
 lines.forEach((s,i)=>ctx.fillText(s,0,(i-(lines.length-1)/2)*size*1.2,W*.86))
 ctx.restore()
}
const grades={clean:'none',pop:'contrast(1.08) saturate(1.25) brightness(1.04)',cool:'contrast(1.12) saturate(.84)',warm:'sepia(.22) saturate(1.16)',mono:'grayscale(1) contrast(1.12)'}
function draw(frame=v,stamp=v.currentTime){
 if(!file||(frame===v&&v.readyState<2))return
 const W=canvas.width,H=canvas.height,t=stamp,zone=area(),p=subject(t),layout=$('layout').value
 const pt=p?{x:p.x*v.videoWidth,y:p.y*v.videoHeight}:{x:zone.w/2,y:zone.y+zone.h/2}
 ctx.fillStyle='#06060b';ctx.fillRect(0,0,W,H)
 if(!recording&&frame===v)focusPaint()
 if(comparing){ctx.drawImage(frame,...fitted(v.videoWidth,v.videoHeight,W,H));return}
 let kick=0
 if(checked('pulse')){
  if(style==='cinema')kick=.055*(1-Math.cos(pos*.65))
  else {
   const beat=checked('beats')&&peaks.length?peaks.filter(x=>x<=t).at(-1):null
   kick=.09*Math.max(0,1-(beat==null?(pos%3.2):(t-beat))/.45)**2
  }
 }
 const zoom=num('zoom')*(1+kick)
 const grade=$('grade').value
 ctx.filter=grades[grade]
 if(layout==='fit')ctx.drawImage(frame,...fitted(v.videoWidth,v.videoHeight,W,H))
 else if(layout==='game'){
  const top=Math.round(H*.30),fh=p?Math.max(1,p.h*v.videoHeight):zone.h*.25
  const faceZoom=clamp(top/(Math.max(W/zone.w,top/zone.h)*fh*1.9),1,10)
  const aim=p?pt:{x:zone.w*.12,y:zone.y+zone.h*.83}
  crop(frame,zone,aim,0,W,top,faceZoom*num('zoom'))
  crop(frame,zone,{x:zone.w/2,y:zone.y+zone.h/2},top,W,H-top,num('gameZoom')*(1+kick))
 }else{
  // Add room to pan even if the source and target are both vertical.
  const sameRatio=Math.abs(zone.w/zone.h-W/H)<.1
  const follow=p&&!manual&&sameRatio?clamp(.27/p.h,1,1.65):1
  crop(frame,zone,pt,0,W,H,Math.max(zoom,follow*(1+kick)))
 }
 ctx.filter='none'
 if(grade==='cool'){ctx.fillStyle='#195abc22';ctx.fillRect(0,0,W,H)}
 if(image&&pos>=num('photoAt')&&pos<num('photoAt')+num('photoLen')){
  crop(image,{x:0,y:0,w:image.width,h:image.height},{x:image.width/2,y:image.height/2},0,W,H,1)
 }
 if(layout==='game'&&!image){ctx.fillStyle='#a685ff';ctx.fillRect(0,Math.round(H*.30),W,2)}
 const title=$('title').value.trim()
 if(title&&pos<3)textLayer(title,.14,'#fff',1.08,.84+.16*Math.min(1,pos*6))
 if(checked('subtitles')){
  const line=cues.find(c=>c.start<=t&&t<c.end)
  if(line)textLayer(line.text,num('captionY')/100,$('captionColor').value,1,style==='viral'?.9+.1*Math.min(1,(t-line.start)*9):1)
 }
}

function remap(){
 total=0
 segments=segments.map(s=>{const offset=total;total+=s.end-s.start;return {...s,offset}})
}
function locate(t){
 const i=segments.findIndex(s=>t<s.offset+s.end-s.start-.00001)
 return i<0?segments.length-1:i
}
function sourceTime(t){
 const s=segments[locate(t)];return s.start+clamp(t-s.offset,0,s.end-s.start)
}
function outputCues(){return mappedCues(segments,cues)}
function mappedCues(segments,cues){
 const result=[]
 for(const s of segments)for(const c of cues){
  const start=Math.max(c.start,s.start),end=Math.min(c.end,s.end)
  if(end-start>.015)result.push({start:start-s.start+s.offset,end:end-s.start+s.offset,text:c.text})
 }
 return result
}
function updatePosition(sync=false){
 $('time').textContent=fmt(pos);$('scrub').value=$('seek').value=pos
 $('needle').style.left=(100*clamp(pos/total))+'%'
 const i=locate(pos)
 if(i===selected&&!sync)return
 selected=i
 $('in').value=rounded(segments[i].start);$('out').value=rounded(segments[i].end)
 all('#film span').forEach((node,j)=>node.classList.toggle('sel',i===j))
}
function timeline(){
 remap()
 pos=clamp(pos,0,total)
 $('total').textContent=fmt(total);$('scrub').max=$('seek').max=total
 $('remove').disabled=segments.length<2
 $('inout').hidden=false
 for(const id of ['film','words','effects'])$(id).replaceChildren()
 function block(id,start,length,text){
  if(start>=total||length<=0)return
  const b=el('span',text)
  b.style.left=100*start/total+'%';b.style.width=(100*Math.min(total-start,length)/total)+'%'
  $(id).append(b)
  return b
 }
 segments.forEach((s,i)=>{
  const b=block('film',s.offset,s.end-s.start,(i+1)+' · '+fmt(s.start))
  if(thumbs.length){
   const thumb=thumbs.find(p=>p.t>=s.start)||thumbs.at(-1)
   b.style.backgroundImage='linear-gradient(#10042e40,#10042e77),url('+thumb.src+')'
  }
 })
 if(checked('subtitles'))for(const c of outputCues())block('words',c.start,c.end-c.start,c.text)
 let fx=[]
 if(checked('face')&&path.length&&!manual&&$('layout').value!=='fit')fx.push('Ikuti wajah')
 if($('layout').value==='game')fx.push('Kamera + game')
 if(checked('pulse')&&$('layout').value!=='fit')fx.push('Zoom')
 if($('grade').value!=='clean')fx.push($('grade').selectedOptions[0].text)
 if(fx.length)block('effects',0,total,fx.join(' · '))
 if($('title').value.trim())block('effects',0,3,'Judul')
 if(image)block('effects',num('photoAt'),num('photoLen'),'Foto')
 const g=$('wave').getContext('2d')
 g.clearRect(0,0,1200,54);g.fillStyle='#4bcdbe'
 for(let i=0;i<300&&waveform.length;i++){
  let h=clamp(waveform[Math.min(waveform.length-1,Math.floor(clamp((sourceTime(i/300*total)-(span?.start||0))/(span?span.end-span.start:duration))*waveform.length))])*50
  g.fillRect(i*4,27-h/2,3,h)
 }
 $('planNote').textContent=segments.length+' bagian · '+fmt(total)+' dari '+fmt(duration)+' · Geser untuk memilih bagian.'
 updatePosition(true)
}
function edit(list,time){
 stop();segments=list;remap();pos=clamp(time,0,total);changed();seekTo(pos)
}
$('split').onclick=()=>{
 const s=segments[selected],at=sourceTime(pos)
 if(at-s.start<.15||s.end-at<.15)return notify('Geser penanda setidaknya 0,15 detik dari tepi klip.')
 edit(segments.flatMap(q=>q===s?[{start:s.start,end:at},{start:at,end:s.end}]:[q]),pos)
}
$('remove').onclick=()=>{if(segments.length>1)edit(segments.filter((_,i)=>i!==selected),segments[selected].offset)}
$('reset').onclick=()=>edit([span||{start:0,end:duration}],0)
$('in').onchange=$('out').onchange=()=>{
 const start=num('in'),end=num('out')
 if(start<(segments[selected-1]?.end??span?.start??0)-.0005||end>(segments[selected+1]?.start??span?.end??duration)+.0005||end-start<.1){
  notify('Bagian minimal 0,1 detik dan tidak boleh tumpang tindih.');return updatePosition(true)
 }
 edit(segments.map((s,i)=>i===selected?{start:Math.max(start,segments[i-1]?.end??span?.start??0),end:Math.min(end,segments[i+1]?.start??span?.end??duration)}:s),segments[selected].offset)
}
function jump(t){
 stop()
 const s=segments.find(s=>s.start<=t&&s.end>t)
 if(!s)return notify('Bagian ini ada di luar hasil edit. Pilih klip yang memuat waktu ini.')
 seekTo(s.offset+t-s.start)
}
function validate(rows){
 let previous=0
 if(rows.length>500)throw Error('Maksimal 500 baris.')
 return rows.map(row=>{
  const start=+row.start,end=Math.min(duration,+row.end),text=row.text.trim().replace(/\s+/g,' ')
  if(!text||text.length>240||!Number.isFinite(start+end)||start<previous-.0005||start<0||end-start<.01)
   throw Error('Periksa teks, urutan dan waktu. Maks. 240 karakter per baris tanpa tumpang tindih.')
  previous=end;return {start,end,text}
 })
}
function updateCues(rows,rebuild=true){
 try{cues=validate(rows);$('subtitles').checked=true;$('engine').value='manual';analysis=null;changed()}
 catch(e){notify(e.message);rebuild=true}
 if(rebuild)cueEditor()
}
function cueEditor(){
 const root=$('cues');root.replaceChildren()
 if(!cues.length)root.append(el('small','Belum ada teks. Jalankan Auto Edit dengan subtitle aktif atau impor SRT sumber.'))
 cues.forEach((c,i)=>{
  const row=el('div',''),head=el('div',''),text=el('textarea','')
  row.className='cue';text.value=c.text;text.maxLength=240;text.rows=2;text.ariaLabel='Teks '+(i+1)
  for(const key of ['start','end']){
   const f=el('input','');f.type='number';f.min=0;f.step=.01;f.value=rounded(c[key])
   f.ariaLabel=(key==='start'?'Awal ':'Akhir ')+(i+1)
   f.onchange=()=>updateCues(cues.map((item,j)=>i===j?{...item,[key]:f.valueAsNumber}:item),false)
   head.append(f)
  }
  const go=el('button','▶'),del=el('button','×')
  go.ariaLabel='Ke teks '+(i+1);go.onclick=()=>jump(cues[i].start)
  del.ariaLabel='Hapus teks '+(i+1);del.onclick=()=>updateCues(cues.filter((_,j)=>j!==i))
  text.onchange=()=>updateCues(cues.map((item,j)=>i===j?{...item,text:text.value}:item),false)
  head.append(go,del);row.append(head,text);root.append(row)
 })
}
$('addCue').onclick=()=>{
 if(!file)return notify('Pilih video dahulu.')
 stop()
 const start=sourceTime(pos),end=Math.min(start+2,duration,cues.find(c=>c.start>=start)?.start??duration)
 if(end-start<.1||cues.some(c=>c.start<=start&&c.end>start))return notify('Pilih posisi kosong di timeline.')
 const text=prompt('Masukkan ucapan yang terdengar')
 if(text?.trim())updateCues([...cues,{start,end,text}].sort((a,b)=>a.start-b.start))
}
$('import').onclick=()=>file?$('srt').click():notify('Pilih video dahulu.')
$('srt').onchange=async e=>{
 const f=e.target.files[0];e.target.value=''
 if(!f||f.size>512000)return notify('Gunakan SRT atau VTT maksimal 500 KB.')
 if(cues.length&&!confirm('Ganti subtitle dengan isi file ini?'))return
 try{
  const stamp=s=>s.replace(',','.').split(':').reduce((n,x)=>n*60+Number(x),0)
  const rows=(await f.text()).trim().replace(/\r/g,'').split(/\n\s*\n/).filter(b=>b.includes('-->')).map(b=>{
   const lines=b.split('\n'),j=lines.findIndex(l=>l.includes('-->')),times=lines[j].split('-->').map(a=>stamp(a.trim().split(' ')[0]))
   return {start:times[0],end:times[1],text:lines.slice(j+1).join(' ')}
  })
  if(!rows.length)throw Error('Tidak ada baris subtitle yang terbaca.')
  updateCues(rows)
 }catch(e){notify(e.message)}
}
function download(blob,name){
 const a=el('a','');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
$('saveSrt').onclick=()=>{
 const text=srtText(outputCues())
 if(!text)return notify('Belum ada subtitle dalam bagian yang dipilih.')
 download(new Blob([text],{type:'text/plain;charset=utf-8'}),'CLIPORA45.srt')
}
$('insert').onclick=()=>file?$('photo').click():notify('Pilih video dahulu.')
$('photo').onchange=async e=>{
 const f=e.target.files[0];e.target.value=''
 if(!f||f.size>12*1024**2||!['image/jpeg','image/png','image/webp'].includes(f.type))return notify('Gunakan JPG, PNG atau WebP maksimal 12 MB.')
 try{
  const bitmap=await createImageBitmap(f)
  const tmp=el('canvas',''),k=Math.min(1,1600/Math.max(bitmap.width,bitmap.height))
  tmp.width=bitmap.width*k;tmp.height=bitmap.height*k;tmp.getContext('2d').drawImage(bitmap,0,0,tmp.width,tmp.height);bitmap.close()
  image=tmp;$('photoAt').value=rounded(pos);changed()
 }catch{notify('Foto tidak dapat dibaca.')}
}
$('clearPhoto').onclick=()=>{image=null;changed()}
function compare(on){
 comparing=on;$('compare').setAttribute('aria-pressed',on);$('compare').textContent=on?'Hasil':'Asli';draw()
}
$('compare').onclick=()=>compare(!comparing)
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await $('stage').requestFullscreen()}
 catch{notify('Layar penuh tidak didukung di browser ini.')}
}
function soundLevels(){
 if(!graph)return
 graph.gain.gain.value=num('volume')
 graph.comp.threshold.value=checked('voice')?-22:0
 graph.comp.ratio.value=checked('voice')?5:1
}
async function setupAudio(){
 if(!graph){
  audio=new AudioContext()
  const source=audio.createMediaElementSource(v),comp=audio.createDynamicsCompressor(),gain=audio.createGain(),out=audio.createMediaStreamDestination()
  source.connect(comp).connect(gain);gain.connect(out);gain.connect(audio.destination)
  graph={source,comp,gain,out};soundLevels()
 }
 await audio.resume()
}
function listen(event,timeout=12000){
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>finish(true),timeout)
  function finish(bad){
   clearTimeout(timer);v.removeEventListener(event,good);v.removeEventListener('error',fail)
   if(bad)reject(Error('Video gagal dibaca. Coba MP4 H.264 dan audio AAC.'));else resolve()
  }
  const good=()=>finish(false),fail=()=>finish(true)
  v.addEventListener(event,good);v.addEventListener('error',fail)
 })
}
async function goTo(t){
 t=clamp(t,0,Math.max(0,duration-.001))
 if(!v.seeking&&v.readyState>=2&&Math.abs(v.currentTime-t)<.0005)return
 const ready=listen('seeked')
 v.currentTime=t
 await ready
}
function seekTo(t){
 pos=clamp(t,0,total);updatePosition();v.currentTime=Math.min(duration-.0001,sourceTime(pos));draw()
}
v.onseeked=()=>{if(!task&&!playing)draw()}
$('scrub').oninput=$('seek').oninput=e=>{stop();seekTo(+e.target.value)}
$('back').onclick=()=>{stop();seekTo(0)}
function stop(){
 playing=false;epoch++;v.pause();$('play').innerHTML='<i data-lucide="play"></i>';lucide.createIcons({root:$('play')})
}
async function run(render=false){
 stop();const ticket=epoch
 playing=true
 $('play').innerHTML='<i data-lucide="pause"></i>';lucide.createIcons({root:$('play')})
 if(pos>=total-.03||render)pos=0
 try{
  await setupAudio()
  for(let i=locate(pos);i<segments.length;i++){
   const s=segments[i]
   if(ticket!==epoch)return
   await goTo(s.start+Math.max(0,pos-s.offset))
   if(ticket!==epoch)return
   draw()
   if(render){
    if(recording.state==='inactive')recording.start(1000)
    else if(recording.state==='paused')recording.resume()
   }
   await v.play()
   await new Promise((resolve,reject)=>{
    let since=performance.now(),prev=-1
    function frame(){
     if(ticket!==epoch)return resolve()
     if(v.error||performance.now()-since>9000)return reject(Error('Pemutaran terhenti. Coba video lebih kecil.'))
     if(prev!==v.currentTime){since=performance.now();prev=v.currentTime}
     pos=s.offset+clamp(v.currentTime-s.start,0,s.end-s.start)
     updatePosition();draw()
     if(render)$('bar').value=pos/total
     if(v.ended||v.currentTime>=s.end-.005){
      v.pause()
      if(render&&i+1<segments.length)recording.pause()
      return resolve()
     }
     requestAnimationFrame(frame)
    }
    frame()
   })
   if(ticket!==epoch)return
   pos=s.offset+s.end-s.start
  }
  pos=total;updatePosition(true)
 }finally{if(ticket===epoch)stop()}
}
$('play').onclick=()=>{if(playing)stop();else run().catch(e=>notify(e.message))}
$('screen').onclick=e=>{if(file&&e.target===canvas)$('play').click()}

const abort=()=>{task?.abort();stop()}
$('cancel').onclick=abort
$('progress').oncancel=e=>{e.preventDefault();abort()}
function status(step,info,fraction){
 $('step').textContent=prefix+step;$('info').textContent=info
 if(fraction==null)$('bar').removeAttribute('value');else $('bar').value=fraction
}
function begin(step){
 stop();compare(false);task=new AbortController();status(step,'Biarkan tab ini aktif.');$('progress').showModal()
 return task.signal
}
function finish(){
 task=null;$('progress').close()
}
function errorText(e){return e?.name==='AbortError'?'Dibatalkan.':e.message||'Proses gagal.'}
async function load(f){
 if(!f||task)return

 if(file&&!confirm('Ganti video dan mulai edit baru? Unduh hasil sebelumnya jika perlu.'))return
 const signal=begin('Membuka video')
 let next=URL.createObjectURL(f)
 try{
  const probe=document.createElement('video')
  probe.playsInline=true;probe.preload='metadata';probe.src=next
  await new Promise((resolve,reject)=>{
   const clock=setTimeout(()=>fail(),12000)
   function fail(){clearTimeout(clock);reject(Error('File tidak didukung. Coba MP4 H.264 atau WebM.'))}
   probe.onloadedmetadata=()=>{clearTimeout(clock);resolve()};probe.onerror=fail
  })
  const d=probe.duration
  probe.removeAttribute('src');probe.load()
  if(!Number.isFinite(d)||d<.15)throw Error('Durasi video tidak terbaca. Pilih MP4 atau WebM dengan durasi setidaknya 0,15 detik.')
  signal.throwIfAborted()
  const ready=listen('loadeddata')
  v.src=next
  try{await ready}catch(e){if(url)v.src=url;throw e}
  if(url)URL.revokeObjectURL(url)
  url=next;next=null;file=f;scanCache=null;duration=d;analysis=null
  takes=[];activeTake=-1;span=null;originals=[];paintTakes()
  $('start451').value=$('end451').value=''
  segments=[{start:0,end:d}];pos=selected=detected=0
  path=[];cues=[];peaks=[];waveform=[];thumbs=[];manual=image=last=null;history=[];future=[];measured=''
  apply({title:'',photoAt:0,legacy:style==='gaming'&&v.videoHeight>v.videoWidth})
  $('source').classList.add('loaded');$('filename').textContent=file.name
  $('empty').hidden=true;canvas.hidden=false
  for(const key of ['play','full','back','compare','split','reset','seek','scrub','export'])$(key).disabled=false
  refresh();save();cueEditor();panel('source')
 }catch(e){notify(errorText(e))}
 finally{if(next)URL.revokeObjectURL(next);finish()}
}
$('choose').onclick=$('pick').onclick=()=>$('file').click()
$('file').onchange=e=>{load(e.target.files[0]);e.target.value=''}
window.addEventListener('dragover',e=>e.preventDefault())
window.addEventListener('drop',e=>{e.preventDefault();load(e.dataTransfer.files[0])})
async function audioPart(start,end,signal,rate,channels){
 try{return await Audio451.read(file,start,end,{signal,rate,channels})}
 catch(e){
  signal.throwIfAborted()
  // Legacy compatibility path for short inputs only.
  if(file.size>80*1024**2||duration>120.05)throw e
  const ac=new OfflineAudioContext(channels,Math.max(1,Math.round((end-start)*rate)),rate)
  const src=ac.createBufferSource()
  src.buffer=await ac.decodeAudioData(await file.arrayBuffer())
  src.connect(ac.destination);src.start(0,start,end-start)
  return ac.startRendering()
 }
}
async function decodePart(start,end,signal){
 const part=await audioPart(start,end,signal,16000,1)
 return part?part.getChannelData(0):null
}
// Sequential decoding avoids repeated keyframe seeks. Preview still uses a media element.
async function* framesAt(times,signal,allowSeek){
 let input,index=0
 try{
  if(!window.VideoDecoder)throw Error('WebCodecs tidak tersedia.')
  const M=await import('./media45.js')
  input=new M.Input({formats:M.ALL_FORMATS.filter(x=>x!==M.HLS),source:new M.BlobSource(file,{maxCacheSize:4*1024*1024,useStreamReader:false})})
  const track=await input.getPrimaryVideoTrack()
  if(!track||!await track.canDecode())throw Error('Codec sumber tidak didukung.')
  const sink=new M.CanvasSink(track,{poolSize:2,width:v.videoWidth,height:v.videoHeight,fit:'fill'})
  const first=Math.max(0,await track.getFirstTimestamp())
  for await(const frame of sink.canvasesAtTimestamps(times.map(t=>Math.max(t,first)))){
   signal.throwIfAborted()
   if(!frame)throw Error('Bingkai sumber tidak tersedia.')
   index++
   yield frame.canvas
  }
 }catch(e){
  signal.throwIfAborted()
  if(!allowSeek)throw e
 }finally{input?.dispose()}
 for(;index<times.length;index++){
  signal.throwIfAborted()
  await goTo(times[index])
  yield v
 }
}
async function mixAudio(signal){
 const rate=48000,n=Math.round(total*rate)
 const ac=new OfflineAudioContext(2,n,rate)

 const comp=ac.createDynamicsCompressor(),gain=ac.createGain()
 comp.threshold.value=checked('voice')?-22:0
 comp.ratio.value=checked('voice')?5:1
 gain.gain.value=num('volume')
 comp.connect(gain).connect(ac.destination)
 for(const s of segments){
  const player=ac.createBufferSource()
  player.buffer=await audioPart(s.start,s.end,signal,rate,2)
  if(!player.buffer)throw Error('Audio sumber tidak tersedia.')
  player.connect(comp);player.start(s.offset,0,s.end-s.start)
 }
 return ac.startRendering()
}
async function precise(signal){
 status('Menyiapkan ekspor','Memeriksa format dan menyusun suara…')
 const M=await import('./media45.js'), w=canvas.width,h=canvas.height
 const input=new M.Input({formats:M.ALL_FORMATS.filter(x=>x!==M.HLS),source:new M.BlobSource(file,{maxCacheSize:4*1024*1024,useStreamReader:false})})
 let withAudio
 try{withAudio=!!await input.getPrimaryAudioTrack()&&num('volume')>0}finally{input.dispose()}
 const ac={numberOfChannels:2,sampleRate:48000,bitrate:128000}
 const vc={width:w,height:h,bitrate:w*h>1500000?6900000:w*h>600000?3800000:1800000}
 const mp4=await M.canEncodeVideo('avc',vc)&&(!withAudio||await M.canEncodeAudio('aac',ac))
 if(!mp4&&(!await M.canEncodeVideo('vp8',vc)||(withAudio&&!await M.canEncodeAudio('opus',ac))))throw Error('Enkoder presisi tidak tersedia.')
 const dest=new M.BufferTarget()
 const out=new M.Output({format:mp4?new M.Mp4OutputFormat({fastStart:'in-memory'}):new M.WebMOutputFormat(),target:dest})
 const fps=num('fps'),videoSrc=new M.CanvasSource(canvas,{codec:mp4?'avc':'vp8',bitrate:vc.bitrate,keyFrameInterval:2})
 out.addVideoTrack(videoSrc,{frameRate:fps})
 let audioSrc,mix
 if(withAudio){
  audioSrc=new M.AudioBufferSource({codec:mp4?'aac':'opus',bitrate:128000})
  out.addAudioTrack(audioSrc)
  mix=await mixAudio(signal)
 }
 signal.throwIfAborted()
 await out.start()
 try{
  const times=Array.from({length:Math.ceil(total*fps-.00001)},(_,i)=>sourceTime(i/fps))
  let i=0,offset=0
  for await(const frame of framesAt(times,signal,false)){
   signal.throwIfAborted()
   pos=i/fps
   draw(frame,times[i])
   await videoSrc.add(pos,Math.min(total-pos,1/fps))
   // Interleave audio and video so neither encoder retains the entire movie.
   if(mix&&(i%fps===0||i===times.length-1)){
    const end=Math.min(mix.length,Math.round((pos+1)*48000))
    if(offset<end){
     const buf=new AudioBuffer({sampleRate:48000,length:end-offset,numberOfChannels:2})
     for(let c=0;c<2;c++)buf.copyToChannel(mix.getChannelData(c).subarray(offset,end),c)
     await audioSrc.add(buf);offset=end
    }
   }
   i++
   if(i%4===0||i===times.length)status('Ekspor presisi',i+' / '+times.length+' bingkai · '+fps+' fps · '+(mp4?'MP4':'WebM'),i/times.length)
  }
  if(i!==times.length)throw Error('Jumlah bingkai tidak lengkap.')
  videoSrc.close();audioSrc?.close()
  await out.finalize()
  signal.throwIfAborted()
  return new Blob([dest.buffer],{type:mp4?'video/mp4':'video/webm'})
 }catch(e){await out.cancel().catch(()=>{});throw e}
}

let scanCache
async function scan(signal,warnings,origin,duration){
 let track=checked('face')&&!manual
 const key=origin+':'+duration+':'+area().y+':'+track+':'+(style==='gaming')
 if(scanCache?.file===file&&scanCache.key===key)return scanCache.result
 if(track)try{await Face45.prepare()}catch(e){warnings.push(e.message);track=false}
 const strip=area(), sample=el('canvas',''),sm=sample.getContext('2d',{willReadFrequently:true})
 const preview=el('canvas',''),pv=preview.getContext('2d')
 const tiny=el('canvas',''),tc=tiny.getContext('2d',{willReadFrequently:true})
 sample.width=640;sample.height=360;preview.width=96;preview.height=54;tiny.width=32;tiny.height=24
 const count=Math.max(2,Math.ceil(Math.min(150,duration*(style==='gaming'?1.5:3)))),samples=[],moves=[],images=[]
 let prev,found=0,i=0
 const times=Array.from({length:count},(_,j)=>origin+j*duration/count)
 for await(const input of framesAt(times,signal,true)){
  const t=i*duration/count
  signal.throwIfAborted()
  status(track?'Gerakan & wajah':'Gerakan video','Sampel '+(i+1)+' / '+count+(track?' · wajah di '+found+' sampel':''),i/count)
  const crop=[input,strip.x,strip.y,strip.w,strip.h]
  tc.drawImage(...crop,0,0,32,24)
  const frame=tc.getImageData(0,0,32,24).data
  let delta=0
  if(prev)for(let j=0;j<frame.length;j+=4)delta+=Math.abs(frame[j+1]-prev[j+1])
  moves.push({t,score:clamp(delta/(32*24*60))});prev=frame
  if(i%Math.ceil(count/32)===0){pv.drawImage(...crop,0,0,96,54);images.push({t,src:preview.toDataURL('image/jpeg',.68)})}
  if(track){
   let faces
   if(strip.y){
    sm.drawImage(...crop,0,0,640,360)
    faces=Face45.detect(sample).map(p=>({...p,y:(strip.y+strip.h*p.y)/v.videoHeight,h:p.h*strip.h/v.videoHeight}))
   }else faces=Face45.detect(input)
   if(faces.length)found++
   samples.push({t,faces})
  }
  i++
  if(i%3===0)await new Promise(r=>setTimeout(r,0))
 }
 const result={moves,images,found,positions:track?Face45.track(samples):[],count}
 if(track||!checked('face')||manual)scanCache={file,key,result}
 return result
}
function session(){
 let saved
 try{saved=JSON.parse(localStorage.getItem('clipora.studio.pass1'))}catch{}
 const {host,token}=saved?.expires*1000>Date.now()&&saved.token?.startsWith('studio1.')?
  saved:{host:sessionStorage.cp25host,token:sessionStorage.cp25token}
 if(!host?.startsWith('https://')||new URL(host).origin!==host||!token||token.startsWith('clip1.'))
  throw Error('Hubungkan Studio di Koneksi dengan sesi tersimpan atau gunakan Whisper lokal.')
 return {host,token}
}
async function gemini(data,{host,token},signal){
 const key='clipora41-usage-'+new Date().toISOString().slice(0,10)
 const u=JSON.parse(localStorage.getItem(key)||'{"text":0,"image":0,"audio":0}')
 if(!u||!['text','image','audio'].every(k=>Number.isSafeInteger(u[k])&&u[k]>=0))throw Error('Penghitung tidak valid.')
 if(u.text+u.image+u.audio>=(+localStorage.cap41||60))throw Error('Batas lokal tercapai. Coba Whisper lokal.')
 const pcm=new DataView(new ArrayBuffer(data.length*2))
 for(let i=0;i<data.length;i++)pcm.setInt16(i*2,Math.round(clamp(data[i],-1,1)*32767),true)
 u.text++;localStorage.setItem(key,JSON.stringify(u))
 const req=await fetch(host+'/api/speech44',{method:'POST',headers:{'Content-Type':'application/octet-stream',Authorization:'Bearer '+token},
  body:pcm.buffer,cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.any([signal,AbortSignal.timeout(150000)])})
 const res=await req.json().catch(()=>({}))
 if(!req.ok)throw Error(req.status===401?'Sesi Studio ditolak. Hubungkan ulang.':res.detail||'Permintaan Gemini gagal.')
 return res.cues.map(c=>({...c,start:c.start/1000,end:c.end/1000}))
}
// Keep absolute source timestamps for the player, manual cuts and captions.
// Signal analysis and speech recognition operate on one short local interval.
let takes=[], activeTake=-1, span=null, prefix='', originals=[], objectURLs=[]
function invalidate(){
 const row=takes[activeTake]
 if(row){row.state=snapshot();row.output=null}
}
function unloadURLs(){
 objectURLs.forEach(x=>URL.revokeObjectURL(x));objectURLs=[]
}
function selectTake(i,quiet=false){
 stop();comparing=false;$('compare').textContent='Asli';$('compare').setAttribute('aria-pressed','false')
 const previous=takes[activeTake]
 if(previous){
  previous.past=history;previous.future=future
 }
 const row=takes[i]
 activeTake=i
 const s=row.state
 ;({style,segments,cues,path,manual,detected,measured,peaks,image,analysis,thumbs,waveform,span}=s)
 apply(s.settings);pos=0;selected=0;history=row.past||[];future=row.future||[];last=null
 refresh();save();cueEditor();paintTakes()
 if(!quiet)seekTo(0)
}
function takeLabel(i){return 'Short '+String(i+1).padStart(2,'0')}
function lengthOf(row){return row.state.segments.reduce((n,s)=>n+s.end-s.start,0)}
function paintTakes(){
 $('roll451').hidden=!takes.length
 $('rollTitle').textContent=takes.length+' klip · '+fmt(duration)+' sumber'
 const root=$('takes451')
 while(root.children.length>takes.length)root.lastChild.remove()
 takes.forEach((row,i)=>{
  const button=root.children[i]||el('button','')
  button.textContent=String(i+1).padStart(2,'0')+'  ·  '+fmt(lengthOf(row))
  button.title=takeLabel(i)+' dari '+fmt(row.state.segments[0].start)
  button.classList.toggle('active',activeTake===i)
  button.setAttribute('aria-pressed',String(activeTake===i))
  button.onclick=()=>selectTake(i)
  if(!button.parentNode)root.append(button)
 })
 const b=root.children[activeTake]
 if(b)root.scrollLeft=b.offsetLeft-root.offsetLeft-20
}
function srtText(rows){
 const stamp=t=>new Date(Math.round(t*1000)).toISOString().slice(11,23).replace('.',',')
 return rows.map((c,i)=>(i+1)+'\n'+stamp(c.start)+' --> '+stamp(c.end)+'\n'+c.text+'\n').join('\n')
}
function link(blob,name){
 const a=el('a','Unduh');a.download=name;a.href=URL.createObjectURL(blob)
 objectURLs.push(a.href);a.ariaLabel='Unduh '+name;return a
}
function library(message=''){
 stop()
 unloadURLs()
 const list=$('list451');list.replaceChildren()
 takes.forEach((row,i)=>{
  const s=row.state,card=el('article',''),top=el('div','')
  const b=el('button','')
  if(s.thumbs.length){
   const img=new Image();img.alt='';img.src=s.thumbs[0].src;b.append(img)
  }
  const desc=el('span','')
  desc.append(el('b',takeLabel(i)+' · '+fmt(lengthOf(row))),el('small','Edit dari '+fmt(s.segments[0].start)))
  b.append(desc)
  b.onclick=()=>{$('library451').close();selectTake(i);panel('timeline')}
  top.append(b)
  if(row.output)top.append(link(row.output.blob,row.output.name))
  card.append(top)
  const lines=s.settings.subtitles?mappedCues(s.segments,s.cues).length:0
  card.append(el('small',[s.measured,lines+' baris subtitle',row.output?row.output.name:'Belum diekspor',...row.warnings].filter(Boolean).join(' · ')))
  list.append(card)
 })
 const n=takes.filter(r=>r.output).length
 $('libNote').textContent=[message,n+' dari '+takes.length+' video siap diunduh.'].filter(Boolean).join(' ')
 $('zip451').hidden=!n;$('zip451').textContent='Unduh ZIP · '+n+' video'
 $('all451').textContent=n&&n<takes.length?'Ekspor sisa klip':'Ekspor semua'
 if(!$('library451').open)$('library451').showModal()
}
$('view451').onclick=()=>library()
$('closeLibrary').onclick=()=>$('library451').close()
$('library451').onclose=unloadURLs
$('all451').onclick=()=>{$('library451').close();exportOptions(true)}
// Store compressed media as-is. CRC is calculated in small chunks. Blob slices
// avoid materializing a second full copy of every rendered video as a JS array.
$('zip451').onclick=async()=>{
 $('library451').close()
 const signal=begin('Membuat ZIP')
 try{
  const chunks=[]
  const zip=new fflate.Zip((err,data)=>{if(err)throw err;chunks.push(new Blob([data]))})
  async function add(name,blob){
   const item=new fflate.ZipPassThrough(name);zip.add(item)
   for(let p=0;p<blob.size;p+=524288){
    signal.throwIfAborted()
    status('Membuat ZIP',name,p/blob.size)
    item.push(new Uint8Array(await blob.slice(p,p+524288).arrayBuffer()),p+524288>=blob.size)
   }
  }
  for(const {output} of takes){
   if(!output)continue
   await add(output.name,output.blob)
   if(output.srt)await add(output.name.replace(/\.[^.]+$/,'.srt'),new Blob([output.srt]))
  }
  zip.end();signal.throwIfAborted()
  download(new Blob(chunks,{type:'application/zip'}),'CLIPORA-Shorts.zip')
  finish();library('ZIP dibuat.')
 }catch(e){finish();library(errorText(e))}
}
function selection(){
 const start=num('start451'),end=$('end451').value?num('end451'):duration,seconds=end-start
 if(!(start>=0&&end<=duration+.001&&seconds>=.15))throw Error('Periksa rentang. Gunakan detik sumber antara 0 dan '+rounded(duration)+'.')
 const full=num('target')===0
 if(full&&seconds>120.0001)throw Error('Penuh tersedia untuk rentang hingga 120 detik. Pilih durasi klip untuk memindai seluruh video panjang.')
 const count=full?1:Math.min(num('amount'),Math.max(1,Math.floor(seconds/5)))
 const target=full?seconds:Math.min(num('target'),Math.floor(seconds/count*1000)/1000)
 return {start,end,seconds,count,target,full}
}
function estimate(){
 $('amount').disabled=!num('target')
 $('directInfo').hidden=!checked('direct451')
 if(!file){$('estimate').textContent='Jumlah dan durasi menyesuaikan panjang sumber.';return}
 const bytes=file.size>1e9?(file.size/1e9).toFixed(2)+' GB':(file.size/1e6).toFixed(1)+' MB'
 let text=fmt(duration)+' · '+bytes+' · '
 try{
  const {target,count}=selection()
  text+='Target '+count+' × '+rounded(target)+' dtk sebelum pangkas jeda.'
 }catch(e){text+=e.message}
 $('estimate').textContent=text
}
for(const id of ['start451','end451','method451','amount','target','direct451'])$(id).addEventListener('input',estimate)
function mapTimes(list,start){
 return list.map(x=>({...x,start:x.start+start,end:x.end+start}))
}
async function makeTake(range,signal,options){
 const {start,end}=range,seconds=end-start,warnings=[]
 const {engine,quality,lang,auth,transcribe}=options
 let audio=null
 status('Membaca audio',fmt(start)+' – '+fmt(end))
 try{audio=await decodePart(start,end,signal)}
 catch(e){signal.throwIfAborted();warnings.push(errorText(e))}
 signal.throwIfAborted()
 if(!audio)warnings.push('Tidak ada audio yang terbaca. Periksa suara saat memutar.')
 let next=options.sourceCues.filter(c=>c.end>start&&c.start<end).map(c=>({...c,start:Math.max(0,c.start-start),end:Math.min(seconds,c.end-start)}))
 if(transcribe&&audio){
  try{
   if(!audio.some(s=>Math.abs(s)>.0002))throw Error('Audio hening.')
   status('Transkripsi ucapan',auth?'Menunggu Gemini…':'Menyiapkan Whisper…')
   const rows=auth?await gemini(audio,auth,signal):await ASR45.transcribe(audio,{language:lang,quality,signal,progress:msg=>status('Transkripsi lokal',msg)})
   if(!rows.length)throw Error('Tidak ada ucapan yang dikenali.')
   next=validate(rows.map(r=>({...r,end:Math.min(seconds,r.end)})))
  }catch(e){signal.throwIfAborted();warnings.push('Transkripsi gagal. '+errorText(e)+(next.length?' Teks sebelumnya dipertahankan.':' Kamu bisa impor SRT.'))}
 }
 const data=await scan(signal,warnings,start,seconds)
 signal.throwIfAborted()
 const result=Plan45.plan({audio,motion:data.moves,duration:seconds,cues:checked('subtitles')?next:[],style,target:range.refine||0,trim:checked('trim'),beats:checked('beats')})
 if(!result.segments.length)throw Error('Tidak ada bagian yang bisa dipakai.')
 let offset=0
 const cuts=mapTimes(result.segments,start).map(s=>{
  const cut={...s,offset};offset+=s.end-s.start;return cut
 })
 const tracked=!checked('face')?'Pelacakan nonaktif.':manual?'Fokus manual.':!data.found?'Wajah tidak ditemukan. Pilih fokus di Kamera.':'Wajah pada '+data.found+' dari '+data.count+' sampel.'
 if($('layout').value==='fit')warnings.push('Tampilan utuh tidak menggeser bingkai.')
 if($('layout').value==='game'&&!manual&&!data.found)warnings.push('Panel kamera memakai pojok kiri bawah. Pilih fokus bila perlu.')
 const absolute=rows=>rows.map(p=>({...p,t:start+p.t}))
 return {note:result.note,warnings,state:{...snapshot(),span:{start,end},segments:cuts,thumbs:absolute(data.images),
  detected:data.found,measured:tracked,path:absolute(data.positions),waveform:result.waveform,
  peaks:result.beats.map(t=>t+start),cues:mapTimes(next,start),analysis:null}}
}
async function autoEdit(){
 if(!file)return $('file').click()
 if(task)return
 let config
 try{config=selection()}catch(e){return report('Rentang video',e.message)}
 const {count,start,end,seconds,target,full}=config
 const method=$('method451').value
 const engine=$('engine').value,lang=$('lang').value,quality=$('asrQuality').value
 const transcribe=checked('subtitles')&&engine!=='manual'
 if(takes.length&&!confirm('Buat ulang pilihan Shorts? Semua hasil dan suntingan klip di tab ini akan diganti. Unduh dahulu bila perlu.'))return
 let auth
 if(transcribe){
  if(!takes.length&&cues.length&&!confirm('Ganti teks dengan transkrip baru jika berhasil?'))return
  if(engine==='cloud'){
   try{auth=session()}catch(e){return report('Koneksi Studio',e.message)}
   if(!confirm('Kirim audio bagian terpilih ke Gemini lewat '+auth.host+'? Maksimal '+count+' permintaan teks. Kuota atau biaya dapat berlaku.'))return
  }else if(!confirm('Gunakan Whisper di perangkat untuk '+count+' klip? Unduhan awal sekitar '+(quality==='base'?121:67)+' MB dari Hugging Face dan jsDelivr. Audio tetap lokal. Gunakan Wi-Fi dan biarkan layar aktif.'))return
 }
 const signal=begin('Memilih momen'),old=pos,batch=[]
 let note=''
 const sourceCues=takes.length?originals:cues
 try{
  try{wake=await navigator.wakeLock?.request('screen')}catch{}
  signal.throwIfAborted()
  let ranges
  if(full||count===1&&seconds<=120&&method!=='sequence'){
   ranges=[{start,end,refine:full?0:target}]
  }else if(method==='sequence'||seconds-count*target<.01||target<5){
   ranges=Array.from({length:count},(_,i)=>({start:start+i*target,end:Math.min(end,start+(i+1)*target)}))
  }else{
   ranges=await Scan451.find(v,{file,start,duration:seconds,count,target,style,mode:method,signal,
    progress:(f,msg)=>{status('Memilih momen',msg,f);if(f===1)note=msg}})
  }
  for(const range of ranges){
   signal.throwIfAborted()
   prefix=(batch.length+1)+'/'+ranges.length+' · '
   batch.push(await makeTake(range,signal,{auth,lang,quality,transcribe,engine,sourceCues}))
  }
 }catch(e){note='Proses dihentikan. '+errorText(e)}
 finally{wake?.release().catch(()=>{});wake=null;prefix='';finish()}
 if(!batch.length){seekTo(old);return report('Belum ada klip',note||'Tidak ada rentang yang bisa dipakai.')}
 originals=sourceCues;takes=batch;activeTake=-1;selectTake(0);panel('source')
 if(checked('direct451')&&!signal.aborted&&batch.length===count){
  $('quality').value='480';return exportBatch(takes.map((_,i)=>i),true)
 }
 if(batch.length>1||batch.length!==count)return library(note)
 report('Hasil Auto Edit',[batch[0].note,measured,checked('subtitles')?outputCues().length+' baris. Periksa teks dan waktu.':'Subtitle dimatikan.',...batch[0].warnings].join('\n\n'),checked('subtitles'))
}
$('auto').onclick=autoEdit
function clearDownload(){
 if(downloadUrl){URL.revokeObjectURL(downloadUrl);downloadUrl=null}
 $('review').removeAttribute('src');$('review').load()
}
$('result').onclose=clearDownload
$('renderMode').onchange=()=>{
 $('fpsChoice').hidden=$('renderMode').value==='live'
 $('renderNote').textContent=$('fpsChoice').hidden?'Waktu ekspor mengikuti video. Bingkai bisa terlewat pada HP lambat.':'Memproses tiap bingkai, bisa lebih lama. MP4 bila didukung, atau WebM. Pilih real-time jika gagal.'
}
if(!window.VideoEncoder||!window.VideoDecoder)$('renderMode').value='live'
$('renderMode').onchange()
$('export').onclick=()=>exportOptions(false)
function exportOptions(all){
 stop();compare(false)
 $('scopeWrap').hidden=takes.length<2
 $('scope451').replaceChildren()
 if(takes.length>1){
  $('scope451').add(new Option('Semua klip ('+takes.length+')','all'))
  const remaining=takes.filter(r=>!r.output).length
  if(remaining&&remaining<takes.length)$('scope451').add(new Option('Belum diekspor ('+remaining+')','left'))
 }
 $('scope451').add(new Option(activeTake<0?'Video ini':takeLabel(activeTake),'one'))
 $('scope451').value=takes.length>1?(all&&[...$('scope451').options].some(o=>o.value==='left')?'left':'all'):'one'
 $('scope451').onchange=updateSummary;updateSummary()
 $('options').showModal()
}
function updateSummary(){
 const group=$('scope451').value
 const rows=group==='one'?[snapshot()]:takes.filter(r=>group!=='left'||!r.output).map(r=>r.state)
 const seconds=rows.reduce((n,r)=>n+lengthOf({state:r}),0)
 const missing=rows.filter(r=>r.settings.subtitles&&!mappedCues(r.segments,r.cues).length).length
 $('summary').textContent=rows.length+' video · '+fmt(seconds)+' total. '+(missing?missing+' klip belum punya teks. ':'')+(rows.some(r=>+r.settings.volume===0)?'Ada klip tanpa suara.':'')
 $('record').disabled=rows.some(r=>lengthOf({state:r})>120.05)
 if($('record').disabled)$('summary').textContent+=' Jalankan Auto Edit dahulu atau potong hasil menjadi maksimal 120 detik per video.'
}
$('poster').onclick=()=>{
 sizeCanvas(num('quality'));draw()
 canvas.toBlob(b=>{if(b)download(b,'Clipora45.png');else notify('Gagal menyiapkan PNG.')})
 sizeCanvas(720);draw()
}
async function render(signal){
 let stream,output
 try{
  status('Mengekspor video','Jangan pindah tab atau mematikan layar.',0)
  signal.throwIfAborted()
  if(total>120.05)throw Error('Potong hasil menjadi maksimal 120 detik per video.')
  sizeCanvas(num('quality'))
  if($('renderMode').value==='precise'){
   try{output=await precise(signal)}
   catch(e){
    signal.throwIfAborted()
    throw Error('Ekspor presisi gagal. Coba mode real-time. '+errorText(e))
   }
  }else{
  await setupAudio()
  stream=canvas.captureStream(30)
  stream.addTrack(graph.out.stream.getAudioTracks()[0].clone())
  const mimeType=['video/mp4;codecs=avc1.420034,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2','video/webm;codecs=vp8,opus','video/webm','video/mp4'].find(t=>MediaRecorder.isTypeSupported(t))
  if(!mimeType)throw Error('Format rekaman tidak didukung. Coba Chrome terbaru.')
  const rec=recording=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:num('quality')>=1080?7500000:3800000,audioBitsPerSecond:128000})
  const blobs=[]
  let failed=false
  const done=new Promise(resolve=>{rec.onstop=resolve})
  rec.ondataavailable=e=>{if(e.data?.size)blobs.push(e.data)}
  rec.onerror=()=>{failed=true;stop()}
  await run(true)
  if(rec.state!=='inactive')rec.stop()
  signal.throwIfAborted()
  await Promise.race([done,new Promise((_,reject)=>setTimeout(()=>reject(Error('Waktu rekaman habis.')),10000))])
  if(!blobs.length||failed)throw Error('Rekaman gagal. Coba resolusi 480p.')
  signal.throwIfAborted()
  output=new Blob(blobs,{type:rec.mimeType||mimeType})
  }
  return output
 }finally{
  if(recording&&recording.state!=='inactive')recording.stop()
  stream?.getTracks().forEach(t=>t.stop());recording=null
 }
}
$('record').onclick=()=>{
 $('options').close()
 const group=$('scope451').value
 const indexes=group==='one'?[activeTake]:takes.map((r,i)=>i).filter(i=>group!=='left'||!takes[i].output)
 exportBatch(indexes,group!=='one')
}
async function exportBatch(indexes,multi){
 if($('renderMode').value==='live'&&(!window.MediaRecorder||!canvas.captureStream))return report('Ekspor tidak didukung','Coba Chrome versi terbaru.')
 const initial=activeTake,signal=begin('Mengekspor video')
 let result,err=''
 try{
  try{wake=await navigator.wakeLock?.request('screen')}catch{}
  for(let n=0;n<indexes.length;n++){
   const i=indexes[n]
   signal.throwIfAborted()
   if(multi)selectTake(i,true)
   prefix=(n+1)+'/'+indexes.length+' · '
   const blob=await render(signal)
   signal.throwIfAborted()
   const name='CLIPORA-'+(i<0?'Edit':takeLabel(i).replace(' ','-'))+(blob.type.includes('mp4')?'.mp4':'.webm')
   result={blob,name,srt:checked('subtitles')?srtText(outputCues()):''}
   if(i>=0)takes[i].output=result
  }
 }catch(e){err=prefix+errorText(e)}
 finally{
  prefix='';wake?.release().catch(()=>{});wake=null
  finish()
  if(multi&&initial>=0)selectTake(initial)
  else{sizeCanvas(720);seekTo(0)}
 }
 if(multi)return library(err)
 if(err||!result)return report('Ekspor dihentikan',err||'Tidak ada hasil.')
 const {blob:output,name}=result
 downloadUrl=URL.createObjectURL(output)
 $('review').src=$('download').href=downloadUrl
 $('download').download=name;$('download').textContent='Unduh '+name+' · '+(output.size/1e6).toFixed(1)+' MB'
 $('result').showModal()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(recording)abort();else if(playing)stop()}})
$('home').onclick=e=>{if(file&&!confirm('Keluar dari editor? Edit di tab ini tidak tersimpan otomatis.'))e.preventDefault()}
if(localStorage.stop43==='1')document.body.classList.add('still')
if(window.BroadcastChannel&&/^#clip-[\da-f-]{32,36}$/i.test(location.hash)){
 const channel=new BroadcastChannel('auto45-'+location.hash.slice(6))
 const timeout=setTimeout(()=>{channel.close();notify('Transfer kedaluwarsa. Pilih file dari galeri.')},40000)
 channel.onmessage=e=>{if(e.data instanceof File){clearTimeout(timeout);channel.postMessage('received');channel.close();historyReplace();load(e.data)}}
 channel.postMessage('ready')
}
function historyReplace(){window.history.replaceState(null,'',location.pathname)}
lucide.createIcons()
refresh();focusPaint();cueEditor()
})()
