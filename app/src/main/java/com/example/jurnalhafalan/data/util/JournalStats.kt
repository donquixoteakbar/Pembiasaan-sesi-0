package com.example.jurnalhafalan.data.util

import com.example.jurnalhafalan.data.model.DayRecord
import com.example.jurnalhafalan.data.model.JournalState
import com.example.jurnalhafalan.data.model.Student
import com.example.jurnalhafalan.data.model.SurahTarget
import com.example.jurnalhafalan.data.reference.ReferenceData
import com.example.jurnalhafalan.data.reference.UmmiData
import kotlin.math.roundToInt

data class FlatCol(
    val surah: SurahTarget,
    val rIdx: Int,
    val rangeStr: String
)

data class JuzStatus(
    val juz: Int,
    val totalTargetBlocks: Int,
    val doneBlocks: Int,
    val extraCount: Int,
    val pct: Int,
    val isTargetClass: Boolean,
    val surahDetails: List<Triple<String, Int, Int>> // name, done, total
)

object JournalStats {
    val MARK_CYCLE = listOf("", "good", "mid", "bad", "note")

    fun nextMark(current: String?): String {
        val idx = MARK_CYCLE.indexOf(current.orEmpty())
        return if (idx == -1) "good" else MARK_CYCLE[(idx + 1) % MARK_CYCLE.size]
    }

    fun markSymbol(mark: String?): String = when (mark) {
        "good" -> "✓"
        "mid" -> "B"
        "bad" -> "-b"
        "note" -> "✕"
        else -> ""
    }

    fun cellKey(studentId: Long, surahId: String, rIdx: Int): String =
        "${studentId}_${surahId}_$rIdx"

    fun getAllCols(state: JournalState): List<FlatCol> =
        state.surahs.flatMap { surah ->
            surah.ranges.mapIndexed { idx, range ->
                FlatCol(surah, idx, range)
            }
        }

    fun ensureDayRecord(state: JournalState, ymd: String): DayRecord {
        state.history[ymd]?.let { return it }
        // Inherit marks from latest prior recorded date
        val prevKey = state.history.keys.filter { it < ymd }.maxOrNull()
        val prevMarks = prevKey?.let { state.history[it]?.marks }.orEmpty()
        return DayRecord(marks = prevMarks, attendance = emptyMap(), aspek = emptyMap(), touched = false)
    }

    fun isDateFilled(state: JournalState, ymd: String): Boolean {
        val rec = state.history[ymd] ?: return false
        return rec.touched || rec.attendance.isNotEmpty() || rec.aspek.isNotEmpty()
    }

    fun doneCount(state: JournalState, studentId: Long, marks: Map<String, String>): Int {
        var count = 0
        for (col in getAllCols(state)) {
            val v = marks[cellKey(studentId, col.surah.id, col.rIdx)]
            if (v == "good" || v == "mid") count++
        }
        return count
    }

    fun studentPct(state: JournalState, studentId: Long, marks: Map<String, String>): Int {
        val total = getAllCols(state).size
        if (total == 0) return 0
        return ((doneCount(state, studentId, marks).toDouble() / total) * 100.0).roundToInt()
    }

    fun classAvgPct(state: JournalState, marks: Map<String, String>): Int {
        if (state.students.isEmpty()) return 0
        return (state.students.sumOf { studentPct(state, it.id, marks) }.toDouble() / state.students.size).roundToInt()
    }

    fun mumtazCount(state: JournalState, marks: Map<String, String>): Int {
        val total = getAllCols(state).size
        if (total == 0) return 0
        return state.students.count { studentPct(state, it.id, marks) == 100 }
    }

    fun isSurahCompleted(surah: SurahTarget, studentId: Long, marks: Map<String, String>): Boolean {
        if (surah.ranges.isEmpty()) return false
        return surah.ranges.indices.all { rIdx ->
            val v = marks[cellKey(studentId, surah.id, rIdx)]
            v == "good" || v == "mid"
        }
    }

    fun completedSurahNames(state: JournalState, studentId: Long, marks: Map<String, String>): List<String> =
        state.surahs.filter { isSurahCompleted(it, studentId, marks) }.map { it.name }

    fun latestMarks(state: JournalState, fallbackDate: String = DateUtils.todayYmd()): Pair<String, Map<String, String>> {
        val latestKey = state.history.keys.maxOrNull() ?: fallbackDate
        val marks = state.history[latestKey]?.marks.orEmpty()
        return latestKey to marks
    }

