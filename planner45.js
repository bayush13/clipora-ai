/* Local edit decisions. All public timestamps are seconds on the SOURCE timeline. */
(() => {
  'use strict'
  const STEP = .04, RATE = 16000, SAMPLES = RATE * STEP
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
  const decimal = x => Number(x.toFixed(2))
  const styles = {
    // motion, audio, speech, opening, maximum number of highlights, minimum pause
    viral:   [.38, .32, .30, .34, 3, .83],
    podcast: [.08, .22, .70, .27, 1, 1.05],
    gaming:  [.64, .28, .08, .25, 4, .96],
    cinema:  [.46, .42, .12, .12, 1, 1.6],
    story:   [.18, .27, .55, .20, 1, 1.35]
  }

  // A conservative pulse estimate: only use actual onsets in a repeated rhythm.
  // Do not invent a tempo grid through quiet passages.
  function pulses(level) {
    const onset = new Float32Array(level.length)
    let baseline = 0
    for (let i = 0; i < level.length; i++) {
      onset[i] = Math.max(0, level[i] - baseline * 1.35)
      baseline = baseline * .70 + level[i] * .30
    }
    const peaks = []
    for (let i = 0; i < onset.length; i++) {
      if (onset[i] < .18 || onset[i] < onset[i - 1] || onset[i] <= onset[i + 1]) continue
      const last = peaks[peaks.length - 1]
      if (i - last >= 6 || last == null) peaks.push(i)
      else if (onset[i] > onset[last]) peaks[peaks.length - 1] = i
    }
    if (peaks.length < 4) return []
    let period = 0, best = 0
    for (let gap = 7; gap <= 30; gap++) {
      let matches = 0
      for (let i = 1; i < peaks.length; i++) {
        const miss = Math.abs(peaks[i] - peaks[i - 1] - gap)
        if (miss <= 1) matches += 1 - .12 * miss
      }
      if (matches > best) { best = matches; period = gap }
    }
    if (best < Math.max(2.6, (peaks.length - 1) * .38)) return []
    return peaks.filter((p, i) => Math.abs(p - peaks[i - 1] - period) <= 1 ||
                                 Math.abs(peaks[i + 1] - p - period) <= 1)
                .map(i => decimal(i * STEP))
  }

  function measure(audio, n) {
    const rms = new Float32Array(n)
    const count = audio ? Math.min(n, Math.ceil(audio.length / SAMPLES)) : 0
    let peak = 0
    for (let i = 0; i < count; i++) {
      const start = i * SAMPLES, end = Math.min(audio.length, start + SAMPLES)
      let power = 0
      for (let k = start; k < end; k++) power += audio[k] * audio[k]
      rms[i] = Number.isFinite(power) ? Math.sqrt(power / (end - start)) : 0
      peak = Math.max(peak, rms[i])
    }
    const ordered = rms.slice(0, count).sort()
    const q = fraction => ordered[Math.floor(fraction * count)] || 0
    const ref = Math.max(q(.95), q(.99) * .75, peak * .2, .00001)
    const gate = Math.min(.18 * ref, Math.max(.035 * ref, q(.15) * 1.8))
    const sound = peak > .00001
    const active = new Uint8Array(n)
    const waveform = Array(180).fill(0)
    for (let i = 0; i < n; i++) {
      // Unknown audio after a partial decode is never treated as silence.
      active[i] = i >= count || (sound && rms[i] > gate)
      rms[i] = sound ? Math.min(1, rms[i] / ref) : 0
      const bin = Math.floor(i * waveform.length / n)
      const until = Math.ceil((i+1) * waveform.length / n)
      for (let j = bin; j < until; j++) waveform[j] = Math.max(waveform[j], Math.sqrt(rms[i]))
    }
    return {active, sound, rms, waveform, beats: sound ? pulses(rms) : []}
  }

  function speechFeatures(cues, duration, active) {
    const n = active.length
    const spoken = new Uint8Array(n), hook = new Float32Array(n), phrases = []
    for (const c of cues || []) {
      if (!c || !Number.isFinite(c.start) || !Number.isFinite(c.end)) continue
      const start = Math.max(0, c.start), end = Math.min(duration, c.end)
      if (end <= start) continue
      const lo = Math.floor(start / STEP), hi = Math.ceil(end / STEP)
      active.fill(1, lo, hi)
      spoken.fill(1, lo, hi)
      const text = String(c.text || '').toLowerCase()
      const strong = /[?!]|\b(gimana|bagaimana|kenapa|tahukah|tahu nggak|kok|ternyata|alasan|rahasia|jangan|awas|gila|akhirnya|bayangkan|coba lihat|tiba-tiba|savage|clutch|wow|lihat ini|why|how|what if|watch this)\b/.test(text)
      for (let i = lo; i < Math.min(hi, lo + 40); i++) hook[i] = Math.max(hook[i], strong ? 1 : .16)
      phrases.push({start, end})
    }
    phrases.sort((a,b) => a.start - b.start)
    // Merge overlapping cues only. A shared endpoint is a valid cut.
    const protectedRanges = []
    for (const c of phrases) {
      const last = protectedRanges[protectedRanges.length - 1]
      if (last && c.start < last.end) last.end = Math.max(last.end, c.end)
      else protectedRanges.push({...c})
    }
    return {spoken, hook, protectedRanges}
  }

  function findGaps(active, duration, minimum) {
    const gaps = []
    for (let i = 0; i < active.length;) {
      if (active[i]) { i++; continue }
      const first = i
      while (i < active.length && !active[i]) i++
      const start = first ? decimal(first * STEP + .22) : 0
      const end = i === active.length ? duration : decimal(i * STEP - .16)
      if ((i - first) * STEP >= minimum && end - start > .35) gaps.push({start,end})
    }
    // Short noises can create a flurry of jump cuts. Prefer fewer long pauses.
    const kept = []
    gaps.sort((a,b) => (b.end - b.start) - (a.end - a.start))
    for (const g of gaps) {
      if (g.start > 0 && g.start < .75 || g.end < duration && duration - g.end < .75) continue
      if (kept.every(k => k.start - g.end >= .95 || g.start - k.end >= .95)) kept.push(g)
      if (kept.length === 8) break
    }
    return kept.sort((a,b) => a.start - b.start)
  }

  function features(motion, n, profile, audio, speech) {
    const movement = new Float32Array(n)
    for (const point of motion || []) {
      if (!point || !Number.isFinite(point.t) || !Number.isFinite(point.score)) continue
      const center = Math.round(point.t / STEP)
      for (let i = Math.max(0, center - 20); i <= Math.min(n - 1, center + 20); i++) {
        const value = clamp(point.score, 0, 1) * (1 - Math.abs(i - center) / 21)
        movement[i] = Math.max(movement[i], value)
      }
    }
    const interest = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const contrast = Math.max(0, audio.rms[i] - (audio.rms[i - 5] || 0))
      const energy = .78 * audio.rms[i] + .22 * contrast
      interest[i] = profile[0] * movement[i] + profile[1] * energy +
                    profile[2] * speech.spoken[i] + .20 * speech.hook[i]
    }
    return interest
  }

  // Compute scores in time left AFTER silence removal. Keep original seconds
  // alongside that clock, so subtitles, crops and cuts all use one time base.
  function boundaries(duration, audio, speech, interest, gaps, follow, goal) {
    const marks = new Map()
    function mark(t, quality = 0) {
      if (t >= 0 && t <= duration) marks.set(t, Math.max(quality, marks.get(t) || 0))
    }
    mark(0, .04); mark(duration, .035); mark(goal)
    for (let i = 0; i < interest.length; i += 5) mark(decimal(i * STEP))
    for (const {start, end} of gaps) { mark(start, .03); mark(end, .03) }
    for (const {start, end} of speech.protectedRanges) {
      mark(start, .04); mark(end, .04); mark(start - .1, .06); mark(end + .12, .06)
    }
    if (follow) for (const t of audio.beats) mark(t, .095)
    const points = []
    let g = 0, c = 0, removed = 0, sum = 0, cursor = 0
    for (const [time, quality] of Array.from(marks).sort((a,b) => a[0] - b[0])) {
      while (g < gaps.length && gaps[g].end <= time) {
        removed += gaps[g].end - gaps[g].start
        g++
      }
      if (g < gaps.length && time > gaps[g].start) continue
      // Prevent isolated flashes just before or after a removed pause.
      if (g < gaps.length && time < gaps[g].start && gaps[g].start-time < .55) continue
      if (g > 0 && time > gaps[g-1].end && time-gaps[g-1].end < .55) continue
      while (c < speech.protectedRanges.length && speech.protectedRanges[c].end <= time) c++
      if (c < speech.protectedRanges.length && time > speech.protectedRanges[c].start) continue
      const frame = Math.min(interest.length, Math.round(time / STEP))
      while (cursor < frame) { sum += interest[cursor]; cursor++ }
      let intro = 0
      const stop = Math.min(frame + 38, interest.length)
      for (let j = frame; j < stop; j++) intro += interest[j] + .45 * speech.hook[j]
      let quiet = 0
      if (audio.sound && frame > 0 && frame < audio.active.length) {
        quiet = !audio.active[frame] && !audio.active[frame-1] ? .05 : 0
      }
      points.push({time, clock: time - removed, total: sum * STEP,
                   intro: intro / Math.max(1, stop - frame), edge: quality + quiet})
    }
    return points
  }

  // Ordered, non-overlapping windows via dynamic programming. More cuts must
  // improve the score enough to justify disrupting narrative continuity.
  function choose(points, goal, profile, duration) {
    let best = -Infinity, windows
    const maximum = Math.min(profile[4], Math.max(1, Math.floor(goal / 7)))
    for (let count = 1; count <= maximum; count++) {
      const ideal = goal / count
      let previous = points.map(() => ({score: 0}))
      for (let k = 0; k < count; k++) {
        const dp = []
        for (let j = 0; j < points.length; j++) {
          const end = points[j]
          let top = dp[j-1]
          for (let i = j - 1; i >= 0; i--) {
            const start = points[i], len = end.clock - start.clock
            if (len < ideal * .68) continue
            if (len > ideal * 1.14 && count > 1) break
            if (!previous[i]) continue
            const deviation = Math.abs(len - ideal) / ideal
            const score = previous[i].score + (end.total - start.total) / len +
              (k === 0 ? profile[3] : .04) * start.intro +
              start.edge + end.edge - 1.15 * deviation - (len > ideal * 1.14 ? .32 : 0)
            if (!top || score > top.score + 1e-7) top = {score, start: start.time, end: end.time, prev: previous[i]}
            if (len > ideal * 1.14) break
          }
          dp.push(top)
        }
        previous = dp
      }
      let choice = previous[points.length - 1]
      if (!choice) continue
      const score = choice.score / count - .055 * (count - 1)
      if (score <= best) continue
      best = score
      windows = []
      while (choice.prev) {
        windows.unshift({start: choice.start, end: choice.end})
        choice = choice.prev
      }
    }
    return windows || [{start:0, end:duration}]
  }

  function plan({audio, motion=[], duration, cues=[], style='viral', target=0, trim=false, beats=false} = {}) {
    if (!Number.isFinite(duration) || duration <= 0 || duration > 3600)
      return {segments:[], beats:[], waveform:[], note:'Durasi video tidak valid.'}
    const profile = Object.hasOwn(styles,style) ? styles[style] : styles.viral
    const n = Math.ceil(duration / STEP)
    const data = measure(audio,n)
    const speech = speechFeatures(cues,duration,data.active)
    const gaps = trim && data.sound ? findGaps(data.active,duration,profile[5]) : []
    const available = duration - gaps.reduce((s,g) => s + g.end - g.start,0)
    let windows = [{start:0, end:duration}]
    if (target > 0 && target < 1) target = 1
    const shorten = target > 0 && target < available && Number.isFinite(target)
    if (shorten) {
      const interest = features(motion,n,profile,data,speech)
      // Mask deleted media in the integrated score.
      for (const g of gaps) interest.fill(0,Math.round(g.start/STEP),Math.round(g.end/STEP))
      const points = boundaries(duration,data,speech,interest,gaps,beats,target)
      windows = choose(points,target,profile,duration)
      // If a complete answer exceeds the target, unrelated silence is never
      // a useful substitute in dialogue and narration modes.
      const phrases = speech.protectedRanges
      if (profile[2] >= .5 && phrases.length &&
          !windows.some(w => phrases.some(c => w.start < c.end && w.end > c.start))) {
        let pick, top = -Infinity
        for (const c of phrases) {
          const score = speech.hook[Math.floor(c.start/STEP)] - Math.abs(c.end-c.start-target)/target
          if (score > top) { pick = c; top = score }
        }
        let first = 0, last = points.findIndex(point => point.time >= pick.end)
        while (first+1 < points.length && points[first+1].time <= pick.start) first++
        // Add context around very short phrases without slicing adjacent cues.
        while (points[last].clock-points[first].clock < target) {
          const left = first > 0 ? points[first].clock-points[first-1].clock : Infinity
          const right = last+1 < points.length ? points[last+1].clock-points[last].clock : Infinity
          if (Math.min(left,right) > 1.14*target-(points[last].clock-points[first].clock)) break
          if (left < right) first--
          else last++
        }
        windows = [{start:points[first].time, end:points[last].time}]
      }
    }
    const segments = []
    function push(start,end) {
      if (end <= start) return
      const last = segments[segments.length-1]
      if (last && start - last.end < .32) last.end = end
      else segments.push({start,end})
    }
    for (const window of windows) {
      let t = window.start
      for (const g of gaps) {
        if (g.end <= t || g.start >= window.end) continue
        push(t,g.start)
        t = g.end
      }
      push(t,window.end)
    }
    const length = segments.reduce((s,g) => s + g.end - g.start,0)
    const notes = [segments.length + ' bagian · ' + decimal(length) + ' dtk.']
    if (trim && !data.sound) notes.push('Audio tidak tersedia atau hening. Jeda dipertahankan.')
    if (gaps.length) notes.push('Jeda panjang disaring.')
    if (beats && !data.beats.length) notes.push('Ketukan teratur belum terdeteksi.')
    if (shorten && !speech.protectedRanges.length) notes.push('Tanpa waktu ucapan, periksa awal dan akhir dialog.')
    if (shorten && speech.protectedRanges.length && Math.abs(length-target) > .5)
      notes.push('Durasi menyesuaikan batas ucapan.')
    return {segments, beats:data.beats, waveform:data.waveform, note:notes.join(' ')}
  }

  const colors = {
    kuning:'#ffdf53', merah:'#ff4747', putih:'#ffffff', hitam:'#000000',
    biru:'#429aff', hijau:'#5bea8a', ungu:'#bc85ff', oranye:'#ff952e',
    jingga:'#ff952e', emas:'#ffd700', pink:'#ff84bc', cyan:'#00ffff',
    yellow:'#ffdf53', red:'#ff4747', white:'#ffffff', black:'#000000',
    blue:'#429aff', green:'#5bea8a', purple:'#bc85ff', orange:'#ff952e'
  }
  function durationOf(text) {
    if (/\b(?:durasi (?:penuh|utuh|asli)|full(?: length| durasi)?|video (?:penuh|utuh)|tanpa potongan|semua durasi)\b/.test(text)) return 0
    const clock = text.match(/\b(?:durasi|target)\s*(\d{1,2}):([0-5]\d)\b/)
    if (clock) return Number(clock[1])*60 + Number(clock[2])
    const simple = {'setengah':.5,'seperempat':.25,'satu':1,'dua':2,'tiga':3,'empat':4,'lima':5,'enam':6,'tujuh':7,'delapan':8,'sembilan':9,'sepuluh':10,'sebelas':11}
    const normal = text.replace(/\b(semenit|sedetik)\b/g, x => '1 ' + x.slice(2))
      .replace(/\b(setengah|seperempat|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas)\b/g, x => simple[x])
      .replace(/\b([1-9]) (belas|puluh)(?: ([1-9]))?\b/g, (_,k,scale,x) => scale==='belas' ? 10 + Number(k) : 10*k + Number(x||0))
    const match = normal.match(/\b(?:(\d+(?:\.\d+)?) *(?:menit|mnt|min(?:utes?)?)\b(?: +0\.5\b)?(?: +(\d+) *(?:detik|dtk|det|sec(?:onds?)?|s)\b)?|(\d+(?:\.\d+)?) *(?:detik|dtk|det|sec(?:onds?)?|s)\b)/)
    if (!match || /(?:dari|mulai|sampai|selama|delay|maju|mundur|geser|jeda|tiap|setiap|pertama hingga|di|pada)\s*$/.test(normal.slice(0,match.index))) return
    return match[1] ? Number(match[1])*60 + Number(match[2]||0) + (/ (?:menit|mnt) 0\.5/.test(match[0]) ? 30 : 0) : Number(match[3])
  }

  function parse(input) {
    if (typeof input !== 'string') return {}
    const text = input.slice(0,1000).toLowerCase().replace(/(\d),(?=\d)/g,'$1.').replace(/\s+/g,' ').trim()
      .replace(/\b(?:sub ?title[s]?|subtittle|subtitel|subtitels?|captions?|subtitle)(?:-?nya)?\b/g,'subtitle')
      .replace(/\b(?:teks|tulisan|huruf)(?:-?nya)\b/g,'teks')
      .replace(/\b(?:wajah|muka)(?:-?nya)\b/g,'wajah')
      .replace(/\b(?:jangan|tidak usah) (?:matikan|nonaktifkan|lepas)\b/g,'aktifkan')
      .replace(/\b(?:jangan|tidak usah) (?:pakai|gunakan|kasih|tambah(?:kan)?)\b/g,'tanpa')
      .replace(/\b(?:potong|buang|hapus|pangkas|hilangkan)(?: bagian| yang| saat| waktu| momen| durasi)*(?: tanpa suara| tidak ada suara| tidak bersuara| tak bersuara| tidak ada omongan)\b/g,'pangkas jeda')
      .replace(/\b(?:suara|volume|audio) (?:dinaikkan|naikkan|dinaikin|naikin|diperbesar)\b/g,'volume naik')
      .replace(/\b(?:suara|volume|audio) (?:diturunkan|turunkan|turunin|dikecilkan|kecilkan)\b/g,'volume turun')
      .replace(/\b(zoom|perbesar) (wajah|muka) *(?=\d)/g,'wajah $1 ')
      .replace(/\b(tanpa|matikan|aktifkan|nonaktifkan) (subtitle|beat|ketukan|irama|suara|wajah|zoom) dan (subtitle|beat|ketukan|irama|suara|wajah|zoom)\b/g,'$1 $2, $1 $3')
    const out = {}
    const no = /\b(?:nonaktifkan|nonaktif|tanpa|gak|nggak|tidak|jangan|matikan|lepas|disable|off|stop|no|bukan)(?: (?:dulu|perlu|usah|pakai|gunakan|ada|di|aktifkan|ikut(?:i)?|fokus|ke|pada|pangkas|buang|hapus|potong|trim|sinkron(?:kan)?|sesuai(?:kan)?|dengan|semua|bagian|suara|tampilkan|track|tracking|pelacakan|auto|efek|tambahkan)){0,5} *$/
    const negative = match => no.test(text.slice(0,match.index)) ||
      /^ *(?:off|mati(?:kan)?|nonaktif(?:kan)?)\b/.test(text.slice(match.index+match[0].length))

    const styleNames = {viral:'viral',podcast:'podcast',podkas:'podcast',siniar:'podcast',wawancara:'podcast',
      game:'gaming',gaming:'gaming',gameplay:'gaming',gamer:'gaming',cinema:'cinema',film:'cinema',
      cinematic:'cinema',sinematik:'cinema',sinematikal:'cinema',story:'story',storytelling:'story',cerita:'story',narasi:'story'}
    for (const m of text.matchAll(/\b[a-z]+\b/g)) {
      if (Object.hasOwn(styleNames,m[0]) && !no.test(text.slice(0,m.index))) out.style=styleNames[m[0]]
    }
    const target = durationOf(text)
    if (target === 0 || (target >= 1 && target <= 120)) out.target = Math.round(target)
    for (const m of text.matchAll(/\b(?:vertikal|vertical|potret|portrait|reels?|shorts?|tiktok|horizontal|lanskap|landscape|mendatar|kotak|persegi|square)\b/g)) {
      if (!negative(m)) out.ratio = /horizontal|lanskap|landscape|mendatar/.test(m[0]) ? '16:9' : /kotak|persegi|square/.test(m[0]) ? '1:1' : '9:16'
    }
    for (const m of text.matchAll(/\b(9|16|1|4)\s*(?:[:x×/]|banding)\s*(16|9|1|5)\b/g)) {
      const ratio = m[1]+':'+m[2]
      if (!negative(m) && ['9:16','16:9','1:1','4:5'].includes(ratio)) out.ratio = ratio
    }
    for (const m of text.matchAll(/\b(?:(?:pangkas|potong|hapus|hilangkan|buang|lewati|rapikan|singkat|skip|remove|trim)(?:kan)?(?: semua| bagian| suara| waktu| durasi| momen| saat| yang| kosong| terlalu| panjang| otomatis){0,4} (?:jeda|hening|sepi|diam|senyap|sunyi|keheningan|silence|pause|dead air)|(?:tanpa|pertahankan|biarkan) (?:jeda|hening|keheningan|silence)|trim(?: silence)?)\b/g)) {
      out.trim = /^(?:pertahankan|biarkan)/.test(m[0]) ? false : !negative(m)
    }
    for (const m of text.matchAll(/\b(?:ketukan|beat(?:s)?|irama|ritme|tempo musik)\b/g)) out.beats = !negative(m)
    for (const m of text.matchAll(/\b(?:wajah|muka|face(?:cam)?|pelacakan wajah|face tracking)\b/g)) {
      if (!/\b(?:sensor|blur|buramkan|hapus|ganti|tutupi) $/.test(text.slice(0,m.index))) out.face = !negative(m)
    }
    for (const m of text.matchAll(/\b(?:subtitles?|subtitel|subtilte|sub ?judul|takarir|captions?|transkrip|teks (?:otomatis|ucapan|dialog|suara))\b/g)) {
      out.subtitles = !negative(m) && !/\b(?:hilangkan|hapus|buang) $/.test(text.slice(0,m.index))
    }
    const shade = '(#[a-f0-9]{6}|merah muda|'+Object.keys(colors).join('|')+')'
    const label = '(?:teks|tulisan|huruf|fon[t]?|subtitles?|subtitel|captions?|takarir)'
    const color = text.match(new RegExp('\\b'+label+'(?:[- ](?:nya|jadi|menjadi|pakai|ganti|dengan|berwarna|warna|warna[n]ya|otomatis|ucapan)){0,4} *'+shade+'\\b')) ||
      text.match(new RegExp(shade+' +(?:untuk +)?'+label+'\\b'))
    if (color) out.captionColor = color[1]==='merah muda' ? colors.pink : colors[color[1]] || color[1]
    for (const m of text.matchAll(/\b(?:zoom(?: in)?|perbesar|volume(?: audio| suara)?|suara|audio) *(?:(?:jadi|menjadi|ke|sebesar|naik|turun|sebanyak|=|:|sekitar) *)?([+\-]?\d+(?:\.\d+)?) *(%|persen|x|kali)?/g)) {
      const zoom = /^(?:zoom|perbesar)/.test(m[0])
      if (!zoom && !m[2] && !m[0].startsWith('volume')) continue
      if (/^(?:detik|dtk|menit|sekon|sec)\b/.test(text.slice(m.index+m[0].length))) continue
      const num = Number(m[1])
      const percent = /%|persen/.test(m[2]) || (!m[2] && Math.abs(num)>3)
      const before = text.slice(0,m.index)
      let factor = percent ? num/100 : num
      if (percent && !/jadi|ke /.test(m[0])) {
        if (/^[-+]/.test(m[1])) factor = 1 + factor
        else if (/\b(?:kecilkan|kurangi|turunkan) $/.test(before) || / turun /.test(m[0])) factor = 1-factor
        else if (/\b(?:naikkan|tingkatkan|tambah|besarkan) $/.test(before) || / naik /.test(m[0]) || (zoom && num < 100)) factor += 1
      }
      if (!negative(m)) out[zoom ? 'zoom':'volume'] = decimal(clamp(factor,zoom ? 1 : 0,2))
    }
    if (/\b(?:tanpa|hapus|matikan|reset|nonaktifkan|jangan) zoom\b|\bzoom off\b/.test(text)) out.zoom=1
    if (/\b(?:mute|bisukan|senyapkan|(?:matikan|tanpa|hilangkan|hapus) (?:audio|suara|volume))\b/.test(text)) out.volume=0
    if (/\b(?:unmute|(?:aktifkan|kembalikan|reset) (?:audio|suara|volume))\b/.test(text)) out.volume=1
    return out
  }

  window.Plan45 = Object.freeze({plan, parse})
})()
