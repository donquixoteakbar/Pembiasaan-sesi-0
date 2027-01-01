// ==========================================
// KONFIGURASI CLOUDFLARE WORKER + D1 & VERSI APLIKASI
// ==========================================
const CLOUD_API_URL = 'https://jurnal-hafalan-api.donquixoteakbar70.workers.dev';

// Aturan penomoran versi: MAJOR.MINOR.PATCH — digit PATCH dan MINOR maksimal 9
// (x.x.9 → x.(x+1).0, x.9.9 → (x+1).0.0). Contoh: 2.9.10 dinormalisasi menjadi 3.0.0.
const APP_VERSION = '3.0.9';
const APP_RELEASE_DATETIME = '31 Desember 2026 • Pukul 15:41 WIB';

const CHANGELOG_DATA = [
  {
    ver: 'Versi 3.0.9 (Rilis Terbaru)',
    date: APP_RELEASE_DATETIME,
    added: [
      'Tautan pendek di menu Bagikan. Pilih /m/KODE untuk murid agar mereka bisa melihat tabel dan profil teman, atau /w/KODE untuk wali kelas. Keduanya membuka lihat.html dengan peran yang sesuai.',
      'Laporan pribadi orang tua memakai /o/KODE/ID. Ketuk nama murid di Tabel, pilih Link Wali, periksa nama anak, lalu kirim kepada keluarganya secara pribadi.',
      'Pilihan Salin tautan langsung tersedia jika tautan pendek sulit dibuka. Kode jurnal atau ID lama yang tidak memenuhi format tautan pendek otomatis memakai tautan langsung.',
      'Buku Panduan menjelaskan cara membagikan ketiga jenis tautan, memperbarui aplikasi, membuka Kalender, mengatur layar penuh, memakai Undo dan Redo, serta memperbesar seluruh halaman Mushaf.'
    ],
    simplified: [
      'Konfigurasi yang terpotong saat pembaruan dipulihkan, termasuk alamat layanan jurnal, riwayat rilis, serta pengaturan profil. Aplikasi bisa memulai kembali tanpa menghapus data lokal.',
      'Worker murid di murid.donquixoteakbar70.workers.dev memeriksa format kode dan ID lalu mengarahkan browser ke GitHub Pages (302, no-store). Worker pengalih tidak menyimpan isi jurnal. Tautan lama tetap berlaku dan Studio Profil tetap dibuka di alamat aplikasi semula.',
      'Versi halaman guru, murid, wali, Studio, animasi header, daftar modul hingga v309-addon.js, paket aplikasi dan cache offline diselaraskan. Hanya 3.0.9 yang ditandai sebagai rilis aktif.',
      'Chrome mengambil ulang konfigurasi yang diperbaiki. Aplikasi memeriksa isi konfigurasi sebelum menyimpannya untuk pemakaian offline. Pengujian otomatis mencakup versi, cache dan tujuan ketiga tautan.'
    ]
  },
  {
    ver: 'Versi 3.0.8',
    date: '31 Desember 2026 • Pukul 02:54 WIB',
    added: [
      'Perbaikan penuh hapus Sesi Pengganti & menu tanggal Kalender: menghapus ketergantungan pada dialog konfirmasi bawaan browser (window.confirm) yang diblokir di preview/WebView. Mengetuk Hapus Sesi Pengganti langsung mengembalikan tanggal (mis. 31 Des di rentang Libur Semester 18 Des–3 Jan) ke status aslinya disertai info status tujuan dan tombol Urungkan.',
      'Tab navigasi bawah 📅 Kalender diganti menjadi 📖 Al-Qur\'an untuk akses 1 ketuk langsung ke Mushaf 15 Baris offline. Akses Kalender tetap tersedia di tombol tanggal atas (Hari Ini) serta dipindahkan ke menu lipat.',
      'Tombol Undo & Redo melayang (#fabUndoRedo) kini selalu terlihat saat mode guru (bisa digeser bebas). Saat menekan Undo/Redo, aplikasi menjalankan animasi 2 tahap: mengarahkan layar / membuka fitur dan tanggal tempat perubahan terjadi terlebih dahulu (Tabel, Massal, Mode Simak, Absensi Harian, maupun Kalender), baru memainkan animasi pengembalian/sorotan yang tegas.',
      'Zoom Mushaf 15 Baris diperbarui: seluruh baris pada satu halaman dikunci ke satu ukuran font seragam, dilengkapi tombol Zoom In / Zoom Out proporsional (🔍−, 100%, 🔍+, rentang 80%–220%).',
      'Kelengkapan rantai dokumentasi addon: menambahkan js/v306-addon.js, js/v307-addon.js, dan js/v308-addon.js secara berurutan di index.html dan cache offline sw.js.'
    ],
    simplified: [
      'Auto-fullscreen paksa saat mengetuk layar atau masuk aplikasi dinonaktifkan agar interaksi fitur terasa nyaman; tombol layar penuh manual (⛶) tetap berfungsi penuh dan aman saat keluar.',
      'Hapus penanda Libur / Jam Kosong / Kelola Penanda memakai modal konfirmasi di dalam aplikasi (aman di iframe preview & Android WebView) dan tetap menjaga bulan kalender yang sedang dibuka.',
      'Seluruh aksi perubahan di Absensi Harian, Reset Semua Hadir, Mode Simak, dan penanda Kalender kini ikut tercatat di stack Undo/Redo.',
      'Geser ganti halaman Mushaf otomatis dinonaktifkan saat sedang di-zoom agar menggeser bacaan tidak salah membalik halaman.',
      'Penanganan error JavaScript global di index.html diubah menjadi console.error agar tidak memunculkan popup alert yang mengganggu di HP.',
      'Tetap menggunakan Cloudflare Worker/D1 yang hemat bandwidth ingress/egress (kompresi gzip otomatis, skip hash sama, resize media, Mushaf & sampul kustom 0% ke Cloud, dan antrean Studio <= 1800 byte).'
    ]
  },
  {
    ver: 'Versi 3.0.7',
    date: '30 Desember 2026 • Pukul 22:45 WIB',
    added: [
      'Di tautan kelas, murid membuka namanya di Daftar Hafalan Kelas lalu mengetuk Studio Profil untuk mencoba dan mengajukan desain. Satu permintaan dapat menunggu per murid. Cek status atau tarik permintaan dengan kode Studio pribadi.',
      'Kotak Desain di Setelan menampilkan antrean kelas, pratinjau, Setujui, Kembalikan, Kode Murid dan penggantian kode. Saat jurnal aktif dan online, pemberitahuan dalam aplikasi diperiksa berkala dan ketika kembali ke layar jurnal.',
      'Dua belas paket Prestasi dapat dicoba sebelum terbuka. Syarat berlaku untuk sampul dan bingkai, termasuk saat dikombinasikan dengan tema biasa. Setiap Prestasi memiliki lambang dan efek khusus. Legendary Mumtaz memerlukan semua blok kedua semester tuntas.',
      'Avatar murid kini berjumlah 24. Astronaut Ungu dan Koki Mint masing-masing tersedia untuk putri dan putra.'
    ],
    simplified: [
      'Paket biasa bebas diajukan kapan saja. Capaian Prestasi dihitung dari jumlah blok tuntas dibanding seluruh blok semester yang tersedia. Nilai tidak diubah oleh pengajuan.',
      'Bingkai lama dinonaktifkan. Bingkai Studio yang sama muncul di tabel guru, profil dan tautan kelas. Versi kecil tidak bergerak agar tabel tetap ringan. Profil yang sudah tersimpan dipertahankan.',
      'Kode Studio dibagikan secara pribadi oleh guru. Layanan pengajuan terpisah hanya menerima pilihan katalog. Foto dan sampul pribadi tidak dikirim lewat antrean. Unggah gambar tetap di perangkat guru.',
      'Panduan, cache offline, tampilan wali dan pengujian diperbarui. Pengajuan, pemeriksaan status dan persetujuan memerlukan internet.'
    ]
  },
  {
    ver: 'Versi 3.0.6',
    date: '30 Desember 2026 • Pukul 21:30 WIB',
    added: [
      'Studio Profil tersedia dari Profil Rapor Murid. Pilih 95 paket dalam kategori Feminin, Maskulin, Universal, Islami dan Prestasi. Semua kategori bebas dicoba.',
      'Pilih 20 avatar, unggah foto atau sampul, atur posisi dan perbesaran, lalu padukan bingkai, sampul dan efek. Ada favorit, acak paket, pratinjau besar dan tombol kembali ke desain tersimpan.',
      'Dua belas bentuk dasar bingkai memiliki variasi warna dan gerak. Evolusi menambah ornamen pada 10%, 25%, 50%, 75% dan 90%. Mahkota hanya tampil saat seluruh blok room tuntas.',
      'Murid dapat mengajukan satu desain setelah memenuhi target awal 75%, menyelesaikan tugas atau menerima apresiasi. Guru dapat mengubah target dan meninjau, mengembalikan, menyunting atau menyimpan desain dengan PIN Guru.',
      'Profil yang disimpan tampil di jurnal dan setelah sinkronisasi di tautan murid serta wali. Permintaan, favorit, kesempatan dan sampul unggahan tetap lokal. Tautan memakai sampul bawaan pengganti untuk gambar sampul pribadi.'
    ],
    simplified: [
      'Daun emas Legendary Mumtaz diberi ruang di kedua sisi. Kilau mengikuti lingkaran sehingga tidak melintasi wajah. Animasi bingkai, efek sampul dan evolusi dapat diatur terpisah. Galeri diam dan memuat 12 paket per tahap.',
      'Progres mengikuti room dan tanggal jurnal tanpa penggeser nilai simulasi. Profil klasik tetap tersedia. Aset Studio disertakan dalam cache offline aplikasi guru dan langkah pemakaian ditambahkan ke Buku Panduan.'
    ]
  },
  {
    ver: 'Versi 3.0.5',
    date: '30 Desember 2026 • Pukul 11:47 WIB',
    added: [
      'Navigasi bawah dikembalikan ke 5 tombol emoji klasik sesuai permintaan (Tabel, Simak, Kalender, Bagikan, Setelan).',
      'Menu atas lipat dirapikan & diringkas: pencarian + pencarian global, urutan + Acak + Absen dalam 1 baris, Hafalan Ekstra + Al-Qur\'an 15 Baris berdampingan, Room 1 baris rapi, dan rekap libur kompak.',
      'Tombol Undo & Redo melayang (#fabUndoRedo) yang bisa digeser bebas dengan jari (posisi tersimpan di perangkat), dilengkapi keterangan aksi yang dibatalkan/diulang serta kilatan penanda pada sel tabel.',
      'Al-Qur\'an Mushaf 15 Baris offline (js/quran-mushaf15.js): unduh per Juz (1–30) langsung ke IndexedDB lokal (JurnalQuran15DB) — 0% disimpan di Cloudflare. Mendukung halaman 1–604, pilihan khat jelas gaya Cordoba (Scheherazade New, Amiri, Noto Naskh Arabic), ukuran huruf A-/A+ otomatis pas batas halaman (tanpa terpotong ke kiri), penghapusan tanda Alef Wasla yang menyerupai sukun, banner awal surah lengkap (nomor surah, arti Indonesia, jumlah ayat), mode Siang/Sepia/Malam, loncat Juz/Surah/Halaman, dan penanda halaman terakhir.',
      'Kunci penilaian otomatis pada hari libur (Guru/Pimpinan), Jam Kosong, Sabtu, Minggu, dan Jum\'at (opsional, bawaannya libur). Dilengkapi pita status di bawah bilah tanggal, tombol 1 ketuk Aktifkan Jum\'at / Sesi Pengganti, serta tetap menjaga seluruh nilai riwayat lama.',
      'Tampilan link murid & wali kelas (lihat.html) dirombak total menjadi ceria, penuh animasi bergerak ringan 60fps (bintang berkedip, awan melayang, kilau kartu & kilau progress bar, mahkota berdenyut, dan percikan bintang saat diketuk), huruf bulat (Fredoka & Nunito), lencana semangat, podium juara, serta pemilih semester berwarna cerah (Sem 1 / Sem 2 / Aktif).',
      'Khusus tampilan murid di lihat.html (link tetap lihat.html#k=KODE&r=murid): fitur cetak disembunyikan dan diganti dengan Tabel Kelas Lengkap yang seluruh baris/namanya dapat diketuk langsung untuk membuka profil murid.',
      'Riwayat Versi Aplikasi diubah menjadi daftar versi yang dapat diketuk — setiap versi membuka 1 halaman lengkap dengan navigasi Lebih Baru / Lebih Lama.',
      'Sesi akun terakhir otomatis diingat: saat keluar/tutup aplikasi tanpa menekan tombol Keluar, membuka kembali aplikasi langsung memuat akun terakhir (Guru maupun Dasbor Pimpinan).'
    ],
    simplified: [
      'Fitur Peta Juz 30 dihapus menyeluruh dari seluruh halaman (Guru, Pimpinan, Wali, dan Murid) agar antarmuka lebih ringkas dan fokus pada tabel hafalan.',
      'Akses Absensi Harian tetap 1 ketuk dari menu atas lipat dan tombol Kalender.',
      'Tombol Undo lama di toolbar dipindahkan sepenuhnya ke tombol Undo/Redo melayang.',
      'Buku Panduan (js/panduan-data.js) dilengkapi & diselaraskan dengan seluruh fitur terbaru v3.0.5 (termasuk Mushaf 15 Baris offline, kunci libur/akhir pekan/Jum\'at, Undo/Redo melayang, link murid ramah anak dengan tabel kelas penuh, dan Riwayat Versi per halaman).',
      'Seluruh jalur penulisan nilai (onCellTap, v26-addon, Mode Simak, nilai massal, semester, dan Mushaf) diproteksi oleh window.cekHariTanpaPenilaian().',
      'Seluruh versi modul, halaman baca-saja, Service Worker (jurnal-hafalan-v3.0.5), package.json, dan pengujian otomatis diselaraskan ke v3.0.5.',
      'Modul catatan teknis lengkap js/v305-addon.js diperbarui di akhir rantai versi.'
    ]
  },
  {
    ver: 'Versi 3.0.4',
    date: '30 Desember 2026 • Pukul 03:01 WIB',
    added: [
      "Antrean pengiriman. Jika guru mengubah nilai saat pengiriman pertama berlangsung, jurnal menjadwalkan pengiriman berikutnya untuk perubahan terbaru.",
      "Status sinkronisasi. Titik di dekat nama guru dan pesan di layar memberi tahu saat perubahan masih menunggu atau pengiriman gagal. Pembaca layar juga dapat membaca status.",
      "Kirim ulang otomatis. Jurnal mencoba lagi dengan jeda yang makin panjang setelah gangguan. Saat jaringan kembali atau jurnal dibuka lagi, aplikasi memeriksa penanda antrean pada perangkat itu.",
      "Pratinjau Tarik dari Cloud. Bandingkan waktu pembaruan, jumlah murid dan jumlah hari tercatat sebelum mengganti data lokal. Ada peringatan bila Cloud tidak lebih baru.",
      "Peringatan konflik. Bila versi acuan tersedia dan aplikasi mendeteksi perubahan dari perangkat lain, pengiriman otomatis ditahan. Guru dapat membandingkan data lalu memilih Kirim atau Tarik.",
      "Cadangan sebelum penggantian. Jurnal aktif dicadangkan di perangkat sebelum menarik data, memulihkan versi Cloud atau mengimpor JSON. Jika pencadangan gagal, proses dihentikan.",
      "Dua pilihan unduhan di pengaturan sinkronisasi. Unduh cadangan sebelum perubahan untuk versi lokal atau Unduh versi Cloud sebelum konflik jika sebelumnya menyetujui penimpaan saat konflik.",
      "Buku Panduan diperluas dengan langkah penanganan konflik, pemulihan cadangan, riwayat nilai per tanggal, akses rekan, tampilan dan penggunaan offline."
    ],
    simplified: [
      "Tarik otomatis mengabaikan data Cloud yang lebih lama. Perubahan lokal yang dibuat saat permintaan berlangsung membatalkan penerapan hasil lama. Mode Pantau tidak menjalankan kirim atau tarik jurnal guru.",
      "Setiap pengiriman memakai salinan data saat itu. Perubahan setelahnya tetap masuk antrean. Pesan pengiriman ganda pada tombol Kirim ke Cloud dihapus.",
      "Nilai dan rekap. Hiasan mahkota, tanda setoran ekstra dan ringkasan tabel kini diperbarui melalui satu alur setelah tabel dibuat.",
      "Animasi header dimulai saat peramban memiliki waktu luang. Pemanggilan awal yang berulang dihapus agar tidak memuat tema dua kali.",
      "Aksesibilitas HP. Halaman guru mengizinkan zoom dua jari. Pencarian dan tombol tutup memiliki label pembaca layar. Area sentuh beberapa kontrol guru dan tombol Kembali di halaman murid serta wali diperbesar.",
      "Mode offline. Pemasangan cache menunggu aset inti lengkap. Saat aktivasi, aplikasi hanya menghapus cache jurnal versi lama. Permintaan aset membedakan parameter versi agar salinan lama tidak dipilih sembarangan.",
      "Riwayat versi. Bagian Fitur Baru dan Penyempurnaan kini memakai format yang sesuai dengan tampilan. Tombol Buka Buku Panduan tersedia di atas daftar versi. Nomor versi di panduan mengikuti versi aplikasi.",
      "Pemeliharaan. Nomor versi paket, halaman, animasi dan cache diselaraskan. Pengujian otomatis mencakup antrean, koneksi pulih, konflik, pembatalan, cadangan, mode pantau, cache dan tampilan riwayat."
    ]
  },
  {
    ver: 'Versi 3.0.3',
    date: '29 Desember 2026 • Pukul 18:05 WIB',
    added: [
      '🛠️ FIX DARURAT RIWAYAT PROGRES PER TANGGAL (ANTI-CAMPUR DATA MASA DEPAN): memperbarui getAllMarksMerged(cls, maxDate) di js/table-simak.js dan nilaiTerbaikGabungan(cls, maxDate) di js/v295-semester.js agar memutar ulang riwayat secara kronologis (lama → baru) HANYA untuk tanggal ymd <= activeDate (carryOver → arsipSemester → state.history), sehingga saat menggeser tanggal ke Agustus/September progres tampil persis sesuai snapshot tanggal tersebut tanpa tercampur data Desember',
      '🔒 HAPUS PENGHAPUSAN RETROAKTIF SAAT KETUK/UBAH NILAI: menghentikan pemanggilan clearMarkKeyAllHistories() di onCellTap (js/table-simak.js & js/v26-addon.js) serta hapusKunciSemuaHistory() di ubahNilaiSelSemester() (js/v295-semester.js); setiap ketukan, perubahan, maupun pengosongan sel (nilai massal / Mode Simak / Sem 1 / Sem 2 / Semua) kini hanya menulis ke tanggal aktif (activeDate) dengan penanda kosong eksplisit ("") tanpa menghapus atau menimpa riwayat tanggal lama',
      '📅 KONSISTENSI FILTER TANGGAL DI SEMUA TAMPILAN: meneruskan currentDate secara konsisten ke renderTabel(), bukaModeSimak(), ketukSimakKotak(), renderTabelArsip() (Sem 1), renderTabelGabungan() (Semua), hitungStatusTuntasRoomMurid(), bukaProfilLengkapMurid(), dan cekKelayakanBingkaiMurid()',
      '🧩 PERBAIKAN salinNilaiSurahAntarHistory() (js/v295-semester.js): menghapus penyalinan nilai terbaik lintas seluruh tanggal ke hari ini sehingga pemindahan surah antar semester selalu mempertahankan tanggal asli tiap nilai',
      '🔄 HARDENING TANGGAL syncExtraToSurahs(): memastikan promosi otomatis extraSetoran ke surah utama mendukung properti tanggal best.tgl maupun best.date (format YYYY-MM-DD) dan tetap hanya menulis pada tanggal asli setoran tersebut tanpa menyebar ke tanggal lain', 'TRIM KUNCI TANGGAL & SCOPE PENANDA KOSONG ("") (js/table-simak.js & js/v295-semester.js): melakukan .trim() pada kunci tanggal sebelum validasi isYmd serta membatasi penanda kosong "" agar hanya menghapus kunci pada tanggal yang sedang dibuka (ymd === cutoff), bukan menghapus permanen untuk tanggal setelahnya', 'PEWARISAN & PROMOSI AMAN (js/table-simak.js & js/v295-semester.js): ensureDayHistory() mengabaikan entri "" dan memeriksa fallback arsipSemester/carryOverSemester jika state.history belum memiliki tanggal sebelumnya; syncExtraToSurahs() melewati entri tanpa tanggal YYYY-MM-DD valid (tanpa fallback ke hari ini) dan mengizinkan promosi ulang jika markKey belum ada di riwayat <= targetDate'
    ],
    simplified: [
      'Seluruh data history tanggal lama di IndexedDB/localStorage maupun file cadangan JSON tetap utuh 100% dan tidak dihapus maupun ditimpa',
      'Versi aplikasi dinaikkan dari 3.0.2 menjadi 3.0.3 (aturan desimal MAJOR.MINOR.PATCH) dengan waktu rilis: 30 Desember 2026',
      'Seluruh riwayat versi sebelumnya (Versi 3.0.2, 3.0.1, 3.0.0, 2.9.10, dan versi lebih lama) dipertahankan utuh di modal Riwayat Versi Aplikasi',
      'Sinkronisasi cache-busting ?v=3.0.3 di index.html, wali.html, lihat.html, js/header-anims.js (ASSET_VER = 3.0.3), #welcomeVerLabel (3.0.3), dan Service Worker sw.js (CACHE_NAME = jurnal-hafalan-v3.0.3)'
    ]
  },
  {
    ver: 'Versi 3.0.2',
    date: '26 Desember 2026 • Pukul 19:33 WIB',
    added: [
      '⛶ AUTO FULLSCREEN OTOMATIS DI MODE PENILAIAN (Tabel & Simak): menambahkan listener klik global pasangAutoFullscreenModePenilaian() yang otomatis memicu aktifkanFullscreenOtomatis() saat guru menekan tombol/kontrol/sel di mode Tabel atau Mode Simak apabila belum fullscreen (aman try/catch, dengan fallback webkit/ms, dan mengecualikan input/select/textarea serta tombol keluar fullscreen agar tidak mengganggu keyboard HP)',
      '🧹 HAPUS SIMBOL X (note) DARI PENILAIAN & LEGENDA: menghapus "note" dari siklus ketukan MARK_CYCLE (js/table-simak.js) dan v95CYCLE (js/v295-semester.js) sehingga urutan nilai menjadi kosong → ✓ (Lancar) → B (Baik) → -b (Belum lancar) → kosong; data lama yang masih memuat nilai "note" tetap aman tanpa crash maupun error render/ekspor',
      '🏷️ HAPUS INPUT SIMBOL X DARI SETELAN KETERANGAN NILAI: menghapus kolom Simbol X (Absen/Tidak masuk) pada modal Tema Warna, Khat & Font → Label Keterangan Nilai (Untuk Laporan Cetak), menghapus elemen #legNoteText di legenda cetak index.html, serta memberi pengaman null-check di js/export-print.js',
      '🧭 TAB BARU "Absensi" DI NAVIGASI BAWAH (5 TAB SIMETRIS): bilah navigasi bawah kini tersusun simetris 5 tab: Tabel | Simak | Absensi | Bagikan | Setelan dengan lebar rata, tinggi sentuh minimal 48px, dan label rapi tanpa terpotong di layar HP 360–420px',
      '📝 HALAMAN ABSENSI HARIAN LENGKAP (H / S / I / A / D + CATATAN): mengikuti tanggal aktif (dengan tombol geser ◀ / ▶ dan akses Kalender), default status murid belum ditandai adalah H (Hadir), mendukung 5 status: H (Hadir), S (Sakit), I (Izin), A (Tanpa Keterangan/Alpha), dan D (Dispensasi / Tidak Ikut TM — masuk sekolah tapi tidak ikut TM, mis. dipanggil kantor/dihukum wali kelas), tombol Reset Semua Hadir (H), ringkasan chip live H/S/I/A/D, serta kolom catatan singkat opsional per murid per tanggal (tersimpan di state.history[ymd].attendanceNotes)',
      '📊 SINKRONISASI STATUS D (DISPENSASI) DI SEMUA TEMPAT: memperbarui isValidAttValue(), hitungKehadiranSemesterMurid(), hitungKehadiranBersih(), v95KehadiranRingkas(), ringkasan subtext tabel utama/Sem 1/Sem 2/Semua, tombol kehadiran di Mode Simak, dan Profil Rapor Murid (js/app.js & js/v26-addon.js) untuk mendukung & menampilkan status D dengan warna kontras .stt-d (#6d28d9)',
      '🛠️ PERBAIKAN DUPLIKAT AL-FAJR (PLACEHOLDER Seg 1..Seg 9): memperkuat normalisasi nama surah di v295-semester.js (surahCocok) dan menambahkan detektor isPlaceholderRanges(); deduplikasiSurahSemester() kini otomatis membersihkan surah duplikat placeholder (seperti Al-Fajr Seg 1..Seg 9 di Sem 1) bila sisi lain memiliki rentang ayat asli (1-5..27-30 di Sem 2), sambil menyalin nilai hanya untuk blok kosong tanpa menimpa data asli',
      '🗑️ TOMBOL HAPUS SURAH DI MODAL PEMBAGIAN SEM 1 / SEM 2: menambahkan tombol "🗑️ Hapus" (dengan konfirmasi aman confirm()) di setiap baris surah Sem 1 dan Sem 2 pada modal Pembagian Surah Sem 1 / Sem 2 (v295HapusSurahSemester), dilengkapi label penanda "Placeholder" untuk surah berrentang generik Seg N',
      '🏛️ PEMBARUAN OPSI "Jabatan di Lembaga" PENDAFTARAN PIMPINAN: mengganti daftar jabatan menjadi tepat 8 pilihan: Kepala Sekolah, Koordinator Ummi, Koordinator Tahfidz, Bendahara Ummi, Bendahara Tahfidz, sekertaris ummi, sekertaris tahfidz, dan Jabatan Lain; memilih Jabatan Lain menampilkan kolom teks opsional (kosong → tersimpan "Jabatan Lain", diisi → tersimpan sesuai teks), dengan tetap menjaga kompatibilitas akun lama "Kepala Madrasah / Mudir"',
      '📘 AUDIT & PELENGKAPAN BUKU PANDUAN (js/panduan-data.js): memperbarui seluruh rujukan lama (v2.9.6 & tab Kalender bawah) menjadi v3.0.2 dan menambahkan penjelasan lengkap untuk promosi otomatis extraSetoran universal, Room di dalam menu lipat (≡), Unduh Tanda Tangan (PNG), Auto Fullscreen di Tabel/Simak, penghapusan simbol X/note, tab Absensi Harian (H/S/I/A/D + catatan), tombol Hapus & anti-duplikat Sem 1/Sem 2, opsi Jabatan di Lembaga pimpinan, dan aturan penomoran versi desimal'
    ],
    simplified: [
      'Audit keamanan kode (.html, .js, .css): dipastikan tidak ada akun pimpinan dummy/hardcoded bawaan kode dan tidak ditambahkan tombol demo/pratinjau pimpinan; kodeLembaga/pinPimpinan asli milik pengguna tetap utuh',
      'Versi aplikasi dinaikkan dari 3.0.1 menjadi 3.0.2 (aturan desimal MAJOR.MINOR.PATCH) dengan waktu rilis lengkap: 26 Desember 2026 • Pukul 19:33 WIB',
      'Seluruh riwayat versi sebelumnya (Versi 3.0.1, 3.0.0, 2.9.10, dan versi lebih lama) dipertahankan utuh di modal Riwayat Versi Aplikasi',
      'Sinkronisasi cache-busting ?v=3.0.2 di index.html, wali.html, lihat.html, js/header-anims.js (ASSET_VER = 3.0.2), #welcomeVerLabel (3.0.2), dan Service Worker sw.js (CACHE_NAME = jurnal-hafalan-v3.0.2)'
    ]
  },
  {
    ver: 'Versi 3.0.1',
    date: '26 Desember 2026 • Pukul 00:39 WIB',
    added: [
      '⬇️ FITUR UNDUH TANDA TANGAN (PNG) — GURU: menambahkan tombol "⬇️ Unduh" di bagian "1. Tanda Tangan Guru Pembimbing" pada modal Tanda Tangan Laporan Resmi (sejajar rapi dengan Gambar di Layar, Unggah Foto TTD, dan tombol Hapus)',
      '⬇️ FITUR UNDUH TANDA TANGAN (PNG) — KEPSEK / MUDIR: menambahkan tombol "⬇️ Unduh" di bagian "2. Tanda Tangan Kepala Sekolah / Mudir" pada modal Tanda Tangan Laporan Resmi (menggunakan ttdKepsek lokal atau cache lembaga)',
      '💾 UNDUH PNG TRANSPARAN & KOMPATIBEL ANDROID / WEBVIEW: menambahkan helper sanitasiNamaFileTTD(), dataUrlKeBlobPNG(), dan unduhGambarTTD() dengan nama file jelas (TTD_Guru_<nama_atau_kelas>.png & TTD_Kepsek_<nama_atau_kelas>.png), mempertahankan transparansi asli PNG (decode base64 langsung tanpa re-encode; konversi kanvas transparan untuk format lain), serta memakai Blob URL + fallback data URL langsung untuk Chrome Android & WebView',
      '🔒 STATUS NONAKTIF AMAN TOMBOL UNDUH TTD: bila tanda tangan guru/kepala sekolah belum tersedia, tombol Unduh tampil redup (aria-disabled="true", kursor not-allowed) dan menampilkan toast peringatan singkat saat diketuk',
      '🖼️ PERAPIAN ORNAMEN BINGKAI BULAN LAVENDER: menghapus bintang putih ke-3 (avb-d4) yang sebelumnya tepat di tengah wajah foto profil, serta menggeser dua bintang samping (avb-d2 & avb-d3) ke luar keliling ring (-1.12r / +1.12r)',
      '👑 PERAPIAN ORNAMEN BINGKAI MAHKOTA RATU: menghapus kedua permata pink (gem_pink) yang menutupi tengah foto profil, menyisakan tiara di atas dan 1 permata rosa mengorbit rapi di tepi luar ring (avb-d2)',
      '👑 PERAPIAN ORNAMEN BINGKAI MAHKOTA RAJA: menghapus kedua diamond merah (gem_ruby) yang menutupi tengah foto profil (termasuk aturan CSS .avb-d3 yang tidak lagi terpakai), menyisakan mahkota emas di atas dan 1 permata safir mengorbit rapi di tepi luar ring (avb-d2)',
      '✨ BINGKAI LAIN TETAP UTUH: 7 bingkai lainnya (Sakura Haru, Sayap Peri, Mutiara Rosa, Petir Badai, Api Naga, Baja Perang, Matahari Emas) tidak diubah sama sekali',
      '⛶ AUTO FULLSCREEN SAAT MASUK / KEMBALI KE TABEL PENILAIAN: menambahkan helper global aktifkanFullscreenOtomatis() dengan pengecekan !document.fullscreenElement (serta webkit/ms prefix fallback) yang dibungkus try/catch agar aman di browser/WebView; otomatis dipanggil pada masukKeAplikasi() dan fokusKeTabel()',
      '🗓️ SEMBUNYIKAN STRIP "Hari Libur (Guru) | Rekap ..." DARI ATAS TABEL: menyembunyikan .v292-strip di dalam #sheet saat tampilan layar normal (.sheet:not(.exporting) .v292-strip) agar ruang penilaian murid lebih lega, sementara tampilan ekspor JPG/PDF (.sheet.exporting) tetap menyertakan strip tersebut',
      '☰ PINDAHKAN STRIP HARI LIBUR & REKAP KE MENU LIPAT: menampilkan salinan interaktif #v292StripRekapMenu di dalam panel menu tersembunyi (#toolbarCollapsiblePanel .toolbar-collapsible-inner); mengetuk strip ini langsung membuka Kalender & Hari Libur sehingga fitur dan data tetap utuh',
      '🧭 HAPUS TAB "Kalender" DARI NAVIGASI BAWAH: menghapus tombol tab Kalender dari bilah .bottom-nav karena akses kalender/pilih tanggal sudah tersedia lewat tombol tanggal "📅 Hari Ini (...)" di atas tabel',
      '⚖️ NAVIGASI BAWAH 4 TAB SIMETRIS: merapikan bilah bawah untuk 4 tombol tersisa (Tabel, Simak, Bagikan, Setelan) dengan flex: 1 1 0, min-width: 0, tinggi minimal 48px, jarak antar tombol seimbang, dan label proporsional',
      '📏 KOMPAKSI BARIS KONTROL TANGGAL & MENU ATAS: memperkecil padding .toolbar-strip (4px 6px), jarak antar tombol (.toolbar-top-flow gap 4px), tinggi/lebar tombol ◀ dan ▶ (34×34px), serta tinggi tombol "Hari Ini (...)" (34px, font 11.5px) agar area penilaian murid lebih lega',
      '🛠️ PERBAIKAN TUMPANG TINDIH TOMBOL "≡ Sem 2 ▼": menambahkan kelas .toolbar-toggle-ico dengan flex-shrink: 0, overflow: visible, gap 5px, serta ukuran badge room lebih ramping (padding 1px 6px, font 10px) agar ikon ☰, pill room, dan panah ▾ selalu sejajar rapi tanpa terpotong atau tertindih di layar HP sempit 360–420px'
    ],
    simplified: [
      'Versi aplikasi dinaikkan dari 3.0.0 menjadi 3.0.1 (aturan desimal MAJOR.MINOR.PATCH) dengan waktu rilis lengkap: 26 Desember 2026 • Pukul 00:39 WIB',
      'Seluruh riwayat versi sebelumnya (Versi 3.0.0, 2.9.10, dan versi lebih lama) dipertahankan utuh di modal Riwayat Versi Aplikasi',
      'Sinkronisasi cache-busting ?v=3.0.1 di index.html, wali.html, lihat.html, manifest.json, js/header-anims.js (ASSET_VER = 3.0.1), #welcomeVerLabel (3.0.1), dan Service Worker sw.js (CACHE_NAME = jurnal-hafalan-v3.0.1)'
    ]
  },
  {
    ver: 'Versi 3.0.0',
    date: '25 Desember 2026 • Pukul 22:16 WIB',
    added: [
      '🔄 SINKRONISASI OTOMATIS extraSetoran → TABEL SURAH UTAMA (UNIVERSAL): saat surah baru ditambahkan, rentang ayat diubah, surah dipindah antar semester, data lama dimuat/direstore, atau setoran ekstra dicatat, hafalan murid di extraSetoran dicocokkan otomatis berdasarkan nomor surah (surahNum) atau nama yang dinormalisasi (abaikan spasi, strip, apostrof & variasi ejaan)',
      '📐 ATURAN CAKUPAN PENUH & AMAN TANPA TIMPA: beberapa entri extraSetoran untuk surah yang sama digabung interval ayatnya (mendukung format seperti "1-10", "5", maupun "1-selesai"), dan hanya mengisi kolom tabel jika SELURUH rentang ayat kolom tercakup penuh; nilai manual guru tidak pernah ditimpa, serta proses bersifat idempoten tanpa duplikasi riwayat',
      '🚀 HITUNG ULANG BADGE EKSTRA UNIK PER ROOM: badge ekstra kini menghitung jumlah surah unik di extraSetoran yang belum masuk ke target room aktif — saat surah ditambahkan ke tabel dan tersinkron, angka badge otomatis turun sesuai sisa surah luar target',
      '☰ MENU ROOM PINDAH KE DALAM MENU LIPAT: baris tombol "Room: Sem 1 | Sem 2 | Semua" kini berada di dalam menu buka-tutup agar area tabel penilaian di layar HP jauh lebih lega, dengan indikator ringkas room aktif tampil langsung di tombol menu (mis. "Ketuk untuk melihat menu • Sem 2")'
    ],
    simplified: [
      'Aturan versi resmi dicatat di js/config.js (MAJOR.MINOR.PATCH maks. 9 per digit PATCH/MINOR → 2.9.10 dinormalisasi menjadi 3.0.0)',
      'Seluruh cache-busting (?v=3.0.0) & cache service worker (jurnal-hafalan-v3.0.0) disinkronkan di index.html, wali.html, lihat.html, js/header-anims.js & sw.js'
    ]
  },
  {
    ver: 'Versi 2.9.10',
    date: '22 Desember 2026 • Pukul 22:20 WIB',
    added: [
      '👑 ATURAN KETAT BINGKAI, MAHKOTA & EMAS PER ROOM: murid hanya mendapat bingkai animasi, mahkota, dan warna emas pada room tempat ia tuntas 100% tanpa pembulatan; di Sem 2 yang belum tuntas, tombol Bingkai otomatis terkunci (🔒 Bingkai) dan dibuka kembali saat 100% tercapai; di room Semua (Sem 1 | Sem 2), status Mumtaz hanya aktif bila KEDUA semester tuntas 100%; pindah room langsung menyinkronkan tabel & Profil Rapor Murid',
      '☰ MENU RINGKAS BUKA-TUTUP DI ATAS TABEL: panel tanggal, pencarian & urutan kini default tertutup agar ruang penilaian HP jauh lebih lega — ketuk "Ketuk untuk melihat menu" untuk membuka dan "Ketuk untuk menyembunyikan" untuk menutup (pilihan tersimpan otomatis)',
      '📱 PERBAIKAN UI HP (STANDAR anti-ui-slop): tombol, dropdown & input kini setinggi 40–42px, tidak ada lagi teks terpotong ("Cari nar", "Urut A"), kontras tajam WCAG AA, dan bebas scroll horizontal bocor di layar 360–420px',
      '🏞️ ANIMASI HEADER BARU — AIR TERJUN HUTAN TROPIS (waterfall): terintegrasi penuh dengan cache aset IndexedDB (asset-cache.js + waterfall.js), pembersihan destroy() aman, dan tampil cerah tanpa overlay gelap',
      '🕰️ TEKS JAM SPLIT-FLAP "MI PLUS DAFA": papan jadwal mekanik menampilkan "MI PLUS DAFA" agar muat utuh & rapi di 14 karakter',
      '🐠 PENYEMPURNAAN UNDER SEA: dukungan penuh & tampilan cerah tanpa bantalan gelap pada header Terumbu Karang Tropis'
    ],
    simplified: [
      'Aturan permanen anti-ui-slop & pengecekan find-skills dicatat di bagian atas AI_GUIDE.md',
      'Versi naik ke 2.9.10: cache-busting ?v=2.9.10 dan cache service worker baru jurnal-hafalan-v2.9.10'
    ]
  },
  {
    ver: 'Versi 2.9.7',
    date: '20 Desember 2026 • Pukul 14:00 WIB',
    added: [
      '🔀 PEMISAHAN KETAT SURAH ANTAR SEMESTER (TANPA DUPLIKAT): satu surah tidak bisa masuk Sem 1 dan Sem 2 sekaligus; pembersih otomatis aman menghapus duplikat dari Sem 2 dengan tetap mempertahankan seluruh nilai & riwayat arsip Sem 1, plus menu "🔀 Atur Sem 1 / Sem 2" untuk memindahkan surah antar semester dengan aman',
      '✏️ SEMUA 3 ROOM BISA DIEDIT & URUTAN MURID TETAP SAMA: [ Sem 1 ], [ Sem 2 ], dan [ Semua (Sem 1 | Sem 2) ] seluruhnya bisa diketuk langsung untuk mengedit nilai (langsung tersimpan ke semester pemiliknya), dilengkapi foto/avatar, klik profil, serta urutan baris murid yang konsisten di ketiga room',
      '👑 ATURAN BORDER & WARNA EMAS PER ROOM: pilihan bingkai murid tetap tersimpan di profil, namun tampilan bingkai animasi & warna emas (Mumtaz 100%) hanya aktif pada room tempat murid tersebut sudah tuntas 100%',
      '🛡️ ANTI LONG-PRESS SELECT & CONTEXT MENU: teks/UI aplikasi tidak lagi tersorot atau memunculkan menu konteks saat ditekan lama (kolom input, textarea, select, dan elemen editable tetap normal)',
      '⬅️ TOMBOL BACK ANDROID BERTINGKAT & KONFIRMASI KELUAR: menutup dialog/modal atau mundur 1 tingkat lebih dulu; jika sudah di Tabel utama, muncul konfirmasi "Yakin ingin keluar dari aplikasi?" dengan tombol "Ya, Keluar" dan "Tidak"',
      '📘 BUKU PANDUAN 1 BAB = 1 HALAMAN: tampilan awal berupa kartu daftar bab; ketuk 1 bab untuk membaca fokus 1 halaman lengkap dengan navigasi "← Daftar Bab", "Bab X dari Y", tombol huruf A-/A+, serta "‹ Bab Sebelumnya" / "Bab Berikutnya ›"'
    ],
    simplified: [
      'Versi naik ke 2.9.7: seluruh cache-busting css/js ?v=2.9.7 dan cache service worker baru jurnal-hafalan-v2.9.7'
    ]
  },
  {
    ver: 'Versi 2.9.6',
    date: '20 Desember 2026 • Pukul 12:25 WIB',
    added: [
      '🛠️ FIX CARRY-OVER KOSONG: setelah "📦 Tutup Semester & Mulai Semester Baru", tabel semester baru tidak lagi kosong di hari pertama — nilai TERBAIK per blok (kunci murid_surah_range) dari seluruh tanggal carry-over (mis. seluruh capaian Al-Fajr) kini disuntikkan langsung ke catatan tanggal hari ini, sementara riwayat tanggal lama tetap tersimpan utuh untuk log historis',
      '🛠️ FIX SURAH SEMESTER 1 TERBAWA: target surah semester baru kini HANYA berisi surah carry-over (mis. Al-Fajr) — sisa target surah semester 1 tidak lagi ikut terbawa; langsung setelah masuk semester baru muncul dialog "➕ Tambah Surah" berisi surah-surah semester lama (sekali ketuk untuk menambah, lengkap dengan bloknya) plus pembuat surah custom guru (nama + blok rentang ayat per baris), dan tombol cepat yang sama ada di panel 📅 Manajemen Semester',
      '📅 3-MODE PEMILIH SEMESTER DI ATAS TABEL GURU (bila ada arsip semester): [🟢 Sem Aktif] tabel aktif yang bisa diedit normal • [📦 Arsip Sem 1] tabel read-only semester lama — murid tuntas sampai batas semester itu otomatis 100% emas + mahkota 👑 • [📚 Semua (Sem 1 | Sem 2)] tabel gabungan setahun penuh read-only: kolom surah Semester 1 di kiri, SEKAT VERTIKAL TEBAL BERLABEL "SEM 1 | SEM 2" di tengah, kolom surah Semester 2 di kanan, ditutup kolom persen Sem 1, Sem 2 & Total',
      '📐 SEKAT TABEL YANG JELAS: setiap batas pergantian surah kini bergaris vertikal tipis abu (2px) di header maupun sel baris murid, sementara batas pergantian SEMESTER pada mode gabungan jauh lebih tebal & kontras (4px emas dengan kolom pemisah berlatar amber berlabel SEM 1 | SEM 2) — beda surah vs beda semester langsung terlihat dalam sekali pandang',
      '↩️ TOMBOL UNDO DIRAPIKAN: tombol mengambang "↩️ Urungkan" yang menutupi sel tabel dihapus dan diganti ikon kecil ↩️ + angka di toolbar atas tabel (hanya muncul saat ada perubahan yang bisa diurungkan); toast urungkan hapus tanggal/tabel ekstra kini tampil sebagai strip tipis di atas menu bawah (bukan tombol menumpuk) dengan tombol tutup × dan otomatis hilang dalam 5 detik',
      '💾 PEMULIHAN AMAN: Impor/Pulihkan file cadangan .json terverifikasi mengembalikan utuh struktur semester v2.9.5+ (metaSemester, arsipSemester, carryOverSemester) bersama surahs, history & students — migrasi tetap berjalan otomatis pada data lama'
    ],
    simplified: [
      'Versi naik ke 2.9.6: seluruh cache-busting css/js ?v=2.9.6 dan cache service worker baru jurnal-hafalan-v2.9.6'
    ]
  },
  {
    ver: 'Versi 2.9.5',
    date: '20 Desember 2026 • Pukul 07:35 WIB',
    added: [
      '📅 MANAJEMEN SEMESTER (menu baru di Setelan): atur Tahun Ajaran & Semester Aktif (1/2), kelola target surah khusus per semester, tombol "📦 Tutup Semester & Mulai Semester Baru" — semester lama diarsipkan read-only (nilai, absen, target & persentase akhir tetap bisa dilihat), file cadangan .json otomatis terunduh sebelum menutup, dan semester baru terbuka dengan daftar murid (nama, foto, avatar & bingkai) otomatis terbawa',
      '⏩ PINDAHKAN SURAH KE SEMESTER BERIKUTNYA (carry-over): surah yang terlanjur disetor semester ini padahal target semester depan (mis. Al-Fajr) dikeluarkan dari pembagi target — murid yang menuntaskan seluruh blok tersisa langsung terhitung Mumtaz 100% emas + mahkota 👑; seluruh nilai blok surah itu beserta riwayat tanggalnya TIDAK dihapus, tersimpan di penampungan carry-over dan otomatis muncul kembali saat semester baru dibuka',
      '🔁 LANJUTKAN DARI KELAS/SEMESTER SEBELUMNYA saat pendaftaran jurnal baru: wizard kini punya input Tahun Ajaran + pilihan Semester 1/2 dan opsi melanjutkan jurnal lama — memakai file backup .json atau menarik langsung dari jurnal lain dalam Kode Lembaga yang sama (Kode + PIN pimpinan divalidasi langsung di server Cloudflare Worker; tanpa PIN benar daftar kelas tidak pernah dikirim, jurnal lama tetap utuh sebagai arsip, guru baru mendapat Kode Jurnal & PIN sendiri) — murid beserta foto, avatar & bingkai ikut terbawa lengkap dengan rangkuman hafalan terakhir',
      '📊 PEMILIH SEMESTER di halaman murid & wali (lihat.html / wali.html): dropdown ringkas "📅 Semester" di atas konten — pilih Semester Aktif atau arsip semester sebelumnya; persentase capaian, Mumtaz 100% emas, Peta Juz 30, Rerata 4 Aspek & Cetak PDF otomatis mengikuti semester yang dipilih, sementara privasi wali ("Perlu Dibimbing Lebih < 50%" hanya jumlah, tanpa nama) tetap terjaga di semua semester',
      '🌸 PERHITUNGAN KEHADIRAN MENGHORMATI HARI LIBUR: hari yang ditandai libur (oleh guru maupun pimpinan madrasah) kini dikecualikan dari rekap kehadiran murid di halaman hasil, arsip semester & laporan',
      '🧳 MIGRASI DATA AMAN: jurnal lama v2.9.4 otomatis diberi struktur semester berlabel "Semester 1" + arsip lama fitur v2.5 ikut dipindahkan ke Arsip Semester — tanpa menghapus satu pun nilai, kehadiran, foto, avatar, bingkai atau catatan; ikut sinkron ke Cloud (D1) & backup .json'
    ],
    simplified: [
      'Menu Setelan ➝ Cloud & Cadangan kini membuka panel Manajemen Semester yang menyatukan tombol arsip lama (Tutup & Arsipkan Semester / Lihat Arsip)',
      'Versi naik ke 2.9.5: seluruh cache-busting css/js ?v=2.9.5 dan cache service worker baru jurnal-hafalan-v2.9.5'
    ]
  },
  {
    ver: 'Versi 2.9.4',
    date: '19 Desember 2026 • Pukul 18:45 WIB',
    added: [
      '📱 INSTAL SEBAGAI APLIKASI KINI AKTIF di Chrome Android: Chrome selama ini menolak dengan pesan "Aplikasi ini tidak dapat diinstal" karena manifest, ikon PNG & service worker belum ada — kini ketiga syaratnya lengkap, sehingga muncul opsi "Install app / Tambahkan ke layar utama" dan jurnal terbuka layar penuh ala aplikasi native (standalone, portrait) dengan ikon sendiri di launcher HP',
      '🧩 manifest.json baru: nama "Jurnal Hafalan Al-Qur\'an Pro" (short name "Jurnal Hafalan"), warna tema biru #0284c7 & latar #f8fafc, ikon PNG 192×192 dan 512×512 (purpose "any" + "maskable") — tampil rapi di launcher Android maupun layar utama iPhone (apple-touch-icon)',
      '⚙️ Service Worker baru (sw.js) offline-first: halaman, CSS & JS memakai strategi network-first agar pembaruan versi langsung terbaca, aset inti (3 halaman + seluruh css/js + ikon) di-pra-cache saat install, cache versi lama otomatis dibuang saat service worker baru aktif — dan permintaan POST serta seluruh API Cloud (workers.dev) TIDAK PERNAH di-cache supaya data sinkronisasi D1 selalu segar',
      '🖼️ Favicon PNG buku Al-Qur\'an kini terpasang di index.html, lihat.html & wali.html — tab browser, daftar aplikasi & layar utama tidak lagi memakai ikon kosong',
      '🔢 Versi naik ke 2.9.4 dan cache-busting seluruh css/js naik ke ?v=2.9.4 agar perangkat murid & wali langsung menerima berkas terbaru tanpa cache lama'
    ],
    simplified: []
  },
  {
    ver: 'Versi 2.9.3',
    date: '19 Desember 2026 • Pukul 11:00 WIB',
    added: [
      '🛠️ PERBAIKAN KRITIS SIMAK EKSTRA: chip blok ayat di 📚 Bank Ummi & tombol "⏩ Semua blok" kini mengirim nama surah lewat atribut data-* (pola table-simak.js) — tombol pada 17 surah bertanda petik (Al-A\'la, Ali \'Imran, An-Nisa\', Saba\', dll) tidak lagi memunculkan "Uncaught SyntaxError: missing ) after argument list" dan bisa dinilai normal kembali',
      '🛠️ HALAMAN MURID & WALI TIDAK LAGI BEKU: kartu "Info Hari Libur & Jam Kosong" sebelumnya dipasang ulang terus-menerus oleh pengamat DOM (tiap 250 ms) — kini HTML kartu dibandingkan dulu & DOM hanya ditulis ulang bila isinya benar-benar berubah, dengan pengamat diputus sesaat + flag penjaga saat modul menulis',
      '🔒 KEAMANAN HALAMAN MURID & WALI: alasan hari libur / jam kosong kini di-escape (escapeHTML) sebelum tampil sehingga teks bertanda <, >, & petik tidak bisa menyuntikkan kode HTML (XSS); ditambah indikator kecil "… +N entri lainnya" bila penanda lebih dari 12 entri'
    ],
    simplified: []
  },
  {
    ver: 'Versi 2.9.2',
    date: '19 Desember 2026 • Pukul 01:45 WIB',
    added: [
      '🌸 HARI LIBUR & JAM KOSONG DUA LAPIS: guru menandai Hari Libur / Jam Kosong / Sesi Pengganti kelas langsung di Kalender Pertemuan (rentang tanggal + alasan, dengan konfirmasi pengaman data — catatan nilai tidak pernah terhapus); Pimpinan Lembaga menetapkan Libur Madrasah & hari non-sesi rutin mingguan lewat tab 📅 Kalender di Dasbor Pimpinan — semuanya tersinkron ke Cloud (D1) dan otomatis diterima seluruh guru serta halaman murid & wali',
      '📅 KALENDER v2.9.2 dengan 3 status sel ramah mata (kontras WCAG AA): hijau = pertemuan tercatat, biru = libur, oranye = jam kosong, plus titik ungu sesi pengganti — lengkap dengan chip rekap hitungan hari Efektif / Libur / Jam Kosong tiap bulan',
      '📄 STRIP REKAP TANGGAL di atas tabel jurnal: status tanggal aktif (Efektif / Libur / Jam Kosong beserta alasannya) + rekap bulan berjalan, dan ikut tercetak saat ekspor JPG/PDF',
      '↩️ SNAPSHOT URUNGKAN (8 detik): "Hapus Catatan Tanggal" dan "Kosongkan Tabel Ekstra" kini bisa dibatalkan dengan satu ketuk tombol biru ↩️ Urungkan yang muncul sesaat setelah penghapusan',
      '🐢 MODE HEMAT ANIMASI di Setelan → Tema & Tampilan: matikan seluruh animasi & latar 3D seketika untuk HP lemah / hemat baterai — otomatis ikut aktif bila sistem HP mengatur "kurangi gerakan" (prefers-reduced-motion)',
      '🔄 Halaman murid & wali (lihat.html / wali.html) kini menampilkan kartu info ramah Hari Libur & Jam Kosong (dua lapis: guru + pimpinan) dan tombol "Coba Lagi" saat data gagal dimuat',
      '🔐 Tab 👔 Tim di dasbor pimpinan kini mengingatkan bahwa PIN & peran pimpinan divalidasi langsung di sisi server (Cloudflare Worker)'
    ],
    simplified: []
  },
  {
    ver: 'Versi 2.9.1',
    date: '18 Desember 2026 • Pukul 13:00 WIB',
    added: [
      '🎀 BORDER BERGERAK kini tampil juga di halaman baca-saja: lihat.html (link murid & wali kelas) dan wali.html (link wali murid) kini memuat bingkai avatar animasi pilihan murid — sakura berjatuhan, petir, api naga, dan kawan-kawan lainnya — persis seperti tabel di aplikasi utama',
      '✍️ TARGET CUSTOM saat pendaftaran: langkah 3 wizard kini punya pilihan "Custom — Susun Sendiri Surah & Ayatnya" — pilih surah dari daftar 114 surah, tulis blok ayatnya (kosongkan = otomatis satu blok penuh), susun berapa pun surah, urutkan, dan jadikan target semester jurnal baru',
      '⭐ PRESET CUSTOM PER GURU: di tab "Preset Saya" ada tombol "Buat Preset Custom" — susun daftar blok dari nol (atau salin blok tabel hari ini) tanpa mengubah tabel; preset tersimpan per jurnal guru sendiri, tidak tercampur guru lain, sementara Bank Ummi tetap jadi preset standar sekolah',
      '🗑️ HAPUS TANGGAL KALENDER (2 cara): ketuk tanggal hijau di Kalender Pertemuan untuk memilih "Buka" atau "Hapus Catatan", dan ada daftar "Kelola Tanggal Tercatat" dengan tombol hapus per tanggal — nilai, kehadiran & setoran ekstra tanggal itu ikut terhapus (konfirmasi dulu), pas untuk salah tekan 31 Desember',
      '🗑️ HAPUS TABEL HAFALAN EKSTRA: tabel Simak Ekstra kini punya tombol "Kosongkan Tabel Ekstra Hari Ini" — seluruh blok & nilai ekstra tanggal aktif terhapus sekaligus dengan konfirmasi',
      '👁️ Mode Pantau Rekan kini tanpa menu Pengaturan: tombol ⚙️ Setelan disembunyikan dari navigasi bawah dan aksesnya dijaga — keluar mode cukup lewat tombol "Keluar" di banner read-only',
      '🏛️ HAPUS AKUN PIMPINAN: di dasbor pimpinan tab 👔 Tim, Kepala Madrasah dapat menghapus akun pimpinan lain, dan setiap pimpinan dapat menghapus akunnya sendiri ("Hapus Akun Saya") — cocok untuk akun uji-coba; data jurnal kelas tidak terpengaruh',
      '🚀 Pintasan baru "Ekstra" di toolbar layar utama: tabel Simak Hafalan Ekstra kini bisa dibuka langsung tanpa lewat profil murid atau Mode Simak'
    ],
    simplified: [
      'Ringkasan pendaftaran (langkah 4) kini menampilkan pilihan Target Hafalan, termasuk hitungan surah & blok saat memakai Custom'
    ]
  },
  {
    ver: 'Versi 2.9.0',
    date: '18 Desember 2026 • Pukul 13:00 WIB',
    added: [
      '🤝 Mode Pantau Rekan Guru KEMBALI atas permintaan guru: tombol "Pantau Rekan Guru" muncul lagi di layar awal, saklar "Izinkan Rekan Guru Memantau" aktif kembali di Setelan Cloud & Keamanan — intip jurnal rekan yang membuka akses (baca-saja, tanpa PIN, per Kode Lembaga)',
      '🎭 40 AVATAR BARU resolusi tinggi (2048px) terpisah per peran: 10 avatar guru cowok, 10 guru cewek, 10 murid cowok, 10 murid cewek (seragam sekolah, pramuka, paskibra, sains, seni, bola, gamer, dll). Guru hanya bisa memakai avatar guru, murid hanya avatar murid — dan keduanya bisa mengunggah foto/gambar sendiri langsung dari galeri pemilih avatar',
      '📚 Tambah kolom Simak Hafalan Ekstra kini bisa dari PRESET: tab Bank Ummi (ketuk chip blok ayat juz 1–30, bisa banyak sekaligus, ada tombol "Semua blok" per surah) dan tab Preset Saya (simpan susunan blok dengan nama, sekali ketuk "Terapkan" langsung mengisi seluruh kolom tabel)',
      '👤 Halaman hasil (lihat.html untuk murid & wali kelas, serta tab Perkembangan Kelas di wali.html) berubah TOTAL menjadi TABEL PENUH seperti aplikasi utama: kop sekolah berlogo, tabel ber-border dengan kepala surah 2 baris, avatar murid, badge kehadiran, kotak nilai berwarna (✓/B/-b/✕), bar capaian per baris & keterangan nilai — tetap read-only dan TANPA menu navigasi bawah'
    ],
    simplified: [
      '🖼️ Avatar tidak lagi PECAH saat diperbesar: kini ada cache zoom 1024px (foto unggahan disimpan 512px untuk tabel + 1024px untuk tampilan besar, avatar bawaan memakai file asli 2048px) — browser hanya mengecilkan gambar, tidak pernah memperbesar',
      '📷 Unggah foto (guru & murid) kini dipotong rapi di tengah (tanpa gepeng) dan tersimpan resolusi tinggi',
      'Avatar couple lama (v2.6 ke bawah) tidak lagi ditawarkan di pemilih; pilihan lama yang sudah terpasang di data tetap tampil normal',
      'Halaman baca-saja kini ramah cetak: tabel tidak terpotong antarhalaman saat disimpan PDF'
    ]
  },
  {
    ver: 'Versi 2.7.0',
    date: '17 Desember 2026 • Pukul 08:00 WIB',
    added: [
      '👤 Halaman Hasil untuk MURID (lihat.html): murid kini bisa melihat hasil hafalan dari rumah — seluruh tabel capaian kelas, daftar murid, dan membuka profil lengkap siapa saja (termasuk profil teman) untuk saling memotivasi; read-only tanpa login, dibagikan guru via tombol di menu Bagikan',
      '🧑‍🏫 Halaman Hasil untuk WALI KELAS: pantau perkembangan kelas dari rumah — rata-rata capaian, jumlah murid 100%, murid yang perlu dibimbing, podium 3 besar & tabel kehadiran per murid (read-only)',
      '🔗 Tombol baru "Buat & Bagikan Tautan Murid / Wali Kelas" di menu 📤 Bagikan: membuat tautan WhatsApp siap kirim untuk kedua peran sekaligus'
    ],
    simplified: [
      'PERBAIKAN TUNTAS Menu Bawah yang hilang: menu navigasi (Tabel, Simak, Kalender, Bagikan, Setelan) kini DIPAKU PERMANEN ke dasar layar (position: fixed) — tidak mungkin lagi terdorong keluar layar oleh salah ukur tinggi di WebView Android; konten diberi ruang kosong di bawah agar baris terakhir tidak tertutup',
      '🚀 Tampilan Setoran Ekstra di profil murid diubah menjadi TABEL rapi (tanggal, surah & blok, nilai, catatan) — sama rapi di halaman wali murid',
      '🌈 Efek cahaya emas murid 100% DIRENDAHKAN total agar tidak lagi membuat lag: tanpa animasi, tanpa gradient, tanpa pendar/berkilau — penanda emas tetap jelas (latar kuning lembut, persen cokelat keemasan, lingkaran avatar emas tipis)',
      '🔒 PRIVASI: fitur "Pantau Rekan Guru" (intip data ustadz/ustadzah lain) DIKUNCI permanen — tombolnya dihapus dari layar awal, saklar di Setelan diganti papan terkunci, dan akses jurnal rekan diblokir; data kelas hanya bisa diakses Anda, Pimpinan Lembaga, dan tautan baca-saja yang Anda bagikan sendiri (wali murid, murid & wali kelas)'
    ]
  },
  {
    ver: 'Versi 2.6.0',
    date: '16 Desember 2026 • Pukul 15:30 WIB',
    added: [
      '🚀 Setoran Ekstra (Luar Target Semester): tempat mencatat hafalan murid yang melebihi target kelas (misalnya berlatih lagi di rumah bersama orang tua) — lengkap dengan surah, blok ayat, nilai, tanggal & catatan; tampil di profil murid, tabel (chip 🚀) dan Peta Juz 30, tanpa mengubah persen target kelas',
      'Unduh Awal Ayat Otomatis: begitu masuk aplikasi (atau selesai mengatur target surah/Bank Ummi), seluruh ayat surah target semester diunduh ke IndexedDB dengan indikator progres kecil — membuka ayat kini langsung muncul tanpa loading, bahkan saat offline',
      'Animasi Perayaan Surah Selesai: setiap kali satu surah tuntas utuh (semua bloknya Lancar/Baik), muncul perayaan bintang emas berputar + konfeti + getaran halus',
      'Cahaya Emas Bergerak: baris murid MUMTAZ 100% kini bersinar dengan kilau emas yang berjalan — nama, bar capaian, avatar berpendar & mahkota 👑 berdenyut; kotak juz 100% di Peta Juz juga bercahaya',
      'Buku Panduan dibangun ulang: kini 17 bab membahas SEMUA fitur dengan bahasa yang sangat mudah, langkah bernomor besar, daftar isi yang bisa diketuk untuk melompat, dan tombol perbesar huruf',
      'Isi panduan dipindah ke file terpisah (js/panduan-data.js) agar mudah diperbarui tanpa menyentuh kode aplikasi'
    ],
    simplified: [
      'Ekspor JPG/PDF kini otomatis mematikan seluruh animasi agar hasil cetak statis dan rapi',
      'Data ayat surah target kini diunduh sekali saja dan dipakai ulang (hemat kuota internet)'
    ]
  },
  {
    ver: 'Versi 2.5.1',
    date: '16 Desember 2026 • Pukul 12:15 WIB',
    added: [
      'Rombak total Bingkai Avatar Animasi: kini 10 desain dengan mekanik gerak berbeda tiap bingkai — Sakura Haru (kelopak berjatuhan), Sayap Peri (sayap berkedip), Mutiara Rosa (mutiara mengorbit), Petir Badai (kilat menyambar + denyut listrik), Api Naga (bara memuncak), Baja Perang (cincin baja ganda berlawanan arah) & Matahari Emas (sinar berputar)',
      'Bingkai Couple siap berdua: set Langit (Matahari Emas untuk cowok ♥ Bulan Lavender untuk cewek) dan set Istana (Mahkota Raja ♥ Mahkota Ratu) — cocok dipakai guru & murid atau dua murid sekaligus',
      'Tab kategori baru di pemilih bingkai: 👧 Cewek, 👦 Cowok & 💑 Couple dengan pratinjau animasi langsung',
      'Bingkai lama (v2.5.0) otomatis dipetakan ke desain baru yang setara — pilihan lama tidak hilang'
    ],
    simplified: [
      'Perbaikan Menu Bawah yang bisa menghilang di sebagian HP: tinggi layar kini mengikuti area dinamis Android (100dvh) dan ada Penjaga Menu Bawah yang memaku menu ke dasar layar bila terdorong keluar (termasuk saat keyboard muncul)',
      'Menu bawah kini menghormati safe-area HP notch/gesture bar (tidak lagi terpotong)',
      'Di tabel jurnal bingkai tampil ringkas (cincin saja) agar rapi, tidak menutupi nama & tetap ringan untuk 30+ murid — hiasan penuh tetap tampil di profil murid & header guru',
      'Cache css/js kini memakai nomor versi agar pembaruan selalu langsung terbaca di semua HP'
    ]
  },
  {
    ver: 'Versi 2.5.0',
    date: '16 Desember 2026 • Pukul 00:50 WIB',
    added: [
      'Peta Juz 30 Interaktif per murid: 30 kotak juz terwarnai dari data setoran (bisa dibuka dari profil murid, dasbor pimpinan & halaman wali) dengan rincian blok per surah',
      'Penilaian 4 Aspek per blok setoran: Tajwid, Makhraj, Kelancaran & Hafalan (skala 1–4) lewat tombol 🎯 di Mode Simak, lengkap dengan rerata otomatis di profil murid',
      'Grafik Perkembangan SVG tanpa pustaka eksternal: tren capaian harian per murid & rerata capaian per kelas di dasbor pimpinan',
      'Link Laporan untuk Wali Murid: halaman web baca-saja (wali.html) yang memuat data langsung dari Cloud, siap dibagikan via WhatsApp beserta TTD & kop sekolah',
      'Riwayat Versi Cloud (5 slot berputar): snapshot otomatis tiap ±6 jam saat ada perubahan, bisa dipulihkan kapan saja dari menu Setelan → Cloud & Cadangan',
      'Backup Otomatis Harian ke Cloud setiap aplikasi dibuka (baris BACKUP_ per tanggal, tidak mengganggu daftar rekan)',
      'Sinkronisasi Pintar: data yang tidak berubah tidak dikirim ulang ke server (hemat kuota D1 & lebih cepat di jaringan lemah)',
      'Pencarian Global 🌐 di toolbar: cari nama murid, panggilan, catatan guru, nama surah & rentang ayat, serta tanggal yang punya catatan nilai',
      'Bingkai Avatar Animasi ala game: 11 desain (Bunga Mekar, Kupu-Kupu Rosa, Permata Pink, Petir Biru, Api Ungu, Baja Emas, Lebah Madu, Bintang Jatuh, Aurora, Pelangi Pastel & Bulan Kristal) berkategori Perempuan, Laki-laki & Universal — untuk avatar guru maupun tiap murid, tersimpan & tersinkron ke Cloud'
    ],
    simplified: [
      'Seluruh kata "santri" diganti menjadi "murid" di seluruh aplikasi (identitas sekolah, bukan pondok)',
      'Kata "Halaqah" pada pencarian pimpinan diganti "Kelas"'
    ]
  },
  {
    ver: 'Versi 2.4.1',
    date: '15 Desember 2026 • Pukul 17:15 WIB',
    added: [
      'Dasbor Pimpinan kini memakai perintah login_pimpinan Worker: PIN divalidasi di server dan seluruh kelas (termasuk yang saklar Pantau Rekan-nya OFF) termuat dalam satu panggilan — lebih cepat & hemat kuota',
      'Akun Pimpinan kini terdaftar di tabel pimpinan_accounts Worker sehingga fitur TTD Kepala Madrasah Terpusat tersinkron penuh: TTD otomatis tersuntik ke data setiap guru saat menarik data dari Cloud',
      'Akun pimpinan lama (sebelum versi ini) otomatis dipindahkan ke tabel pimpinan Worker saat login pertama kali',
      'Baris metadata lembaga tidak lagi ikut muncul sebagai "kelas" di dasbor pimpinan maupun sebagai "rekan" di daftar Pantau Rekan'
    ],
    simplified: [
      'PIN jurnal rekan guru kini langsung dibuang dari memori saat mode Pantau Rekan aktif (lebih aman)'
    ]
  },
  {
    ver: 'Versi 2.4',
    date: '15 Desember 2026 • Pukul 17:15 WIB',
    added: [
      'Sinkronisasi Cloud kembali normal: seluruh komunikasi data (Kirim ke Cloud, Tarik dari Cloud, Dasbor Pimpinan, Pantau Rekan Guru) kini memakai protokol Worker yang benar (perintah save / load / peer_list) sehingga data tidak lagi ditolak server',
      'Kode Jurnal kini dicocokkan otomatis (huruf besar/kecil) saat kirim & tarik data ke Cloudflare D1',
      'Pantau Rekan Guru kini memakai Kode Lembaga sekolah untuk memuat daftar rekan yang menyalakan saklar pantau'
    ],
    simplified: [
      'Perbaikan tombol & fungsi yang hilang di halaman Setelan, ekspor PDF/JPG, dan dasbor pimpinan (Versi stabil penuh)'
    ]
  },
  {
    ver: 'Versi 2.3',
    date: '14 Desember 2026',
    added: [
      'Layar Awal Bersih & Pendaftaran Bertahap (Wizard 4 Langkah) dengan tombol Selanjutnya & Kembali ala aplikasi perbankan',
      'Pilihan Kelas Terstruktur (Kelas 1–6 & Rombel 1 H / 2 WB / 3 B / 4 WD / 5 G) lengkap dengan keterangan kode lama (seperti 3.2) & kepanjangan nama tokoh agar mudah bagi ustadz/ustadzah senior',
      'Galeri 20 Avatar 3D Couple (10 Cowok & 10 Cewek) untuk Guru, Kelola Murid, dan Kartu Profil Murid',
      'Pre-Download & Cache Penuh ke IndexedDB (seluruh 20 avatar, foto profil, tanda tangan, dan teks Mushaf Al-Qur\'an diunduh sekali dan tersimpan permanen di perangkat untuk menghemat kuota/egress)',
      'Sinkronisasi Avatar Murid & Guru ke Cloud D1 agar otomatis muncul kembali saat keluar lalu masuk ulang atau pindah perangkat',
      'Pintu Rahasia Portal Pimpinan (ketuk Logo/Judul aplikasi 5× di layar awal) dengan akun individual tiap pimpinan & daftar Tim Pimpinan Lembaga',
      '6 Fitur Eksklusif Akun Pimpinan: Klasemen Antar-Kelas, Radar Keaktifan Jurnal, Pencarian Murid Lintas Kelas, Papan Pengumuman Pimpinan ke semua guru, Kop & TTD Kepala Madrasah Terpusat, serta Unduh Rekap Gabungan Se-Sekolah'
    ],
    simplified: [
      'Perbaikan zoom pratinjau Laporan JPG agar bisa diperbesar tajam dan digeser ke segala arah (kiri-kanan & atas-bawah)',
      'Perbaikan tanda tangan Guru & Kepala Madrasah pada pratinjau Piagam Mumtaz agar selalu muncul sempurna',
      'Perbaikan pembesaran foto profil murid untuk nama yang mengandung tanda petik satu (apostrof)'
    ]
  },
  {
    ver: 'Versi 2.2',
    date: '14 Desember 2026',
    added: [
      'Animasi Header 3D Full-Width (4 Adegan): Pemandangan 3D Bergerak, Ka\'bah & Tawaf 3D, Masjid 3D Bergerak, serta Huruf Hijaiyah, Nomor Arab & Harakat Berterbangan 3D',
      'Pengaturan Custom Khat Arab (Mushaf) & Font Huruf Utama dengan pilihan preset maupun upload file font sendiri (.ttf, .otf, .woff, .woff2)'
    ],
    simplified: [
      'Penyesuaian otomatis lebar panggung 3D terhadap ukuran layar HP'
    ]
  },
  {
    ver: 'Versi 2.1',
    date: '12 Desember 2026',
    added: [
      'Profil Murid Edisi Emas (Mumtaz 100%) dengan efek konfeti perayaan & Edisi Perak (Mutqin >= 75%)',
      'Cropper foto profil murid berbentuk lingkaran & pembesar foto profil layar penuh',
      'Bank Preset Pembagian Blok Ayat Metode Ummi lengkap dari Juz 1 sampai Juz 30',
      'Tanda tangan digital langsung di layar maupun unggah foto tanda tangan otomatis transparan'
    ],
    simplified: [
      'Pemotongan halaman PDF (A4/F4) otomatis tepat di garis antar-baris murid agar tidak terpotong'
    ]
  },
  {
    ver: 'Versi 2.0',
    date: '10 Desember 2026',
    added: [
      'Migrasi penuh ke penyimpanan hybrid IndexedDB (Offline-First) + Cloudflare Workers & D1 (Online Sync)',
      'Mushaf Utsmani Digital dengan pewarnaan Tajwid, terjemah Indonesia, audio murottal per ayat & fitur uji Tutup Kata',
      'Mode Simak Kartu Geser & Roda Uji Acak murid dan potongan ayat',
      'Arsip riwayat harian per tanggal & arsip tutup semester'
    ],
    simplified: [
      'Antarmuka ringan khusus perangkat Android tanpa ketergantungan layanan eksternal'
    ]
  }
];

