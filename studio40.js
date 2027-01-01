'use strict';
(()=>{
const $=x=>document.getElementById(x),btn=(id,t,c='')=>'<button id="'+id+'" class="'+c+'">'+t+'</button>',row=(...x)=>'<div class=row>'+x.join('')+'</div>',pair=(a,b)=>'<div class=pair>'+a+b+'</div>',details=(t,s)=>'<details><summary>'+t+'</summary>'+s+'</details>',field=(id,t,type='text')=>'<label>'+t+(type.includes('|')?'<select id='+id+'>'+type.split('|').map(x=>'<option>'+x+'</option>').join('')+'</select>':type==='area'?'<textarea rows=3 id='+id+'></textarea>':'<input id='+id+' type='+type+'>')+'</label>',file=(id,t,k)=>field(id,t,'file accept="'+k+'/*"')
$('story').innerHTML='<div class=hero><img src=oyen40.jpg alt=Oyen><div><small>GENG KRESEK • 30 dtk</small><b>Oyen Takut Mandi</b>'+btn('watch','▶ Film 3D')+' '+btn('remix','Pakai naskah')+'</div></div>'+
field('title','Judul atau ide')+pair(field('style','Gaya visual','Kartun 3D|Kartun 2D|Motion Neon|Dokumenter|Misteri|Infografis|Anime sinematik|Fakta alam|Tipografi'),field('format','Format','Cerita lucu|Edukasi|Promo produk|Gaming|Faceless'))+
pair(field('duration','Target durasi (detik)','number min=1 max=1800'),field('ratio','Rasio','9:16|16:9|1:1|4:5'))+
details('Karakter & pustaka tokoh',pair(field('person','Nama'),field('fur','Warna bulu','color style="height:45px"'))+field('traits','Ciri tokoh untuk AI')+file('photo','Potret pengganti model','image')+row(btn('keep','Simpan tokoh'),btn('clear','Lepas potret'),btn('face','✦ Potret AI'))+'<div id=people></div>')+
details('Serial, bahasa & gaya narasi',field('series','Nama serial')+pair(field('episode','Episode','number min=1'),field('mood','Narasi','Santai|Dramatis|Serius|Jenaka'))+field('lang','Bahasa AI','Indonesia|English|Jawa')+btn('ep','+ Lanjut episode'))+
field('script','Naskah sendiri · satu baris per adegan','area')+row(btn('gen','Buat adegan','cta'),btn('ai','✦ Naskah AI'))+'<p>Kosongkan naskah untuk pola lokal. Gaya anime dan dokumenter memakai tema warna sampai kamu menambah ilustrasi. ✦ memerlukan API opsional di Railway dan bisa berbayar.</p>'
$('scene').innerHTML=row(btn('prev','‹'),'<b id=which></b>',btn('next','›'))+field('line','Dialog / caption','area')+pair(field('sec','Detik','number min=1 step=.1 max=1800'),field('act','Gerakan','Lompat|Menoleh|Melambai|Terkejut|Tenang|Berjalan|Berlari|Terpeleset|Makan'))+field('prompt','Deskripsi visual untuk AI','area')+row(btn('variant','Variasi lokal'),btn('picture','✦ Ilustrasi AI'))+file('pic','Visual sendiri','image')+file('vid','Video tanpa audio','video')+row(btn('reset','Latar asli'),btn('add','+ Adegan'),btn('move','← Geser'),btn('del','Hapus'))+
details('Caption, filter & watermark',pair(field('sub','Subtitle','Karaoke|Kalimat|Per kata|Mati'),field('accent','Warna','color style="height:44px"'))+field('brand','Watermark')+file('logo4','Logo','image')+btn('unlogo','Hapus logo')+field('filter','Filter','Asli|Vintage|Vivid|Monokrom'))+field('rev','Instruksi revisi')+btn('change','✦ Revisi adegan')
$('sound').innerHTML='<h3 id=speaker></h3>'+field('actor','Pembicara')+field('voiceid','Suara AI','nova|alloy|onyx|shimmer|echo')+row(btn('say','Dengar suara HP'),btn('tts','✦ Dubbing AI'))+'<p>Suara HP hanya pratinjau. Audio unggahan, rekaman dan dubbing AI ikut diekspor sampai batas durasi adegan.</p>'+btn('mic','● Rekam suara')+file('dub','Dialog adegan','audio')+btn('noDub','Lepas dialog')+file('fx4','Efek suara di awal adegan','audio')+btn('noFx','Hapus efek')+file('song','Musik latar sendiri','audio')+field('gain','Volume musik','range min=0 max=1 step=.01')+btn('noSong','Lepas musik')+'<p id=info></p>'
const canvas=$('screen'),ctx=canvas.getContext('2d'),model=kitten(),uid=()=>crypto.randomUUID(),acts=['Lompat','Menoleh','Melambai','Terkejut','Tenang'],clamp=(x,a,b)=>Math.max(a,Math.min(b,+x||0))
let p,index=0,time=0,db,job,tab=0,toastTimer,ac,record,url,dirty,locked=false
const current=()=>p.scenes[index],total=()=>+p.scenes.reduce((a,b)=>a+b.sec,0).toFixed(4),start=i=>p.scenes.slice(0,i).reduce((a,b)=>a+b.sec,0)
function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3900)}
function on(id,fn){$(id).onclick=async()=>{try{if(locked||(record&&id!=='mic'))return;if(job&&!['stop4'].includes(id))return;if(['move','add','del'].includes(id)&&p.queue41&&!p.queue41.complete)return toast('Selesaikan antrean dahulu agar media tetap sesuai adegan.');await fn()}catch(e){toast(e.message);console.error(e)}}}
function scene(line,i,sec=5){
 const lead=p.oyen42&&Cast43.actors(p)[0],dialog=lead?Cast43.parse(p,line):{}
 line=dialog.line||line
 return {line,sec,act:p.oyen42?Oyen42.action(line,i):acts[i%5],prompt:p.style+' • '+p.title+' • '+line,actor:lead?.name||p.person,voiceid:lead?.voice||'nova',...dialog,variant:i}}
