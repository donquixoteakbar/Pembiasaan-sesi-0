package com.example.jurnalhafalan.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowLeft
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.example.jurnalhafalan.data.model.Student
import com.example.jurnalhafalan.data.util.DateUtils
import com.example.jurnalhafalan.data.util.JournalStats
import com.example.jurnalhafalan.ui.MainUiState
import com.example.jurnalhafalan.ui.MainViewModel
import com.example.jurnalhafalan.ui.theme.LocalJurnalPalette
import java.time.YearMonth

@Composable
fun CalendarAndRekapScreen(
    ui: MainUiState,
    vm: MainViewModel,
    onJumpToTable: (String) -> Unit
) {
    val palette = LocalJurnalPalette.current
    val st = ui.state
    var subTab by remember { mutableStateOf("kalender") } // kalender | ringkasan | absensi | surah
    var ym by remember { mutableStateOf(YearMonth.now()) }
    var showAddLibur by remember { mutableStateOf(false) }
    var selectedDateDialog by remember { mutableStateOf<String?>(null) }

    val (efektif, libur, jamKosong) = remember(ym, st, ui.meta) { DateUtils.monthCounts(ym, st, ui.meta) }
    val (latestYmd, latestMarks) = remember(st, ui.activeDate) { JournalStats.latestMarks(st, ui.activeDate) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(palette.bg)
            .verticalScroll(rememberScrollState())
            .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
            listOf("kalender" to "Kalender", "ringkasan" to "Ringkasan", "absensi" to "Absensi", "surah" to "Per Surah").forEach { (id, lbl) ->
                FilterChip(selected = subTab == id, onClick = { subTab = id }, label = { Text(lbl, fontSize = 11.sp) })
            }
        }

        when (subTab) {
            "kalender" -> {
                // Month Switcher & Summary Chips
                Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            IconButton(onClick = { ym = ym.minusMonths(1) }) { Icon(Icons.AutoMirrored.Filled.KeyboardArrowLeft, contentDescription = "Bulan lalu") }
                            Text(DateUtils.formatMonthYear(ym), style = MaterialTheme.typography.titleMedium, color = palette.ink)
                            IconButton(onClick = { ym = ym.plusMonths(1) }) { Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, contentDescription = "Bulan depan") }
                        }
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Surface(color = palette.goodBg, shape = RoundedCornerShape(8.dp), modifier = Modifier.weight(1f)) {
                                Text("Efektif: $efektif", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = palette.goodInk, textAlign = TextAlign.Center, modifier = Modifier.padding(6.dp))
                            }
                            Surface(color = palette.liburBg, shape = RoundedCornerShape(8.dp), modifier = Modifier.weight(1f)) {
                                Text("Libur: $libur", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = palette.liburInk, textAlign = TextAlign.Center, modifier = Modifier.padding(6.dp))
                            }
                            Surface(color = palette.jamKosongBg, shape = RoundedCornerShape(8.dp), modifier = Modifier.weight(1f)) {
                                Text("Jam Kosong: $jamKosong", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = palette.jamKosongInk, textAlign = TextAlign.Center, modifier = Modifier.padding(6.dp))
                            }
                        }

                        // Weekday headers (Min..Sab)
                        Row(modifier = Modifier.fillMaxWidth()) {
                            listOf("Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab").forEach { d ->
                                Text(d, fontSize = 10.sp, fontWeight = FontWeight.Bold, color = palette.muted, textAlign = TextAlign.Center, modifier = Modifier.weight(1f))
                            }
                        }

                        val firstDow = DateUtils.toJsDayIndex(ym.atDay(1).dayOfWeek)
                        val totalDays = ym.lengthOfMonth()
                        val cells = firstDow + totalDays
                        val rows = (cells + 6) / 7
                        for (r in 0 until rows) {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                                for (c in 0..6) {
                                    val dayNum = r * 7 + c - firstDow + 1
                                    if (dayNum !in 1..totalDays) {
                                        Spacer(modifier = Modifier.weight(1f).height(42.dp))
                                    } else {
                                        val ymd = ym.atDay(dayNum).toString()
                                        val filled = JournalStats.isDateFilled(st, ymd)
                                        val status = DateUtils.resolveDateStatus(ymd, st, ui.meta)
                                        val bg = when {
                                            filled -> palette.goodBg
                                            status.jenis == "libur" -> palette.liburBg
                                            status.jenis == "jamkosong" -> palette.jamKosongBg
                                            else -> palette.bg
                                        }
                                        val ink = when {
                                            filled -> palette.goodInk
                                            status.jenis == "libur" -> palette.liburInk
                                            status.jenis == "jamkosong" -> palette.jamKosongInk
                                            else -> palette.ink
                                        }
                                        val isActive = ymd == ui.activeDate
                                        Box(
                                            modifier = Modifier
                                                .weight(1f)
                                                .height(42.dp)
                                                .clip(RoundedCornerShape(8.dp))
                                                .background(bg)
                                                .border(if (isActive) 2.dp else 0.5.dp, if (isActive) palette.primary else palette.line, RoundedCornerShape(8.dp))
                                                .clickable { selectedDateDialog = ymd },
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Text("$dayNum", fontSize = 12.sp, fontWeight = if (filled || isActive) FontWeight.ExtraBold else FontWeight.SemiBold, color = ink)
                                            if (status.isSubstitute) {
                                                Box(
                                                    modifier = Modifier
                                                        .align(Alignment.TopEnd)
                                                        .padding(3.dp)
                                                        .size(6.dp)
                                                        .clip(CircleShape)
                                                        .background(palette.substituteDot)
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                            Spacer(Modifier.height(3.dp))
                        }

                        if (!ui.isPeerReadOnly) {
                            Button(onClick = { showAddLibur = true }, modifier = Modifier.fillMaxWidth()) {
                                Icon(Icons.Default.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                                Spacer(Modifier.width(6.dp))
                                Text("Tandai Libur / Jam Kosong / Pengganti")
                            }
                        }
                    }
                }

                // Guru Holiday Entries
                if (st.kalenderKelas.libur.isNotEmpty()) {
                    Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text("Penanda Kalender Kelas (Guru)", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = palette.primaryDark)
                            st.kalenderKelas.libur.forEach { entry ->
                                Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text("${entry.jenis.uppercase()} • ${DateUtils.formatShort(entry.mulai)} – ${DateUtils.formatShort(entry.selesai)}", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = palette.ink)
                                        if (entry.alasan.isNotBlank()) Text(entry.alasan, fontSize = 11.sp, color = palette.muted)
                                    }
                                    if (!ui.isPeerReadOnly) {
                                        IconButton(onClick = { vm.deleteGuruKalenderEntry(entry.id) }) {
                                            Icon(Icons.Default.Delete, contentDescription = "Hapus penanda", tint = palette.badInk, modifier = Modifier.size(18.dp))
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                // Recorded dates list (2nd way to delete a recorded date)
                val filledDates = st.history.keys.filter { JournalStats.isDateFilled(st, it) }.sortedDescending()
                if (filledDates.isNotEmpty()) {
                    Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text("Kelola Tanggal Tercatat (${filledDates.size})", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = palette.primaryDark)
                            filledDates.take(20).forEach { ymd ->
                                Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                                    Text(DateUtils.formatIndo(ymd), fontSize = 12.sp, color = palette.ink, modifier = Modifier.weight(1f).clickable { onJumpToTable(ymd) })
                                    OutlinedButton(onClick = { onJumpToTable(ymd) }) { Text("Buka", fontSize = 11.sp) }
                                    if (!ui.isPeerReadOnly) {
                                        IconButton(onClick = { vm.deleteRecordedDate(ymd) }) {
                                            Icon(Icons.Default.Delete, contentDescription = "Hapus tanggal", tint = palette.badInk, modifier = Modifier.size(18.dp))
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
            "ringkasan" -> {
                val avg = JournalStats.classAvgPct(st, latestMarks)
                val mumtaz = JournalStats.mumtazCount(st, latestMarks)
                Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("Ringkasan Capaian Kelas", style = MaterialTheme.typography.titleMedium, color = palette.primaryDark)
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            StatBox("Murid", "${st.students.size}", Modifier.weight(1f))
                            StatBox("Rata-rata", "$avg%", Modifier.weight(1f))
                            StatBox("Mumtaz", "$mumtaz", Modifier.weight(1f))
                        }
                        Text(JournalStats.estimateKhatamText(st, latestMarks), fontSize = 12.sp, color = palette.muted)
                    }
                }
                ProgressLineChartCard("Tren Rata-rata Kelas", JournalStats.classTrend(st))
            }
            "absensi" -> {
                Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text("Rekap Kehadiran Seluruh Tanggal", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = palette.primaryDark)
                        st.students.forEach { s ->
                            val att = JournalStats.attendanceSummary(st, s.id)
                            Row(modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                                Text(s.name, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = palette.ink, modifier = Modifier.weight(1f))
                                Text("H:${att["H"]} S:${att["S"]} I:${att["I"]} A:${att["A"]}", fontSize = 11.sp, color = palette.muted)
                            }
                        }
                    }
                }
            }
            "surah" -> {
                Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text("Ketuntasan per Surah (Update: ${DateUtils.formatShort(latestYmd)})", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = palette.primaryDark)
                        st.surahs.forEach { surah ->
                            val doneCount = st.students.count { JournalStats.isSurahCompleted(surah, it.id, latestMarks) }
                            val ratio = if (st.students.isEmpty()) 0f else doneCount.toFloat() / st.students.size
                            Column {
                                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                    Text(surah.name, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = palette.ink)
                                    Text("$doneCount / ${st.students.size} tuntas", fontSize = 11.sp, color = palette.muted)
                                }
                                LinearProgressIndicator(progress = { ratio }, modifier = Modifier.fillMaxWidth().padding(top = 3.dp))
                            }
                        }
                    }
                }
            }
        }
    }

    selectedDateDialog?.let { ymd ->
        val filled = JournalStats.isDateFilled(st, ymd)
        val status = DateUtils.resolveDateStatus(ymd, st, ui.meta)
        Dialog(onDismissRequest = { selectedDateDialog = null }) {
            Surface(shape = RoundedCornerShape(18.dp), color = palette.card, modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(DateUtils.formatIndo(ymd), style = MaterialTheme.typography.titleMedium, color = palette.ink)
                    Text("Status: ${status.jenis.uppercase()}${if (status.alasan.isNotBlank()) " — ${status.alasan}" else ""}", fontSize = 12.sp, color = palette.muted)
                    Button(onClick = { selectedDateDialog = null; onJumpToTable(ymd) }, modifier = Modifier.fillMaxWidth()) {
                        Text("Buka di Tabel Jurnal")
                    }
                    if (filled && !ui.isPeerReadOnly) {
                        OutlinedButton(onClick = {
                            vm.deleteRecordedDate(ymd)
                            selectedDateDialog = null
                        }, modifier = Modifier.fillMaxWidth()) {
                            Text("Hapus Catatan Tanggal Ini", color = palette.badInk)
                        }
                    }
                    OutlinedButton(onClick = { selectedDateDialog = null }, modifier = Modifier.fillMaxWidth()) { Text("Tutup") }
                }
            }
        }
    }

    if (showAddLibur) {
        AddKalenderEntryDialog(
            defaultDate = ui.activeDate,
            onSave = { m, s, j, a -> vm.addGuruKalenderEntry(m, s, j, a) },
            onDismiss = { showAddLibur = false }
        )
    }
}