// ==========================================
// DATA REFERENSI KELAS TERSTRUKTUR (1-6 & H, WB, B, WD, G)
// ==========================================
const KELAS_TINGKAT_LIST = ['1', '2', '3', '4', '5', '6'];

const KELAS_ROMBEL_LIST = [
  { num: '1', code: 'H',  full: "Hasyim Asy'ari" },
  { num: '2', code: 'WB', full: 'Wahab Hasbullah' },
  { num: '3', code: 'B',  full: 'Bisri Samsuri' },
  { num: '4', code: 'WD', full: 'Wahid Hasyim' },
  { num: '5', code: 'G',  full: 'Gus Dur' }
];

function buildKelasValue(tingkat, rombelNum) {
  const t = String(tingkat || '1').trim();
  const r = KELAS_ROMBEL_LIST.find(x => x.num === String(rombelNum) || x.code === String(rombelNum).toUpperCase());
  if (!r) return t;
  return `${t} ${r.code}`;
}

function parseKelasInfo(kelasStr) {
  const raw = String(kelasStr || '').trim();
  if (!raw) {
    return {
      tingkat: '1',
      rombelNum: '1',
      code: 'H',
      full: "Hasyim Asy'ari",
      shortLabel: '1 H',
      legacyLabel: '1.1',
      friendlyLabel: "1 H (Kode lama: 1.1 • Hasyim Asy'ari)"
    };
  }

  // Cocokkan format baru "3 WB" atau format lama "3.2"
  const mNew = raw.match(/^([1-6])\s*[-.]?\s*(H|WB|B|WD|G)$/i);
  if (mNew) {
    const t = mNew[1];
    const c = mNew[2].toUpperCase();
    const r = KELAS_ROMBEL_LIST.find(x => x.code === c) || KELAS_ROMBEL_LIST[0];
    return {
      tingkat: t,
      rombelNum: r.num,
      code: r.code,
      full: r.full,
      shortLabel: `${t} ${r.code}`,
      legacyLabel: `${t}.${r.num}`,
      friendlyLabel: `${t} ${r.code} (Kode lama: ${t}.${r.num} • ${r.full})`
    };
  }

  const mOld = raw.match(/^([1-6])\s*[.]\s*([1-5])$/);
  if (mOld) {
    const t = mOld[1];
    const n = mOld[2];
    const r = KELAS_ROMBEL_LIST.find(x => x.num === n) || KELAS_ROMBEL_LIST[0];
    return {
      tingkat: t,
      rombelNum: r.num,
      code: r.code,
      full: r.full,
      shortLabel: `${t} ${r.code}`,
      legacyLabel: `${t}.${r.num}`,
      friendlyLabel: `${t} ${r.code} (Kode lama: ${t}.${r.num} • ${r.full})`
    };
  }

  return {
    tingkat: '1',
    rombelNum: '1',
    code: '',
    full: '',
    shortLabel: raw,
    legacyLabel: raw,
    friendlyLabel: raw
  };
}

