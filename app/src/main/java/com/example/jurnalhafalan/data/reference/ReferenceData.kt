package com.example.jurnalhafalan.data.reference

import com.example.jurnalhafalan.data.model.AvatarBorderDef
import com.example.jurnalhafalan.data.model.AvatarOption
import com.example.jurnalhafalan.data.model.ChangelogItem
import com.example.jurnalhafalan.data.model.KelasInfo
import com.example.jurnalhafalan.data.model.PanduanBab
import com.example.jurnalhafalan.data.model.RombelOption
import com.example.jurnalhafalan.data.model.SurahMeta

object ReferenceData {
    const val CLOUD_API_URL = "https://jurnal-hafalan-api.donquixoteakbar70.workers.dev"
    const val APP_VERSION = "2.9.2"
    const val APP_RELEASE_DATETIME = "19 Desember 2026 • Pukul 01:45 WIB"
    const val AVATAR_GURU_DEFAULT = "guru/cowok/1797472801341.jpg"
    const val AVATAR_MURID_DEFAULT = "murid/cowok/1797481793505.jpg"
    const val WALI_WEB_BASE_URL = "https://donquixoteakbar.github.io/Pembiasaan-sesi-0"

    val KELAS_TINGKAT_LIST = listOf("1", "2", "3", "4", "5", "6")

    val KELAS_ROMBEL_LIST = listOf(
        RombelOption("1", "H", "Hasyim Asy'ari"),
        RombelOption("2", "WB", "Wahab Hasbullah"),
        RombelOption("3", "B", "Bisri Samsuri"),
        RombelOption("4", "WD", "Wahid Hasyim"),
        RombelOption("5", "G", "Gus Dur")
    )

    fun buildKelasValue(tingkat: String, rombelNum: String): String {
        val t = tingkat.trim().ifEmpty { "1" }
        val r = KELAS_ROMBEL_LIST.find { it.num == rombelNum || it.code.equals(rombelNum, ignoreCase = true) }
        return if (r == null) t else "$t ${r.code}"
    }

    fun parseKelasInfo(kelasStr: String): KelasInfo {
        val raw = kelasStr.trim()
        if (raw.isEmpty()) {
            return KelasInfo("1", "1", "H", "Hasyim Asy'ari", "1 H", "1.1", "1 H (Kode lama: 1.1 • Hasyim Asy'ari)")
        }
        val mNew = Regex("^([1-6])\\s*[-.]?\\s*(H|WB|B|WD|G)$", RegexOption.IGNORE_CASE).matchEntire(raw)
        if (mNew != null) {
            val t = mNew.groupValues[1]
            val c = mNew.groupValues[2].uppercase()
            val r = KELAS_ROMBEL_LIST.find { it.code == c } ?: KELAS_ROMBEL_LIST.first()
            return KelasInfo(t, r.num, r.code, r.full, "$t ${r.code}", "$t.${r.num}", "$t ${r.code} (Kode lama: $t.${r.num} • ${r.full})")
        }
        val mOld = Regex("^([1-6])\\s*[.]\\s*([1-5])$").matchEntire(raw)
        if (mOld != null) {
            val t = mOld.groupValues[1]
            val n = mOld.groupValues[2]
            val r = KELAS_ROMBEL_LIST.find { it.num == n } ?: KELAS_ROMBEL_LIST.first()
            return KelasInfo(t, r.num, r.code, r.full, "$t ${r.code}", "$t.${r.num}", "$t ${r.code} (Kode lama: $t.${r.num} • ${r.full})")
        }
        return KelasInfo("1", "1", "", "", raw, raw, raw)
    }

