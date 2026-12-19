package com.example.jurnalhafalan.data.local

import android.content.Context
import com.example.jurnalhafalan.data.model.CachedSurah
import com.example.jurnalhafalan.data.model.JournalState
import com.example.jurnalhafalan.data.model.LembagaMeta
import com.example.jurnalhafalan.data.model.LocalMedia
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.io.File

class LocalStore(private val context: Context) {
    private val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
        coerceInputValues = true
    }

    private val prefs = context.getSharedPreferences("jurnal_hafalan_prefs", Context.MODE_PRIVATE)
    private val stateFile = File(context.filesDir, "journal_state.json")
    private val mediaFile = File(context.filesDir, "local_media.json")
    private val mushafDir = File(context.filesDir, "mushaf_cache").apply { mkdirs() }
    private val metaDir = File(context.filesDir, "meta_cache").apply { mkdirs() }

    private fun atomicWrite(target: File, content: String) {
        val tmp = File(target.parentFile, "${target.name}.tmp")
        tmp.writeText(content, Charsets.UTF_8)
        if (!tmp.renameTo(target)) {
            target.writeText(content, Charsets.UTF_8)
            tmp.delete()
        }
    }

    suspend fun loadState(): JournalState? = withContext(Dispatchers.IO) {
        if (!stateFile.exists()) return@withContext null
        try {
            json.decodeFromString<JournalState>(stateFile.readText(Charsets.UTF_8))
        } catch (_: Exception) {
            null
        }
    }

    suspend fun saveState(state: JournalState) = withContext(Dispatchers.IO) {
        atomicWrite(stateFile, json.encodeToString(state))
    }

    suspend fun clearState() = withContext(Dispatchers.IO) {
        if (stateFile.exists()) stateFile.delete()
        prefs.edit()
            .remove("last_cloud_hash")
            .remove("last_sync_time")
            .apply()
    }

    suspend fun loadMedia(): LocalMedia = withContext(Dispatchers.IO) {
        if (!mediaFile.exists()) return@withContext LocalMedia()
        try {
            json.decodeFromString<LocalMedia>(mediaFile.readText(Charsets.UTF_8))
        } catch (_: Exception) {
            LocalMedia()
        }
    }

    suspend fun saveMedia(media: LocalMedia) = withContext(Dispatchers.IO) {
        atomicWrite(mediaFile, json.encodeToString(media))
    }

    private fun safeChild(dir: File, name: String): File? {
        val cleanName = name.replace(Regex("[^a-zA-Z0-9._-]"), "_")
            .replace("..", "_")
            .trimStart('.')
        if (cleanName.isBlank()) return null
        val target = File(dir, cleanName)
        return try {
            val base = dir.canonicalPath + File.separator
            if (target.canonicalPath.startsWith(base)) target else null
        } catch (_: Exception) {
            null
        }
    }

    private fun sanitizeKode(raw: String): String =
        raw.trim().uppercase().replace(Regex("[^A-Z0-9_-]"), "").take(48)

    suspend fun loadCachedSurah(surahNum: Int): CachedSurah? = withContext(Dispatchers.IO) {
        if (surahNum !in 1..114) return@withContext null
        val f = safeChild(mushafDir, "surah_$surahNum.json") ?: return@withContext null
        if (!f.exists()) return@withContext null
        try {
            json.decodeFromString<CachedSurah>(f.readText(Charsets.UTF_8))
        } catch (_: Exception) {
            null
        }
    }

    suspend fun saveCachedSurah(surah: CachedSurah) = withContext(Dispatchers.IO) {
        if (surah.surahNum !in 1..114) return@withContext
        val f = safeChild(mushafDir, "surah_${surah.surahNum}.json") ?: return@withContext
        atomicWrite(f, json.encodeToString(surah))
    }

    suspend fun loadMeta(kodeLembaga: String): LembagaMeta? = withContext(Dispatchers.IO) {
        val clean = sanitizeKode(kodeLembaga)
        if (clean.isEmpty()) return@withContext null
        val f = safeChild(metaDir, "meta_$clean.json") ?: return@withContext null
        if (!f.exists()) return@withContext null
        try {
            json.decodeFromString<LembagaMeta>(f.readText(Charsets.UTF_8))
        } catch (_: Exception) {
            null
        }
    }

    suspend fun saveMeta(kodeLembaga: String, meta: LembagaMeta) = withContext(Dispatchers.IO) {
        val clean = sanitizeKode(kodeLembaga)
        if (clean.isEmpty()) return@withContext
        val f = safeChild(metaDir, "meta_$clean.json") ?: return@withContext
        atomicWrite(f, json.encodeToString(meta))
    }

    fun exportStateJson(state: JournalState): String =
        json.encodeToString(state)

    fun importStateJson(raw: String): JournalState =
        json.decodeFromString(raw)

    var lastCloudHash: String
        get() = prefs.getString("last_cloud_hash", "").orEmpty()
        set(value) = prefs.edit().putString("last_cloud_hash", value).apply()

    var lastSyncTime: String
        get() = prefs.getString("last_sync_time", "Belum pernah").orEmpty()
        set(value) = prefs.edit().putString("last_sync_time", value).apply()

    var lastBackupYmd: String
        get() = prefs.getString("last_backup_ymd", "").orEmpty()
        set(value) = prefs.edit().putString("last_backup_ymd", value).apply()

    var lastVersionSlotTs: Long
        get() = prefs.getLong("last_version_slot_ts", 0L)
        set(value) = prefs.edit().putLong("last_version_slot_ts", value).apply()

    var nextVersionSlot: Int
        get() = prefs.getInt("next_version_slot", 1).coerceIn(1, 5)
        set(value) = prefs.edit().putInt("next_version_slot", ((value - 1) % 5) + 1).apply()

    var deviceId: String
        get() {
            var id = prefs.getString("device_id", null)
            if (id.isNullOrBlank()) {
                id = "AND_${java.util.UUID.randomUUID().toString().take(8)}_${System.currentTimeMillis().toString(36)}"
                prefs.edit().putString("device_id", id).apply()
            }
            return id
        }
        set(value) = prefs.edit().putString("device_id", value).apply()
}