// ==========================================
// DAFTAR 40 AVATAR BARU v2.9.0 (RESOLUSI TINGGI 2048px) — TERPISAH PER PERAN
// role: 'guru' | 'murid' — guru hanya boleh avatar guru, murid hanya avatar murid.
// Avatar lama couple (cowok/…png, cewek/…png) tetap ada di folder untuk
// menampilkan pilihan lama milik data lama, namun tidak lagi ditawarkan di pemilih.
// ==========================================
const DEFAULT_AVATARS = [
  // ---- GURU COWOK (10) ----
  { role: 'guru', gender: 'cowok', theme: 'Guru Peci Hitam • Tablet', file: 'guru/cowok/1797472801341.jpg' },
  { role: 'guru', gender: 'cowok', theme: 'Guru Peci Hijau • Laptop', file: 'guru/cowok/1797472840244.jpg' },
  { role: 'guru', gender: 'cowok', theme: 'Guru Batik Marun • Buku', file: 'guru/cowok/1797472863173.jpg' },
  { role: 'guru', gender: 'cowok', theme: 'Guru Kopiah Abu • Menulis', file: 'guru/cowok/1797472883300.jpg' },
  { role: 'guru', gender: 'cowok', theme: 'Guru Senior Berpengalaman', file: 'guru/cowok/1797472905992.jpg' },
  { role: 'guru', gender: 'cowok', theme: 'Guru Peci Toska • Globe', file: 'guru/cowok/1797472938675.jpg' },
  { role: 'guru', gender: 'cowok', theme: 'Guru Sorban Putih • Evaluasi', file: 'guru/cowok/1797472960932.jpg' },
  { role: 'guru', gender: 'cowok', theme: 'Guru Peci Cokelat • Kopi', file: 'guru/cowok/1797472981034.jpg' },
  { role: 'guru', gender: 'cowok', theme: 'Guru Peci Putih • Mushaf', file: 'guru/cowok/1797472994351.jpg' },
  { role: 'guru', gender: 'cowok', theme: 'Guru Pelatih • Semangat', file: 'guru/cowok/1797473016027.jpg' },
  // ---- GURU CEWEK (10) ----
  { role: 'guru', gender: 'cewek', theme: 'Ustadzah Hijab Hitam • Tablet', file: 'guru/cewek/1797472823755.jpg' },
  { role: 'guru', gender: 'cewek', theme: 'Ustadzah Hijab Hijau • Laptop', file: 'guru/cewek/1797472851199.jpg' },
  { role: 'guru', gender: 'cewek', theme: 'Ustadzah Hijab Emas • Buku', file: 'guru/cewek/1797472874434.jpg' },
  { role: 'guru', gender: 'cewek', theme: 'Ustadzah Hijab Abu • Menulis', file: 'guru/cewek/1797472893294.jpg' },
  { role: 'guru', gender: 'cewek', theme: 'Ustadzah Senior Berpengalaman', file: 'guru/cewek/1797472907589.jpg' },
  { role: 'guru', gender: 'cewek', theme: 'Ustadzah Hijab Toska • Globe', file: 'guru/cewek/1797472947472.jpg' },
  { role: 'guru', gender: 'cewek', theme: 'Ustadzah Hijab Putih • Evaluasi', file: 'guru/cewek/1797472973020.jpg' },
  { role: 'guru', gender: 'cewek', theme: 'Ustadzah Hijab Cokelat • Kopi', file: 'guru/cewek/1797472988080.jpg' },
  { role: 'guru', gender: 'cewek', theme: 'Ustadzah Hijab Hijau • Mushaf', file: 'guru/cewek/1797473007714.jpg' },
  { role: 'guru', gender: 'cewek', theme: 'Ustadzah Pelatih • Semangat', file: 'guru/cewek/1797473024849.jpg' },
  // ---- MURID COWOK (10) ----
  { role: 'murid', gender: 'cowok', theme: 'Murid Seragam Merah', file: 'murid/cowok/1797481793505.jpg' },
  { role: 'murid', gender: 'cowok', theme: 'Murid Seragam Dasi Biru', file: 'murid/cowok/1797481844079.jpg' },
  { role: 'murid', gender: 'cowok', theme: 'Murid Berkacamata • Tablet', file: 'murid/cowok/1797481909736.jpg' },
  { role: 'murid', gender: 'cowok', theme: 'Murid Pramuka', file: 'murid/cowok/1797482014789.jpg' },
  { role: 'murid', gender: 'cowok', theme: 'Murid Batik Hijau • Mushaf', file: 'murid/cowok/1797482096491.jpg' },
  { role: 'murid', gender: 'cowok', theme: 'Murid Penggemar Bola', file: 'murid/cowok/1797482129334.jpg' },
  { role: 'murid', gender: 'cowok', theme: 'Murid Gamer', file: 'murid/cowok/1797482149436.jpg' },
  { role: 'murid', gender: 'cowok', theme: 'Murid Sains • Laboratorium', file: 'murid/cowok/1797482159712.jpg' },
  { role: 'murid', gender: 'cowok', theme: 'Murid Paskibra', file: 'murid/cowok/1797482184121.jpg' },
  { role: 'murid', gender: 'cowok', theme: 'Murid Seni Lukis', file: 'murid/cowok/1797482215460.jpg' },
  // ---- MURID CEWEK (10) ----
  { role: 'murid', gender: 'cewek', theme: 'Muridah Seragam Merah', file: 'murid/cewek/1797481807856.jpg' },
  { role: 'murid', gender: 'cewek', theme: 'Muridah Seragam Dasi Biru', file: 'murid/cewek/1797481861487.jpg' },
  { role: 'murid', gender: 'cewek', theme: 'Muridah Berkacamata • Tablet', file: 'murid/cewek/1797481960356.jpg' },
  { role: 'murid', gender: 'cewek', theme: 'Muridah Pramuka', file: 'murid/cewek/1797482053629.jpg' },
  { role: 'murid', gender: 'cewek', theme: 'Muridah Batik Hijau • Mushaf', file: 'murid/cewek/1797482107699.jpg' },
  { role: 'murid', gender: 'cewek', theme: 'Muridah Penggemar Bola', file: 'murid/cewek/1797482131904.jpg' },
  { role: 'murid', gender: 'cewek', theme: 'Muridah Gamer', file: 'murid/cewek/1797482151981.jpg' },
  { role: 'murid', gender: 'cewek', theme: 'Muridah Sains • Laboratorium', file: 'murid/cewek/1797482163832.jpg' },
  { role: 'murid', gender: 'cewek', theme: 'Muridah Paskibra', file: 'murid/cewek/1797482185499.jpg' },
  { role: 'murid', gender: 'cewek', theme: 'Muridah Seni Lukis', file: 'murid/cewek/1797482218160.jpg' },
  {role:'murid', gender:'cewek',theme:'Astronaut Ungu',file:'murid/cewek/studio-20.webp'},
  {role:'murid', gender:'cowok',theme:'Astronaut Ungu',file:'murid/cowok/studio-21.webp'},
  {role:'murid', gender:'cewek',theme:'Koki Mint',file:'murid/cewek/studio-22.webp'},
  {role:'murid', gender:'cowok',theme:'Koki Mint',file:'murid/cowok/studio-23.webp'},
];

