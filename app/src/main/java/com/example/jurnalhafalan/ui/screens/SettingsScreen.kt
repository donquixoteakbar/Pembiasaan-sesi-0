package com.example.jurnalhafalan.ui.screens

import android.graphics.BitmapFactory
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowDownward
import androidx.compose.material.icons.filled.ArrowUpward
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.minimumInteractiveComponentSize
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
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.jurnalhafalan.data.reference.ReferenceData
import com.example.jurnalhafalan.data.reference.UmmiData
import com.example.jurnalhafalan.data.util.DateUtils
import com.example.jurnalhafalan.data.util.ImageAndExportUtils
import com.example.jurnalhafalan.ui.MainUiState
import com.example.jurnalhafalan.ui.MainViewModel
import com.example.jurnalhafalan.ui.components.AvatarPickerDialog
import com.example.jurnalhafalan.ui.components.AvatarWithBorder
import com.example.jurnalhafalan.ui.components.BorderPickerDialog
import com.example.jurnalhafalan.ui.components.SignaturePadDialog
import com.example.jurnalhafalan.ui.theme.LocalJurnalPalette
import com.example.jurnalhafalan.ui.theme.PresetPalettes

@Composable
fun SettingsScreen(ui: MainUiState, vm: MainViewModel) {
    val palette = LocalJurnalPalette.current
    val context = LocalContext.current
    val st = ui.state

    var section by remember { mutableStateOf("menu") }
    var showGuruAvatar by remember { mutableStateOf(false) }
    var showGuruBorder by remember { mutableStateOf(false) }
    var showSignPadFor by remember { mutableStateOf<String?>(null) } // "guru" | "kepsek"
    var showResetConfirm by remember { mutableStateOf(false) }

    val logoPicker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) {
            runCatching {
                context.contentResolver.openInputStream(uri)?.use { stream ->
                    BitmapFactory.decodeStream(stream)?.let { bmp ->
                        val resized = ImageAndExportUtils.resizeKeepAspect(bmp, 220)
                        val dataUrl = ImageAndExportUtils.bitmapToDataUrl(resized, png = true)
                        vm.updateMedia({ it.copy(logo = dataUrl) }, syncToState = true)
                        vm.showToast("✅ Logo sekolah diperbarui")
                    }
                }
            }
        }
    }

    val signUploadPicker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) {
            runCatching {
                context.contentResolver.openInputStream(uri)?.use { stream ->
                    BitmapFactory.decodeStream(stream)?.let { bmp ->
                        val transparent = ImageAndExportUtils.processSignaturePhotoToTransparent(bmp)
                        val dataUrl = ImageAndExportUtils.bitmapToDataUrl(transparent, png = true)
                        vm.updateMedia({ it.copy(ttdGuru = dataUrl) }, syncToState = true)
                        vm.showToast("✅ Foto TTD Guru (transparan) disimpan")
                    }
                }
            }
        }
    }

    val jsonImportPicker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri: Uri? ->
        if (uri != null) {
            runCatching {
                context.contentResolver.openInputStream(uri)?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }
            }.onSuccess { raw -> if (!raw.isNullOrBlank()) vm.restoreFromJson(raw) }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(palette.bg)
            .verticalScroll(rememberScrollState())
            .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        // Horizontal section selector
        Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            listOf(
                "menu" to "Identitas",
                "murid" to "Murid",
                "surah" to "Surah & Ummi",
                "tema" to "Tema",
                "ttd" to "TTD",
                "cloud" to "Cloud",
                "panduan" to "Panduan",
                "info" to "Info"
            ).forEach { (id, lbl) ->
                FilterChip(selected = section == id, onClick = { section = id }, label = { Text(lbl, fontSize = 11.sp) })
            }
        }

        when (section) {
            "menu" -> {
                var guru by remember(st.guru) { mutableStateOf(st.guru) }
                var sekolah by remember(st.sekolah) { mutableStateOf(st.sekolah) }
                var alamat by remember(st.alamat) { mutableStateOf(st.alamat) }
                var kota by remember(st.kota) { mutableStateOf(st.kota) }
                var kepsek by remember(st.kepsek) { mutableStateOf(st.kepsek) }
                var targetDate by remember(st.targetDate) { mutableStateOf(st.targetDate) }

                Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("Identitas Guru & Madrasah", style = MaterialTheme.typography.titleMedium, color = palette.primaryDark)
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            AvatarWithBorder(
                                name = st.guru,
                                avatarFile = st.guruAvatar.ifBlank { ReferenceData.AVATAR_GURU_DEFAULT },
                                photoBase64 = ui.media.photo,
                                borderId = st.bingkaiGuru,
                                size = 56.dp,
                                reducedMotion = st.animasiHemat
                            )
                            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                OutlinedButton(onClick = { showGuruAvatar = true }) { Text("Avatar Guru", fontSize = 11.sp) }
                                OutlinedButton(onClick = { showGuruBorder = true }) { Text("Bingkai Guru", fontSize = 11.sp) }
                            }
                        }
                        OutlinedButton(onClick = {
                            logoPicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
                        }) { Text("Unggah Logo Sekolah") }
                        OutlinedTextField(value = guru, onValueChange = { guru = it }, label = { Text("Nama Guru") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                        OutlinedTextField(value = sekolah, onValueChange = { sekolah = it }, label = { Text("Nama Sekolah") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                        OutlinedTextField(value = alamat, onValueChange = { alamat = it }, label = { Text("Alamat Kop Surat") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            OutlinedTextField(value = kota, onValueChange = { kota = it }, label = { Text("Kota") }, singleLine = true, modifier = Modifier.weight(1f))
                            OutlinedTextField(value = kepsek, onValueChange = { kepsek = it }, label = { Text("Kepala Madrasah") }, singleLine = true, modifier = Modifier.weight(1f))
                        }
                        OutlinedTextField(value = targetDate, onValueChange = { targetDate = it }, label = { Text("Target Tanggal Khatam (YYYY-MM-DD)") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                        Button(onClick = {
                            vm.mutateState { it.copy(guru = guru.trim(), sekolah = sekolah.trim(), alamat = alamat.trim(), kota = kota.trim(), kepsek = kepsek.trim(), targetDate = targetDate.trim()) }
                            vm.showToast("✅ Identitas tersimpan!")
                        }, modifier = Modifier.fillMaxWidth()) { Text("Simpan Identitas") }
                    }
                }
            }

            "murid" -> {
                var bulkInput by remember { mutableStateOf("") }
                Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("Tambah Murid (1 baris = 1 murid)", style = MaterialTheme.typography.titleMedium, color = palette.primaryDark)
                        OutlinedTextField(value = bulkInput, onValueChange = { bulkInput = it }, minLines = 3, modifier = Modifier.fillMaxWidth(), placeholder = { Text("Ahmad Fauzi\nAisyah Putri") })
                        Button(onClick = { vm.addStudentsBulk(bulkInput); bulkInput = "" }, modifier = Modifier.fillMaxWidth()) { Text("Tambahkan Murid") }
                    }
                }
                Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text("Daftar Murid (${st.students.size})", fontWeight = FontWeight.Bold, color = palette.primaryDark)
                        st.students.forEachIndexed { idx, s ->
                            Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                                Text("${idx + 1}. ${s.name}", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = palette.ink, modifier = Modifier.weight(1f))
                                IconButton(onClick = { vm.moveStudent(idx, -1) }) { Icon(Icons.Default.ArrowUpward, contentDescription = "Naik", modifier = Modifier.size(18.dp)) }
                                IconButton(onClick = { vm.moveStudent(idx, 1) }) { Icon(Icons.Default.ArrowDownward, contentDescription = "Turun", modifier = Modifier.size(18.dp)) }
                                IconButton(onClick = { vm.deleteStudent(s.id) }) { Icon(Icons.Default.Delete, contentDescription = "Hapus", tint = palette.badInk, modifier = Modifier.size(18.dp)) }
                            }
                        }
                    }
                }
            }

            "surah" -> {
                var manualName by remember { mutableStateOf("") }
                var manualRanges by remember { mutableStateOf("") }
                var selectedJuz by remember { mutableIntStateOf(30) }
                val checkedSurahs = remember(selectedJuz) { mutableStateListOf<String>() }

                Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("Bank Preset Metode Ummi (Juz 1–30)", fontWeight = FontWeight.Bold, color = palette.primaryDark)
                        Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            (30 downTo 1).forEach { j ->
                                FilterChip(selected = selectedJuz == j, onClick = { selectedJuz = j }, label = { Text("Juz $j", fontSize = 11.sp) })
                            }
                        }
                        UmmiData.UMMI_JUZ_DATA[selectedJuz].orEmpty().forEach { block ->
                            val isChecked = block.name in checkedSurahs
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier.fillMaxWidth().clickable {
                                    if (isChecked) checkedSurahs.remove(block.name) else checkedSurahs.add(block.name)
                                }
                            ) {
                                Checkbox(checked = isChecked, onCheckedChange = {
                                    if (it) checkedSurahs.add(block.name) else checkedSurahs.remove(block.name)
                                })
                                Text("${block.name} (${block.ranges.joinToString(", ")})", fontSize = 12.sp, color = palette.ink)
                            }
                        }
                        Button(onClick = {
                            vm.applyUmmiJuzTarget(selectedJuz, checkedSurahs.toSet())
                            checkedSurahs.clear()
                        }, modifier = Modifier.fillMaxWidth()) { Text("Tambahkan Surah Terpilih ke Tabel") }
                    }
                }

                Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("Tambah Target Surah Manual", fontWeight = FontWeight.Bold, color = palette.primaryDark)
                        OutlinedTextField(value = manualName, onValueChange = { manualName = it }, label = { Text("Nama Surah (mis: Al-Mulk)") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                        OutlinedTextField(value = manualRanges, onValueChange = { manualRanges = it }, label = { Text("Blok ayat (mis: 1-5, 6-11)") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                        Button(onClick = { vm.addSurahTarget(manualName, manualRanges); manualName = ""; manualRanges = "" }, modifier = Modifier.fillMaxWidth()) { Text("Tambah Surah") }
                    }
                }

                Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("Target Saat Ini (${st.surahs.size} surah)", fontWeight = FontWeight.Bold, color = palette.primaryDark)
                        st.surahs.forEach { s ->
                            Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                                Text("${s.name}: ${s.ranges.joinToString(", ")}", fontSize = 12.sp, color = palette.ink, modifier = Modifier.weight(1f))
                                IconButton(onClick = { vm.deleteSurahTarget(s.id) }) { Icon(Icons.Default.Delete, contentDescription = "Hapus surah", tint = palette.badInk, modifier = Modifier.size(18.dp)) }
                            }
                        }
                    }
                }
            }

            "tema" -> {
                Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text("Tema Warna (7 Preset + Kustom)", fontWeight = FontWeight.Bold, color = palette.primaryDark)
                        Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            PresetPalettes.forEach { p ->
                                Column(
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    modifier = Modifier
                                        .minimumInteractiveComponentSize()
                                        .clickable { vm.mutateState { it.copy(uiTheme = p.id) } }
                                        .padding(4.dp)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(44.dp)
                                            .clip(CircleShape)
                                            .background(p.primary)
                                            .border(if (st.uiTheme == p.id) 3.dp else 1.dp, if (st.uiTheme == p.id) palette.ink else palette.line, CircleShape)
                                    )
                                    Text(p.label.substringBefore(" "), fontSize = 10.sp, color = palette.ink)
                                }
                            }
                        }
                        Text("Adegan Latar Header", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = palette.ink)
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            listOf(1 to "Bukit", 2 to "Ka'bah", 3 to "Masjid", 4 to "Bintang").forEach { (id, lbl) ->
                                FilterChip(selected = st.bgHeader == id, onClick = { vm.mutateState { it.copy(bgHeader = id) } }, label = { Text(lbl, fontSize = 11.sp) })
                            }
                        }
                        Text("Font Teks Aplikasi & Arab Mushaf", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = palette.ink)
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            listOf("default" to "Jakarta Sans", "Poppins" to "Poppins").forEach { (id, lbl) ->
                                FilterChip(selected = st.uiFont == id, onClick = { vm.mutateState { it.copy(uiFont = id) } }, label = { Text(lbl, fontSize = 11.sp) })
                            }
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            listOf("default" to "Amiri", "Scheherazade New" to "Scheherazade").forEach { (id, lbl) ->
                                FilterChip(selected = st.arabFont == id, onClick = { vm.mutateState { it.copy(arabFont = id) } }, label = { Text(lbl, fontSize = 11.sp) })
                            }
                        }
                        Text("Ukuran Teks Tabel (${st.tblFontSize}sp)", fontSize = 12.sp, color = palette.ink)
                        Slider(value = st.tblFontSize.toFloat(), onValueChange = { v -> vm.mutateState(scheduleCloud = false) { it.copy(tblFontSize = v.toInt()) } }, valueRange = 11f..16f)
                        Text("Lebar Sel Nilai (${st.cellWidth}dp)", fontSize = 12.sp, color = palette.ink)
                        Slider(value = st.cellWidth.toFloat(), onValueChange = { v -> vm.mutateState(scheduleCloud = false) { it.copy(cellWidth = v.toInt()) } }, valueRange = 38f..68f)

                        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text("🐢 Mode Hemat Animasi", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = palette.ink)
                                Text("Matikan animasi header & bingkai untuk perangkat ringan.", fontSize = 11.sp, color = palette.muted)
                            }
                            Switch(checked = st.animasiHemat, onCheckedChange = { v -> vm.mutateState { it.copy(animasiHemat = v) } })
                        }
                    }
                }
            }

            "ttd" -> {
                val guruTtdBmp = remember(ui.media.ttdGuru, st.customMediaSync.ttdGuru) {
                    ImageAndExportUtils.decodeBase64ToBitmap(ui.media.ttdGuru.ifBlank { st.customMediaSync.ttdGuru })
                }
                Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("Tanda Tangan Digital Guru", style = MaterialTheme.typography.titleMedium, color = palette.primaryDark)
                        if (guruTtdBmp != null) {
                            Image(
                                bitmap = guruTtdBmp.asImageBitmap(),
                                contentDescription = "TTD Guru",
                                contentScale = ContentScale.Fit,
                                modifier = Modifier.fillMaxWidth().height(90.dp).background(Color.White, RoundedCornerShape(10.dp)).border(1.dp, palette.line, RoundedCornerShape(10.dp))
                            )
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                            Button(onClick = { showSignPadFor = "guru" }, modifier = Modifier.weight(1f)) { Text("Gambar TTD") }
                            OutlinedButton(onClick = { signUploadPicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) }, modifier = Modifier.weight(1f)) { Text("Unggah Foto") }
                        }
                        OutlinedButton(onClick = { showSignPadFor = "kepsek" }, modifier = Modifier.fillMaxWidth()) { Text("Gambar TTD Kepala Madrasah (Lokal)") }
                    }
                }
            }

            "cloud" -> {
                var newPin by remember { mutableStateOf("") }
                var showPin by remember { mutableStateOf(false) }
                var arcLabel by remember { mutableStateOf("") }
                Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("Sinkronisasi Cloud & Keamanan", style = MaterialTheme.typography.titleMedium, color = palette.primaryDark)
                        Text("Kode Jurnal: ${st.syncId}\nKode Lembaga: ${st.kodeLembaga}\nSinkron Terakhir: ${ui.lastSyncTime}", fontSize = 12.sp, color = palette.ink)
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                            Button(onClick = { vm.pushToCloudManual() }, modifier = Modifier.weight(1f)) { Text("Kirim Cloud") }
                            OutlinedButton(onClick = { vm.pullFromCloudManual() }, modifier = Modifier.weight(1f)) { Text("Tarik Cloud") }
                        }
                        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text("Izinkan Rekan Guru Memantau", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = palette.ink)
                                Text("Tampil di daftar Pantau Rekan (baca-saja).", fontSize = 11.sp, color = palette.muted)
                            }
                            Switch(checked = st.allowPeerView, onCheckedChange = { v -> vm.mutateState { it.copy(allowPeerView = v) } })
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                            OutlinedTextField(
                                value = newPin,
                                onValueChange = { if (it.length <= 6 && it.all(Char::isDigit)) newPin = it },
                                label = { Text("Ganti PIN Guru (4-6 digit)") },
                                singleLine = true,
                                visualTransformation = if (showPin) VisualTransformation.None else PasswordVisualTransformation(),
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.NumberPassword),
                                trailingIcon = {
                                    IconButton(onClick = { showPin = !showPin }) {
                                        Icon(if (showPin) Icons.Default.VisibilityOff else Icons.Default.Visibility, contentDescription = "Tampilkan atau sembunyikan PIN")
                                    }
                                },
                                modifier = Modifier.weight(1f)
                            )
                            Button(onClick = {
                                vm.updateGuruPin(newPin) { ok, msg ->
                                    vm.showToast(msg)
                                    if (ok) newPin = ""
                                }
                            }) { Text("Simpan") }
                        }
                    }
                }

                Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("Cadangan JSON & Riwayat Versi Cloud (5 Slot)", fontWeight = FontWeight.Bold, color = palette.primaryDark)
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                            OutlinedButton(onClick = {
                                ImageAndExportUtils.saveTextAndShare(context, vm.exportCurrentJson(), "Backup_${st.syncId}_${DateUtils.todayYmd()}.json", "application/json", "Simpan Cadangan JSON")
                            }, modifier = Modifier.weight(1f)) { Text("Ekspor JSON") }
                            OutlinedButton(onClick = { jsonImportPicker.launch(arrayOf("application/json", "*/*")) }, modifier = Modifier.weight(1f)) { Text("Impor JSON") }
                        }
                        Button(onClick = { vm.loadVersionSlots() }, modifier = Modifier.fillMaxWidth()) { Text(if (ui.versionLoading) "Memuat..." else "Lihat 5 Slot Riwayat Versi") }
                        ui.versionSlots.forEach { slot ->
                            Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                                Text("Slot #${slot.slot} • ${slot.studentCount} murid, ${slot.dateCount} hari", fontSize = 11.sp, color = palette.ink, modifier = Modifier.weight(1f))
                                OutlinedButton(onClick = { vm.restoreVersionSlot(slot) }) { Text("Pulihkan", fontSize = 11.sp) }
                            }
                        }
                    }
                }

                Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("Arsip Semester (${st.archives.size})", fontWeight = FontWeight.Bold, color = palette.primaryDark)
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                            OutlinedTextField(value = arcLabel, onValueChange = { arcLabel = it }, label = { Text("Label Arsip (mis: Ganjil 2026)") }, singleLine = true, modifier = Modifier.weight(1f))
                            Button(onClick = { vm.archiveSemester(arcLabel); arcLabel = "" }) { Text("Arsipkan") }
                        }
                        st.archives.forEach { a ->
                            Text("• ${a.label}: ${a.avgPct}% (${a.mumtazCount} mumtaz) — ${a.archivedAt}", fontSize = 11.sp, color = palette.muted)
                        }
                        Spacer(Modifier.height(4.dp))
                        Button(onClick = { showResetConfirm = true }, colors = ButtonDefaults.buttonColors(containerColor = palette.badInk), modifier = Modifier.fillMaxWidth()) {
                            Text("Hapus Data Lokal & Keluar")
                        }
                    }
                }
            }

            "panduan" -> {
                var fSize by remember { mutableIntStateOf(st.guideFontSize.coerceIn(12, 20)) }
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("Buku Panduan (17 Bab)", style = MaterialTheme.typography.titleMedium, color = palette.primaryDark)
                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        OutlinedButton(onClick = { fSize = (fSize - 1).coerceAtLeast(12) }) { Text("A-") }
                        OutlinedButton(onClick = { fSize = (fSize + 1).coerceAtMost(20) }) { Text("A+") }
                    }
                }
                ReferenceData.PANDUAN_BAB.forEachIndexed { idx, bab ->
                    Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text("Bab ${idx + 1}: ${bab.title}", fontWeight = FontWeight.ExtraBold, fontSize = (fSize + 1).sp, color = palette.primaryDark)
                            bab.langkah.forEachIndexed { i, step ->
                                Text("${i + 1}. $step", fontSize = fSize.sp, lineHeight = (fSize + 6).sp, color = palette.ink)
                            }
                        }
                    }
                }
            }

            "info" -> {
                Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text("Jurnal Hafalan Al-Qur'an Pro", style = MaterialTheme.typography.titleLarge, color = palette.primaryDark)
                        Text("Versi ${ReferenceData.APP_VERSION} • ${ReferenceData.APP_RELEASE_DATETIME}", fontSize = 12.sp, color = palette.muted)
                        Text("Dikembangkan oleh Ali Akbar", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = palette.ink)
                    }
                }
                ReferenceData.CHANGELOG_DATA.forEach { item ->
                    Card(colors = CardDefaults.cardColors(containerColor = palette.card), modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(item.ver, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = palette.primaryDark)
                            Text(item.date, fontSize = 11.sp, color = palette.muted)
                            item.added.forEach { a -> Text("• $a", fontSize = 12.sp, color = palette.ink) }
                        }
                    }
                }
            }
        }
    }

    if (showGuruAvatar) {
        AvatarPickerDialog(
            role = "guru",
            currentAvatar = st.guruAvatar,
            onSelectAsset = { file -> vm.mutateState { it.copy(guruAvatar = file) } },
            onUploadPhoto = { thumb, zoom ->
                vm.updateMedia({ it.copy(photo = thumb, photoZoom = zoom) }, syncToState = true)
            },
            onDismiss = { showGuruAvatar = false }
        )
    }

    if (showGuruBorder) {
        BorderPickerDialog(
            currentBorderId = st.bingkaiGuru,
            previewName = st.guru,
            reducedMotion = st.animasiHemat,
            onSelect = { bId -> vm.mutateState { it.copy(bingkaiGuru = bId) } },
            onDismiss = { showGuruBorder = false }
        )
    }

    showSignPadFor?.let { target ->
        SignaturePadDialog(
            title = if (target == "guru") "Tanda Tangan Guru" else "Tanda Tangan Kepala Madrasah",
            onSave = { dataUrl ->
                if (target == "guru") vm.updateMedia({ it.copy(ttdGuru = dataUrl) }, syncToState = true)
                else vm.updateMedia({ it.copy(ttdKepsek = dataUrl) }, syncToState = true)
                vm.showToast("✅ Tanda tangan tersimpan")
            },
            onDismiss = { showSignPadFor = null }
        )
    }

    if (showResetConfirm) {
        AlertDialog(
            onDismissRequest = { showResetConfirm = false },
            title = { Text("Hapus Data Lokal?") },
            text = { Text("Data jurnal di perangkat ini akan dibersihkan. Pastikan sudah sinkron ke Cloud atau ekspor cadangan JSON.") },
            confirmButton = {
                Button(
                    onClick = {
                        showResetConfirm = false
                        vm.resetLocalData()
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = palette.badInk)
                ) { Text("Hapus & Keluar") }
            },
            dismissButton = {
                TextButton(onClick = { showResetConfirm = false }) { Text("Batal") }
            }
        )
    }
}