function init(startNow=true){p={oyen42:true,id:uid(),title:'Oyen dan ikan yang hilang',style:'Kartun 2D',format:'Cerita lucu',duration:30,ratio:'9:16',person:'Oyen',fur:'#ff9630',traits:'Kucing oren dengan lonceng emas',series:'Geng Kresek',episode:1,mood:'Jenaka',lang:'Indonesia',script:'',brand:'GENG KRESEK',sub:'Karaoke',accent:'#ffe564',filter:'Asli',gain:.23};if(startNow)generate(false)}
const bath=['Makan?!','Itu sampo, Yen. Ayo mandi!','Mandi?!','Plip!','Bu, aku udah mandi!','Lho, kok cuma satu kaki?','Nyicil, Bu…','Besok yang ini!','Kwek!']
function generate(show=true,lines){
 const n=p.person,t=p.title.trim();if(!t)return toast('Isi judul dulu.')
 let a=lines||p.script.split('\n').map(x=>x.trim()).filter(Boolean)
 if(!a.length&&p.format==='Cerita lucu'&&/ikan/i.test(t))a=[t,n+' mencium aroma ikan goreng.','Kok piringnya kosong?',n+' mencari sampai ke kolong meja.','Eh… itu apa di kumismu?','Oh iya, tadi aku yang makan!']
 if(!a.length&&p.format==='Cerita lucu'&&/mandi/i.test(t))a=bath
 if(!a.length)a=p.format==='Cerita lucu'?[t,n+' mendengar bunyi kresek.','Siapa di balik pintu itu?',n+' mengendap pelan…','Lho, itu ekorku sendiri!',p.series?'Bersambung…':'Ketahuan, deh!']:[t,'Apa yang sering terlewat?',p.format==='Gaming'?'Perhatikan gerakan ini.':'Mulai dari hal kecil.','Coba bandingkan hasilnya.',p.format==='Promo produk'?'Pesan sekarang!':'Bagaimana menurutmu?']
 if(a.length>180)return toast('Maksimum 180 adegan.')
 if(show&&p.scenes?.length){save();p.id=uid()}delete p.queue41;
 const len=Math.round(clamp(p.duration,a.length,1800))
 p.scenes=a.map((x,i)=>scene(x,i,Math.floor(len/a.length)+(i<len%a.length?1:0)));p.duration=len
 select(0);if(show){tabs(1);toast('Versi baru dibuat • draft lama tetap ada')}
}
function put(obj){if(!db)return;let tx=db.transaction('drafts','readwrite');tx.objectStore('drafts').put(obj);tx.onabort=()=>toast('Penyimpanan gagal. Unduh backup.');tx.oncomplete=()=>{$('meter').textContent='✓ Tersimpan'}}
function save(){clearTimeout(dirty);if(db){p.updated=Date.now();put(p);localStorage.cp40id=p.id}}
function all(){return new Promise((ok,no)=>{let q=db.transaction('drafts').objectStore('drafts').getAll();q.onsuccess=()=>ok(q.result);q.onerror=no})}
function tabs(i){tab=i;['story','scene','sound'].forEach((k,j)=>{$(k).hidden=i!==j;$(['build','edit','voice'][j]).classList.toggle('on',i===j)})}
;['build','edit','voice'].forEach((k,i)=>on(k,()=>tabs(i)))
const pk='title style format duration ratio person fur traits series episode mood lang script brand sub accent filter gain'.split(' '),sk='line sec act prompt actor voiceid'.split(' ')
function fields(){
 updateCast43()
 $('lock42').checked=!!p.oyen42
 $('fit42').hidden=!current().audio
 $('motion42').hidden=!p.oyen42
 $('asset41').textContent=current().actor+' · '+(current().bg?'Visual siap':'Visual lokal')+' · '+(current().audio?'Audio siap':'Tanpa dubbing')
 
 for(let k of [...pk,...sk])$(k).value=(pk.includes(k)?p:current())[k]
 $('which').textContent=$('speaker').textContent='Adegan '+(index+1)+' / '+p.scenes.length
 $('info').textContent=(current().audio?'Dialog aktif':'Tanpa dialog audio')+(current().fx?' · Efek aktif':'')+' · '+(p.music?'Musik aktif':'Tanpa musik')
}
for(let k of [...pk,...sk])$(k).oninput=()=>{
 let obj=pk.includes(k)?p:current();obj[k]=$(k).type==='number'?(k==='sec'?Math.round(clamp($(k).value,1,1800)*10)/10:Math.round(clamp($(k).value,1,1800))):$(k).value
 if(k==='sec'){p.duration=total();$('duration').value=p.duration;time=start(index)}
 draw();clearTimeout(dirty);dirty=setTimeout(()=>{save();strip()},400)}
