package com.example.jurnalhafalan.data.remote

import com.example.jurnalhafalan.data.model.CachedAyah
import com.example.jurnalhafalan.data.model.CachedSurah
import com.example.jurnalhafalan.data.model.JournalState
import com.example.jurnalhafalan.data.model.LembagaMeta
import com.example.jurnalhafalan.data.model.PimpinanAccount
import com.example.jurnalhafalan.data.model.VersionSlotInfo
import com.example.jurnalhafalan.data.reference.ReferenceData
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.decodeFromJsonElement
import kotlinx.serialization.json.encodeToJsonElement
import kotlinx.serialization.json.intOrNull
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import kotlinx.serialization.json.longOrNull
import kotlinx.serialization.json.put
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import java.io.IOException
import java.util.concurrent.TimeUnit

data class PimpinanLoginResult(
    val account: PimpinanAccount,
    val classes: List<JournalState>
)

class CloudWorkerClient {
    val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
        coerceInputValues = true
    }

    private val client = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(25, TimeUnit.SECONDS)
        .writeTimeout(25, TimeUnit.SECONDS)
        .build()

    private val mediaType = "application/json; charset=utf-8".toMediaType()

    private fun isJournalRowId(syncId: String): Boolean {
        val up = syncId.uppercase()
        return !up.startsWith("LEMBAGA_META_") &&
            !up.startsWith("DAFTAR_") &&
            !up.startsWith("VERSI_") &&
            !up.startsWith("BACKUP_")
    }

    suspend fun workerCall(payload: JsonObject): JsonObject = withContext(Dispatchers.IO) {
        val bodyStr = payload.toString()
        val request = Request.Builder()
            .url(ReferenceData.CLOUD_API_URL)
            .post(bodyStr.toRequestBody(mediaType))
            .header("Content-Type", "application/json")
            .build()

        client.newCall(request).execute().use { resp ->
            val raw = resp.body?.string().orEmpty()
            val parsed = try {
                json.parseToJsonElement(raw).jsonObject
            } catch (_: Exception) {
                buildJsonObject { put("ok", false); put("error", "Respons server tidak valid (${resp.code})") }
            }
            if (!resp.isSuccessful) {
                val msg = parsed["error"]?.jsonPrimitive?.contentOrNull
                    ?: parsed["message"]?.jsonPrimitive?.contentOrNull
                    ?: "HTTP ${resp.code}"
                throw IOException(msg)
            }
            parsed
        }
    }

    suspend fun saveJournal(
        syncId: String,
        state: JournalState,
        allowPeerOverride: Boolean? = null
    ): Boolean {
        val cleanId = syncId.trim().uppercase()
        if (cleanId.isEmpty()) return false
        val stateJson = json.encodeToJsonElement(state)
        val body = buildJsonObject {
            put("action", "save")
            put("syncId", cleanId)
            put("kodeLembaga", state.kodeLembaga.trim().uppercase())
            put("kelas", state.kelas)
            put("guru", state.guru)
            put("sekolah", state.sekolah)
            put("allowPeer", allowPeerOverride ?: state.allowPeerView)
            put("state", stateJson)
        }
        val res = workerCall(body)
        return res["ok"]?.jsonPrimitive?.contentOrNull == "true" || res.containsKey("syncId")
    }

    suspend fun saveRawJson(syncId: String, kodeLembaga: String, rawObj: JsonElement, allowPeer: Boolean = false): Boolean {
        val cleanId = syncId.trim().uppercase()
        if (cleanId.isEmpty()) return false
        val body = buildJsonObject {
            put("action", "save")
            put("syncId", cleanId)
            put("kodeLembaga", kodeLembaga.trim().uppercase())
            put("kelas", "")
            put("guru", "")
            put("sekolah", "")
            put("allowPeer", allowPeer)
            put("state", rawObj)
        }
        val res = workerCall(body)
        return res["ok"]?.jsonPrimitive?.contentOrNull == "true" || res.containsKey("syncId")
    }

    suspend fun loadJournal(syncId: String): JournalState? {
        val cleanId = syncId.trim().uppercase()
        if (cleanId.isEmpty()) return null
        val res = try {
            workerCall(buildJsonObject {
                put("action", "load")
                put("syncId", cleanId)
            })
        } catch (e: IOException) {
            if (e.message?.contains("404") == true || e.message?.contains("tidak ditemukan", true) == true) {
                return null
            }
            throw e
        }
        val stateEl = res["state"] ?: return null
        if (stateEl !is JsonObject) return null
        val loaded = json.decodeFromJsonElement<JournalState>(stateEl)
        val serverUpdatedAt = res["updatedAt"]?.jsonPrimitive?.longOrNull ?: loaded.updatedAt
        return loaded.copy(updatedAt = maxOf(loaded.updatedAt, serverUpdatedAt))
    }

    suspend fun loadRawState(syncId: String): JsonObject? {
        val cleanId = syncId.trim().uppercase()
        if (cleanId.isEmpty()) return null
        val res = try {
            workerCall(buildJsonObject {
                put("action", "load")
                put("syncId", cleanId)
            })
        } catch (_: Exception) {
            return null
        }
        return res["state"] as? JsonObject
    }

    suspend fun loadLembagaMeta(kodeLembaga: String): LembagaMeta? {
        val clean = kodeLembaga.trim().uppercase()
        if (clean.isEmpty()) return null
        val obj = loadRawState("LEMBAGA_META_$clean") ?: return null
        return try {
            json.decodeFromJsonElement<LembagaMeta>(obj)
        } catch (_: Exception) {
            null
        }
    }

    suspend fun saveLembagaMeta(kodeLembaga: String, meta: LembagaMeta): Boolean {
        val clean = kodeLembaga.trim().uppercase()
        if (clean.isEmpty()) return false
        val el = json.encodeToJsonElement(meta.copy(kodeLembaga = clean))
        return saveRawJson("LEMBAGA_META_$clean", clean, el, allowPeer = false)
    }

    suspend fun listPeerClasses(kodeLembaga: String): List<JournalState> {
        val clean = kodeLembaga.trim().uppercase()
        if (clean.isEmpty()) return emptyList()
        val res = workerCall(buildJsonObject {
            put("action", "peer_list")
            put("kodeLembaga", clean)
        })
        val peers = res["peers"]?.jsonArray ?: return emptyList()
        val out = mutableListOf<JournalState>()
        for (item in peers) {
            val obj = item as? JsonObject ?: continue
            val sid = obj["syncId"]?.jsonPrimitive?.contentOrNull?.trim().orEmpty()
            if (sid.isEmpty() || !isJournalRowId(sid)) continue
            val inlineState = obj["state"] as? JsonObject
            val parsed = if (inlineState != null) {
                try { json.decodeFromJsonElement<JournalState>(inlineState) } catch (_: Exception) { null }
            } else {
                try { loadJournal(sid) } catch (_: Exception) { null }
            }
            if (parsed != null && parsed.setupDone) {
                // Scrub sensitive PINs in read-only peer listings
                out.add(parsed.copy(pin = "", lembagaPin = ""))
            }
        }
        return out
    }

    suspend fun registerPimpinan(
        nama: String,
        jabatan: String,
        sekolah: String,
        kodeLembaga: String,
        pin: String
    ): Boolean {
        return try {
            val res = workerCall(buildJsonObject {
                put("action", "register_pimpinan")
                put("nama", nama)
                put("jabatan", jabatan)
                put("sekolah", sekolah)
                put("kodeLembaga", kodeLembaga.trim().uppercase())
                put("pin", pin)
            })
            res["ok"]?.jsonPrimitive?.contentOrNull == "true"
        } catch (e: IOException) {
            // 409 already registered is considered success
            e.message?.contains("409") == true || e.message?.contains("sudah", true) == true
        }
    }

    suspend fun loginPimpinan(kodeLembaga: String, pin: String): PimpinanLoginResult {
        val clean = kodeLembaga.trim().uppercase()
        val res = workerCall(buildJsonObject {
            put("action", "login_pimpinan")
            put("kodeLembaga", clean)
            put("pin", pin)
        })
        val accObj = res["account"] as? JsonObject
        val account = PimpinanAccount(
            id = accObj?.get("id")?.jsonPrimitive?.contentOrNull ?: "PIM_NATIVE",
            name = accObj?.get("nama")?.jsonPrimitive?.contentOrNull ?: "Pimpinan Lembaga",
            role = accObj?.get("jabatan")?.jsonPrimitive?.contentOrNull ?: "Kepala Madrasah / Mudir",
            pin = pin,
            avatar = ReferenceData.AVATAR_GURU_DEFAULT,
            lastActiveAt = System.currentTimeMillis(),
            active = true
        )
        val classesArr = res["classes"]?.jsonArray
        val classes = mutableListOf<JournalState>()
        if (classesArr != null) {
            for (el in classesArr) {
                val obj = el as? JsonObject ?: continue
                val sid = obj["syncId"]?.jsonPrimitive?.contentOrNull.orEmpty()
                if (sid.isNotEmpty() && !isJournalRowId(sid)) continue
                val stEl = obj["state"] as? JsonObject ?: continue
                try {
                    val parsed = json.decodeFromJsonElement<JournalState>(stEl)
                    val srvTs = obj["updatedAt"]?.jsonPrimitive?.longOrNull ?: parsed.updatedAt
                    // Do not keep teacher PINs in pimpinan dashboard class list memory
                    classes.add(parsed.copy(updatedAt = maxOf(parsed.updatedAt, srvTs), pin = "", lembagaPin = ""))
                } catch (_: Exception) {
                }
            }
        }
        return PimpinanLoginResult(account, classes)
    }

    suspend fun saveTtdKepsekCentral(kodeLembaga: String, pin: String, ttdKepsek: String): Boolean {
        val res = workerCall(buildJsonObject {
            put("action", "save_ttd_kepsek")
            put("kodeLembaga", kodeLembaga.trim().uppercase())
            put("pin", pin)
            put("ttdKepsek", ttdKepsek)
        })
        return res["ok"]?.jsonPrimitive?.contentOrNull == "true"
    }

    suspend fun saveVersionSlot(syncId: String, slot: Int, state: JournalState): Boolean {
        val key = "VERSI_${syncId.trim().uppercase()}_$slot"
        val stEl = json.encodeToJsonElement(state.copy(updatedAt = System.currentTimeMillis()))
        return saveRawJson(key, state.kodeLembaga, stEl, allowPeer = false)
    }

    suspend fun loadVersionSlots(syncId: String): List<VersionSlotInfo> {
        val base = syncId.trim().uppercase()
        val list = mutableListOf<VersionSlotInfo>()
        for (slot in 1..5) {
            val key = "VERSI_${base}_$slot"
            val obj = loadRawState(key) ?: continue
            try {
                val st = json.decodeFromJsonElement<JournalState>(obj)
                if (st.setupDone || st.students.isNotEmpty()) {
                    list.add(
                        VersionSlotInfo(
                            slot = slot,
                            syncKey = key,
                            updatedAt = st.updatedAt,
                            studentCount = st.students.size,
                            dateCount = st.history.size,
                            state = st
                        )
                    )
                }
            } catch (_: Exception) {
            }
        }
        return list.sortedByDescending { it.updatedAt }
    }

    suspend fun saveDailyBackup(syncId: String, ymd: String, state: JournalState): Boolean {
        val key = "BACKUP_${syncId.trim().uppercase()}_${ymd.replace("-", "")}"
        val stEl = json.encodeToJsonElement(state)
        return saveRawJson(key, state.kodeLembaga, stEl, allowPeer = false)
    }

    suspend fun fetchSurahFromQuranCloud(surahNum: Int): CachedSurah = withContext(Dispatchers.IO) {
        if (surahNum !in 1..114) throw IOException("Nomor surah tidak valid ($surahNum)")
        val url = "https://api.alquran.cloud/v1/surah/$surahNum/editions/quran-uthmani,id.indonesian"
        val request = Request.Builder().url(url).get().build()
        client.newCall(request).execute().use { resp ->
            if (!resp.isSuccessful) throw IOException("Gagal mengunduh surah ($surahNum): HTTP ${resp.code}")
            val raw = resp.body?.string().orEmpty()
            val root = json.parseToJsonElement(raw).jsonObject
            val dataArr = root["data"]?.jsonArray ?: throw IOException("Format API Al-Qur'an tidak sesuai")
            val arabEd = dataArr.getOrNull(0)?.jsonObject ?: throw IOException("Teks Arab tidak tersedia")
            val indoEd = dataArr.getOrNull(1)?.jsonObject
            val arabAyahs = arabEd["ayahs"]?.jsonArray ?: throw IOException("Daftar ayat kosong")
            val indoAyahs = indoEd?.get("ayahs")?.jsonArray
            val name = ReferenceData.SURAH_META.find { it.n == surahNum }?.name
                ?: arabEd["englishName"]?.jsonPrimitive?.contentOrNull
                ?: "Surah $surahNum"

            val ayahs = arabAyahs.mapIndexed { idx, el ->
                val ao = el.jsonObject
                val io = indoAyahs?.getOrNull(idx)?.jsonObject
                CachedAyah(
                    numberInSurah = ao["numberInSurah"]?.jsonPrimitive?.intOrNull ?: (idx + 1),
                    globalNumber = ao["number"]?.jsonPrimitive?.intOrNull ?: 1,
                    textArab = ao["text"]?.jsonPrimitive?.contentOrNull.orEmpty(),
                    textIndo = io?.get("text")?.jsonPrimitive?.contentOrNull.orEmpty()
                )
            }
            CachedSurah(surahNum = surahNum, name = name, ayahs = ayahs)
        }
    }

    fun buildAudioUrl(globalAyahNum: Int): String =
        "https://cdn.islamic.network/quran/audio/128/ar.alafasy/${globalAyahNum.coerceIn(1, 6236)}.mp3"

    companion object {
        /** Simple deterministic fast hash (matching cyrb53 spirit) for smart sync skip. */
        fun computeSyncHash(text: String): String {
            var h1 = 0xdeadbeef.toInt()
            var h2 = 0x41c6ce57.toInt()
            for (ch in text) {
                val c = ch.code
                h1 = (h1 xor c) * 2654435761L.toInt()
                h2 = (h2 xor c) * 1597334677L.toInt()
            }
            h1 = ((h1 xor (h1 ushr 16)) * 2246822507L.toInt()) xor ((h2 xor (h2 ushr 13)) * 3266489909L.toInt())
            h2 = ((h2 xor (h2 ushr 16)) * 2246822507L.toInt()) xor ((h1 xor (h1 ushr 13)) * 3266489909L.toInt())
            return "${h2.toUInt().toString(16)}${h1.toUInt().toString(16)}"
        }

        fun stripBase64DataUrl(dataUrl: String): String =
            if (dataUrl.contains("base64,")) dataUrl.substringAfter("base64,") else dataUrl

        fun JsonObject.str(key: String): String =
            (this[key] as? JsonPrimitive)?.contentOrNull.orEmpty()
    }
}