// Avatar guru default (fallback ketika guru belum memilih avatar / foto)
const AVATAR_GURU_DEFAULT = 'guru/cowok/1797472801341.jpg';
// Avatar murid default (fallback tampilan tabel bila murid belum punya avatar/foto)
const AVATAR_MURID_DEFAULT = 'murid/cowok/1797481793505.jpg';

// ==========================================
// METADATA 114 SURAH AL-QUR'AN (UNTUK MUSHAF & AUDIO MUROTTAL)
// ==========================================
const SURAH_META = [
  { n: 1, name: "Al-Fatihah", ayat: 7 }, { n: 2, name: "Al-Baqarah", ayat: 286 }, { n: 3, name: "Ali 'Imran", ayat: 200 },
  { n: 4, name: "An-Nisa'", ayat: 176 }, { n: 5, name: "Al-Ma'idah", ayat: 120 }, { n: 6, name: "Al-An'am", ayat: 165 },
  { n: 7, name: "Al-A'raf", ayat: 206 }, { n: 8, name: "Al-Anfal", ayat: 75 }, { n: 9, name: "At-Taubah", ayat: 129 },
  { n: 10, name: "Yunus", ayat: 109 }, { n: 11, name: "Hud", ayat: 123 }, { n: 12, name: "Yusuf", ayat: 111 },
  { n: 13, name: "Ar-Ra'd", ayat: 43 }, { n: 14, name: "Ibrahim", ayat: 52 }, { n: 15, name: "Al-Hijr", ayat: 99 },
  { n: 16, name: "An-Nahl", ayat: 128 }, { n: 17, name: "Al-Isra'", ayat: 111 }, { n: 18, name: "Al-Kahf", ayat: 110 },
  { n: 19, name: "Maryam", ayat: 98 }, { n: 20, name: "Taha", ayat: 135 }, { n: 21, name: "Al-Anbiya'", ayat: 112 },
  { n: 22, name: "Al-Hajj", ayat: 78 }, { n: 23, name: "Al-Mu'minun", ayat: 118 }, { n: 24, name: "An-Nur", ayat: 64 },
  { n: 25, name: "Al-Furqan", ayat: 77 }, { n: 26, name: "Asy-Syu'ara'", ayat: 227 }, { n: 27, name: "An-Naml", ayat: 93 },
  { n: 28, name: "Al-Qasas", ayat: 88 }, { n: 29, name: "Al-'Ankabut", ayat: 69 }, { n: 30, name: "Ar-Rum", ayat: 60 },
  { n: 31, name: "Luqman", ayat: 34 }, { n: 32, name: "As-Sajdah", ayat: 30 }, { n: 33, name: "Al-Ahzab", ayat: 73 },
  { n: 34, name: "Saba'", ayat: 54 }, { n: 35, name: "Fatir", ayat: 45 }, { n: 36, name: "Yasin", ayat: 83 },
  { n: 37, name: "As-Saffat", ayat: 182 }, { n: 38, name: "Sad", ayat: 88 }, { n: 39, name: "Az-Zumar", ayat: 75 },
  { n: 40, name: "Ghafir", ayat: 85 }, { n: 41, name: "Fussilat", ayat: 54 }, { n: 42, name: "Asy-Syura", ayat: 53 },
  { n: 43, name: "Az-Zukhruf", ayat: 89 }, { n: 44, name: "Ad-Dukhan", ayat: 59 }, { n: 45, name: "Al-Jasiyah", ayat: 37 },
  { n: 46, name: "Al-Ahqaf", ayat: 35 }, { n: 47, name: "Muhammad", ayat: 38 }, { n: 48, name: "Al-Fath", ayat: 29 },
  { n: 49, name: "Al-Hujurat", ayat: 18 }, { n: 50, name: "Qaf", ayat: 45 }, { n: 51, name: "Az-Zariyat", ayat: 60 },
  { n: 52, name: "At-Tur", ayat: 49 }, { n: 53, name: "An-Najm", ayat: 62 }, { n: 54, name: "Al-Qamar", ayat: 55 },
  { n: 55, name: "Ar-Rahman", ayat: 78 }, { n: 56, name: "Al-Waqi'ah", ayat: 96 }, { n: 57, name: "Al-Hadid", ayat: 29 },
  { n: 58, name: "Al-Mujadilah", ayat: 22 }, { n: 59, name: "Al-Hasyr", ayat: 24 }, { n: 60, name: "Al-Mumtahanah", ayat: 13 },
  { n: 61, name: "As-Saff", ayat: 14 }, { n: 62, name: "Al-Jumu'ah", ayat: 11 }, { n: 63, name: "Al-Munafiqun", ayat: 11 },
  { n: 64, name: "At-Taghabun", ayat: 18 }, { n: 65, name: "At-Talaq", ayat: 12 }, { n: 66, name: "At-Tahrim", ayat: 12 },
  { n: 67, name: "Al-Mulk", ayat: 30 }, { n: 68, name: "Al-Qalam", ayat: 52 }, { n: 69, name: "Al-Haqqah", ayat: 52 },
  { n: 70, name: "Al-Ma'arij", ayat: 44 }, { n: 71, name: "Nuh", ayat: 28 }, { n: 72, name: "Al-Jinn", ayat: 28 },
  { n: 73, name: "Al-Muzzammil", ayat: 20 }, { n: 74, name: "Al-Muddassir", ayat: 56 }, { n: 75, name: "Al-Qiyamah", ayat: 40 },
  { n: 76, name: "Al-Insan", ayat: 31 }, { n: 77, name: "Al-Mursalat", ayat: 50 }, { n: 78, name: "An-Naba'", ayat: 40 },
  { n: 79, name: "An-Nazi'at", ayat: 46 }, { n: 80, name: "'Abasa", ayat: 42 }, { n: 81, name: "At-Takwir", ayat: 29 },
  { n: 82, name: "Al-Infitar", ayat: 19 }, { n: 83, name: "Al-Mutaffifin", ayat: 36 }, { n: 84, name: "Al-Insyiqaq", ayat: 25 },
  { n: 85, name: "Al-Buruj", ayat: 22 }, { n: 86, name: "At-Tariq", ayat: 17 }, { n: 87, name: "Al-A'la", ayat: 19 },
  { n: 88, name: "Al-Ghasyiyah", ayat: 26 }, { n: 89, name: "Al-Fajr", ayat: 30 }, { n: 90, name: "Al-Balad", ayat: 20 },
  { n: 91, name: "Asy-Syams", ayat: 15 }, { n: 92, name: "Al-Lail", ayat: 21 }, { n: 93, name: "Ad-Duha", ayat: 11 },
  { n: 94, name: "Asy-Syarh", ayat: 8 }, { n: 95, name: "At-Tin", ayat: 8 }, { n: 96, name: "Al-'Alaq", ayat: 19 },
  { n: 97, name: "Al-Qadr", ayat: 5 }, { n: 98, name: "Al-Bayyinah", ayat: 8 }, { n: 99, name: "Az-Zalzalah", ayat: 8 },
  { n: 100, name: "Al-'Adiyat", ayat: 11 }, { n: 101, name: "Al-Qari'ah", ayat: 11 }, { n: 102, name: "At-Takasur", ayat: 8 },
  { n: 103, name: "Al-'Asr", ayat: 3 }, { n: 104, name: "Al-Humazah", ayat: 9 }, { n: 105, name: "Al-Fil", ayat: 5 },
  { n: 106, name: "Quraisy", ayat: 4 }, { n: 107, name: "Al-Ma'un", ayat: 7 }, { n: 108, name: "Al-Kausar", ayat: 3 },
  { n: 109, name: "Al-Kafirun", ayat: 6 }, { n: 110, name: "An-Nasr", ayat: 3 }, { n: 111, name: "Al-Lahab", ayat: 5 },
  { n: 112, name: "Al-Ikhlas", ayat: 4 }, { n: 113, name: "Al-Falaq", ayat: 5 }, { n: 114, name: "An-Nas", ayat: 6 }
];

