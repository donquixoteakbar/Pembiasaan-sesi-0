package com.example.jurnalhafalan.data.util

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import android.graphics.pdf.PdfDocument
import android.net.Uri
import android.util.Base64
import androidx.core.content.FileProvider
import com.example.jurnalhafalan.data.model.JournalState
import com.example.jurnalhafalan.data.model.LocalMedia
import com.example.jurnalhafalan.data.model.Student
import com.example.jurnalhafalan.data.reference.ReferenceData
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileOutputStream
import kotlin.math.max
import kotlin.math.min

object ImageAndExportUtils {

    fun decodeBase64ToBitmap(dataUrlOrRaw: String?): Bitmap? {
        if (dataUrlOrRaw.isNullOrBlank()) return null
        return try {
            val raw = if (dataUrlOrRaw.contains("base64,")) dataUrlOrRaw.substringAfter("base64,") else dataUrlOrRaw
            val bytes = Base64.decode(raw, Base64.DEFAULT)
            BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
        } catch (_: Exception) {
            null
        }
    }

    fun bitmapToDataUrl(bmp: Bitmap, png: Boolean = false, quality: Int = 82): String {
        val baos = ByteArrayOutputStream()
        val fmt = if (png) Bitmap.CompressFormat.PNG else Bitmap.CompressFormat.JPEG
        bmp.compress(fmt, quality, baos)
        val mime = if (png) "image/png" else "image/jpeg"
        return "data:$mime;base64,${Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP)}"
    }

    fun cropSquareAndResize(src: Bitmap, maxDim: Int): Bitmap {
        val size = min(src.width, src.height)
        val x = (src.width - size) / 2
        val y = (src.height - size) / 2
        val sq = Bitmap.createBitmap(src, x, y, size, size)
        return if (size > maxDim) Bitmap.createScaledBitmap(sq, maxDim, maxDim, true) else sq
    }

    fun resizeKeepAspect(src: Bitmap, maxDim: Int): Bitmap {
        val w = src.width
        val h = src.height
        if (w <= maxDim && h <= maxDim) return src
        val ratio = if (w > h) maxDim.toFloat() / w else maxDim.toFloat() / h
        return Bitmap.createScaledBitmap(src, max(1, (w * ratio).toInt()), max(1, (h * ratio).toInt()), true)
    }

    /** Removes bright white paper background from uploaded signature photo. */
    fun processSignaturePhotoToTransparent(src: Bitmap): Bitmap {
        val resized = resizeKeepAspect(src, 360)
        val out = Bitmap.createBitmap(resized.width, resized.height, Bitmap.Config.ARGB_8888)
        for (y in 0 until resized.height) {
            for (x in 0 until resized.width) {
                val px = resized.getPixel(x, y)
                val r = Color.red(px)
                val g = Color.green(px)
                val b = Color.blue(px)
                val lum = 0.299 * r + 0.587 * g + 0.114 * b
                if (lum > 185) {
                    out.setPixel(x, y, Color.TRANSPARENT)
                } else {
                    out.setPixel(
                        x, y, Color.argb(
                            255,
                            max(0, r - 35),
                            max(0, g - 35),
                            max(0, b - 35)
                        )
                    )
                }
            }
        }
        return out
    }

