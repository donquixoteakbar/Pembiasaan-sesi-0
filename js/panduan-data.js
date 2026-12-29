// ==========================================
// ISI BUKU PANDUAN LENGKAP — JURNAL HAFALAN AL-QUR'AN PRO
// ==========================================
// Dirancang dengan bahasa santai, hangat, sopan, dan sangat jelas
// agar mudah diikuti ustadz/ustadzah segala usia (termasuk lansia).
//
// Format tiap bab: { ico, title, langkah: [...] }
// - Satu langkah boleh panjang & mendetail supaya pembaca tidak bingung.
// - Nama tombol ditulis tebal dengan <b>...</b>.
// - Hindari istilah teknis asing tanpa penjelasan sehari-hari.
// ==========================================

const PANDUAN_BAB = [
  {
    ico: '🕌',
    title: 'Kenalan Dulu dengan Aplikasi Ini',
    langkah: [
      'Selamat datang di <b>Jurnal Hafalan Al-Qur\'an Pro</b>. Anggap saja aplikasi ini seperti buku setoran hafalan biasa di meja ustadz/ustadzah, bedanya sekarang pindah ke layar HP supaya lebih rapi, tidak gampang hilang, dan bisa dihitung otomatis tanpa perlu kalkulator.',
      'Semua catatan nilai setoran murid, kehadiran, foto/avatar murid, piagam penghargaan, sampai laporan untuk orang tua tersimpan rapi di satu tempat ini. Ustadz/ustadzah tidak perlu lagi menulis ulang dari buku absen ke buku nilai lalu ke kertas rapor.',
      "Jurnal menyimpan perubahan di perangkat dan mencoba mengirimnya ke Cloud. Sebelum berganti HP, pastikan tidak ada pesan tertunda atau gagal. Simpan juga cadangan file jurnal.",
      "Bila jaringan putus, lanjutkan di perangkat yang sama. Setelah tersambung, buka jurnal dan periksa status pengiriman. Jangan menghapus data situs selama masih ada perubahan yang belum terkirim.",
      'Jangan takut salah tekan saat belajar memakai aplikasi ini. Hampir semua perubahan ada tombol <b>Urungkan</b>, ada cadangan otomatis ke HP, dan ada buku panduan ini yang bisa dibuka kapan saja tanpa perlu khawatir merusak data.'
    ]
  },
  {
    ico: '📲',
    title: 'Cara Memasang Aplikasi di HP & Mengatur Tampilan Normal',
    langkah: [
      'Aplikasi ini bisa langsung dipasang di layar utama HP Android maupun iPhone seperti aplikasi biasa, dan ukurannya sangat ringan (tidak bikin memori HP penuh). Cara paling gampang di Android: buka link jurnal lewat browser <b>Google Chrome</b>, tunggu beberapa detik sampai muncul ajakan <b>Instal</b> atau ketuk tanda <b>titik tiga (⋮)</b> di pojok kanan atas Chrome.',
      'Dari menu titik tiga itu, pilih <b>Tambahkan ke layar utama</b> atau <b>Instal aplikasi</b>, lalu ikuti tombol konfirmasi sampai ikon <b>Jurnal Hafalan</b> muncul di layar HP. Untuk iPhone, buka lewat <b>Safari</b>, tekan tombol <b>Bagikan</b> (kotak dengan panah ke atas), lalu pilih <b>Tambahkan ke Layar Utama</b>.',
      'Tidak perlu heran kalau di menu Info Aplikasi Android tertulis <b>versi 1</b>. Itu hal yang sangat wajar karena itu hanya nomor bungkus pemasangan dari Chrome. Isi aplikasi di dalamnya tetap otomatis mengikuti pembaruan terbaru tanpa perlu hapus-pasang ulang.',
      'Kalau tiba-tiba tampilan aplikasi terlihat mengecil jauh seperti layar komputer (semua tulisan dan nama murid jadi kecil sekali), itu artinya Chrome HP sedang berada di mode komputer. Cara memulihkannya: buka <b>Chrome → titik tiga (⋮) → matikan centang Situs desktop</b>. Jika masih kecil di aplikasi yang sudah terpasang, buka <b>Chrome → titik tiga (⋮) → Setelan → Setelan situs → Situs desktop</b> lalu matikan, kemudian tutup dan buka ulang aplikasinya.',
      'Kalau memakai tablet atau laptop, tampilannya otomatis ikut melebar menyesuaikan layar supaya tetap lega dan nyaman dibaca. Jadi satu link bisa dipakai bersama di HP, tablet, maupun laptop.'
    ]
  },
  {
    ico: '🚪',
    title: 'Tombol di Layar Awal, Daftar Baru & Memilih Semester',
    langkah: [
      'Saat pertama kali membuka aplikasi, ada beberapa tombol utama yang langsung terlihat di layar awal. Pilih sesuai kebutuhan ustadz/ustadzah agar tidak bingung.',
      'Ketuk <b>Masuk ke Jurnal Kelas</b> jika kelas sudah pernah dibuat sebelumnya. Cukup ketik <b>Kode Jurnal</b> dan <b>PIN Guru</b> yang dulu dibuat. Jika HP ini sudah pernah dipakai masuk, biasanya muncul kartu pintas <b>Lanjut</b> di layar awal — cukup ketuk sekali untuk langsung masuk tanpa mengetik ulang.',
      'Ketuk <b>Buat Jurnal Kelas Baru</b> kalau ustadz/ustadzah baru pertama kali membuat jurnal untuk sebuah kelas. Aplikasi akan memandu pelan-pelan dalam beberapa langkah mudah: mengisi nama sekolah & Kode Lembaga, nama guru, daftar nama murid, <b>Tahun Ajaran</b>, pilihan <b>Semester 1 (Ganjil)</b> atau <b>Semester 2 (Genap)</b>, sampai membuat Kode Jurnal dan PIN sendiri.',
      'Kalau kelas tersebut merupakan kelanjutan dari kelas sebelumnya (misalnya murid baru naik kelas dan sekarang dipegang ustadz/ustadzah baru), manfaatkan pilihan <b>Lanjutkan dari Kelas / Semester Sebelumnya</b> di dalam formulir pendaftaran. Cara lengkapnya kami jelaskan khusus di bab Kenaikan Kelas.',
      'Ketuk <b>Pantau Rekan Guru</b> kalau ingin melihat perkembangan kelas rekan sesama guru yang memang membuka izin pantau (sifatnya hanya bisa dilihat, tidak bisa mengubah nilai). Daftarnya muncul berdasarkan Kode Lembaga sekolah yang sama. Jika ingin jurnal sendiri juga bisa dilihat rekan, aktifkan saklar <b>Izinkan Rekan Guru Memantau</b> di menu Setelan Cloud & Keamanan; kalau mau pribadi lagi, tinggal matikan kapan saja.',
      'Ketuk <b>Pulihkan dari File Cadangan</b> kalau suatu saat ingin mengembalikan seluruh data kelas dari file cadangan berakhiran <b>.json</b> yang pernah terunduh di folder Download HP.'
    ]
  },
  {
    ico: '👥',
    title: 'Mengisi Nama Murid, Foto Asli, Avatar & Bingkai',
    langkah: [
      'Setelah masuk ke dalam jurnal, ketuk menu <b>Setelan</b> di paling bawah layar (ikon roda gigi), lalu pilih <b>Kelola Daftar Murid & Pilih Avatar</b>. Di sinilah tempat menambah, mengganti nama, merapikan urutan absen, atau menghapus murid yang pindah.',
      'Untuk menambah murid baru, ketuk <b>Tambah Murid</b>, ketik nama lengkap atau nama panggilan yang mudah dikenali di kelas, lalu simpan. Kalau nama murid ada yang salah ketik, tinggal ketuk nama murid tersebut untuk memperbaikinya — nilai yang sudah terisi tidak akan hilang.',
      'Supaya tampilan lebih hidup dan mudah dikenali saat menyimak, setiap murid bisa diberi wajah berupa <b>foto asli</b> dari galeri HP atau <b>avatar kartun islami/sekolah</b> bawaan aplikasi. Pilihan avatar untuk guru dan murid sudah dipisah rapi supaya tidak tertukar.',
      'Ustadz/ustadzah juga bisa memilih <b>bingkai bergerak</b> di sekitar foto/avatar murid (seperti kelopak bunga, bintang, mutiara, atau nuansa langit) untuk memberi semangat tambahan kepada anak-anak. Kalau di HP terasa agak berat atau ingin layar lebih tenang, efek geraknya bisa dikecilkan kapan saja lewat <b>Mode Hemat Animasi</b>.',
      'Tenang saja: semua foto, avatar, dan bingkai tersimpan aman bersama data murid. Bahkan saat nanti menutup semester atau naik kelas, daftar murid beserta foto, avatar, dan bingkainya akan ikut terbawa secara otomatis.'
    ]
  },
  {
    ico: '📖',
    title: 'Menentukan Target Surah per Semester',
    langkah: [
      'Setiap kelas dan setiap sekolah biasanya punya target hafalan yang berbeda-beda — tidak harus sama rata. Karena itu, di aplikasi ini ustadz/ustadzah bebas mengatur sendiri surah mana saja yang menjadi target di semester berjalan.',
      'Caranya: buka <b>Setelan → Target Surah, Blok Ayat & Bank Metode Ummi</b>. Di situ tersedia tombol <b>Pilih dari Bank Preset Metode Ummi (Juz 1–30)</b> supaya tidak perlu mengetik satu per satu dari nol.',
      'Pilih juz yang dipakai kelas (contohnya <b>Juz 30</b>), lalu centang surah-surah yang memang jadi target semester ini saja — misalnya untuk Semester 1 cukup <b>Al-Lail sampai Al-Balad</b> (atau sesuai kurikulum sekolah masing-masing). Setelah cocok, ketuk <b>Tambahkan ke Tabel</b>.',
      'Kalau pembagian ayat di sekolah punya aturan sendiri, ustadz/ustadzah juga bisa menulis manual. Ketik nama surahnya lalu tulis potongan ayatnya dipisah koma, misalnya: <b>1-5, 6-11, 12-15</b>. Setiap potongan ayat tersebut akan otomatis menjadi satu kolom kotak penilaian di tabel.',
      'Saran yang nyaman: masukkan dulu <b>target semester yang sedang berjalan saja</b>. Mengapa? Karena persentase ketuntasan dan tanda <b>warna emas (Mumtaz 100%)</b> dihitung dari seluruh kolom yang ada di target semester itu. Kalau surah semester depan belum waktunya ikut dihitung, biarkan terpisah dulu agar murid yang sudah tuntas target semester ini bisa langsung mendapat warna emas 100%.'
    ]
  },
  {
    ico: '📊',
    title: 'Mengenal Tabel Nilai, Sekat Surah & Sekat Semester',
    langkah: [
      'Di halaman utama (menu <b>Tabel</b> di pojok kiri bawah), seluruh nama murid tersusun ke bawah di sebelah kiri, sementara kolom blok ayat tersusun ke kanan. Nama murid tetap terkunci di kiri saat layar digeser ke samping, sehingga tidak mungkin salah baris saat memberi nilai.',
      'Agar jari tidak mudah salah ketuk kolom, setiap pergantian surah diberi <b>sekat antar-surah</b> berupa <b>garis vertikal tipis berwarna abu-abu</b> yang tegas (baik di bagian judul atas maupun di baris murid). Jadi batas akhir satu surah dengan awal surah berikutnya langsung kelihatan jelas.',
      'Kalau kelas sudah pernah menutup minimal satu semester, tombol pilihan <b>Room: Sem 1 | Sem 2 | Semua (Sem 1 | Sem 2)</b> tersedia rapi di dalam <b>menu lipat (≡)</b> di atas tabel supaya layar penilaian di HP tetap lega. Di tombol menu lipat juga tampil penanda singkat room yang sedang aktif (contoh: <b>Sem 2</b>).',
      'Pada tampilan gabungan <b>Semua (Sem 1 | Sem 2)</b>, perbedaan batasnya dibuat sangat mencolok: garis tipis abu-abu artinya <b>pindah surah</b>, sedangkan <b>sekat garis tebal berwarna emas</b> dengan tulisan <b>SEM 1 ▏SEM 2</b> artinya <b>pindah semester</b>. Di ketiga room nilai dapat diketuk langsung dan tersimpan aman ke semester pemiliknya.',
      'Di dalam <b>menu lipat (≡)</b> juga tersedia tombol tanggal aktif, kotak <b>Cari nama murid</b>, pilihan urutan, serta ringkasan <b>Hari Libur &amp; Rekap</b>. Pastikan tanggal aktif sesuai dengan hari setoran sebelum mulai mengisi nilai.'
    ]
  },
  {
    ico: '✍️',
    title: 'Menilai Setoran Harian, Isi Cepat, Auto Fullscreen & Tombol Urungkan',
    langkah: [
      'Untuk memberi nilai setoran seorang murid, cukup ketuk kotak kosong pada baris nama murid dan kolom blok ayat yang baru disetorkan. Urutan nilai pada setiap ketukan kini lebih ringkas tanpa simbol <b>X</b>: <b>kosong → ✓ (Lancar) → B (Baik) → -b (Belum lancar) → kosong</b>. Legenda keterangan nilai untuk laporan cetak juga hanya menampilkan <b>✓</b>, <b>B</b>, dan <b>-b</b>.',
      'Perlu diingat: aplikasi hanya menghitung kotak yang berstatus <b>Lancar (✓)</b> atau <b>Baik (B)</b> sebagai blok yang sudah tuntas. Kalau seluruh blok di target semester aktif sudah tuntas semua, baris murid tersebut otomatis berubah jadi <b>warna emas (Mumtaz 100%)</b> lengkap dengan mahkota 👑 (dan tombol pilih <b>Bingkai</b> ikut terbuka untuk room tersebut).',
      'Kalau pada satu blok ayat banyak murid yang hasilnya sama (misalnya hampir sekelas sudah Lancar), gunakan fitur <b>Isi Cepat Satu Kolom</b> dengan mengetuk judul kolom ayat di bagian atas agar tidak perlu mengetuk satu per satu.',
      '<b>Auto Fullscreen di Mode Penilaian:</b> saat ustadz/ustadzah sudah berada di halaman <b>Tabel</b> atau <b>Mode Simak</b>, mengetuk tombol atau kotak penilaian otomatis mengaktifkan <b>Mode Layar Penuh</b> (jika browser/HP mengizinkan) agar area penilaian makin luas. Ketuk tombol silang mengambang (<b>✕</b>) kapan saja untuk keluar dari layar penuh.',
      'Salah tekan nilai? Tidak perlu panik! Saat ada perubahan terbaru, tombol <b>Urungkan (Undo)</b> muncul kecil di toolbar atas (<b>↩️</b>) agar tidak menutupi kotak nilai. Ketuk tombol itu untuk membatalkan ketukan terakhir dengan aman.'
    ]
  },
  {
    ico: '📖',
    title: 'Melihat Ayat, Tajwid, Audio & Fitur Tutup Kata',
    langkah: [
      'Ketika menyimak setoran murid, ustadz/ustadzah tidak perlu repot berpindah aplikasi atau membuka mushaf kertas secara terpisah. Ketuk nama surah atau ikon mushaf di blok ayat untuk langsung membuka tampilan ayat Al-Qur\'an di dalam layar.',
      'Di tampilan ayat ini tersedia penanda warna <b>tajwid</b> agar mudah mengingatkan murid saat panjang-pendek atau dengungnya belum pas. Tersedia juga tombol putar <b>audio bacaan</b> untuk mencontohkan irama dan makhraj yang benar (membutuhkan koneksi internet saat memutar audio).',
      'Ada fitur seru dan sangat membantu saat ujian atau muroja\'ah, yaitu <b>Tutup Kata</b>. Saat diaktifkan, sebagian kata dalam ayat akan tertutup sehingga guru bisa mengetes apakah murid benar-benar hafal atau hanya membaca layar.',
      'Ketuk tombol tutup/kembali kapan saja untuk pulang lagi ke tabel penilaian dan langsung mencentang hasil setoran murid tersebut.'
    ]
  },
  {
    ico: '🎙️',
    title: 'Mode Simak, Penilaian 4 Aspek & Uji Acak (Roda Acak)',
    langkah: [
      'Untuk menyimak murid satu per satu dengan lebih fokus (misalnya saat setoran maju ke depan meja guru), ketuk menu <b>Simak</b> di bagian bawah layar. Tampilannya dibuat lebih besar dan lega khusus untuk satu murid saja sehingga sangat nyaman dipakai sambil mendengarkan bacaan.',
      'Selain status Lancar/Baik di tabel utama, di Mode Simak tersedia <b>Penilaian 4 Aspek</b> yang lebih lengkap: kelancaran, makhraj/tajwid, adab/sikap, dan nada/irama (sesuai pilihan di layar). Nilai ini nantinya dirata-rata otomatis di profil murid dan laporan orang tua.',
      'Kalau di kelas ingin suasana yang lebih hidup dan adil saat memilih siapa yang maju muroja\'ah, ketuk tombol <b>Acak</b> (<b>Roda Acak</b>). Aplikasi akan memutar undian nama murid sekaligus pilihan ayat secara acak.',
      'Saran pemakaian untuk waktu sesi yang singkat (misalnya 15–20 menit): pakai <b>Tabel</b> saat setoran cepat ramai-ramai, dan pakai <b>Mode Simak</b> saat ujian kenaikan atau saat fokus mengevaluasi bacaan satu murid.'
    ]
  },
  {
    ico: '🏅',
    title: 'Profil Murid, Peta Juz 30, Grafik & Piagam Penghargaan',
    langkah: [
      'Ketuk <b>nama atau foto murid</b> di tabel kapan saja untuk membuka halaman <b>Profil Lengkap Murid</b>. Di sana ustadz/ustadzah bisa melihat rangkuman perkembangan anak tersebut dari awal sampai sekarang.',
      'Di dalam profil terdapat <b>Peta Juz 30</b> berupa kotak-kotak surah yang berubah warna sesuai capaian murid — sangat enak dilihat karena orang tua dan guru langsung paham bagian mana yang sudah kuat, mana yang sedang dihafal, dan mana yang masih kosong.',
      'Tersedia juga <b>grafik capaian</b>, rata-rata 4 aspek, catatan pribadi guru untuk murid tersebut (misalnya: <i>"perhatikan mad wajib di ayat 4"</i>), serta tombol khusus untuk membuka atau membagikan <b>Link Wali</b> khusus anak tersebut.',
      'Untuk murid yang sudah <b>tuntas 100% (Mumtaz Emas 👑)</b>, ustadz/ustadzah bisa langsung mengetuk tombol <b>Cetak Piagam / Rapor Murid (JPG)</b> agar sertifikat apresiasi cantik langsung jadi dan siap dibagikan ke grup wali murid atau dicetak di kertas.'
    ]
  },
  {
    ico: '🚀',
    title: 'Setoran Ekstra (Murid yang Hafalnya Melebihi Target)',
    langkah: [
      'Dalam satu kelas pasti ada murid yang semangatnya luar biasa dan hafalannya melesat melebihi target semester teman-temannya. Jangan sampai semangat mereka tertahan — gunakan fitur <b>Setoran Ekstra</b>.',
      'Ketuk tombol <b>Ekstra</b> di bagian atas tabel, atau buka <b>Profil Murid → Catat Setoran Ekstra</b>. Di sini guru bisa mencatat surah/blok tambahan yang berada di luar target wajib kelas saat ini.',
      'Nilai ekstra akan diberi penanda khusus (ikon roket 🚀) di bawah nama murid dan tampil rapi di Peta Juz 30 serta laporan orang tua, <b>tanpa mengganggu perhitungan persentase wajib</b> bagi murid-murid lain di kelas. Angka pada badge ekstra dihitung unik per surah yang belum masuk target room aktif.',
      '<b>Promosi Otomatis ke Tabel Utama (Universal):</b> jika guru menambahkan surah baru ke target kelas (berlaku untuk semua kelas &amp; semua surah), catatan murid yang sebelumnya tersimpan di <b>Setoran Ekstra</b> otomatis dicocokkan berdasarkan nomor atau nama surah. Apabila gabungan rentang ayat di Setoran Ekstra sudah mencakup penuh satu kolom blok ayat, nilainya otomatis terisi ke tabel utama tanpa pernah menimpa nilai manual guru.',
      'Catatan penting: jika yang terlanjur disetor adalah <b>surah wajib semester depan</b> (misalnya di kelas 3 surah <b>Al-Fajr</b> sudah disetor murid saat masih Semester 1), gunakan fitur <b>Pindahkan Surah ke Semester Berikutnya</b> di menu Manajemen Semester supaya nanti otomatis berpindah rapi ke kolom Semester 2.'
    ]
  },
  {
    ico: '👑',
    title: 'Perayaan Hafalan, Mahkota Emas 100% & Mode Hemat Animasi',
    langkah: [
      'Setiap kali seorang murid berhasil menuntaskan satu surah utuh (semua bloknya Lancar atau Baik), atau menyelesaikan seluruh target semester sampai <b>100%</b>, aplikasi akan menampilkan perayaan penyemangat dan memberi <b>penanda warna emas beserta mahkota 👑</b> pada baris murid tersebut.',
      'Penanda emas ini berlaku per semester! Jadi ketika nanti target <b>Semester 1</b> sudah dipisah rapi (misalnya berhenti di <b>Al-Balad</b> atau <b>Al-Buruj</b>), semua murid yang sudah menyelesaikan seluruh blok sampai batas itu otomatis langsung tampak <b>warna emas 100%</b> di tampilan Semester 1 — meskipun di Semester 2 mereka belum selesai.',
      'Jika ustadz/ustadzah memakai HP yang agak lama, merasa animasi perayaan bikin gerakan layar terasa lambat, atau sekadar ingin baterai lebih awet, buka <b>Setelan</b> dan nyalakan <b>Mode Hemat Animasi</b>. Dengan mode ini, efek gerak dikurangi sehingga aplikasi terasa ringan dan gesit, sementara warna emas dan mahkotanya tetap tampil rapi.'
    ]
  },
  {
    ico: '📅',
    title: 'Absensi, Hari Libur (Guru & Madrasah) & Jam Kosong',
    langkah: [
      'Navigasi bawah kini memiliki <b>5 tab seimbang</b>: <b>Tabel</b>, <b>Simak</b>, <b>Absensi</b>, <b>Bagikan</b>, dan <b>Setelan</b>. Ketuk tab <b>Absensi</b> di tengah bilah bawah untuk mencatat kehadiran harian sesuai tanggal aktif.',
      'Di halaman <b>Absensi Harian</b>, status awal setiap murid otomatis <b>H (Hadir)</b> sehingga guru cukup menandai murid yang tidak hadir atau dispensasi. Pilihan status lengkap meliputi: <b>H</b> (Hadir), <b>S</b> (Sakit), <b>I</b> (Izin), <b>A</b> (Tanpa Keterangan / Alpha), dan <b>D</b> (Dispensasi / Tidak Ikut TM — misalnya masuk sekolah tetapi sedang dipanggil kantor atau dihukum wali kelas).',
      'Setiap murid juga memiliki kolom <b>catatan singkat opsional</b> per tanggal (misalnya alasan dispensasi atau izin). Semua perubahan langsung tersimpan dan otomatis memperbarui ringkasan <b>H • S • I • A</b> (serta <b>• D</b> bila ada) di bawah nama murid pada tabel utama, Sem 1, Sem 2, Semua, maupun laporan cetak.',
      'Untuk membuka <b>Kalender Pertemuan</b>, ketuk tombol tanggal <b>Hari Ini (...)</b> di atas tabel atau tombol <b>Kalender</b> di halaman Absensi. Ringkasan <b>Hari Libur (Guru) &amp; Rekap</b> juga tersimpan rapi di dalam <b>menu lipat (≡)</b> di atas tabel.',
      'Ada dua lapis penanda hari libur: <b>Hari Libur (Madrasah/Lembaga)</b> yang berlaku untuk seluruh kelas (diatur oleh pimpinan), dan <b>Hari Libur (Guru)</b> untuk libur atau izin khusus kelas ustadz/ustadzah sendiri. Jika sesi 0 tetap masuk sekolah tetapi terpakai kegiatan lain (seperti latihan upacara atau istighosah), tandai sebagai <b>Jam Kosong</b>. Hari libur tidak mengurangi persentase kehadiran murid dan tidak merusak streak.'
    ]
  },
  {
    ico: '👨‍👩‍👧',
    title: 'Bagikan Link untuk Murid & Orang Tua (Tampilan Baru Ramah Keluarga)',
    langkah: [
      'Untuk membagikan perkembangan hafalan ke orang tua atau murid tanpa membuat mereka bingung dengan tombol guru, buka menu <b>Bagikan</b> di bagian bawah layar. Salin dan kirimkan link khusus tersebut ke grup WhatsApp atau pesan pribadi orang tua.',
      'Link untuk murid/umum (<b>lihat.html</b>) dan link untuk orang tua/wali kelas (<b>wali.html</b>) bersifat <b>hanya bisa dilihat</b> — jadi orang tua tidak mungkin tidak sengaja menghapus atau mengubah nilai.',
      'Sejak pembaruan terbaru, tampilannya sudah tidak memanjang ke bawah lagi! Begitu dibuka di HP, orang tua langsung disambut ringkasan capaian anak dan <b>tombol menu besar</b> (seperti <b>Daftar Hafalan</b>, <b>Peta Juz 30</b>, <b>Nilai & Ekstra</b>, dan <b>Catatan & Cetak</b>). Saat ditekan, tiap menu membuka <b>1 halaman penuh</b> yang lega dengan tombol <b>← Kembali</b> di atas.',
      'Jika kelas sudah memiliki arsip semester sebelumnya, di bagian atas halaman orang tua & murid juga tersedia <b>pilihan Semester</b> untuk melihat rapor Semester Aktif maupun arsip semester yang sudah ditutup.',
      'Khusus untuk menjaga kenyamanan dan perasaan keluarga di <b>halaman Wali (wali.html)</b>, bagian <b>Perlu Dibimbing Lebih (&lt; 50%)</b> sengaja hanya menampilkan <b>jumlah muridnya saja</b> tanpa membuka daftar nama anak orang lain.'
    ]
  },
  {
    ico: '🖨️',
    title: 'Cetak Laporan JPG/PDF, Tanda Tangan & Kode QR',
    langkah: [
      'Saat pembagian rapor, laporan bulanan, atau rapat dengan kepala madrasah, ustadz/ustadzah tidak perlu menyusun tabel ulang di komputer. Buka menu <b>Bagikan → Cetak / Unduh Laporan</b>.',
      'Tersedia pilihan cetak dalam bentuk <b>gambar JPG</b> (paling praktis kalau mau langsung dikirim lewat WhatsApp) maupun <b>PDF / Cetak Kertas</b> untuk dicetak rapi di kertas A4.',
      'Di bagian Setelan Identitas / <b>Tanda Tangan Laporan Resmi</b>, guru dapat mengisi <b>nama kepala sekolah</b>, <b>nama guru pembimbing</b>, serta menambahkan tanda tangan digital. Kini tersedia juga tombol <b>⬇️ Unduh</b> untuk menyimpan tanda tangan <b>Guru Pembimbing</b> maupun <b>Kepala Sekolah / Mudir</b> dalam format <b>PNG</b> berlatar transparan langsung ke perangkat (kompatibel di Chrome Android &amp; WebView).',
      'Di setiap laporan cetak juga bisa disertakan <b>Kode QR</b> yang apabila dipindai oleh orang tua menggunakan kamera HP akan langsung membuka halaman pantau hafalan anak tersebut secara online.'
    ]
  },
  {
    ico: '🗓️',
    title: 'Manajemen Semester: Pindah Surah (Al-Fajr), Tutup Semester & 3 Mode Tabel',
    langkah: [
      'Ini adalah fitur baru yang sangat penting untuk pergantian semester. Semuanya bisa dibuka lewat menu <b>Setelan → Manajemen Semester & Kenaikan Kelas</b>.',
      '<b>1. Atur Tahun Ajaran & Semester Aktif:</b> Ketik Tahun Ajaran (contoh: <b>2026/2027</b>), pilih <b>Semester 1 (Ganjil)</b> atau <b>Semester 2 (Genap)</b>, lalu ketuk <b>Simpan Semester Aktif</b>.',
      '<b>2. Pindahkan Surah ke Semester Berikutnya:</b> Misalkan di Semester 1 ini murid-murid semangat sekali sampai sudah setor surah <b>Al-Fajr</b> (padahal Al-Fajr seharusnya target Semester 2). Ketuk tombol <b>Pindahkan Surah…</b>, pilih <b>Al-Fajr</b>, lalu konfirmasi. Surah Al-Fajr akan keluar dari hitungan Semester 1 sehingga murid yang sudah tuntas sampai <b>Al-Balad</b> otomatis langsung <b>100% warna emas (Mumtaz 👑)</b>. Sementara nilai Al-Fajr yang sudah masuk <b>sama sekali tidak dihapus</b>, melainkan ditampung aman untuk Semester 2.',
      '<b>3. Tutup Semester & Mulai Semester Baru:</b> Jika semester sudah selesai, ketuk <b>Tutup Semester Ini…</b>. Sebelum apa pun berubah, aplikasi akan <b>mengunduh file cadangan .json otomatis</b> ke folder Download HP sebagai pengaman. Lalu Semester 1 disimpan sebagai arsip permanen (hanya bisa dilihat), sedangkan Semester 2 dibuka baru dengan seluruh <b>daftar murid, foto, avatar, dan bingkai otomatis terbawa</b>.',
      '<b>4. Anti-Duplikat &amp; Hapus Surah di Pembagian Sem 1 / Sem 2:</b> satu surah tidak boleh ganda di Sem 1 dan Sem 2. Sistem otomatis membersihkan duplikat placeholder (misalnya rentang <b>Seg 1..Seg 9</b>) tanpa menghapus surah berrentang ayat asli maupun nilai murid. Di dalam modal <b>Pembagian Surah Sem 1 / Sem 2</b> juga tersedia tombol <b>🗑️ Hapus</b> pada setiap surah lengkap dengan konfirmasi aman.',
      '<b>5. Melihat 3 Room Tabel dari Menu Lipat (≡):</b> kapan pun setelah menutup semester, buka <b>menu lipat (≡)</b> di atas tabel lalu pilih <b>Room</b>: <b>Sem 1</b>, <b>Sem 2</b>, atau <b>Semua (Sem 1 | Sem 2)</b>. Ketiga room bisa diedit langsung dan nilai emas/mahkota/bingkai dihitung ketat per room.'
    ]
  },
  {
    ico: '🎓',
    title: 'Kenaikan Kelas: Lanjutkan Hafalan oleh Ustadz/Ustadzah Baru',
    langkah: [
      'Ketika akhir tahun ajaran tiba dan murid-murid naik kelas, sering kali guru tahfidz yang memegang mereka ikut berganti. Ustadz/ustadzah baru tidak perlu repot mengetik ulang puluhan nama murid dan mengunggah foto satu per satu.',
      'Di layar awal, ustadz/ustadzah baru cukup menekan <b>Buat Jurnal Kelas Baru</b>, mengisi identitas kelas barunya, lalu memilih <b>Tahun Ajaran</b> dan <b>Semester</b> yang akan dimulai.',
      'Pada bagian <b>Lanjutkan dari Kelas / Semester Sebelumnya</b>, ada 2 cara praktis untuk menarik data murid:',
      '<b>Cara pertama (File Cadangan):</b> minta file cadangan <b>.json</b> dari guru kelas lama, lalu unggah file tersebut. Nama murid, foto, avatar, dan bingkainya langsung terbawa otomatis.',
      '<b>Cara kedua (Langsung dari Cloud):</b> masukkan <b>Kode Lembaga</b> sekolah yang sama, lalu ketuk <b>Tarik dari Jurnal Lama</b> dan masukkan <b>PIN Pimpinan Lembaga</b> (Kepala Madrasah) sebagai izin resmi agar data kelas lama tidak sembarangan dibuka orang lain.',
      'Setelah selesai, ustadz/ustadzah baru akan memiliki <b>Kode Jurnal & PIN baru</b> miliknya sendiri, sementara jurnal kelas lama tetap tersimpan utuh sebagai arsip yang tidak berubah.'
    ]
  },
  {
    ico: '💾',
    title: 'Menyimpan Cadangan & Cara Mengembalikan Data Jika Salah Tekan',
    langkah: [
      'Walau aplikasi sudah otomatis menyimpan ke Cloud internet, kebiasaan paling aman bagi guru adalah sesekali menyimpan file cadangan sendiri ke HP (minimal sebulan sekali dan sebelum menutup semester).',
      "Buka <b>Setelan → Sinkronisasi Cloud, PIN, Pantau Rekan &amp; Arsip</b>. Gulir ke <b>Cadangan File Offline (.JSON) &amp; Arsip Semester</b> dan ketuk <b>Unduh Backup</b>. Simpan file .json di tempat pribadi karena berisi data kelas.",
      "Untuk mengembalikan data, buka bagian yang sama, ketuk <b>Pulihkan File</b> dan pilih file .json. Periksa ringkasan kelas dan murid sebelum menyetujui penggantian.",
      "Setelah pemulihan, periksa nama kelas, tanggal, nilai, foto dan arsip semester. Perubahan setelah waktu pembuatan file tidak ikut di dalamnya. Simpan cadangan terbaru sebelum memulihkan file lama."
    ]
  },
  {
    ico: '🏛️',
    title: 'Portal Pimpinan Lembaga (Khusus Kepala Madrasah)',
    langkah: [
      'Untuk kepala madrasah atau koordinator tahfidz yang perlu memantau banyak kelas sekaligus dalam satu sekolah, tersedia <b>Portal Pimpinan Lembaga</b> yang terpisah dari akun guru biasa.',
      'Di Portal Pimpinan, pimpinan dapat memantau ringkasan capaian semua kelas di bawah <b>Kode Lembaga</b> yang sama, mengatur <b>Hari Libur Madrasah</b> agar seragam untuk seluruh kelas, serta memberi izin saat ada pergantian guru/kenaikan kelas.',
      'Saat mendaftar akun pimpinan baru, tersedia pilihan <b>Jabatan di Lembaga</b>: <b>Kepala Sekolah</b>, <b>Koordinator Ummi</b>, <b>Koordinator Tahfidz</b>, <b>Bendahara Ummi</b>, <b>Bendahara Tahfidz</b>, <b>sekertaris ummi</b>, <b>sekertaris tahfidz</b>, dan <b>Jabatan Lain</b> (jika memilih <b>Jabatan Lain</b>, muncul kolom opsional untuk menulis nama jabatan — bila dikosongkan otomatis tersimpan sebagai "Jabatan Lain").',
      'Jaga kerahasiaan <b>PIN Pimpinan</b> dengan baik — hanya berikan kepada pejabat sekolah yang berwenang. Ustadz/ustadzah pengajar biasa tetap cukup memakai Kode Jurnal dan PIN Guru kelasnya masing-masing.'
    ]
  },
  {
    ico: '🛠️',
    title: 'Solusi Cepat Jika Ada Masalah Sehari-hari',
    langkah: [
      '<b>Muncul pesan "Gagal terhubung ke server: Failed to fetch"?</b> Biasanya bukan aplikasinya yang rusak, melainkan jaringan paket data seluler sedang kurang stabil menuju server Cloud. Coba <b>pindah sementara ke Wi-Fi</b> lalu tekan masuk lagi. Jika memang sedang di luar dengan kuota seluler, nyalakan <b>DNS Pribadi</b> di Setelan HP dengan alamat <b>1dot1dot1dot1.cloudflare-dns.com</b>.',
      '<b>Tampilan di HP tiba-tiba kecil sekali seperti layar komputer?</b> Matikan centang <b>Situs desktop</b> di menu titik tiga (⋮) Google Chrome, lalu muat ulang atau buka ulang aplikasinya.',
      `<b>Masih melihat versi lama?</b> Pastikan jaringan aktif, tutup semua tab jurnal dan buka kembali. Lihat <b>Setelan → Catatan Pembaruan &amp; Versi Aplikasi</b>. Versi halaman ini <b>v${APP_VERSION}</b>. Hindari menghapus data situs karena cadangan lokal bisa hilang.`,
      '<b>Lupa PIN Guru?</b> Minta bantuan Kepala Sekolah/Pimpinan Lembaga untuk mengecek atau mengatur ulang melalui admin/pengelola, atau masuk kembali dari perangkat yang masih tersimpan sesi loginnya.',
      '<b>Tombol atau tulisan terasa terlalu kecil untuk mata?</b> Di dalam halaman <b>Buku Panduan</b> ini ada tombol <b>A-</b> dan <b>A+</b> di bagian atas untuk mengecilkan atau membesarkan ukuran huruf sesuai kenyamanan mata ustadz/ustadzah. Di halaman murid/orang tua, layar juga sudah bebas di-zoom menggunakan dua jari.'
    ]
  },
  {
    ico: '📅',
    title: 'Membaca riwayat nilai sesuai tanggal',
    langkah: [
      "Pilih tanggal di atas tabel, lalu periksa semester. Contohnya, nilai yang baru dicatat hari Jumat tidak muncul saat membuka hari Kamis. Nilai lama yang masih berlaku dapat terbawa ke hari berikutnya.",
      "Mengubah atau mengosongkan sel berlaku pada tanggal aktif. Periksa kembali lewat tabel, Mode Simak dan profil murid. Perhatikan juga tanggal asal setoran ekstra ketika surah masuk target.",
      "Setelah memeriksa riwayat, kembalikan tanggal ke hari ini sebelum mencatat setoran baru. Gunakan tab <b>Absensi</b> untuk kehadiran, terpisah dari nilai hafalan."
    ]
  },
  {
    ico: '☁️',
    title: 'Mengirim nilai, antrean dan koneksi terputus',
    langkah: [
      "Setelah menilai, lihat titik di dekat nama guru dan pesan status. <b>Perubahan lokal menunggu pengiriman</b> berarti salinan Cloud mungkin masih tertinggal. Perubahan berikutnya ikut antrean.",
      "Jika sinyal hilang, tetap gunakan perangkat yang sama. Saat internet kembali, buka jurnal dan tunggu. Percobaan ulang otomatis terbatas. Bila pesan gagal tetap ada, baca keterangannya.",
      "Buka <b>Setelan → Sinkronisasi Cloud, PIN, Pantau Rekan &amp; Arsip</b>. Ketuk <b>Kirim ke Cloud</b> untuk mengirim isi HP. Tunggu hasilnya dan periksa waktu sinkron terakhir sebelum melanjutkan di HP lain.",
      "Jangan gunakan <b>Tarik dari Cloud</b> untuk mengirim nilai. Tombol itu mengambil salinan dari internet dan dapat mengganti catatan di HP."
    ]
  },
  {
    ico: '⚖️',
    title: 'Memilih versi saat dua perangkat berbeda',
    langkah: [
      "Jika muncul pesan bahwa Cloud berubah di perangkat lain, hentikan pengisian di kedua HP. Di pengaturan sinkronisasi, gunakan <b>Unduh Backup</b> pada masing-masing HP terlebih dahulu.",
      "Ketuk <b>Tarik dari Cloud</b> untuk melihat ringkasan lokal dan Cloud. Bandingkan waktu, jumlah murid dan jumlah hari tercatat. Jumlah yang sama belum tentu berarti nilai setiap murid sama. Pilih <b>Batal</b> bila ragu.",
      "Jika Cloud yang benar, setujui penarikan. Jika catatan di HP yang benar, batalkan penarikan lalu pilih <b>Kirim ke Cloud</b>. Setujui penimpaan hanya setelah memeriksa peringatan konflik.",
      "Jika kedua HP berisi nilai penting yang berbeda, simpan kedua file dan salin kembali nilai yang kurang secara manual. Jurnal tidak menggabungkan dua versi secara otomatis. Hindari mengedit bersamaan."
    ]
  },
  {
    ico: '🗃️',
    title: 'Mengembalikan versi lokal atau versi Cloud',
    langkah: [
      "Di <b>Setelan → Sinkronisasi Cloud, PIN, Pantau Rekan &amp; Arsip</b>, pilih <b>Unduh cadangan sebelum perubahan</b> untuk mengambil salinan jurnal aktif sebelum penggantian terakhir pada perangkat ini.",
      "Jika pernah mengonfirmasi penimpaan Cloud setelah muncul konflik, pilih <b>Unduh versi Cloud sebelum konflik</b>. Tiap jenis menyimpan satu salinan per kode jurnal. Salinan berikutnya dapat menggantikannya. Jika kode jurnal berganti, cari cadangan dengan kode asal.",
      "Unduhan hanya menyimpan file. Untuk menerapkannya, simpan kondisi sekarang dengan <b>Unduh Backup</b>, lalu pilih <b>Pulihkan File</b> dan periksa ringkasannya. Jika ruang penyimpanan penuh, kosongkan ruang tanpa menghapus data jurnal.",
      "Untuk kembali lebih jauh, buka <b>Riwayat Versi Cloud</b>. Periksa waktu dari maksimal lima slot yang dipakai bergiliran. Perubahan terkirim dapat menghasilkan versi sekitar enam jam sekali. Pemulihan versi ini juga memulai pengiriman ke Cloud.",
      "Cadangan harian dijalankan saat jurnal dibuka dengan koneksi tersedia. Gunakan <b>Backup Sekarang</b> untuk meminta cadangan Cloud. Tetap unduh file pribadi sebelum pindah HP atau menutup semester."
    ]
  },
  {
    ico: '🔐',
    title: 'PIN guru, izin pantau dan arsip',
    langkah: [
      "Buka <b>Setelan → Sinkronisasi Cloud, PIN, Pantau Rekan &amp; Arsip</b>. Periksa kode lembaga sebelum mengubah PIN. Ketuk <b>Simpan Pengaturan PIN</b> dan simpan PIN secara pribadi.",
      "Aktifkan <b>Izinkan Rekan Guru Memantau</b> hanya jika kelas memang boleh dilihat rekan. Tunggu sinkronisasi dan matikan lagi saat akses tidak diperlukan.",
      "Dari layar awal, pilih <b>Pantau Rekan Guru</b> untuk melihat kelas yang diizinkan. Keluar dari mode pantau dan buka jurnal sendiri untuk mengubah nilai atau melakukan sinkronisasi.",
      "Untuk mengatur arsip, gulir ke <b>Manajemen &amp; Tutup Semester</b>. Unduh cadangan sebelum menutup semester."
    ]
  },
  {
    ico: '🎨',
    title: 'Tema, animasi header dan penggunaan offline',
    langkah: [
      "Buka <b>Setelan → Tema Warna, Khat Arab &amp; Font</b>. Pilih tampilan yang nyaman dan periksa keterbacaan teks Arab serta nama murid. Gunakan dua jari untuk memperbesar halaman atau tombol ukuran huruf di Buku Panduan.",
      "Buka <b>Setelan → Animasi Header</b>, lalu ketuk tema. Pilihan disimpan di perangkat. Tunggu sejenak saat membuka aplikasi karena animasi dimuat setelah tampilan utama.",
      "Sebelum mengajar tanpa internet, buka jurnal saat online dan tunggu halaman selesai dimuat. Di pengaturan sinkronisasi tersedia <b>Unduh Ulang Semua Avatar ke IndexedDB</b> untuk menyimpan avatar di perangkat.",
      "Coba buka ulang saat offline sebelum berangkat. Audio, aset yang belum tersimpan, tautan berbagi dan layanan Cloud mungkin memerlukan internet. Setelah tersambung, periksa antrean pengiriman."
    ]
  },
  {
    ico: '📖',
    title: 'Al-Qur’an Pojok · unduh juz dan baca offline',
    langkah: [
      "Ketuk <b>Al-Qur’an Pojok</b> di layar awal tanpa masuk jurnal. Dari dalam jurnal, buka <b>Setelan → Al-Qur’an Pojok</b> atau ketuk bintang jika favorit masih bawaan. Pilih Juz 1–30. Memilih juz saja tidak mengunduh halaman.",
      "Gunakan Wi-Fi, periksa ruang, lalu ketuk <b>Unduh juz ini</b>. Biarkan aplikasi terbuka sampai seluruh halaman tersimpan. Tekan <b>Hentikan unduhan</b> bila perlu. Ketuk <b>Lanjutkan unduhan</b> untuk mengambil halaman yang masih kurang.",
      "Tekan <b>Baca dari halaman terakhir</b>. Gunakan Lanjut, Sebelum atau daftar nomor halaman. Perbesar dengan dua jari. Posisi baca terakhir disimpan per juz pada perangkat ini.",
      "Rujukan menggunakan tata letak Mushaf Madinah riwayat Hafs, 604 halaman, umumnya 15 baris. Dua halaman pertama khusus. Batas cetakan lain dapat berbeda. Pada halaman 62, 121, 201 dan 502 ada peralihan juz. Perhatikan petunjuk awal QS (surah:ayat).",
      "Halaman berasal dari MP3Quran. Batas juz mengacu pada metadata Tanzil.info. IndexedDB menyimpan halaman di peramban ini, terpisah dari cadangan jurnal. Jika data situs dihapus atau berganti perangkat, unduh kembali."
    ]
  },
  {
    ico: '✨',
    title: 'Hybrid Premium, bingkai guru dan mode hemat',
    langkah: [
      "Buka <b>Setelan → Tampilan dan gerakan</b>. Pada <b>Animasi pemuatan</b>, pilih Hybrid Premium, Cincin atau Sederhana, lalu ketuk <b>Pratinjau loading</b>. Pemindai dan grafik adalah animasi. Pesan di bawahnya menunjukkan kegiatan sebenarnya.",
      "Di <b>Kualitas gerak</b>, pilih Otomatis, Rendah, Sedang atau Tinggi. Otomatis menyesuaikan perangkat. Untuk mengurangi gerakan, aktifkan Hemat baterai atau nonaktifkan Animasi dekoratif. Pengurangan gerakan dari HP juga dihormati.",
      "Hemat kuota mengurangi pengambilan aset tambahan. Sinkronisasi nilai tetap berjalan. Pilihan disimpan di perangkat ini. Gerakan header berhenti ketika aplikasi tersembunyi.",
      "Pilih Bingkai guru Emas ganda, Zamrud atau Tanpa bingkai. Setelah masuk, sapaan hilang sendiri. Warna dan motivasi mengikuti waktu perangkat. Gulir ke atas untuk mengembalikan header penuh."
    ]
  },
  {
    ico: '🧭',
    title: 'Aksi cepat, favorit dan jangkauan satu tangan',
    langkah: [
      "Ketuk <b>Aksi cepat</b> untuk membuka panel. Ketuk bintang untuk favorit, tahan sebentar untuk panel, atau geser jika menutupi nilai. Ubah <b>Aksi favorit</b> dan <b>Jangkauan satu tangan</b> di <b>Tampilan dan gerakan</b>.",
      "Gunakan ikon bawah untuk memilih halaman. Ketuk Setelan lalu ketik kata seperti “surah” di <b>Cari pengaturan</b>. Angka di tab Setelan menandakan pemberitahuan sinkronisasi.",
      "Gunakan tombol Kembali HP untuk mundur dari panel. Saat tabel panjang, tekan panah ke atas untuk kembali ke awal. Jika menu terlipat, buka lagi melalui tombol ☰ di samping tanggal."
    ]
  },
  {
    ico: '📊',
    title: 'Progres kelas, ukuran sel dan Redo',
    langkah: [
      "Pilih tanggal pada tabel, lalu <b>Setelan → Progres kelas</b>. Harian membandingkan dengan kemarin, Mingguan dengan Minggu sebelumnya, dan Bulanan dengan hari terakhir bulan lalu.",
      "Angka menunjukkan selisih jumlah blok tuntas untuk murid dan target aktif yang sama. Misalnya dari 40 ke 43 berarti bertambah 3 blok. Angka bisa turun jika nilai dikoreksi.",
      "Di <b>Tampilan dan gerakan → Ukuran sel</b>, pilih Ringkas, Normal atau Besar. Garis emas menandai pergantian surah.",
      "Ketuk kepala kolom dan pilih nilai. Periksa tanggal, surah, rentang, jumlah dan contoh nama di pratinjau. Nilai diberikan kepada yang hadir. Mengosongkan kolom berlaku untuk semua murid.",
      "Di Aksi cepat, pilih <b>Urungkan</b> untuk membatalkan atau <b>Ulangi</b> untuk Redo. Gunakan segera sebelum memasukkan nilai baru. Riwayat ini sementara dan tidak menggantikan backup."
    ]
  },
  {
    ico: '🏅',
    title: 'Capaian murid, desain piagam dan ringkasan pribadi',
    langkah: [
      "Ketuk nama murid. Bandingkan semester aktif dengan arsip terakhir jika tersedia. Jumlah blok target dapat berbeda. Tanda emas menunjukkan surah yang semua bloknya tuntas.",
      "Profil menandai tahapan 25%, 50%, 75% dan 100%. Gunakan <b>Bagikan ringkasan pribadi</b>, periksa teks dan pilih hanya wali murid yang bersangkutan. Bila panel berbagi tidak tersedia, salin teks secara pribadi.",
      "Untuk warna piagam, pilih Klasik emas, Safir atau Zamrud di <b>Tampilan dan gerakan → Desain piagam</b>. Kembali ke profil dan pilih Cetak Piagam / Rapor Murid."
    ]
  },
  {
    ico: '🏠',
    title: 'Mendampingi anak di rumah',
    langkah: [
      "Buka tautan wali dari guru. Periksa nama anak dan semester. Blok berarti bagian ayat yang dinilai bersama. Lancar dan Baik dihitung tuntas. Persentase kelas merupakan rata-rata, bukan nilai pribadi.",
      "Pada kartu <b>Latihan di rumah</b>, lihat bagian yang perlu diulang. Saran mengutamakan blok Belum Lancar, lalu blok yang belum dinilai. Ikuti arahan guru jika berbeda.",
      "Buka Daftar Hafalan untuk rincian, Hasil penilaian untuk empat aspek, atau Pesan guru dan rapor untuk membaca maupun mencetak. Jangan meneruskan tautan pribadi ke grup."
    ]
  },
  {
    ico: '☁️',
    title: 'Ruang penyimpanan, konflik dan pembaruan Chrome',
    langkah: [
      "Periksa <b>Setelan</b> untuk perkiraan ruang situs jika didukung HP. Pada 85% atau lebih, unduh backup dan kosongkan ruang perangkat tanpa menghapus data situs.",
      "Setelah Kirim ke Cloud berhasil, periksa waktu pengiriman. Jika muncul konflik, simpan salinan di kedua HP. Tarik untuk mengambil salinan Cloud atau Kirim untuk memakai isi HP. Lihat bab Memilih versi saat dua perangkat berbeda sebelum menyetujui penimpaan.",
      "Ketika ada sinyal dan aplikasi terbuka, Chrome memeriksa pembaruan berkala dan saat tersambung kembali. Tunggu penyimpanan selesai lalu tutup semua jendela jurnal dan buka kembali bila diminta. Tidak perlu memasang ulang.",
      "Setelan → Catatan Pembaruan &amp; Versi Aplikasi menampilkan lini masa. Label hijau berisi fitur baru dan label biru menunjukkan penyempurnaan."
    ]
  }
];