// ==========================================
// STATE GLOBAL & VARIABEL SESI APLIKASI
// ==========================================
const DEVICE_ID = 'DEV_' + Math.random().toString(36).substring(2, 10) + '_' + Date.now().toString(36);

let state = {
  setupDone: false,
  guru: '',
  guruAvatar: '',
  sekolah: '',
  alamat: '',
  kelas: '',
  kota: '',
  kepsek: '',
  kodeLembaga: '',
  syncId: '',
  pin: '',
  lembagaPin: '',
  allowPeerView: false,
  uiTheme: 'daylight',
  customPrimary: '#0284c7',
  customAccent: '#f59e0b',
  uiFont: 'default',
  arabFont: 'default',
  tblFontSize: 13,
  cellWidth: 44,
  guideFontSize: 14,
  bgHeader: 2,
  targetDate: '',
  meetingsPerWeek: 3,
  legend: {
    good: 'Lancar',
    mid: 'Baik',
    bad: 'Belum lancar',
    note: 'Absen'
  },
  students: [],
  surahs: [],
  history: {},
  archives: [],
  metaSemester: { tahunAjaran: '', semesterAktif: 1, label: 'Semester 1' },
  arsipSemester: [],
  carryOverSemester: { surahs: [], marksByDate: {}, dariLabel: '' },
  ekstraPresets: [],
  customMediaSync: {},
  updatedAt: 0,
  deviceId: DEVICE_ID
};