function select(i){if(!processing)report();index=clamp(i,0,p.scenes.length-1);time=start(index);fields();draw();strip();save()}
function buttons(id,items,fn){$(id).replaceChildren();for(let x of items){let b=document.createElement('button');b.textContent=x.name||x.title+' · '+new Date(x.updated).toLocaleString('id-ID');b.onclick=()=>fn(x);$(id).append(b)}}
async function people(){buttons('people',(await all()).filter(x=>x.char),x=>{Object.assign(p,{oyen42:false},x.char);select(index)})}
on('keep',async()=>{put({id:'char-'+p.person,name:p.person,char:{oyen42:!!p.oyen42,person:p.person,traits:p.traits,fur:p.fur,portrait:p.portrait}});await people();toast('Tokoh tersimpan')})
on('lib',async()=>{save();buttons('entries',(await all()).filter(x=>x.scenes).sort((a,b)=>b.updated-a.updated),x=>{p=x;mode41(!!x.queue41?.demo);select(0);tabs(0);$('shelf').close()});$('shelf').showModal()})
on('fresh',()=>{mode41(false);init();tabs(0);$('shelf').close()})
on('ep',()=>{save();p.id=uid();delete p.queue41;p.episode++;p.title=(p.series||p.title)+' • Ep '+p.episode;p.script='';generate(false);toast('Draft episode baru')})
on('watch',()=>{$('demo').showModal();$('demo').querySelector('video').play()});$('demo').onclose=()=>$('demo').querySelector('video').pause()
on('remix',()=>{save();init();p.title='Oyen Takut Mandi';p.script=bath.join('\n');p.episode=2;p.scenes=bath.map((x,i)=>({...scene(x,i,[3,4,3,6,4,3,2,2,3][i]),actor:[1,5].includes(i)?'Ibu':'Oyen'}));select(0);tabs(1);toast('Naskah siap. Film referensi terpisah.')})
on('gen',()=>generate());on('prev',()=>select(index-1));on('next',()=>select(index+1))
on('jump',()=>$('preview').scrollIntoView({behavior:'smooth'}))
on('variant',()=>{let c=current();c.variant++;c.act=acts[(acts.indexOf(c.act)+1)%5];delete c.bg;select(index)})
on('move',()=>{if(index){p.scenes.splice(index-1,0,...p.scenes.splice(index,1));select(index-1)}})
on('add',()=>{if(p.scenes.length<180){p.scenes.splice(index+1,0,scene('Adegan baru',index+1));p.duration=total();select(index+1)}})
on('del',()=>{if(p.scenes.length>1){p.scenes.splice(index,1);p.duration=total();select(index)}})
const cache=new Map()
function asset(src){if(!src)return;let m=cache.get(src);if(!m){m=src.startsWith('data:video/')?document.createElement('video'):new Image();m.muted=true;m.playsInline=true;m.onloadeddata=m.onload=()=>{if(!job){draw();strip()}};m.src=src;cache.set(src,m)}return m}
function cover(g,m,w,h,k=1){let a=m.videoWidth||m.naturalWidth,b=m.videoHeight||m.naturalHeight;if(!a||!b)return;let z=Math.max(w/a,h/b)*k;g.drawImage(m,(w-a*z)/2,(h-b*z)/2,a*z,b*z)}
const palettes=[['#207987','#a4f4ca'],['#6436af','#ffa4b7'],['#101346','#6f2fbe'],['#663730','#ffba69'],['#120f32','#405485'],['#084054','#20c1b1']]
function paint(g,c,t,thumb=false){
 const w=g.canvas.width,h=g.canvas.height,u=Math.min(w,h),q=t/c.sec,a=acts.indexOf(c.act),cat=p.style.startsWith('Kartun')&&p.format!=='Faceless',s=Math.sin(t*4),z=c.variant%6
 let [b,d]=palettes[(z+$('style').selectedIndex)%6],gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,b);gr.addColorStop(1,d)
 g.save();g.filter=['none','sepia(.55)','saturate(1.5)','grayscale(1)'][$('filter').selectedIndex]||'none';g.fillStyle=gr;g.fillRect(0,0,w,h)
 function ellipse(x,y,r,l,col){g.beginPath();g.ellipse(x,y,r,l,0,0,7);g.fillStyle=col;g.fill()}
 ellipse(.76*w,.245*h,u*.23,u*.23,'#ffebaf')
 for(let i=0;i<19;i++){let x=(i*.172+t*.015)%1*w,y=h*(.6+.07*Math.sin(i+z));g.fillStyle=i%2?b:d;g.fillRect(x,y,u*.12,h);g.fillStyle='#ffffff87';g.fillRect(x+u*.02,y+u*.025,u*.02,u*.03);ellipse(x,(.2+.33*Math.sin(i*39+t*.36))*h,u*.006,u*.006,'#fff9')}
 ellipse(w*.5,h*.94,w*.95,h*.26,b)
 let m=asset(c.bg)
 if(m){if(m.tagName==='VIDEO'&&!thumb&&m.readyState>=2){if(isFinite(m.duration)&&m.duration>0&&(!job||Math.abs(m.currentTime-t%m.duration)>.4))m.currentTime=t%m.duration;if(job&&m.paused)m.play().catch(()=>{})}cover(g,m,w,h,m.tagName==='VIDEO'?1:1+q*.13)}
 else if(!p.oyen42&&(cat||p.portrait)){
 const size=Math.min(.94*w,.67*h),x=.5*w+Math.sin(t*2)*size*.04,y=h*.473-size*(a===0?.16*Math.abs(s):.018*s),jaw=job?.meter&&c.actor===p.person?job.meter():.44+.34*Math.sin(t*15)
 ellipse(w*.5,h*.775,size*.32,size*.04,'#13133055')
 if(p.portrait){g.save();g.beginPath();g.arc(x,y,size*.44,0,7);g.clip();g.translate(x-size*.44,y-size*.44);cover(g,asset(p.portrait),size*.88,size*.88);g.restore()}
 else if(model&&p.style==='Kartun 3D'){g.drawImage(model(t,a,p.fur,jaw),x-size/2,y-size/2,size,size)}
 else {g.save();g.translate(x,y);g.scale(size,size);g.rotate(.1*s);ellipse(0,.2,.22,.25,p.fur);ellipse(0,.22,.14,.17,'#fff1cf');for(let k of [-1,1]){g.beginPath();g.moveTo(0,-.15);g.lineTo(.28*k,-.47);g.lineTo(.3*k,-.06);g.fillStyle=p.fur;g.fill();ellipse(k*.21,.22+(a===2?.15*s:0),.07,.085,'#fff1cf')}ellipse(0,-.1,.335,.26,p.fur);for(let k of [-1,1]){ellipse(k*.137,-.1,.055,.068,'#241931');ellipse(k*.137-.015,-.13,.017,.017,'white')}ellipse(0,.004,.046,jaw*.046+.01,'#502430');g.restore()}
 }else if(!p.oyen42){
 g.save();g.translate(w/2,h*.46);g.rotate(.1*s);g.fillStyle='#140f30ce';g.fillRect(-.46*w,-.16*h,.92*w,.32*h);g.textAlign='center';g.font='900 '+u*.14+'px Inter,Arial';g.fillStyle=p.accent;g.fillText(p.style==='Infografis'?'#'+(p.scenes.indexOf(c)+1):p.format.toUpperCase(),0,-u*.03,w*.78);g.fillStyle='white';g.font='bold '+u*.068+'px Inter,Arial';g.fillText(p.title,0,u*.08,w*.78);g.restore()}
 if(/mandi|sampo/i.test(p.title)&&!m){
 const X=w*.78,Y=h*.695
 ellipse(X,Y,u*.18,u*.074,'#1975c3');ellipse(X,Y-u*.034,u*.18,u*.048,'#7eefff')
 let yy=Y-u*(.104+.012*s)
 ellipse(X,yy,u*.072,u*.046,'#ffba18');ellipse(X-.028*u,yy-u*.054,u*.047,u*.048,'#ffe042');ellipse(X-.071*u,yy-.045*u,u*.03,u*.015,'#f87921');ellipse(X-.041*u,yy-u*.063,u*.009,u*.009,'#230f22')
}
if(p.oyen42){
 const speaking=Cast43.actors(p).length||!c.actor||[p.person,'Oyen','Si Oyen'].includes(c.actor)
 const mouth=thumb||!speaking?0:c.audio?(job?.meter?.()||0):.38+.36*Math.sin(t*15)
 if(Cast43.actors(p).length)Cast43.draw(g,p,c,t,mouth)
 else Oyen42.draw(g,c,t,mouth)
}
if(p.logo){let logo=asset(p.logo);if(logo.naturalWidth){let k=u*.115/Math.max(logo.naturalWidth,logo.naturalHeight);g.drawImage(logo,u*.05,h*.05,k*logo.naturalWidth,k*logo.naturalHeight)}}
g.restore();g.save();g.textAlign='center';g.font='bold '+u*.039+'px Inter,Arial';g.shadowBlur=5;g.shadowColor='#000';g.fillStyle='white';g.fillText(p.brand,w/2,h*.103,w*.88)
 if(!thumb&&p.sub!=='Mati'){
 let progress=!thumb&&p.oyen42?job?.clocks?.get(c.audio)?.(t)??q:q;let words=c.line.trim().split(/\s+/),j=Math.min(words.length-1,Math.floor(progress*words.length)),count=p.sub==='Per kata'?1:5,lo=Math.floor(j/count)*count,group=words.slice(lo,lo+count)
 g.font='900 '+u*.062+'px Inter,Arial';let width=g.measureText(group.join(' ')).width;g.translate(w*.5,h*.855);let sc=Math.min(1,w*.86/(width||1));g.scale(sc,sc);g.textAlign='left';let x=-width/2
 g.fillStyle='#0c0925d9';g.beginPath();g.roundRect(x-u*.035,-u*.088,width+.07*u,.12*u,u*.025);g.fill()
 group.forEach((word,i)=>{g.fillStyle=i+lo===j&&p.sub!=='Kalimat'?p.accent:'white';g.fillText(word,x,0);x+=g.measureText(word+' ').width})}
 g.restore()
}
function size(n=540){let [x,y]=p.ratio.split(':').map(Number);canvas.width=Math.round(n*x/Math.min(x,y)/2)*2;canvas.height=Math.round(n*y/Math.min(x,y)/2)*2}
function draw(){if(!job)size();paint(ctx,current(),Math.max(0,time-start(index)));$('seek4').max=total();$('seek4').value=time;$('dur').textContent=time.toFixed(1)+' / '+total()+' s'}
function strip(){
 $('strip').replaceChildren()
 p.scenes.forEach((c,i)=>{let b=document.createElement('button'),v=document.createElement('canvas');v.width=104;v.height=90;paint(v.getContext('2d'),c,.35,true);b.append(v,(i+1)+' · '+c.sec+'s');if(i===index)b.className='on';b.onclick=()=>{if(!job&&!record&&!locked){select(i);tabs(tab===2?2:1);if(innerWidth<761)$('editor').scrollIntoView()}};$('strip').append(b)})
 let el=$('strip').children[index];$('strip').scrollLeft=el.offsetLeft-$('strip').offsetLeft-90
}
function seek(t){time=t;let j=0;while(j<p.scenes.length-1&&t>=start(j+1))j++;if(j!==index){asset(current().bg)?.pause?.();index=j;fields();[...$('strip').children].forEach((x,i)=>x.classList.toggle('on',i===index));$('strip').scrollLeft=index*82-100}draw()}
$('seek4').oninput=()=>{if(!job&&!record&&!locked)seek(+$('seek4').value)}
function data(f){return new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)})}
for(let [id,key] of Object.entries({logo4:'logo',photo:'portrait',pic:'bg',vid:'bg',fx4:'fx',dub:'audio',song:'music'}))$(id).onchange=async e=>{let f=e.target.files[0];if(!f)return;if(f.size>40*1024**2)return toast('Maksimal 40 MB per aset Studio');let obj=['portrait','music','logo'].includes(key)?p:current();obj[key]=await data(f);if(key==='portrait')p.oyen42=false;e.target.value='';select(index)}
for(let [id,key] of Object.entries({unlogo:'logo',clear:'portrait',noSong:'music',reset:'bg',noFx:'fx',noDub:'audio'}))on(id,()=>{delete (['music','portrait','logo'].includes(key)?p:current())[key];select(index)})
on('say',()=>{let u=new SpeechSynthesisUtterance(current().line);u.lang={Indonesia:'id-ID',English:'en-US',Jawa:'jv-ID'}[p.lang];speechSynthesis.cancel();speechSynthesis.speak(u)})
on('mic',async()=>{if(record){record.stop();return}let stream=await navigator.mediaDevices.getUserMedia({audio:true}),chunks=[],target=current();record=new MediaRecorder(stream);record.ondataavailable=e=>chunks.push(e.data);record.onstop=async()=>{stream.getTracks().forEach(t=>t.stop());target.audio=await data(new Blob(chunks,{type:record.mimeType}));record=null;$('mic').textContent='● Rekam suara';select(index)};record.start();$('mic').textContent='■ Selesai'})
function download(blob,name){let b=document.createElement('a');b.href=URL.createObjectURL(blob);b.download=name;b.click();setTimeout(()=>URL.revokeObjectURL(b.href),60000)}
on('json4',()=>download(new Blob([JSON.stringify(p)]),'Clipora43.json'))
$('restore').onchange=async e=>{try{let q=JSON.parse(await e.target.files[0].text());if(!q.scenes?.length||q.scenes.length>180||!['9:16','16:9','1:1','4:5'].includes(q.ratio)||q.scenes.some(c=>typeof c.line!=='string'||!(c.sec>=1&&c.sec<=1800)||typeof c.sec!=='number')||[q.music,q.portrait,q.logo,...q.scenes.flatMap(c=>[c.audio,c.bg,c.fx])].some(a=>a&&!/^data:(image|audio|video)\//.test(a)))throw Error();if(!Array.isArray(q.scenes)||typeof q.title!=='string'||typeof q.script!=='string')throw Error()
 const queue=q.queue41
 if(queue&&(!Array.isArray(queue.lines)||!Number.isInteger(queue.n)||queue.n<1||queue.n>30||queue.lines.some(x=>typeof x!=='string')))throw Error()
 save();p=q;p.id=uid();mode41(!!queue?.demo);select(0);tabs(0)
 }catch{toast('Backup tidak valid')}finally{e.target.value=''}}
function stamp(n){return new Date(n*1000).toISOString().slice(11,23).replace('.',',')}
on('srt4',()=>download(new Blob([p.scenes.map((c,i)=>(i+1)+'\n'+stamp(start(i))+' --> '+stamp(start(i+1))+'\n'+c.line).join('\n\n')]),'Clipora.srt'))
on('plan4',()=>{save();sessionStorage.plan40=p.title;location.href='./index.html#plan40'})
function busy4(v){$('editor').inert=$('lib').disabled=$('exp').disabled=$('play').disabled=$('seek4').disabled=$('restore').disabled=$('plan4').disabled=v}
function finish(cancel){
 let j=job;if(!j)return;j.cancel=cancel;job=null;cancelAnimationFrame(j.raf)
 for(let x of j.nodes)try{x.stop()}catch{}
 for(let m of cache.values())m.pause?.()
 if(j.rec?.state==='recording')j.rec.stop()
 busy4(false);$('note4').textContent=cancel?'Dihentikan':j.rec?'Menyimpan video…':'Pratinjau selesai';draw()
}
on('stop4',()=>finish(true))
async function run(exp){
 if(!window.MediaRecorder&&exp)return toast('Browser belum mendukung perekaman.')
 save();let j=job={nodes:[],title:p.title};busy4(true);$('note4').textContent='Menyiapkan media…'
 try{
 ac ||= new AudioContext();await ac.resume()
 let dest=exp?ac.createMediaStreamDestination():ac.destination,offset=exp||time>=total()-.05?0:time,buf=new Map()
 for(let c of p.scenes){let m=asset(c.bg);if(m?.tagName==='VIDEO'){m.pause();m.currentTime=0}if(m&&!(m.naturalWidth||m.readyState>=2))await new Promise((ok,no)=>{m.addEventListener(m.tagName==='VIDEO'?'loadeddata':'load',ok,{once:true});setTimeout(()=>no(Error('Visual gagal dimuat')),8000)})}
 for(let src of new Set([p.music,...p.scenes.flatMap(c=>[c.audio,c.fx])].filter(Boolean)))buf.set(src,await ac.decodeAudioData(await (await fetch(src)).arrayBuffer()))
 if(job!==j)return
 j.clocks=new Map()
 if(p.oyen42)for(const c of p.scenes)if(c.audio&&!j.clocks.has(c.audio))j.clocks.set(c.audio,Oyen42.clock(buf.get(c.audio)))
 size(exp?+$('quality').value:540);seek(offset)
 if(exp){
 const stream=canvas.captureStream(24);stream.addTrack(dest.stream.getAudioTracks()[0])
 let type=['video/mp4;codecs=avc1.42001f,mp4a.40.2','video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(x=>MediaRecorder.isTypeSupported(x));if(!type)throw Error('Encoder video tidak tersedia')
 let chunks=[],r=j.rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:5000000})
 r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};r.onerror=()=>{finish(true);toast('Encoder gagal. Coba 480p.')};r.onstop=()=>{
 stream.getTracks().forEach(x=>x.stop());if(j.cancel)return;if(!chunks.length){$('note4').textContent='Ekspor kosong. Coba 480p.';return}
 let blob=new Blob(chunks,{type:r.mimeType}),a=document.createElement('a');if(url)URL.revokeObjectURL(url);a.href=url=URL.createObjectURL(blob);a.className='download';a.download='Clipora43.'+(type.includes('mp4')?'mp4':'webm');a.textContent='↓ Unduh ekspor terakhir · '+j.title+' · '+a.download;$('result4').replaceChildren(a);$('note4').textContent='Ekspor selesai · unduh sebelum keluar';a.style.display='block'}
 r.start(1000)}
 let analyser=ac.createAnalyser();analyser.fftSize=1024;analyser.connect(dest);let samples=new Float32Array(1024)
 let at=ac.currentTime
 function source(src,out,delay,skip,len,loop=false){let node=ac.createBufferSource();node.buffer=buf.get(src);node.loop=loop;node.connect(out);node.start(at+delay,skip,len);j.nodes.push(node)}
 let gain=ac.createGain();gain.connect(dest);gain.gain.value=+p.gain
 if(p.music)source(p.music,gain,0,offset%buf.get(p.music).duration,total()-offset,true)
 p.scenes.forEach((c,i)=>{let n=start(i)-offset;if(c.fx&&n>=0)source(c.fx,dest,n,0,c.sec);if(c.audio&&n+c.sec>0&&-n<buf.get(c.audio).duration)source(c.audio,analyser,Math.max(n,0),Math.max(0,-n),c.sec+Math.min(n,0))})
 j.meter=()=>{if(!current().audio)return .4+.35*Math.sin(time*14);analyser.getFloatTimeDomainData(samples);return Math.min(1,Math.sqrt(samples.reduce((s,x)=>s+x*x,0)/1024)*8)}
 function tick(){if(job!==j)return;let t=offset+ac.currentTime-at;seek(Math.min(t,total()));gain.gain.setTargetAtTime(+p.gain*(current().audio?.32:1),ac.currentTime,.075);$('note4').textContent=exp?'Ekspor '+Math.floor(100*time/total())+'% · biarkan layar aktif':'Memutar adegan '+(index+1);if(t>=total())finish(false);else j.raf=requestAnimationFrame(tick)}tick()
 }catch(e){finish(true);throw e}
}
on('play',()=>run(false));on('exp',()=>run(true))
async function ai(kind){
 const host=sessionStorage.cp25host,key=sessionStorage.cp25token
 if(savedPass())return toast('OpenAI memerlukan mode sesi tab. Tekan Lupakan lalu hubungkan tanpa Ingat 30 hari.')
 if(!host||!key)return toast('Hubungkan Railway dari Dashboard dahulu.')
 if(!confirm('Kirim teks terkait ke layanan AI melalui Railway? Penggunaan API dapat dikenai biaya.'))return
 locked=true;busy4(true);$('meter').textContent='Memproses…'
 try{
 let c=current(),prompt=[p.title,p.series,p.episode,p.lang,p.mood,p.style,p.format,p.person,p.traits].join(' / ')
 if(kind==='ai')prompt+=' / '+p.duration+' detik. '+p.script.slice(0,3000)
 else if(kind==='tts')prompt=c.line
 else if(kind==='change')prompt+=' / '+c.line+' / '+$('rev').value
 else if(kind==='picture')prompt+=' / '+c.prompt
 else prompt+=' / character portrait, centered'
 let r=await fetch(host+'/api/studio40',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},redirect:'error',body:JSON.stringify({kind,prompt,voice:voices.includes(c.voiceid)?'nova':c.voiceid}),signal:AbortSignal.timeout(160000)})
 if(!r.ok)throw Error(r.status===404?'Perbarui server Railway V4.':(await r.json()).detail||'AI gagal')
 let {result}=await r.json()
 if(kind==='ai'){p.script=result;generate()}
 else{if(kind==='change')c.line=result;if(kind==='tts')c.audio=result;if(kind==='picture')c.bg=result;if(kind==='face'){p.oyen42=false;p.portrait=result};select(index)}
 }finally{locked=false;busy4(false);$('meter').textContent='Studio'}
}
const voices=['Puck','Kore','Aoede','Charon','Zephyr']
const mapVoice={nova:'Kore',alloy:'Puck',onyx:'Charon',shimmer:'Aoede',echo:'Zephyr'}
const vname=x=>voices.includes(x)?x:mapVoice[x]||'Kore'
$('voiceid').insertAdjacentHTML('afterbegin',voices.map(v=>'<option>'+v+'</option>').join(''))
$('story').querySelector('.hero').remove()
$('story').querySelector('p').remove()
$('story').insertAdjacentHTML('afterbegin',`
<div class="engine"><div class=row><small>✦ &nbsp; V4.3.2 • OBSIDIAN BLACK</small><span id=link41></span></div>
<h2>Generate All</h2><p>Dari judul ke adegan bersuara.</p>
<div id=modes><button id=online41>Gemini + FLUX</button><button id=local41>Demo Oyen</button></div>
<label style="color:#ffe0af;margin:14px 0 4px"><input type=checkbox id=lock42 style="width:auto"> Animasi 2D · Oyen atau tim</label>
<p>Pilih tim di Character Creator. Tanpa tim, Si Oyen tampil sendiri. Matikan untuk memakai potret, warna bulu atau model lama. Demo selalu memakai Si Oyen.</p>
<button id=free42 style="width:100%">Buat cerita lokal · tanpa API</button>
<p id=hint42>Isi judul atau naskah di bawah. Pola cerita lokal tanpa dubbing. Rekam suara di tab audio.</p></div>`)
$('story').insertBefore($('gen').parentNode,$('script').parentNode.nextSibling)
$('title').parentNode.insertAdjacentHTML('afterend',`
<div class=row id=pick41><label>Jumlah adegan<select id=count41><option value=0>Otomatis</option><option>3</option><option>5</option><option>8</option><option>10</option><option>15</option><option>20</option><option>30</option></select></label><label>Produksi<select id=parts41><option value=all>Gambar + suara</option><option value=visual>Hanya gambar</option><option value=dub>Hanya suara</option><option value=script>Naskah saja</option></select></label></div>
<div id=sample41 hidden><img src=oyen40.jpg width=78><div><small>DEMO LOKAL • 30 DETIK</small><h3>Oyen Takut Mandi</h3>9 adegan · audio bawaan</div></div>`)
$('ratio').parentNode.parentNode.insertAdjacentHTML('afterend',`
<label style="margin:12px 0"><input id=auto41 type=checkbox style="width:auto;margin:0 5px 0 0"> Ekspor otomatis setelah semua adegan siap</label><button id=all41>✦ &nbsp; Generate All</button><div id=help41></div>
<details id=settings41><summary>Koneksi AI <span id=state431>Belum diatur</span></summary>
<p id=check41 role=status></p>
<label>Server Railway<input id=base41 type=url autocapitalize=none spellcheck=false></label>
<label>Kunci akses Studio<input id=token41 type=password autocomplete=off placeholder="CLIPORA_KEY"></label>
<label class=remember431><input type=checkbox id=remember431>Ingat 30 hari di perangkat ini</label>
<p>Hanya untuk HP pribadi. Situs lain di domain GitHub Pages yang sama juga dapat membaca token Studio. Kunci Gemini dan Cloudflare tetap di Railway.</p>
<div class=row><button id=connect41>Hubungkan</button><button id=forget431>Lupakan</button></div>
<details><summary>Pemakaian & batas harian</summary>
<progress id=bar431 max=60 value=0></progress><p id=usage41></p>
<label>Batas permintaan lokal<input id=limit41 type=number min=1 max=999 value=60></label>
<p>Percobaan gagal ikut dihitung. Reset 07.00 WIB. Kuota dan biaya asli mengikuti akun penyedia dan Railway.</p></details>
<details><summary>Penyedia AI</summary><label>Tombol ✦ satuan<select id=provider41><option>Gemini + Cloudflare</option><option>OpenAI V4.0 (opsional)</option></select></label>
<p>Generate All memakai Gemini dan Cloudflare atau demo lokal. OpenAI membutuhkan sesi kunci utama.</p></details></details>`)
$('story').insertAdjacentHTML('beforeend','<p>Buat adegan memakai pola lokal. Tombol ✦ satuan mengikuti mesin AI pilihanmu.</p><div class=row>'+btn('watch','▶ Film Oyen 3D')+btn('remix','Pakai naskah')+'</div>')
$('editor').insertAdjacentHTML('beforebegin','<div id=q41 hidden><div class=row><b id=stage41></b><small id=score41></small></div><progress id=bar41 max=1></progress><div id=steps41></div><p id=msg41></p><div class=row><button id=pause41>Jeda</button><button id=resume41>Lanjutkan</button><button id=dismiss41>Tutup</button></div></div>')
$('editor').insertAdjacentHTML('beforebegin','<div id=left41></div>')
$('left41').append($('q41'),$('editor'))
$('scene').insertAdjacentHTML('afterbegin','<p id=asset41></p>')
$('sound').insertAdjacentHTML('afterbegin','<p>Suara Gemini • Puck, Kore, Aoede, Charon, Zephyr. Nama suara lama dipetakan otomatis.</p>')
// V4.3 • Stored only on opt-in. V4.2 projects have no cast43.
const castBox=document.createElement('details')
castBox.id='creator43'
castBox.innerHTML='<summary>Character Creator · Pemeran 2D</summary><p>Pilih 1–3 tokoh untuk seluruh proyek. Pilihan pertama membuat salinan draft. Dialog lama tetap memakai audio asal. Kosongkan untuk kembali ke model lama.</p><div id="team43"></div><div id="library43"></div>'+
 pair(field('name43','Nama baru'),field('type43','Model','Manusia|Robot|Kucing'))+
 pair(field('color43','Warna utama','color style="height:45px"'),field('voice43','Suara AI',voices.join('|')))+
 btn('add43','Simpan & tambahkan')+'<p>Contoh naskah, satu dialog per baris<br>Oyen: Mana ikanku?<br>Nara: Lihat di dapur!</p>'
