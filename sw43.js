const CACHE='clipora-shell-452'
const files='index.html aruna452.webp creative452.js creative452.css mask452.js theme451.js suite451.css pearl451.css vista451.webp tools451.webp scan451.js audio451.js auto45.html auto45.css auto45.js media45.js asr45.js face45.js planner45.js yunet45.bin desk44.js premium44.css tools44.webp oyen44.webp design44.html design44.css design44.js sprint44.webp canva44.js subtitle44.html studio40.html inter.woff2 aurora43.jpg app192.png app512.png clipora.webmanifest icons.js zip.js upgrade.js app.js studio.js discover.js language.js direct24.js cloud25.js create3.js turbo31.js plus.css rgb.css radar.css obsidian43.css assistant43.js model40.js cast43.js oyen42.js studio40.js demo41.json oyen40.jpg obsidian.png hero.jpg covers.png'.split(' ')
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(files))))
self.addEventListener('activate',e=>e.waitUntil(Promise.all(['clipora-shell-43.1','clipora-shell-44','clipora-shell-45','clipora-shell-451'].map(name=>caches.delete(name)))))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return
 const file=u.pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html'
 if(!files.includes(file))return
 e.respondWith(fetch(e.request).then(async r=>{
  if(r.ok&&!r.redirected&&r.status===200){
   const c=await caches.open(CACHE);await c.put(file,r.clone()).catch(()=>{})
  }
  return r
 }).catch(async()=>await (await caches.open(CACHE)).match(file)||Response.error()))
})