let localMedia = {
  logo: '',
  photo: '',
  ttdGuru: '',
  ttdKepsek: '',
  studentPhotos: {},
  studentPhotosZoom: {},
  photoZoom: '',
  customUiFontData: '',
  customUiFontName: '',
  customArabFontData: '',
  customArabFontName: ''
};

let cachedDefaultAvatars = {};
let cachedAvatarZoom = {};
let lembagaMetaCache = null;

let currentDate = getTodayYMD();
let undoStack = [];
let redoStack = [];
let isPeerReadOnlyMode = false;
let isPimpinanMode = false;
let currentPimpinanAccount = null;
let pimpinanClassesCache = [];
let peerClassesCache = [];
let currentPimpinanKode = '';
let lastSyncTimeStr = 'Belum pernah';
let lastSyncErrorMsg = '';
let syncDebounceTimer = null;

function isCloudConfigured() {
  return CLOUD_API_URL &&
    CLOUD_API_URL.startsWith('http') &&
    !CLOUD_API_URL.includes('ISI-SUBDOMAIN-KAMU');
}

function getCloudBaseUrl() {
  return CLOUD_API_URL.replace(/\/+$/, '');
}

// ==========================================
// FUNGSI BANTU TANGGAL, TEKS, PIN, MODAL, TEMA & FONT
// ==========================================
function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getTodayYMD() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatTanggalIndo(ymd) {
  if (!ymd || ymd.length < 10) return '-';
  const bulan = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const p = ymd.split('-');
  const mIdx = parseInt(p[1], 10) - 1;
  return `${parseInt(p[2], 10)} ${bulan[mIdx] || p[1]} ${p[0]}`;
}

