package com.example.jurnalhafalan.ui

import android.app.Application
import android.content.Context
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.jurnalhafalan.data.local.LocalStore
import com.example.jurnalhafalan.data.model.ArchiveEntry
import com.example.jurnalhafalan.data.model.AspekScore
import com.example.jurnalhafalan.data.model.CachedSurah
import com.example.jurnalhafalan.data.model.DayRecord
import com.example.jurnalhafalan.data.model.EkstraPreset
import com.example.jurnalhafalan.data.model.EkstraPresetBlock
import com.example.jurnalhafalan.data.model.ExtraSetoran
import com.example.jurnalhafalan.data.model.JournalState
import com.example.jurnalhafalan.data.model.KalenderEntry
import com.example.jurnalhafalan.data.model.KalenderKelas
import com.example.jurnalhafalan.data.model.LembagaMeta
import com.example.jurnalhafalan.data.model.LocalMedia
import com.example.jurnalhafalan.data.model.PimpinanAccount
import com.example.jurnalhafalan.data.model.Student
import com.example.jurnalhafalan.data.model.SurahTarget
import com.example.jurnalhafalan.data.model.VersionSlotInfo
import com.example.jurnalhafalan.data.reference.ReferenceData
import com.example.jurnalhafalan.data.reference.UmmiData
import com.example.jurnalhafalan.data.remote.CloudWorkerClient
import com.example.jurnalhafalan.data.util.DateUtils
import com.example.jurnalhafalan.data.util.JournalStats
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.encodeToJsonElement
import kotlinx.serialization.json.put
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

enum class AppMode { WELCOME, MAIN, PIMPINAN }
enum class MainTab { TABEL, SIMAK, KALENDER, BAGIKAN, SETELAN }
enum class SyncStatus { IDLE, SYNCING, ONLINE, ERROR }

data class MushafRequest(
    val surahNum: Int,
    val surahName: String,
    val rangeStr: String,
    val studentId: Long? = null,
    val surahId: String? = null,
    val rIdx: Int? = null
)

data class DestructiveUndo(
    val label: String,
    val snapshot: JournalState
)

data class MainUiState(
    val isReady: Boolean = false,
    val mode: AppMode = AppMode.WELCOME,
    val mainTab: MainTab = MainTab.TABEL,
    val state: JournalState = JournalState(),
    val localSavedState: JournalState? = null,
    val media: LocalMedia = LocalMedia(),
    val meta: LembagaMeta? = null,
    val activeDate: String = DateUtils.todayYmd(),
    val searchQuery: String = "",
    val sortMode: String = "default", // default | name | pct_desc | pct_asc
    val isFullscreen: Boolean = false,
    val isPeerReadOnly: Boolean = false,
    val syncStatus: SyncStatus = SyncStatus.IDLE,
    val lastSyncTime: String = "Belum pernah",
    val lastSyncError: String = "",
    val loadingMessage: String? = null,
    val toastMessage: String? = null,
    val undoStackSize: Int = 0,
    val destructiveUndo: DestructiveUndo? = null,
    val celebrationText: String? = null,
    // Peer & Pimpinan
    val peerClasses: List<JournalState> = emptyList(),
    val peerLoading: Boolean = false,
    val peerError: String = "",
    val pimpinanKode: String = "",
    val pimpinanAccount: PimpinanAccount? = null,
    val pimpinanClasses: List<JournalState> = emptyList(),
    val pimpinanTab: String = "kelas",
    // Prefetch
    val prefetchProgress: String = "",
    // Mushaf
    val mushafRequest: MushafRequest? = null,
    val mushafSurah: CachedSurah? = null,
    val mushafLoading: Boolean = false,
    val mushafError: String = "",
    val playingAyahGlobal: Int? = null,
    // Version history
    val versionSlots: List<VersionSlotInfo> = emptyList(),
    val versionLoading: Boolean = false
)

class MainViewModel(application: Application) : AndroidViewModel(application) {
    private val store = LocalStore(application)
    val cloud = CloudWorkerClient()

    private val _ui = MutableStateFlow(MainUiState(lastSyncTime = store.lastSyncTime))
    val ui: StateFlow<MainUiState> = _ui.asStateFlow()

    private val undoStack = ArrayDeque<JournalState>()
    private var syncJob: Job? = null
    private var destructiveUndoJob: Job? = null
    private var toastJob: Job? = null
    private var celebrationJob: Job? = null
    private var mediaPlayer: MediaPlayer? = null
    private var backupBeforePeerState: JournalState? = null

    init {
        viewModelScope.launch {
            val saved = store.loadState()
            val media = store.loadMedia()
            val meta = saved?.kodeLembaga?.takeIf { it.isNotBlank() }?.let { store.loadMeta(it) }
            val readyState = saved?.copy(deviceId = saved.deviceId.ifBlank { store.deviceId })
                ?: JournalState(deviceId = store.deviceId)
            _ui.update {
                it.copy(
                    isReady = true,
                    localSavedState = saved?.takeIf { s -> s.setupDone },
                    state = readyState,
                    media = media,
                    meta = meta,
                    lastSyncTime = store.lastSyncTime
                )
            }
        }
    }

    override fun onCleared() {
        stopAudio()
        super.onCleared()
    }

    // ---------- Helpers ----------
    fun showToast(msg: String) {
        _ui.update { it.copy(toastMessage = msg) }
        toastJob?.cancel()
        toastJob = viewModelScope.launch {
            delay(2800)
            _ui.update { it.copy(toastMessage = null) }
        }
    }

    private fun setLoading(msg: String?) {
        _ui.update { it.copy(loadingMessage = msg) }
    }

