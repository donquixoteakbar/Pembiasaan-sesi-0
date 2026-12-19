package com.example.jurnalhafalan.data.util

import com.example.jurnalhafalan.data.model.DateStatusInfo
import com.example.jurnalhafalan.data.model.JournalState
import com.example.jurnalhafalan.data.model.LembagaMeta
import java.time.DayOfWeek
import java.time.LocalDate
import java.time.YearMonth
import java.time.format.DateTimeFormatter

object DateUtils {
    private val YMD_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd")
    private val BULAN_FULL = listOf(
        "Januari", "Februari", "Maret", "April", "Mei", "Juni",
        "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    )
    private val BULAN_SHORT = listOf(
        "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
        "Jul", "Agu", "Sep", "Okt", "Nov", "Des"
    )
    private val HARI_INDO = listOf("Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab")

    fun todayYmd(): String = LocalDate.now().format(YMD_FMT)

    fun parseYmd(ymd: String): LocalDate? = try {
        LocalDate.parse(ymd.take(10), YMD_FMT)
    } catch (_: Exception) {
        null
    }

    fun shiftYmd(ymd: String, deltaDays: Long): String {
        val d = parseYmd(ymd) ?: LocalDate.now()
        return d.plusDays(deltaDays).format(YMD_FMT)
    }

    fun formatIndo(ymd: String): String {
        val d = parseYmd(ymd) ?: return "-"
        return "${d.dayOfMonth} ${BULAN_FULL[d.monthValue - 1]} ${d.year}"
    }

    fun formatShort(ymd: String): String {
        val d = parseYmd(ymd) ?: return "Hari Ini"
        return "${d.dayOfMonth} ${BULAN_SHORT[d.monthValue - 1]} ${d.year}"
    }

    fun formatMonthYear(ym: YearMonth): String =
        "${BULAN_FULL[ym.monthValue - 1]} ${ym.year}"

    fun dayNameFromIndex(idx: Int): String =
        HARI_INDO.getOrElse(idx) { "-" }

    /** Convert java.time DayOfWeek to JS getDay() index: 0=Sunday .. 6=Saturday. */
    fun toJsDayIndex(dow: DayOfWeek): Int = when (dow) {
        DayOfWeek.SUNDAY -> 0
        DayOfWeek.MONDAY -> 1
        DayOfWeek.TUESDAY -> 2
        DayOfWeek.WEDNESDAY -> 3
        DayOfWeek.THURSDAY -> 4
        DayOfWeek.FRIDAY -> 5
        DayOfWeek.SATURDAY -> 6
    }

    fun resolveDateStatus(
        ymd: String,
        state: JournalState,
        meta: LembagaMeta?
    ): DateStatusInfo {
        val d = parseYmd(ymd) ?: return DateStatusInfo("efektif")
        val jsDow = toJsDayIndex(d.dayOfWeek)

        // Check guru layer first (supports substitute session override)
        val guruEntries = state.kalenderKelas.libur
        val isSubstitute = guruEntries.any { it.jenis == "ganti" && ymd in it.mulai..it.selesai }
        val guruMatch = guruEntries.lastOrNull { it.jenis != "ganti" && ymd in it.mulai..it.selesai }
        if (isSubstitute) {
            val sub = guruEntries.lastOrNull { it.jenis == "ganti" && ymd in it.mulai..it.selesai }
            return DateStatusInfo("efektif", sub?.alasan?.ifBlank { "Sesi pengganti" } ?: "Sesi pengganti", "guru", isSubstitute = true)
        }
        if (guruMatch != null) {
            return DateStatusInfo(guruMatch.jenis, guruMatch.alasan, "guru", isSubstitute = false)
        }

        // Check lembaga holiday entries
        val lemEntries = meta?.kalenderLembaga?.libur.orEmpty()
        val lemMatch = lemEntries.lastOrNull { ymd in it.mulai..it.selesai }
        if (lemMatch != null) {
            return DateStatusInfo(lemMatch.jenis, lemMatch.alasan, "lembaga", isSubstitute = false)
        }

        // Check lembaga weekly non-session days
        val nonSesi = meta?.kalenderLembaga?.nonSesi
        if (nonSesi != null && nonSesi.hari.contains(jsDow)) {
            return DateStatusInfo("libur", nonSesi.label.ifBlank { "Libur rutin" }, "rutin", isSubstitute = false)
        }

        return DateStatusInfo("efektif")
    }

    fun daysUntil(targetYmd: String): Long? {
        if (targetYmd.isBlank()) return null
        val t = parseYmd(targetYmd) ?: return null
        return java.time.temporal.ChronoUnit.DAYS.between(LocalDate.now(), t)
    }

    fun monthCounts(ym: YearMonth, state: JournalState, meta: LembagaMeta?): Triple<Int, Int, Int> {
        var efektif = 0
        var libur = 0
        var jamKosong = 0
        for (day in 1..ym.lengthOfMonth()) {
            val ymd = ym.atDay(day).format(YMD_FMT)
            val status = resolveDateStatus(ymd, state, meta)
            val hasRecord = JournalStats.isDateFilled(state, ymd)
            if (hasRecord) efektif++
            else when (status.jenis) {
                "libur" -> libur++
                "jamkosong" -> jamKosong++
            }
        }
        return Triple(efektif, libur, jamKosong)
    }
}