    /** Deterministic pseudo-QR visual matrix for validation code stamping on certificates/reports. */
    fun drawDeterministicQr(canvas: Canvas, text: String, left: Float, top: Float, size: Float) {
        val grid = 21
        val cell = size / grid
        val bgPaint = Paint().apply { color = Color.WHITE; style = Paint.Style.FILL }
        val fgPaint = Paint().apply { color = Color.parseColor("#0F172A"); style = Paint.Style.FILL }
        canvas.drawRect(left - 4f, top - 4f, left + size + 4f, top + size + 4f, bgPaint)

        fun drawFinder(gx: Int, gy: Int) {
            for (dy in 0..6) for (dx in 0..6) {
                val border = dx == 0 || dx == 6 || dy == 0 || dy == 6
                val center = dx in 2..4 && dy in 2..4
                if (border || center) {
                    canvas.drawRect(
                        left + (gx + dx) * cell,
                        top + (gy + dy) * cell,
                        left + (gx + dx + 1) * cell,
                        top + (gy + dy + 1) * cell,
                        fgPaint
                    )
                }
            }
        }
        drawFinder(0, 0)
        drawFinder(grid - 7, 0)
        drawFinder(0, grid - 7)

        var seed = text.hashCode()
        for (y in 0 until grid) {
            for (x in 0 until grid) {
                val inTopLeft = x < 8 && y < 8
                val inTopRight = x >= grid - 8 && y < 8
                val inBottomLeft = x < 8 && y >= grid - 8
                if (inTopLeft || inTopRight || inBottomLeft) continue
                seed = seed * 1103515245 + 12345 + (x * 31 + y * 17)
                if ((seed ushr 16) and 1 == 1) {
                    canvas.drawRect(
                        left + x * cell,
                        top + y * cell,
                        left + (x + 1) * cell,
                        top + (y + 1) * cell,
                        fgPaint
                    )
                }
            }
        }
    }

