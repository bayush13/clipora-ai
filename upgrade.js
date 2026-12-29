let activeId,activeMeta={},ids=[],cursor=new Date(),en=localStorage.ui21==='en'
const tr=(a,b)=>en?b:a,loc=()=>en?'en-US':'id-ID',num=x=>Number(x||0).toLocaleString(loc()),iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
function init21(){
 langChoice.value=en?'en':'id'
 let saved=JSON.parse(localStorage.quality21||'null')
 if(saved){quality.value=saved[0];rate.value=saved[1];soundDefault.selectedIndex=saved[2]}else{quality.value=res.value;rate.value=fps.value;soundDefault.selectedIndex=+neon.checked}
 for(let el of [quality,rate,soundDefault])el.onchange=()=>localStorage.quality21=JSON.stringify([quality.value,rate.value,soundDefault.selectedIndex])
 progressNote.textContent=tr('Tahap proyek · 33% sumber, 67% klip dipilih, 100% ekspor selesai.','Project stages · 33% source, 67% clips selected, 100% exported.')
 day.value=iso(new Date());cursor.setDate(1);if(!localStorage.exports21)localStorage.exports21=hist.length
 showRanking()
}
function defaults21(){res.value=quality.value;fps.value=rate.value;neon.checked=!!soundDefault.selectedIndex;bg.value='';sub.value=''}
function thumb(){try{let c=document.createElement('canvas');c.width=320;c.height=180;let g=c.getContext('2d'),k=Math.max(320/v.videoWidth,180/v.videoHeight);g.drawImage(v,(320-v.videoWidth*k)/2,(180-v.videoHeight*k)/2,v.videoWidth*k,v.videoHeight*k);return c.toDataURL('image/jpeg',.75)}catch{return ''}}
function signature(){return JSON.stringify([clips,read(options)])}
async function draft(force=false){
 if(!currentFile||!activeId||!v.duration||busy&&!force||v.error)return
 let entry={...activeMeta,origin:fileKey(currentFile),name:activeMeta.name||currentFile.name,cuts:clips.map(a=>a.slice()),time:Date.now(),opts:read(options),complete:activeMeta.done===signature()}
 activeMeta=entry;localStorage.defaults2=JSON.stringify(entry.opts)
 try{await store2('drafts','put',entry,activeId);await projects()}catch{msg('Penyimpanan lokal gagal')}
}
async function saveMedia(){if(!currentFile||!activeId)return msg('Pilih rekaman pribadi dahulu');try{await store2('media','put',currentFile,activeId);await draft();msg('Proyek disimpan di perangkat ini')}catch{msg('Penyimpanan penuh')}}
function stat(n,t){return '<div><strong>'+num(n)+'</strong><small>'+t+'</small></div>'}
async function projects(){
 let [all,keys,stored]=await Promise.all([store2('drafts','getAll'),store2('drafts','getAllKeys'),store2('media','getAllKeys')])
 let rows=all.map((x,i)=>({...x,id:keys[i]})).filter(x=>x.id!=='demo').sort((a,b)=>b.time-a.time)
 ids=rows.map(x=>x.id)
 metrics.innerHTML=stat(new Set(rows.map(x=>x.origin||x.id)).size,'Video')+stat(rows.reduce((n,x)=>n+x.cuts.length,0),'Highlight')+stat(localStorage.exports21,tr('Ekspor','Exports'))
 function card(x,i){
 let progress=x.complete?100:x.cuts.length?67:33
 return '<button class=project onclick="restore('+i+')">'+(x.thumb?'<img src="'+esc(x.thumb)+'">':'<span class=film>▶</span>')+'<div><b translate=no>'+esc(x.name)+'</b><small>'+x.cuts.length+tr(' klip · ',' clips · ')+progress+'% · '+(stored.includes(x.id)?tr('Lokal','Local'):tr('Pilih ulang','Relink'))+'</small><i style="width:'+progress+'%"></i></div></button>'}
 recent.innerHTML=rows.slice(0,2).map(card).join('')||'<button class="project empty" onclick="go(1);files.click()">＋ '+tr('Mulai proyek pertama','Start your first project')+'</button>'
 library.innerHTML=rows.map((x,i)=>x.name.toLowerCase().includes(searchProject.value.toLowerCase())?'<article>'+card(x,i)+'<div class="row wrap"><button class=mini onclick="editProject('+i+',false)">Ubah nama</button><button class=mini onclick="editProject('+i+',true)">Duplikat</button><button class=mini onclick="removeProject('+i+')">Hapus</button></div></article>':'').join('')||'<p>'+tr('Tidak ada proyek yang cocok.','No matching projects.')+'</p>'
 let total=0,html=''
 for(let id of stored){let f=await store2('media','get',id);if(!f)continue;total+=f.size;let i=ids.indexOf(id);if(i>=0)html+='<div class="row between"><span>'+esc(rows[i].name)+' · '+(f.size/1048576).toFixed(1)+' MB</span><button class=mini onclick="detach('+i+')">'+tr('Lepas file','Unlink file')+'</button></div>'}
 manage.innerHTML=html;used.textContent=tr('Salinan video lokal','Local video copies')+' · '+(total/1048576).toFixed(1)+' MB'
 if(navigator.storage?.estimate){let q=await navigator.storage.estimate();space.textContent=tr('Penyimpanan browser','Browser storage')+' · '+(q.usage/1048576).toFixed(1)+' MB / '+(q.quota/1073741824).toFixed(1)+' GB'}
}
async function detach(i){let id=ids[i];if(id&&confirm(tr('Hapus salinan video lokal? Draf tetap ada.','Remove the local video copy? Your draft stays.'))){await store2('media','delete',id);projects()}}
async function removeProject(i){let id=ids[i];if(!id||!confirm(tr('Hapus proyek dan salinan lokalnya?','Delete project and local copy?')))return;if(activeId===id)activeId=null;await store2('drafts','delete',id);await store2('media','delete',id);projects()}
async function editProject(i,clone){
 let id=ids[i],x=await store2('drafts','get',id);if(!x)return
 let n=prompt(tr('Nama proyek','Project name'),x.name+(clone?tr(' • Salinan',' • Copy'):''));if(!n?.trim())return
 x.name=n.trim().slice(0,120);x.time=Date.now();x.origin=x.origin||id
 if(clone){let f=await store2('media','get',id);id='copy-'+crypto.randomUUID();if(f)try{await store2('media','put',f,id)}catch{return alert(tr('Ruang tidak cukup','Insufficient storage'))}}
 if(id===activeId)activeMeta.name=x.name
 await store2('drafts','put',x,id);projects()
}
async function restore(i){
 let id=ids[i],x=await store2('drafts','get',id),f=await store2('media','get',id)
 function openFile(file){if(!file)return;if(fileKey(file)!==(x.origin||id))return alert(tr('Pilih file asli proyek','Select original file'))
 go(1);queue=[file];bg.value=sub.value='';guard(async()=>{await load(file,id);apply(options,x.opts);clips=x.cuts;show();msg(tr('Proyek dipulihkan • pilih ulang SRT dan musik eksternal','Project restored • relink SRT and external music'))})}
 if(f)openFile(f);else{let pick=document.createElement('input');pick.type='file';pick.onchange=()=>openFile(pick.files[0]);pick.click()}
}
function radar(){
 let choice=category.value;category.innerHTML='<option value="">'+tr('Semua genre','All genres')+'</option>'+[...new Set(data.map(a=>a[1]))].map(n=>'<option>'+esc(n)+'</option>').join('');category.value=choice
 games.innerHTML=data.map(([n,g],i)=>{
 if(choice&&choice!==g||!n.toLowerCase().includes(findGame.value.toLowerCase().trim()))return ''
 let k=choices.indexOf(i),src=posters[i],artwork=src?'<img src="'+src+'">':k>=0?'<img class=sprite src="obsidian.png" style="--x:'+[-119,-222,-326,-430][k]+'%">':i===3||i===4?'<img class="extra e'+i+'" src=covers.png>':'<img src=hero.jpg>'
 return '<button class=gamebox onclick="detail('+i+')"><span class=cover>'+artwork+'</span><strong translate=no>'+esc(n)+'</strong><small>'+g+' · '+tr('Lihat ide','View idea')+' ↗</small></button>'
 }).join('')||'<p>'+tr('Game tidak ditemukan','No games found')+'</p>'
}
function rankVideos(a,at=Date.now(),regionName='ID',scheduled=false){
 let last=JSON.parse(localStorage.ranking21||'null');if(scheduled&&last?.at>at)return
 let ranked=data.map(([n],i)=>[i,a.filter(x=>[n,...({0:['mlbb'],4:['pubgm']}[i]||[])].some(t=>x.snippet.title.toLowerCase().includes(t.toLowerCase()))).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])
 localStorage.ranking21=JSON.stringify({at,regionName,ranked,total:a.length});showRanking()
}
function showRanking(){
 let x=JSON.parse(localStorage.ranking21||'null')
 updated.textContent=x?'YouTube • '+x.regionName+' • '+new Date(x.at).toLocaleString(loc()):tr('Koleksi editorial • belum ada data YouTube','Editorial collection • no YouTube data yet')
 ranking.innerHTML=x?'<small>'+esc(updated.textContent)+' · '+tr('Sebutan dalam ','Mentions in ')+x.total+tr(' judul video populer',' popular video titles')+'</small>'+ (x.ranked.filter(([i])=>data[i]).slice(0,5).map(([i,n])=>'<button class="row between" onclick="detail('+i+')">'+esc(data[i][0])+'<b>'+n+'×</b></button>').join('')||'<p>'+tr('Tidak ada kecocokan','No matches')+'</p>'):'<small>'+tr('Hubungkan YouTube di Discover untuk melihat game yang sering disebut di video populer.','Connect YouTube in Discover to see games mentioned in popular videos.')+'</small>'
}
function shiftMonth(n){cursor.setMonth(cursor.getMonth()+n);calendarView()}
function selectDate(s){if(!s)return;day.value=s;cursor=new Date(s+'T12:00:00');cursor.setDate(1);calendarView()}
function calendarView(){
 let y=cursor.getFullYear(),m=cursor.getMonth(),pad=(cursor.getDay()+6)%7;monthLabel.textContent=cursor.toLocaleDateString(loc(),{month:'long',year:'numeric'})
 calendar.innerHTML=(en?'Mo Tu We Th Fr Sa Su':'Sn Sl Rb Km Jm Sb Mg').split(' ').map(t=>'<small>'+t+'</small>').join('')+'<span></span>'.repeat(pad)+Array.from({length:new Date(y,m+1,0).getDate()},(_,i)=>{let d=iso(new Date(y,m,i+1)),hits=list.filter(a=>a[1]===d).length;return '<button class="'+(day.value===d?'on ':'')+(hits?'hit':'')+'" onclick="selectDate(\''+d+'\')">'+(i+1)+'</button>'}).join('')
}
function saveIdea(){if(!idea.value.trim())return idea.focus();if(phase.selectedIndex===1&&(!day.value||!hour.value))return alert(tr('Isi tanggal dan jam','Enter date and time'));list.unshift([idea.value,day.value,platform.value,0,phase.value,hour.value,0,0,0]);idea.value='';drawList()}
function alter(i,j,val){list[i][j]=[3,6,7,8].includes(j)?Math.max(0,Math.floor(Number(val)||0)):val;drawList()}
function drawList(){
 localStorage.cpPlans=JSON.stringify(list);localStorage.cpHist=JSON.stringify(hist)
 let sum=j=>list.reduce((n,x)=>n+Number(x[j]||0),0),views=sum(3),times={}
 for(let x of list)if(x[4]==='Published'&&x[5]){let h=x[5].slice(0,2),r=times[h]??=[0,0];r[0]+=Number(x[3]);r[1]++}
 let best=Object.entries(times).filter(x=>x[1][1]>=2).sort((a,b)=>b[1][0]/b[1][1]-a[1][0]/a[1][1])[0]
 suggest.textContent=best?tr('Rata-rata views tertinggi pukul ','Highest average views at ')+best[0]+':00 · '+best[1][1]+' posts':tr('Uji pukul 12.00 dan 19.00. Catat minimal dua posting per jam untuk rekomendasi dari datamu.','Test noon and 7 pm. Log two posts per time slot for a personal recommendation.')
 analytics.innerHTML=stat(views,'Views')+stat(sum(6)+sum(7)+sum(8),tr('Interaksi','Interactions'))+stat(list.filter(a=>a[4]==='Published').length,'Published')
 tot.textContent=list.length+tr(' catatan',' entries')
 plans.innerHTML=list.map(([n,d,p,w,state='Draft',t='',likes=0,comments=0,shares=0],i)=>'<div class=panel><h3 translate=no>'+esc(n)+'</h3><small>'+esc(p)+'</small><div class=pair><label>Status<select onchange="alter('+i+',4,this.value)">'+['Draft','Scheduled','Published'].map(s=>'<option '+(state===s?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'+[[1,'date',d,'Tanggal'],[5,'time',t,'Jam lokal'],[3,'number',w,'Views'],[6,'number',likes,'Likes'],[7,'number',comments,'Komentar'],[8,'number',shares,'Shares']].map(([j,type,val,label])=>'<label>'+label+'<input type='+type+' value="'+esc(val)+'" onchange="alter('+i+','+j+',this.value)"></label>').join('')+'</div><button class=mini onclick="if(confirm(\'Hapus / Delete?\')){list.splice('+i+',1);drawList()}">Hapus</button></div>').join('')
 historyList.innerHTML=hist.map(n=>'<p>'+esc(n)+'</p>').join('')||tr('Belum ada ekspor.','No exports yet.');calendarView()
}
