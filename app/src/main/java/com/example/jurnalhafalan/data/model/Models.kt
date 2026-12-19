package com.example.jurnalhafalan.data.model

import kotlinx.serialization.Serializable

@Serializable
data class LegendLabels(
    val good: String = "Lancar",
    val mid: String = "Baik",
    val bad: String = "Belum lancar",
    val note: String = "Absen"
)

@Serializable
data class ExtraSetoran(
    val surahNum: Int = 114,
    val surahName: String = "",
    val rangeStr: String = "",
    val status: String = "good", // good | mid | bad
    val tgl: String = "",
    val catatan: String = ""
)

@Serializable
data class Student(
    val id: Long = 0L,
    val name: String = "",
    val nickname: String = "",
    val notes: String = "",
    val avatar: String = "",
    val avatarCode: String = "",
    val bingkai: String = "",
    val extraSetoran: List<ExtraSetoran> = emptyList()
)

@Serializable
data class SurahTarget(
    val id: String = "",
    val name: String = "",
    val ranges: List<String> = emptyList()
)

@Serializable
data class AspekScore(
    val t: Int = 0, // Tajwid (1-4)
    val m: Int = 0, // Makhraj (1-4)
    val k: Int = 0, // Kelancaran (1-4)
    val h: Int = 0, // Hafalan (1-4)
    val at: Long = 0L
)

@Serializable
data class DayRecord(
    val marks: Map<String, String> = emptyMap(),
    val attendance: Map<String, String> = emptyMap(),
    val aspek: Map<String, AspekScore> = emptyMap(),
    val touched: Boolean = false
)

@Serializable
data class ArchiveEntry(
    val id: String = "",
    val label: String = "",
    val archivedAt: String = "",
    val totalStudents: Int = 0,
    val avgPct: Int = 0,
    val mumtazCount: Int = 0,
    val surahsSummary: String = "",
    val snapshotDate: String = ""
)

@Serializable
data class EkstraPresetBlock(
    val surahNum: Int = 1,
    val surahName: String = "",
    val rangeStr: String = ""
)

@Serializable
data class EkstraPreset(
    val id: Long = 0L,
    val name: String = "",
    val bloks: List<EkstraPresetBlock> = emptyList()
)

@Serializable
data class KalenderEntry(
    val id: String = "",
    val mulai: String = "",
    val selesai: String = "",
    val jenis: String = "libur", // libur | jamkosong | ganti
    val alasan: String = ""
)

@Serializable
data class KalenderKelas(
    val libur: List<KalenderEntry> = emptyList()
)

@Serializable
data class NonSesiRutin(
    val hari: List<Int> = emptyList(), // 0=Minggu .. 6=Sabtu
    val label: String = "Libur rutin"
)

@Serializable
data class KalenderLembaga(
    val libur: List<KalenderEntry> = emptyList(),
    val nonSesi: NonSesiRutin = NonSesiRutin()
)

@Serializable
data class Announcement(
    val text: String = "",
    val author: String = "",
    val role: String = "",
    val updatedAt: Long = 0L
)

@Serializable
data class PimpinanAccount(
    val id: String = "",
    val name: String = "",
    val role: String = "Kepala Madrasah / Mudir",
    val pin: String = "",
    val avatar: String = "",
    val createdAt: Long = 0L,
    val lastActiveAt: Long = 0L,
    val active: Boolean = true
)

@Serializable
data class LembagaMeta(
    val kodeLembaga: String = "",
    val secretCode: String = "",
    val sekolah: String = "",
    val alamat: String = "",
    val kota: String = "",
    val kepsek: String = "",
    val logo: String = "",
    val ttdKepsek: String = "",
    val announcement: Announcement? = null,
    val leaders: List<PimpinanAccount> = emptyList(),
    val kalenderLembaga: KalenderLembaga = KalenderLembaga()
)

@Serializable
data class CustomMediaSync(
    val photo: String = "",
    val logo: String = "",
    val ttdGuru: String = "",
    val ttdKepsek: String = "",
    val studentPhotos: Map<String, String> = emptyMap()
)

@Serializable
data class JournalState(
    val setupDone: Boolean = false,
    val guru: String = "",
    val guruAvatar: String = "",
    val bingkaiGuru: String = "",
    val sekolah: String = "",
    val alamat: String = "",
    val kelas: String = "",
    val kota: String = "",
    val kepsek: String = "",
    val kodeLembaga: String = "",
    val syncId: String = "",
    val pin: String = "",
    val lembagaPin: String = "",
    val allowPeerView: Boolean = false,
    val uiTheme: String = "daylight",
    val customPrimary: String = "#0284c7",
    val customAccent: String = "#f59e0b",
    val uiFont: String = "default",
    val arabFont: String = "default",
    val tblFontSize: Int = 13,
    val cellWidth: Int = 44,
    val guideFontSize: Int = 14,
    val bgHeader: Int = 2,
    val animasiHemat: Boolean = false,
    val targetDate: String = "",
    val meetingsPerWeek: Int = 3,
    val legend: LegendLabels = LegendLabels(),
    val students: List<Student> = emptyList(),
    val surahs: List<SurahTarget> = emptyList(),
    val history: Map<String, DayRecord> = emptyMap(),
    val archives: List<ArchiveEntry> = emptyList(),
    val ekstraPresets: List<EkstraPreset> = emptyList(),
    val kalenderKelas: KalenderKelas = KalenderKelas(),
    val customMediaSync: CustomMediaSync = CustomMediaSync(),
    val updatedAt: Long = 0L,
    val deviceId: String = ""
)

@Serializable
data class LocalMedia(
    val logo: String = "",
    val photo: String = "",
    val ttdGuru: String = "",
    val ttdKepsek: String = "",
    val studentPhotos: Map<String, String> = emptyMap(),
    val studentPhotosZoom: Map<String, String> = emptyMap(),
    val photoZoom: String = ""
)

@Serializable
data class CachedAyah(
    val numberInSurah: Int = 1,
    val globalNumber: Int = 1,
    val textArab: String = "",
    val textIndo: String = ""
)

@Serializable
data class CachedSurah(
    val surahNum: Int = 1,
    val name: String = "",
    val ayahs: List<CachedAyah> = emptyList()
)

data class KelasInfo(
    val tingkat: String,
    val rombelNum: String,
    val code: String,
    val full: String,
    val shortLabel: String,
    val legacyLabel: String,
    val friendlyLabel: String
)

data class RombelOption(val num: String, val code: String, val full: String)
data class AvatarOption(val role: String, val gender: String, val theme: String, val file: String)
data class AvatarBorderDef(
    val id: String,
    val nama: String,
    val kategori: String, // perempuan | laki-laki | couple
    val gender: String = "",
    val setCouple: String = ""
)
data class SurahMeta(val n: Int, val name: String, val ayat: Int)
data class UmmiBlock(val name: String, val ranges: List<String>)
data class PanduanBab(val title: String, val langkah: List<String>)
data class ChangelogItem(val ver: String, val date: String, val added: List<String>, val simplified: List<String> = emptyList())

data class DateStatusInfo(
    val jenis: String, // efektif | libur | jamkosong
    val alasan: String = "",
    val source: String = "", // guru | lembaga | rutin
    val isSubstitute: Boolean = false
)

data class VersionSlotInfo(
    val slot: Int,
    val syncKey: String,
    val updatedAt: Long,
    val studentCount: Int,
    val dateCount: Int,
    val state: JournalState
)