    fun generateReportBitmap(
        state: JournalState,
        media: LocalMedia,
        activeDate: String,
        primaryHex: String = state.customPrimary.ifBlank { "#0284c7" }
    ): Bitmap {
        val cols = JournalStats.getAllCols(state)
        val marks = state.history[activeDate]?.marks.orEmpty()
        val colW = 46
        val nameW = 240
        val noW = 44
        val pctW = 80
        val tableW = max(920, noW + nameW + cols.size * colW + pctW + 48)
        val rowH = 38
        val kopH = 160
        val headerH = 68
        val footerH = 190
        val totalH = max(720, kopH + headerH + max(1, state.students.size) * rowH + footerH + 40)

        val bmp = Bitmap.createBitmap(tableW, totalH, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        canvas.drawColor(Color.WHITE)

        val primColor = try { Color.parseColor(primaryHex) } catch (_: Exception) { Color.parseColor("#0284C7") }
        val paint = Paint(Paint.ANTI_ALIAS_FLAG)

        // KOP Header
        paint.color = primColor
        canvas.drawRect(0f, 0f, tableW.toFloat(), 12f, paint)

        val logoBmp = decodeBase64ToBitmap(media.logo.ifBlank { state.customMediaSync.logo })
        if (logoBmp != null) {
            val dest = RectF(28f, 34f, 108f, 114f)
            canvas.drawBitmap(logoBmp, null, dest, paint)
        }

        val infoKelas = ReferenceData.parseKelasInfo(state.kelas)
        paint.color = primColor
        paint.typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
        paint.textSize = 26f
        canvas.drawText(state.sekolah.ifBlank { "Madrasah / Sekolah" }.uppercase(), 128f, 62f, paint)
        paint.color = Color.parseColor("#334155")
        paint.typeface = Typeface.DEFAULT
        paint.textSize = 15f
        canvas.drawText(state.alamat.ifBlank { "Laporan Jurnal Hafalan Al-Qur'an Pro v${ReferenceData.APP_VERSION}" }, 128f, 86f, paint)
        canvas.drawText("Kelas: ${infoKelas.shortLabel} (${infoKelas.legacyLabel})  •  Guru: ${state.guru}  •  Tanggal: ${DateUtils.formatIndo(activeDate)}", 128f, 112f, paint)

        paint.color = primColor
        paint.strokeWidth = 3f
        canvas.drawLine(24f, 134f, (tableW - 24).toFloat(), 134f, paint)

        // Table Header
        val tblTop = kopH.toFloat()
        val xStart = 24f
        paint.color = Color.parseColor("#E0F2FE")
        canvas.drawRect(xStart, tblTop, xStart + noW + nameW + cols.size * colW + pctW, tblTop + headerH, paint)

        paint.color = Color.parseColor("#0F172A")
        paint.style = Paint.Style.STROKE
        paint.strokeWidth = 1.2f
        canvas.drawRect(xStart, tblTop, xStart + noW + nameW + cols.size * colW + pctW, tblTop + headerH, paint)

        paint.style = Paint.Style.FILL
        paint.typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
        paint.textSize = 14f
        paint.textAlign = Paint.Align.CENTER
        canvas.drawText("No", xStart + noW / 2f, tblTop + 40f, paint)
        paint.textAlign = Paint.Align.LEFT
        canvas.drawText("Nama Murid", xStart + noW + 10f, tblTop + 40f, paint)

        // Group surah columns
        var cx = xStart + noW + nameW
        state.surahs.forEach { s ->
            val groupW = max(1, s.ranges.size) * colW.toFloat()
            paint.color = Color.parseColor("#075985")
            paint.textAlign = Paint.Align.CENTER
            paint.textSize = 12f
            canvas.drawText(s.name.take(14), cx + groupW / 2f, tblTop + 22f, paint)
            s.ranges.forEachIndexed { rIdx, r ->
                paint.color = Color.parseColor("#F1F5F9")
                paint.style = Paint.Style.FILL
                canvas.drawRect(cx + rIdx * colW, tblTop + 34f, cx + (rIdx + 1) * colW, tblTop + headerH, paint)
                paint.color = Color.parseColor("#334155")
                paint.textSize = 11f
                canvas.drawText(r, cx + rIdx * colW + colW / 2f, tblTop + 56f, paint)
                paint.style = Paint.Style.STROKE
                paint.color = Color.parseColor("#CBD5E1")
                canvas.drawRect(cx + rIdx * colW, tblTop + 34f, cx + (rIdx + 1) * colW, tblTop + headerH, paint)
                paint.style = Paint.Style.FILL
            }
            cx += groupW
        }
        paint.color = Color.parseColor("#0F172A")
        paint.textAlign = Paint.Align.CENTER
        paint.textSize = 13f
        canvas.drawText("%", cx + pctW / 2f, tblTop + 40f, paint)

        // Rows
        var ry = tblTop + headerH
        state.students.forEachIndexed { idx, st ->
            val pct = JournalStats.studentPct(state, st.id, marks)
            val isMumtaz = cols.isNotEmpty() && pct == 100
            paint.color = if (isMumtaz) Color.parseColor("#FEF9C3") else if (idx % 2 == 0) Color.WHITE else Color.parseColor("#F8FAFC")
            paint.style = Paint.Style.FILL
            canvas.drawRect(xStart, ry, xStart + noW + nameW + cols.size * colW + pctW, ry + rowH, paint)

            paint.color = Color.parseColor("#0F172A")
            paint.typeface = Typeface.DEFAULT
            paint.textSize = 13f
            paint.textAlign = Paint.Align.CENTER
            canvas.drawText("${idx + 1}", xStart + noW / 2f, ry + 24f, paint)

            paint.textAlign = Paint.Align.LEFT
            paint.typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            val displayName = if (isMumtaz) "${st.name} ★" else st.name
            canvas.drawText(displayName.take(28), xStart + noW + 8f, ry + 24f, paint)

            var cellX = xStart + noW + nameW
            cols.forEach { col ->
                val v = marks[JournalStats.cellKey(st.id, col.surah.id, col.rIdx)].orEmpty()
                val bg = when (v) {
                    "good" -> Color.parseColor("#DCFCE7")
                    "mid" -> Color.parseColor("#DBEAFE")
                    "bad" -> Color.parseColor("#FEE2E2")
                    "note" -> Color.parseColor("#F1F5F9")
                    else -> Color.TRANSPARENT
                }
                val ink = when (v) {
                    "good" -> Color.parseColor("#15803D")
                    "mid" -> Color.parseColor("#1D4ED8")
                    "bad" -> Color.parseColor("#B91C1C")
                    "note" -> Color.parseColor("#64748B")
                    else -> Color.parseColor("#CBD5E1")
                }
                if (bg != Color.TRANSPARENT) {
                    paint.color = bg
                    paint.style = Paint.Style.FILL
                    canvas.drawRect(cellX + 2f, ry + 2f, cellX + colW - 2f, ry + rowH - 2f, paint)
                }
                paint.color = ink
                paint.textAlign = Paint.Align.CENTER
                paint.textSize = 14f
                canvas.drawText(JournalStats.markSymbol(v), cellX + colW / 2f, ry + 24f, paint)
                paint.style = Paint.Style.STROKE
                paint.color = Color.parseColor("#E2E8F0")
                canvas.drawRect(cellX, ry, cellX + colW, ry + rowH, paint)
                paint.style = Paint.Style.FILL
                cellX += colW
            }

            paint.color = if (isMumtaz) Color.parseColor("#B45309") else primColor
            paint.textAlign = Paint.Align.CENTER
            paint.typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            paint.textSize = 13f
            canvas.drawText("$pct%", cellX + pctW / 2f, ry + 24f, paint)

            paint.style = Paint.Style.STROKE
            paint.color = Color.parseColor("#CBD5E1")
            canvas.drawRect(xStart, ry, xStart + noW + nameW + cols.size * colW + pctW, ry + rowH, paint)
            paint.style = Paint.Style.FILL
            ry += rowH
        }

        // Footer: Legend + Signatures + QR
        val footY = ry + 28f
        paint.textAlign = Paint.Align.LEFT
        paint.color = Color.parseColor("#475569")
        paint.typeface = Typeface.DEFAULT
        paint.textSize = 12f
        canvas.drawText(
            "Keterangan: ✓ = ${state.legend.good}   •   B = ${state.legend.mid}   •   -b = ${state.legend.bad}   •   ✕ = ${state.legend.note}",
            xStart, footY, paint
        )

        val qrVal = "JURNAL:${state.syncId}:${activeDate}"
        drawDeterministicQr(canvas, qrVal, xStart, footY + 20f, 84f)
        paint.textSize = 11f
        canvas.drawText("Kode Validasi: ${state.syncId}", xStart, footY + 122f, paint)

        val ttdKepsek = decodeBase64ToBitmap(media.ttdKepsek.ifBlank { state.customMediaSync.ttdKepsek })
        val ttdGuru = decodeBase64ToBitmap(media.ttdGuru.ifBlank { state.customMediaSync.ttdGuru })
        val leftSigX = tableW - 420f
        val rightSigX = tableW - 210f
        paint.textAlign = Paint.Align.CENTER
        paint.color = Color.parseColor("#0F172A")
        paint.textSize = 13f
        canvas.drawText("Mengetahui, Kepala Madrasah", leftSigX + 75f, footY + 26f, paint)
        if (ttdKepsek != null) canvas.drawBitmap(ttdKepsek, null, RectF(leftSigX + 10f, footY + 36f, leftSigX + 140f, footY + 96f), paint)
        paint.typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
        canvas.drawText(state.kepsek.ifBlank { "___________________" }, leftSigX + 75f, footY + 114f, paint)

        paint.typeface = Typeface.DEFAULT
        canvas.drawText("${state.kota.ifBlank { "Kota" }}, ${DateUtils.formatIndo(activeDate)}", rightSigX + 75f, footY + 10f, paint)
        canvas.drawText("Guru Pembimbing", rightSigX + 75f, footY + 26f, paint)
        if (ttdGuru != null) canvas.drawBitmap(ttdGuru, null, RectF(rightSigX + 10f, footY + 36f, rightSigX + 140f, footY + 96f), paint)
        paint.typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
        canvas.drawText(state.guru.ifBlank { "___________________" }, rightSigX + 75f, footY + 114f, paint)

        return bmp
    }

    fun generateCertificateBitmap(
        state: JournalState,
        media: LocalMedia,
        student: Student,
        activeDate: String
    ): Bitmap {
        val w = 1280
        val h = 900
        val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        canvas.drawColor(Color.parseColor("#FFFDF5"))

        val goldPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#D97706")
            style = Paint.Style.STROKE
            strokeWidth = 14f
        }
        canvas.drawRect(24f, 24f, w - 24f, h - 24f, goldPaint)
        goldPaint.strokeWidth = 3f
        goldPaint.color = Color.parseColor("#B45309")
        canvas.drawRect(44f, 44f, w - 44f, h - 44f, goldPaint)

        val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply { textAlign = Paint.Align.CENTER }
        val logo = decodeBase64ToBitmap(media.logo.ifBlank { state.customMediaSync.logo })
        if (logo != null) {
            canvas.drawBitmap(logo, null, RectF(w / 2f - 46f, 70f, w / 2f + 46f, 162f), paint)
        }

        paint.color = Color.parseColor("#0F172A")
        paint.typeface = Typeface.create(Typeface.SERIF, Typeface.BOLD)
        paint.textSize = 26f
        canvas.drawText(state.sekolah.ifBlank { "MADRASAH / SEKOLAH" }.uppercase(), w / 2f, 206f, paint)

        paint.color = Color.parseColor("#B45309")
        paint.textSize = 54f
        canvas.drawText("PIAGAM PENGHARGAAN", w / 2f, 290f, paint)

        paint.color = Color.parseColor("#475569")
        paint.typeface = Typeface.create(Typeface.DEFAULT, Typeface.NORMAL)
        paint.textSize = 22f
        canvas.drawText("Dengan bangga diberikan kepada:", w / 2f, 344f, paint)

        paint.color = Color.parseColor("#0369A1")
        paint.typeface = Typeface.create(Typeface.SERIF, Typeface.BOLD)
        paint.textSize = 48f
        canvas.drawText(student.name, w / 2f, 422f, paint)

        val marks = state.history[activeDate]?.marks.orEmpty()
        val pct = JournalStats.studentPct(state, student.id, marks)
        val surahDone = JournalStats.completedSurahNames(state, student.id, marks)
        val infoKelas = ReferenceData.parseKelasInfo(state.kelas)

        paint.color = Color.parseColor("#1E293B")
        paint.typeface = Typeface.DEFAULT
        paint.textSize = 22f
        canvas.drawText("Kelas ${infoKelas.shortLabel} (${infoKelas.legacyLabel}) — Predikat: ${if (pct >= 100) "MUMTAZ (100%)" else if (pct >= 75) "MUTQIN ($pct%)" else "$pct%"}", w / 2f, 476f, paint)
        canvas.drawText("Atas ketekunan menyelesaikan target hafalan Al-Qur'an", w / 2f, 520f, paint)
        if (surahDone.isNotEmpty()) {
            paint.color = Color.parseColor("#0F766E")
            paint.typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            paint.textSize = 18f
            canvas.drawText("Surah Tuntas: ${surahDone.joinToString(", ").take(72)}", w / 2f, 560f, paint)
        }

        drawDeterministicQr(canvas, "PIAGAM:${state.syncId}:${student.id}:$activeDate", w / 2f - 48f, 610f, 96f)

        val ttdKepsek = decodeBase64ToBitmap(media.ttdKepsek.ifBlank { state.customMediaSync.ttdKepsek })
        val ttdGuru = decodeBase64ToBitmap(media.ttdGuru.ifBlank { state.customMediaSync.ttdGuru })
        paint.color = Color.parseColor("#0F172A")
        paint.typeface = Typeface.DEFAULT
        paint.textSize = 19f
        canvas.drawText("Kepala Madrasah", 260f, 646f, paint)
        if (ttdKepsek != null) canvas.drawBitmap(ttdKepsek, null, RectF(180f, 660f, 340f, 738f), paint)
        paint.typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
        canvas.drawText(state.kepsek.ifBlank { "___________________" }, 260f, 766f, paint)

        paint.typeface = Typeface.DEFAULT
        canvas.drawText("${state.kota.ifBlank { "Kota" }}, ${DateUtils.formatIndo(activeDate)}", w - 260f, 622f, paint)
        canvas.drawText("Guru Pembimbing", w - 260f, 646f, paint)
        if (ttdGuru != null) canvas.drawBitmap(ttdGuru, null, RectF(w - 340f, 660f, w - 180f, 738f), paint)
        paint.typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
        canvas.drawText(state.guru.ifBlank { "___________________" }, w - 260f, 766f, paint)

        return bmp
    }