    private fun triggerCelebration(text: String) {
        _ui.update { it.copy(celebrationText = text) }
        try {
            val ctx = getApplication<Application>()
            val vib = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                (ctx.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager)?.defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                ctx.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
            }
            vib?.vibrate(VibrationEffect.createOneShot(180, VibrationEffect.DEFAULT_AMPLITUDE))
        } catch (_: Exception) {
        }
        celebrationJob?.cancel()
        celebrationJob = viewModelScope.launch {
            delay(3000)
            _ui.update { it.copy(celebrationText = null) }
        }
    }

    fun dismissCelebration() {
        _ui.update { it.copy(celebrationText = null) }
    }

    private fun pushUndoSnapshot(snapshot: JournalState) {
        if (undoStack.size >= 25) undoStack.removeFirst()
        undoStack.addLast(snapshot)
        _ui.update { it.copy(undoStackSize = undoStack.size) }
    }

    private fun pushDestructiveUndo(label: String, snapshot: JournalState) {
        _ui.update { it.copy(destructiveUndo = DestructiveUndo(label, snapshot)) }
        destructiveUndoJob?.cancel()
        destructiveUndoJob = viewModelScope.launch {
            delay(8000)
            _ui.update { it.copy(destructiveUndo = null) }
        }
    }

    fun performDestructiveUndo() {
        val pending = _ui.value.destructiveUndo ?: return
        destructiveUndoJob?.cancel()
        _ui.update { it.copy(destructiveUndo = null) }
        updateState(pending.snapshot, recordUndo = false, scheduleCloud = true)
        showToast("↩️ Berhasil mengurungkan: ${pending.label}")
    }

    fun performUndo() {
        if (_ui.value.isPeerReadOnly) return
        val prev = undoStack.removeLastOrNull() ?: return
        _ui.update { it.copy(undoStackSize = undoStack.size) }
        updateState(prev, recordUndo = false, scheduleCloud = true)
        showToast("↩️ Perubahan terakhir diurungkan")
    }

    private fun updateState(
        newState: JournalState,
        recordUndo: Boolean = false,
        scheduleCloud: Boolean = true
    ) {
        val cur = _ui.value
        if (cur.isPeerReadOnly) {
            showToast("👁️ Mode Pantau (Read-Only): data tidak dapat diubah.")
            return
        }
        if (recordUndo) pushUndoSnapshot(cur.state)
        val stamped = newState.copy(
            updatedAt = System.currentTimeMillis(),
            deviceId = store.deviceId
        )
        _ui.update {
            it.copy(
                state = stamped,
                localSavedState = if (stamped.setupDone) stamped else it.localSavedState
            )
        }
        viewModelScope.launch { store.saveState(stamped) }
        if (scheduleCloud && stamped.setupDone && stamped.syncId.isNotBlank()) {
            scheduleCloudSync(stamped)
        }
    }

    fun mutateState(recordUndo: Boolean = false, scheduleCloud: Boolean = true, transform: (JournalState) -> JournalState) {
        updateState(transform(_ui.value.state), recordUndo, scheduleCloud)
    }

    fun updateMedia(transform: (LocalMedia) -> LocalMedia, syncToState: Boolean = false) {
        if (_ui.value.isPeerReadOnly) {
            showToast("👁️ Mode Pantau (Read-Only): media tidak dapat diubah.")
            return
        }
        val next = transform(_ui.value.media)
        _ui.update { it.copy(media = next) }
        viewModelScope.launch { store.saveMedia(next) }
        if (syncToState) {
            mutateState(recordUndo = false, scheduleCloud = true) { st ->
                st.copy(
                    customMediaSync = st.customMediaSync.copy(
                        logo = next.logo.ifBlank { st.customMediaSync.logo },
                        photo = next.photo.ifBlank { st.customMediaSync.photo },
                        ttdGuru = next.ttdGuru.ifBlank { st.customMediaSync.ttdGuru },
                        ttdKepsek = next.ttdKepsek.ifBlank { st.customMediaSync.ttdKepsek },
                        studentPhotos = next.studentPhotos
                    )
                )
            }
        }
    }

    // ---------- Navigation ----------
    fun setMainTab(tab: MainTab) {
        if (_ui.value.isPeerReadOnly && tab == MainTab.SETELAN) {
            showToast("Mode Pantau tidak memiliki akses menu Setelan.")
            return
        }
        _ui.update { it.copy(mainTab = tab) }
    }

    fun setActiveDate(ymd: String) {
        _ui.update { it.copy(activeDate = ymd) }
    }

    fun shiftActiveDate(deltaDays: Long) {
        _ui.update { it.copy(activeDate = DateUtils.shiftYmd(it.activeDate, deltaDays)) }
    }

    fun setSearchQuery(q: String) {
        _ui.update { it.copy(searchQuery = q) }
    }

    fun setSortMode(sort: String) {
        _ui.update { it.copy(sortMode = sort) }
    }

    fun toggleFullscreen() {
        _ui.update { it.copy(isFullscreen = !it.isFullscreen) }
    }

    fun backToWelcome() {
        stopAudio()
        if (_ui.value.isPeerReadOnly) {
            val saved = backupBeforePeerState ?: _ui.value.localSavedState
            backupBeforePeerState = null
            _ui.update {
                it.copy(
                    mode = AppMode.WELCOME,
                    isPeerReadOnly = false,
                    state = saved ?: JournalState(deviceId = store.deviceId),
                    mainTab = MainTab.TABEL
                )
            }
        } else {
            _ui.update { it.copy(mode = AppMode.WELCOME, mainTab = MainTab.TABEL) }
        }
    }

    fun resumeLocalJournal() {
        val saved = _ui.value.localSavedState ?: return
        enterMainApp(saved)
    }

    private fun enterMainApp(journal: JournalState, readOnlyPeer: Boolean = false) {
        undoStack.clear()
        _ui.update {
            it.copy(
                state = journal,
                localSavedState = if (!readOnlyPeer && journal.setupDone) journal else it.localSavedState,
                mode = AppMode.MAIN,
                mainTab = MainTab.TABEL,
                isPeerReadOnly = readOnlyPeer,
                undoStackSize = 0
            )
        }
        if (!readOnlyPeer) {
            viewModelScope.launch {
                store.saveState(journal)
                if (journal.kodeLembaga.isNotBlank()) refreshLembagaMeta(journal.kodeLembaga)
                runDailyAutoBackupIfNeeded(journal)
                prefetchTargetSurahs(journal)
            }
        }
    }

    // ---------- Auth: Login, Register Wizard, Restore ----------
    fun loginGuru(syncIdRaw: String, pinRaw: String, onError: (String) -> Unit) {
        val sid = syncIdRaw.trim().uppercase()
        val pin = pinRaw.trim()
        if (sid.isBlank() || pin.isBlank()) {
            onError("Masukkan Kode Jurnal dan PIN Guru.")
            return
        }
        viewModelScope.launch {
            setLoading("Mengunduh jurnal kelas dari Cloud...")
            try {
                val remote = cloud.loadJournal(sid)
                if (remote == null || !remote.setupDone) {
                    setLoading(null)
                    onError("Kode Jurnal \"$sid\" tidak ditemukan di Cloud.")
                    return@launch
                }
                if (remote.pin.isBlank() || remote.pin != pin) {
                    setLoading(null)
                    onError(
                        if (remote.pin.isBlank()) "Jurnal $sid belum memiliki PIN yang valid di Cloud."
                        else "PIN Guru tidak sesuai untuk jurnal $sid."
                    )
                    return@launch
                }
                // Sync remote embedded media into local media cache
                val mergedMedia = _ui.value.media.copy(
                    logo = remote.customMediaSync.logo.ifBlank { _ui.value.media.logo },
                    photo = remote.customMediaSync.photo.ifBlank { _ui.value.media.photo },
                    ttdGuru = remote.customMediaSync.ttdGuru.ifBlank { _ui.value.media.ttdGuru },
                    ttdKepsek = remote.customMediaSync.ttdKepsek.ifBlank { _ui.value.media.ttdKepsek },
                    studentPhotos = _ui.value.media.studentPhotos + remote.customMediaSync.studentPhotos
                )
                _ui.update { it.copy(media = mergedMedia, syncStatus = SyncStatus.ONLINE) }
                store.saveMedia(mergedMedia)
                updateLastSyncNow()
                setLoading(null)
                enterMainApp(remote)
                showToast("✅ Berhasil masuk ke Jurnal Kelas ${remote.kelas}!")
            } catch (e: Exception) {
                setLoading(null)
                onError("Gagal terhubung ke Cloud: ${e.message ?: "Periksa koneksi internet"}")
            }
        }
    }

    fun completeWizardRegistration(
        guru: String,
        guruAvatar: String,
        sekolah: String,
        alamat: String,
        kota: String,
        kepsek: String,
        kelas: String,
        kodeLembaga: String,
        pin: String,
        studentNamesRaw: String,
        surahTargets: List<SurahTarget>,
        onError: (String) -> Unit
    ) {
        if (guru.isBlank() || sekolah.isBlank() || kodeLembaga.isBlank()) {
            onError("Mohon lengkapi nama guru, nama sekolah, dan kode lembaga.")
            return
        }
        if (!Regex("^\\d{4,6}$").matches(pin)) {
            onError("PIN Guru wajib 4 sampai 6 digit angka.")
            return
        }
        val names = studentNamesRaw.lines().map { it.trim() }.filter { it.isNotBlank() }
        val baseId = System.currentTimeMillis()
        val students = names.mapIndexed { idx, nm ->
            Student(id = baseId + idx, name = nm)
        }
        val cleanKode = kodeLembaga.trim().uppercase()
        val cleanKelas = kelas.trim().replace(Regex("\\s+"), "")
        val rand = (100..999).random()
        val syncId = "${cleanKode}_${cleanKelas}_$rand".uppercase()

        val newJournal = JournalState(
            setupDone = true,
            guru = guru.trim(),
            guruAvatar = guruAvatar.ifBlank { ReferenceData.AVATAR_GURU_DEFAULT },
            sekolah = sekolah.trim(),
            alamat = alamat.trim(),
            kota = kota.trim(),
            kepsek = kepsek.trim(),
            kelas = kelas.trim(),
            kodeLembaga = cleanKode,
            syncId = syncId,
            pin = pin,
            students = students,
            surahs = surahTargets,
            updatedAt = System.currentTimeMillis(),
            deviceId = store.deviceId
        )

        viewModelScope.launch {
            setLoading("Membuat jurnal kelas & menyimpan ke Cloud...")
            store.saveState(newJournal)
            try {
                cloud.saveJournal(syncId, newJournal)
                updateLastSyncNow()
                _ui.update { it.copy(syncStatus = SyncStatus.ONLINE) }
            } catch (_: Exception) {
                _ui.update { it.copy(syncStatus = SyncStatus.ERROR, lastSyncError = "Akan dikirim saat online") }
            }
            setLoading(null)
            enterMainApp(newJournal)
            showToast("🎉 Jurnal baru dibuat! Kode: $syncId")
        }
    }

    fun restoreFromJson(rawJson: String) {
        if (rawJson.length > 15_000_000) {
            showToast("Ukuran file cadangan terlalu besar (maks. 15 MB).")
            return
        }
        try {
            val imported = store.importStateJson(rawJson)
            if (!imported.setupDone && imported.students.isEmpty()) {
                showToast("File cadangan tidak berisi data jurnal.")
                return
            }
            if (imported.students.size > 1000 || imported.surahs.size > 200) {
                showToast("Jumlah data di file cadangan melebihi batas wajar.")
                return
            }
            val cleaned = imported.copy(
                setupDone = true,
                syncId = imported.syncId.trim().uppercase().replace(Regex("[^A-Z0-9_-]"), ""),
                kodeLembaga = imported.kodeLembaga.trim().uppercase().replace(Regex("[^A-Z0-9_-]"), "")
            )
            enterMainApp(cleaned)
            showToast("📂 Data jurnal berhasil dipulihkan dari file JSON!")
            if (cleaned.syncId.isNotBlank()) scheduleCloudSync(cleaned)
        } catch (e: Exception) {
            showToast("Gagal membaca file JSON: ${e.message}")
        }
    }

    fun exportCurrentJson(): String = store.exportStateJson(_ui.value.state)

    fun exportLembagaBundleJson(): String {
        val cur = _ui.value
        val scrubbedClasses = cur.pimpinanClasses.map { it.copy(pin = "", lembagaPin = "") }
        val bundle = buildJsonObject {
            put("type", "BACKUP_GABUNGAN_LEMBAGA")
            put("version", ReferenceData.APP_VERSION)
            put("kodeLembaga", cur.pimpinanKode)
            put("exportedAt", DateUtils.todayYmd())
            put("totalClasses", scrubbedClasses.size)
            put("classes", cloud.json.encodeToJsonElement(scrubbedClasses))
        }
        return Json { prettyPrint = true }.encodeToString(bundle)
    }

    fun updateGuruPin(newPinRaw: String, onResult: (Boolean, String) -> Unit) {
        if (_ui.value.isPeerReadOnly) {
            onResult(false, "Mode Pantau tidak dapat mengubah PIN.")
            return
        }
        val clean = newPinRaw.trim()
        if (!Regex("^\\d{4,6}$").matches(clean)) {
            onResult(false, "PIN Guru wajib 4 sampai 6 digit angka.")
            return
        }
        mutateState(recordUndo = false, scheduleCloud = true) { it.copy(pin = clean) }
        onResult(true, "✅ PIN Guru berhasil diperbarui!")
    }

    // ---------- Peer Read-Only ----------
    fun loadPeerList(kodeLembaga: String) {
        val clean = kodeLembaga.trim().uppercase()
        if (clean.isBlank()) {
            _ui.update { it.copy(peerError = "Kode Lembaga belum diisi.") }
            return
        }
        viewModelScope.launch {
            _ui.update { it.copy(peerLoading = true, peerError = "") }
            try {
                val list = cloud.listPeerClasses(clean)
                    .filter { it.allowPeerView }
                    .sortedByDescending { it.updatedAt }
                _ui.update { it.copy(peerClasses = list, peerLoading = false) }
            } catch (e: Exception) {
                _ui.update { it.copy(peerLoading = false, peerError = e.message ?: "Gagal memuat daftar rekan.") }
            }
        }
    }

    fun openPeerJournal(peer: JournalState) {
        backupBeforePeerState = _ui.value.state
        enterMainApp(peer.copy(pin = "", lembagaPin = ""), readOnlyPeer = true)
        showToast("👁️ Mode Pantau (Read-Only): ${peer.guru}")
    }

    // ---------- Pimpinan Portal ----------
    fun loginPimpinan(kodeRaw: String, pinRaw: String, onError: (String) -> Unit) {
        val kode = kodeRaw.trim().uppercase()
        val pin = pinRaw.trim()
        if (kode.isBlank() || pin.isBlank()) {
            onError("Masukkan Kode Lembaga dan PIN Pimpinan.")
            return
        }
        viewModelScope.launch {
            setLoading("Memuat data lembaga & kelas...")
            try {
                val meta = cloud.loadLembagaMeta(kode)
                var account: PimpinanAccount? = null
                var classes: List<JournalState>? = null
                try {
                    val res = cloud.loginPimpinan(kode, pin)
                    account = res.account
                    classes = res.classes
                } catch (_: Exception) {
                    val legacy = meta?.leaders?.find { it.active && it.pin == pin }
                    if (legacy != null) {
                        account = legacy.copy(lastActiveAt = System.currentTimeMillis())
                        classes = cloud.listPeerClasses(kode)
                        runCatching {
                            cloud.registerPimpinan(legacy.name, legacy.role, meta.sekolah, kode, pin)
                        }
                    } else {
                        val rows = cloud.listPeerClasses(kode)
                        val found = rows.any { it.lembagaPin.isNotBlank() && it.lembagaPin == pin }
                        if (!found) {
                            setLoading(null)
                            onError("Kode Lembaga belum memiliki akun pimpinan atau PIN salah.")
                            return@launch
                        }
                        account = PimpinanAccount("LEGACY_PIM", "Pimpinan Lembaga", "Kepala Madrasah / Mudir", pin)
                        classes = rows
                    }
                }
                val finalMeta = meta ?: LembagaMeta(kodeLembaga = kode, sekolah = classes?.firstOrNull()?.sekolah ?: kode)
                store.saveMeta(kode, finalMeta)
                setLoading(null)
                _ui.update {
                    it.copy(
                        mode = AppMode.PIMPINAN,
                        pimpinanKode = kode,
                        pimpinanAccount = account,
                        pimpinanClasses = classes.orEmpty(),
                        meta = finalMeta,
                        pimpinanTab = "kelas"
                    )
                }
                showToast("🏛️ Selamat datang, ${account.name}!")
            } catch (e: Exception) {
                setLoading(null)
                onError("Kesalahan jaringan: ${e.message}")
            }
        }
    }

    fun registerPimpinan(
        kodeRaw: String,
        secretCode: String,
        sekolah: String,
        name: String,
        role: String,
        pin: String,
        onError: (String) -> Unit
    ) {
        val kode = kodeRaw.trim().uppercase()
        if (kode.isBlank() || secretCode.isBlank() || sekolah.isBlank() || name.isBlank()) {
            onError("Mohon lengkapi seluruh data pendaftaran pimpinan.")
            return
        }
        if (!Regex("^\\d{4,6}$").matches(pin)) {
            onError("PIN Pimpinan wajib 4 sampai 6 digit angka.")
            return
        }
        viewModelScope.launch {
            setLoading("Mendaftarkan akun pimpinan lembaga...")
            try {
                val existing = cloud.loadLembagaMeta(kode)
                if (existing != null && existing.leaders.isNotEmpty() && existing.secretCode.isNotBlank() && existing.secretCode != secretCode) {
                    setLoading(null)
                    onError("Kode Rahasia Pimpinan tidak sesuai dengan yang terdaftar.")
                    return@launch
                }
                val newAcc = PimpinanAccount(
                    id = "PIM_${System.currentTimeMillis().toString(36)}",
                    name = name.trim(),
                    role = role,
                    pin = pin,
                    avatar = ReferenceData.AVATAR_GURU_DEFAULT,
                    createdAt = System.currentTimeMillis(),
                    lastActiveAt = System.currentTimeMillis(),
                    active = true
                )
                val baseMeta = existing ?: LembagaMeta(kodeLembaga = kode, secretCode = secretCode, sekolah = sekolah.trim())
                val updatedMeta = baseMeta.copy(
                    secretCode = baseMeta.secretCode.ifBlank { secretCode },
                    sekolah = baseMeta.sekolah.ifBlank { sekolah.trim() },
                    kepsek = if (role == "Kepala Madrasah / Mudir" && baseMeta.kepsek.isBlank()) name.trim() else baseMeta.kepsek,
                    leaders = baseMeta.leaders + newAcc
                )
                cloud.saveLembagaMeta(kode, updatedMeta)
                runCatching { cloud.registerPimpinan(name.trim(), role, sekolah.trim(), kode, pin) }
                store.saveMeta(kode, updatedMeta)
                val classes = try { cloud.loginPimpinan(kode, pin).classes } catch (_: Exception) { cloud.listPeerClasses(kode) }
                setLoading(null)
                _ui.update {
                    it.copy(
                        mode = AppMode.PIMPINAN,
                        pimpinanKode = kode,
                        pimpinanAccount = newAcc,
                        pimpinanClasses = classes,
                        meta = updatedMeta,
                        pimpinanTab = "kelas"
                    )
                }
                showToast("✅ Akun pimpinan berhasil terdaftar!")
            } catch (e: Exception) {
                setLoading(null)
                onError("Gagal mendaftar: ${e.message}")
            }
        }
    }

    fun setPimpinanTab(tab: String) {
        _ui.update { it.copy(pimpinanTab = tab) }
    }

    fun refreshPimpinanDashboard() {
        val kode = _ui.value.pimpinanKode
        val pin = _ui.value.pimpinanAccount?.pin.orEmpty()
        if (kode.isBlank()) return
        viewModelScope.launch {
            setLoading("Menyegarkan data lembaga...")
            try {
                val meta = cloud.loadLembagaMeta(kode) ?: _ui.value.meta
                val classes = if (pin.isNotBlank()) {
                    try { cloud.loginPimpinan(kode, pin).classes } catch (_: Exception) { cloud.listPeerClasses(kode) }
                } else cloud.listPeerClasses(kode)
                if (meta != null) store.saveMeta(kode, meta)
                _ui.update { it.copy(pimpinanClasses = classes, meta = meta) }
                showToast("✅ Data dasbor pimpinan diperbarui!")
            } catch (_: Exception) {
                showToast("Gagal menyegarkan data.")
            } finally {
                setLoading(null)
            }
        }
    }

    fun saveLembagaMetaUpdate(meta: LembagaMeta, centralTtd: String? = null) {
        val kode = _ui.value.pimpinanKode.ifBlank { _ui.value.state.kodeLembaga }.uppercase()
        if (kode.isBlank()) return
        viewModelScope.launch {
            setLoading("Menyimpan pengaturan lembaga...")
            try {
                val clean = meta.copy(kodeLembaga = kode)
                cloud.saveLembagaMeta(kode, clean)
                store.saveMeta(kode, clean)
                val pin = _ui.value.pimpinanAccount?.pin.orEmpty()
                if (!centralTtd.isNullOrBlank() && pin.isNotBlank()) {
                    runCatching { cloud.saveTtdKepsekCentral(kode, pin, centralTtd) }
                }
                _ui.update { it.copy(meta = clean) }
                showToast("✅ Pengaturan lembaga tersinkron ke Cloud!")
            } catch (e: Exception) {
                showToast("Gagal menyimpan: ${e.message}")
            } finally {
                setLoading(null)
            }
        }
    }

    fun deletePimpinanLeader(leaderId: String, isSelf: Boolean) {
        val meta = _ui.value.meta ?: return
        val updated = meta.copy(leaders = meta.leaders.filterNot { it.id == leaderId })
        saveLembagaMetaUpdate(updated)
        if (isSelf) backToWelcome()
    }

    fun togglePimpinanLeaderActive(leaderId: String) {
        val meta = _ui.value.meta ?: return
        val updated = meta.copy(leaders = meta.leaders.map {
            if (it.id == leaderId) it.copy(active = !it.active) else it
        })
        saveLembagaMetaUpdate(updated)
    }

    // ---------- Grading & Attendance ----------
    fun cycleCellMark(studentId: Long, surahId: String, rIdx: Int) {
        val ymd = _ui.value.activeDate
        val cur = _ui.value.state
        val day = JournalStats.ensureDayRecord(cur, ymd)
        val key = JournalStats.cellKey(studentId, surahId, rIdx)
        val nextVal = JournalStats.nextMark(day.marks[key])
        setCellMarkInternal(studentId, surahId, rIdx, nextVal)
    }

    fun setCellMark(studentId: Long, surahId: String, rIdx: Int, value: String) {
        setCellMarkInternal(studentId, surahId, rIdx, value)
    }

    private fun setCellMarkInternal(studentId: Long, surahId: String, rIdx: Int, value: String) {
        val cur = _ui.value.state
        val ymd = _ui.value.activeDate
        val day = JournalStats.ensureDayRecord(cur, ymd)
        val key = JournalStats.cellKey(studentId, surahId, rIdx)
        val surah = cur.surahs.find { it.id == surahId }
        val wasComplete = surah?.let { JournalStats.isSurahCompleted(it, studentId, day.marks) } ?: false

        val newMarks = day.marks.toMutableMap().apply {
            if (value.isBlank()) remove(key) else put(key, value)
        }
        val newDay = day.copy(marks = newMarks, touched = true)
        mutateState(recordUndo = true) { st ->
            st.copy(history = st.history + (ymd to newDay))
        }

        if (surah != null && !wasComplete && JournalStats.isSurahCompleted(surah, studentId, newMarks)) {
            val sName = cur.students.find { it.id == studentId }?.name ?: "Murid"
            triggerCelebration("🎉 Masya Allah! $sName menuntaskan Surah ${surah.name}!")
        }
    }

    fun bulkGradeColumn(surahId: String, rIdx: Int, value: String) {
        val cur = _ui.value.state
        val ymd = _ui.value.activeDate
        val day = JournalStats.ensureDayRecord(cur, ymd)
        val newMarks = day.marks.toMutableMap()
        cur.students.forEach { st ->
            val key = JournalStats.cellKey(st.id, surahId, rIdx)
            if (value.isBlank()) newMarks.remove(key) else newMarks[key] = value
        }
        mutateState(recordUndo = true) { st ->
            st.copy(history = st.history + (ymd to day.copy(marks = newMarks, touched = true)))
        }
        showToast(if (value.isBlank()) "Kolom dikosongkan" else "Kolom diisi massal (${JournalStats.markSymbol(value)})")
    }

    fun setAttendance(studentId: Long, status: String) {
        val ymd = _ui.value.activeDate
        val day = JournalStats.ensureDayRecord(_ui.value.state, ymd)
        val key = studentId.toString()
        val newAtt = day.attendance.toMutableMap().apply {
            if (get(key) == status || status.isBlank()) remove(key) else put(key, status)
        }
        mutateState(recordUndo = true) { st ->
            st.copy(history = st.history + (ymd to day.copy(attendance = newAtt, touched = true)))
        }
    }

    fun setAspekScore(studentId: Long, surahId: String, rIdx: Int, score: AspekScore) {
        val ymd = _ui.value.activeDate
        val day = JournalStats.ensureDayRecord(_ui.value.state, ymd)
        val key = JournalStats.cellKey(studentId, surahId, rIdx)
        val newAspek = day.aspek.toMutableMap().apply { put(key, score.copy(at = System.currentTimeMillis())) }
        mutateState(recordUndo = true) { st ->
            st.copy(history = st.history + (ymd to day.copy(aspek = newAspek, touched = true)))
        }
        showToast("✅ Nilai 4 Aspek tersimpan")
    }

    // ---------- Extra Setoran ----------
    fun upsertExtraSetoran(studentId: Long, surahNum: Int, surahName: String, rangeStr: String, status: String, catatan: String = "") {
        val ymd = _ui.value.activeDate
        mutateState(recordUndo = true) { st ->
            st.copy(students = st.students.map { s ->
                if (s.id != studentId) s else {
                    val list = s.extraSetoran.toMutableList()
                    val idx = list.indexOfFirst { it.tgl == ymd && it.surahNum == surahNum && it.rangeStr == rangeStr }
                    if (status.isBlank()) {
                        if (idx >= 0) list.removeAt(idx)
                    } else {
                        val item = ExtraSetoran(surahNum, surahName, rangeStr, status, ymd, catatan)
                        if (idx >= 0) list[idx] = item else list.add(item)
                    }
                    s.copy(extraSetoran = list)
                }
            })
        }
    }

    fun deleteExtraSetoran(studentId: Long, item: ExtraSetoran) {
        mutateState(recordUndo = true) { st ->
            st.copy(students = st.students.map { s ->
                if (s.id != studentId) s else s.copy(extraSetoran = s.extraSetoran - item)
            })
        }
    }

    fun clearExtraToday() {
        val ymd = _ui.value.activeDate
        val snap = _ui.value.state
        val updated = snap.copy(students = snap.students.map { s ->
            s.copy(extraSetoran = s.extraSetoran.filterNot { it.tgl == ymd })
        })
        updateState(updated, recordUndo = false, scheduleCloud = true)
        pushDestructiveUndo("Kosongkan Tabel Ekstra (${DateUtils.formatShort(ymd)})", snap)
        showToast("🗑️ Tabel ekstra tanggal ini dikosongkan (8 detik untuk Urungkan)")
    }

    fun saveEkstraPreset(name: String, blocks: List<EkstraPresetBlock>) {
        if (name.isBlank() || blocks.isEmpty()) return
        val preset = EkstraPreset(System.currentTimeMillis(), name.trim(), blocks)
        mutateState { st -> st.copy(ekstraPresets = st.ekstraPresets + preset) }
        showToast("⭐ Preset \"$name\" tersimpan!")
    }

    fun deleteEkstraPreset(id: Long) {
        mutateState { st -> st.copy(ekstraPresets = st.ekstraPresets.filterNot { it.id == id }) }
    }

    // ---------- Calendar & Two-Layer Holidays ----------
    fun deleteRecordedDate(ymd: String) {
        val snap = _ui.value.state
        val updatedHistory = snap.history - ymd
        val updatedStudents = snap.students.map { s ->
            s.copy(extraSetoran = s.extraSetoran.filterNot { it.tgl == ymd })
        }
        updateState(snap.copy(history = updatedHistory, students = updatedStudents), recordUndo = false, scheduleCloud = true)
        pushDestructiveUndo("Hapus Catatan ${DateUtils.formatShort(ymd)}", snap)
        showToast("🗑️ Catatan ${DateUtils.formatShort(ymd)} dihapus (8 detik untuk Urungkan)")
    }

    fun addGuruKalenderEntry(mulai: String, selesai: String, jenis: String, alasan: String) {
        val entry = KalenderEntry(
            id = "KL_${System.currentTimeMillis().toString(36)}",
            mulai = minOf(mulai, selesai),
            selesai = maxOf(mulai, selesai),
            jenis = jenis,
            alasan = alasan.trim()
        )
        mutateState { st ->
            st.copy(kalenderKelas = KalenderKelas(st.kalenderKelas.libur + entry))
        }
        showToast("📅 Penanda kalender kelas ditambahkan!")
    }

    fun deleteGuruKalenderEntry(id: String) {
        mutateState { st ->
            st.copy(kalenderKelas = KalenderKelas(st.kalenderKelas.libur.filterNot { it.id == id }))
        }
    }

    // ---------- Students & Surahs ----------
    fun addStudentsBulk(rawNames: String) {
        val names = rawNames.lines().map { it.trim() }.filter { it.isNotBlank() }
        if (names.isEmpty()) return
        val base = System.currentTimeMillis()
        mutateState { st ->
            st.copy(students = st.students + names.mapIndexed { i, n -> Student(id = base + i, name = n) })
        }
        showToast("✅ ${names.size} murid ditambahkan!")
    }

    fun updateStudent(student: Student) {
        mutateState { st ->
            st.copy(students = st.students.map { if (it.id == student.id) student else it })
        }
    }

    fun deleteStudent(id: Long) {
        mutateState { st ->
            st.copy(students = st.students.filterNot { it.id == id })
        }
    }

    fun moveStudent(index: Int, delta: Int) {
        val list = _ui.value.state.students.toMutableList()
        val target = index + delta
        if (index !in list.indices || target !in list.indices) return
        val item = list.removeAt(index)
        list.add(target, item)
        mutateState { it.copy(students = list) }
    }

    fun addSurahTarget(name: String, rangesRaw: String) {
        if (name.isBlank()) return
        val ranges = rangesRaw.split(",").map { it.trim() }.filter { it.isNotBlank() }
            .ifEmpty {
                val meta = ReferenceData.findSurahByName(name)
                listOf("1-${meta?.ayat ?: 10}")
            }
        val target = SurahTarget(id = "s_${System.currentTimeMillis().toString(36)}", name = name.trim(), ranges = ranges)
        mutateState { st -> st.copy(surahs = st.surahs + target) }
        viewModelScope.launch { prefetchTargetSurahs(_ui.value.state) }
        showToast("✅ Surah $name ditambahkan ke target!")
    }

    fun applyUmmiJuzTarget(juz: Int, selectedSurahs: Set<String>) {
        val blocks = UmmiData.UMMI_JUZ_DATA[juz].orEmpty().filter { it.name in selectedSurahs }
        if (blocks.isEmpty()) return
        val existingNames = _ui.value.state.surahs.map { it.name.lowercase() }.toSet()
        val toAdd = blocks.filter { it.name.lowercase() !in existingNames }.mapIndexed { i, b ->
            SurahTarget(id = "u_${juz}_${System.currentTimeMillis().toString(36)}_$i", name = b.name, ranges = b.ranges)
        }
        mutateState { st -> st.copy(surahs = st.surahs + toAdd) }
        viewModelScope.launch { prefetchTargetSurahs(_ui.value.state) }
        showToast("✅ ${toAdd.size} surah dari Juz $juz ditambahkan!")
    }

    fun deleteSurahTarget(id: String) {
        mutateState { st -> st.copy(surahs = st.surahs.filterNot { it.id == id }) }
    }

    fun archiveSemester(label: String) {
        val st = _ui.value.state
        val (ymd, marks) = JournalStats.latestMarks(st, _ui.value.activeDate)
        val entry = ArchiveEntry(
            id = "ARC_${System.currentTimeMillis().toString(36)}",
            label = label.ifBlank { "Semester ${DateUtils.formatShort(ymd)}" },
            archivedAt = DateUtils.formatIndo(DateUtils.todayYmd()),
            totalStudents = st.students.size,
            avgPct = JournalStats.classAvgPct(st, marks),
            mumtazCount = JournalStats.mumtazCount(st, marks),
            surahsSummary = st.surahs.joinToString(", ") { it.name }.take(80),
            snapshotDate = ymd
        )
        mutateState { it.copy(archives = listOf(entry) + it.archives) }
        showToast("📦 Arsip semester tersimpan!")
    }

    fun resetLocalData() {
        viewModelScope.launch {
            store.clearState()
            undoStack.clear()
            _ui.update {
                it.copy(
                    mode = AppMode.WELCOME,
                    state = JournalState(deviceId = store.deviceId),
                    localSavedState = null,
                    isPeerReadOnly = false,
                    undoStackSize = 0
                )
            }
            showToast("Data lokal telah dibersihkan.")
        }
    }

    // ---------- Cloud Sync, Meta, Version History ----------
    private fun scheduleCloudSync(snapshot: JournalState) {
        syncJob?.cancel()
        syncJob = viewModelScope.launch {
            delay(1800)
            pushToCloud(snapshot, force = false)
        }
    }

    fun pushToCloudManual() {
        if (_ui.value.isPeerReadOnly) {
            showToast("👁️ Mode Pantau tidak dapat mengirim perubahan ke Cloud.")
            return
        }
        val st = _ui.value.state
        if (st.syncId.isBlank()) {
            showToast("Kode Jurnal belum tersedia.")
            return
        }
        viewModelScope.launch { pushToCloud(st, force = true) }
    }

    private suspend fun pushToCloud(snapshot: JournalState, force: Boolean) {
        val encoded = store.exportStateJson(snapshot.copy(updatedAt = 0L))
        val hash = CloudWorkerClient.computeSyncHash(encoded)
        if (!force && hash == store.lastCloudHash) {
            _ui.update { it.copy(syncStatus = SyncStatus.ONLINE) }
            return
        }
        _ui.update { it.copy(syncStatus = SyncStatus.SYNCING) }
        try {
            cloud.saveJournal(snapshot.syncId, snapshot)
            store.lastCloudHash = hash
            updateLastSyncNow()
            _ui.update { it.copy(syncStatus = SyncStatus.ONLINE, lastSyncError = "") }
            maybeSaveVersionSlot(snapshot)
            if (force) showToast("☁️ Data berhasil dikirim ke Cloud!")
        } catch (e: Exception) {
            _ui.update { it.copy(syncStatus = SyncStatus.ERROR, lastSyncError = e.message.orEmpty()) }
            if (force) showToast("Gagal mengirim ke Cloud: ${e.message}")
        }
    }

    fun pullFromCloudManual() {
        if (_ui.value.isPeerReadOnly) {
            showToast("👁️ Mode Pantau tidak dapat menimpa data lokal.")
            return
        }
        val sid = _ui.value.state.syncId
        if (sid.isBlank()) return
        viewModelScope.launch {
            setLoading("Menarik data terbaru dari Cloud...")
            try {
                val remote = cloud.loadJournal(sid)
                if (remote != null) {
                    enterMainApp(remote)
                    if (remote.kodeLembaga.isNotBlank()) refreshLembagaMeta(remote.kodeLembaga)
                    updateLastSyncNow()
                    _ui.update { it.copy(syncStatus = SyncStatus.ONLINE) }
                    showToast("☁️ Data terbaru berhasil ditarik!")
                } else {
                    showToast("Data tidak ditemukan di Cloud.")
                }
            } catch (e: Exception) {
                showToast("Gagal menarik data: ${e.message}")
            } finally {
                setLoading(null)
            }
        }
    }

    private suspend fun refreshLembagaMeta(kode: String) {
        try {
            val remote = cloud.loadLembagaMeta(kode) ?: return
            store.saveMeta(kode, remote)
            _ui.update { it.copy(meta = remote) }
        } catch (_: Exception) {
        }
    }

    private suspend fun runDailyAutoBackupIfNeeded(st: JournalState) {
        val today = DateUtils.todayYmd()
        if (st.syncId.isBlank() || store.lastBackupYmd == today) return
        try {
            if (cloud.saveDailyBackup(st.syncId, today, st)) {
                store.lastBackupYmd = today
            }
        } catch (_: Exception) {
        }
    }

    private suspend fun maybeSaveVersionSlot(st: JournalState) {
        val now = System.currentTimeMillis()
        if (now - store.lastVersionSlotTs < 6L * 60 * 60 * 1000) return
        val slot = store.nextVersionSlot
        try {
            if (cloud.saveVersionSlot(st.syncId, slot, st)) {
                store.lastVersionSlotTs = now
                store.nextVersionSlot = slot + 1
            }
        } catch (_: Exception) {
        }
    }

    fun loadVersionSlots() {
        val sid = _ui.value.state.syncId
        if (sid.isBlank()) return
        viewModelScope.launch {
            _ui.update { it.copy(versionLoading = true) }
            val slots = try { cloud.loadVersionSlots(sid) } catch (_: Exception) { emptyList() }
            _ui.update { it.copy(versionSlots = slots, versionLoading = false) }
        }
    }

    fun restoreVersionSlot(slot: VersionSlotInfo) {
        updateState(slot.state.copy(setupDone = true), recordUndo = true, scheduleCloud = true)
        showToast("🔄 Versi slot #${slot.slot} dipulihkan!")
    }

    private fun updateLastSyncNow() {
        val str = SimpleDateFormat("dd/MM HH:mm", Locale.getDefault()).format(Date())
        store.lastSyncTime = str
        _ui.update { it.copy(lastSyncTime = str) }
    }

    // ---------- Mushaf & Audio ----------
    private suspend fun prefetchTargetSurahs(st: JournalState) {
        val nums = st.surahs.mapNotNull { ReferenceData.findSurahByName(it.name)?.n }.distinct()
        if (nums.isEmpty()) return
        var done = 0
        for (n in nums) {
            val cached = store.loadCachedSurah(n)
            if (cached == null) {
                try {
                    val fetched = cloud.fetchSurahFromQuranCloud(n)
                    store.saveCachedSurah(fetched)
                } catch (_: Exception) {
                }
            }
            done++
            _ui.update { it.copy(prefetchProgress = if (done < nums.size) "Mengunduh ayat ($done/${nums.size})..." else "") }
        }
    }

    fun openMushaf(req: MushafRequest) {
        stopAudio()
        _ui.update { it.copy(mushafRequest = req, mushafLoading = true, mushafError = "", mushafSurah = null) }
        viewModelScope.launch {
            val cached = store.loadCachedSurah(req.surahNum)
            if (cached != null) {
                _ui.update { it.copy(mushafSurah = cached, mushafLoading = false) }
                return@launch
            }
            try {
                val fetched = cloud.fetchSurahFromQuranCloud(req.surahNum)
                store.saveCachedSurah(fetched)
                _ui.update { it.copy(mushafSurah = fetched, mushafLoading = false) }
            } catch (e: Exception) {
                _ui.update { it.copy(mushafLoading = false, mushafError = e.message ?: "Gagal memuat ayat. Periksa internet.") }
            }
        }
    }

    fun closeMushaf() {
        stopAudio()
        _ui.update { it.copy(mushafRequest = null, mushafSurah = null, mushafError = "") }
    }

    fun playAyahAudio(globalNumber: Int) {
        if (_ui.value.playingAyahGlobal == globalNumber) {
            stopAudio()
            return
        }
        stopAudio()
        try {
            val mp = MediaPlayer().apply {
                setAudioAttributes(
                    AudioAttributes.Builder()
                        .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .build()
                )
                setDataSource(cloud.buildAudioUrl(globalNumber))
                setOnPreparedListener { it.start() }
                setOnCompletionListener { _ui.update { s -> s.copy(playingAyahGlobal = null) } }
                setOnErrorListener { _, _, _ ->
                    _ui.update { s -> s.copy(playingAyahGlobal = null) }
                    showToast("Audio murottal gagal diputar.")
                    true
                }
                prepareAsync()
            }
            mediaPlayer = mp
            _ui.update { it.copy(playingAyahGlobal = globalNumber) }
        } catch (_: Exception) {
            showToast("Tidak dapat memutar audio.")
        }
    }

    fun stopAudio() {
        try {
            mediaPlayer?.stop()
            mediaPlayer?.release()
        } catch (_: Exception) {
        }
        mediaPlayer = null
        _ui.update { it.copy(playingAyahGlobal = null) }
    }
}
