package com.example.jurnalhafalan.ui.screens

import android.net.Uri
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.AddCircleOutline
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.Key
import androidx.compose.material.icons.filled.Restore
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.MenuAnchorType
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.example.jurnalhafalan.R
import com.example.jurnalhafalan.data.model.JournalState
import com.example.jurnalhafalan.data.model.SurahTarget
import com.example.jurnalhafalan.data.reference.ReferenceData
import com.example.jurnalhafalan.data.reference.UmmiData
import com.example.jurnalhafalan.ui.MainUiState
import com.example.jurnalhafalan.ui.MainViewModel
import com.example.jurnalhafalan.ui.components.AvatarPickerDialog
import com.example.jurnalhafalan.ui.components.AvatarWithBorder
import com.example.jurnalhafalan.ui.theme.LocalJurnalPalette

@Composable
fun WelcomeScreen(ui: MainUiState, vm: MainViewModel) {
    val palette = LocalJurnalPalette.current
    val context = LocalContext.current

    var showLoginGuru by remember { mutableStateOf(false) }
    var showWizard by remember { mutableStateOf(false) }
    var showPeerModal by remember { mutableStateOf(false) }
    var showPimpinanModal by remember { mutableStateOf(false) }
    var secretTapCount by remember { mutableIntStateOf(0) }
    var lastTapMs by remember { mutableStateOf(0L) }

    val jsonPicker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri: Uri? ->
        if (uri != null) {
            runCatching {
                context.contentResolver.openInputStream(uri)?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }
            }.onSuccess { text ->
                if (!text.isNullOrBlank()) vm.restoreFromJson(text)
            }.onFailure {
                vm.showToast("Gagal membuka file JSON")
            }
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(palette.primary.copy(alpha = 0.14f), palette.bg, palette.bg)))
            .windowInsetsPadding(WindowInsets.safeDrawing)
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 24.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Spacer(Modifier.height(12.dp))

            // 5-Tap Secret Pimpinan Portal Trigger
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier
                    .clip(RoundedCornerShape(20.dp))
                    .clickable {
                        val now = System.currentTimeMillis()
                        if (now - lastTapMs > 1800) secretTapCount = 1 else secretTapCount++
                        lastTapMs = now
                        if (secretTapCount >= 5) {
                            secretTapCount = 0
                            showPimpinanModal = true
                        }
                    }
                    .padding(12.dp)
                    .testTag("welcome_secret_trigger")
            ) {
                Image(
                    painter = painterResource(id = R.drawable.ic_launcher_art_1797652746873),
                    contentDescription = "Logo Jurnal Hafalan Pro",
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .size(84.dp)
                        .clip(RoundedCornerShape(22.dp))
                        .border(3.dp, Color.White, RoundedCornerShape(22.dp))
                )
                Spacer(Modifier.height(14.dp))
                Text(
                    text = "Jurnal Hafalan Pro",
                    style = MaterialTheme.typography.headlineMedium,
                    fontSize = 26.sp,
                    color = palette.primaryDark,
                    textAlign = TextAlign.Center
                )
                Text(
                    text = "Buku Digital Tahfidz & Tilawah Al-Qur'an",
                    fontSize = 13.sp,
                    color = palette.muted,
                    textAlign = TextAlign.Center
                )
            }

            Spacer(Modifier.height(20.dp))

            Column(modifier = Modifier.fillMaxWidth().widthIn(max = 520.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                ui.localSavedState?.let { saved ->
                    val info = ReferenceData.parseKelasInfo(saved.kelas)
                    Card(
                        colors = CardDefaults.cardColors(containerColor = palette.thSurah),
                        shape = RoundedCornerShape(18.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { vm.resumeLocalJournal() }
                            .testTag("quick_resume_card")
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth().padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            AvatarWithBorder(
                                name = saved.guru,
                                avatarFile = saved.guruAvatar.ifBlank { ReferenceData.AVATAR_GURU_DEFAULT },
                                photoBase64 = ui.media.photo,
                                borderId = saved.bingkaiGuru,
                                size = 46.dp,
                                compactRingOnly = true,
                                reducedMotion = saved.animasiHemat
                            )
                            Column(modifier = Modifier.weight(1f)) {
                                Text("Lanjutkan Jurnal Tersimpan", fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = palette.thSurahInk)
                                Text("${saved.guru} • Kelas ${info.shortLabel}", fontSize = 15.sp, fontWeight = FontWeight.Bold, color = palette.ink)
                                Text("${saved.sekolah} • ${saved.students.size} Murid", fontSize = 12.sp, color = palette.muted)
                            }
                            Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = "Lanjut", tint = palette.primary)
                        }
                    }
                }

                if (!showWizard) {
                    WelcomeMenuCard(
                        onLogin = { showLoginGuru = true },
                        onRegister = { showWizard = true },
                        onPeer = { showPeerModal = true },
                        onRestoreJson = { jsonPicker.launch(arrayOf("application/json", "*/*")) }
                    )
                } else {
                    RegistrationWizardCard(
                        uploadedPhoto = ui.media.photo,
                        onUploadGuruPhoto = { thumb, zoom ->
                            vm.updateMedia({ it.copy(photo = thumb, photoZoom = zoom) }, syncToState = false)
                        },
                        onCancel = { showWizard = false },
                        onComplete = { guru, avatar, sekolah, alamat, kota, kepsek, kelas, kode, pin, names, targets, onErr ->
                            vm.completeWizardRegistration(guru, avatar, sekolah, alamat, kota, kepsek, kelas, kode, pin, names, targets, onErr)
                        }
                    )
                }
            }

            Spacer(Modifier.height(24.dp))
            Text(
                text = "Dikembangkan oleh Ali Akbar • v${ReferenceData.APP_VERSION}",
                fontSize = 11.sp,
                color = palette.muted
            )
            Text(
                text = "Tip: Ketuk logo 5× untuk Portal Pimpinan Lembaga",
                fontSize = 10.sp,
                color = palette.muted.copy(alpha = 0.7f)
            )
        }
    }

    if (showLoginGuru) {
        LoginGuruDialog(
            onDismiss = { showLoginGuru = false },
            onSubmit = { sid, pin, onErr ->
                vm.loginGuru(sid, pin) { err -> onErr(err) }
            }
        )
    }

    if (showPeerModal) {
        PeerListDialog(
            defaultKode = ui.state.kodeLembaga,
            ui = ui,
            onLoad = { vm.loadPeerList(it) },
            onOpen = {
                showPeerModal = false
                vm.openPeerJournal(it)
            },
            onDismiss = { showPeerModal = false }
        )
    }

    if (showPimpinanModal) {
        PimpinanAuthDialog(
            onLogin = { kode, pin, onErr -> vm.loginPimpinan(kode, pin, onErr) },
            onRegister = { kode, secret, sekolah, name, role, pin, onErr ->
                vm.registerPimpinan(kode, secret, sekolah, name, role, pin, onErr)
            },
            onDismiss = { showPimpinanModal = false }
        )
    }
}