    fun sanitizeFileName(raw: String, fallback: String = "export"): String {
        val cleaned = raw
            .replace(Regex("[^a-zA-Z0-9._-]"), "_")
            .replace(Regex("\\.{2,}"), "_")
            .trim('.', '_', ' ')
            .take(80)
        return cleaned.ifBlank { fallback }
    }

    private fun resolveExportFile(context: Context, fileName: String): File {
        val dir = File(context.cacheDir, "exports").apply { mkdirs() }
        val safeName = sanitizeFileName(fileName, "export_file")
        val target = File(dir, safeName)
        val base = dir.canonicalPath + File.separator
        if (!target.canonicalPath.startsWith(base)) {
            throw SecurityException("Nama file ekspor tidak valid")
        }
        return target
    }

    fun generateReportPdf(
        context: Context,
        reportBmp: Bitmap,
        paperSize: String = "A4" // "A4" or "F4"
    ): File {
        val safePaper = if (paperSize == "F4") "F4" else "A4"
        val pageW = if (safePaper == "F4") 612 else 595
        val pageH = if (safePaper == "F4") 936 else 842
        val pdf = PdfDocument()
        val margin = 20
        val usableW = pageW - margin * 2
        val scale = usableW.toFloat() / reportBmp.width.toFloat()
        val usableH = pageH - margin * 2
        val sliceSrcH = (usableH / scale).toInt().coerceAtLeast(200)

        var y = 0
        var pageNum = 1
        while (y < reportBmp.height) {
            val h = min(sliceSrcH, reportBmp.height - y)
            val slice = Bitmap.createBitmap(reportBmp, 0, y, reportBmp.width, h)
            val pageInfo = PdfDocument.PageInfo.Builder(pageW, pageH, pageNum++).create()
            val page = pdf.startPage(pageInfo)
            val destH = h * scale
            page.canvas.drawColor(Color.WHITE)
            page.canvas.drawBitmap(slice, null, RectF(margin.toFloat(), margin.toFloat(), (margin + usableW).toFloat(), margin + destH), null)
            pdf.finishPage(page)
            y += h
        }

        val file = resolveExportFile(context, "Laporan_Tahfidz_${safePaper}_${DateUtils.todayYmd()}.pdf")
        FileOutputStream(file).use { pdf.writeTo(it) }
        pdf.close()
        return file
    }

