package com.example.jurnalhafalan.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Stop
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.example.jurnalhafalan.data.util.JournalStats
import com.example.jurnalhafalan.ui.MainUiState
import com.example.jurnalhafalan.ui.MainViewModel
import com.example.jurnalhafalan.ui.theme.LocalArabFont
import com.example.jurnalhafalan.ui.theme.LocalJurnalPalette

private fun colorizeTajwidSimple(text: String, enabled: Boolean): AnnotatedString {
    if (!enabled) return AnnotatedString(text)
    return buildAnnotatedString {
        var i = 0
        while (i < text.length) {
            val ch = text[i]
            val next = text.getOrNull(i + 1)
            val color = when {
                // Ghunnah (nun/mim bertasydid) -> green
                (ch == '\u0646' || ch == '\u0645') && next == '\u0651' -> Color(0xFF15803D)
                // Qalqalah letters with sukun -> blue
                ch in listOf('\u0642', '\u0637', '\u0628', '\u062C', '\u062F') && next == '\u0652' -> Color(0xFF0284C7)
                // Mad sign (maddah above / dagger alif) -> red
                ch == '\u0653' || ch == '\u0670' -> Color(0xFFDC2626)
                else -> Color.Unspecified
            }
            if (color != Color.Unspecified) {
                withStyle(SpanStyle(color = color)) {
                    append(ch)
                    if (next != null && (next == '\u0651' || next == '\u0652')) {
                        append(next)
                        i++
                    }
                }
            } else {
                append(ch)
            }
            i++
        }
    }
}

