'use strict';
(()=>{
 const studio=!!document.getElementById('screen'),get=id=>document.getElementById(id)
 document.body.insertAdjacentHTML('beforeend',`
 <button id="orb43" aria-label="CLIPORA Assistant" title="CLIPORA Assistant">✦</button>
 <dialog id="assistant43"><button id="close43" aria-label="Tutup">×</button>
 <small>CLIPORA　/　4.5.2</small><h2>CLIPORA Assistant</h2>
 <p>Perintah teks diproses di perangkat. Ketuk contoh untuk menjalankannya.</p>
 <div id="examples43"></div>
 <form id="ask43"><input id="text43" autocomplete="off" maxlength="100" placeholder="Ketik perintah…" aria-label="Perintah"><button>Kirim</button></form>
 <div role="status" id="reply43"></div>
 <details><summary>Suara, RGB & pemasangan</summary>
 <p>Dikte dapat mengirim audio ke layanan browser dan memerlukan internet. Periksa teks sebelum mengirim.</p>
 <button id="mic43">Dikte</button>
 <button id="rgb43"></button><button id="install43">Pasang aplikasi</button></details></dialog>`)
 const dialog=get('assistant43'),response=get('reply43'),input=get('text43')
 const say=s=>response.textContent=s
 const map={'buka studio':'','buka karakter':'#cast','buka animasi':'#edit'}
 const pages={'buka radar':2,'buka planner':3,'buka proyek':4,'buka editor':1}
 function send(text){
  const cmd=text.trim().toLowerCase().replace(/[.!?]+$/,'').replace(/\s+/g,' ')
  if(cmd==='auto edit'||cmd==='buka auto edit'){location.href='auto45.html?v=451';return}
  if(cmd==='buka desain'){location.href='design44.html?v=452#ai';return}
  if(cmd==='buka subtitle'){location.href='subtitle44.html';return}
  if(!studio&&Object.hasOwn(map,cmd)){location.href='studio40.html?v=43'+map[cmd];return}
  if(!studio&&Object.hasOwn(pages,cmd)){dialog.close();go(pages[cmd]);return}
  if(!studio){say('Buka Studio untuk perintah animasi dan audio.');return}
  const msg=window.studio43(cmd)
  if(!msg)dialog.close();else say(msg)
 }
 for(const text of studio?['Buka karakter','Tambah Oyen','Tambah manusia','Tambah robot','Pembicara Nara','Gerak melambai','Latar malam','Adegan 2','Subtitle aktif','Musik 20%','Episode baru','Putar']:['buka auto edit','buka desain','buka subtitle',...Object.keys(map),...Object.keys(pages)]){
  const b=document.createElement('button');b.textContent=text;b.onclick=()=>send(text);get('examples43').append(b)
 }
 get('orb43').onclick=()=>{say('');dialog.showModal();get('close43').focus()}
 get('close43').onclick=()=>dialog.close()
 get('ask43').onsubmit=e=>{e.preventDefault();send(input.value)}
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition
 let rec
 get('mic43').onclick=()=>{
  if(!Recognition)return say('Dikte tidak didukung di browser ini.')
  rec?.abort();rec=new Recognition();rec.lang='id-ID'
  rec.onresult=e=>{input.value=e.results[0][0].transcript;say('Periksa perintah lalu tekan Kirim.')}
  rec.onerror=()=>say('Dikte gagal. Ketik perintah secara manual.')
  rec.start();say('Mendengarkan…')
 }
 dialog.onclose=()=>rec?.abort()
 function rgb(){
  document.body.classList.toggle('still43',localStorage.stop43==='1')
  get('rgb43').textContent=localStorage.stop43==='1'?'Aktifkan RGB':'Jeda RGB'
 }
 rgb();get('rgb43').onclick=()=>{localStorage.stop43=localStorage.stop43==='1'?'0':'1';rgb()}
 let install
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e})
 get('install43').onclick=async()=>{
  if(!install)return say('Jika tersedia, buka menu Chrome → Tambahkan ke layar utama atau Safari → Bagikan → Tambah ke Layar Utama.')
  await install.prompt();install=null
 }
 if('serviceWorker' in navigator&&isSecureContext)navigator.serviceWorker.register('./sw43.js').catch(()=>say('Mode offline tidak tersedia.'))
 window.lucide?.createIcons()
})()
