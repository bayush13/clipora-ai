/* Selection stays inside this local dialog. White edits, black preserves. */
(() => {
  'use strict'
  const icon = path => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'
  const brush = icon('M10 12 19 3a2 2 0 0 1 3 3l-9 9M13 15c0 6-6 6-11 6 2-2 2.5-3 3-6a4.2 4.2 0 0 1 8 0Z')
  const template = document.createElement('template')
  template.innerHTML = `<style>
  :host{--paper:#161622;--ink:#f9f9ff;--line:#39384e;--hint:#bfbcd5;--slot:#232331;--accent:#bcafff;--tone:#372962;--track:#a78afa;color-scheme:dark}
  :host([light]){--paper:white;--ink:#17192d;--line:#dedff0;--hint:#535b72;--slot:#f6f7fb;--accent:#5034c7;--tone:#efebff;--track:#6246eb;color-scheme:light}
  *{box-sizing:border-box}
  dialog{font:14px/1.4 Inter,system-ui,sans-serif;background:var(--paper);color:var(--ink);border:1px solid var(--line);padding:0;width:min(918px,96vw);max-width:none;max-height:96vh;max-height:96dvh;overflow:auto;overscroll-behavior:contain;border-radius:22px;box-shadow:0 26px 100px #17162e40;scrollbar-width:thin}
  dialog::backdrop{background:#0a082294;backdrop-filter:blur(6px)}
  header,footer,.row,button,label,.bar{display:flex;align-items:center;gap:9px}
  header,footer{padding:13px 18px}
  header{border-bottom:1px solid var(--line)}
  footer{border-top:1px solid var(--line);justify-content:flex-end;padding-bottom:max(13px,env(safe-area-inset-bottom))}
  h2{font-size:19px;letter-spacing:-.5px;margin:0}
  svg{width:18px;height:18px;flex:none}
  .badge{display:grid;place-items:center;background:var(--tone);color:var(--accent);width:38px;height:38px;border-radius:12px}
  button{font:inherit;cursor:pointer;font-size:13px;font-weight:650;color:inherit;border:1px solid var(--line);border-radius:11px;background:var(--paper);justify-content:center;min-height:43px;padding:9px 12px;white-space:nowrap}
  button:disabled{opacity:.45;cursor:default}
  button:enabled:hover,button[aria-pressed=true]{color:var(--accent);background:var(--tone);border-color:#927be0}
  button:focus-visible,input:focus-visible,canvas:focus-visible{outline:3px solid #9674fa;outline-offset:1px}
  #close{margin-left:auto;width:43px}
  #apply{background:linear-gradient(116deg,#7a3ddf,#5141db);border-color:transparent;color:white;padding-inline:18px}
  #apply:enabled:hover{filter:brightness(1.1)}
  main{display:grid;grid-template-columns:minmax(0,1fr) 258px}
  #stage{display:grid;place-items:center;min-width:0;height:clamp(300px,61vh,588px);height:clamp(300px,61dvh,588px);background:radial-gradient(#9f8cdc33 .9px,transparent 1px) center/16px 16px,#10101b;overflow:hidden}
  :host([light]) #stage{background:radial-gradient(#a7a5c955 .9px,transparent 1px) center/16px 16px,#eff0fa}
  #frame{position:relative;box-shadow:0 4px 25px #10112e36;background:#000;isolation:isolate;user-select:none;-webkit-user-select:none}
  #frame img,canvas{position:absolute;inset:0;display:block;width:100%;height:100%;touch-action:none}
  #frame img{pointer-events:none}
  canvas{opacity:.66;cursor:none;-webkit-touch-callout:none}
  #frame.binary img{opacity:0}
  #frame.binary canvas{opacity:1;filter:brightness(0) invert(1)}
  #tip{position:absolute;pointer-events:none;border-radius:100%;border:1.5px solid white;box-shadow:0 0 0 1px #1e123f,0 0 0 1px #1e123f inset;background:#a17fff44;transform:translate(-50%,-50%)}
  #tip.erase{border-style:dashed;background:#ffffff1f}
  aside{padding:20px;display:flex;flex-direction:column;gap:18px;justify-content:center}
  .row>*{flex:1;min-width:0}
  .bar button{flex:1;padding-inline:8px}
  .bar #clear{flex:2}
  label{justify-content:space-between;font-size:13px;font-weight:600}
  output{font-weight:700;font-variant-numeric:tabular-nums;color:var(--accent)}
  input{width:100%;cursor:pointer;accent-color:var(--track);margin:4px 0 0;height:28px;display:block}
  p,small{margin:0;color:var(--hint);font-size:13px}
  p{display:flex;align-items:flex-start;gap:8px;line-height:1.5;min-height:3em}
  p:before{content:"";flex:none;width:10px;height:10px;border-radius:50%;background:#9951ff;box-shadow:0 0 0 3px #9359fa24;margin:5px 1px 0 3px}
  .binaryText:before{background:linear-gradient(90deg,#fff 50%,#12121e 50%);outline:1px solid var(--hint)}
  #amount{font-variant-numeric:tabular-nums;margin-right:auto;font-size:12px}
  #preview{background:var(--slot)}
  #preview[aria-pressed=true]{background:var(--tone)}
  @media(max-width:690px) and (orientation:portrait),(max-width:554px){
    dialog{width:96vw;border-radius:18px}
    header,footer{padding:9px 12px;gap:7px}
    h2{font-size:17px}
    small, #amount{font-size:11px}
    .badge{width:34px;height:34px}
    main{display:block}
    #stage{height:clamp(148px,calc(96vh - 330px),92vw);height:clamp(148px,calc(96dvh - 330px),92vw)}
    aside{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding:11px 12px}
    aside>div:first-child,aside .size,aside p{grid-column:1/-1}
    button{font-size:12px;padding:8px 10px;gap:6px}
    .bar{gap:5px}
    .bar button{padding:6px;min-width:35px}
    .bar #clear{font-size:0;gap:0;flex:1}
    .size{display:flex;align-items:center;gap:12px}
    label{white-space:nowrap;font-size:12px}
    input{margin:0;min-width:0}
    p{font-size:12px;min-height:3em}
    #preview{padding-inline:4px}
    #apply{padding-inline:12px}
    footer{padding-bottom:max(9px,env(safe-area-inset-bottom))}
  }
  @media(min-width:555px) and (max-height:555px) and (orientation:landscape){
    dialog{width:98vw;border-radius:15px}
    main{grid-template-columns:minmax(0,1fr) 244px}
    header,footer{padding:5px 10px}
    h2{font-size:16px}
    #stage,aside{height:max(148px,calc(96dvh - 110px))}
    aside{gap:7px;padding:10px;justify-content:flex-start;overflow:auto}
    input{margin:0}
    button{min-height:39px}
    p{font-size:12px}
  }
  </style>
  <dialog aria-labelledby="title" aria-describedby="help">
    <header><span class="badge">${brush}</span><div><h2 id="title">Tandai objek</h2><small id="dims"></small></div>
      <button id="close" aria-label="Tutup tanpa menyimpan">${icon('M6 6l12 12M18 6 6 18')}</button>
    </header>
    <main>
      <div id="stage"><div id="frame">
        <canvas id="paint" tabindex="0" aria-label="Kanvas seleksi. Gunakan panah untuk bergerak dan spasi untuk menandai."></canvas>
        <div id="tip" hidden></div>
      </div></div>
      <aside>
        <div class="row" role="group" aria-label="Alat">
          <button id="brush" aria-pressed="true" autofocus>${brush}Kuas</button>
          <button id="erase" aria-pressed="false">${icon('M4 16 14 4a2 2 0 0 1 3 0l4 4a2 2 0 0 1 0 3L12 21H8l-4-4Z M9 10l7 7M11 21h10')}Hapus</button>
        </div>
        <div class="size"><label for="size">Ukuran kuas <output id="diameter" for="size"></output></label><input id="size" type="range" min="2" step="1"></div>
        <div class="bar">
          <button id="undo" title="Urungkan" aria-label="Urungkan">${icon('M3 10h12a6 6 0 0 1 0 12h-2M3 10l6-6M3 10l6 6')}</button>
          <button id="redo" title="Ulangi" aria-label="Ulangi">${icon('M21 10H9a6 6 0 0 0 0 12h2M21 10l-6-6M21 10l-6 6')}</button>
          <button id="clear" title="Bersihkan area" aria-label="Bersihkan area">${icon('M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7')}Bersihkan</button>
        </div>
        <button id="preview" aria-pressed="false">${icon('M2 12Q12-3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0')}<span>Lihat masker</span></button>
        <p id="help" aria-live="polite"></p>
      </aside>
    </main>
    <footer><small id="amount" role="status"></small><button id="cancel">Batal</button><button id="apply">Pakai area</button></footer>
  </dialog>`

  async function read(url) {
    if (typeof url !== 'string' || !/^data:image\/(png|jpe?g|webp);base64,/i.test(url))
      throw Error('Gunakan foto PNG, JPG atau WebP.')
    const image = new Image()
    image.src = url
    image.alt = ''
    try { await image.decode() } catch { throw Error('Gambar tidak bisa dibaca. Pilih ulang foto.') }
    return image
  }

  let opened = false
  async function edit(sourceDataURL, previousMaskDataURL = null) {
    if (opened) throw Error('Selesaikan pemilihan objek yang sedang terbuka.')
    opened = true
    const host = document.createElement('div')
    host.id = 'mask452'
    let resize
    try {
      const src = await read(sourceDataURL)
      const w = src.naturalWidth, h = src.naturalHeight
      if (!w || !h || w*h > 4194304 || Math.max(w,h)>4096) throw Error('Kecilkan foto hingga maksimal 4 megapiksel.')
      const prior = previousMaskDataURL ? await read(previousMaskDataURL) : null
      if (prior && (prior.naturalWidth !== w || prior.naturalHeight !== h))
        throw Error('Ukuran masker berbeda dari foto. Buat seleksi baru.')
      const root = host.attachShadow({mode:'open'})
      root.append(template.content.cloneNode(true))
      const el = id => root.getElementById(id)
      const dialog = root.querySelector('dialog')
      const frame = el('frame'), stage = el('stage'), tip = el('tip'), canvas = el('paint')
      const size = el('size')
      host.toggleAttribute('light', document.documentElement.dataset.theme === 'light')
      frame.prepend(src)
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d', {willReadFrequently:true})
      if (!ctx) throw Error('Kanvas tidak tersedia pada peramban ini.')
      const short = Math.min(w,h)
      size.max = Math.max(3,Math.round(short*.48))
      size.value = Math.max(2,Math.round(short*.1))
      el('dims').textContent = w + ' × ' + h + ' px · Pilihan lokal'

      // Snapshot 1 bit per source pixel. 24 undo steps use ~3 MiB at 1024².
      const history = []
      let index = -1, erasing = false, drawing = null, selected = 0
      const point = {x:w/2,y:h/2}
      function controls() {
        el('undo').disabled = index <= 0
        el('redo').disabled = index >= history.length-1
        el('clear').disabled = el('apply').disabled = !selected
        const percent = selected*100/(w*h)
        el('amount').textContent = !selected ? 'Belum dipilih' :
          (percent < .1 ? '<0,1' : percent.toLocaleString('id-ID',{maximumFractionDigits:1})) + '% dipilih'
      }
      function drawSnapshot(binary = false) {
        const bits = history[index].bits, frameData = ctx.createImageData(w,h), px = frameData.data
        for (let i=0, j=0; i<w*h; i++, j+=4) {
          const on = bits[i>>3] & (1 << (i&7))
          if (binary) {
            px[j] = px[j+1] = px[j+2] = on ? 255 : 0
            px[j+3] = 255
          } else if (on) {
            px[j] = 149; px[j+1] = 62; px[j+2] = 255; px[j+3] = 255
          }
        }
        ctx.putImageData(frameData,0,0)
        selected = history[index].count
        controls()
      }
      function commit(importing = false) {
        const px = ctx.getImageData(0,0,w,h).data
        const bits = new Uint8Array(Math.ceil(w*h/8))
        let count = 0
        for (let i=0,j=0; i<w*h; i++,j+=4) {
          if (px[j+3] < 128 || (importing && px[j] < 128)) continue
          bits[i>>3] |= 1 << (i&7)
          count++
        }
        if (index < 0 || count !== selected || bits.some((v,k) => v !== history[index].bits[k])) {
          history.splice(index+1)
          history.push({bits,count})
          if (history.length > 25) history.shift()
          index = history.length-1
        }
        drawSnapshot()
      }
      if (prior) ctx.drawImage(prior,0,0,w,h)
      commit(!!prior)
      function shift(n) {
        if (drawing || !history[index+n]) return
        index += n
        drawSnapshot()
      }
      el('undo').onclick = () => shift(-1)
      el('redo').onclick = () => shift(1)
      el('clear').onclick = () => {
        if (drawing) return
        ctx.clearRect(0,0,w,h)
        commit()
      }
      function describe() {
        const binary = frame.classList.contains('binary')
        el('help').textContent = binary ? 'Putih untuk diubah. Hitam untuk dipertahankan.' :
          erasing ? 'Usap bagian ungu yang ingin dikeluarkan dari pilihan.' :
          'Sapukan kuas pada objek. Bagian ungu akan dipilih untuk diedit.'
        el('help').classList.toggle('binaryText', binary)
        el('preview').setAttribute('aria-pressed', String(binary))
        el('preview').querySelector('span').textContent = binary ? 'Lihat foto' : 'Lihat masker'
        el('brush').setAttribute('aria-pressed',String(!erasing))
        el('erase').setAttribute('aria-pressed',String(erasing))
        tip.classList.toggle('erase',erasing)
      }
      el('preview').onclick = () => {frame.classList.toggle('binary');describe()}
      el('brush').onclick = () => {erasing = false; describe()}
      el('erase').onclick = () => {erasing = true; describe()}
      describe()
      function cursor() {
        tip.style.width = tip.style.height = Math.max(3, size.value*canvas.clientWidth/w) + 'px'
        tip.style.left = point.x/w*100 + '%'
        tip.style.top = point.y/h*100 + '%'
        el('diameter').textContent = size.value + ' px'
      }
      function fit() {
        const scale = Math.min((stage.clientWidth - 18)/w, (stage.clientHeight - 18)/h)
        frame.style.width = Math.max(1,w*scale) + 'px'
        frame.style.height = Math.max(1,h*scale) + 'px'
        cursor()
      }
      resize = new ResizeObserver(fit)
      size.oninput = cursor
      function position(event) {
        const rect = canvas.getBoundingClientRect()
        point.x = Math.max(0,Math.min(w,(event.clientX-rect.left)*w/rect.width))
        point.y = Math.max(0,Math.min(h,(event.clientY-rect.top)*h/rect.height))
        tip.hidden = false
        cursor()
      }
      function paint(start = false) {
        ctx.beginPath()
        if (start) {
          ctx.arc(point.x,point.y,ctx.lineWidth/2,0,Math.PI*2)
          ctx.fill()
        } else {
          ctx.moveTo(drawing.x,drawing.y)
          ctx.lineTo(point.x,point.y)
          ctx.stroke()
        }
        drawing.x = point.x
        drawing.y = point.y
      }
      function begin(id) {
        drawing = {id}
        ctx.globalCompositeOperation = erasing ? 'destination-out' : 'source-over'
        ctx.lineCap = 'round'
        ctx.lineWidth = Number(size.value)
        ctx.strokeStyle = ctx.fillStyle = '#953eff'
        paint(true)
      }
      canvas.onpointerdown = e => {
        if (drawing || !e.isPrimary || e.button !== 0) return
        e.preventDefault()
        canvas.setPointerCapture(e.pointerId)
        position(e)
        begin(e.pointerId)
      }
      canvas.onpointermove = e => {
        if (!e.isPrimary || (drawing && drawing.id !== e.pointerId)) return
        position(e)
        if (drawing) paint()
      }
      canvas.onpointerup = e => {
        if (drawing?.id !== e.pointerId) return
        position(e)
        paint()
        drawing = null
        tip.hidden = e.pointerType !== 'mouse' || !canvas.matches(':hover')
        commit()
      }
      canvas.onlostpointercapture = canvas.onpointercancel = e => {
        if (drawing?.id !== e.pointerId) return
        drawing = null
        tip.hidden = true
        drawSnapshot()
      }
      canvas.onpointerleave = canvas.onblur = () => {if (!drawing) tip.hidden = true}
      canvas.onfocus = () => {tip.hidden=false; cursor()}
      canvas.oncontextmenu = e => e.preventDefault()
      dialog.onkeydown = e => {
        e.stopPropagation()
        const key = e.key.toLowerCase()
        if ((e.ctrlKey || e.metaKey) && ['z','y','s'].includes(key)) {
          e.preventDefault()
          if (key !== 's') shift(e.shiftKey || key === 'y' ? 1 : -1)
        }
        if (e.target !== canvas || drawing) return
        const step = e.shiftKey ? 1 : Math.max(1,Math.round(size.value/3))
        const move = {arrowleft:[-step,0],arrowright:[step,0],arrowup:[0,-step],arrowdown:[0,step]}[key]
        if (move) {
          e.preventDefault()
          point.x = Math.max(0,Math.min(w,point.x + move[0]))
          point.y = Math.max(0,Math.min(h,point.y + move[1]))
          cursor()
        } else if (key === ' ') {
          e.preventDefault()
          if (!e.repeat) {begin('keyboard'); drawing=null; commit()}
        }
      }

      document.body.append(host)
      let output = null
      await new Promise((resolve,reject) => {
        dialog.onclose = resolve
        el('cancel').onclick = el('close').onclick = () => dialog.close()
        el('apply').onclick = () => {
          if (drawing || !selected) return
          try {
            drawSnapshot(true)
            output = canvas.toDataURL('image/png')
            if (!output.startsWith('data:image/png;base64,')) throw Error()
            dialog.close()
          } catch {
            dialog.close()
            reject(Error('Gagal menyimpan masker. Coba ukuran gambar lebih kecil.'))
          }
        }
        dialog.showModal()
        fit()
        resize.observe(stage)
      })
      return output
    } finally {
      resize?.disconnect()
      host.remove()
      opened = false
    }
  }
  window.Mask452 = Object.freeze({edit})
})()
