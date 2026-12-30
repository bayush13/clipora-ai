# CLIPORA AI V2.3 • Cloud Studio
Paket pembaruan untuk bayush13/clipora-ai. Unggah ke root main, timpa file bernama sama tanpa menghapus file lain. Pertahankan radar.json, .github/workflows/radar.yml, YT_KEY dan data situs. Tidak perlu mengubah pengaturan Pages. Gunakan alamat dan profil browser yang sama untuk proyek lama. Sebelum memuat ulang, simpan proyek dan unduh hasil sesi lama. Bila sudah menggunakan V2.2.1, tiga file yang diperlukan untuk fitur baru adalah index.html, Clipora.ipynb dan preview23.mp4.

## Cara tercepat
1. Setelah unggahan selesai buka https://colab.research.google.com/github/bayush13/clipora-ai/blob/main/Clipora.ipynb . Bila belum diterbitkan, unggah Clipora.ipynb ke https://colab.research.google.com/ lewat Upload.
2. Baca kode, ketuk ▶, tempel link satu video YouTube di kolom input lalu Enter. Untuk uji tanpa YouTube ketik DEMO. Default link polos adalah maksimal tiga momen 15 detik, 720p 9:16, Shorts dan montage.
3. Alternatif dengan pengaturan sendiri, buka Cloud Studio di Dashboard. Tempel link, pilih hasil, durasi, jumlah, rasio dan resolusi, lalu Salin pengaturan. Buka Colab, tekan ▶ dan tempel baris itu di kolom input. Hanya menekan tombol buka tidak mengirim data atau menjalankan notebook.
4. Mount Drive memberikan akses berkas ke kode notebook. Gunakan akun yang sesuai dan hentikan runtime setelah selesai. Jangan bagikan notebook berisi hasil sesi. Untuk sumber yang dibagikan kreator, taruh rekaman di Drive Saya/CLIPORA/ID_VIDEO.mp4 (juga webm, mkv, mov). Temukan nama file yang tepat di Gunakan sumber dari Drive pada web. File yang cocok digunakan lebih dulu.
5. Jika tidak ada file, pengambilan langsung memakai yt-dlp di penyimpanan sementara Colab, terpisah dari API Radar. Gunakan hanya bila diizinkan oleh YouTube serta pemegang hak. Izin clipping dari streamer saja belum cukup. Hanya konfirmasi IZIN jika memang memenuhi syarat. Tanpa cookie atau proxy. Akses dapat gagal karena pembatasan platform, video privat, live, pembatasan jaringan Colab atau perubahan layanan. Jika gagal, gunakan sumber Drive yang berizin. Jangan tempel kredensial. Tinjau ketentuan https://www.youtube.com/static?template=terms .
6. Tunggu sampai Selesai. Buka Drive Saya/CLIPORA/Hasil. Nama folder mengandung ID dan waktu proses. Unduh MP4 yang diinginkan. moments.json mencatat waktu momen dalam detik. Drive dan Colab memiliki batas kapasitas, durasi, dan pemakaian. Tidak berjalan terus menerus. https://research.google.com/colaboratory/faq.html
7. Notebook hanya memindai perubahan visual dan mengekspor potongan serta montage dengan audio asli. Tidak ada jaminan menemukan kill. Pengaturan efek, musik, OCR, subtitle dan Planner tetap pada editor lokal. Hasil cloud tidak disinkronkan otomatis ke riwayat lokal. Pratinjau web adalah contoh tetap yang dibuat dengan mesin notebook.
# CLIPORA AI V2.2 • Obsidian RGB

Pembaruan dari V2.1 untuk bayush13/clipora-ai

1. Unggah 24 file di root main. Jangan hapus file lama. radar.json sengaja tidak dibundel agar data aktif tetap ada.
2. Pertahankan .github/workflows/radar.yml dan secret YT_KEY. Setelah commit, buka Actions → Clipora Radar → Run workflow → main. Tunggu hingga selesai lalu muat ulang situs.
3. CP → Rainbow Wave → atur kecepatan 1–5. Mode pengurangan gerak perangkat bisa menghentikan animasi.
4. Discover membaca radar.json lama dan baru. Setelah pembaruan pertama, metadata tambahan tersedia jika dikirim YouTube. Filter waktu berdasarkan tanggal publikasi video yang ada dalam sampel terbaru. Shorts merupakan kandidat berdasarkan durasi. Viral Score adalah perkiraan lokal. Rising membutuhkan tiga pengamatan video yang sama. Saved dan minat For You tersimpan lokal. Buka Buat ide untuk mengirim konsep ke Planner atau Studio. Data contoh untuk rekaman antarmuka hanya tersedia di localhost dengan ?preview=1.