function formatTanggalPendek(ymd) {
  if (!ymd || ymd.length < 10) return 'Hari Ini';
  const bln = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const p = ymd.split('-');
  return `${parseInt(p[2], 10)} ${bln[parseInt(p[1], 10) - 1] || p[1]} ${p[0]}`;
}

function togglePinEye(inputId, btnEl) {
  const inp = document.getElementById(inputId);
  if (!inp) return;
  if (inp.type === 'password') {
    inp.type = 'text';
    if (btnEl) btnEl.textContent = '🙈';
  } else {
    inp.type = 'password';
    if (btnEl) btnEl.textContent = '👁️';
  }
}

let toastTimer = null;
function showToast(msg, type = 'normal') {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.className = 'toast show' + (type === 'online' ? ' online-toast' : type === 'error' ? ' error-toast' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = 'toast'; }, 2800);
}

function updateSyncDot(status) {
  const dot = document.getElementById('syncDot');
  if (!dot) return;
  const label = {
    pending: 'Perubahan lokal menunggu pengiriman',
    error: lastSyncErrorMsg || 'Sinkronisasi gagal',
    syncing: 'Sinkronisasi berlangsung',
    online: 'Tersinkron'
  }[status] || 'Status Cloud';
  const nav = document.getElementById('navSetelan');
  if (nav) {
    const count = ['pending','error'].includes(status) ? '1' : '';
    nav.dataset.alert = count;
    nav.setAttribute('aria-label', count ? 'Setelan, 1 pemberitahuan sinkronisasi' : 'Setelan');
  }
  dot.title = label;
  dot.setAttribute('aria-label', label);
  let notice = document.getElementById('syncNotice');
  if (!notice) {
    notice = document.createElement('div');
    notice.id = 'syncNotice';
    notice.setAttribute('role', 'status');
    document.body.prepend(notice);
  }
  notice.hidden = !['pending', 'error'].includes(status);
  notice.textContent = notice.hidden ? '' : label;
  dot.className = 'sync-dot ' + (status || '');
}