    val DEFAULT_AVATARS = listOf(
        // GURU COWOK (10)
        AvatarOption("guru", "cowok", "Guru Peci Hitam • Tablet", "guru/cowok/1797472801341.jpg"),
        AvatarOption("guru", "cowok", "Guru Peci Hijau • Laptop", "guru/cowok/1797472840244.jpg"),
        AvatarOption("guru", "cowok", "Guru Batik Marun • Buku", "guru/cowok/1797472863173.jpg"),
        AvatarOption("guru", "cowok", "Guru Kopiah Abu • Menulis", "guru/cowok/1797472883300.jpg"),
        AvatarOption("guru", "cowok", "Guru Senior Berpengalaman", "guru/cowok/1797472905992.jpg"),
        AvatarOption("guru", "cowok", "Guru Peci Toska • Globe", "guru/cowok/1797472938675.jpg"),
        AvatarOption("guru", "cowok", "Guru Sorban Putih • Evaluasi", "guru/cowok/1797472960932.jpg"),
        AvatarOption("guru", "cowok", "Guru Peci Cokelat • Kopi", "guru/cowok/1797472981034.jpg"),
        AvatarOption("guru", "cowok", "Guru Peci Putih • Mushaf", "guru/cowok/1797472994351.jpg"),
        AvatarOption("guru", "cowok", "Guru Pelatih • Semangat", "guru/cowok/1797473016027.jpg"),
        // GURU CEWEK (10)
        AvatarOption("guru", "cewek", "Ustadzah Hijab Hitam • Tablet", "guru/cewek/1797472823755.jpg"),
        AvatarOption("guru", "cewek", "Ustadzah Hijab Hijau • Laptop", "guru/cewek/1797472851199.jpg"),
        AvatarOption("guru", "cewek", "Ustadzah Hijab Emas • Buku", "guru/cewek/1797472874434.jpg"),
        AvatarOption("guru", "cewek", "Ustadzah Hijab Abu • Menulis", "guru/cewek/1797472893294.jpg"),
        AvatarOption("guru", "cewek", "Ustadzah Senior Berpengalaman", "guru/cewek/1797472907589.jpg"),
        AvatarOption("guru", "cewek", "Ustadzah Hijab Toska • Globe", "guru/cewek/1797472947472.jpg"),
        AvatarOption("guru", "cewek", "Ustadzah Hijab Putih • Evaluasi", "guru/cewek/1797472973020.jpg"),
        AvatarOption("guru", "cewek", "Ustadzah Hijab Cokelat • Kopi", "guru/cewek/1797472988080.jpg"),
        AvatarOption("guru", "cewek", "Ustadzah Hijab Hijau • Mushaf", "guru/cewek/1797473007714.jpg"),
        AvatarOption("guru", "cewek", "Ustadzah Pelatih • Semangat", "guru/cewek/1797473024849.jpg"),
        // MURID COWOK (10)
        AvatarOption("murid", "cowok", "Murid Seragam Merah", "murid/cowok/1797481793505.jpg"),
        AvatarOption("murid", "cowok", "Murid Seragam Dasi Biru", "murid/cowok/1797481844079.jpg"),
        AvatarOption("murid", "cowok", "Murid Berkacamata • Tablet", "murid/cowok/1797481909736.jpg"),
        AvatarOption("murid", "cowok", "Murid Pramuka", "murid/cowok/1797482014789.jpg"),
        AvatarOption("murid", "cowok", "Murid Batik Hijau • Mushaf", "murid/cowok/1797482096491.jpg"),
        AvatarOption("murid", "cowok", "Murid Penggemar Bola", "murid/cowok/1797482129334.jpg"),
        AvatarOption("murid", "cowok", "Murid Gamer", "murid/cowok/1797482149436.jpg"),
        AvatarOption("murid", "cowok", "Murid Sains • Laboratorium", "murid/cowok/1797482159712.jpg"),
        AvatarOption("murid", "cowok", "Murid Paskibra", "murid/cowok/1797482184121.jpg"),
        AvatarOption("murid", "cowok", "Murid Seni Lukis", "murid/cowok/1797482215460.jpg"),
        // MURID CEWEK (10)
        AvatarOption("murid", "cewek", "Muridah Seragam Merah", "murid/cewek/1797481807856.jpg"),
        AvatarOption("murid", "cewek", "Muridah Seragam Dasi Biru", "murid/cewek/1797481861487.jpg"),
        AvatarOption("murid", "cewek", "Muridah Berkacamata • Tablet", "murid/cewek/1797481960356.jpg"),
        AvatarOption("murid", "cewek", "Muridah Pramuka", "murid/cewek/1797482053629.jpg"),
        AvatarOption("murid", "cewek", "Muridah Batik Hijau • Mushaf", "murid/cewek/1797482107699.jpg"),
        AvatarOption("murid", "cewek", "Muridah Penggemar Bola", "murid/cewek/1797482131904.jpg"),
        AvatarOption("murid", "cewek", "Muridah Gamer", "murid/cewek/1797482151981.jpg"),
        AvatarOption("murid", "cewek", "Muridah Sains • Laboratorium", "murid/cewek/1797482163832.jpg"),
        AvatarOption("murid", "cewek", "Muridah Paskibra", "murid/cewek/1797482185499.jpg"),
        AvatarOption("murid", "cewek", "Muridah Seni Lukis", "murid/cewek/1797482218160.jpg")
    )

