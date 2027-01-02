/* CLIPORA · Local YuNet 2023mar face boxes. Weights © Shiqi Yu, MIT.
   See yunet45-LICENSE.txt. No recognition, network inference or retained frames. */
(()=>{
'use strict'
const url=new URL('yunet45.bin',document.currentScript?.src||document.baseURI)
const canvas=document.createElement('canvas')
const ctx=canvas.getContext('2d',{willReadFrequently:true})
let model,pending
async function prepare(){
 if(model)return
 if(!pending)pending=(async()=>{
  const r=await fetch(url)
  if(!r.ok)throw Error('Model wajah lokal tidak tersedia. Periksa yunet45.bin.')
  const data=await r.arrayBuffer()
  if(data.byteLength!==203416)throw Error('Model wajah tidak lengkap. Unggah ulang yunet45.bin.')
  model=new Float32Array(data)
 })().finally(()=>pending=null)
 return pending
}

// Activations are pixels × channels. Model uses ONNX OIHW kernel order.
function tensor(w,h,c){return {w,h,c,a:new Float32Array(w*h*c)}}
function pool({w,h,c,a}){
 const out=tensor(w/2,h/2,c),row=w*c
 for(let i=0,y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
  let p=(x+y*w)*c
  for(let k=0;k<c;k++,p++)out.a[i++]=Math.max(a[p],a[p+c],a[p+row],a[p+row+c])
 }
 return out
}
function merge(high,low){
 const {w,h,c,a}=high
 for(let i=0,y=0;y<h;y++)for(let x=0;x<w;x++){
  let p=((y>>1)*low.w+(x>>1))*c
  for(let k=0;k<c;k++)a[i++]+=low.a[p++]
 }
 return high
}

function predict(rgba,width,height){
 let pos=0
 const take=n=>model.subarray(pos,pos+=n)
 function first(){
  const weights=take(16*27),bias=take(16),out=tensor(width/2,height/2,16)
  const patch=new Float32Array(27)
  let p=0
  for(let y=0;y<height;y+=2)for(let x=0;x<width;x+=2){
   let i=0
   for(let v=y-1;v<=y+1;v++)for(let u=x-1;u<=x+1;u++,i++){
    const j=(v*width+u)*4
    if(u<0||v<0)patch[i]=patch[i+9]=patch[i+18]=0
    else{patch[i]=rgba[j+2];patch[i+9]=rgba[j+1];patch[i+18]=rgba[j]}
   }
   for(let k=0;k<16;k++){
    let s=bias[k]
    for(let z=0;z<27;z++)s+=weights[k*27+z]*patch[z]
    out.a[p++]=Math.max(0,s)
   }
  }
  return out
 }
 function block({w,h,c,a},n,relu=true){
  const weights=take(n*c),bias=take(n),kernel=take(9*n),shift=take(n)
  const out=tensor(w,h,n),row=(w+2)*n
  // 1x1 projection and 3x3 depthwise convolution with zero padding.
  const pad=new Float32Array((h+2)*row)
  for(let i=0,y=0;y<h;y++){
   let j=(y+1)*row+n
   for(let x=0;x<w;x++,i+=c)for(let k=0;k<n;k++){
    let s=bias[k]
    for(let m=0,l=k*c;m<c;m+=4,l+=4)
     s+=a[i+m]*weights[l]+a[i+m+1]*weights[l+1]+a[i+m+2]*weights[l+2]+a[i+m+3]*weights[l+3]
    pad[j++]=s
   }
  }
  for(let i=0,y=0;y<h;y++){
   let j=y*row
   for(let x=0;x<w;x++)for(let k=0,l=0;k<n;k++,j++,l+=9){
    const s=shift[k]+pad[j]*kernel[l]+pad[j+n]*kernel[l+1]+pad[j+2*n]*kernel[l+2]
     +pad[j+row]*kernel[l+3]+pad[j+row+n]*kernel[l+4]+pad[j+row+2*n]*kernel[l+5]
     +pad[j+2*row]*kernel[l+6]+pad[j+2*row+n]*kernel[l+7]+pad[j+2*row+2*n]*kernel[l+8]
    out.a[i++]=relu?Math.max(0,s):s
   }
  }
  return out
 }
 // Backbone, feature pyramid, then three detection heads for each stride.
 const a=pool(block(first(),16))
 const b=block(block(a,16),32)
 const c=pool(block(block(b,32),64))
 const stage=x=>block(block(x,64),64)
 const d=stage(c),e=stage(pool(d)),f=stage(pool(e))
 const l32=block(f,64),l16=block(merge(e,l32),64),l8=block(merge(d,l16),64)
 const levels=[l8,l16,l32]
 const head=n=>levels.map(level=>block(level,n,false).a)
 const cls=head(1),box=head(4),obj=head(1)
 const hits=[]
 levels.forEach(({w,h},k)=>{
  const bounds=box[k]
  for(let i=0;i<w*h;i++){
   if(obj[k][i]<-2)continue
   const score=1/Math.sqrt((1+Math.exp(-obj[k][i]))*(1+Math.exp(-cls[k][i])))
   if(score<.58)continue
   const cx=(i%w+bounds[i*4])/w,cy=(Math.floor(i/w)+bounds[i*4+1])/h
   const rw=Math.exp(bounds[i*4+2])/w,rh=Math.exp(bounds[i*4+3])/h
   const x=Math.max(0,cx-rw/2),y=Math.max(0,cy-rh/2)
   const bw=Math.min(1,cx+rw/2)-x,bh=Math.min(1,cy+rh/2)-y
   if(bw*width>=7&&bh*height>=7)hits.push({x,y,w:bw,h:bh,score})
  }
 })
 const faces=[]
 for(const a of hits.sort((a,b)=>b.score-a.score)){
  const overlaps=faces.some(b=>{
   const ix=Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))
   const iy=Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y))
   return ix*iy>.35*(a.w*a.h+b.w*b.h-ix*iy)
  })
  if(!overlaps)faces.push(a)
  if(faces.length===16)break
 }
 return faces
}
// Old vertical CLIPORA exports put a clean 16:9 frame between two
// blurred bands. Detect that case by comparing horizontal detail.
function centeredStrip(pixels,W,H){
 function detail(from,to){
  let sum=0,count=0
  for(let y=Math.floor(from*H);y<to*H;y+=2){
   for(let x=1;x<W;x+=2){
    const i=(y*W+x)*4+1
    sum+=Math.abs(pixels[i]-pixels[i-4]);count++
   }
  }
  return sum/count
 }
 const outer=Math.max(detail(.04,.28),detail(.72,.96))
 return outer<2&&detail(.38,.62)>Math.max(2,5*outer)
}
function detect(video){
 if(!model)throw Error('Panggil Face45.prepare() sebelum mendeteksi wajah.')
 const w=video.videoWidth??video.naturalWidth??video.width
 const h=video.videoHeight??video.naturalHeight??video.height
 if(!w||!h||video.readyState<2)return []
 const scale=320/Math.max(w,h)
 const W=Math.max(32,Math.round(w*scale/32)*32),H=Math.max(32,Math.round(h*scale/32)*32)
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 ctx.imageSmoothingQuality='medium'
 ctx.drawImage(video,0,0,W,H)
 const rgba=ctx.getImageData(0,0,W,H).data
 ctx.clearRect(0,0,W,H)
 if(h>w*1.25&&centeredStrip(rgba,W,H)){
  const stripH=w*9/16,offset=(h-stripH)/2
  canvas.width=320;canvas.height=192
  ctx.imageSmoothingQuality='medium'
  ctx.drawImage(video,0,offset,w,stripH,0,0,320,192)
  const strip=ctx.getImageData(0,0,320,192).data
  ctx.clearRect(0,0,320,192)
  return predict(strip,320,192).map(f=>({...f,y:(offset+stripH*f.y)/h,h:f.h*stripH/h}))
 }
 return predict(rgba,W,H)
}
// Prefer a persistent subject over isolated larger detections. No identity data.
function track(samples){
 const frames=[]
 for(const s of samples){
  if(!Number.isFinite(s?.t)||s.t<0)continue
  const faces=[]
  if(Array.isArray(s.faces))for(const f of s.faces){
   if(!f||![f.x,f.y,f.w,f.h].every(Number.isFinite)||f.w<=0||f.h<=0)continue
   const left=Math.max(0,f.x),top=Math.max(0,f.y)
   const w=Math.min(f.x+f.w,1)-left,h=Math.min(f.y+f.h,1)-top
   if(w<=0||h<=0)continue
   faces.push({x:left+w/2,y:top+h/2,w,h})
  }
  frames.push({t:s.t,faces})
 }
 frames.sort((a,b)=>a.t-b.t)
 const candidates=frames.filter(s=>s.faces.length)
 if(!candidates.length)return []
 // Each path is scored on visible area, travel and change of scale.
 const size=f=>Math.sqrt(f.w*f.h)
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 let last=[]
 for(const frame of candidates){
  last=frame.faces.map(f=>{
   let prev=null,best=-Infinity
   for(const prevFace of last){
    const travel=distance(f,prevFace)/(size(f)+size(prevFace)+.05)
    const scale=Math.abs(Math.log(size(f)/size(prevFace)))
    const penalty=Math.min(3.5,travel*1.8+scale*.9)
    const value=prevFace.score-penalty
    if(value>best){prev=prevFace;best=value}
   }
   return {...f,t:frame.t,score:(prev?best:0)+Math.log1p(12*size(f)),prev}
  })
 }
 const path=[]
 let hit=last.reduce((a,b)=>a.score>b.score?a:b)
 while(hit){path.push(hit);hit=hit.prev}
 path.reverse()
 const good=path.filter((f,i)=>{
  // Ignore a one-frame jump when the same position is found again.
  const a=path[i-1],b=path[i+1]
  if(!a||!b||distance(a,b)>.12)return true
  return distance(a,f)<Math.max(.16,1.5*size(a))
 })
 const smooth=good.map((f,i)=>{
  const avg={t:f.t,x:0,y:0,w:0,h:0}
  let total=0
  for(let j=Math.max(0,i-2);j<=Math.min(good.length-1,i+2);j++){
   const p=good[j]
   // Keep abrupt cuts sharp, damp jitter in adjacent samples.
   const weight=Math.exp(-Math.abs(i-j)*.8-10*distance(p,f)-Math.abs(p.t-f.t)*.25)
   for(const k of ['x','y','w','h'])avg[k]+=p[k]*weight
   total+=weight
  }
  for(const k of ['x','y','w','h'])avg[k]/=total
  return avg
 })
 // Interpolate gaps and hold the nearest known position at either end.
 const output=[]
 let j=0
 for(const {t} of frames){
  if(output.length&&t===output[output.length-1].t)continue
  while(j+1<smooth.length&&smooth[j+1].t<=t)j++
  const a=smooth[j],b=smooth[j+1]
  const pos={t,x:a.x,y:a.y,w:a.w,h:a.h}
  if(b&&a.t<t){
   const mix=(t-a.t)/(b.t-a.t)
   for(const k of ['x','y','w','h'])pos[k]+=mix*(b[k]-a[k])
  }
  output.push(pos)
 }
 return output
}
window.Face45={prepare,detect,track}
})()
