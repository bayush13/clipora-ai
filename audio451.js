/* CLIPORA 4.5.1 • Extract only a selected time range, in seconds.
 * The file stays local. Time zero belongs to the media timeline,
 * never to the first (possibly delayed) audio packet on its own.
 */
;(() => {
  'use strict'
  const BLOCK = 8
  const CACHE = 4 * 1024 * 1024
  const check = signal => {
    if (signal?.aborted) throw new DOMException('Pembacaan audio dibatalkan.', 'AbortError')
  }

  function place(ctx, buffer, timestamp, origin) {
    const offset = Math.max(0, origin - timestamp)
    const when = Math.max(0, timestamp - origin)
    if (offset >= buffer.duration || when >= ctx.length / ctx.sampleRate) return
    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.connect(ctx.destination)
    src.start(when, offset)
  }

  // Join adjacent decoder outputs on their source sample clock, then resample
  // the block once. Avoid independent rounding of each 1024-sample AAC frame.
  async function webCodecs(m, track, ctx, from, to, origin, signal) {
    const sink = new m.AudioBufferSink(track)
    let joined
    for await (const {buffer,timestamp} of sink.buffers(from,to)) {
      check(signal)
      if (!joined) {
        joined = new AudioBuffer({
          sampleRate:buffer.sampleRate, numberOfChannels:buffer.numberOfChannels,
          length:Math.ceil((to-from)*buffer.sampleRate)
        })
      }
      if (buffer.sampleRate !== joined.sampleRate || buffer.numberOfChannels !== joined.numberOfChannels) {
        throw Error('Perubahan format audio di dalam satu klip.')
      }
      const p = Math.round((timestamp-from)*buffer.sampleRate)
      if (p + buffer.length <= 0 || p >= joined.length) continue
      for (let c=0; c<buffer.numberOfChannels; c++) {
        joined.copyToChannel(buffer.getChannelData(c).subarray(Math.max(0, -p)),c,Math.max(0,p))
      }
    }
    if (joined) place(ctx, joined, from, origin)
    return !!joined
  }

  // Chromium builds can support AAC through decodeAudioData but not AudioDecoder.
  // Copy the relevant AAC packets into small audio-only MP4s, without encoding.
  async function nativeAAC(m, track, ctx, from, to, origin, signal) {
    const sink = new m.EncodedPacketSink(track)
    const first = await sink.getPacket(from) || await sink.getFirstPacket()
    if (!first || first.timestamp >= to) return
    const decoderConfig = await track.getDecoderConfig()
    if (!decoderConfig) throw Error('Konfigurasi AAC tidak tersedia.')
    let group = [], bytes = 0, lastEnd = null
    async function flush() {
      if (!group.length) return
      const start = group[0].timestamp
      const target = new m.BufferTarget()
      const output = new m.Output({format:new m.Mp4OutputFormat(), target})
      const audio = new m.EncodedAudioPacketSource('aac')
      output.addAudioTrack(audio)
      await output.start()
      try {
        for (let i=0; i<group.length; i++) {
          check(signal)
          const packet = group[i]
          await audio.add(packet.clone({timestamp:packet.timestamp-start}),i===0 ? {decoderConfig} : undefined)
        }
        await output.finalize()
      } catch (error) {
        await output.cancel().catch(()=>{})
        throw error
      }
      group = []
      check(signal)
      const decoded = await ctx.decodeAudioData(target.buffer)
      check(signal)
      place(ctx, decoded, start, origin)
    }
    for await (const packet of sink.packets(first)) {
      check(signal)
      if (packet.timestamp >= to) break
      if (packet.timestamp + packet.duration <= from) continue
      bytes += packet.byteLength
      if (bytes > 12*1024*1024) throw Error('Ukuran blok AAC terlalu besar.')
      // Preserve gaps instead of closing them when building the temporary MP4.
      if (lastEnd !== null && Math.abs(packet.timestamp-lastEnd) > .004) await flush()
      group.push(packet)
      lastEnd = packet.timestamp + packet.duration
    }
    await flush()
  }

  async function read(file, start, end, {signal, rate=16000, channels=1}={}) {
    check(signal)
    if (!(file instanceof Blob) || !file.size) throw Error('Pilih file video yang dapat dibaca.')
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start ||
        !Number.isInteger(rate) || rate<8000 || rate>96000 || ![1,2].includes(channels)) {
      throw Error('Periksa waktu mulai, akhir dan format audio.')
    }
    const length = Math.round((end-start)*rate)
    if (length < 1 || length > 0x7fffffff) throw Error('Ukuran pilihan audio tidak valid.')
    const m = await import('./media45.js')
    check(signal)
    const input = new m.Input({
      formats:m.ALL_FORMATS.filter(f => f!==m.HLS),
      source:new m.BlobSource(file,{maxCacheSize:CACHE, useStreamReader:false})
    })
    const cancel = () => input.dispose()
    signal?.addEventListener('abort',cancel,{once:true})
    try {
      const track = await input.getPrimaryAudioTrack()
      check(signal)
      if (!track) return null
      const codec = await track.getCodec()
      let useWebCodecs = await track.canDecode().catch(()=>false)
      if (!useWebCodecs && codec !== 'aac') throw Error('Format audio tidak didukung.')
      const result = new AudioBuffer({sampleRate:rate, numberOfChannels:channels, length})
      for (let pos=0; pos<length; pos+=BLOCK*rate) {
        check(signal)
        const count = Math.min(length-pos,BLOCK*rate)
        const origin = start + pos/rate
        // Include some overlap for decoder state and anti-aliasing at the edges.
        const from = origin - .15, to = origin + count/rate + .06
        const ctx = new OfflineAudioContext(channels,count,rate)
        let placed = false
        if (useWebCodecs) {
          try {
            placed = await webCodecs(m,track,ctx,from,to,origin,signal)
          } catch (error) {
            check(signal)
            if (codec !== 'aac') throw error
            useWebCodecs = false
          }
        }
        if (!placed && codec==='aac') await nativeAAC(m,track,ctx,from,to,origin,signal)
        check(signal)
        const chunk = await ctx.startRendering()
        check(signal)
        for (let c=0; c<channels; c++) result.copyToChannel(chunk.getChannelData(c),c,pos)
      }
      return result
    } catch (e) {
      check(signal)
      throw new Error('Tidak dapat membaca potongan suara. Coba video MP4 dengan AAC atau pilih bagian yang lebih pendek.',{cause:e})
    } finally {
      signal?.removeEventListener('abort',cancel)
      input.dispose()
    }
  }
  window.Audio451 = Object.freeze({read})
})()
