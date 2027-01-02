/* CLIPORA • Sparse, local highlight selection. Never buffers the whole source. */
;(()=>{
'use strict'
const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,v))
function check(signal){
 if(signal?.aborted)throw signal.reason||new DOMException('Pemindaian dibatalkan.','AbortError')
}

// Read a few individual packets using WebCodecs, with a strict time budget.
// Missing codec, no audio, or an expensive index falls back to video alone.
async function sound(file,times,signal,budget,update){
 if(!(file instanceof Blob)||!window.AudioDecoder)return []
 let input,timer,cancel,closed=false
 const levels=[]
 async function read(){
  const M=await import('./media45.js')
  if(closed)return
  input=new M.Input({formats:M.ALL_FORMATS.filter(f=>f!==M.HLS),source:new M.BlobSource(file,{maxCacheSize:2*1024**2,useStreamReader:false})})
  const track=await input.getPrimaryAudioTrack()
  if(closed||!track||!await track.canDecode()||closed)return
  const sink=new M.AudioSampleSink(track),pcm=new Float32Array(2048)
  for(const t of times){
   if(closed)return
   const chunk=await sink.getSample(t)
   try{
    if(closed)return
    let rms=0
    if(chunk&&Math.abs(chunk.timestamp-t)<Math.max(.25,chunk.duration)){
     const n=Math.min(chunk.numberOfFrames,pcm.length)
     for(let c=0;c<Math.min(2,chunk.numberOfChannels);c++){
      chunk.copyTo(pcm,{planeIndex:c,format:'f32-planar',frameCount:n})
      let sum=0
      for(let i=0;i<n;i++)sum+=pcm[i]*pcm[i]
      rms=Math.max(rms,Math.sqrt(sum/Math.max(n,1)))
     }
    }
    // -50 to -5 dBFS, compressing differences between quiet and loud clips.
    levels.push(clamp((50+20*Math.log10(rms+1e-8))/45))
    update(levels.length/times.length)
   }finally{chunk?.close()}
  }
 }
 try{
  await Promise.race([read(),new Promise(resolve=>{
   cancel=resolve;timer=setTimeout(resolve,budget)
   signal?.addEventListener('abort',cancel,{once:true})
  })])
 }catch{/* Audio is optional. Discard a partial scan to avoid favoring the start. */}
 finally{
  closed=true
  clearTimeout(timer)
  signal?.removeEventListener('abort',cancel)
  input?.dispose()
 }
 check(signal)
 return levels.length===times.length&&levels.some(x=>x>0)?levels:[]
}

function seek(video,t,signal,timeout){
 check(signal)
 if(!video.seeking&&video.readyState>=2&&Math.abs(video.currentTime-t)<.0005)return Promise.resolve()
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(fail,timeout)
  function done(){
   clearTimeout(timer)
   video.removeEventListener('seeked',ready)
   video.removeEventListener('error',fail)
   signal?.removeEventListener('abort',fail)
  }
  function ready(){
   if(video.readyState<2)return fail()
   done();resolve()
  }
  function fail(){done();reject(Error('Tidak dapat membaca cuplikan video.'))}
  signal?.addEventListener('abort',fail,{once:true})
  video.addEventListener('seeked',ready)
  video.addEventListener('error',fail)
  try{video.currentTime=t}catch{fail()}
 })
}

// Measure local change over a short pair, not differences minutes apart.
function compare(a,b){
 let move=0,edge=0,drift=0
 for(let i=0;i<a.length;i+=4){
  const l=(b[i]+2*b[i+1]+b[i+2])/4
  const diff=l-(a[i]+2*a[i+1]+a[i+2])/4
  move+=Math.abs(diff);drift+=diff
  if(i%192)edge+=Math.abs(l-(b[i-4]+2*b[i-3]+b[i-2])/4)
 }
 const pixels=a.length/4
 // Do not mistake a global change of exposure for a sustained action.
 move-=.7*Math.abs(drift)
 return {motion:1-Math.exp(-move/(pixels*12)),detail:1-Math.exp(-edge/(pixels*16))}
}

// Visit coarse strata first so a slow device still checks the tail.
function order(n){
 const ids=[]
 for(let stride=4;stride>=1;stride/=2){
  const bins=Math.ceil(n/stride)
  for(let i=0;i<bins;i++){
   const j=Math.floor((i+.5)*n/bins)
   if(!ids.includes(j))ids.push(j)
  }
 }
 return ids
}

function strengths(rows,levels,style){
 const valid=rows.filter(Boolean)
 if(!valid.length&&!levels.length)throw Error('Tidak ada sampel yang dapat dibaca. Coba file MP4 H.264.')
 const audioWeight=levels.length?(!valid.length?1:style==='podcast'?.73:style==='gaming'?.28:.45):0
 const raw=Array.from(rows,(row,i)=>{
  const audio=levels.length?(levels[2*i]+levels[2*i+1])/2:0
  // Timeouts leave unknown cells. Avoid inventing activity in those cells.
  const transient=levels.length&&audio<.03?.58:1
  const visual=row?row.motion*.78*transient+row.detail*.22:0
  return (1-audioWeight)*visual+audioWeight*audio
 })
 const min=Math.min(...raw),range=Math.max(...raw)-min
 // Increase contrast only when the source contains a meaningful difference.
 return raw.map(x=>clamp(.75*x+.25*(x-min)/Math.max(.22,range)))
}

