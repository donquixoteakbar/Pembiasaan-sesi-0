package com.example.jurnalhafalan.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CardGiftcard
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Share
import androidx.compose.material3.Button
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
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.example.jurnalhafalan.data.model.JournalState
import com.example.jurnalhafalan.data.model.Student
import com.example.jurnalhafalan.data.reference.ReferenceData
import com.example.jurnalhafalan.data.util.DateUtils
import com.example.jurnalhafalan.data.util.ImageAndExportUtils
import com.example.jurnalhafalan.data.util.JournalStats
import com.example.jurnalhafalan.ui.MainUiState
import com.example.jurnalhafalan.ui.MainViewModel
import com.example.jurnalhafalan.ui.components.AvatarPickerDialog
import com.example.jurnalhafalan.ui.components.AvatarWithBorder
import com.example.jurnalhafalan.ui.components.BorderPickerDialog
import com.example.jurnalhafalan.ui.theme.LocalJurnalPalette

@Composable
fun StudentProfileDialog(
    student: Student,
    ui: MainUiState,
    vm: MainViewModel,
    onDismiss: () -> Unit
) {
    val context = LocalContext.current
    val palette = LocalJurnalPalette.current
    val st = ui.state
    val currentStudent = st.students.find { it.id == student.id } ?: student
    val day = remember(st, ui.activeDate) { JournalStats.ensureDayRecord(st, ui.activeDate) }
    val pct = remember(st, currentStudent.id, day.marks) { JournalStats.studentPct(st, currentStudent.id, day.marks) }
    val isMumtaz = JournalStats.getAllCols(st).isNotEmpty() && pct == 100
    val isMutqin = !isMumtaz && pct >= 75

    var nickname by remember(currentStudent.id) { mutableStateOf(currentStudent.nickname) }
    var notes by remember(currentStudent.id) { mutableStateOf(currentStudent.notes) }
    var showAvatarPicker by remember { mutableStateOf(false) }
    var showBorderPicker by remember { mutableStateOf(false) }

    val aspekAvg = remember(st, currentStudent.id) { JournalStats.aspectAverages(st, currentStudent.id) }
    val attSummary = remember(st, currentStudent.id) { JournalStats.attendanceSummary(st, currentStudent.id) }
    val trend = remember(st, currentStudent.id) { JournalStats.studentTrend(st, currentStudent.id) }
    val juzMap = remember(st, currentStudent, day.marks) { JournalStats.computeJuzMap(st, currentStudent, day.marks) }

    val tierBrush = when {
        isMumtaz -> Brush.linearGradient(listOf(Color(0xFFFEF08A), Color(0xFFFDE047).copy(alpha = 0.45f)))
        isMutqin -> Brush.linearGradient(listOf(Color(0xFFE2E8F0), Color(0xFFF8FAFC)))
        else -> Brush.linearGradient(listOf(palette.thSurah, palette.card))
    }

    Dialog(onDismissRequest = onDismiss, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Surface(color = palette.bg, shape = RoundedCornerShape(22.dp), modifier = Modifier.fillMaxWidth(0.95f).heightIn(max = 720.dp)) {
            Column(modifier = Modifier.verticalScroll(rememberScrollState()).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                // Header Tier Card
                Box(modifier = Modifier.fillMaxWidth().background(tierBrush, RoundedCornerShape(18.dp)).padding(14.dp)) {
                    IconButton(onClick = onDismiss, modifier = Modifier.align(Alignment.TopEnd)) {
                        Icon(Icons.Default.Close, contentDescription = "Tutup", tint = Color(0xFF0F172A))
                    }
                    Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.fillMaxWidth()) {
                        AvatarWithBorder(
                            name = currentStudent.name,
                            avatarFile = currentStudent.avatar.ifBlank { ReferenceData.AVATAR_MURID_DEFAULT },
                            photoBase64 = ui.media.studentPhotosZoom[currentStudent.id.toString()]
                                ?: ui.media.studentPhotos[currentStudent.id.toString()]
                                ?: st.customMediaSync.studentPhotos[currentStudent.id.toString()],
                            borderId = currentStudent.bingkai,
                            size = 76.dp,
                            reducedMotion = st.animasiHemat
                        )
                        Spacer(Modifier.height(8.dp))
                        Text(
                            text = (if (isMumtaz) "👑 " else "") + currentStudent.name,
                            style = MaterialTheme.typography.titleLarge,
                            color = Color(0xFF0F172A),
                            textAlign = TextAlign.Center
                        )
                        Text(
                            text = when {
                                isMumtaz -> "MUMTAZ • 100% Target Tuntas"
                                isMutqin -> "MUTQIN • $pct%"
                                else -> "Capaian Saat Ini: $pct%"
                            },
                            fontSize = 12.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = if (isMumtaz) Color(0xFFB45309) else palette.primaryDark
                        )
                        if (!ui.isPeerReadOnly) {
                            Spacer(Modifier.height(8.dp))
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                OutlinedButton(onClick = { showAvatarPicker = true }) { Text("Ganti Avatar", fontSize = 11.sp) }
                                OutlinedButton(onClick = { showBorderPicker = true }) { Text("Bingkai", fontSize = 11.sp) }
                            }
                        }
                    }
                }

                // Attendance Quick Buttons
                val curAtt = day.attendance[currentStudent.id.toString()].orEmpty()
                Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text("Kehadiran (${DateUtils.formatShort(ui.activeDate)})", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = palette.ink)
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                            listOf("H", "S", "I", "A").forEach { code ->
                                FilterChip(
                                    selected = curAtt == code,
                                    onClick = { if (!ui.isPeerReadOnly) vm.setAttendance(currentStudent.id, code) },
                                    label = { Text("$code (${attSummary[code] ?: 0})", fontSize = 11.sp) },
                                    modifier = Modifier.weight(1f)
                                )
                            }
                        }
                    }
                }

                // Share & Certificate Actions
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    Button(
                        onClick = {
                            val link = ImageAndExportUtils.buildWaliLink(st.syncId, currentStudent.id)
                            ImageAndExportUtils.sharePlainText(
                                context,
                                "Assalamu'alaikum Wali Murid *${currentStudent.name}*.\nBerikut tautan rapor hafalan Al-Qur'an (baca-saja):\n$link",
                                "Bagikan Link Wali Murid"
                            )
                        },
                        modifier = Modifier.weight(1f)
                    ) {
                        Icon(Icons.Default.Share, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("Link Wali", fontSize = 12.sp)
                    }
                    OutlinedButton(
                        onClick = {
                            val bmp = ImageAndExportUtils.generateCertificateBitmap(st, ui.media, currentStudent, ui.activeDate)
                            ImageAndExportUtils.saveBitmapAndShare(
                                context, bmp,
                                "Piagam_${currentStudent.name.replace(" ", "_")}.jpg",
                                "Bagikan Piagam Penghargaan"
                            )
                        },
                        modifier = Modifier.weight(1f)
                    ) {
                        Icon(Icons.Default.CardGiftcard, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("Piagam", fontSize = 12.sp)
                    }
                }

                // 4-Aspect Averages
                if (aspekAvg.isNotEmpty()) {
                    Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text("Rerata Penilaian 4 Aspek (1–4)", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = palette.primaryDark)
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                aspekAvg.forEach { (k, v) ->
                                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                        Text(String.format("%.1f", v), fontWeight = FontWeight.ExtraBold, fontSize = 15.sp, color = palette.ink)
                                        Text(k, fontSize = 10.sp, color = palette.muted)
                                    }
                                }
                            }
                        }
                    }
                }

                // Trend Line Chart (Native Compose Canvas)
                ProgressLineChartCard(title = "Grafik Perkembangan Harian", points = trend)

                // Interactive 30-Juz Map
                Juz30MapCard(juzMap = juzMap)

                // Extra Setoran Table
                if (currentStudent.extraSetoran.isNotEmpty()) {
                    Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text("🚀 Setoran Ekstra (${currentStudent.extraSetoran.size})", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = palette.primaryDark)
                            currentStudent.extraSetoran.forEach { ex ->
                                Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text("${ex.surahName} (${ex.rangeStr})", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = palette.ink)
                                        Text("${DateUtils.formatShort(ex.tgl)} • ${JournalStats.markSymbol(ex.status)}", fontSize = 11.sp, color = palette.muted)
                                    }
                                    if (!ui.isPeerReadOnly) {
                                        IconButton(onClick = { vm.deleteExtraSetoran(currentStudent.id, ex) }) {
                                            Icon(Icons.Default.Delete, contentDescription = "Hapus ekstra", tint = palette.badInk, modifier = Modifier.size(18.dp))
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                // Teacher Notes & Nickname
                if (!ui.isPeerReadOnly) {
                    Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text("Panggilan & Catatan Guru (tampil di Link Wali)", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = palette.ink)
                            OutlinedTextField(value = nickname, onValueChange = { nickname = it }, label = { Text("Nama Panggilan") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                            OutlinedTextField(value = notes, onValueChange = { notes = it }, label = { Text("Catatan Tajwid / Perkembangan") }, minLines = 2, modifier = Modifier.fillMaxWidth())
                            Button(onClick = {
                                vm.updateStudent(currentStudent.copy(nickname = nickname.trim(), notes = notes.trim()))
                                vm.showToast("✅ Profil murid disimpan")
                            }, modifier = Modifier.fillMaxWidth()) { Text("Simpan Catatan") }
                        }
                    }
                }
            }
        }
    }

    if (showAvatarPicker) {
        AvatarPickerDialog(
            role = "murid",
            currentAvatar = currentStudent.avatar,
            onSelectAsset = { file -> vm.updateStudent(currentStudent.copy(avatar = file)) },
            onUploadPhoto = { thumb, zoom ->
                vm.updateMedia({ m ->
                    m.copy(
                        studentPhotos = m.studentPhotos + (currentStudent.id.toString() to thumb),
                        studentPhotosZoom = m.studentPhotosZoom + (currentStudent.id.toString() to zoom)
                    )
                }, syncToState = true)
            },
            onDismiss = { showAvatarPicker = false }
        )
    }

    if (showBorderPicker) {
        BorderPickerDialog(
            currentBorderId = currentStudent.bingkai,
            previewName = currentStudent.name,
            reducedMotion = st.animasiHemat,
            onSelect = { bId -> vm.updateStudent(currentStudent.copy(bingkai = bId)) },
            onDismiss = { showBorderPicker = false }
        )
    }
}