$('story').querySelector('.engine').after(castBox)
$('color43').value='#9256fa'
$('scene').insertAdjacentHTML('afterbegin','<label id="whoLabel43">Pembicara & gerakan aktif<select id="who43"></select></label>')
function library43(){
 let custom=[]
 try{custom=JSON.parse(localStorage.getItem('clipora.cast43')||'[]').filter(Cast43.valid)}catch{}
 return [...Cast43.defaults,...custom]
}
function useCast43(list){
 if(p.queue41&&!p.queue41.complete)return toast('Selesaikan antrean dahulu.')
 if(!p.cast43?.length&&list.length){
  save();p.id=uid()
 }
 p.cast43=list
 if(list.length){
  p.oyen42=true
  for(const c of p.scenes){
   const who=Cast43.find(list,c.actor)||list[0]
   c.actor=who.name;c.voiceid=who.voice
  }
 }
 select(index)
}
function addCast43(a){
 if(p.queue41&&!p.queue41.complete)return 'Selesaikan antrean dahulu.'
 const list=Cast43.actors(p)
 if(Cast43.find(list,a.name))return 'Tokoh sudah dipilih.'
 if(list.length>=3)return 'Maksimal tiga tokoh. Lepas satu dahulu.'
 useCast43([...list,a]);return a.name+' ditambahkan.'
}
function updateCast43(){
 const list=Cast43.actors(p)
 $('whoLabel43').hidden=!list.length||!p.oyen42
 $('who43').replaceChildren(...list.map(a=>new Option(a.name+' · '+a.voice,a.name)))
 if(!Cast43.find(list,current().actor))$('who43').add(new Option(current().actor||'Narator',current().actor||''))
 $('who43').value=Cast43.find(list,current().actor)?.name||current().actor||''
 for(const id of ['team43','library43'])$(id).replaceChildren()
 for(const a of [...list,...library43().filter(a=>!Cast43.find(list,a.name))]){
  const active=list.includes(a),el=document.createElement('button')
  el.textContent=(active?'− ':'＋ ')+a.name+' · '+a.type
  el.style.borderLeft='4px solid '+a.color
  const icon=document.createElement('canvas')
  icon.width=144;icon.height=156
  const g=icon.getContext('2d')
  g.translate(-21,-6);g.scale(1.3,1.25)
  Cast43.draw(g,{cast43:[a]},{actor:a.name,act:'Tenang',sec:2},.3,0)
  el.prepend(icon)
  el.onclick=()=>{if(active)useCast43(list.filter(x=>x!==a));else toast(addCast43(a))}
  $(active?'team43':'library43').append(el)
 }
}
$('who43').onchange=()=>{
 const a=Cast43.find(Cast43.actors(p),$('who43').value)
 if(a){current().actor=a.name;current().voiceid=a.voice;select(index)}
}
on('add43',()=>{
 const a={name:$('name43').value.trim(),type:$('type43').value,color:$('color43').value,voice:$('voice43').value}
 if(!Cast43.valid(a))return toast('Gunakan nama 1–22 huruf atau angka.')
 const lib=library43()
 if(Cast43.find([...lib,...Cast43.actors(p)],a.name))return toast('Nama sudah dipakai.')
 localStorage.setItem('clipora.cast43',JSON.stringify([...lib.slice(3),a]))
 $('name43').value='';toast(addCast43(a));updateCast43()
})
window.studio43=cmd=>{
 if(!p||job||locked||processing||record)return 'Tunggu proses selesai atau tekan Stop.'
 let m
 if(cmd==='buka karakter'){mode41(false);tabs(0);castBox.open=true;castBox.scrollIntoView();return ''}
 if(cmd==='episode baru'||cmd==='buat episode baru'){
  if(!confirm('Simpan draft lalu buat episode berikutnya dengan pola cerita lokal?'))return 'Dibatalkan.'
  $('ep').click();return ''
 }
 if(cmd==='putar'||cmd==='putar video'){$('play').click();$('preview').scrollIntoView();return ''}
 if((m=cmd.match(/^tambah(?:kan)? (?:karakter )?(.+)$/))){
  const a=library43().find(a=>a.type.toLowerCase()===m[1])||Cast43.find(library43(),m[1])
  if(!a)return 'Nama belum ada. Buka karakter untuk membuatnya.'
  return addCast43(a)
 }
 if((m=cmd.match(/^adegan (\d+)$/))){
  if(+m[1]<1||+m[1]>p.scenes.length)return 'Nomor adegan tidak tersedia.'
  select(+m[1]-1);tabs(1);return ''
 }
 if((m=cmd.match(/^pembicara (.+)$/))){
  const a=Cast43.find(Cast43.actors(p),m[1])
  if(!a)return 'Tambahkan tokoh dahulu.'
  current().actor=a.name;current().voiceid=a.voice
 }else if((m=cmd.match(/^gerak (.+)$/))){
  const act=[...$('act').options].find(x=>x.value.toLowerCase()===m[1])
  if(!act)return 'Pilih gerakan dari tab Adegan.'
  current().act=act.value
 }else if(['latar malam','latar siang'].includes(cmd)){
  if(current().bg)return 'Lepas gambar/video lewat Latar asli dahulu.'
  current().variant=((cmd.endsWith('malam')?4:0)-$('style').selectedIndex+12)%6
 }else if(/^subtitle (mati|aktif)$/.test(cmd))p.sub=cmd.endsWith('mati')?'Mati':'Karaoke'
 else if((m=cmd.match(/^musik (\d{1,3})%?$/))&&+m[1]<=100)p.gain=+m[1]/100
 else return 'Perintah belum dikenali. Coba salah satu contoh di atas.'
 select(index);return 'Diterapkan ke proyek. Audio lama tetap tersimpan.'
}

