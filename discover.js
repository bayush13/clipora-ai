const tabs22=['For You','Trending','Shorts','Games','News','Saved'],games22=[...data.map(x=>x[0]),'Dota 2','Counter-Strike 2','Genshin Impact','Honor of Kings','Call of Duty','Fortnite','GTA V','eFootball','Brawl Stars','Honkai','Clash of Clans']
const store22=(k,x)=>{try{localStorage[k]=JSON.stringify(x)}catch{}},read22=(k,x)=>{try{return JSON.parse(localStorage[k])??x}catch{return x}}
let tab22=0,archive=read22('cliporaSaved22',{}),weights=read22('interests22',{}),snapshot=read22('cliporaRadar22',{}),online22=false,manual22=false,rows22=[],selected22=[],demo22=location.search.includes('preview=1')&&['localhost','127.0.0.1'].includes(location.hostname)
function speedUpdate(){let speed=+speed22.value;speedValue.textContent=speed+'/5';document.body.style.setProperty('--cycle',[12,8,5,3,1.8][speed-1]+'s');localStorage.rgbSpeed22=speed}
speed22.value=localStorage.rgbSpeed22||3;speed22.oninput=speedUpdate;speedUpdate()
const shortNum=n=>n==null?'—':new Intl.NumberFormat(loc(),{notation:'compact',maximumFractionDigits:1}).format(n)
const day22=n=>new Date(n).toLocaleDateString(loc(),{day:'numeric',month:'short',year:'numeric'})
const fmtTime=s=>s? (s>=3600?Math.floor(s/3600)+':':'')+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0'):''
function identify(text){
 let t=text.toLowerCase(),aliases=[['mlbb','mobile legends','mobilelegends'],['free fire','freefire'],['valorant'],['roblox'],['pubg'],['minecraft']]
 let found=games22.find((g,i)=>(aliases[i]||[g.toLowerCase()]).some(x=>t.includes(x)))
 return found||(/\bcs2\b/.test(t)?'Counter-Strike 2':'')
}
function analyse(raw){
 let [id,title,views,channel,likes,duration,published,pic,history=[],live]=raw,last=history.slice(-3),publishedMs=Date.parse(published)
 let n=Number(views||0),elapsed=(Date.parse(snapshot.videoAt||snapshot.at)-publishedMs)/36e5
 function delta(a,b){if(!a||!b)return null;let h=(Date.parse(b[0])-Date.parse(a[0]))/36e5;return h>=.25?Math.max(0,(b[1]-a[1])/h):null}
 let speed=delta(last.at(-2),last.at(-1)),before=delta(last.at(-3),last.at(-2)),rate=speed??(elapsed>0?n/elapsed:null)
 let rising=before!=null&&speed!=null&&speed>0&&speed>=before*1.15
 let score=views==null?null:Math.round(40*Math.min(1,Math.log10(1+n)/7)+(rate==null?0:40*Math.min(1,Math.log10(1+rate)/5))+(likes==null?0:20*Math.min(1,likes/Math.max(1,n)/.08)))
 let game=identify(title),brief=live!=='live'&&live!=='upcoming'&&(duration>0&&duration<=180||/#shorts?\b/i.test(title))
 return {id,title,views,channel,likes,duration,publishedMs,pic,rate,rising,score,game,brief,speed,live,raw}
}
function changeTab(i){tab22=i;search22.value='';window22.value='0';sort22.value='score';showFeed()}
function rankList(){
 let groups=new Map()
 for(let x of rows22)if(x.game){let g=groups.get(x.game)||{name:x.game,total:0,n:0,up:0};g.total+=Number(x.views||0);g.n++;g.up+=+x.rising;groups.set(x.game,g)}
 let items=[...groups.values()].sort((a,b)=>b.total-a.total)
 let markup='<div class=rankCaption>'+esc(health.textContent)+'</div>'+items.slice(0,8).map((x,i)=>'<button class=rankLine data-game22="'+esc(x.name)+'"><em>'+String(i+1).padStart(2,'0')+'</em><b>'+esc(x.name)+'</b><small>'+x.n+' video'+(x.up?' • Rising':'')+'</small><strong>'+shortNum(x.total)+'</strong></button>').join('')+'<small>'+tr('Total views dari sampel judul yang cocok.','Total views for matching titles in the sample.')+'</small>'
 if(!items.length)markup='<small>'+tr('Belum ada judul video yang cocok dengan daftar game.','No matching videos yet.')+'</small>'
 ranking.innerHTML=markup;rank22.innerHTML='<h2>Trending Games</h2>'+markup
 for(let btn of document.querySelectorAll('[data-game22]'))btn.onclick=()=>{go(2);changeTab(1);search22.value=btn.dataset.game22;showFeed()}
}
function update22(){
 rows22=(snapshot.videos||[]).filter(x=>Array.isArray(x)&&typeof x[1]==='string').map(analyse)
 const time=snapshot.videoAt||snapshot.at,stale=Date.now()-Date.parse(time)>12*36e5||snapshot.errors?.includes('youtube')
 const state=demo22?'DEMO • Data contoh':manual22?'Manual':online22&&rows22.length&&!stale?'Connected':rows22.length?'Cache':tr('Menunggu Radar','Waiting for Radar')
 health.innerHTML='<b class="'+(state==='Connected'?'ok':'')+'">'+state+'</b> <span>'+esc(snapshot.region||'ID')+' · '+(time?new Date(time).toLocaleString(loc()):'—')+'</span>'
 updated.textContent=health.textContent;rankList();showFeed()
}
function category432(x){
 const text=x.title+' '+(x.channel||'')
 if(/podcast|podkes|podkas|podcas|talk ?show|bincang|wawancara|obrolan/i.test(text))return 'Podcast'
 if(x.game||/gaming|gameplay/i.test(text))return 'Game'
 return ({20:'Game',27:'Edukasi',17:'Olahraga',25:'Berita',28:'Teknologi',22:'Vlog',24:'Hiburan',23:'Hiburan',1:'Hiburan'})[x.raw[11]]||'Lainnya'
}
function trend432(x){
 const h=x.raw[8]?.slice(-3)
 if(!Array.isArray(h)||h.length!==3||h.some(r=>!Array.isArray(r)||!Number.isFinite(Date.parse(r[0]))||!Number.isFinite(r[1])))return 'Data belum cukup'
 const age=Date.now()-Date.parse(h[2][0])
 if(age<0||age>12*3600000||x.speed===null||Date.parse(h[1][0])-Date.parse(h[0][0])<900000||h[1][1]<h[0][1]||h[2][1]<h[1][1])return 'Data belum cukup'
 return x.rising?'Sedang naik':'Tidak naik'
}
function matches432(x){
 const cat=$('cat432').value,state=$('trend432').value,name=$('channel432').value.toLowerCase().trim()
 return (!cat||category432(x)===cat)&&(!state||trend432(x)===state)&&String(x.channel||'').toLowerCase().includes(name)
}
for(const id of ['cat432','channel432','trend432'])$(id).oninput=()=>{if($('trend432').value)sort22.value='score';showFeed()}
$('clear432').onclick=()=>{
 for(const id of ['cat432','channel432','trend432'])$(id).value=''
 changeTab(1)
}
$('start432').onclick=()=>window.short432($('paste432').value.trim())
$('paste432').onkeydown=e=>{if(e.key==='Enter')$('start432').click()}

function showFeed(){
 $('short432').hidden=[3,4].includes(tab22)

 menu22.innerHTML=tabs22.map((n,i)=>'<button class="'+(tab22===i?'chosen':'')+'" onclick="changeTab('+i+')">'+n+(i===5?' '+Object.keys(archive).length:'')+'</button>').join('')
 gamePanel.hidden=tab22!==3;results22.hidden=tab22===3;toolbar.hidden=tab22===4;links22.hidden=tab22!==4
 if(tab22===3)return
 if(tab22===4){
 hint22.textContent=snapshot.at?'Steam · '+new Date(snapshot.at).toLocaleString(loc()):'Steam'
 feed22.innerHTML=(snapshot.news||[]).map(([id,t,g])=>'<a class=article22 rel=noopener target=_blank href="https://store.steampowered.com/news/app/'+Number(id)+'/view/'+encodeURIComponent(g)+'"><small>'+(+id===570?'DOTA 2':'COUNTER-STRIKE 2')+' ↗</small><b>'+esc(t)+'</b></a>').join('')||'<small>—</small>';return
 }
 let q=search22.value.trim().toLowerCase(),days=Number(window22.value),sort=sort22.value
 let saved=Object.values(archive).map(a=>rows22.find(x=>x.id===a[0])||analyse(a))
 let fav=x=>(tab22===0?Math.min(24,6*(weights[x.game]||0)):0)
 let metric=x=>sort==='score'?(x.score??-1)+fav(x):sort==='new'?x.publishedMs||0:sort==='rising'?+x.rising:+(x[sort]??-1)
 selected22=(tab22===5?saved:rows22).filter(x=>matches432(x)&&(tab22!==2||x.brief)&&(!days||x.publishedMs>=Date.now()-864e5*days)&&(sort!=='rising'||trend432(x)==='Sedang naik')&&[x.title,x.channel,x.game].join(' ').toLowerCase().includes(q)).sort((a,b)=>metric(b)-metric(a))
 hint22.textContent=selected22.length+' video · '+(tab22===0?tr('Dari minat lokal dan skor video','Local preferences and score'):tab22===2?tr('Kandidat ≤ 3 menit atau #Shorts','Candidates ≤ 3 min or #Shorts'):tab22===5?tr('Tersimpan di perangkat ini','Saved on this device'):tr('YouTube • koleksi Radar','YouTube Gaming • popular sample'))
 feed22.innerHTML=selected22.map((x,i)=>{
 let tag=x.live==='live'?'LIVE':fmtTime(x.duration),src='https://i.ytimg.com/vi/'+encodeURIComponent(x.id)+'/mqdefault.jpg'
 let cover=demo22?'<div class="artDemo a'+(x.raw[10]||0)+'"></div>':'<img loading=lazy referrerpolicy=no-referrer src="'+src+'" onerror="this.hidden=true" alt="">'
 return '<article class=video22><div class=shot22>'+(demo22?cover:'<a target=_blank rel=noopener href="https://youtu.be/'+encodeURIComponent(x.id)+'">'+cover+'</a>')+'<span class=score22 title="Viral Score">↗ '+(x.score??'—')+'</span>'+(tag?'<span class=dur22>'+tag+'</span>':'')+'<button aria-label="Saved" class="save22 '+(archive[x.id]?'marked':'')+'" onclick="save22('+i+')">'+icon(archive[x.id]?'bookmark-check':'bookmark')+'</button></div><div class=desc22><small>'+(trend432(x)==='Sedang naik'?'<b class=up>Rising • </b>':'')+esc(x.channel||x.game||'YouTube')+(x.publishedMs?' · '+day22(x.publishedMs):'')+'</small><h3 translate=no>'+esc(x.title)+'</h3><div class=counts><span>'+icon('eye')+shortNum(x.views)+'</span><span>'+icon('heart')+shortNum(x.likes)+'</span><span>'+icon('activity')+(x.rate===null?'—':(x.speed==null?'≈':'')+shortNum(x.rate)+'/h')+'</span></div><span class=trend432>'+category432(x)+' · '+trend432(x)+'</span>'+(!demo22&&!['live','upcoming'].includes(x.live)?'<button class=cut432 onclick="short432(&quot;https://youtu.be/&quot;+selected22['+i+'].id)">Buat Short & edit</button>':'')+'<div class=actions22><a target=_blank rel=noopener href="'+(demo22?'https://www.youtube.com/results?search_query='+encodeURIComponent(x.game):'https://youtu.be/'+encodeURIComponent(x.id))+'">'+icon('play')+tr('Tonton','Watch')+'</a><button onclick="inspire('+i+')">'+icon('sparkles')+tr('Buat ide','Get idea')+'</button></div><button style="margin-top:9px;justify-content:center" onclick="openDirect(demo22?&quot;DEMO&quot;:&quot;https://youtu.be/&quot;+selected22['+i+'].id)">Direct Studio ↗</button><button style="margin-top:6px;justify-content:center;color:#aeeaff" onclick="open25(demo22?&quot;DEMO&quot;:&quot;https://youtu.be/&quot;+selected22['+i+'].id)">Railway Cloud ↗</button></div></article>'
 }).join('')||'<div class="panel empty22">'+(tab22===5?tr('Ketuk ikon bookmark di thumbnail untuk menyimpan referensi.','Tap the bookmark to save a video.'):rows22.length?tr('Tidak ada kecocokan. Coba Semua waktu atau ubah filter.','No matches. Try All time or change the filter.'):tr('Data video belum tersedia. Cek Radar di GitHub Actions.','No videos yet. Check Radar in GitHub Actions.'))+'</div>'
 lucide.createIcons()
}
function learn22(x){if(x.game&&!demo22){weights[x.game]=(weights[x.game]||0)+1;store22('interests22',weights)}}
function save22(i){let x=selected22[i];if(archive[x.id])delete archive[x.id];else{archive[x.id]=x.raw;learn22(x)}if(!demo22)store22('cliporaSaved22',archive);showFeed()}
function inspire(i){
 let x=selected22[i],g=x.game||'Gaming',topic= /horror|horor|seram|scary/i.test(x.title)?0:/build|rumah|craft/i.test(x.title)?1:/kill|clutch|savage|lord/i.test(x.title)?2:3
 let h=tr(['Kamu lihat yang di belakang?','Dari nol jadi begini?','Tinggal satu kesempatan!','Tebak apa yang terjadi di akhir!'],['Did you see that behind me?','From zero to this?','Only one chance left!','Guess how this ends!'])[topic]
 let caption=h+' '+g+' • '+tr(['Putar ulang petunjuk yang terlewat.','Bandingkan awal dan hasil bangunanmu.','Ulangi detik penentu dari pertarunganmu.','Tunjukkan momen tak terduga dari rekamanmu.'],['Replay the clue you missed.','Compare the starting point and the final build.','Replay the decisive moment in your fight.','Show an unexpected moment from your recording.'])[topic]+' #'+g.replace(/[^a-z0-9]/gi,'')+' #Gaming'
 learn22(x);content.innerHTML='<div class=eyebrow>HOOK • '+esc(g)+'</div><h2>'+esc(h)+'</h2><p>'+esc(caption)+'</p><div class="row wrap"><button id=plan22>Planner</button><button class=primary id=make22>Studio</button></div>'
 $('plan22').onclick=()=>{idea.value=caption;modal.close();go(3);idea.scrollIntoView({block:'center'})};$('make22').onclick=()=>{hook.value=h;modal.close();go(1)};modal.showModal()
}
async function refreshRadar(){
 if(demo22){let now=Date.now(),date=h=>new Date(now-h*36e5).toISOString()
 snapshot={at:date(0),videos:[['A','Misi terakhir di kota blok • Roblox',2300000,'Block Studio',157000,56,date(18),'',[[date(12),920000],[date(6),1320000],[date(0),2300000]],'',1],['B','PUBG Mobile • Bertahan sampai zona terakhir',1100000,'Playground',40000,128,date(21),'',[[date(6),800000],[date(0),1100000]],'',2],['C','Neon Run • Kejar rekor lintasan malam',830000,'Arcade Lab',28900,320,date(52),'',[],'',3]],news:[]};update22();return}
 refresh22.disabled=true;online22=false;manual22=false
 let urls=location.hostname.endsWith('.github.io')?['radar.json']:['https://raw.githubusercontent.com/bayush13/clipora-ai/main/radar.json','radar.json']
 if(location.hostname.endsWith('.github.io'))urls.unshift('https://raw.githubusercontent.com/'+location.hostname.split('.')[0]+'/'+location.pathname.split('/')[1]+'/main/radar.json')
 for(let u of urls){try{let r=await fetch(u,{cache:'no-store',signal:AbortSignal.timeout(12000)});if(!r.ok)continue;let d=await r.json();if(!d.at||!Array.isArray(d.videos)||!Array.isArray(d.news))continue
 let cached=read22('cliporaRadar22',{})
 if(Date.parse(cached.at)>Date.parse(d.at)){snapshot=cached;continue}
 snapshot=d;online22=true;store22('cliporaRadar22',d);break}catch{}}
 refresh22.disabled=false;update22()
}
function manualOff(){key.value='';feed.textContent='';snapshot=read22('cliporaRadar22',{});refreshRadar()}
async function trends(){
 if(!key.value.trim())return feed.textContent=tr('Isi kunci khusus browser.','Enter a browser key.')
 try{let query=new URLSearchParams({part:'snippet,statistics,contentDetails',chart:'mostPopular',videoCategoryId:20,maxResults:50,key:key.value.trim()});if(region.value)query.set('regionCode',region.value)
 let response=await fetch('https://www.googleapis.com/youtube/v3/videos?'+query);if(!response.ok)throw Error()
 const payload=await response.json();manual22=true;snapshot={...read22('cliporaRadar22',{}),region:region.value||'Global',videoAt:new Date().toISOString(),videos:payload.items.map(x=>{let s=x.snippet,m=x.contentDetails.duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);return [x.id,s.title,x.statistics.viewCount,s.channelTitle,x.statistics.likeCount,m?3600*(+m[1]||0)+60*(+m[2]||0)+(+m[3]||0):null,s.publishedAt,'',[],s.liveBroadcastContent,0,s.categoryId]})};key.value='';update22();changeTab(1);go(2)}catch{feed.textContent=tr('Cek kunci, kuota dan izin YouTube.','Check key, quota and YouTube access.')}}
speed22.setAttribute('aria-label','RGB speed')
guide22.textContent=tr('Viral Score 0–100 adalah perkiraan CLIPORA dari views (40), laju views (40) dan rasio likes (20). Data yang hilang tidak menambah poin. ≈ memakai rata-rata sejak terbit, lalu diganti selisih dua pembaruan. Rising berarti laju naik minimal 15% dalam tiga sampel. Filter waktu berdasarkan tanggal upload dalam daftar populer terbaru. Shorts hanya kandidat. For You belajar dari bookmark dan ide di perangkat ini. Refresh mengambil file terbaru dari GitHub.','Score uses views (40), velocity (40) and like rate (20). Missing data earns no points. ≈ is a lifetime average. Rising requires 15% faster growth over three samples. Filters use upload dates in the current popular list. Shorts are candidates. For You learns locally from bookmarks and ideas.')
if(demo22)archive={}
update22();refreshRadar()
setInterval(()=>{if(!document.hidden&&!manual22&&!busy&&!demo22)refreshRadar()},1800000)
