package com.example.jurnalhafalan.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CardGiftcard
import androidx.compose.material.icons.filled.Image
import androidx.compose.material.icons.filled.Link
import androidx.compose.material.icons.filled.PictureAsPdf
import androidx.compose.material.icons.filled.Share
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.jurnalhafalan.data.util.DateUtils
import com.example.jurnalhafalan.data.util.ImageAndExportUtils
import com.example.jurnalhafalan.ui.MainUiState
import com.example.jurnalhafalan.ui.MainViewModel
import com.example.jurnalhafalan.ui.theme.LocalJurnalPalette

@Composable
fun ShareExportScreen(ui: MainUiState, vm: MainViewModel) {
    val context = LocalContext.current
    val palette = LocalJurnalPalette.current
    val st = ui.state
    var zoom by remember { mutableFloatStateOf(1f) }
    var selectedPaper by remember { mutableStateOf("A4") }

    val previewBmp = remember(st, ui.media, ui.activeDate) {
        ImageAndExportUtils.generateReportBitmap(st, ui.media, ui.activeDate, st.customPrimary)
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(palette.bg)
            .verticalScroll(rememberScrollState())
            .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Card(colors = CardDefaults.cardColors(containerColor = palette.card), shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Ekspor & Bagikan Laporan", style = MaterialTheme.typography.titleMedium, color = palette.primaryDark)
                Text("Tanggal Aktif: ${DateUtils.formatIndo(ui.activeDate)}", fontSize = 12.sp, color = palette.muted)

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    Button(
                        onClick = {
                            ImageAndExportUtils.saveBitmapAndShare(
                                context, previewBmp,
                                "Laporan_Tahfidz_${ui.activeDate}.jpg",
                                "Bagikan Laporan JPG"
                            )
                        },
                        modifier = Modifier.weight(1f)
                    ) {
                        Icon(Icons.Default.Image, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("Bagikan JPG", fontSize = 12.sp)
                    }
                    Button(
                        onClick = {
                            val pdfFile = ImageAndExportUtils.generateReportPdf(context, previewBmp, selectedPaper)
                            ImageAndExportUtils.shareFile(context, pdfFile, "application/pdf", "Bagikan PDF $selectedPaper")
                        },
                        modifier = Modifier.weight(1f)
                    ) {
                        Icon(Icons.Default.PictureAsPdf, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("PDF $selectedPaper", fontSize = 12.sp)
                    }
                }

                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Ukuran Kertas:", fontSize = 12.sp, color = palette.muted)
                    FilterChip(selected = selectedPaper == "A4", onClick = { selectedPaper = "A4" }, label = { Text("A4") })
                    FilterChip(selected = selectedPaper == "F4", onClick = { selectedPaper = "F4" }, label = { Text("F4") })
                }

                OutlinedButton(
                    onClick = {
                        val txt = ImageAndExportUtils.buildWhatsappSummary(st, ui.activeDate)
                        ImageAndExportUtils.sharePlainText(context, txt, "Kirim Rekap WhatsApp")
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Icon(Icons.Default.Share, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("Kirim Ringkasan Teks (WhatsApp)")
                }

                OutlinedButton(
                    onClick = {
                        val link = ImageAndExportUtils.buildKelasLihatLink(st.syncId)
                        ImageAndExportUtils.sharePlainText(
                            context,
                            "Assalamu'alaikum. Berikut tautan hasil hafalan kelas *${st.kelas}* (baca-saja untuk Murid & Wali Kelas):\n$link",
                            "Bagikan Tautan Murid / Wali Kelas"
                        )
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Icon(Icons.Default.Link, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("Tautan Hasil Murid & Wali Kelas")
                }
            }
        }

        // Report Preview with zoom buttons
        Card(colors = CardDefaults.cardColors(containerColor = palette.card), shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("Pratinjau Laporan (${(zoom * 100).toInt()}%)", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = palette.ink)
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        OutlinedButton(onClick = { zoom = (zoom - 0.25f).coerceAtLeast(0.75f) }) { Text("−") }
                        OutlinedButton(onClick = { zoom = (zoom + 0.25f).coerceAtMost(2.5f) }) { Text("+") }
                    }
                }
                Row(modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState())) {
                    Image(
                        bitmap = previewBmp.asImageBitmap(),
                        contentDescription = "Pratinjau Laporan JPG",
                        contentScale = ContentScale.Fit,
                        modifier = Modifier.width((340 * zoom).dp)
                    )
                }
            }
        }

        // Certificate selector
        if (st.students.isNotEmpty()) {
            Card(colors = CardDefaults.cardColors(containerColor = palette.card), shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Icon(Icons.Default.CardGiftcard, contentDescription = null, tint = palette.gold)
                        Text("Cetak Piagam Penghargaan Murid", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = palette.primaryDark)
                    }
                    st.students.take(15).forEach { s ->
                        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(s.name, fontSize = 12.sp, color = palette.ink, modifier = Modifier.weight(1f))
                            OutlinedButton(onClick = {
                                val cert = ImageAndExportUtils.generateCertificateBitmap(st, ui.media, s, ui.activeDate)
                                ImageAndExportUtils.saveBitmapAndShare(context, cert, "Piagam_${s.name.replace(" ", "_")}.jpg", "Bagikan Piagam")
                            }) { Text("Cetak", fontSize = 11.sp) }
                        }
                    }
                }
            }
        }
    }
}