    fun saveBitmapAndShare(context: Context, bmp: Bitmap, fileName: String, title: String): Boolean {
        return runCatching {
            val file = resolveExportFile(context, fileName)
            FileOutputStream(file).use { bmp.compress(Bitmap.CompressFormat.JPEG, 92, it) }
            shareFile(context, file, "image/jpeg", title)
        }.getOrDefault(false)
    }

    fun saveTextAndShare(context: Context, content: String, fileName: String, mime: String, title: String): Boolean {
        return runCatching {
            val file = resolveExportFile(context, fileName)
            file.writeText(content, Charsets.UTF_8)
            shareFile(context, file, mime, title)
        }.getOrDefault(false)
    }

    fun shareFile(context: Context, file: File, mime: String, title: String): Boolean {
        return runCatching {
            val uri: Uri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)
            val intent = Intent(Intent.ACTION_SEND).apply {
                type = mime
                putExtra(Intent.EXTRA_STREAM, uri)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            context.startActivity(Intent.createChooser(intent, title))
            true
        }.getOrDefault(false)
    }

    fun sharePlainText(context: Context, text: String, title: String = "Bagikan"): Boolean {
        return runCatching {
            val intent = Intent(Intent.ACTION_SEND).apply {
                type = "text/plain"
                putExtra(Intent.EXTRA_TEXT, text)
            }
            context.startActivity(Intent.createChooser(intent, title))
            true
        }.getOrDefault(false)
    }

