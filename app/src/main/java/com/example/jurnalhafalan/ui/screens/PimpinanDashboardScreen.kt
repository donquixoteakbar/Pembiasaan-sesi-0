package com.example.jurnalhafalan.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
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
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.example.jurnalhafalan.data.model.Announcement
import com.example.jurnalhafalan.data.model.JournalState
import com.example.jurnalhafalan.data.model.KalenderEntry
import com.example.jurnalhafalan.data.model.LembagaMeta
import com.example.jurnalhafalan.data.model.NonSesiRutin
import com.example.jurnalhafalan.data.reference.ReferenceData
import com.example.jurnalhafalan.data.util.DateUtils
import com.example.jurnalhafalan.data.util.ImageAndExportUtils
import com.example.jurnalhafalan.data.util.JournalStats
import com.example.jurnalhafalan.ui.MainUiState
import com.example.jurnalhafalan.ui.MainViewModel
import com.example.jurnalhafalan.ui.components.SignaturePadDialog
import com.example.jurnalhafalan.ui.theme.LocalJurnalPalette

@Composable
fun PimpinanDashboardScreen(ui: MainUiState, vm: MainViewModel) {
    val palette = LocalJurnalPalette.current
    val context = LocalContext.current
    val meta = ui.meta ?: LembagaMeta(kodeLembaga = ui.pimpinanKode)
    val classes = ui.pimpinanClasses
    val acc = ui.pimpinanAccount

    var detailClass by remember { mutableStateOf<JournalState?>(null) }
    var showTtdPad by remember { mutableStateOf(false) }
    var showAddHoliday by remember { mutableStateOf(false) }
    var pendingDeleteLeader by remember { mutableStateOf<Triple<String, String, Boolean>?>(null) } // id, name, isSelf

    val statsList = remember(classes) {
        classes.map { cls ->
            val (latestYmd, marks) = JournalStats.latestMarks(cls)
            val avg = JournalStats.classAvgPct(cls, marks)
            val mumtaz = JournalStats.mumtazCount(cls, marks)
            Triple(cls, avg to mumtaz, latestYmd)
        }.sortedByDescending { it.second.first }
    }
    val totalMurid = classes.sumOf { it.students.size }
    val totalMumtaz = statsList.sumOf { it.second.second }
    val avgInstitution = if (statsList.isEmpty()) 0 else statsList.map { it.second.first }.average().toInt()

    Column(modifier = Modifier.fillMaxSize().background(palette.bg).windowInsetsPadding(WindowInsets.safeDrawing)) {
        // Header
        Surface(color = palette.primaryDark, modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text("PORTAL PIMPINAN LEMBAGA", fontSize = 10.sp, fontWeight = FontWeight.ExtraBold, color = palette.gold)
                        Text(meta.sekolah.ifBlank { ui.pimpinanKode }, color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 17.sp)
                        Text("${acc?.name ?: "Pimpinan"} • Kode: ${ui.pimpinanKode}", color = Color.White.copy(alpha = 0.85f), fontSize = 11.sp)
                    }
                    IconButton(onClick = { vm.refreshPimpinanDashboard() }) { Icon(Icons.Default.Refresh, contentDescription = "Muat ulang", tint = Color.White) }
                    IconButton(onClick = { vm.backToWelcome() }) { Icon(Icons.AutoMirrored.Filled.Logout, contentDescription = "Keluar", tint = Color.White) }
                }
                Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf("kelas" to "Kelas", "cari" to "Cari Murid", "kop" to "Info & Kop", "tim" to "Tim", "kalender" to "Kalender").forEach { (id, lbl) ->
                        FilterChip(
                            selected = ui.pimpinanTab == id,
                            onClick = { vm.setPimpinanTab(id) },
                            label = { Text(lbl, fontSize = 11.sp) }
                        )
                    }
                }
            }
        }

        Column(modifier = Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            // Top KPI Stats
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                KpiCard("Total Murid", "$totalMurid", Modifier.weight(1f))
                KpiCard("Rata Sekolah", "$avgInstitution%", Modifier.weight(1f))
                KpiCard("Mumtaz 100%", "$totalMumtaz", Modifier.weight(1f))
            }

            when (ui.pimpinanTab) {
                "kelas" -> {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        Button(onClick = {
                            val csv = ImageAndExportUtils.buildRekapCsvLembaga(ui.pimpinanKode, classes)
                            val ok = ImageAndExportUtils.saveTextAndShare(context, csv, "Rekap_${ui.pimpinanKode}_${DateUtils.todayYmd()}.csv", "text/csv", "Ekspor CSV Lembaga")
                            if (!ok) vm.showToast("Tidak ada aplikasi untuk membagikan file CSV.")
                        }, modifier = Modifier.weight(1f)) { Text("Rekap CSV", fontSize = 12.sp) }
                        OutlinedButton(onClick = {
                            val raw = vm.exportLembagaBundleJson()
                            val ok = ImageAndExportUtils.saveTextAndShare(context, raw, "Backup_Lembaga_${ui.pimpinanKode}_${DateUtils.todayYmd()}.json", "application/json", "Backup JSON Lembaga")
                            if (!ok) vm.showToast("Tidak ada aplikasi untuk membagikan file JSON.")
                        }, modifier = Modifier.weight(1f)) { Text("Backup JSON", fontSize = 12.sp) }
                    }
                    statsList.forEachIndexed { idx, (cls, pair, latestYmd) ->
                        val (avg, mumtaz) = pair
                        val info = ReferenceData.parseKelasInfo(cls.kelas)
                        val rank = when (idx) { 0 -> "🥇 #1"; 1 -> "🥈 #2"; 2 -> "🥉 #3"; else -> "#${idx + 1}" }
                        val diffDays = if (cls.updatedAt > 0) ((System.currentTimeMillis() - cls.updatedAt) / 86_400_000L).toInt() else 99
                        val radar = when {
                            diffDays <= 2 -> "🟢 Aktif ($diffDays hr)"
                            diffDays <= 6 -> "🟡 Cek ($diffDays hr)"
                            else -> "🔴 Pasif (${if (diffDays > 60) "Lama" else "$diffDays hr"})"
                        }
                        Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth().clickable { detailClass = cls }) {
                            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                    Text("$rank • Kelas ${info.shortLabel}", fontWeight = FontWeight.ExtraBold, color = palette.primaryDark, fontSize = 15.sp)
                                    Text("$avg%", fontWeight = FontWeight.ExtraBold, fontSize = 18.sp, color = palette.primary)
                                }
                                Text("Guru: ${cls.guru} • ${cls.students.size} Murid • $mumtaz Mumtaz", fontSize = 12.sp, color = palette.ink)
                                Text("$radar • Update: ${DateUtils.formatShort(latestYmd)}", fontSize = 11.sp, color = palette.muted)
                                LinearProgressIndicator(progress = { avg / 100f }, modifier = Modifier.fillMaxWidth().padding(top = 4.dp))
                            }
                        }
                    }
                }

                "cari" -> {
                    var q by remember { mutableStateOf("") }
                    OutlinedTextField(value = q, onValueChange = { q = it }, label = { Text("Cari nama murid di seluruh kelas...") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                    val matches = remember(q, classes) {
                        classes.flatMap { cls ->
                            val (_, marks) = JournalStats.latestMarks(cls)
                            val info = ReferenceData.parseKelasInfo(cls.kelas)
                            cls.students.filter { q.isBlank() || it.name.contains(q, true) || info.shortLabel.contains(q, true) }
                                .map { st -> Triple(cls, st, JournalStats.studentPct(cls, st.id, marks)) }
                        }.take(40)
                    }
                    matches.forEach { (cls, s, pct) ->
                        val info = ReferenceData.parseKelasInfo(cls.kelas)
                        Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                            Row(modifier = Modifier.padding(12.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(s.name, fontWeight = FontWeight.Bold, color = palette.ink)
                                    Text("Kelas ${info.shortLabel} • ${cls.guru}", fontSize = 11.sp, color = palette.muted)
                                }
                                Text("$pct%", fontWeight = FontWeight.ExtraBold, color = if (pct == 100) palette.mumtazInk else palette.primaryDark)
                                OutlinedButton(onClick = {
                                    val link = ImageAndExportUtils.buildWaliLink(cls.syncId, s.id)
                                    ImageAndExportUtils.sharePlainText(context, link, "Link Wali ${s.name}")
                                }, modifier = Modifier.padding(start = 6.dp)) { Text("Wali", fontSize = 10.sp) }
                            }
                        }
                    }
                }

                "kop" -> {
                    var annText by remember(meta.announcement?.text) { mutableStateOf(meta.announcement?.text.orEmpty()) }
                    var sek by remember(meta.sekolah) { mutableStateOf(meta.sekolah) }
                    var alm by remember(meta.alamat) { mutableStateOf(meta.alamat) }
                    var kota by remember(meta.kota) { mutableStateOf(meta.kota) }
                    var kepsek by remember(meta.kepsek) { mutableStateOf(meta.kepsek) }

                    Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text("Papan Pengumuman ke Seluruh Guru", fontWeight = FontWeight.Bold, color = palette.primaryDark)
                            OutlinedTextField(value = annText, onValueChange = { annText = it }, minLines = 2, modifier = Modifier.fillMaxWidth())
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Button(onClick = {
                                    vm.saveLembagaMetaUpdate(meta.copy(announcement = Announcement(annText.trim(), acc?.name ?: "Pimpinan", acc?.role ?: "", System.currentTimeMillis())))
                                }, modifier = Modifier.weight(1.4f)) { Text("Terbitkan Info") }
                                OutlinedButton(onClick = {
                                    vm.saveLembagaMetaUpdate(meta.copy(announcement = null)); annText = ""
                                }, modifier = Modifier.weight(1f)) { Text("Hapus") }
                            }
                        }
                    }

                    Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text("Kop Madrasah & TTD Kepsek Terpusat", fontWeight = FontWeight.Bold, color = palette.primaryDark)
                            OutlinedTextField(value = sek, onValueChange = { sek = it }, label = { Text("Nama Sekolah") }, modifier = Modifier.fillMaxWidth())
                            OutlinedTextField(value = alm, onValueChange = { alm = it }, label = { Text("Alamat") }, modifier = Modifier.fillMaxWidth())
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                OutlinedTextField(value = kota, onValueChange = { kota = it }, label = { Text("Kota") }, modifier = Modifier.weight(1f))
                                OutlinedTextField(value = kepsek, onValueChange = { kepsek = it }, label = { Text("Nama Kepsek") }, modifier = Modifier.weight(1f))
                            }
                            OutlinedButton(onClick = { showTtdPad = true }, modifier = Modifier.fillMaxWidth()) { Text("✍️ Gambar TTD Kepala Madrasah Terpusat") }
                            Button(onClick = {
                                vm.saveLembagaMetaUpdate(meta.copy(sekolah = sek.trim(), alamat = alm.trim(), kota = kota.trim(), kepsek = kepsek.trim()), centralTtd = meta.ttdKepsek.ifBlank { null })
                            }, modifier = Modifier.fillMaxWidth()) { Text("Simpan Kop & TTD Terpusat") }
                        }
                    }
                }

                "tim" -> {
                    Card(colors = CardDefaults.cardColors(containerColor = palette.thSurah), modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(12.dp)) {
                            Text("🔐 Keamanan Server-Side", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = palette.thSurahInk)
                            Text("PIN & peran pimpinan divalidasi langsung oleh server Cloudflare Worker.", fontSize = 11.sp, color = palette.ink)
                        }
                    }
                    val isTop = acc?.role == "Kepala Madrasah / Mudir"
                    meta.leaders.forEach { leader ->
                        val isMe = leader.id == acc?.id
                        Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                            Row(modifier = Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text("${leader.name}${if (isMe) " (Anda)" else ""}", fontWeight = FontWeight.Bold, color = palette.ink)
                                    Text("${leader.role} • ${if (leader.active) "Aktif" else "Nonaktif"}", fontSize = 11.sp, color = palette.muted)
                                }
                                if (isTop && !isMe) {
                                    OutlinedButton(onClick = { vm.togglePimpinanLeaderActive(leader.id) }) {
                                        Text(if (leader.active) "Off" else "On", fontSize = 10.sp)
                                    }
                                    IconButton(onClick = { pendingDeleteLeader = Triple(leader.id, leader.name, false) }) {
                                        Icon(Icons.Default.Delete, contentDescription = "Hapus akun", tint = palette.badInk)
                                    }
                                } else if (isMe) {
                                    Button(onClick = { pendingDeleteLeader = Triple(leader.id, leader.name, true) }, colors = ButtonDefaults.buttonColors(containerColor = palette.badInk)) {
                                        Text("Hapus Saya", fontSize = 10.sp)
                                    }
                                }
                            }
                        }
                    }
                }

                "kalender" -> {
                    val rutinHari = meta.kalenderLembaga.nonSesi.hari
                    Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text("Hari Non-Sesi Rutin Mingguan", fontWeight = FontWeight.Bold, color = palette.primaryDark)
                            Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                (0..6).forEach { dIdx ->
                                    val sel = dIdx in rutinHari
                                    FilterChip(
                                        selected = sel,
                                        onClick = {
                                            val next = if (sel) rutinHari - dIdx else (rutinHari + dIdx).sorted()
                                            vm.saveLembagaMetaUpdate(meta.copy(kalenderLembaga = meta.kalenderLembaga.copy(nonSesi = NonSesiRutin(next))))
                                        },
                                        label = { Text(DateUtils.dayNameFromIndex(dIdx), fontSize = 11.sp) }
                                    )
                                }
                            }
                            Button(onClick = { showAddHoliday = true }, modifier = Modifier.fillMaxWidth()) {
                                Icon(Icons.Default.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(Modifier.width(4.dp))
                                Text("Tambah Hari Libur Madrasah")
                            }
                            meta.kalenderLembaga.libur.forEach { entry ->
                                Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text("${entry.jenis.uppercase()} • ${DateUtils.formatShort(entry.mulai)} – ${DateUtils.formatShort(entry.selesai)}", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = palette.ink)
                                        Text(entry.alasan, fontSize = 11.sp, color = palette.muted)
                                    }
                                    IconButton(onClick = {
                                        val nextList = meta.kalenderLembaga.libur.filterNot { it.id == entry.id }
                                        vm.saveLembagaMetaUpdate(meta.copy(kalenderLembaga = meta.kalenderLembaga.copy(libur = nextList)))
                                    }) { Icon(Icons.Default.Delete, contentDescription = "Hapus libur", tint = palette.badInk) }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    detailClass?.let { cls ->
        val (ymd, marks) = JournalStats.latestMarks(cls)
        val info = ReferenceData.parseKelasInfo(cls.kelas)
        Dialog(onDismissRequest = { detailClass = null }) {
            Surface(shape = RoundedCornerShape(18.dp), color = palette.card, modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp).verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Kelas ${info.shortLabel} • ${cls.guru}", style = MaterialTheme.typography.titleMedium, color = palette.primaryDark)
                    Text("Update: ${DateUtils.formatIndo(ymd)}", fontSize = 11.sp, color = palette.muted)
                    cls.students.forEachIndexed { i, s ->
                        val pct = JournalStats.studentPct(cls, s.id, marks)
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text("${i + 1}. ${s.name}", fontSize = 12.sp, color = palette.ink)
                            Text("$pct%", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = if (pct == 100) palette.mumtazInk else palette.primaryDark)
                        }
                    }
                    OutlinedButton(onClick = { detailClass = null }, modifier = Modifier.fillMaxWidth()) { Text("Tutup") }
                }
            }
        }
    }

    if (showTtdPad) {
        SignaturePadDialog(
            title = "TTD Kepala Madrasah Terpusat",
            onSave = { dataUrl -> vm.saveLembagaMetaUpdate(meta.copy(ttdKepsek = dataUrl), centralTtd = dataUrl) },
            onDismiss = { showTtdPad = false }
        )
    }

    if (showAddHoliday) {
        AddKalenderEntryDialog(
            defaultDate = DateUtils.todayYmd(),
            includeSubstitute = false,
            onSave = { m, s, j, a ->
                val entry = KalenderEntry("LM_${System.currentTimeMillis().toString(36)}", minOf(m, s), maxOf(m, s), j, a)
                vm.saveLembagaMetaUpdate(meta.copy(kalenderLembaga = meta.kalenderLembaga.copy(libur = meta.kalenderLembaga.libur + entry)))
            },
            onDismiss = { showAddHoliday = false }
        )
    }

    pendingDeleteLeader?.let { (leaderId, leaderName, isSelf) ->
        AlertDialog(
            onDismissRequest = { pendingDeleteLeader = null },
            title = { Text("Konfirmasi Hapus Akun") },
            text = { Text("Hapus akun pimpinan \"$leaderName\" dari lembaga ${ui.pimpinanKode}?") },
            confirmButton = {
                Button(
                    onClick = {
                        pendingDeleteLeader = null
                        vm.deletePimpinanLeader(leaderId, isSelf = isSelf)
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = palette.badInk)
                ) { Text("Hapus") }
            },
            dismissButton = {
                TextButton(onClick = { pendingDeleteLeader = null }) { Text("Batal") }
            }
        )
    }
}

@Composable
private fun KpiCard(label: String, value: String, modifier: Modifier = Modifier) {
    val palette = LocalJurnalPalette.current
    Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = modifier) {
        Column(modifier = Modifier.padding(10.dp).fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
            Text(value, fontWeight = FontWeight.ExtraBold, fontSize = 18.sp, color = palette.primaryDark)
            Text(label, fontSize = 10.sp, color = palette.muted)
        }
    }
}
