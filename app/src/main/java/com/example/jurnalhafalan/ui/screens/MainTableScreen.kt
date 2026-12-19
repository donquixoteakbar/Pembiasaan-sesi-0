package com.example.jurnalhafalan.ui.screens

import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowLeft
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.Casino
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.RocketLaunch
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Sort
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.example.jurnalhafalan.data.model.Student
import com.example.jurnalhafalan.data.reference.ReferenceData
import com.example.jurnalhafalan.data.util.DateUtils
import com.example.jurnalhafalan.data.util.FlatCol
import com.example.jurnalhafalan.data.util.JournalStats
import com.example.jurnalhafalan.ui.MainUiState
import com.example.jurnalhafalan.ui.MainViewModel
import com.example.jurnalhafalan.ui.MushafRequest
import com.example.jurnalhafalan.ui.components.AvatarWithBorder
import com.example.jurnalhafalan.ui.theme.LocalJurnalPalette
import java.time.YearMonth

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun MainTableScreen(
    ui: MainUiState,
    vm: MainViewModel,
    onOpenStudentProfile: (Student) -> Unit,
    onOpenExtraTable: () -> Unit,
    onOpenGlobalSearch: () -> Unit
) {
    val palette = LocalJurnalPalette.current
    val st = ui.state
    val activeDay = remember(st, ui.activeDate) { JournalStats.ensureDayRecord(st, ui.activeDate) }
    val cols = remember(st.surahs) { JournalStats.getAllCols(st) }
    val hScroll = rememberScrollState()

    var sortMenuOpen by remember { mutableStateOf(false) }
    var bulkColTarget by remember { mutableStateOf<FlatCol?>(null) }
    var showRandomWheel by remember { mutableStateOf(false) }

    val dateStatus = remember(ui.activeDate, st.kalenderKelas, ui.meta) {
        DateUtils.resolveDateStatus(ui.activeDate, st, ui.meta)
    }
    val ym = remember(ui.activeDate) {
        DateUtils.parseYmd(ui.activeDate)?.let { YearMonth.from(it) } ?: YearMonth.now()
    }
    val (cntEfektif, cntLibur, cntJamKosong) = remember(ym, st, ui.meta) {
        DateUtils.monthCounts(ym, st, ui.meta)
    }

    val displayedStudents = remember(st.students, ui.searchQuery, ui.sortMode, activeDay.marks, st.surahs) {
        val q = ui.searchQuery.trim().lowercase()
        val filtered = st.students.filter {
            q.isEmpty() || it.name.lowercase().contains(q) || it.nickname.lowercase().contains(q)
        }
        when (ui.sortMode) {
            "name" -> filtered.sortedBy { it.name.lowercase() }
            "pct_desc" -> filtered.sortedByDescending { JournalStats.studentPct(st, it.id, activeDay.marks) }
            "pct_asc" -> filtered.sortedBy { JournalStats.studentPct(st, it.id, activeDay.marks) }
            else -> filtered
        }
    }

    val nameColW = 148.dp
    val cellW = st.cellWidth.coerceIn(38, 72).dp
    val cellH = maxOf(48, (st.tblFontSize * 3.6f).toInt()).dp
    val pctColW = 54.dp

    Column(modifier = Modifier.fillMaxSize().background(palette.bg)) {
        // Date switcher & quick actions
        if (!ui.isFullscreen) {
            Surface(color = palette.card, tonalElevation = 1.dp, modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        IconButton(onClick = { vm.shiftActiveDate(-1) }, modifier = Modifier.testTag("btn_prev_date")) {
                            Icon(Icons.AutoMirrored.Filled.KeyboardArrowLeft, contentDescription = "Tanggal sebelumnya", tint = palette.primary)
                        }
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(
                                text = DateUtils.formatIndo(ui.activeDate),
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 14.sp,
                                color = palette.ink
                            )
                            Text(
                                text = "Rata-rata: ${JournalStats.classAvgPct(st, activeDay.marks)}% • Mumtaz: ${JournalStats.mumtazCount(st, activeDay.marks)}",
                                fontSize = 10.5.sp,
                                color = palette.muted
                            )
                        }
                        IconButton(onClick = { vm.shiftActiveDate(1) }, modifier = Modifier.testTag("btn_next_date")) {
                            Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, contentDescription = "Tanggal berikutnya", tint = palette.primary)
                        }
                    }

                    // v2.9.2 Two-Layer Holiday / Effective Status Strip
                    val stripBg = when {
                        dateStatus.isSubstitute -> Color(0xFFEDE9FE)
                        dateStatus.jenis == "libur" -> palette.liburBg
                        dateStatus.jenis == "jamkosong" -> palette.jamKosongBg
                        else -> palette.goodBg
                    }
                    val stripInk = when {
                        dateStatus.isSubstitute -> Color(0xFF5B21B6)
                        dateStatus.jenis == "libur" -> palette.liburInk
                        dateStatus.jenis == "jamkosong" -> palette.jamKosongInk
                        else -> palette.goodInk
                    }
                    Surface(color = stripBg, shape = RoundedCornerShape(10.dp), modifier = Modifier.fillMaxWidth()) {
                        Row(
                            modifier = Modifier.fillMaxWidth().padding(horizontal = 10.dp, vertical = 5.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = when {
                                    dateStatus.isSubstitute -> "Sesi Pengganti: ${dateStatus.alasan}"
                                    dateStatus.jenis == "libur" -> "Libur: ${dateStatus.alasan.ifBlank { dateStatus.source }}"
                                    dateStatus.jenis == "jamkosong" -> "Jam Kosong: ${dateStatus.alasan}"
                                    else -> "Hari Efektif"
                                },
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = stripInk,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                                modifier = Modifier.weight(1f)
                            )
                            Text(
                                text = "Ef $cntEfektif • Lb $cntLibur • Jk $cntJamKosong",
                                fontSize = 10.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = stripInk
                            )
                        }
                    }

                    // Search / Sort / Random / Extra Toolbar
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        OutlinedTextField(
                            value = ui.searchQuery,
                            onValueChange = { vm.setSearchQuery(it) },
                            placeholder = { Text("Cari murid...", fontSize = 12.sp) },
                            singleLine = true,
                            leadingIcon = { Icon(Icons.Default.Search, contentDescription = null, modifier = Modifier.size(18.dp)) },
                            trailingIcon = if (ui.searchQuery.isNotEmpty()) {
                                { IconButton(onClick = { vm.setSearchQuery("") }) { Icon(Icons.Default.Close, contentDescription = "Bersihkan", modifier = Modifier.size(16.dp)) } }
                            } else null,
                            modifier = Modifier.weight(1f).testTag("table_search_input")
                        )
                        Box {
                            IconButton(onClick = { sortMenuOpen = true }) {
                                Icon(Icons.Default.Sort, contentDescription = "Urutkan", tint = palette.primary)
                            }
                            DropdownMenu(expanded = sortMenuOpen, onDismissRequest = { sortMenuOpen = false }) {
                                listOf(
                                    "default" to "Urutan Asli",
                                    "name" to "Nama A-Z",
                                    "pct_desc" to "Capaian Tertinggi",
                                    "pct_asc" to "Perlu Bimbingan"
                                ).forEach { (id, lbl) ->
                                    DropdownMenuItem(text = { Text(lbl) }, onClick = { vm.setSortMode(id); sortMenuOpen = false })
                                }
                            }
                        }
                        Surface(
                            color = palette.thSurah,
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier.clickable { onOpenGlobalSearch() }
                        ) {
                            Box(modifier = Modifier.size(48.dp), contentAlignment = Alignment.Center) {
                                Icon(Icons.Default.Search, contentDescription = "Pencarian Global", tint = palette.thSurahInk, modifier = Modifier.size(20.dp))
                            }
                        }
                        Surface(
                            color = palette.gold.copy(alpha = 0.22f),
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier.clickable { showRandomWheel = true }.testTag("btn_random_wheel")
                        ) {
                            Row(
                                modifier = Modifier.height(48.dp).padding(horizontal = 8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(Icons.Default.Casino, contentDescription = "Uji Acak", tint = palette.mumtazInk, modifier = Modifier.size(18.dp))
                                Spacer(Modifier.width(3.dp))
                                Text("Acak", fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = palette.mumtazInk)
                            }
                        }
                        Surface(
                            color = palette.primary.copy(alpha = 0.14f),
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier.clickable { onOpenExtraTable() }.testTag("btn_open_extra")
                        ) {
                            Row(
                                modifier = Modifier.height(48.dp).padding(horizontal = 8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(Icons.Default.RocketLaunch, contentDescription = "Ekstra", tint = palette.primaryDark, modifier = Modifier.size(18.dp))
                                Spacer(Modifier.width(3.dp))
                                Text("Ekstra", fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = palette.primaryDark)
                            }
                        }
                    }
                }
            }
        }

        if (st.students.isEmpty() || cols.isEmpty()) {
            Box(modifier = Modifier.weight(1f).fillMaxWidth().padding(24.dp), contentAlignment = Alignment.Center) {
                Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        text = if (st.students.isEmpty()) "Belum ada data murid" else "Belum ada target surah",
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 16.sp,
                        color = palette.ink
                    )
                    Text(
                        text = "Buka menu Setelan untuk menambahkan daftar murid dan memilih target surah (Bank Metode Ummi Juz 1–30 atau manual).",
                        fontSize = 13.sp,
                        color = palette.muted,
                        textAlign = TextAlign.Center
                    )
                }
            }
        } else {
            // 2-Row Sticky Header
            Row(modifier = Modifier.fillMaxWidth().background(palette.thSurah).border(0.5.dp, palette.line)) {
                Box(
                    modifier = Modifier.width(nameColW).height(58.dp).padding(horizontal = 8.dp),
                    contentAlignment = Alignment.CenterStart
                ) {
                    Text("No / Murid (${displayedStudents.size})", fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = palette.thSurahInk)
                }
                Row(modifier = Modifier.weight(1f).horizontalScroll(hScroll)) {
                    st.surahs.forEach { surah ->
                        val grpW = cellW * surah.ranges.size.coerceAtLeast(1)
                        Column(modifier = Modifier.width(grpW).border(0.5.dp, palette.line)) {
                            Box(
                                modifier = Modifier.fillMaxWidth().height(28.dp).background(palette.thSurah).padding(horizontal = 4.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = surah.name,
                                    fontSize = 10.5.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = palette.thSurahInk,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                            Row {
                                surah.ranges.forEachIndexed { rIdx, range ->
                                    Box(
                                        modifier = Modifier
                                            .width(cellW)
                                            .height(30.dp)
                                            .background(palette.card.copy(alpha = 0.7f))
                                            .border(0.5.dp, palette.line)
                                            .combinedClickable(
                                                onClick = { bulkColTarget = FlatCol(surah, rIdx, range) },
                                                onLongClick = {
                                                    val num = ReferenceData.findSurahByName(surah.name)?.n ?: 1
                                                    vm.openMushaf(MushafRequest(num, surah.name, range))
                                                }
                                            ),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(range, fontSize = 10.sp, fontWeight = FontWeight.Bold, color = palette.ink, maxLines = 1)
                                    }
                                }
                            }
                        }
                    }
                    Box(modifier = Modifier.width(pctColW).height(58.dp).border(0.5.dp, palette.line), contentAlignment = Alignment.Center) {
                        Text("%", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold, color = palette.thSurahInk)
                    }
                }
            }

            // Body rows
            LazyColumn(modifier = Modifier.weight(1f).fillMaxWidth()) {
                itemsIndexed(displayedStudents, key = { _, s -> s.id }) { idx, student ->
                    val pct = JournalStats.studentPct(st, student.id, activeDay.marks)
                    val isMumtaz = cols.isNotEmpty() && pct == 100
                    val att = activeDay.attendance[student.id.toString()].orEmpty()
                    val rowBg = if (isMumtaz) palette.mumtazBg else if (idx % 2 == 0) palette.card else palette.bg

                    Row(
                        modifier = Modifier.fillMaxWidth().background(rowBg).border(0.5.dp, palette.line),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        // Sticky Name Cell
                        Row(
                            modifier = Modifier
                                .width(nameColW)
                                .height(cellH)
                                .clickable { onOpenStudentProfile(student) }
                                .padding(horizontal = 6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(5.dp)
                        ) {
                            Text("${idx + 1}", fontSize = 10.sp, color = palette.muted, fontWeight = FontWeight.Bold)
                            AvatarWithBorder(
                                name = student.name,
                                avatarFile = student.avatar.ifBlank { ReferenceData.AVATAR_MURID_DEFAULT },
                                photoBase64 = ui.media.studentPhotos[student.id.toString()]
                                    ?: st.customMediaSync.studentPhotos[student.id.toString()],
                                borderId = student.bingkai,
                                size = 28.dp,
                                compactRingOnly = true,
                                reducedMotion = st.animasiHemat
                            )
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = (if (isMumtaz) "👑 " else "") + student.name,
                                    fontSize = st.tblFontSize.coerceIn(11, 16).sp,
                                    fontWeight = if (isMumtaz) FontWeight.ExtraBold else FontWeight.Bold,
                                    color = if (isMumtaz) palette.mumtazInk else palette.ink,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Row(horizontalArrangement = Arrangement.spacedBy(4.dp), verticalAlignment = Alignment.CenterVertically) {
                                    if (att.isNotBlank()) {
                                        val (aBg, aInk) = when (att) {
                                            "H" -> Color(0xFFDCFCE7) to Color(0xFF166534)
                                            "S" -> Color(0xFFFEF9C3) to Color(0xFF854D0E)
                                            "I" -> Color(0xFFE0F2FE) to Color(0xFF075985)
                                            else -> Color(0xFFFEE2E2) to Color(0xFF991B1B)
                                        }
                                        Text(
                                            att,
                                            fontSize = 9.sp,
                                            fontWeight = FontWeight.ExtraBold,
                                            color = aInk,
                                            modifier = Modifier.background(aBg, RoundedCornerShape(4.dp)).padding(horizontal = 4.dp)
                                        )
                                    }
                                    if (student.extraSetoran.isNotEmpty()) {
                                        Text("🚀${student.extraSetoran.size}", fontSize = 9.sp, color = palette.primaryDark, fontWeight = FontWeight.Bold)
                                    }
                                }
                            }
                        }

                        // Scrollable mark cells
                        Row(modifier = Modifier.weight(1f).horizontalScroll(hScroll)) {
                            cols.forEach { col ->
                                val key = JournalStats.cellKey(student.id, col.surah.id, col.rIdx)
                                val mark = activeDay.marks[key].orEmpty()
                                val cBg = when (mark) {
                                    "good" -> palette.goodBg
                                    "mid" -> palette.midBg
                                    "bad" -> palette.badBg
                                    "note" -> palette.noteBg
                                    else -> Color.Transparent
                                }
                                val cInk = when (mark) {
                                    "good" -> palette.goodInk
                                    "mid" -> palette.midInk
                                    "bad" -> palette.badInk
                                    "note" -> palette.noteInk
                                    else -> palette.muted.copy(alpha = 0.4f)
                                }
                                Box(
                                    modifier = Modifier
                                        .width(cellW)
                                        .height(cellH)
                                        .border(0.5.dp, palette.line.copy(alpha = 0.7f))
                                        .padding(2.dp)
                                        .clip(RoundedCornerShape(6.dp))
                                        .background(cBg)
                                        .combinedClickable(
                                            onClick = { vm.cycleCellMark(student.id, col.surah.id, col.rIdx) },
                                            onLongClick = {
                                                val num = ReferenceData.findSurahByName(col.surah.name)?.n ?: 1
                                                vm.openMushaf(MushafRequest(num, col.surah.name, col.rangeStr, student.id, col.surah.id, col.rIdx))
                                            }
                                        ),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(
                                        text = JournalStats.markSymbol(mark),
                                        fontSize = (st.tblFontSize + 1).coerceIn(12, 18).sp,
                                        fontWeight = FontWeight.ExtraBold,
                                        color = cInk
                                    )
                                }
                            }
                            Box(
                                modifier = Modifier.width(pctColW).height(cellH).border(0.5.dp, palette.line),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = "$pct%",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = if (isMumtaz) palette.mumtazInk else palette.primaryDark
                                )
                            }
                        }
                    }
                }
            }
        }
    }

    // Column Header Bulk Action / Mushaf Dialog
    bulkColTarget?.let { col ->
        Dialog(onDismissRequest = { bulkColTarget = null }) {
            Surface(shape = RoundedCornerShape(18.dp), color = palette.card, modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("${col.surah.name} • Ayat ${col.rangeStr}", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp, color = palette.ink)
                    Button(onClick = {
                        val num = ReferenceData.findSurahByName(col.surah.name)?.n ?: 1
                        bulkColTarget = null
                        vm.openMushaf(MushafRequest(num, col.surah.name, col.rangeStr))
                    }, modifier = Modifier.fillMaxWidth()) { Text("📖 Buka Ayat di Mushaf") }
                    if (!ui.isPeerReadOnly) {
                        Text("Isi Cepat Satu Kolom:", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = palette.muted)
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                            Button(onClick = { vm.bulkGradeColumn(col.surah.id, col.rIdx, "good"); bulkColTarget = null }, colors = ButtonDefaults.buttonColors(containerColor = palette.goodInk), modifier = Modifier.weight(1f)) { Text("✓") }
                            Button(onClick = { vm.bulkGradeColumn(col.surah.id, col.rIdx, "mid"); bulkColTarget = null }, colors = ButtonDefaults.buttonColors(containerColor = palette.midInk), modifier = Modifier.weight(1f)) { Text("B") }
                            Button(onClick = { vm.bulkGradeColumn(col.surah.id, col.rIdx, "bad"); bulkColTarget = null }, colors = ButtonDefaults.buttonColors(containerColor = palette.badInk), modifier = Modifier.weight(1f)) { Text("-b") }
                            OutlinedButton(onClick = { vm.bulkGradeColumn(col.surah.id, col.rIdx, ""); bulkColTarget = null }, modifier = Modifier.weight(1f)) { Text("∅") }
                        }
                    }
                    OutlinedButton(onClick = { bulkColTarget = null }, modifier = Modifier.fillMaxWidth()) { Text("Tutup") }
                }
            }
        }
    }

    // Random Wheel Dialog
    if (showRandomWheel) {
        var pickedStudent by remember { mutableStateOf(st.students.randomOrNull()) }
        var pickedCol by remember { mutableStateOf(cols.randomOrNull()) }
        Dialog(onDismissRequest = { showRandomWheel = false }) {
            Surface(shape = RoundedCornerShape(20.dp), color = palette.card, modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(18.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("🎲 Roda Uji Acak", fontWeight = FontWeight.ExtraBold, fontSize = 18.sp, color = palette.primaryDark)
                    Card(colors = CardDefaults.cardColors(containerColor = palette.thSurah), modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(16.dp).fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(pickedStudent?.name ?: "-", fontSize = 20.sp, fontWeight = FontWeight.ExtraBold, color = palette.ink, textAlign = TextAlign.Center)
                            Spacer(Modifier.height(6.dp))
                            Text(
                                text = pickedCol?.let { "${it.surah.name} • Ayat ${it.rangeStr}" } ?: "Belum ada blok surah",
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Bold,
                                color = palette.thSurahInk
                            )
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        Button(onClick = { pickedStudent = st.students.randomOrNull(); pickedCol = cols.randomOrNull() }, modifier = Modifier.weight(1f)) { Text("Acak Lagi") }
                        pickedCol?.let { pc ->
                            OutlinedButton(onClick = {
                                val num = ReferenceData.findSurahByName(pc.surah.name)?.n ?: 1
                                showRandomWheel = false
                                vm.openMushaf(MushafRequest(num, pc.surah.name, pc.rangeStr, pickedStudent?.id, pc.surah.id, pc.rIdx))
                            }, modifier = Modifier.weight(1f)) { Text("Mushaf") }
                        }
                    }
                    TextButton(onClick = { showRandomWheel = false }) { Text("Tutup") }
                }
            }
        }
    }
}