    fun buildWhatsappSummary(state: JournalState, activeDate: String): String {
        val marks = state.history[activeDate]?.marks.orEmpty()
        val infoKelas = ReferenceData.parseKelasInfo(state.kelas)
        val avg = JournalStats.classAvgPct(state, marks)
        val mumtaz = JournalStats.mumtazCount(state, marks)
        val lines = mutableListOf<String>()
        lines.add("*REKAP JURNAL HAFALAN AL-QUR'AN*")
        lines.add("Sekolah: ${state.sekolah}")
        lines.add("Kelas: ${infoKelas.shortLabel} (${infoKelas.legacyLabel})")
        lines.add("Guru: ${state.guru}")
        lines.add("Tanggal: ${DateUtils.formatIndo(activeDate)}")
        lines.add("Rata-rata Kelas: *$avg%* | Mumtaz (100%): *$mumtaz murid*")
        lines.add("")
        state.students.forEachIndexed { idx, st ->
            val pct = JournalStats.studentPct(state, st.id, marks)
            val att = state.history[activeDate]?.attendance?.get(st.id.toString()).orEmpty()
            val badge = if (pct == 100) "👑" else if (pct >= 75) "🥈" else "•"
            lines.add("${idx + 1}. $badge ${st.name}: *$pct%*${if (att.isNotEmpty()) " [$att]" else ""}")
        }
        lines.add("")
        lines.add("Link Kelas (Baca-Saja): ${buildKelasLihatLink(state.syncId)}")
        return lines.joinToString("\n")
    }

