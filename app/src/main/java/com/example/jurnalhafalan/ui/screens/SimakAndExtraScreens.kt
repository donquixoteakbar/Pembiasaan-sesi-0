package com.example.jurnalhafalan.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowLeft
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.DeleteSweep
import androidx.compose.material.icons.filled.RocketLaunch
import androidx.compose.material.icons.filled.Tune
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.example.jurnalhafalan.data.model.AspekScore
import com.example.jurnalhafalan.data.model.EkstraPresetBlock
import com.example.jurnalhafalan.data.reference.ReferenceData
import com.example.jurnalhafalan.data.reference.UmmiData
import com.example.jurnalhafalan.data.util.DateUtils
import com.example.jurnalhafalan.data.util.FlatCol
import com.example.jurnalhafalan.data.util.JournalStats
import com.example.jurnalhafalan.ui.MainUiState
import com.example.jurnalhafalan.ui.MainViewModel
import com.example.jurnalhafalan.ui.MushafRequest
import com.example.jurnalhafalan.ui.components.AvatarWithBorder
import com.example.jurnalhafalan.ui.theme.LocalJurnalPalette

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun SimakScreen(
    ui: MainUiState,
    vm: MainViewModel,
    onOpenExtraTable: () -> Unit
) {
    val palette = LocalJurnalPalette.current
    val st = ui.state
    val students = st.students
    if (students.isEmpty()) {
        Box(modifier = Modifier.fillMaxSize().padding(24.dp), contentAlignment = Alignment.Center) {
            Text("Belum ada murid. Tambahkan murid di menu Setelan.", color = palette.muted)
        }
        return
    }

    var idx by remember(students.size) { mutableIntStateOf(0) }
    val safeIdx = idx.coerceIn(0, students.lastIndex)
    val student = students[safeIdx]
    val day = remember(st, ui.activeDate) { JournalStats.ensureDayRecord(st, ui.activeDate) }
    val pct = remember(st, student.id, day.marks) { JournalStats.studentPct(st, student.id, day.marks) }
    val att = day.attendance[student.id.toString()].orEmpty()
    val cols = remember(st.surahs) { JournalStats.getAllCols(st) }
    var aspekTarget by remember { mutableStateOf<FlatCol?>(null) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(palette.bg)
            .verticalScroll(rememberScrollState())
            .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // Shortcut to Extra Setoran Table
        OutlinedButton(onClick = onOpenExtraTable, modifier = Modifier.fillMaxWidth()) {
            Icon(Icons.Default.RocketLaunch, contentDescription = null, modifier = Modifier.size(18.dp))
            Spacer(Modifier.width(8.dp))
            Text("Simak Hafalan Ekstra — Tabel Kotak")
        }

        // Student Switcher Card
        Card(
            colors = CardDefaults.cardColors(containerColor = if (pct == 100 && cols.isNotEmpty()) palette.mumtazBg else palette.card),
            shape = RoundedCornerShape(20.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    IconButton(onClick = { idx = if (safeIdx > 0) safeIdx - 1 else students.lastIndex }) {
                        Icon(Icons.AutoMirrored.Filled.KeyboardArrowLeft, contentDescription = "Murid sebelumnya")
                    }
                    Text("${safeIdx + 1} / ${students.size}", fontWeight = FontWeight.Bold, color = palette.muted, fontSize = 12.sp)
                    IconButton(onClick = { idx = (safeIdx + 1) % students.size }) {
                        Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, contentDescription = "Murid berikutnya")
                    }
                }

                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    AvatarWithBorder(
                        name = student.name,
                        avatarFile = student.avatar.ifBlank { ReferenceData.AVATAR_MURID_DEFAULT },
                        photoBase64 = ui.media.studentPhotos[student.id.toString()] ?: st.customMediaSync.studentPhotos[student.id.toString()],
                        borderId = student.bingkai,
                        size = 58.dp,
                        reducedMotion = st.animasiHemat
                    )
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = (if (pct == 100 && cols.isNotEmpty()) "👑 " else "") + student.name,
                            style = MaterialTheme.typography.titleLarge,
                            color = palette.ink
                        )
                        Text("Tanggal: ${DateUtils.formatShort(ui.activeDate)}", fontSize = 12.sp, color = palette.muted)
                    }
                    Surface(color = palette.primary, shape = RoundedCornerShape(12.dp)) {
                        Text("$pct%", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 18.sp, modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp))
                    }
                }

                // Attendance Row
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    listOf("H" to "Hadir", "S" to "Sakit", "I" to "Izin", "A" to "Alfa").forEach { (code, lbl) ->
                        FilterChip(
                            selected = att == code,
                            onClick = { if (!ui.isPeerReadOnly) vm.setAttendance(student.id, code) },
                            label = { Text("$code • $lbl", fontSize = 11.sp) },
                            modifier = Modifier.weight(1f)
                        )
                    }
                }
            }
        }

        // Surah blocks for grading + 4-aspect rating
        st.surahs.forEach { surah ->
            Card(colors = CardDefaults.cardColors(containerColor = palette.card), shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(surah.name, fontWeight = FontWeight.ExtraBold, fontSize = 15.sp, color = palette.primaryDark)
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        surah.ranges.forEachIndexed { rIdx, range ->
                            val key = JournalStats.cellKey(student.id, surah.id, rIdx)
                            val mark = day.marks[key].orEmpty()
                            val bg = when (mark) {
                                "good" -> palette.goodBg; "mid" -> palette.midBg; "bad" -> palette.badBg; "note" -> palette.noteBg
                                else -> palette.bg
                            }
                            val ink = when (mark) {
                                "good" -> palette.goodInk; "mid" -> palette.midInk; "bad" -> palette.badInk; "note" -> palette.noteInk
                                else -> palette.ink
                            }
                            Surface(
                                color = bg,
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier
                                    .border(1.dp, palette.line, RoundedCornerShape(12.dp))
                                    .clickable { vm.cycleCellMark(student.id, surah.id, rIdx) }
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    Text(range, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = palette.ink)
                                    Text(
                                        text = JournalStats.markSymbol(mark).ifEmpty { "—" },
                                        fontSize = 14.sp,
                                        fontWeight = FontWeight.ExtraBold,
                                        color = ink
                                    )
                                    IconButton(
                                        onClick = { aspekTarget = FlatCol(surah, rIdx, range) }
                                    ) {
                                        Icon(Icons.Default.Tune, contentDescription = "Nilai 4 Aspek", tint = palette.primary, modifier = Modifier.size(18.dp))
                                    }
                                }
                            }
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(onClick = {
                            val num = ReferenceData.findSurahByName(surah.name)?.n ?: 1
                            vm.openMushaf(MushafRequest(num, surah.name, surah.ranges.firstOrNull().orEmpty(), student.id, surah.id, 0))
                        }) { Text("📖 Buka Mushaf") }
                    }
                }
            }
        }
    }

    aspekTarget?.let { col ->
        val existing = day.aspek[JournalStats.cellKey(student.id, col.surah.id, col.rIdx)] ?: AspekScore()
        AspekDialog(
            title = "${student.name} — ${col.surah.name} (${col.rangeStr})",
            initial = existing,
            onSave = { vm.setAspekScore(student.id, col.surah.id, col.rIdx, it) },
            onDismiss = { aspekTarget = null }
        )
    }
}