function shiftHexColor(hex, amount) {
  try {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c.split('').map(x => x + x).join('');
    const num = parseInt(c, 16);
    let r = Math.min(255, Math.max(0, (num >> 16) + amount));
    let g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + amount));
    let b = Math.min(255, Math.max(0, (num & 0x0000FF) + amount));
    return '#' + (0x1000000 + (r << 16) + (g << 8) + b).toString(16).slice(1);
  } catch (e) {
    return hex;
  }
}

function terapkanFontKustom() {
  const uiChoice = state.uiFont || 'default';
  const arabChoice = state.arabFont || 'default';

  const webFonts = [];
  if (['Poppins', 'Nunito', 'Merriweather'].includes(uiChoice)) {
    webFonts.push(uiChoice.replace(/\s+/g, '+') + ':wght@400;600;700;800');
  }
  if (['Scheherazade New', 'Noto Naskh Arabic', 'Lateef'].includes(arabChoice)) {
    webFonts.push(arabChoice.replace(/\s+/g, '+') + ':wght@400;700');
  }

  let linkEl = document.getElementById('dynamicWebFontLink');
  if (webFonts.length > 0) {
    if (!linkEl) {
      linkEl = document.createElement('link');
      linkEl.id = 'dynamicWebFontLink';
      linkEl.rel = 'stylesheet';
      document.head.appendChild(linkEl);
    }
    linkEl.href = `https://fonts.googleapis.com/css2?${webFonts.map(f => 'family=' + f).join('&')}&display=swap`;
  }

  let fontFaceRules = '';
  let uiFamily = `'Segoe UI', Roboto, Helvetica, Arial, sans-serif`;
  let arabFamily = `'Amiri', 'Scheherazade New', 'Traditional Arabic', serif`;

  if (uiChoice === 'custom' && localMedia.customUiFontData) {
    fontFaceRules += `
      @font-face {
        font-family: 'CustomUserUiFont';
        src: url('${localMedia.customUiFontData}');
        font-display: swap;
      }
    `;
    uiFamily = `'CustomUserUiFont', 'Segoe UI', Roboto, sans-serif`;
  } else if (uiChoice !== 'default' && uiChoice !== 'custom') {
    uiFamily = `'${uiChoice}', 'Segoe UI', Roboto, sans-serif`;
  }

  if (arabChoice === 'custom' && localMedia.customArabFontData) {
    fontFaceRules += `
      @font-face {
        font-family: 'CustomUserArabFont';
        src: url('${localMedia.customArabFontData}');
        font-display: swap;
      }
    `;
    arabFamily = `'CustomUserArabFont', 'Amiri', serif`;
  } else if (arabChoice !== 'default' && arabChoice !== 'custom') {
    arabFamily = `'${arabChoice}', 'Amiri', serif`;
  }

  let styleEl = document.getElementById('dynamicCustomFontStyle');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'dynamicCustomFontStyle';
    document.head.appendChild(styleEl);
  }

  styleEl.textContent = `
    ${fontFaceRules}
    body, button, input, select, textarea, .modal-box, .sheet-wrap {
      font-family: ${uiFamily} !important;
    }
    .ayat-reader-box, .ayat-verse-item, .khat-arab-preview {
      font-family: ${arabFamily} !important;
    }
  `;
}

function terapkanTemaDanUkuran() {
  const root = document.documentElement;
  const theme = state.uiTheme || 'daylight';
  root.setAttribute('data-theme', theme);

  if (theme === 'custom') {
    const prim = state.customPrimary || '#0284c7';
    const acc = state.customAccent || '#f59e0b';
    root.style.setProperty('--green', prim);
    root.style.setProperty('--green-dark', shiftHexColor(prim, -38));
    root.style.setProperty('--gold', acc);
    root.style.setProperty('--th-surah', shiftHexColor(prim, 165));
    root.style.setProperty('--th-surah-ink', shiftHexColor(prim, -45));
  } else {
    root.style.removeProperty('--green');
    root.style.removeProperty('--green-dark');
    root.style.removeProperty('--gold');
    root.style.removeProperty('--th-surah');
    root.style.removeProperty('--th-surah-ink');
  }

  const fs = Number(state.tblFontSize) || 13;
  const cw = Number(state.cellWidth) || 44;
  root.style.setProperty('--tbl-font', fs + 'px');
  root.style.setProperty('--cell-w', cw + 'px');
  root.style.setProperty('--cell-h', Math.max(42, fs * 3.4) + 'px');

  terapkanFontKustom();
}

function showModal(title, bodyHTML, options = {}) {
  const overlay = document.getElementById('modalOverlay');
  const box = document.getElementById('modalBox');
  const titleEl = document.getElementById('modalTitle');
  const bodyEl = document.getElementById('modalBody');
  const backBtn = document.getElementById('btnModalBack');

  if (!overlay || !box || !titleEl || !bodyEl) return;

  titleEl.textContent = title || '';
  bodyEl.innerHTML = bodyHTML || '';
  bodyEl.scrollTop = 0;

  overlay.classList.toggle('center-modal', !!options.center);
  box.classList.toggle('mushaf-open', !!options.isMushaf);

  if (typeof options.onBack === 'function') {
    backBtn.classList.remove('hidden');
    backBtn.onclick = options.onBack;
  } else {
    backBtn.classList.add('hidden');
    backBtn.onclick = null;
  }

  overlay.classList.add('show');
}

function tutupModal() {
  if (typeof stopMushafAudio === 'function') stopMushafAudio();
  window._profilMuridAktifId = null;
  const overlay = document.getElementById('modalOverlay');
  const box = document.getElementById('modalBox');
  if (overlay) overlay.classList.remove('show', 'center-modal');
  if (box) box.classList.remove('mushaf-open');
}

function unduhManualBlob(blob, fileName, toastMsg) {
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 400);
  if (toastMsg) showToast(toastMsg, 'online');
}

function showLoading(msg = 'Memproses...') {
  const el = document.getElementById('loadingScreen');
  const txt = document.getElementById('loadingText');
  if (txt) txt.textContent = msg;
  if (el) el.style.display = 'flex';
}

function hideLoading() {
  const el = document.getElementById('loadingScreen');
  if (el) el.style.display = 'none';
}

// ==========================================
// v2.9.2: KARTU INFO HARI LIBUR & JAM KOSONG + TOMBOL COBA LAGI
// (lihat.html & wali.html) — dimuat lewat injeksi di sini agar tidak
// mengubah file HTML halaman baca-saja. Kartu menampilkan penanda libur/
// jam kosong lapis guru (data jurnal) dan lapis pimpinan (LEMBAGA_META).
// ==========================================
(function muatAddonV292BacaSaja() {
  const namaHal = (location.pathname.split('/').pop() || '').toLowerCase();
  if (namaHal.indexOf('lihat.html') === -1 && namaHal.indexOf('wali.html') === -1) return;
  const s = document.createElement('script');
  s.src = 'js/v292-readonly.js?v=3.0.9';
  s.async = false;
  document.head.appendChild(s);
})();