    val AVATAR_BORDERS = listOf(
        AvatarBorderDef("sakura_haru", "Sakura Haru", "perempuan"),
        AvatarBorderDef("peri_ungu", "Sayap Peri", "perempuan"),
        AvatarBorderDef("mutiara_rosa", "Mutiara Rosa", "perempuan"),
        AvatarBorderDef("bulan_lavender", "Bulan Lavender", "couple", "cewek", "Langit"),
        AvatarBorderDef("ratu_anggun", "Mahkota Ratu", "couple", "cewek", "Istana"),
        AvatarBorderDef("petir_storm", "Petir Badai", "laki-laki"),
        AvatarBorderDef("api_naga", "Api Naga", "laki-laki"),
        AvatarBorderDef("baja_perang", "Baja Perang", "laki-laki"),
        AvatarBorderDef("matahari_emas", "Matahari Emas", "couple", "cowok", "Langit"),
        AvatarBorderDef("raja_karisma", "Mahkota Raja", "couple", "cowok", "Istana")
    )

    private val AVB_MIGRASI = mapOf(
        "bunga_mekar" to "sakura_haru",
        "kupu_rosa" to "peri_ungu",
        "permata_pink" to "mutiara_rosa",
        "bulan_kristal" to "bulan_lavender",
        "bintang_jatuh" to "bulan_lavender",
        "aurora" to "peri_ungu",
        "pelangi_pastel" to "sakura_haru",
        "petir_biru" to "petir_storm",
        "api_biru" to "api_naga",
        "baja_emas" to "baja_perang",
        "lebah_madu" to "matahari_emas"
    )

    fun resolveBorder(borderId: String?): AvatarBorderDef? {
        if (borderId.isNullOrBlank()) return null
        val normalized = AVB_MIGRASI[borderId] ?: borderId
        return AVATAR_BORDERS.find { it.id == normalized }
    }

