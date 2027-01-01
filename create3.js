'use strict'
const pick3=id=>document.getElementById(id)
document.querySelectorAll('[data-page="1"]').forEach(b=>{b.onclick=()=>new3.showModal();b.title='Create';if(b.querySelector('span'))b.querySelector('span').textContent='Create'})
window.lucide?.createIcons()
cloud3.onclick=()=>{
 const s=link3.value.trim()
 new3.close();cloudGenre3.value=genre3.value
 let u
 try{u=new URL(s)}catch{}
 if(u&&!/(^|\.)(youtube\.com|youtu\.be)$/.test(u.hostname)){
 open25();document.querySelector('[data-source25='+(u.hostname.startsWith('drive.')?'drive':'link')+']').click()
 address261.value=s;permit261.checked=false
 }else{open25(s);if(!s)document.querySelector('[data-source25=yt]').click()}
}
local3.onclick=()=>{new3.close();go(1);focus3.value=genre3.value;files.click()}
demo3.onclick=()=>{new3.close();focus3.value=genre3.value;demo()}
options.push(quiet3,face3,focus3)
let levels3=null,pics3=[],scores3=[],model3
function reset3(){
 levels3=null;pics3=[];scores3=activeMeta.ratings3||[]
 drawWords3()
}
const baseDraft3=draft
draft=async function(force){
 if(currentFile&&activeId){activeMeta.words3=autoSubs;activeMeta.ratings3=scores3}
 return baseDraft3(force)
}
function drawWords3(){
 subs3.replaceChildren()
 const block=document.createElement('details')
 block.innerHTML='<summary>Edit subtitle · '+autoSubs.length+'</summary>'
 autoSubs.forEach((a,i)=>{
 const editor=document.createElement('textarea')
 editor.value=a[2];editor.onchange=()=>{a[2]=editor.value;draft()}
 block.append(document.createTextNode(a[0].toFixed(1)+' – '+a[1].toFixed(1)+' dtk'),editor)
 })
 const add=document.createElement('button');add.textContent='+ Teks di posisi video'
 add.onclick=()=>{
 if(!v.duration)return msg('Pilih video dulu')
 autoSubs.push([v.currentTime,Math.min(v.duration,v.currentTime+2),''])
 drawWords3();subs3.firstChild.open=true;subs3.querySelector('textarea:last-child').focus()
 }
 block.append(add);subs3.append(block)
}
new MutationObserver(()=>{hint3.textContent=aiInfo.textContent||'Buat subtitle untuk menilai isi percakapan.';drawWords3()}).observe(aiInfo,{childList:true})
async function audio3(){
 if(levels3)return levels3
 if(!currentFile)return []
 const ac=new AudioContext({sampleRate:16000})
 try{
 let pcm=(await ac.decodeAudioData(await currentFile.arrayBuffer())).getChannelData(0)
 let arr=[]
 for(let i=0;i<pcm.length;i+=1600){
 let sum=0
 for(let j=i;j<Math.min(pcm.length,i+1600);j+=4)sum+=pcm[j]**2
 arr.push(Math.sqrt(sum/400))
 }
 levels3=arr;return arr
 }catch{return []}finally{await ac.close()}
}
async function ranges3(set){
 if(!quiet3.checked)return set
 msg('Mencari jeda sunyi…')
 const levels=await audio3()
 if(!levels.length)throw Error('Audio tidak terbaca. Matikan potong jeda atau gunakan MP4 dengan audio.')
 return set.flatMap(([a,b,t])=>{
 let result=[],p=a,z=null
 for(let i=Math.floor(a*10);i<=Math.ceil(b*10);i++){
 const q=Math.min(b,i/10)
 if(i/10<b&&levels[i]<.009){z??=Math.max(a,q);continue}
 if(z!=null&&q-z>=.799){
 if(z-p>.12)result.push([p,Math.min(b,z+.12),t])
 p=Math.max(p,q-.12)
 }
 z=null
 }
 if(b-p>.15)result.push([p,b,t])
 return result.length?result:[[a,b,t]]
 })
}
async function faces3(set){
 if(!face3.checked)return []
 msg('Auto Reframe · mencari wajah…')
 try{
 if(!model3){
 if(window.FaceDetector)model3=new FaceDetector({fastMode:true,maxDetectedFaces:3})
 else{
 const root='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14'
 const mp=await import(root+'/vision_bundle.mjs')
 model3=await mp.FaceDetector.createFromOptions(await mp.FilesetResolver.forVisionTasks(root+'/wasm'),{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite'},runningMode:'IMAGE'})
 }}
 let rows=[]
 for(const [a,b] of set)for(let t=a;t<b;t+=.45){
 await seek(t)
 const d=await model3.detect(v)
 const face=(d.detections||d).map(x=>x.boundingBox).sort((a,b)=>b.width-a.width)[0]
 if(face)rows.push([t,(face.originX??face.x)+face.width/2,(face.originY??face.y)+face.height/2])
 }
 if(!rows.length)hint3.textContent='Wajah tidak terdeteksi. Bingkai utuh dipakai.'
 return rows.sort((a,b)=>a[0]-b[0])
 }catch(e){if(cancel)throw e;throw Error('Deteksi wajah gagal. Periksa akses model atau nonaktifkan Auto Reframe.')}
}
function crop3(g,t,w,h,rows){
 const k=Math.max(w/v.videoWidth,h/v.videoHeight),sw=w/k,sh=h/k
 const right=rows.findIndex(r=>r[0]>=t),j=right<0?rows.length-1:right
 const a=rows[Math.max(0,j-1)],b=rows[j],f=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]||1)))
 const center=i=>a[i]+f*(b[i]-a[i])
 g.drawImage(v,Math.min(v.videoWidth-sw,Math.max(0,center(1)-sw/2)),Math.min(v.videoHeight-sh,Math.max(0,center(2)-sh*.38)),sw,sh,0,0,w,h)
}
function cards3(){
 deck3.replaceChildren()
 clips.forEach(([a,b],i)=>{
 let card=document.createElement('article')
 card.innerHTML=(pics3[i]?'<img alt="" src="'+pics3[i]+'">':'')+'<div class="row between"><b>Klip '+(i+1)+'</b><span class=score3>'+(scores3[i]!=null?'Viral Score '+scores3[i]:'Manual')+'</span></div><p>'+a.toFixed(1)+' – '+b.toFixed(1)+' detik</p><div class="row wrap"><button>▶ Putar</button><button>Edit</button><button>Ekspor</button></div>'
 let [play,edit,save]=card.querySelectorAll('button')
 play.onclick=()=>{v.scrollIntoView({block:'center'});v.currentTime=a;v.ontimeupdate=()=>{syncTime3();if(v.currentTime>=b){v.pause();v.ontimeupdate=syncTime3}};v.play()}
 edit.onclick=()=>{let e=cuts.children[i];e.scrollIntoView({block:'center'});e.querySelector('input').focus()}
 save.onclick=()=>{only3=i;start()}
 deck3.append(card)
 })
}
const syncTime3=v.ontimeupdate
let only3=null
const baseLock3=lock
lock=on=>{if(on)v.ontimeupdate=syncTime3;else only3=null;baseLock3(on)}
cuts.addEventListener('change',()=>{mode.selectedIndex=1;cards3()})
analyze=async()=>{
 if(!v.duration)throw Error('Pilih video dulu')
 v.pause();msg('Smart Clips · membaca audio dan gambar…')
 const levels=await audio3(),D=v.duration,L=Math.min(D,+len.value),talk=focus3.value==='podcast'
 const canvas=document.createElement('canvas');canvas.width=64;canvas.height=36
 const g=canvas.getContext('2d',{willReadFrequently:true}),rank=[]
 let prev
 for(let t=0;t<D;t+=Math.max(.35,D/280)){
 await seek(t);g.drawImage(v,0,0,64,36)
 const px=g.getImageData(0,0,64,36).data
 let m=0
 if(prev)for(let i=1;i<px.length;i+=4)m+=Math.abs(px[i]-prev[i])
 prev=px
 const part=levels.slice(Math.max(0,Math.floor(t*10)-8),Math.floor(t*10)+9)
 let loud=Math.min(1,Math.max(0,...part)*5),voice=part.filter(n=>n>.013).length/(part.length||1)
 let sentence=autoSubs.find(x=>t>=x[0]&&t<x[1]),motion=1-Math.exp(-m/38000)
 let hookScore=sentence?Math.min(1,.45+sentence[2].length/150+(/[!?]|kenapa|cara|ternyata/i.test(sentence[2])?.3:0)):0
 let score=talk&&(levels.length||autoSubs.length)?(voice*.5+loud*.15+hookScore*.35):motion*(levels.length?.68:1)+loud*.32
 rank.push([score,t,sentence]);bar.value=t/D
 }
 clips=[];scores3=[];pics3=[]
 for(let [s,t,line] of rank.sort((a,b)=>b[0]-a[0])){
 let a=Math.max(0,Math.min(D-L,talk&&line?line[0]:t-L*.48))
 if(clips.every(([x,y])=>a>=y-.01||a+L<=x+.01)){
 clips.push([a,a+L,t]);scores3.push(Math.min(99,Math.round(s*100)))
 }
 if(clips.length>=+count.value)break
 }
 const order=clips.map((_,i)=>i).sort((a,b)=>clips[a][0]-clips[b][0])
 clips=order.map(i=>clips[i]);scores3=order.map(i=>scores3[i])
 for(const c of clips){await seek(c[2]);pics3.push(thumb())}
 await seek(clips[0][0]);show();bar.value=1;msg(clips.length+' klip dipilih · cek waktu sebelum ekspor')
}
async function editCloud3(url,name,btn){
 if(busy)return
 if(currentFile&&!confirm('Buka hasil cloud di editor? Simpan proyek aktif terlebih dahulu jika perlu.'))return
 btn.disabled=true;btn.textContent='Memuat…'
 try{
 const r=await fetch(url,{referrerPolicy:'no-referrer'})
 if(!r.ok)throw Error()
 const f=new File([await r.blob()],name,{type:'video/mp4'})
 cloud25.close();go(1);queue=[f];focus3.value=cloudGenre3.value
 await guard(async()=>{await load(f);mode.selectedIndex=1;clips=[[0,v.duration]];hook.value='';neon.checked=zoom.checked=sfx.checked=replay.checked=slow.checked=false;show()})
 }catch{btn.textContent='Gagal · coba lagi';return}finally{btn.disabled=false}
 btn.textContent='Edit'
}
async function cloudZip3(btn,links){
 btn.disabled=true
 try{
 let data={}
 for(let a of links){
 btn.textContent='Mengambil '+a.download
 const r=await fetch(a.href,{referrerPolicy:'no-referrer'})
 if(!r.ok)throw Error()
 data[a.download]=new Uint8Array(await r.arrayBuffer())
 }
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([fflate.zipSync(data,{level:0})]));a.download='Clipora-Cloud.zip';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000);btn.textContent='↓ Unduh semua · ZIP'
 }catch{btn.textContent='Gagal ZIP · unduh satu per satu'}finally{btn.disabled=false}
}
drawWords3()