## Data dan fitur terdahulu

Unggah semua file hasil ekstraksi ke repository clipora-ai yang sama di branch main, folder root. Timpa file yang namanya sama. Jangan hapus repository, data situs atau pengaturan Pages. Pertahankan radar.json yang ada bila sudah berisi data dari Actions. Jika ada workflow pribadi yang aktif, jangan timpa konfigurasi khusus. Unduh hasil ekspor sebelum refresh. Buka URL lama di browser dan profil yang sama. File video dan data lokal tidak terkirim ke GitHub. Mengganti profil, domain atau perangkat tidak memindahkan data.

Dashboard menghitung sumber unik berdasarkan nama, ukuran dan waktu modifikasi. Highlight dihitung per draf, termasuk salinan. Ekspor lama memakai jumlah entri riwayat yang tersedia, mungkin termasuk demo lama. Setelah pembaruan demo tidak dihitung. Penanda 33%, 67% dan 100% menunjukkan tahapan kerja, bukan estimasi waktu. Thumbnail lama diperbarui ketika proyek dibuka. Draf demo lama tetap tersimpan terpisah dari daftar proyek. Lewat Proyek, lepaskan sumber lokal hanya bila masih punya aslinya. Simpan proyek untuk menyimpan salinan video. Duplikat dapat menggunakan penyimpanan tambahan. Unggah file sebagai proyek baru atau buka draf lama dari Proyek.

Pengaturan CP menyediakan bahasa antarmuka, resolusi, FPS, musik bawaan dan demo. Perubahan bahasa memuat ulang halaman, beberapa teks dinamis dan ide tetap berbahasa Indonesia. Planner menyimpan status, jam dan performa manual. Tanda titik di kalender menunjukkan tanggal konten. Rekomendasi menghitung rata-rata views per jam lokal dengan sedikitnya dua posting Published dalam kelompok jam tersebut. Tidak ada posting otomatis.

Dashboard menampilkan frekuensi nama game dari judul populer YouTube yang terakhir dimuat. Periksa waktu pengambilan data. Kartu pilihan tetap bersifat editorial. Dua ilustrasi tambahan di covers.png adalah ilustrasi AI.

# CLIPORA AI V2.2 • Obsidian RGB Edition

## Pasang melalui HP
1. Ekstrak seluruh file ZIP. Buka https://github.com/bayush13/clipora-ai dan ketuk uploading an existing file. Untuk repo berisi file, pilih Add file lalu Upload files.
2. Unggah semua file hasil ekstraksi langsung di root. Pastikan index.html terlihat di halaman utama. Jangan unggah rekaman pribadi, token atau kunci API. Commit changes ke main.
3. Settings → Pages → Deploy from a branch → main → / (root) → Save. Setelah publikasi berhasil buka https://bayush13.github.io/clipora-ai/ . Uji lokal memerlukan server HTTP, misalnya python -m http.server 8000.
4. Untuk mengganti RGB, ketuk CP di kanan atas. Pilih Off untuk mematikan animasi. Tema awal memakai Rainbow Wave 40%. Kartu 01–04 adalah urutan editorial. Gambar dipakai dari konsep visual dan bukan peringkat resmi atau artwork resmi terbaru. Periksa hak pemakaian aset dan gameplay sebelum publikasi.

## Uji dan gunakan
Pengaturan (CP) → Coba demo → Cari momen → Pratinjau efek. Demo menggunakan musik AI Neon Drive. Di Studio pilih Keduanya untuk klip terpisah dan montage. Tombol plus HP membuka Studio. Video lokal bisa diseret ke halaman atau dipilih melalui + Video. Di desktop ikon kiri header menyusutkan sidebar.

