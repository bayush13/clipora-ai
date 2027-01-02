/* CLIPORA V4.5. No model requests on page load. Call only after opt-in.
   The same script runs in a dedicated, disposable, single-threaded worker. */
;(() => {
  'use strict'
  const RATE = 16000
  if (typeof document !== 'undefined') {
    const url = document.currentScript?.src || new URL('asr45.js', document.baseURI).href
    let busy = false
    const abort = () => new DOMException('Transkripsi dibatalkan.', 'AbortError')

    // Split long clips near the quietest 80 ms, instead of cutting at rigid intervals.
    function cut(samples, start) {
      const left = samples.length - start
      if (left <= RATE * 30) return samples.length
      // Reserve at least ten seconds for the tail. Very short tail chunks invite repetitions.
      const limit = Math.min(start + RATE * 28, samples.length - RATE * 10)
      let end = limit, min = Infinity
      for (let i = limit - RATE * 5; i < limit; i += 640) {
        let energy = 0
        for (let j = i - 640; j < i + 640; j++) energy += samples[j] ** 2
        if (energy < min) { min = energy; end = i }
      }
      return end
    }

    async function transcribe(samples, {language = 'id', quality = 'tiny', progress, signal} = {}) {
      if (signal?.aborted) throw abort()
      if (!['tiny','base'].includes(quality)) throw Error('Pilih model Whisper Tiny atau Base.')
      if (!(samples instanceof Float32Array) || samples.length < 1600 || samples.length > RATE * 600)
        throw Error('Gunakan audio mono 16 kHz berdurasi 0,1 detik hingga 10 menit.')
      if (!self.isSecureContext || !self.Worker || !self.WebAssembly || !self.crypto?.subtle)
        throw Error('Whisper lokal memerlukan HTTPS dan peramban modern dengan WebAssembly.')
      if (busy) throw Error('Transkripsi lokal masih berjalan. Tunggu atau batalkan dahulu.')
      // AAC containers can add a few milliseconds of encoder padding after a full clip.
      if (samples.length > RATE * 30 && samples.length < RATE * 30.08) samples = samples.subarray(0, RATE * 30)
      const worker = new Worker(url)
      busy = true
      return new Promise((resolve, reject) => {
        let start = 0, end = 0, watch, done = false
        const rows = []
        const cancel = () => finish(abort())
        function finish(error) {
          if (done) return
          done = true
          clearTimeout(watch)
          signal?.removeEventListener('abort', cancel)
          worker.terminate()
          busy = false
          if (error) reject(error)
          else resolve(rows)
        }
        function heartbeat() {
          clearTimeout(watch)
          watch = setTimeout(() => finish(Error('Whisper tidak merespons. Coba klip lebih pendek atau tutup tab lain.')), 240000)
        }
        function notify(text) {
          try { progress?.(text) } catch { /* A progress widget may have been removed. */ }
        }
        function next() {
          if (start >= samples.length) return finish()
          end = cut(samples, start)
          const segment = samples.slice(start, end)
          notify('Whisper lokal · detik ' + Math.floor(start / RATE) + '–' + Math.ceil(end / RATE) + ' dari ' + Math.ceil(samples.length / RATE))
          if (!done) worker.postMessage({segment, language}, [segment.buffer])
        }
        worker.onmessage = ({data}) => {
          if (done) return
          heartbeat()
          try {
            if (data.error) return finish(Error(data.error))
            if (data.progress) return notify(data.progress)
            if (data.rows) {
              for (const row of data.rows) {
                rows.push({start: row.start + start / RATE, end: row.end + start / RATE, text: row.text})
              }
              start = end
            }
            next()
          } catch (e) { finish(e) }
        }
        worker.onerror = worker.onmessageerror = () => finish(Error('Whisper tidak bisa dimuat. Cek koneksi, dukungan peramban dan memori.'))
        signal?.addEventListener('abort', cancel, {once: true})
        heartbeat()
        notify('Menyiapkan Whisper ' + (quality === 'base' ? 'Base' : 'Tiny') + ' di perangkat…')
        if (!done) worker.postMessage({init: true, quality})
      })
    }
    window.ASR45 = Object.freeze({transcribe})
    return
  }

  let hf
  const revisions = {tiny:'ff4177021cc41f7db950912b73ea4fdf7d01d8e7', base:'27a07b4b52b3a4c5886134bb4320e93e1a4bbc7c'}
  const cdn = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/'
  // SHA-256 of the uncompressed files, checked for every load, including cache hits.
  const assets = {
    "transformers.min.js": [888173, "aa5002b70e789798da263f5f99c62bd3e8fcd0c119258a493c40c180648365fa"],
    "ort-wasm-simd-threaded.jsep.mjs": [44484, "08fb86ec433c78bfb032c5d84a68b8e8e5a8d81268fa39e24314179a5767a5b9"],
    "ort-wasm-simd-threaded.jsep.wasm": [21596019, "c46655e8a94afc45338d4cb2b840475f88e5012d524509916e505079c00bfa39"],
    "onnx/decoder_model_merged_quantized.onnx": [30719241, "25e807a962b6349356d0ea5d0dfe530b7e5bf0e2a484aeca0359d03143faddd3"],
    "onnx/encoder_model_quantized.onnx": [10124990, "2af4a414ca47aa30f61246017e5fe82b0a8d229281d1255ba666a2a7f6b84d19"],
    "config.json": [2243, "46aeea0a406afbeb563fc8e59ca10609203df4299af6a83f73752fef369efd2d"],
    "generation_config.json": [3772, "f5c67e5a4f7102f8cb4d058bc95da276bbc19eeec997267c3bb0f25ef68facd1"],
    "preprocessor_config.json": [339, "a6a76d28c93edb273669eb9e0b0636a2bddbb1272c3261e47b7ca6dfdbac1b8d"],
    "tokenizer.json": [2480466, "27fc476bfe7f17299480be2273fc0608e4d5a99aba2ab5dec5374b4482d1a566"],
    "tokenizer_config.json": [282683, "2a4c4281cf9f51ac6ccc406fdc711a087afe6530f671fa7b80953edc498275ce"]
  }
  const get = self.fetch.bind(self)
  let cache, downloaded = 0, transcriber
  const report = progress => postMessage({progress})
  function fail(message) { throw Object.assign(Error(message), {userFacing: true}) }

  async function verified(res, name) {
    const [size, hash] = assets[name]
    const data = new Uint8Array(size)
    const reader = res.body.getReader()
    let n = 0
    while (true) {
      const {done, value} = await reader.read()
      if (done) break
      if (n + value.length > size) {
        await reader.cancel()
        return null
      }
      data.set(value, n)
      n += value.length
    }
    if (n !== size) return null
    const digest = await crypto.subtle.digest('SHA-256', data)
    return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('') === hash ? data : null
  }
  async function load(name, runtime = false) {
    const url = (runtime ? cdn : hf) + name
    if (cache) {
      try {
        const res = await cache.match(url)
        const data = res && await verified(res, name)
        if (data) return data
      } catch { /* Cache may be unavailable or evicted. */ }
    }
    report('Mengunduh Whisper · ' + (downloaded / 1e6).toFixed(1) + ' MB diterima…')
    let data
    try {
      const res = await get(url, {credentials:'omit', referrerPolicy:'no-referrer', signal:AbortSignal.timeout(150000)})
      if (!res.ok) throw Error()
      data = await verified(res, name)
    } catch {
      fail('Unduhan Whisper gagal. Periksa internet dan izin akses ke jsDelivr serta Hugging Face.')
    }
    if (!data) fail('Berkas Whisper tidak cocok atau tidak lengkap. Coba lagi setelah memeriksa koneksi.')
    downloaded += data.byteLength
    report('Whisper · ' + (downloaded / 1e6).toFixed(1) + ' MB diterima…')
    if (cache) {
      try { await cache.put(url, new Response(data)) }
      catch { report('Ruang cache terbatas. Sebagian model perlu diunduh ulang nanti.') }
    }
    return data
  }
  async function init(quality) {
    const model = 'onnx-community/whisper-' + quality
    const revision = revisions[quality]
    hf = 'https://huggingface.co/' + model + '/resolve/' + revision + '/'
    if (quality === 'base') Object.assign(assets, {
      "onnx/decoder_model_merged_quantized.onnx": [53693315, "fa3ef9902734ce5ae6f9ef2bdb2ba9a6c4b5785b09f4f420ce036573dc9d090b"],
      "onnx/encoder_model_fp16.onnx": [41332612, "ffba51b20185377c1b89362b1128148d0132de936a32b200af973da2a11a5369"],
      "config.json": [2243, "f4d0608f7d918166da7edb3e188de5ef1bfe70d9802e785d271fd88111e9cf4b"],
      "generation_config.json": [3832, "61070cf8de25b1e9256e8e102ded49d8d24a8369ed36ef84fdf21549e68125a0"],
      "preprocessor_config.json": [339, "a6a76d28c93edb273669eb9e0b0636a2bddbb1272c3261e47b7ca6dfdbac1b8d"],
      "tokenizer.json": [2480466, "27fc476bfe7f17299480be2273fc0608e4d5a99aba2ab5dec5374b4482d1a566"],
      "tokenizer_config.json": [282682, "2e036e4dbacfdeb7242c7d4ec4149f4a16e86026048f94d1637e3a8ee9c6a573"]
    })
    try { cache = await caches.open('clipora-whisper-45') } catch {}
    // The inference library can fetch only known model files, without caller-supplied data.
    let wasmUrl
    const pending = new Map()
    self.fetch = async resource => {
      const url = String(resource.url || resource)
      if (url === wasmUrl) return get(url)
      const name = url.startsWith(hf) ? url.slice(hf.length) : ''
      if (!Object.hasOwn(assets, name)) return new Response(null, {status:404})
      // Tokenizer and processor can request the same file concurrently.
      if (!pending.has(name)) pending.set(name, load(name).finally(() => pending.delete(name)))
      const bytes = await pending.get(name)
      return new Response(bytes, {headers:{'Content-Length':String(bytes.byteLength)}})
    }
    const script = bytes => URL.createObjectURL(new Blob([bytes], {type:'text/javascript'}))
    const module = await import(script(await load('transformers.min.js', true)))
    const env = module.env
    env.allowLocalModels = false
    env.useBrowserCache = false
    const wasm = env.backends.onnx.wasm
    wasm.numThreads = 1
    wasm.proxy = false
    const mjs = script(await load('ort-wasm-simd-threaded.jsep.mjs', true))
    const binary = await load('ort-wasm-simd-threaded.jsep.wasm', true)
    wasmUrl = URL.createObjectURL(new Blob([binary], {type:'application/wasm'}))
    wasm.wasmPaths = {mjs, wasm:wasmUrl}
    report('Menyiapkan model bahasa…')
    transcriber = await module.pipeline('automatic-speech-recognition', model, {
      revision, device:'wasm', dtype:quality === 'base' ? {encoder_model:'fp16',decoder_model_merged:'q8'} : 'q8'
    })
    URL.revokeObjectURL(wasmUrl)
    URL.revokeObjectURL(mjs)
    postMessage({ready:true})
  }

  // Tiny may hallucinate variations on a single sentence in noisy game audio.
  // Retry with fresh context once. Never silently accept a persistent loop.
  function repetitive(rows) {
    if (rows.length < 5) return false
    const counts = new Map()
    for (const row of rows) {
      const prefix = row.text.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).slice(0, 2).join(' ')
      if (!prefix) continue
      counts.set(prefix, (counts.get(prefix) || 0) + 1)
    }
    return Math.max(...counts.values()) >= Math.max(5, rows.length * .65)
  }
  async function recognize(segment, language, retry = true) {
    const rows = [], duration = segment.length / RATE
    let peak = 0
    for (const sample of segment) peak = Math.max(peak, Math.abs(sample))
    if (!Number.isFinite(peak)) fail('Audio tidak valid. Coba file lain.')
    if (peak < .0002) return rows
    const options = {task:'transcribe', return_timestamps:true, no_repeat_ngram_size:5, max_new_tokens:Math.min(220, Math.ceil(duration * 10) + 16)}
    if (language && language !== 'auto') options.language = language
    const result = await transcriber(segment, options)
    const chunks = result.chunks || []
    let last = 0
    for (let i = 0; i < chunks.length; i++) {
      // Omit bracketed sound descriptions, music markers and punctuation-only captions.
      const text = chunks[i].text.replace(/\[[^\]]*\]|【[^】]*】|\([^()]*\)/gu, ' ').replace(/\s+/g, ' ').trim()
      if (!/[\p{L}\p{N}]/u.test(text) || /[♪♫]/u.test(text)) continue
      // Exclude runaway decodes; do not invent replacement dialogue.
      if (text.length > 240 || /(.{2,30})\1{5,}/iu.test(text)) continue
      const [a,b] = chunks[i].timestamp
      const start = Math.max(last, a ?? last)
      const end = Math.min(duration, b ?? chunks[i+1]?.timestamp?.[0] ?? duration)
      if (!text || !(end - start >= .04)) continue
      rows.push({start, end, text})
      last = end
    }
    // A single opening line can be a failed decode, especially with game effects.
    // Detect substantial signal outside a very sparse transcript. This is an
    // energy-based warning, not proof that uncovered audio contains speech.
    if (retry && duration >= 15 && rows.length && rows.length <= 2 &&
        rows.reduce((sum, row) => sum + row.end - row.start, 0) < duration * .2) {
      let uncovered = 0
      for (let i = 0; i + 1600 <= segment.length; i += 1600) {
        if (rows.some(row => row.start <= i / RATE && row.end >= i / RATE)) continue
        let power = 0
        for (let j = i; j < i + 1600; j++) power += segment[j] ** 2
        if (power / 1600 > .0001) uncovered += .1
      }
      if (uncovered > duration * .12) fail('Transkrip terlalu singkat dibandingkan audio yang terdengar. Coba klip lebih pendek, model lain atau impor SRT.')
    }
    if (repetitive(rows)) {
      if (retry && duration >= 12) {
        report('Teks berulang terdeteksi. Memeriksa ulang audio per bagian pendek…')
        const revised = []
        const split = Math.floor(segment.length / 2)
        for (const [start,end] of [[0,split],[split,segment.length]]) {
          for (const q of await recognize(segment.subarray(start,end), language, false)) {
            revised.push({start:q.start + start / RATE, end:q.end + start / RATE, text:q.text})
          }
        }
        const covered = revised.reduce((total, q) => total + q.end - q.start, 0)
        // A collapse to a few isolated lines after a long loop is also unreliable.
        if (!repetitive(revised) && revised.length >= 3 && covered >= .45 * duration) return revised
      }
      fail('Whisper menemukan pengulangan yang meragukan. Coba model lain atau impor SRT yang sudah diperiksa.')
    }
    return rows
  }
  self.addEventListener('unhandledrejection', () => {
    postMessage({error:'Whisper berhenti. Cek akses internet, izin WebAssembly, dan memori perangkat.'})
  })
  self.onmessage = async ({data}) => {
    try {
      if (data.init) await init(data.quality)
      else postMessage({rows: await recognize(data.segment, data.language)})
    } catch (e) {
      postMessage({error: e.userFacing ? e.message : 'Whisper gagal memproses suara. Gunakan peramban terbaru dan pastikan memori cukup.'})
    }
  }
})()
