(()=>{
const ui=id=>document.getElementById(id)
const steps=['Menyiapkan sumber','Memindai gerakan','Memeriksa suara','Memilih klip','Klip siap']
const speechSteps=['Menyiapkan klip','Memuat Whisper','Membaca audio terpilih','Menulis subtitle','Subtitle siap']
let speechIndex=0,speechCount=1,ultra=true,paused=false,running=false,phase=-1,begin=0,offset=0,prevKey='',stageStart=0
function setFast(f){
 ultra=f
 ui('fast31').setAttribute('aria-pressed',String(f));ui('full31').setAttribute('aria-pressed',String(!f))
 ui('summary31').textContent=f?'Pindai sampel gambar dan suara kandidat. Tanpa transkripsi penuh.':'Analisis V3.0 dengan pembacaan audio penuh jika didukung.'
 if(!running)ui('live31').hidden=true
 resumeUI()
}
const checkpoint=()=>activeMeta?.scan31
function resumeUI(){
 const c=checkpoint()
 ui('resume31').hidden=running||!ultra||!c
 if(c)ui('resume31').textContent='↻ Lanjutkan · '+(c.task==='words'?'subtitle':'pemindaian')+' '+c.i+'/'+c.total
}
const baseLock31=lock
lock=on=>{baseLock31(on);if(!on)ui('halt31').hidden=true}
ui('fast31').onclick=()=>setFast(true)
ui('full31').onclick=()=>setFast(false)
const oldReset=reset3
reset3=()=>{oldReset();ui('live31').hidden=true;resumeUI()}
function progress(i,k,n,detail,labels=steps){
 const now=performance.now(),frac=n?Math.min(1,k/n):0
 if(i!==phase||labels!==prevKey){
 phase=i;prevKey=labels;stageStart=now;offset=k
 ui('steps31').innerHTML=labels.map((l,j)=>'<div class="'+(i>j||i===4?'past31':i===j?'now31':'')+'"><i>'+(i>j||i===4?'✓':j+1)+'</i>'+l+'</div>').join('')
 }
 const bounds=labels===steps?[0,4,64,89,100,100]:[0,4,10,55,100,100]
 const p=labels===speechSteps&&i>=2&&i<4?Math.round(10+90*(speechIndex+(i===2?.55*frac:.55))/speechCount):Math.round(bounds[i]+frac*(bounds[i+1]-bounds[i]))
 bar.value=p/100;ui('pct31').textContent=p+'%';ui('fill31').style.width=p+'%'
 ui('detail31').textContent=detail
 const elapsed=(now-stageStart)/1000
 const left=k>offset&&elapsed>.4&&k<n?Math.ceil(elapsed*(n-k)/(k-offset)):0
 ui('time31').textContent=i===4?'Selesai · '+((now-begin)/1000).toFixed(1)+' dtk':left?'Sisa tahap ± '+time(left):'Waktu berjalan '+time((now-begin)/1000)
}
function init(task){
 paused=false;running=true;begin=performance.now();phase=-1;v.pause()
 ui('live31').hidden=false;ui('resume31').hidden=true;ui('halt31').hidden=false;ui('halt31').disabled=false
 ui('halt31').textContent='Jeda';ui('halt31').onclick=()=>{paused=true;ui('halt31').textContent='Menjeda…'}
 progress(0,0,1,source.textContent,task==='words'?speechSteps:steps)
 msg('Memproses di perangkat…')
 ui('live31').scrollIntoView({block:'center',behavior:'smooth'})
}
async function save(c){
 activeMeta.scan31=c
 if(currentFile)await draft(true)
}
function gate(){check();if(paused)throw Error('Dijeda')}
async function run(task,fn){
 init(task)
 try{await fn();await save(null)}
 catch(e){
  if(cancel)await save(null)
  ui('detail31').textContent=e.message
  if(checkpoint()&&currentFile)await draft(true)
  ui('time31').textContent=checkpoint()?'Tekan Lanjutkan untuk meneruskan.':'Proses berhenti.'
  throw e
 }finally{running=false;ui('halt31').hidden=true;resumeUI()}
}
function seconds(n){return Number(n.toFixed(3))}
// A separate muted Web Audio graph reads only the requested intervals.
async function sampler(){
 const el=document.createElement('video')
 el.playsInline=true;el.preload='auto';el.src=v.currentSrc
 const ac=new AudioContext({sampleRate:16000})
 const input=ac.createMediaElementSource(el),tap=ac.createScriptProcessor(1024,1,1)
 input.connect(tap);tap.connect(ac.destination)
 function close(){el.pause();el.removeAttribute('src');el.load();tap.disconnect();input.disconnect();ac.close()}
 try{
 await Promise.race([ac.resume(),sleep(2500)])
 if(ac.state!=='running')throw Error('Aktifkan audio browser.')
 const wait=async test=>{let start=performance.now();while(!test()){gate();if(el.error||performance.now()-start>12000)throw Error('Audio tidak dapat dibaca.');await sleep(25)}}
 await wait(()=>el.readyState>=2)
 async function read(a,b,tick){
 el.pause();el.currentTime=a;await wait(()=>!el.seeking&&el.readyState>=2)
 const pcm=new Float32Array(Math.ceil((b-a)*16000))
 let index=0
 tap.onaudioprocess=e=>{
 if(el.paused||el.seeking||index>=pcm.length)return
 const d=e.inputBuffer.getChannelData(0),size=Math.min(d.length,pcm.length-index)
 pcm.set(d.subarray(0,size),index);index+=size
 }
 try{
 await el.play()
 let last=a,at=performance.now()
 while(!el.ended&&el.currentTime<b){
 gate()
 if(el.currentTime!==last){last=el.currentTime;at=performance.now()}
 if(performance.now()-at>9000)throw Error('Audio terhenti. Buka tab ini lalu lanjutkan.')
 tick?.(el.currentTime-a)
 await sleep(28)
 }
 }finally{el.pause();tap.onaudioprocess=null}
 return pcm
 }
 return {read,close}
 }catch(e){close();throw e}
}
const original=analyze
async function quick(c){
 if(!v.duration)throw Error('Pilih video dulu')
 const D=v.duration,L=Math.min(D,+len.value),N=+count.value,talk=focus3.value==='podcast'
 const total=Math.max(5,Math.min(84,Math.ceil(D/.6)))
 c=c||{task:'scan',i:0,total,rank:[],settings:read([len,count,focus3])}
 await save(c)
 const cv=document.createElement('canvas');cv.width=64;cv.height=36
 const g=cv.getContext('2d',{willReadFrequently:true})
 let prev
 const readFrame=async i=>{
 const t=i*D/total
 await seek(t);g.drawImage(v,0,0,64,36)
 return g.getImageData(0,0,64,36).data
 }
 if(c.i>0&&c.i<total)prev=await readFrame(c.i-1)
 for(;c.i<total;){
 gate()
 const i=c.i,t=i*D/total,px=await readFrame(i)
 let diff=0
 if(prev)for(let j=0;j<px.length;j+=4)diff+=Math.abs(px[j+1]-prev[j+1])+.4*Math.abs(px[j]-prev[j])
 prev=px
 const m=1-Math.exp(-diff/51000)
 const line=autoSubs.find(x=>t>=x[0]&&t<x[1])
 c.rank.push({m,t,start:Math.max(0,Math.min(D-L,talk&&line?line[0]:t-L*.48)),words:line?Math.min(1,.4+line[2].length/100):0})
 c.i++
 progress(1,c.i,total,'Sampel '+c.i+' / '+total+' · '+time(t)+' dari '+time(D))
 if(c.i%12===0)await save(c)
 }
 if(!c.best){
 let pool=[...c.rank].sort((a,b)=>b.m-a.m),best=[]
 const budget=Math.min(total,Math.max(5,N*3))
 if(talk)for(let j=0;j<budget;j++)best.push(c.rank[Math.floor((j+.5)*total/budget)])
 else for(const r of pool){if(best.every(x=>Math.abs(r.t-x.t)>=Math.min(.8*D/budget,L*.45)))best.push(r);if(best.length>=budget)break}
 c.best=best;c.j=0;await save(c)
 }
 let reader
 try{
 gate()
 if(currentFile)reader=await sampler()
 for(;c.j<c.best.length;){
 gate()
 const r=c.best[c.j],a=Math.min(Math.max(0,r.t-.17),Math.max(0,D-.38))
 if(reader){
 const pcm=await reader.read(a,Math.min(D,a+.38))
 let sum=0
 for(let x of pcm)sum+=x*x
 r.sound=Math.min(1,Math.sqrt(sum/pcm.length)*6)
 }
 c.j++
 progress(2,c.j,c.best.length,'Kandidat '+c.j+' / '+c.best.length)
 if(c.j%3===0)await save(c)
 }
 }catch(e){gate();c.audioError=true}finally{reader?.close()}
 gate()
 const heard=c.best.some(x=>x.sound>0)
 const pool=c.best.map(r=>({...r,score:heard?(talk?.16*r.m+.62*r.sound+.22*r.words:.72*r.m+.28*r.sound):talk&&r.words?.5*r.m+.5*r.words:r.m}))
 for(const r of pool)if(!Number.isFinite(r.score))r.score=r.m
 let picked=[]
 for(const r of pool.sort((a,b)=>b.score-a.score)){
 if(picked.every(x=>Math.abs(r.start-x.start)>=L-.001))picked.push(r)
 if(picked.length>=N)break
 }
 picked.sort((a,b)=>a.start-b.start)
 let images=[]
 for(const r of picked){gate();await seek(r.t);images.push(thumb());progress(3,images.length,picked.length,'Membuat pratinjau '+images.length+' / '+picked.length)}
 clips=picked.map(r=>[r.start,Math.min(D,r.start+L),r.t]);scores3=picked.map(r=>Math.min(99,Math.round(r.score*100)));pics3=images
 await seek(clips[0][0]);show()
 const peak=picked.reduce((a,b)=>a.score>b.score?a:b)
 const label=clips.length+' klip · '+(heard?'gerakan + suara':'visual saja')+' · '+total+' sampel · '+(talk?'Suara':'Aksi')+' unggulan '+time(peak.t)
 progress(4,1,1,label);msg(label)
}
analyze=()=>ultra?run('scan',()=>quick()):original()
async function words(c){
 const signature=JSON.stringify(clips.map(x=>x.slice(0,2)))
 if(c&&c.signature!==signature)throw Error('Waktu klip berubah. Mulai subtitle baru.')
 if(!c){
 let spans=[]
 for(const [a,b] of clips.map(x=>x.slice()).sort((a,b)=>a[0]-b[0])){
 if(!Number.isFinite(a+b)||a<0||b<=a||b>v.duration+.01)throw Error('Periksa waktu klip.')
 const last=spans.at(-1)
 if(last&&last[1]>=a)last[1]=Math.max(last[1],b)
 else spans.push([a,b])
 }
 let jobs=[]
 for(const [a,b] of spans)for(let p=a;p<b-.0001;p+=25)jobs.push([p,Math.min(b,p+25)])
 c={task:'words',signature,jobs,total:jobs.length,i:0,rows:[]}
 await save(c)
 }
 let reader,asr
 try{
 reader=await sampler()
 progress(1,0,1,'Memuat Whisper Tiny · perlu internet saat pertama kali',speechSteps)
 const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.2')
 env.allowLocalModels=false;env.backends.onnx.wasm.numThreads=1
 asr=await pipeline('automatic-speech-recognition','onnx-community/whisper-tiny',{device:'wasm',dtype:'q8'})
 
 while(c.i<c.total){
 gate()
 speechIndex=c.i;speechCount=c.total;const [a,b]=c.jobs[c.i]
 const label='Bagian '+(c.i+1)+' / '+c.total+' · '+time(a)+' – '+time(b)
 const pcm=await reader.read(a,b,t=>progress(2,Math.min(t,b-a),b-a,label,speechSteps))
 gate()
 progress(3,c.i,c.total,label,speechSteps)
 if(pcm.some(x=>Math.abs(x)>.002)){
 const result=await asr(pcm,{language:'indonesian',task:'transcribe',return_timestamps:true})
 for(const chunk of result.chunks||[]){
 const p=Math.max(a,a+(chunk.timestamp[0]||0)),q=Math.min(b,a+(chunk.timestamp[1]??b-a))
 if(q>p&&chunk.text.trim())c.rows.push([p,q,chunk.text.trim()])
 }
 }
 c.i++
 await save(c)
 }
 gate()
 if(!c.rows.length)throw Error('Tidak ada ucapan yang terdeteksi. Periksa sumber audio atau gunakan SRT.')
 autoSubs=autoSubs.filter(([p,q])=>!c.jobs.some(([a,b])=>p<b&&q>a)).concat(c.rows).sort((a,b)=>a[0]-b[0])
 sub.value='';drawWords3()
 const label=c.rows.length+' baris · '+seconds(c.jobs.reduce((sum,[a,b])=>sum+b-a,0))+' detik ditranskripsi'
 progress(4,1,1,label,speechSteps);msg(label)
 }catch(e){
 if(!paused&&!cancel&& !e.message.startsWith('Tidak ada ucapan'))throw Error('Subtitle belum selesai. Periksa akses model dan audio atau gunakan SRT.')
 throw e
 }finally{reader?.close();if(asr)await asr.dispose()}
}
ui('trans31').onclick=()=>{
 if(!currentFile||!clips.length){ui('hint3').textContent='Upload video bersuara dan pilih klip terlebih dahulu.';return}
 if((autoSubs.length||sub.files.length)&&!confirm('Ganti teks yang bertumpang tindih dengan klip terpilih dan lepas SRT eksternal?'))return
 mode.selectedIndex=1;guard(()=>run('words',()=>words()))
}
ui('resume31').onclick=()=>{
 const c=checkpoint()
 if(!c||busy)return
 if(c.task==='scan')apply([len,count,focus3],c.settings)
 mode.selectedIndex=1;guard(()=>run(c.task,()=>c.task==='words'?words(c):quick(c)))
}
setFast(true)
})()