@Composable
fun MushafDialog(ui: MainUiState, vm: MainViewModel) {
    val req = ui.mushafRequest ?: return
    val palette = LocalJurnalPalette.current
    val arabFont = LocalArabFont.current

    var showTajwid by remember { mutableStateOf(true) }
    var showTranslation by remember { mutableStateOf(true) }
    var maskMode by remember { mutableStateOf(false) }
    val revealedAyahs = remember { mutableStateMapOf<Int, Boolean>() }

    val (startAyat, endAyat) = remember(req.rangeStr) { JournalStats.parseRangeStr(req.rangeStr) }
    val visibleAyahs = remember(ui.mushafSurah, startAyat, endAyat) {
        val all = ui.mushafSurah?.ayahs.orEmpty()
        if (req.rangeStr.isBlank()) all else all.filter { it.numberInSurah in startAyat..endAyat }.ifEmpty { all }
    }

    Dialog(
        onDismissRequest = { vm.closeMushaf() },
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Surface(color = palette.bg, modifier = Modifier.fillMaxSize()) {
            Column(modifier = Modifier.fillMaxSize()) {
                Surface(color = palette.primaryDark, modifier = Modifier.fillMaxWidth()) {
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("Surah ${req.surahName}", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 18.sp)
                            Text("Ayat ${req.rangeStr.ifBlank { "Lengkap" }} • Audio Mishary Alafasy", color = Color.White.copy(alpha = 0.85f), fontSize = 12.sp)
                        }
                        IconButton(onClick = { vm.closeMushaf() }) {
                            Icon(Icons.Default.Close, contentDescription = "Tutup Mushaf", tint = Color.White)
                        }
                    }
                }

                // Controls strip
                Row(
                    modifier = Modifier.fillMaxWidth().background(palette.card).padding(horizontal = 12.dp, vertical = 6.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    FilterChip(selected = showTajwid, onClick = { showTajwid = !showTajwid }, label = { Text("Tajwid", fontSize = 11.sp) })
                    FilterChip(selected = showTranslation, onClick = { showTranslation = !showTranslation }, label = { Text("Terjemah", fontSize = 11.sp) })
                    FilterChip(selected = maskMode, onClick = { maskMode = !maskMode; revealedAyahs.clear() }, label = { Text("Tutup Kata", fontSize = 11.sp) })
                }

                if (showTajwid) {
                    Row(
                        modifier = Modifier.fillMaxWidth().background(palette.thSurah).padding(horizontal = 14.dp, vertical = 4.dp),
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Text("● Ghunnah", color = Color(0xFF15803D), fontSize = 10.sp, fontWeight = FontWeight.Bold)
                        Text("● Qalqalah", color = Color(0xFF0284C7), fontSize = 10.sp, fontWeight = FontWeight.Bold)
                        Text("● Mad", color = Color(0xFFDC2626), fontSize = 10.sp, fontWeight = FontWeight.Bold)
                    }
                }

                Box(modifier = Modifier.weight(1f).fillMaxWidth()) {
                    when {
                        ui.mushafLoading -> CircularProgressIndicator(modifier = Modifier.align(Alignment.Center))
                        ui.mushafError.isNotBlank() -> Column(
                            modifier = Modifier.align(Alignment.Center).padding(24.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Text(ui.mushafError, color = palette.badInk, textAlign = TextAlign.Center)
                            Spacer(Modifier.height(10.dp))
                            Button(onClick = { vm.openMushaf(req) }) { Text("Coba Lagi") }
                        }
                        else -> LazyColumn(
                            modifier = Modifier.fillMaxSize().padding(12.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            items(visibleAyahs, key = { it.numberInSurah }) { ayah ->
                                val isPlaying = ui.playingAyahGlobal == ayah.globalNumber
                                val isRevealed = revealedAyahs[ayah.numberInSurah] == true
                                Card(
                                    colors = CardDefaults.cardColors(containerColor = if (isPlaying) palette.mumtazBg else palette.card),
                                    shape = RoundedCornerShape(16.dp),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Surface(color = palette.thSurah, shape = RoundedCornerShape(99.dp)) {
                                                Text("Ayat ${ayah.numberInSurah}", color = palette.thSurahInk, fontWeight = FontWeight.Bold, fontSize = 11.sp, modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp))
                                            }
                                            IconButton(onClick = { vm.playAyahAudio(ayah.globalNumber) }) {
                                                Icon(
                                                    imageVector = if (isPlaying) Icons.Default.Stop else Icons.Default.PlayArrow,
                                                    contentDescription = if (isPlaying) "Hentikan audio" else "Putar audio murottal",
                                                    tint = if (isPlaying) palette.badInk else palette.primary
                                                )
                                            }
                                        }

                                        val displayText = if (maskMode && !isRevealed) {
                                            val words = ayah.textArab.split(" ")
                                            words.mapIndexed { i, w -> if (i % 2 == 1) "••••" else w }.joinToString(" ")
                                        } else ayah.textArab

                                        Text(
                                            text = colorizeTajwidSimple(displayText, showTajwid && (!maskMode || isRevealed)),
                                            fontFamily = arabFont,
                                            fontSize = 26.sp,
                                            lineHeight = 46.sp,
                                            color = palette.ink,
                                            textAlign = TextAlign.End,
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .clickable(enabled = maskMode) {
                                                    revealedAyahs[ayah.numberInSurah] = !isRevealed
                                                }
                                        )
                                        if (maskMode && !isRevealed) {
                                            Text("Ketuk teks Arab untuk membuka kata yang ditutup.", fontSize = 10.sp, color = palette.primary, fontStyle = androidx.compose.ui.text.font.FontStyle.Italic)
                                        }
                                        if (showTranslation && ayah.textIndo.isNotBlank()) {
                                            Text(ayah.textIndo, fontSize = 12.5.sp, lineHeight = 18.sp, color = palette.muted)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                // Direct Grading Footer when opened from a student cell
                if (!ui.isPeerReadOnly && req.studentId != null && req.surahId != null && req.rIdx != null) {
                    Surface(color = palette.card, tonalElevation = 4.dp, modifier = Modifier.fillMaxWidth()) {
                        Row(
                            modifier = Modifier.fillMaxWidth().padding(12.dp),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Button(
                                onClick = { vm.setCellMark(req.studentId, req.surahId, req.rIdx, "good"); vm.closeMushaf() },
                                colors = ButtonDefaults.buttonColors(containerColor = palette.goodInk),
                                modifier = Modifier.weight(1f)
                            ) { Text("✓ Lancar", fontSize = 12.sp) }
                            Button(
                                onClick = { vm.setCellMark(req.studentId, req.surahId, req.rIdx, "mid"); vm.closeMushaf() },
                                colors = ButtonDefaults.buttonColors(containerColor = palette.midInk),
                                modifier = Modifier.weight(1f)
                            ) { Text("B Baik", fontSize = 12.sp) }
                            Button(
                                onClick = { vm.setCellMark(req.studentId, req.surahId, req.rIdx, "bad"); vm.closeMushaf() },
                                colors = ButtonDefaults.buttonColors(containerColor = palette.badInk),
                                modifier = Modifier.weight(1f)
                            ) { Text("-b Ulang", fontSize = 12.sp) }
                        }
                    }
                }
            }
        }
    }
}