// Maximize the total evidence for exactly N disjoint windows. Candidate
// offsets include a full tiling, guaranteeing a feasible solution. A soft
// penalty discourages clustering without cutting a scene at a bin boundary.
function choose(seconds,count,target,values,centers){
 const total=Math.floor(seconds*1000),span=Math.min(total,Math.round(target*1000))
 const n=Math.min(count,Math.floor(total/span)),cell=total/values.length
 const candidates=new Set([0,total-span])
 function add(t){candidates.add(clamp(Math.round(t),0,total-span))}
 for(let i=0;i<n;i++){add(i*span);add(total*(i+.5)/n-span/2)}
 for(let i=0;i<values.length;i++){
  add(cell*i);add(cell*(i+1)-span);add((centers?.[i]??cell*(i+.5))-span/2)
 }
 const windows=[...candidates].sort((a,b)=>a-b).map(start=>{
  let mean=0,peak=0
  const end=start+span
  for(let i=0;i<values.length;i++){
   const overlap=Math.min(end,(i+1)*cell)-Math.max(start,i*cell)
   if(overlap<=0)continue
   // For a long source, keep the moment that was actually sampled
   // inside the selected short instead of picking an unobserved bin edge.
   if(centers&&cell>span){
    const weight=clamp(1-Math.abs(start+span/2-centers[i])/(span*.52))
    mean+=values[i]*weight
    peak=Math.max(peak,values[i]*weight)
    continue
   }
   mean+=values[i]*overlap/span
   peak=Math.max(peak,values[i]*Math.min(1,overlap/(.5*Math.min(cell,span))))
  }
  return {start,end,value:.8*mean+.2*peak}
 })
 let prev=Array.from({length:windows.length+1},()=>({total:0,path:[]}))
 for(let k=1;k<=n;k++){
  const next=[null]
  let p=0
  for(const w of windows){
   while(p<windows.length&&windows[p].end<=w.start)p++
   const distance=Math.abs(n*(w.start+w.end)/(2*total)-(k-.5))
   const penalty=n===1?distance*.001:.4*distance*distance
   const best=next.at(-1)
   const gain=prev[p]?prev[p].total+w.value-penalty:-Infinity
   next.push(gain>(best?.total??-Infinity)?{total:gain,path:[...prev[p].path,w]}:best)
  }
  prev=next
 }
 return prev.at(-1).path.map(w=>({start:w.start/1000,end:w.end/1000,score:Math.round(w.value*100)}))
}

async function find(video,{file,start=0,duration=video.duration-start,count=1,target=30,style='viral',mode='quick',signal,progress}={}){
 check(signal)
 if(Number.isFinite(video.duration))duration=Math.min(duration,video.duration-start)
 if(!Number.isFinite(start)||start<0||!Number.isFinite(duration)||duration<.001||!video.videoWidth||!video.videoHeight)
  throw Error('Muat video dengan durasi yang terbaca dahulu.')
 count=clamp(Math.floor(+count||1),1,10)
 target=clamp(+target||30,5,120)
 const deep=mode==='deep',size=clamp(Math.ceil(duration/1.2),4,deep?64:22)
 const rows=Array(size).fill(null),times=[],centers=[],cell=duration/size
 function report(f,msg){progress?.(clamp(f),msg);check(signal)}
 for(let i=0;i<size;i++){
  // Stagger wide bins so recurring cuts do not alias the scan period.
  const shift=cell>target?((i*.61803398875+.37)%1-.5)*.54:0
  const mid=cell*(i+.5+shift),delta=Math.min(.19,cell*.27)
  centers.push(mid*1000)
  times.push(start+mid-delta,start+mid+delta)
 }
 report(0,'Memeriksa audio lokal')
 const levels=await sound(file,times,signal,deep?6000:3200,f=>report(.18*f,'Mengukur suara pada sampel'))
 check(signal)
 const canvas=document.createElement('canvas')
 canvas.width=48;canvas.height=28
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 const deadline=performance.now()+(deep?44000:19000)
 async function snapshot(t){
  const remaining=deadline-performance.now()
  if(remaining<=0)throw Error('Batas pemindaian tercapai.')
  await seek(video,t,signal,Math.min(2800,remaining))
  check(signal)
  ctx.drawImage(video,0,0,48,28)
  return ctx.getImageData(0,0,48,28).data
 }
 let done=0,failed=0
 const label=levels.length?'Gerakan dan suara':'Gerakan dan detail'
 for(const j of order(size)){
  if(performance.now()>=deadline||failed>=3)break
  report(.18+.8*done/size,label+' · '+(done+1)+' dari '+size)
  try{
   const a=await snapshot(times[2*j]),b=await snapshot(times[2*j+1])
   rows[j]=compare(a,b)
  }catch{
   check(signal)
   failed++
  }
  done++
  if(done%4===0)await new Promise(r=>setTimeout(r,0))
 }
 report(.98,'Memilih bagian tanpa tumpang tindih')
 const result=choose(duration,count,target,strengths(rows,levels,style),centers)
 report(1,'Terpilih '+result.length+' klip dari '+rows.filter(Boolean).length+' pasang gambar'+(levels.length?' dan sampel suara':''))
 return result.map(w=>({start:start+w.start,end:start+w.end,score:w.score}))
}
window.Scan451={find}
})()