$('api432').append($('settings41'))
function openApi432(){
 $('settings41').open=true
 if(!$('api432').open)$('api432').showModal()
}
$('gear432').onclick=openApi432
$('link41').setAttribute('role','button')
$('link41').tabIndex=0
$('link41').style.cursor='pointer'
$('link41').onclick=openApi432
$('link41').onkeydown=e=>{if(e.key==='Enter')openApi432()}
if(location.hash==='#api')openApi432()
let offline=false,halt=false,processing=false
const passName='clipora.studio.pass1'
function savedPass(){
 try{
  const a=JSON.parse(localStorage.getItem(passName))
  if(a&&a.expires*1000>Date.now()&&new URL(a.host).origin===a.host&&a.host.startsWith('https://')&&a.token.startsWith('studio1.'))return a
  if(a)localStorage.removeItem(passName)
 }catch{}
}
function credentials(){
 return savedPass()||{host:sessionStorage.cp25host,token:sessionStorage.cp25token}
}
function status431(){
 const a=credentials(),saved=!!a.expires
 $('state431').textContent=saved?'Tersimpan':a.token?'Sesi aktif':'Belum diatur'
 $('remember431').checked=saved
 $('connect41').textContent=a.token?'Periksa koneksi':'Hubungkan'
 $('token41').placeholder=a.token?'Kosongkan untuk pakai sesi':'CLIPORA_KEY'
 $('check41').textContent=saved?'Token berlaku hingga '+new Date(a.expires*1000).toLocaleDateString('id-ID')+'.':a.token?'Sesi tab tersedia.':'Gunakan CLIPORA_KEY dari Railway.'
 $('link41').textContent=offline?'● Lokal':a.token?'● Sesi tersedia':'○ Belum terhubung'
}
function clear431(){
 localStorage.removeItem(passName)
 sessionStorage.removeItem('cp25token')
 $('token41').value=''
 status431()
}
$('base41').value=credentials().host||localStorage.cp25host||'https://clipora-cloud-production.up.railway.app'
status431()
window.addEventListener('storage',e=>{if(e.key===passName){$('base41').value=credentials().host||$('base41').value;status431()}})
on('forget431',()=>{clear431();$('check41').textContent='Koneksi dilupakan di browser ini.'})
$('base41').oninput=()=>{$('token41').value='';$('check41').textContent='Periksa alamat server sebelum memasukkan kunci.'}
$('limit41').value=localStorage.cap41||60
$('limit41').onchange=()=>{localStorage.cap41=$('limit41').value=Math.round(clamp($('limit41').value,1,999));usage()}
const dayKey=()=>'clipora41-usage-'+new Date().toISOString().slice(0,10)
function usage(k){
 const key=dayKey()
 let u
 try{u=JSON.parse(localStorage.getItem(key)||'{"text":0,"image":0,"audio":0}')}catch{}
 if(!u||!['text','image','audio'].every(x=>Number.isSafeInteger(u[x])&&u[x]>=0)){
  $('usage41').textContent='Penghitung lokal rusak. Permintaan AI dijeda hingga reset 07.00 WIB.'
  if(k)throw Error($('usage41').textContent)
  return
 }
 const n=u.text+u.image+u.audio,cap=+localStorage.cap41||60
 if(k){if(n>=cap)throw Error('Batas lokal tercapai. Lanjutkan setelah pukul 07.00 WIB atau atur batas di Koneksi AI.');u[k]++;localStorage.setItem(key,JSON.stringify(u))}
 $('bar431').max=cap;$('bar431').value=n+(k?1:0)
 $('usage41').textContent=(n+(k?1:0))+' / '+cap+' hari ini · Teks '+u.text+' · Gambar '+u.image+' · Suara '+u.audio
}
usage()
function mode41(v){
 offline=v
 $('free42').hidden=$('hint42').hidden=v
 $('online41').classList.toggle('on',!v);$('local41').classList.toggle('on',v)
 $('sample41').hidden=!v;$('pick41').hidden=v
 for(let el of [$('title').parentNode,$('style').parentNode.parentNode,$('ratio').parentNode.parentNode])el.hidden=v
 $('link41').textContent=v?'● Lokal':credentials().token?'● Sesi tersedia':'○ Belum terhubung'
 $('help41').textContent=v?'Tanpa API. Menggunakan dialog dan audio contoh Oyen, bukan hasil AI baru.':'Judul saja sudah cukup. Isi naskah di bawah untuk memakai kalimat sendiri. Akun berbayar dapat dikenai biaya.'
 $('all41').textContent=v?'▶  Generate All · Demo':'✦  Generate All'
}
mode41(false)
$('lock42').onchange=()=>{p.oyen42=$('lock42').checked;select(index)}
on('free42',()=>generate())
$('act').parentNode.parentNode.insertAdjacentHTML('afterend','<button id=motion42>Sesuaikan gerak dengan dialog</button>')
$('sound').insertAdjacentHTML('afterbegin','<button id=fit42>Sesuaikan durasi dengan dialog</button>')
on('motion42',()=>{current().act=Oyen42.action(current().line,index);select(index)})
function fit42(sec){return Math.min(1800,Math.max(1,Math.ceil((sec+.15)*10)/10))}
on('fit42',async()=>{
 let c=current()
 if(!c.audio)return
 ac ||= new AudioContext()
 let buffer=await ac.decodeAudioData(await(await fetch(c.audio)).arrayBuffer())
 if(c!==current()||job)return
 c.sec=fit42(buffer.duration);p.duration=total();select(index)
})
function background42(c){
 return p.oyen42?'Empty scenic background only, '+p.style+'. No characters, animals, people, lettering, signs or watermark. Clear foreground. Setting inspired by: '+c.prompt:background42(c)
}
on('online41',()=>mode41(false));on('local41',()=>mode41(true))
async function api41(body,host=credentials().host,key=credentials().token){
 if(!host||!key){openApi432();throw Error('Hubungkan Railway V4.1 di Koneksi AI terlebih dahulu.')}
 if(body)usage(body.kind==='tts'?'audio':['picture','face'].includes(body.kind)?'image':'text')
 let r=await fetch(host+'/api/studio41',{method:body?'POST':'GET',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(145000),redirect:'error',referrerPolicy:'no-referrer',cache:'no-store'})
 if(r.status===401){
  if(key===credentials().token)clear431()
  openApi432()
  throw Error('Kunci ditolak atau sesi berakhir. Hubungkan ulang.')
 }
 if(!r.ok){let d=await r.json().catch(()=>({}));throw Error(r.status===404?'Unggah server.py V4.1 ke Railway.':d.detail||'Server gagal '+r.status)}
 return r.json()
}
on('connect41',async()=>{
 const controls=['connect41','forget431','remember431','base41','token41'].map($)
 controls.forEach(el=>el.disabled=true)
 try{
  const url=new URL($('base41').value.trim()),host=url.origin
  if(url.protocol!=='https:'||url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw Error('Gunakan URL HTTPS tanpa path.')
  const remember=$('remember431').checked,a=credentials()
  const key=$('token41').value.trim()||(host===a.host?a.token:'')
  if(!key)throw Error('Masukkan CLIPORA_KEY untuk server ini.')
  if(key.startsWith('studio1.')&&!remember)throw Error('Tekan Lupakan untuk menghapus token, lalu hubungkan ulang.')
  $('check41').textContent='Memeriksa Railway…'
  const q=await api41(null,host,key)
  if(typeof q.gemini!=='boolean'||typeof q.cloudflare!=='boolean')throw Error('Respons Studio tidak sesuai.')
  if(remember&&!key.startsWith('studio1.')){
   const r=await fetch(host+'/api/studio-session',{method:'POST',headers:{Authorization:'Bearer '+key},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(20000)})
   if(!r.ok)throw Error('Gagal menyimpan sesi. Perbarui server.py atau matikan Ingat 30 hari.')
   const pass=await r.json()
   if(!pass.token?.startsWith('studio1.')||!(pass.expires*1000>Date.now()))throw Error('Token tidak valid.')
   localStorage.setItem(passName,JSON.stringify({host,token:pass.token,expires:pass.expires}))
  }else if(!remember){
   localStorage.removeItem(passName)
   sessionStorage.cp25host=host;sessionStorage.cp25token=key
  }
  $('token41').value='';$('base41').value=host;mode41(false);status431()
  $('check41').textContent+=' Railway terhubung. Variabel Gemini '+(q.gemini?'✓':'belum ada')+' · Cloudflare '+(q.cloudflare?'✓':'belum ada')+'. Model diuji saat generate.'
 }catch(e){$('check41').textContent=e.message}
 finally{controls.forEach(el=>el.disabled=false)}
})
function brief(){return [p.title,p.series,'episode '+p.episode,p.lang,p.mood,p.style,p.format,p.person,p.traits,p.ratio,p.oyen42?Cast43.actors(p).map(a=>a.name+' ('+a.type+')').join(', '):''].join(' / ')}
async function single41(kind){
 if($('provider41').selectedIndex)return ai(kind)
 if(!credentials().token){return openApi432()}
 if(!confirm('Kirim teks ke '+(['picture','face'].includes(kind)?'Cloudflare':'Gemini')+' via Railway? Cek paket dan kuota akun.'))return
 locked=true;busy4(true);$('meter').textContent='Memproses…'
 try{
 let c=current(),prompt=brief()
 if(kind==='tts')prompt=c.line
 else if(kind==='ai')prompt+=' / '+p.duration+' detik. '+p.script.slice(0,4000)
 else if(kind==='face')prompt+=' / centered portrait'
 else if(kind==='change')prompt+=' / '+c.line+' / '+$('rev').value
 else prompt=background42(c)
 let r=await api41({kind,prompt,voice:vname(c.voiceid),mood:p.mood})
 if(kind==='ai'){p.script=r.result;generate()}
 else{if(kind==='face'){p.oyen42=false;p.portrait=r.result};if(kind==='picture')c.bg=r.result;if(kind==='change')c.line=r.result
 if(kind==='tts'){c.audio=r.result;c.sec=p.oyen42&&r.seconds?fit42(r.seconds):Math.max(c.sec,Math.ceil(r.seconds));p.duration=total()}
 select(index)}
 }finally{locked=false;busy4(false);$('meter').textContent='Studio'}
}
function report(message){
 const q=p.queue41;if(!q){$('q41').hidden=true;return}
 $('q41').hidden=false
 let rows=q.ready?p.scenes:[],n=q.n,art=q.art?rows.filter(c=>c.bg).length:0,aud=q.audio?rows.filter(c=>c.audio).length:0
 let done=+q.ready+art+aud,goal=1+n*(+q.art + +q.audio);if(q.complete)done=goal
 $('stage41').textContent=(q.demo?'Demo lokal':'Generate All')+' · '+(q.complete?'Selesai':processing?'Berjalan':'Dijeda')
 $('bar41').value=done/goal;$('score41').textContent=Math.round(100*done/goal)+'%'
 $('steps41').textContent='Naskah '+(q.ready?'✓':'…')+'   •   '+(q.demo?(p.oyen42?'Si Oyen 2D':model?'Model 3D':'Kartun 2D'):q.art?'Visual '+art+'/'+n:'Visual lokal')+'   •   '+(q.audio?'Suara '+aud+'/'+n:'Tanpa suara')
 $('msg41').textContent=message||(q.complete?'Pilih adegan atau tekan Putar.':'Lanjutkan dari hasil terakhir.')
 $('pause41').hidden=!processing;$('resume41').hidden=processing||q.complete;$('dismiss41').hidden=processing
}
function checkpoint(){
 if(!db)throw Error('Penyimpanan browser diperlukan.')
 clearTimeout(dirty);p.updated=Date.now()
 return new Promise((ok,no)=>{let tx=db.transaction('drafts','readwrite');tx.objectStore('drafts').put(p);tx.oncomplete=()=>{localStorage.cp40id=p.id;ok()};tx.onabort=()=>no(Error('Penyimpanan penuh. Unduh backup.'))})
}
async function generate41(){
 if(locked||job||record||processing)return
 let q=p.queue41;if(!q||q.complete)return
 locked=processing=true;halt=false;busy4(true)
 $('q41').hidden=false;$('q41').scrollIntoView({block:'nearest'})
 let msg=''
 try{
 await checkpoint();report('Memeriksa konfigurasi…')
 if(!q.demo){
 let cfg=await api41()
 if(((!q.ready&&!q.lines.length)||q.audio)&&!cfg.gemini)throw Error('Set GEMINI_API_KEY di Railway.')
 if(q.art&&!cfg.cloudflare)throw Error('Set CF_API_TOKEN dan CF_ACCOUNT_ID di Railway.')
 }
 let demoAudio
 if(q.demo){
  const r=await fetch('demo41.json')
  if(!r.ok)throw Error('demo41.json tidak tersedia.')
  demoAudio=await r.json()
  if(!Array.isArray(demoAudio)||demoAudio.length!==q.n||demoAudio.some(s=>typeof s!=='string'||!/^data:audio\/[^;,]+;base64,.+/.test(s)))throw Error('Audio demo tidak lengkap. Periksa demo41.json.')
 }
 if(!q.ready&&!halt){
 report(q.demo?'Menyiapkan naskah Oyen…':'Menyusun storyboard…')
 let board=q.lines.length?q.lines.map((x,i)=>({line:x,visual:x,actor:q.demo&&[1,5].includes(i)?'Ibu':p.person})):(await api41({kind:'board',prompt:brief()+(p.oyen42&&Cast43.actors(p).length?' / Use only listed cast names as actors. Visual describes empty settings without people, animals or lettering.':p.oyen42?' / Si Oyen is always the same orange cat. Use actor '+p.person+' for his lines. Visual field describes only empty scenery and props, no characters or text.':'')+' / total '+p.duration+' seconds, about '+Math.max(1,Math.round(p.duration*2/q.n))+' words per line.',count:q.n})).result
 let speakers=[p.person]
 p.scenes=board.map((r,i)=>{let cast=p.oyen42?Cast43.actors(p):[]
 let local=q.lines.length&&cast.length?Cast43.parse(p,r.line):{}
 let who=Cast43.find(cast,local.actor||r.actor)||cast[0]
 let actor=who?.name||r.actor||p.person;if(!speakers.includes(actor))speakers.push(actor)
 let d=q.demo?[3,4,3,6,4,3,2,2,3][i]:Math.floor(Math.round(p.duration)/q.n)+(i<Math.round(p.duration)%q.n?1:0)
 return {...scene(r.line,i,d),...(q.demo?{act:['Makan','Menoleh','Terkejut','Lompat','Melambai','Menoleh','Berjalan','Melambai','Lompat'][i]}:{}),prompt:r.visual,actor,voiceid:who?.voice||voices[speakers.indexOf(actor)%voices.length]}})
 p.script=p.scenes.map(c=>p.oyen42&&Cast43.actors(p).length?c.actor+': '+c.line:c.line).join('\n');q.ready=true;index=time=0;fields();draw();strip();await checkpoint()
 }
 for(let i=0;!halt&&i<p.scenes.length;i++){
 let c=p.scenes[i];if((!q.art||c.bg)&&(!q.audio||c.audio))continue
 if(q.art&&!c.bg){
 report('FLUX • gambar '+(i+1)+' dari '+q.n)
 c.bg=(await api41({kind:'picture',prompt:background42(c)})).result;await checkpoint()
 }
 if(!halt&&q.audio&&!c.audio){
 report((q.demo?'Audio bawaan':'Gemini TTS')+' • '+c.actor+' / '+(i+1))
 if(q.demo){await new Promise(r=>setTimeout(r,140));c.audio=demoAudio[i]}
 else{let r=await api41({kind:'tts',voice:vname(c.voiceid),prompt:c.line,mood:p.mood+' • '+p.lang});c.audio=r.result;c.sec=p.oyen42&&r.seconds?fit42(r.seconds):Math.max(c.sec,Math.ceil(r.seconds+.05));p.duration=total()}
 await checkpoint()
 }
 seek(start(i));strip();report('Adegan '+(i+1)+' disimpan.')
 }
 if(!halt){q.complete=true;p.duration=total();try{await checkpoint()}catch(e){q.complete=false;throw e}tabs(1);select(0);msg=(q.demo?'Audio contoh siap. ':'')+'Durasi '+total()+' detik. Tekan Putar lalu Ekspor.'}
 }catch(e){msg=e.message+' Progres disimpan sejauh tersedia.'}
 finally{processing=locked=false;busy4(false);fields();draw();report(msg)}
 if(q.complete&&q.autoExport&&!halt){$('preview').scrollIntoView({block:'start'});await run(true)}
}
$('pause41').onclick=()=>{halt=true;report('Menunggu permintaan aktif selesai…')}
$('resume41').onclick=()=>{if(!job&&!record&&!locked&&p.queue41&&p.queue41.ready&&p.scenes.length!==p.queue41.n)return toast('Jumlah adegan berubah. Buat antrean baru.');generate41()}
$('dismiss41').onclick=()=>{$('q41').hidden=true}
on('all41',async()=>{
 const demo=offline
 if(!demo&&!credentials().token){return openApi432()}
 if(!demo&&!p.title.trim())return toast('Isi judul.')
 let lines=demo?bath:p.script.split('\n').map(l=>l.trim()).filter(Boolean)
 const n=lines.length||+$('count41').value||Math.min(30,Math.ceil(p.duration/6)),part=$('parts41').value
 const art=!demo&&['all','visual'].includes(part),audio=demo||['all','dub'].includes(part)
 if(!demo&&(n>30||n>p.duration))return toast('Maksimal 30 adegan per antrean. Sediakan ≥ 1 detik tiap adegan.')
 if(!demo&&!confirm('Buat '+n+' adegan? '+(lines.length?'Pakai naskah sendiri.':'1 naskah Gemini.')+' '+(art?n:0)+' gambar, '+(audio?n:0)+' dubbing. Teks dikirim ke penyedia terkait lewat Railway. Akun berbayar bisa ditagih.'))return
 save();if(demo){init(false);p.title='Oyen Takut Mandi';p.episode=2}
 p.id=uid();p.queue41={autoExport:$('auto41').checked,n,lines,art,audio,demo,ready:false,complete:false}
 p.scenes=[scene(p.title,0,Math.max(1,p.duration))];p.portrait=demo?null:p.portrait;index=time=0;fields();draw();strip()
 if($('auto41').checked){ac ||= new AudioContext();await ac.resume()}
 await generate41()
})

for(let k of ['ai','picture','face','change','tts'])on(k,()=>single41(k))
window.onpagehide=()=>{if(record)record.stop();save();finish(true)}
if(!model)$('note4').textContent='WebGL2 tidak tersedia. Memakai kartun 2D.'
if(location.protocol==='file:')toast('Gunakan GitHub Pages agar penyimpanan stabil.')
const req=indexedDB.open('clipora-studio-40',1)
req.onupgradeneeded=()=>req.result.createObjectStore('drafts',{keyPath:'id'})
req.onsuccess=async()=>{db=req.result;let a=await all();p=a.find(x=>x.id===localStorage.cp40id&&x.scenes);if(!p)init();else {select(0);if(p.queue41?.demo)mode41(true)}people()}
req.addEventListener('success',()=>setTimeout(function open43(){
 if(!p)return setTimeout(open43,100)
 if(location.hash==='#cast')window.studio43('buka karakter')
 if(location.hash==='#edit')tabs(1)
 if(location.hash==='#assistant')document.getElementById('orb43')?.click()
},100))
req.onerror=()=>{init();toast('Penyimpanan lokal gagal. Gunakan Backup proyek.')}
})()