Full Auto memindai ulang perubahan warna pada sampel frame. Semi Auto mempertahankan pilihan. Manual memakai posisi pemutar dan rentang detik. Batch Auto memproses setiap file bergiliran, satu montage per sumber. Ketuk segmen timeline untuk berpindah lalu edit detik awal dan akhir. Pratinjau merender sampai 5 detik dari klip pertama. Preset mengubah beberapa opsi sekaligus. Nama preset menunjukkan gaya, musik bawaan satu trek. Ketukan memakai BPM yang diisi, memotong panjang segmen montage ke kelipatan beat. Replay dan slow motion dapat menggeser sinkronisasi. Ducking mengikuti level audio, bukan identifikasi pembicara. Pilih file musik sendiri untuk mengganti trek AI, atau kosongkan dan matikan centang untuk audio asli. Periksa aturan label AI di platform tujuan.

Subtitle otomatis Indonesia memakai Whisper Tiny via Transformers.js dan membaca seluruh audio ke RAM. OCR Savage / Maniac memakai Tesseract.js untuk memeriksa sampel bagian atas layar. Keduanya eksperimental, memerlukan internet untuk pustaka/model, bisa melewatkan momen, dan belum teruji pada rekaman ML. Perangkat lemah atau codec tertentu bisa gagal. Gunakan SRT impor bila perlu. SRT dan model hanya untuk satu rekaman. Tidak ada pengunduh YouTube atau publikasi otomatis.

Biarkan tab aktif saat ekspor real time. Gunakan Chrome terbaru. Resolusi dan FPS adalah target. MP4 atau WebM tergantung encoder. Di HP coba 480p atau 720p terlebih dahulu. File besar dan ZIP menggunakan RAM. Unduhan ZIP mencakup seluruh hasil pada sesi ini. Simpan hasil sebelum menutup tab. Pengaturan dan titik potong disimpan secara lokal. Simpan proyek menyalin sumber aktif ke IndexedDB. Jika belum disalin, pilih ulang file asli saat melanjutkan. Pilih ulang musik eksternal dan SRT. Data tidak tersinkronisasi. Hapus proyek di Proyek untuk membebaskan ruang. Mode privat atau pembersihan data dapat menghapusnya.

## Radar dan integrasi opsional
Menu CP menyediakan opsi manual terpisah untuk kunci YouTube Data API v3 terbatas ke YouTube Data API dan domain Pages untuk sesi aktif. Pilih Indonesia atau tanpa filter negara. Tanpa filter, wilayah bisa mengikuti default API. Frekuensi nama game dihitung dari judul maksimal 50 video dari Radar, atau 20 video populer kategori Gaming. Bukan ukuran viral lintas platform. TikTok, Instagram dan Google Trends berupa referensi eksternal. Watchlist dan views dicatat manual lewat Planner. Nama game di Lihat ide menghasilkan contoh caption dan hashtag.

Tambah game / ubah cover menerima file lokal dan Steam App ID. Gunakan nama persis untuk mengganti gambar. Pemeriksaan Steam saat web dibuka setelah 24 jam sejak unduhan berhasil. Bergantung CORS dan ketersediaan URL. Gambar lama dipertahankan bila gagal. Game non-Steam termasuk Mobile Legends memerlukan cover manual. Tidak ada deteksi otomatis season.

Khusus pemasangan baru tanpa workflow GitHub Actions
- Salin isi radar-workflow.txt ke file baru .github/workflows/radar.yml di GitHub. Pastikan kebijakan repo mengizinkan Actions dan penulisan contents. radar.py harus ada di root.
- Untuk YouTube tambahkan secret YT_KEY di Settings → Secrets and variables → Actions. Jangan masukkan key di kode. Gunakan kunci khusus server yang dibatasi ke YouTube Data API.
- Jalankan Actions → Clipora Radar → Run workflow untuk tes. Jadwal sekitar 6 jam sekali. Skrip mengambil berita Steam Dota 2 dan CS2 serta metadata video YouTube Indonesia bila key tersedia. Output radar.json bersifat publik. Website github.io membaca main melalui raw.githubusercontent.com. Akses, kuota dan hasil tidak dijamin. Tanpa workflow, editor tetap berjalan.

Lisensi Inter, Lucide, fflate disertakan. Neon Run merupakan demo bawaan. Pengolahan video tidak membutuhkan kredit, login, Supabase atau SQL.