    val SURAH_META = listOf(
        SurahMeta(1, "Al-Fatihah", 7), SurahMeta(2, "Al-Baqarah", 286), SurahMeta(3, "Ali 'Imran", 200),
        SurahMeta(4, "An-Nisa'", 176), SurahMeta(5, "Al-Ma'idah", 120), SurahMeta(6, "Al-An'am", 165),
        SurahMeta(7, "Al-A'raf", 206), SurahMeta(8, "Al-Anfal", 75), SurahMeta(9, "At-Taubah", 129),
        SurahMeta(10, "Yunus", 109), SurahMeta(11, "Hud", 123), SurahMeta(12, "Yusuf", 111),
        SurahMeta(13, "Ar-Ra'd", 43), SurahMeta(14, "Ibrahim", 52), SurahMeta(15, "Al-Hijr", 99),
        SurahMeta(16, "An-Nahl", 128), SurahMeta(17, "Al-Isra'", 111), SurahMeta(18, "Al-Kahf", 110),
        SurahMeta(19, "Maryam", 98), SurahMeta(20, "Taha", 135), SurahMeta(21, "Al-Anbiya'", 112),
        SurahMeta(22, "Al-Hajj", 78), SurahMeta(23, "Al-Mu'minun", 118), SurahMeta(24, "An-Nur", 64),
        SurahMeta(25, "Al-Furqan", 77), SurahMeta(26, "Asy-Syu'ara'", 227), SurahMeta(27, "An-Naml", 93),
        SurahMeta(28, "Al-Qasas", 88), SurahMeta(29, "Al-'Ankabut", 69), SurahMeta(30, "Ar-Rum", 60),
        SurahMeta(31, "Luqman", 34), SurahMeta(32, "As-Sajdah", 30), SurahMeta(33, "Al-Ahzab", 73),
        SurahMeta(34, "Saba'", 54), SurahMeta(35, "Fatir", 45), SurahMeta(36, "Yasin", 83),
        SurahMeta(37, "As-Saffat", 182), SurahMeta(38, "Sad", 88), SurahMeta(39, "Az-Zumar", 75),
        SurahMeta(40, "Ghafir", 85), SurahMeta(41, "Fussilat", 54), SurahMeta(42, "Asy-Syura", 53),
        SurahMeta(43, "Az-Zukhruf", 89), SurahMeta(44, "Ad-Dukhan", 59), SurahMeta(45, "Al-Jasiyah", 37),
        SurahMeta(46, "Al-Ahqaf", 35), SurahMeta(47, "Muhammad", 38), SurahMeta(48, "Al-Fath", 29),
        SurahMeta(49, "Al-Hujurat", 18), SurahMeta(50, "Qaf", 45), SurahMeta(51, "Az-Zariyat", 60),
        SurahMeta(52, "At-Tur", 49), SurahMeta(53, "An-Najm", 62), SurahMeta(54, "Al-Qamar", 55),
        SurahMeta(55, "Ar-Rahman", 78), SurahMeta(56, "Al-Waqi'ah", 96), SurahMeta(57, "Al-Hadid", 29),
        SurahMeta(58, "Al-Mujadilah", 22), SurahMeta(59, "Al-Hasyr", 24), SurahMeta(60, "Al-Mumtahanah", 13),
        SurahMeta(61, "As-Saff", 14), SurahMeta(62, "Al-Jumu'ah", 11), SurahMeta(63, "Al-Munafiqun", 11),
        SurahMeta(64, "At-Taghabun", 18), SurahMeta(65, "At-Talaq", 12), SurahMeta(66, "At-Tahrim", 12),
        SurahMeta(67, "Al-Mulk", 30), SurahMeta(68, "Al-Qalam", 52), SurahMeta(69, "Al-Haqqah", 52),
        SurahMeta(70, "Al-Ma'arij", 44), SurahMeta(71, "Nuh", 28), SurahMeta(72, "Al-Jinn", 28),
        SurahMeta(73, "Al-Muzzammil", 20), SurahMeta(74, "Al-Muddassir", 56), SurahMeta(75, "Al-Qiyamah", 40),
        SurahMeta(76, "Al-Insan", 31), SurahMeta(77, "Al-Mursalat", 50), SurahMeta(78, "An-Naba'", 40),
        SurahMeta(79, "An-Nazi'at", 46), SurahMeta(80, "'Abasa", 42), SurahMeta(81, "At-Takwir", 29),
        SurahMeta(82, "Al-Infitar", 19), SurahMeta(83, "Al-Mutaffifin", 36), SurahMeta(84, "Al-Insyiqaq", 25),
        SurahMeta(85, "Al-Buruj", 22), SurahMeta(86, "At-Tariq", 17), SurahMeta(87, "Al-A'la", 19),
        SurahMeta(88, "Al-Ghasyiyah", 26), SurahMeta(89, "Al-Fajr", 30), SurahMeta(90, "Al-Balad", 20),
        SurahMeta(91, "Asy-Syams", 15), SurahMeta(92, "Al-Lail", 21), SurahMeta(93, "Ad-Duha", 11),
        SurahMeta(94, "Asy-Syarh", 8), SurahMeta(95, "At-Tin", 8), SurahMeta(96, "Al-'Alaq", 19),
        SurahMeta(97, "Al-Qadr", 5), SurahMeta(98, "Al-Bayyinah", 8), SurahMeta(99, "Az-Zalzalah", 8),
        SurahMeta(100, "Al-'Adiyat", 11), SurahMeta(101, "Al-Qari'ah", 11), SurahMeta(102, "At-Takasur", 8),
        SurahMeta(103, "Al-'Asr", 3), SurahMeta(104, "Al-Humazah", 9), SurahMeta(105, "Al-Fil", 5),
        SurahMeta(106, "Quraisy", 4), SurahMeta(107, "Al-Ma'un", 7), SurahMeta(108, "Al-Kausar", 3),
        SurahMeta(109, "Al-Kafirun", 6), SurahMeta(110, "An-Nasr", 3), SurahMeta(111, "Al-Lahab", 5),
        SurahMeta(112, "Al-Ikhlas", 4), SurahMeta(113, "Al-Falaq", 5), SurahMeta(114, "An-Nas", 6)
    )

