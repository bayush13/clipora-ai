;(()=>{
 const root=document.documentElement, key='clipora.theme451'
 function set(value){
  const light=value!=='dark'
  root.dataset.theme=light?'light':'dark'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',light?'#ffffff':'#0c0d15')
  const button=document.getElementById('theme451')
  if(!button)return
  button.setAttribute('aria-label',button.title=light?'Beralih ke Obsidian':'Beralih ke tema putih')
  button.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(light?'<path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/>':'<circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/>')+'</svg>'
 }
 const read=()=>{try{return localStorage.getItem(key)}catch{return null}}
 set(read())
 document.addEventListener('DOMContentLoaded',()=>{
  set(read())
  document.getElementById('theme451')?.addEventListener('click',()=>{
   const theme=root.dataset.theme==='dark'?'light':'dark'
   try{localStorage.setItem(key,theme)}catch{}
   set(theme)
  })
 })
 addEventListener('pageshow',()=>set(read()))
 addEventListener('storage',e=>{if(e.key===key)set(e.newValue)})
})()