@Composable
private fun WelcomeMenuCard(
    onLogin: () -> Unit,
    onRegister: () -> Unit,
    onPeer: () -> Unit,
    onRestoreJson: () -> Unit
) {
    val palette = LocalJurnalPalette.current
    Card(
        colors = CardDefaults.cardColors(containerColor = palette.card),
        shape = RoundedCornerShape(22.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 3.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            WelcomeActionButton(
                title = "Masuk ke Jurnal Kelas",
                subtitle = "Gunakan Kode Jurnal & PIN Guru Anda",
                icon = Icons.Default.Key,
                container = palette.primary,
                content = Color.White,
                testTag = "btn_login_guru",
                onClick = onLogin
            )
            WelcomeActionButton(
                title = "Buat Jurnal Kelas Baru",
                subtitle = "Pendaftaran mudah bertahap 4 langkah",
                icon = Icons.Default.AutoAwesome,
                container = palette.gold,
                content = Color(0xFF0F172A),
                testTag = "btn_register_guru",
                onClick = onRegister
            )
            WelcomeActionButton(
                title = "Pantau Rekan Guru",
                subtitle = "Intip jurnal rekan yang membuka akses (baca-saja)",
                icon = Icons.Default.Groups,
                container = palette.thSurah,
                content = palette.thSurahInk,
                testTag = "btn_peer_view",
                onClick = onPeer
            )
            TextButton(
                onClick = onRestoreJson,
                modifier = Modifier.align(Alignment.CenterHorizontally).testTag("btn_restore_json")
            ) {
                Icon(Icons.Default.Restore, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(6.dp))
                Text("Pulihkan dari File Cadangan (.JSON)", fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
private fun WelcomeActionButton(
    title: String,
    subtitle: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    container: Color,
    content: Color,
    testTag: String,
    onClick: () -> Unit
) {
    Surface(
        color = container,
        shape = RoundedCornerShape(16.dp),
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .testTag(testTag)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Box(
                modifier = Modifier.size(42.dp).clip(CircleShape).background(content.copy(alpha = 0.16f)),
                contentAlignment = Alignment.Center
            ) {
                Icon(icon, contentDescription = null, tint = content, modifier = Modifier.size(22.dp))
            }
            Column(modifier = Modifier.weight(1f)) {
                Text(title, fontWeight = FontWeight.ExtraBold, fontSize = 15.sp, color = content)
                Text(subtitle, fontSize = 11.5.sp, color = content.copy(alpha = 0.85f))
            }
            Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = null, tint = content.copy(alpha = 0.8f))
        }
    }
}

@Composable
private fun LoginGuruDialog(
    onDismiss: () -> Unit,
    onSubmit: (String, String, (String) -> Unit) -> Unit
) {
    val palette = LocalJurnalPalette.current
    var syncId by remember { mutableStateOf("") }
    var pin by remember { mutableStateOf("") }
    var showPin by remember { mutableStateOf(false) }
    var err by remember { mutableStateOf("") }

    Dialog(onDismissRequest = onDismiss) {
        Surface(shape = RoundedCornerShape(20.dp), color = palette.card, modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Masuk ke Jurnal Kelas", style = MaterialTheme.typography.titleLarge, color = palette.ink)
                OutlinedTextField(
                    value = syncId,
                    onValueChange = { syncId = it.uppercase(); err = "" },
                    label = { Text("Kode Jurnal (Sync ID)") },
                    placeholder = { Text("Misal: SKB01_3WB_123") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth().testTag("login_sync_id_input")
                )
                OutlinedTextField(
                    value = pin,
                    onValueChange = { if (it.length <= 6) pin = it; err = "" },
                    label = { Text("PIN Guru (4-6 digit)") },
                    singleLine = true,
                    visualTransformation = if (showPin) VisualTransformation.None else PasswordVisualTransformation(),
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.NumberPassword),
                    trailingIcon = {
                        IconButton(onClick = { showPin = !showPin }) {
                            Icon(if (showPin) Icons.Default.VisibilityOff else Icons.Default.Visibility, contentDescription = "Lihat PIN")
                        }
                    },
                    modifier = Modifier.fillMaxWidth().testTag("login_pin_input")
                )
                if (err.isNotBlank()) Text(err, color = palette.badInk, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(onClick = onDismiss, modifier = Modifier.weight(1f)) { Text("Batal") }
                    Button(
                        onClick = { onSubmit(syncId, pin) { err = it } },
                        modifier = Modifier.weight(1.3f).testTag("login_submit_button")
                    ) { Text("Masuk") }
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun RegistrationWizardCard(
    uploadedPhoto: String,
    onUploadGuruPhoto: (thumb: String, zoom: String) -> Unit,
    onCancel: () -> Unit,
    onComplete: (String, String, String, String, String, String, String, String, String, String, List<SurahTarget>, (String) -> Unit) -> Unit
) {
    val palette = LocalJurnalPalette.current
    var step by remember { mutableIntStateOf(1) }
    var guru by remember { mutableStateOf("") }
    var guruAvatar by remember { mutableStateOf(ReferenceData.AVATAR_GURU_DEFAULT) }
    var showAvatarPicker by remember { mutableStateOf(false) }

    var sekolah by remember { mutableStateOf("") }
    var alamat by remember { mutableStateOf("") }
    var kota by remember { mutableStateOf("") }
    var kepsek by remember { mutableStateOf("") }
    var kodeLembaga by remember { mutableStateOf("") }
    var tingkat by remember { mutableStateOf("3") }
    var rombelNum by remember { mutableStateOf("1") }

    var targetMode by remember { mutableStateOf("juz30") } // juz30 | juz29 | custom
    val customTargets = remember { mutableStateListOf<SurahTarget>() }
    var customSurahName by remember { mutableStateOf(ReferenceData.SURAH_META.first().name) }
    var customRangeText by remember { mutableStateOf("") }
    var surahMenuOpen by remember { mutableStateOf(false) }
    var studentNamesRaw by remember { mutableStateOf("") }

    var pin by remember { mutableStateOf("") }
    var errorMsg by remember { mutableStateOf("") }

    BackHandler(enabled = true) {
        if (step > 1) step-- else onCancel()
    }

    Card(
        colors = CardDefaults.cardColors(containerColor = palette.card),
        shape = RoundedCornerShape(22.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text("Buat Jurnal Baru — Langkah $step / 4", style = MaterialTheme.typography.titleMedium, color = palette.primaryDark)
            LinearProgressIndicator(progress = { step / 4f }, modifier = Modifier.fillMaxWidth())

            when (step) {
                1 -> {
                    Text("Identitas Ustadz / Ustadzah", fontWeight = FontWeight.Bold, color = palette.ink)
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        AvatarWithBorder(guru.ifBlank { "G" }, guruAvatar, photoBase64 = uploadedPhoto, size = 60.dp)
                        OutlinedButton(onClick = { showAvatarPicker = true }) { Text("Pilih Avatar Guru") }
                    }
                    OutlinedTextField(value = guru, onValueChange = { guru = it }, label = { Text("Nama Guru Pembimbing *") }, modifier = Modifier.fillMaxWidth())
                }
                2 -> {
                    Text("Sekolah, Kelas & Kode Lembaga", fontWeight = FontWeight.Bold, color = palette.ink)
                    OutlinedTextField(value = sekolah, onValueChange = { sekolah = it }, label = { Text("Nama Sekolah / Madrasah *") }, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = kodeLembaga, onValueChange = { kodeLembaga = it.uppercase() }, label = { Text("Kode Lembaga * (misal: SKB01)") }, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = alamat, onValueChange = { alamat = it }, label = { Text("Alamat Kop Surat") }, modifier = Modifier.fillMaxWidth())
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(value = kota, onValueChange = { kota = it }, label = { Text("Kota") }, modifier = Modifier.weight(1f))
                        OutlinedTextField(value = kepsek, onValueChange = { kepsek = it }, label = { Text("Nama Kepsek") }, modifier = Modifier.weight(1f))
                    }
                    Text("Tingkat Kelas", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = palette.muted)
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        ReferenceData.KELAS_TINGKAT_LIST.forEach { t ->
                            FilterChip(selected = tingkat == t, onClick = { tingkat = t }, label = { Text(t) })
                        }
                    }
                    Text("Rombel", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = palette.muted)
                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            ReferenceData.KELAS_ROMBEL_LIST.forEach { r ->
                                FilterChip(selected = rombelNum == r.num, onClick = { rombelNum = r.num }, label = { Text(r.code) })
                            }
                        }
                        val info = ReferenceData.parseKelasInfo(ReferenceData.buildKelasValue(tingkat, rombelNum))
                        Text(info.friendlyLabel, fontSize = 11.sp, color = palette.primary)
                    }
                }
                3 -> {
                    Text("Target Hafalan & Daftar Murid", fontWeight = FontWeight.Bold, color = palette.ink)
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        FilterChip(selected = targetMode == "juz30", onClick = { targetMode = "juz30" }, label = { Text("Juz 30") })
                        FilterChip(selected = targetMode == "juz29", onClick = { targetMode = "juz29" }, label = { Text("Juz 29") })
                        FilterChip(selected = targetMode == "custom", onClick = { targetMode = "custom" }, label = { Text("Custom") })
                    }
                    if (targetMode == "custom") {
                        ExposedDropdownMenuBox(expanded = surahMenuOpen, onExpandedChange = { surahMenuOpen = it }) {
                            OutlinedTextField(
                                value = customSurahName,
                                onValueChange = {},
                                readOnly = true,
                                label = { Text("Pilih Surah") },
                                trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = surahMenuOpen) },
                                modifier = Modifier.menuAnchor(MenuAnchorType.PrimaryNotEditable).fillMaxWidth()
                            )
                            ExposedDropdownMenu(expanded = surahMenuOpen, onDismissRequest = { surahMenuOpen = false }) {
                                ReferenceData.SURAH_META.forEach { m ->
                                    DropdownMenuItem(
                                        text = { Text("${m.n}. ${m.name} (${m.ayat} ayat)") },
                                        onClick = { customSurahName = m.name; surahMenuOpen = false }
                                    )
                                }
                            }
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                            OutlinedTextField(
                                value = customRangeText,
                                onValueChange = { customRangeText = it },
                                label = { Text("Blok ayat (mis: 1-5, 6-10)") },
                                modifier = Modifier.weight(1f)
                            )
                            IconButton(onClick = {
                                val meta = ReferenceData.findSurahByName(customSurahName)
                                val ranges = customRangeText.split(",").map { it.trim() }.filter { it.isNotBlank() }
                                    .ifEmpty { listOf("1-${meta?.ayat ?: 10}") }
                                customTargets.add(SurahTarget("c_${System.currentTimeMillis()}_${customTargets.size}", customSurahName, ranges))
                                customRangeText = ""
                            }) {
                                Icon(Icons.Default.AddCircleOutline, contentDescription = "Tambah surah", tint = palette.primary)
                            }
                        }
                        customTargets.forEachIndexed { idx, s ->
                            Row(
                                modifier = Modifier.fillMaxWidth().background(palette.thSurah, RoundedCornerShape(8.dp)).padding(horizontal = 10.dp, vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text("${s.name}: ${s.ranges.joinToString(", ")}", fontSize = 12.sp, modifier = Modifier.weight(1f), color = palette.thSurahInk)
                                IconButton(onClick = { customTargets.removeAt(idx) }) {
                                    Icon(Icons.Default.Delete, contentDescription = "Hapus", tint = palette.badInk, modifier = Modifier.size(18.dp))
                                }
                            }
                        }
                    }
                    OutlinedTextField(
                        value = studentNamesRaw,
                        onValueChange = { studentNamesRaw = it },
                        label = { Text("Daftar Nama Murid (1 baris = 1 murid)") },
                        placeholder = { Text("Ahmad Fauzi\nAisyah Putri\n...") },
                        minLines = 4,
                        maxLines = 6,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                4 -> {
                    val kelasVal = ReferenceData.buildKelasValue(tingkat, rombelNum)
                    val targetDesc = when (targetMode) {
                        "juz30" -> "Bank Ummi Juz 30 (An-Nas s.d. An-Naba')"
                        "juz29" -> "Bank Ummi Juz 29 (Al-Mulk s.d. Al-Mursalat)"
                        else -> "Custom (${customTargets.size} surah, ${customTargets.sumOf { it.ranges.size }} blok)"
                    }
                    Text("Buat PIN Guru & Ringkasan", fontWeight = FontWeight.Bold, color = palette.ink)
                    Surface(color = palette.thSurah, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(12.dp)) {
                            Text("Guru: $guru", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = palette.ink)
                            Text("Sekolah: $sekolah ($kodeLembaga)", fontSize = 12.sp, color = palette.ink)
                            Text("Kelas: $kelasVal", fontSize = 12.sp, color = palette.ink)
                            Text("Target: $targetDesc", fontSize = 12.sp, color = palette.thSurahInk)
                            Text("Jumlah Murid: ${studentNamesRaw.lines().count { it.isNotBlank() }}", fontSize = 12.sp, color = palette.ink)
                        }
                    }
                    OutlinedTextField(
                        value = pin,
                        onValueChange = { if (it.length <= 6 && it.all(Char::isDigit)) pin = it },
                        label = { Text("PIN Guru (4-6 digit angka) *") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.NumberPassword),
                        visualTransformation = PasswordVisualTransformation(),
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }

            if (errorMsg.isNotBlank()) Text(errorMsg, color = palette.badInk, fontSize = 12.sp, fontWeight = FontWeight.Bold)

            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(
                    onClick = { errorMsg = ""; if (step > 1) step-- else onCancel() },
                    modifier = Modifier.weight(1f)
                ) { Text(if (step == 1) "Batal" else "Kembali") }
                Button(
                    onClick = {
                        errorMsg = ""
                        when (step) {
                            1 -> if (guru.isBlank()) errorMsg = "Isi nama guru dulu." else step = 2
                            2 -> if (sekolah.isBlank() || kodeLembaga.isBlank()) errorMsg = "Isi nama sekolah & kode lembaga." else step = 3
                            3 -> step = 4
                            4 -> {
                                val targets = when (targetMode) {
                                    "juz30" -> UmmiData.UMMI_JUZ_DATA[30].orEmpty().takeLast(12).reversed().mapIndexed { i, b ->
                                        SurahTarget("u30_$i", b.name, b.ranges)
                                    }
                                    "juz29" -> UmmiData.UMMI_JUZ_DATA[29].orEmpty().mapIndexed { i, b ->
                                        SurahTarget("u29_$i", b.name, b.ranges)
                                    }
                                    else -> customTargets.toList()
                                }
                                onComplete(
                                    guru, guruAvatar, sekolah, alamat, kota, kepsek,
                                    ReferenceData.buildKelasValue(tingkat, rombelNum),
                                    kodeLembaga, pin, studentNamesRaw, targets
                                ) { errorMsg = it }
                            }
                        }
                    },
                    modifier = Modifier.weight(1.3f)
                ) { Text(if (step < 4) "Selanjutnya" else "Buat Jurnal") }
            }
        }
    }

    if (showAvatarPicker) {
        AvatarPickerDialog(
            role = "guru",
            currentAvatar = guruAvatar,
            onSelectAsset = { guruAvatar = it },
            onUploadPhoto = { thumb, zoom -> onUploadGuruPhoto(thumb, zoom) },
            onDismiss = { showAvatarPicker = false }
        )
    }
}

@Composable
private fun PeerListDialog(
    defaultKode: String,
    ui: MainUiState,
    onLoad: (String) -> Unit,
    onOpen: (JournalState) -> Unit,
    onDismiss: () -> Unit
) {
    val palette = LocalJurnalPalette.current
    var kode by remember { mutableStateOf(defaultKode) }
    var search by remember { mutableStateOf("") }

    Dialog(onDismissRequest = onDismiss, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Surface(shape = RoundedCornerShape(20.dp), color = palette.card, modifier = Modifier.fillMaxWidth(0.94f).heightIn(max = 580.dp)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Pantau Rekan Guru (Baca-Saja)", style = MaterialTheme.typography.titleLarge, color = palette.ink)
                Text("Masukkan Kode Lembaga sekolah untuk memuat rekan yang membuka saklar pantau (ON).", fontSize = 12.sp, color = palette.muted)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    OutlinedTextField(
                        value = kode,
                        onValueChange = { kode = it.uppercase() },
                        label = { Text("Kode Lembaga") },
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                    Button(onClick = { onLoad(kode) }) { Text("Muat") }
                }
                if (ui.peerLoading) {
                    Box(Modifier.fillMaxWidth().padding(20.dp), contentAlignment = Alignment.Center) {
                        CircularProgressIndicator()
                    }
                } else if (ui.peerError.isNotBlank()) {
                    Text(ui.peerError, color = palette.badInk, fontSize = 12.sp)
                } else if (ui.peerClasses.isNotEmpty()) {
                    OutlinedTextField(value = search, onValueChange = { search = it }, label = { Text("Cari guru / kelas") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                    val filtered = ui.peerClasses.filter {
                        search.isBlank() || it.guru.contains(search, true) || it.kelas.contains(search, true) || it.sekolah.contains(search, true)
                    }
                    Column(modifier = Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        filtered.forEach { cls ->
                            val info = ReferenceData.parseKelasInfo(cls.kelas)
                            Card(
                                colors = CardDefaults.cardColors(containerColor = palette.bg),
                                modifier = Modifier.fillMaxWidth().clickable { onOpen(cls) }
                            ) {
                                Row(modifier = Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(cls.guru, fontWeight = FontWeight.Bold, color = palette.primaryDark)
                                        Text("Kelas ${info.shortLabel} (${info.legacyLabel}) • ${cls.sekolah}", fontSize = 12.sp, color = palette.ink)
                                        Text("${cls.students.size} murid", fontSize = 11.sp, color = palette.muted)
                                    }
                                    Text("Intip ›", fontWeight = FontWeight.ExtraBold, color = palette.primary)
                                }
                            }
                        }
                    }
                } else {
                    Text("Belum ada daftar rekan dimuat.", fontSize = 12.sp, color = palette.muted, modifier = Modifier.padding(vertical = 8.dp))
                }
                OutlinedButton(onClick = onDismiss, modifier = Modifier.fillMaxWidth()) { Text("Tutup") }
            }
        }
    }
}

@Composable
private fun PimpinanAuthDialog(
    onLogin: (String, String, (String) -> Unit) -> Unit,
    onRegister: (String, String, String, String, String, String, (String) -> Unit) -> Unit,
    onDismiss: () -> Unit
) {
    val palette = LocalJurnalPalette.current
    var isRegister by remember { mutableStateOf(false) }
    var kode by remember { mutableStateOf("") }
    var pin by remember { mutableStateOf("") }
    var secret by remember { mutableStateOf("") }
    var showSecret by remember { mutableStateOf(false) }
    var sekolah by remember { mutableStateOf("") }
    var nama by remember { mutableStateOf("") }
    var role by remember { mutableStateOf("Kepala Madrasah / Mudir") }
    var err by remember { mutableStateOf("") }

    Dialog(onDismissRequest = onDismiss) {
        Surface(shape = RoundedCornerShape(20.dp), color = palette.card, modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(18.dp).verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Portal Pimpinan Lembaga", style = MaterialTheme.typography.titleLarge, color = palette.primaryDark)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    FilterChip(selected = !isRegister, onClick = { isRegister = false; err = "" }, label = { Text("Masuk") })
                    FilterChip(selected = isRegister, onClick = { isRegister = true; err = "" }, label = { Text("Daftar Baru") })
                }
                OutlinedTextField(value = kode, onValueChange = { kode = it.uppercase() }, label = { Text("Kode Lembaga *") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                if (isRegister) {
                    OutlinedTextField(
                        value = secret,
                        onValueChange = { secret = it },
                        label = { Text("Kode Rahasia Pimpinan *") },
                        singleLine = true,
                        visualTransformation = if (showSecret) VisualTransformation.None else PasswordVisualTransformation(),
                        trailingIcon = {
                            IconButton(onClick = { showSecret = !showSecret }) {
                                Icon(if (showSecret) Icons.Default.VisibilityOff else Icons.Default.Visibility, contentDescription = "Tampilkan kode rahasia")
                            }
                        },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(value = sekolah, onValueChange = { sekolah = it }, label = { Text("Nama Madrasah / Sekolah *") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = nama, onValueChange = { nama = it }, label = { Text("Nama Lengkap Pimpinan *") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf("Kepala Madrasah / Mudir", "Koordinator Tahfidz").forEach { r ->
                            FilterChip(selected = role == r, onClick = { role = r }, label = { Text(r.substringBefore(" /"), fontSize = 11.sp) })
                        }
                    }
                }
                OutlinedTextField(
                    value = pin,
                    onValueChange = { if (it.length <= 6 && it.all(Char::isDigit)) pin = it },
                    label = { Text("PIN Pimpinan (4-6 digit)") },
                    visualTransformation = PasswordVisualTransformation(),
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.NumberPassword),
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                if (err.isNotBlank()) Text(err, color = palette.badInk, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    OutlinedButton(onClick = onDismiss, modifier = Modifier.weight(1f)) { Text("Batal") }
                    Button(
                        onClick = {
                            err = ""
                            if (isRegister) onRegister(kode, secret, sekolah, nama, role, pin) { err = it }
                            else onLogin(kode, pin) { err = it }
                        },
                        modifier = Modifier.weight(1.3f)
                    ) { Text(if (isRegister) "Daftar" else "Masuk") }
                }
            }
        }
    }
}