    fun findSurahByName(name: String): SurahMeta? {
        val clean = name.lowercase().replace(Regex("[^a-z0-9]"), "")
        return SURAH_META.find {
            it.name.lowercase().replace(Regex("[^a-z0-9]"), "") == clean
        } ?: SURAH_META.find {
            val k = it.name.lowercase().replace(Regex("[^a-z0-9]"), "")
            k.contains(clean) || clean.contains(k)
        }
    }

    val SURAH_FIRST_GLOBAL_AYAH: Map<Int, Int> by lazy {
        var acc = 1
        SURAH_META.associate { meta ->
            val start = acc
            acc += meta.ayat
            meta.n to start
        }
    }

    val PANDUAN_BAB = listOf(
        PanduanBab("Mengenal Aplikasi Ini", listOf(
            "Aplikasi ini adalah buku jurnal hafalan Al-Qur'an yang tersimpan di HP.",
            "Semua nilai setoran murid, foto, laporan, dan cadangan data ada di dalam sini.",
            "Data juga otomatis dikirim ke Cloud (internet), jadi tidak hilang walaupun HP berganti.",
            "Aplikasi ini bisa dipakai tanpa internet setelah data pertama kali dimuat."
        )),
        PanduanBab("Tombol di Layar Awal", listOf(
            "Ketuk Masuk ke Jurnal Kelas bila kelas Anda sudah pernah dibuat. Masukkan Kode Jurnal dan PIN Guru.",
            "Ketuk Buat Jurnal Kelas Baru bila ini pertama kali. Wizard memandu 4 langkah mudah: identitas guru, sekolah & kelas, target hafalan & murid, lalu PIN.",
            "Ketuk Pantau Rekan Guru untuk mengintip jurnal rekan sejawat yang membuka akses (baca-saja, tanpa PIN). Daftar rekan dimuat per Kode Lembaga.",
            "Jurnal Anda bisa dipantau rekan bila saklar Izinkan Rekan Guru Memantau di Setelan Cloud & Keamanan dinyalakan ON.",
            "Ketuk Pulihkan dari File Cadangan untuk memuat ulang data dari file .json yang pernah diunduh."
        )),
        PanduanBab("Mengisi Nama Murid, Foto & Bingkai", listOf(
            "Buka menu Setelan di paling bawah layar.",
            "Ketuk Kelola Daftar Murid & Pilih Avatar.",
            "Tambah murid satu per satu atau tempel banyak nama sekaligus (satu baris satu nama).",
            "Avatar terpisah menurut peran: guru memakai avatar guru, murid memakai avatar murid — atau unggah foto sendiri.",
            "Tersedia 40 avatar baru resolusi tinggi dan 10 bingkai avatar animasi (Cewek, Cowok, Couple)."
        )),
        PanduanBab("Menentukan Target Surah per Semester", listOf(
            "Buka Setelan → Target Surah, Blok Ayat & Bank Metode Ummi.",
            "Pilih dari Bank Preset Metode Ummi (Juz 1–30) atau tulis surah & rentang ayat sendiri (contoh: 1-5, 6-11).",
            "Setiap blok ayat menjadi satu kolom penilaian di tabel jurnal.",
            "Nilai lama tetap tercatat di Peta Juz 30 meski target semester diganti."
        )),
        PanduanBab("Menilai Setoran Harian di Tabel", listOf(
            "Ketuk sel nilai di perpotongan nama murid dan blok ayat untuk mengganti nilai: ✓ (Lancar), B (Baik), -b (Belum lancar), ✕ (Absen).",
            "Salah menekan? Ketuk tombol kuning Urungkan di pojok kanan bawah.",
            "Nilai otomatis tersimpan offline dan disinkronkan ke Cloud.",
            "Geser tanggal di atas tabel untuk menilai hari sebelumnya."
        )),
        PanduanBab("Isi Cepat Satu Kolom & Mode Layar Penuh", listOf(
            "Ketuk kepala kolom (blok ayat) untuk mengisi serentak: Semua Lancar, Semua Baik, Belum Lancar, atau Kosongkan Kolom.",
            "Ketuk ikon Layar Penuh di kanan atas agar tabel tampil lega."
        )),
        PanduanBab("Melihat Ayat, Tajwid, Audio & Tutup Kata", listOf(
            "Tekan dan tahan sel nilai atau kepala kolom untuk membuka Mushaf Digital.",
            "Ayat tampil lengkap dengan warna tajwid, terjemah Indonesia, dan audio murottal per ayat (Mishary Alafasy).",
            "Fitur Tutup Kata menyembunyikan sebagian kata Arab untuk menguji sambung ayat murid.",
            "Ayat dari target semester diunduh otomatis saat masuk aplikasi agar cepat dibuka offline."
        )),
        PanduanBab("Mode Simak & Penilaian 4 Aspek", listOf(
            "Ketuk menu Simak di navigasi bawah.",
            "Geser kartu kiri/kanan untuk pindah murid, ketuk blok ayat untuk memberi nilai.",
            "Gunakan Penilaian 4 Aspek (Tajwid, Makhraj, Kelancaran, Hafalan skala 1–4).",
            "Rerata aspek otomatis muncul di profil murid."
        )),
        PanduanBab("Uji Acak (Roda Acak)", listOf(
            "Ketuk tombol Acak di atas tabel untuk mengundi nama murid dan potongan ayat secara acak.",
            "Cocok untuk sesi muraja'ah bersama di awal atau akhir pembelajaran."
        )),
        PanduanBab("Profil Murid: Peta Juz 30, Grafik & Link Wali", listOf(
            "Ketuk nama murid di tabel untuk membuka kartu rapor lengkap.",
            "Peta Juz 30 menampilkan kotak berwarna untuk surah tuntas, belum, dan target kelas.",
            "Grafik Perkembangan menampilkan tren capaian harian murid.",
            "Link Wali membuat tautan baca-saja untuk dibagikan lewat WhatsApp ke orang tua."
        )),
        PanduanBab("Setoran Ekstra: Murid Melebihi Target", listOf(
            "Buka tombol Ekstra di toolbar, Mode Simak, atau dari Profil Murid.",
            "Catat hafalan ekstra dengan memilih blok dari Bank Ummi, Preset Saya, atau Manual.",
            "Tanda roket muncul di tabel tanpa mengubah persentase target kelas."
        )),
        PanduanBab("Perayaan Hafalan & Mahkota Emas", listOf(
            "Setiap kali murid menuntaskan satu surah utuh, muncul perayaan dengan konfeti & getaran halus.",
            "Murid yang mencapai 100% mendapat mahkota emas dan sorotan baris Mumtaz.",
            "Cetak Piagam Penghargaan Mumtaz ber-KOP sekolah dari menu Bagikan atau Profil Murid."
        )),
        PanduanBab("Cetak Laporan JPG/PDF, Tanda Tangan & QR", listOf(
            "Buka menu Bagikan di navigasi bawah.",
            "Pilih JPG, PDF A4, atau PDF F4 — lengkap dengan Kop Sekolah, Logo, Tanda Tangan, dan QR validasi.",
            "Atur tanda tangan di Setelan → Tanda Tangan Digital (gambar langsung atau unggah foto)."
        )),
        PanduanBab("Kalender Riwayat, Hari Libur & Arsip Semester", listOf(
            "Kalender v2.9.2 menampilkan 3 status: Hijau (pertemuan tercatat), Biru (libur), Oranye (jam kosong), plus titik ungu sesi pengganti.",
            "Guru dapat menandai libur kelas, pimpinan menetapkan libur madrasah & hari non-sesi rutin.",
            "Penghapusan tanggal tercatat atau pengosongan tabel ekstra menyediakan tombol Urungkan 8 detik."
        )),
        PanduanBab("Data Aman: Cloud, Backup Otomatis & Riwayat Versi", listOf(
            "Titik warna di sebelah nama guru menunjukkan status Cloud: hijau tersinkron, kuning mengirim, merah offline.",
            "Backup harian otomatis dan 5 slot Riwayat Versi Cloud tersimpan di Cloudflare D1.",
            "Cadangan manual .json dapat diekspor dan dipulihkan kapan saja."
        )),
        PanduanBab("Portal Pimpinan Lembaga (Rahasia)", listOf(
            "Di layar awal, ketuk logo buku 5 kali berturut-turut untuk membuka Portal Pimpinan.",
            "Pimpinan dapat memantau klasemen antar-kelas, mencari murid lintas kelas, menerbitkan pengumuman, mengatur Kop & TTD terpusat, mengelola tim, dan kalender madrasah."
        )),
        PanduanBab("Pertanyaan yang Sering Diajukan", listOf(
            "Data hilang kalau HP mati? Tidak, tersimpan offline di perangkat dan otomatis disinkronkan ke Cloud.",
            "Ganti HP baru? Masuk dengan Kode Jurnal & PIN yang sama — seluruh data akan turun otomatis.",
            "Tanpa internet bisa dipakai? Bisa, perubahan dikirim otomatis saat kembali online.",
            "Mode Hemat Animasi tersedia di Setelan → Tema & Tampilan untuk perangkat ringan."
        ))
    )