@Composable
fun ProgressLineChartCard(title: String, points: List<Pair<String, Int>>) {
    val palette = LocalJurnalPalette.current
    Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(12.dp)) {
            Text(title, fontWeight = FontWeight.Bold, fontSize = 12.sp, color = palette.primaryDark)
            Spacer(Modifier.height(8.dp))
            if (points.size < 2) {
                Text("Catat setoran pada minimal 2 tanggal untuk menampilkan grafik tren.", fontSize = 11.sp, color = palette.muted)
            } else {
                Canvas(modifier = Modifier.fillMaxWidth().height(120.dp)) {
                    val w = size.width
                    val h = size.height
                    val stepX = w / (points.size - 1).coerceAtLeast(1)
                    val path = Path()
                    points.forEachIndexed { idx, (_, pct) ->
                        val x = idx * stepX
                        val y = h - (pct.coerceIn(0, 100) / 100f) * (h - 16f) - 8f
                        if (idx == 0) path.moveTo(x, y) else path.lineTo(x, y)
                        drawCircle(palette.primary, radius = 4.dp.toPx(), center = Offset(x, y))
                    }
                    drawPath(path, palette.primary, style = Stroke(width = 3.dp.toPx()))
                }
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(DateUtils.formatShort(points.first().first), fontSize = 10.sp, color = palette.muted)
                    Text("${points.last().second}% (${DateUtils.formatShort(points.last().first)})", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = palette.primaryDark)
                }
            }
        }
    }
}