    fun aspectAverages(state: JournalState, studentId: Long): Map<String, Double> {
        val scores = state.history.values.flatMap { day ->
            day.aspek.entries.filter { it.key.startsWith("${studentId}_") }.map { it.value }
        }.filter { it.t > 0 || it.m > 0 || it.k > 0 || it.h > 0 }
        if (scores.isEmpty()) return emptyMap()
        val avgT = scores.filter { it.t > 0 }.map { it.t }.average().takeIf { !it.isNaN() } ?: 0.0
        val avgM = scores.filter { it.m > 0 }.map { it.m }.average().takeIf { !it.isNaN() } ?: 0.0
        val avgK = scores.filter { it.k > 0 }.map { it.k }.average().takeIf { !it.isNaN() } ?: 0.0
        val avgH = scores.filter { it.h > 0 }.map { it.h }.average().takeIf { !it.isNaN() } ?: 0.0
        val overall = listOf(avgT, avgM, avgK, avgH).filter { it > 0 }.average().takeIf { !it.isNaN() } ?: 0.0
        return mapOf("Tajwid" to avgT, "Makhraj" to avgM, "Kelancaran" to avgK, "Hafalan" to avgH, "Rata-rata" to overall)
    }

    fun attendanceSummary(state: JournalState, studentId: Long): Map<String, Int> {
        val counts = mutableMapOf("H" to 0, "S" to 0, "I" to 0, "A" to 0)
        val key = studentId.toString()
        state.history.values.forEach { rec ->
            val v = rec.attendance[key]
            if (v != null && counts.containsKey(v)) counts[v] = (counts[v] ?: 0) + 1
        }
        return counts
    }

    fun studentTrend(state: JournalState, studentId: Long): List<Pair<String, Int>> {
        val dates = state.history.keys.sorted().takeLast(14)
        return dates.map { ymd ->
            val marks = state.history[ymd]?.marks.orEmpty()
            ymd to studentPct(state, studentId, marks)
        }
    }

    fun classTrend(state: JournalState): List<Pair<String, Int>> {
        val dates = state.history.keys.sorted().takeLast(14)
        return dates.map { ymd ->
            val marks = state.history[ymd]?.marks.orEmpty()
            ymd to classAvgPct(state, marks)
        }
    }

    fun computeJuzMap(state: JournalState, student: Student, marks: Map<String, String>): List<JuzStatus> {
        val extras = student.extraSetoran
        return (1..30).map { juz ->
            val blocks = UmmiData.UMMI_JUZ_DATA[juz].orEmpty()
            var targetTotal = 0
            var targetDone = 0
            val details = mutableListOf<Triple<String, Int, Int>>()

            for (surah in state.surahs) {
                val surahJuzList = UmmiData.findJuzListForSurah(surah.name)
                if (surahJuzList.contains(juz)) {
                    val tot = surah.ranges.size
                    val done = surah.ranges.indices.count { rIdx ->
                        val v = marks[cellKey(student.id, surah.id, rIdx)]
                        v == "good" || v == "mid"
                    }
                    targetTotal += tot
                    targetDone += done
                    details.add(Triple(surah.name, done, tot))
                }
            }

            val extraInJuz = extras.count { ex ->
                val sName = ex.surahName.ifBlank { ReferenceData.SURAH_META.find { it.n == ex.surahNum }?.name.orEmpty() }
                blocks.any { it.name.equals(sName, ignoreCase = true) }
            }

            val pct = when {
                targetTotal > 0 -> ((targetDone.toDouble() / targetTotal) * 100).roundToInt()
                extraInJuz > 0 -> 100
                else -> 0
            }
            JuzStatus(
                juz = juz,
                totalTargetBlocks = targetTotal,
                doneBlocks = targetDone,
                extraCount = extraInJuz,
                pct = pct,
                isTargetClass = targetTotal > 0,
                surahDetails = details
            )
        }
    }

    fun parseRangeStr(rangeStr: String): Pair<Int, Int> {
        val clean = rangeStr.trim().replace(Regex("[^0-9\\-]"), "")
        val parts = clean.split("-")
        val a = parts.getOrNull(0)?.toIntOrNull() ?: 1
        val b = parts.getOrNull(1)?.toIntOrNull() ?: a
        return minOf(a, b) to maxOf(a, b)
    }

    fun estimateKhatamText(state: JournalState, marks: Map<String, String>): String {
        val total = getAllCols(state).size
        if (total == 0 || state.students.isEmpty()) return "Belum ada target surah"
        val avg = classAvgPct(state, marks)
        if (avg >= 100) return "Alhamdulillah! Kelas telah mencapai 100% target 🎉"
        val filledDays = state.history.keys.count { isDateFilled(state, it) }.coerceAtLeast(1)
        val ratePerDay = avg.toDouble() / filledDays
        if (ratePerDay <= 0.1) return "Mulai catat setoran untuk melihat estimasi khatam"
        val remainPct = 100.0 - avg
        val estSessions = kotlin.math.ceil(remainPct / ratePerDay).toInt()
        val mpw = state.meetingsPerWeek.coerceIn(1, 7)
        val estWeeks = kotlin.math.ceil(estSessions.toDouble() / mpw).toInt()
        return "Estimasi tuntas ±$estSessions pertemuan (±$estWeeks minggu dengan $mpw sesi/minggu)"
    }
}