    val CHANGELOG_DATA = listOf(
        ChangelogItem(
            "Versi 2.9.2 (Native Android)",
            APP_RELEASE_DATETIME,
            listOf(
                "Hari Libur & Jam Kosong dua lapis (Guru & Pimpinan Madrasah) dengan chip rekap bulanan dan strip tanggal aktif.",
                "Kalender ramah mata kontras tinggi: hijau pertemuan tercatat, biru libur, oranye jam kosong, titik ungu sesi pengganti.",
                "Urungkan 8 detik untuk Hapus Catatan Tanggal & Kosongkan Tabel Ekstra.",
                "Mode Hemat Animasi di Setelan → Tema & Tampilan.",
                "Seluruh 40 avatar baru v2.9.0 terpasang offline di dalam aplikasi.",
                "Mushaf Digital Utsmani dengan font Amiri lokal, warna Tajwid, Tutup Kata, dan audio murottal Alafasy.",
                "Ekspor laporan JPG, PDF A4/F4, CSV lembaga, JSON backup, dan Piagam Mumtaz 100% langsung secara native."
            )
        ),
        ChangelogItem(
            "Versi 2.9.1",
            "18 Desember 2026",
            listOf(
                "Target Custom di wizard pendaftaran langkah 3.",
                "Preset Custom per guru di tabel Simak Hafalan Ekstra.",
                "Hapus tanggal kalender (2 cara) dan kosongkan tabel ekstra hari ini.",
                "Sembunyikan menu Setelan pada mode Pantau Rekan (read-only).",
                "Hapus akun pimpinan di tab Tim."
            )
        ),
        ChangelogItem(
            "Versi 2.9.0",
            "18 Desember 2026",
            listOf(
                "Mode Pantau Rekan Guru kembali aktif per Kode Lembaga.",
                "40 avatar baru terpisah per peran (guru/murid & cowok/cewek).",
                "Simak Hafalan Ekstra berbasis tabel dengan Bank Ummi & Preset Saya."
            )
        )
    )
}