@Composable
fun Juz30MapCard(juzMap: List<com.example.jurnalhafalan.data.util.JuzStatus>) {
    val palette = LocalJurnalPalette.current
    var selected by remember { mutableStateOf<com.example.jurnalhafalan.data.util.JuzStatus?>(null) }

    Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Peta Hafalan 30 Juz", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = palette.primaryDark)
            LazyVerticalGrid(
                columns = GridCells.Fixed(6),
                horizontalArrangement = Arrangement.spacedBy(4.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp),
                modifier = Modifier.fillMaxWidth().height(190.dp)
            ) {
                items(juzMap) { item ->
                    val bg = when {
                        item.pct >= 100 -> palette.gold
                        item.pct > 0 -> palette.goodBg
                        item.isTargetClass -> palette.thSurah
                        else -> palette.bg
                    }
                    val ink = when {
                        item.pct >= 100 -> Color(0xFF0F172A)
                        item.pct > 0 -> palette.goodInk
                        item.isTargetClass -> palette.thSurahInk
                        else -> palette.muted
                    }
                    Box(
                        modifier = Modifier
                            .height(34.dp)
                            .background(bg, RoundedCornerShape(6.dp))
                            .border(if (item.isTargetClass) 1.5.dp else 0.5.dp, if (item.isTargetClass) palette.primary else palette.line, RoundedCornerShape(6.dp))
                            .clickable { selected = item },
                        contentAlignment = Alignment.Center
                    ) {
                        Text("${item.juz}", fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = ink)
                    }
                }
            }
            selected?.let { j ->
                Text(
                    text = "Juz ${j.juz}: ${j.doneBlocks}/${j.totalTargetBlocks} blok target (${j.pct}%)${if (j.extraCount > 0) " • 🚀${j.extraCount} ekstra" else ""}",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = palette.primaryDark
                )
            }
        }
    }
}