@Composable
private fun AspekDialog(
    title: String,
    initial: AspekScore,
    onSave: (AspekScore) -> Unit,
    onDismiss: () -> Unit
) {
    val palette = LocalJurnalPalette.current
    var t by remember { mutableIntStateOf(initial.t.takeIf { it > 0 } ?: 3) }
    var m by remember { mutableIntStateOf(initial.m.takeIf { it > 0 } ?: 3) }
    var k by remember { mutableIntStateOf(initial.k.takeIf { it > 0 } ?: 3) }
    var h by remember { mutableIntStateOf(initial.h.takeIf { it > 0 } ?: 3) }

    Dialog(onDismissRequest = onDismiss) {
        Surface(shape = RoundedCornerShape(20.dp), color = palette.card, modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Penilaian 4 Aspek", style = MaterialTheme.typography.titleLarge, color = palette.ink)
                Text(title, fontSize = 12.sp, color = palette.muted)
                listOf("Tajwid" to t, "Makhraj" to m, "Kelancaran" to k, "Hafalan" to h).forEachIndexed { idx, (label, curVal) ->
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text(label, fontWeight = FontWeight.Bold, color = palette.ink, modifier = Modifier.width(96.dp))
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            (1..4).forEach { score ->
                                FilterChip(
                                    selected = curVal == score,
                                    onClick = {
                                        when (idx) {
                                            0 -> t = score
                                            1 -> m = score
                                            2 -> k = score
                                            else -> h = score
                                        }
                                    },
                                    label = { Text("$score") }
                                )
                            }
                        }
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    OutlinedButton(onClick = onDismiss, modifier = Modifier.weight(1f)) { Text("Batal") }
                    Button(onClick = { onSave(AspekScore(t, m, k, h)); onDismiss() }, modifier = Modifier.weight(1.3f)) { Text("Simpan") }
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ExtraSetoranDialog(
    ui: MainUiState,
    vm: MainViewModel,
    onDismiss: () -> Unit
) {
    val palette = LocalJurnalPalette.current
    val st = ui.state
    val ymd = ui.activeDate

    val activeCols = remember {
        mutableStateListOf<EkstraPresetBlock>().apply {
            st.students.flatMap { s -> s.extraSetoran.filter { it.tgl == ymd } }
                .distinctBy { "${it.surahNum}_${it.rangeStr}" }
                .forEach { add(EkstraPresetBlock(it.surahNum, it.surahName, it.rangeStr)) }
        }
    }
    var showAddBlok by remember { mutableStateOf(false) }
    var addTab by remember { mutableStateOf("ummi") } // ummi | preset | manual
    var selectedJuz by remember { mutableIntStateOf(30) }
    var manualSurah by remember { mutableStateOf("Al-Mulk") }
    var manualRange by remember { mutableStateOf("1-5") }
    var newPresetName by remember { mutableStateOf("") }

    Dialog(onDismissRequest = onDismiss, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Surface(shape = RoundedCornerShape(20.dp), color = palette.card, modifier = Modifier.fillMaxWidth(0.96f).heightIn(max = 680.dp)) {
            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Column {
                        Text("🚀 Simak Hafalan Ekstra", style = MaterialTheme.typography.titleLarge, color = palette.primaryDark)
                        Text("Tanggal: ${DateUtils.formatIndo(ymd)} (tidak mengubah % target)", fontSize = 11.sp, color = palette.muted)
                    }
                    IconButton(onClick = onDismiss) { Icon(Icons.Default.Close, contentDescription = "Tutup") }
                }

                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                    Button(onClick = { showAddBlok = !showAddBlok }, modifier = Modifier.weight(1f)) {
                        Icon(Icons.Default.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("Blok")
                    }
                    if (!ui.isPeerReadOnly) {
                        OutlinedButton(onClick = {
                            vm.clearExtraToday()
                            activeCols.clear()
                        }, colors = ButtonDefaults.outlinedButtonColors(contentColor = palette.badInk)) {
                            Icon(Icons.Default.DeleteSweep, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(4.dp))
                            Text("Kosongkan")
                        }
                    }
                }

                if (showAddBlok) {
                    Card(colors = CardDefaults.cardColors(containerColor = palette.bg), modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                FilterChip(selected = addTab == "ummi", onClick = { addTab = "ummi" }, label = { Text("Bank Ummi", fontSize = 11.sp) })
                                FilterChip(selected = addTab == "preset", onClick = { addTab = "preset" }, label = { Text("Preset Saya", fontSize = 11.sp) })
                                FilterChip(selected = addTab == "manual", onClick = { addTab = "manual" }, label = { Text("Manual", fontSize = 11.sp) })
                            }
                            when (addTab) {
                                "ummi" -> {
                                    Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                        (30 downTo 1).forEach { j ->
                                            FilterChip(selected = selectedJuz == j, onClick = { selectedJuz = j }, label = { Text("J$j", fontSize = 11.sp) })
                                        }
                                    }
                                    Column(modifier = Modifier.heightIn(max = 180.dp).verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                        UmmiData.UMMI_JUZ_DATA[selectedJuz].orEmpty().forEach { block ->
                                            val sNum = ReferenceData.findSurahByName(block.name)?.n ?: 1
                                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                                Text(block.name, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = palette.ink, modifier = Modifier.width(96.dp))
                                                Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                                    block.ranges.forEach { r ->
                                                        Surface(
                                                            color = palette.thSurah,
                                                            shape = RoundedCornerShape(6.dp),
                                                            modifier = Modifier.clickable {
                                                                if (activeCols.none { it.surahNum == sNum && it.rangeStr == r }) {
                                                                    activeCols.add(EkstraPresetBlock(sNum, block.name, r))
                                                                }
                                                            }
                                                        ) {
                                                            Text(r, fontSize = 10.sp, fontWeight = FontWeight.Bold, color = palette.thSurahInk, modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp))
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                                "preset" -> {
                                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                                        OutlinedTextField(value = newPresetName, onValueChange = { newPresetName = it }, label = { Text("Simpan kolom saat ini") }, singleLine = true, modifier = Modifier.weight(1f))
                                        Button(onClick = {
                                            vm.saveEkstraPreset(newPresetName, activeCols.toList())
                                            newPresetName = ""
                                        }) { Text("Simpan") }
                                    }
                                    st.ekstraPresets.forEach { preset ->
                                        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                                            Text("${preset.name} (${preset.bloks.size} blok)", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = palette.ink, modifier = Modifier.weight(1f))
                                            Button(onClick = {
                                                preset.bloks.forEach { b ->
                                                    if (activeCols.none { it.surahNum == b.surahNum && it.rangeStr == b.rangeStr }) activeCols.add(b)
                                                }
                                            }) { Text("Terapkan", fontSize = 11.sp) }
                                            IconButton(onClick = { vm.deleteEkstraPreset(preset.id) }) {
                                                Icon(Icons.Default.Delete, contentDescription = "Hapus preset", tint = palette.badInk, modifier = Modifier.size(18.dp))
                                            }
                                        }
                                    }
                                }
                                else -> {
                                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                                        OutlinedTextField(value = manualSurah, onValueChange = { manualSurah = it }, label = { Text("Surah") }, singleLine = true, modifier = Modifier.weight(1.3f))
                                        OutlinedTextField(value = manualRange, onValueChange = { manualRange = it }, label = { Text("Ayat") }, singleLine = true, modifier = Modifier.weight(0.8f))
                                        Button(onClick = {
                                            val num = ReferenceData.findSurahByName(manualSurah)?.n ?: 1
                                            activeCols.add(EkstraPresetBlock(num, manualSurah.trim(), manualRange.trim().ifEmpty { "1-5" }))
                                        }) { Text("+") }
                                    }
                                }
                            }
                        }
                    }
                }

                if (activeCols.isEmpty()) {
                    Box(modifier = Modifier.fillMaxWidth().padding(24.dp), contentAlignment = Alignment.Center) {
                        Text("Tekan \"+ Blok\" untuk menambah kolom hafalan ekstra dari Bank Ummi, Preset Saya, atau Manual.", fontSize = 12.sp, color = palette.muted)
                    }
                } else {
                    val hScroll = rememberScrollState()
                    Row(modifier = Modifier.fillMaxWidth().background(palette.thSurah).padding(vertical = 4.dp)) {
                        Text("Murid", fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = palette.thSurahInk, modifier = Modifier.width(120.dp).padding(horizontal = 6.dp))
                        Row(modifier = Modifier.horizontalScroll(hScroll)) {
                            activeCols.forEach { col ->
                                Column(modifier = Modifier.width(64.dp).border(0.5.dp, palette.line).padding(2.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                                    Text(col.surahName.take(9), fontSize = 9.sp, fontWeight = FontWeight.Bold, color = palette.thSurahInk, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                    Text(col.rangeStr, fontSize = 10.sp, color = palette.ink)
                                }
                            }
                        }
                    }
                    LazyColumn(modifier = Modifier.weight(1f, fill = false)) {
                        items(st.students, key = { it.id }) { s ->
                            Row(modifier = Modifier.fillMaxWidth().border(0.5.dp, palette.line), verticalAlignment = Alignment.CenterVertically) {
                                Text(s.name, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = palette.ink, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.width(120.dp).padding(horizontal = 6.dp, vertical = 10.dp))
                                Row(modifier = Modifier.horizontalScroll(hScroll)) {
                                    activeCols.forEach { col ->
                                        val existing = s.extraSetoran.find { it.tgl == ymd && it.surahNum == col.surahNum && it.rangeStr == col.rangeStr }
                                        val status = existing?.status.orEmpty()
                                        val next = when (status) { "" -> "good"; "good" -> "mid"; "mid" -> "bad"; else -> "" }
                                        val bg = when (status) { "good" -> palette.goodBg; "mid" -> palette.midBg; "bad" -> palette.badBg; else -> Color.Transparent }
                                        val ink = when (status) { "good" -> palette.goodInk; "mid" -> palette.midInk; "bad" -> palette.badInk; else -> palette.muted }
                                        Box(
                                            modifier = Modifier
                                                .width(64.dp)
                                                .height(42.dp)
                                                .border(0.5.dp, palette.line)
                                                .background(bg)
                                                .clickable {
                                                    if (!ui.isPeerReadOnly) vm.upsertExtraSetoran(s.id, col.surahNum, col.surahName, col.rangeStr, next)
                                                },
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Text(JournalStats.markSymbol(status).ifEmpty { "·" }, fontWeight = FontWeight.ExtraBold, color = ink)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
