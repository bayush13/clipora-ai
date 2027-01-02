/* CLIPORA • hand off a single rendered PNG using the user's Canva account. */
(() => {
  'use strict'
  let active = false

  function openForm(endpoint, ticket, allowMagic) {
    // A real tap on a POST form keeps the editor open on mobile and avoids
    // leaking a key in a URL. No Railway credentials enter this form.
    return new Promise(resolve => {
      const dialog = document.createElement('dialog')
      dialog.setAttribute('aria-labelledby', 'canva44-title')
      dialog.style.cssText = 'position:fixed;inset:0;max-width:min(90vw,420px);width:90%;box-sizing:border-box;margin:auto;padding:22px;border-radius:20px;border:1px solid #7762b9;background:#161522;color:#fff;font:16px/1.5 Inter,system-ui,sans-serif;box-shadow:0 0 0 100vmax #020109bd'
      dialog.innerHTML = `<strong id="canva44-title" style="font-size:21px">Lanjutkan ke Canva</strong>
      <p style="margin:12px 0 20px;font-size:15px;color:#d5d1ed">Masuk dan izinkan CLIPORA membuat desain dari PNG ini di tab baru. Sesi berlaku 10 menit.</p>
      <form method="post" target="_blank" rel="noopener" style="display:flex;gap:10px;flex-wrap:wrap">
        <input type="hidden" name="ticket">
        <button type="button" style="display:inline-flex;justify-content:center;min-height:46px;align-items:center;padding:10px 14px;border-radius:12px;background:#302d43;color:white;border:none;font:inherit;cursor:pointer">Batal</button>
        <button type="submit" style="display:inline-flex;justify-content:center;min-height:46px;align-items:center;padding:10px 14px;border-radius:12px;background:#7243e7;color:white;border:none;font:inherit;font-weight:700;cursor:pointer;flex:1">Buka Canva ↗</button>
      </form>`
      const form = dialog.querySelector('form')
      if (allowMagic === true) {
        const label = document.createElement('label')
        label.style.cssText = 'display:flex;gap:12px;align-items:start;margin-bottom:10px;font:14px/1.5 Inter,system-ui,sans-serif;color:#ddd8fa;cursor:pointer'
        label.innerHTML = '<input type="checkbox" value="yes" name="magic" style="width:21px;height:21px;flex:none;margin:0;accent-color:#8951f6"><span><b>Magic Layers AI · Pratinjau</b><br>Coba pisahkan elemen poster. Memakai kredit AI Canva dan perlu akun yang mendukung. Biarkan kosong untuk satu gambar tanpa kredit AI.</span>'
        const submit = form.querySelector('[type=submit]')
        label.onchange = () => { submit.textContent = form.elements.magic.checked ? 'Pakai kredit AI ↗' : 'Buka Canva ↗' }
        form.prepend(label)
      }
      form.action = endpoint + '/open'
      form.elements.ticket.value = ticket
      dialog.querySelector('button').onclick = () => dialog.close()
      form.onsubmit = () => setTimeout(() => dialog.close('opened'), 100)
      dialog.onclose = () => {
        dialog.remove()
        resolve(dialog.returnValue === 'opened')
      }
      document.body.appendChild(dialog)
      dialog.showModal()
    })
  }

  window.sendCanva44 = async (blob, server, key, notify) => {
    if (active) return false
    active = true
    try {
      if (!key || !server) throw Error('Hubungkan Studio AI ke Railway dahulu, atau unduh PNG dan unggah ke Canva.')
      if (!/^https:\/\/[a-z0-9.-]+\/?$/i.test(server)) throw Error('Gunakan alamat HTTPS server Railway milikmu.')
      if (!(blob instanceof Blob) || blob.type !== 'image/png' || !blob.size) throw Error('Siapkan gambar PNG untuk Canva.')
      if (blob.size > 8 * 1024 * 1024) throw Error('PNG melebihi 8 MB. Kurangi ukuran gambar atau unggah manual.')
      const origin = new URL(server).origin
      const endpoint = origin + '/api/canva44'
      async function api(body) {
        const abort = new AbortController()
        const timer = setTimeout(() => abort.abort(), 45000)
        try {
          const res = await fetch(endpoint, {
            method: body ? 'POST' : 'GET', body, redirect: 'error', cache: 'no-store',
            headers: {Authorization: 'Bearer ' + key}, signal: abort.signal
          })
          const result = await res.json().catch(() => ({}))
          if (res.status === 404) throw Error('Perbarui backend Railway V4.4 untuk memakai Canva Connect.')
          if (!res.ok) throw Error(typeof result.detail === 'string' ? result.detail : 'Koneksi Canva gagal. Coba unggah PNG secara manual.')
          return result
        } catch (err) {
          if (err.name === 'AbortError' || err.name === 'TypeError') throw Error('Railway tidak merespons. Coba lagi atau unggah PNG manual.')
          throw err
        } finally { clearTimeout(timer) }
      }
      notify('Memeriksa Canva Connect…')
      const config = await api()
      if (config.origin !== origin) throw Error('Domain CANVA_REDIRECT_URI harus sama dengan server Studio AI.')
      if (!confirm('Kirim desain sebagai satu gambar PNG melalui Railway ke akun Canva kamu? Secara bawaan teks dan elemen menyatu. Fitur AI Canva mengikuti paket akunmu.')) {
        notify('Pengiriman dibatalkan.')
        return false
      }
      notify('Menyiapkan PNG di Railway…')
      const {ticket} = await api(blob)
      if (!/^[\w-]{43}$/.test(ticket)) throw Error('Sesi Canva tidak valid.')
      const opened = await openForm(endpoint, ticket, config.magic)
      notify(opened ? 'Lanjutkan izin di tab Canva. Jika tab tidak muncul, izinkan pop-up atau unggah PNG manual.' : 'Dibatalkan. PNG sementara di Railway akan dihapus dalam 10 menit.')
      return opened
    } catch (err) {
      notify(err.message)
      return false
    } finally { active = false }
  }
})()