@Composable
private fun StatBox(label: String, value: String, modifier: Modifier = Modifier) {
    val palette = LocalJurnalPalette.current
    Column(modifier = modifier.padding(4.dp).background(palette.bg, RoundedCornerShape(10.dp)).padding(10.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Text(value, fontWeight = FontWeight.ExtraBold, fontSize = 18.sp, color = palette.primaryDark)
        Text(label, fontSize = 10.sp, color = palette.muted)
    }
}

@Composable
fun AddKalenderEntryDialog(
    defaultDate: String,
    includeSubstitute: Boolean = true,
    onSave: (String, String, String, String) -> Unit,
    onDismiss: () -> Unit
) {
    val palette = LocalJurnalPalette.current
    var mulai by remember { mutableStateOf(defaultDate) }
    var selesai by remember { mutableStateOf(defaultDate) }
    var jenis by remember { mutableStateOf("libur") }
    var alasan by remember { mutableStateOf("") }

    Dialog(onDismissRequest = onDismiss) {
        Surface(shape = RoundedCornerShape(18.dp), color = palette.card, modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Tambah Penanda Kalender", style = MaterialTheme.typography.titleMedium, color = palette.ink)
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    FilterChip(selected = jenis == "libur", onClick = { jenis = "libur" }, label = { Text("Libur", fontSize = 11.sp) })
                    FilterChip(selected = jenis == "jamkosong", onClick = { jenis = "jamkosong" }, label = { Text("Jam Kosong", fontSize = 11.sp) })
                    if (includeSubstitute) FilterChip(selected = jenis == "ganti", onClick = { jenis = "ganti" }, label = { Text("Pengganti", fontSize = 11.sp) })
                }
                OutlinedTextField(value = mulai, onValueChange = { mulai = it }, label = { Text("Tanggal Mulai (YYYY-MM-DD)") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(value = selesai, onValueChange = { selesai = it }, label = { Text("Tanggal Selesai (YYYY-MM-DD)") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(value = alasan, onValueChange = { alasan = it }, label = { Text("Alasan / Keterangan") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    OutlinedButton(onClick = onDismiss, modifier = Modifier.weight(1f)) { Text("Batal") }
                    Button(onClick = { onSave(mulai.trim(), selesai.trim(), jenis, alasan); onDismiss() }, modifier = Modifier.weight(1.3f)) { Text("Simpan") }
                }
            }
        }
    }
}

@Composable
fun GlobalSearchDialog(
    ui: MainUiState,
    onSelectStudent: (Student) -> Unit,
    onSelectDate: (String) -> Unit,
    onDismiss: () -> Unit
) {
    val palette = LocalJurnalPalette.current
    val st = ui.state
    var query by remember { mutableStateOf("") }
    val q = query.trim().lowercase()

    Dialog(onDismissRequest = onDismiss, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Surface(shape = RoundedCornerShape(20.dp), color = palette.card, modifier = Modifier.fillMaxWidth(0.94f).heightIn(max = 560.dp)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("Pencarian Global", style = MaterialTheme.typography.titleLarge, color = palette.ink)
                    IconButton(onClick = onDismiss) { Icon(Icons.Default.Close, contentDescription = "Tutup") }
                }
                OutlinedTextField(
                    value = query,
                    onValueChange = { query = it },
                    placeholder = { Text("Nama murid, catatan, surah, atau YYYY-MM-DD") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                Column(modifier = Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    val matchedStudents = st.students.filter {
                        q.isNotEmpty() && (it.name.lowercase().contains(q) || it.nickname.lowercase().contains(q) || it.notes.lowercase().contains(q))
                    }
                    val matchedSurahs = st.surahs.filter {
                        q.isNotEmpty() && (it.name.lowercase().contains(q) || it.ranges.any { r -> r.contains(q) })
                    }
                    val matchedDates = st.history.keys.filter { q.isNotEmpty() && it.contains(q) }.sortedDescending()

                    if (q.isEmpty()) Text("Ketik kata kunci untuk mencari murid, surah, atau tanggal.", fontSize = 12.sp, color = palette.muted)
                    matchedStudents.forEach { s ->
                        Card(colors = CardDefaults.cardColors(containerColor = palette.bg), modifier = Modifier.fillMaxWidth().clickable { onDismiss(); onSelectStudent(s) }) {
                            Column(modifier = Modifier.padding(10.dp)) {
                                Text("Murid: ${s.name}", fontWeight = FontWeight.Bold, color = palette.primaryDark, fontSize = 13.sp)
                                if (s.notes.isNotBlank()) Text(s.notes, fontSize = 11.sp, color = palette.muted)
                            }
                        }
                    }
                    matchedSurahs.forEach { s ->
                        Card(colors = CardDefaults.cardColors(containerColor = palette.bg), modifier = Modifier.fillMaxWidth()) {
                            Text("Surah: ${s.name} (${s.ranges.joinToString(", ")})", fontSize = 12.sp, color = palette.ink, modifier = Modifier.padding(10.dp))
                        }
                    }
                    matchedDates.forEach { d ->
                        Card(colors = CardDefaults.cardColors(containerColor = palette.bg), modifier = Modifier.fillMaxWidth().clickable { onDismiss(); onSelectDate(d) }) {
                            Text("Tanggal: ${DateUtils.formatIndo(d)}", fontSize = 12.sp, color = palette.primaryDark, modifier = Modifier.padding(10.dp))
                        }
                    }
                }
            }
        }
    }
}