    fun buildWaliLink(syncId: String, studentId: Long): String =
        "${ReferenceData.WALI_WEB_BASE_URL}/wali.html#w=${Uri.encode(syncId)}&m=$studentId"

    fun buildKelasLihatLink(syncId: String): String =
        "${ReferenceData.WALI_WEB_BASE_URL}/lihat.html#j=${Uri.encode(syncId)}"

    private fun escapeCsvCell(raw: String): String {
        val normalized = raw.replace("\r", " ").replace("\n", " ")
        val neutralized = if (normalized.isNotEmpty() && normalized[0] in charArrayOf('=', '+', '-', '@', '\t', '\r')) {
            "'$normalized"
        } else {
            normalized
        }
        return "\"${neutralized.replace("\"", "\"\"")}\""
    }

    fun buildRekapCsvLembaga(kodeLembaga: String, classes: List<JournalState>): String {
        val lines = mutableListOf("No,Kelas,Kode Lama,Guru Pembimbing,Nama Murid,Blok Tuntas,Total Blok,Persentase (%),Predikat")
        var no = 1
        classes.forEach { cls ->
            val info = ReferenceData.parseKelasInfo(cls.kelas)
            val (_, marks) = JournalStats.latestMarks(cls)
            val total = JournalStats.getAllCols(cls).size
            cls.students.forEach { st ->
                val done = JournalStats.doneCount(cls, st.id, marks)
                val pct = JournalStats.studentPct(cls, st.id, marks)
                val pred = when {
                    total > 0 && pct == 100 -> "MUMTAZ"
                    pct >= 75 -> "MUTQIN"
                    else -> "PROSES"
                }
                val colKelas = escapeCsvCell(info.shortLabel)
                val colLegacy = escapeCsvCell(info.legacyLabel)
                val colGuru = escapeCsvCell(cls.guru)
                val colNama = escapeCsvCell(st.name)
                lines.add("${no++},$colKelas,$colLegacy,$colGuru,$colNama,$done,$total,$pct%,$pred")
            }
        }
        return "\uFEFF" + lines.joinToString("\n")
    }
}
