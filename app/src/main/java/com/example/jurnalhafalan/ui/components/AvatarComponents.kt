package com.example.jurnalhafalan.ui.components

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.PhotoLibrary
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import coil.compose.AsyncImage
import com.example.jurnalhafalan.data.reference.ReferenceData
import com.example.jurnalhafalan.data.util.ImageAndExportUtils
import com.example.jurnalhafalan.ui.theme.LocalJurnalPalette
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

@Composable
fun AvatarWithBorder(
    name: String,
    avatarFile: String?,
    photoBase64: String? = null,
    borderId: String? = null,
    size: Dp = 44.dp,
    compactRingOnly: Boolean = false,
    reducedMotion: Boolean = false,
    modifier: Modifier = Modifier
) {
    val palette = LocalJurnalPalette.current
    val resolvedBorder = remember(borderId) { ReferenceData.resolveBorder(borderId) }
    val photoBmp = remember(photoBase64) { ImageAndExportUtils.decodeBase64ToBitmap(photoBase64) }

    val angle = if (resolvedBorder != null && !reducedMotion) {
        val transition = rememberInfiniteTransition(label = "avb_rot")
        val a by transition.animateFloat(
            initialValue = 0f,
            targetValue = 360f,
            animationSpec = infiniteRepeatable(tween(4200, easing = LinearEasing), RepeatMode.Restart),
            label = "angle"
        )
        a
    } else 0f

    val pulse = if (resolvedBorder != null && !reducedMotion) {
        val transition = rememberInfiniteTransition(label = "avb_pulse")
        val p by transition.animateFloat(
            initialValue = 0f,
            targetValue = 1f,
            animationSpec = infiniteRepeatable(tween(1800, easing = LinearEasing), RepeatMode.Reverse),
            label = "pulse"
        )
        p
    } else 0.5f

    val outerSize = if (resolvedBorder != null) size + (if (compactRingOnly) 8.dp else 16.dp) else size

    Box(modifier = modifier.size(outerSize), contentAlignment = Alignment.Center) {
        if (resolvedBorder != null) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                val r = this.size.minDimension / 2f
                val ringR = (size.toPx() / 2f) + 2.dp.toPx()
                val colors = when (resolvedBorder.id) {
                    "sakura_haru" -> listOf(Color(0xFFF9A8D4), Color(0xFFF472B6), Color(0xFFFCE7F3))
                    "peri_ungu" -> listOf(Color(0xFFC4B5FD), Color(0xFF8B5CF6), Color(0xFFE9D5FF))
                    "mutiara_rosa" -> listOf(Color(0xFFFBCFE8), Color(0xFFEC4899), Color(0xFFFFF1F2))
                    "bulan_lavender" -> listOf(Color(0xFFA5B4FC), Color(0xFF6366F1), Color(0xFFC4B5FD))
                    "ratu_anggun" -> listOf(Color(0xFFF9A8D4), Color(0xFFDB2777), Color(0xFFFDE047))
                    "petir_storm" -> listOf(Color(0xFF38BDF8), Color(0xFF0EA5E9), Color(0xFFE0F2FE))
                    "api_naga" -> listOf(Color(0xFFF97316), Color(0xFFEF4444), Color(0xFFFACC15))
                    "baja_perang" -> listOf(Color(0xFF94A3B8), Color(0xFF475569), Color(0xFFFBBF24))
                    "matahari_emas" -> listOf(Color(0xFFFBBF24), Color(0xFFF59E0B), Color(0xFFFEF08A))
                    "raja_karisma" -> listOf(Color(0xFFF59E0B), Color(0xFFB45309), Color(0xFFEF4444))
                    else -> listOf(palette.gold, palette.primary)
                }

                rotate(degrees = angle) {
                    drawCircle(
                        brush = Brush.sweepGradient(colors + colors.first()),
                        radius = ringR,
                        style = Stroke(width = 3.dp.toPx())
                    )
                }

                if (!compactRingOnly) {
                    val count = when (resolvedBorder.id) {
                        "api_naga" -> 5
                        "sakura_haru", "mutiara_rosa", "bulan_lavender", "raja_karisma", "ratu_anggun" -> 4
                        else -> 3
                    }
                    val orbitR = ringR + 4.dp.toPx()
                    for (i in 0 until count) {
                        val theta = (angle + i * (360f / count)) * PI / 180.0
                        val cx = center.x + (orbitR * cos(theta)).toFloat()
                        val cy = center.y + (orbitR * sin(theta)).toFloat()
                        when (resolvedBorder.id) {
                            "sakura_haru" -> drawCircle(Color(0xFFF472B6), radius = 3.2.dp.toPx(), center = Offset(cx, cy))
                            "petir_storm" -> {
                                val p = Path().apply {
                                    moveTo(cx, cy - 4.dp.toPx())
                                    lineTo(cx - 2.dp.toPx(), cy)
                                    lineTo(cx + 1.dp.toPx(), cy)
                                    lineTo(cx - 1.dp.toPx(), cy + 4.dp.toPx())
                                }
                                drawPath(p, Color(0xFF7DD3FC), style = Stroke(width = 2.dp.toPx()))
                            }
                            "api_naga" -> drawCircle(
                                color = if (i % 2 == 0) Color(0xFFF97316) else Color(0xFFFACC15),
                                radius = (2.2f + pulse * 1.4f).dp.toPx(),
                                center = Offset(cx, cy)
                            )
                            "raja_karisma", "ratu_anggun" -> if (i == 0) {
                                val crownTop = Offset(center.x, center.y - r + 4.dp.toPx())
                                val p = Path().apply {
                                    moveTo(crownTop.x - 6.dp.toPx(), crownTop.y + 4.dp.toPx())
                                    lineTo(crownTop.x - 4.dp.toPx(), crownTop.y - 2.dp.toPx())
                                    lineTo(crownTop.x, crownTop.y + 1.dp.toPx())
                                    lineTo(crownTop.x + 4.dp.toPx(), crownTop.y - 2.dp.toPx())
                                    lineTo(crownTop.x + 6.dp.toPx(), crownTop.y + 4.dp.toPx())
                                    close()
                                }
                                drawPath(p, if (resolvedBorder.id == "raja_karisma") Color(0xFFFBBF24) else Color(0xFFF472B6))
                            } else {
                                drawCircle(colors[i % colors.size], radius = 2.6.dp.toPx(), center = Offset(cx, cy))
                            }
                            else -> drawCircle(colors[i % colors.size], radius = (2.4f + pulse * 0.8f).dp.toPx(), center = Offset(cx, cy))
                        }
                    }
                }
            }
        }

        val innerMod = Modifier
            .size(size)
            .clip(CircleShape)
            .background(palette.primary.copy(alpha = 0.14f))
            .border(1.5.dp, if (resolvedBorder != null) Color.White else palette.line, CircleShape)

        if (photoBmp != null) {
            Image(
                bitmap = photoBmp.asImageBitmap(),
                contentDescription = "Foto $name",
                contentScale = ContentScale.Crop,
                modifier = innerMod
            )
        } else if (!avatarFile.isNullOrBlank()) {
            AsyncImage(
                model = "file:///android_asset/avatars/$avatarFile",
                contentDescription = "Avatar $name",
                contentScale = ContentScale.Crop,
                modifier = innerMod
            )
        } else {
            Box(modifier = innerMod, contentAlignment = Alignment.Center) {
                Text(
                    text = name.trim().firstOrNull()?.uppercase() ?: "?",
                    fontWeight = FontWeight.ExtraBold,
                    color = palette.primary,
                    fontSize = (size.value * 0.38f).sp
                )
            }
        }
    }
}

@Composable
fun AvatarPickerDialog(
    role: String, // "guru" or "murid"
    currentAvatar: String?,
    onSelectAsset: (String) -> Unit,
    onUploadPhoto: (thumbDataUrl: String, zoomDataUrl: String) -> Unit,
    onDismiss: () -> Unit
) {
    val context = LocalContext.current
    val palette = LocalJurnalPalette.current
    var genderFilter by remember { mutableStateOf("semua") }

    val pickerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri ->
        if (uri != null) {
            runCatching {
                context.contentResolver.openInputStream(uri)?.use { stream ->
                    val bmp = BitmapFactory.decodeStream(stream)
                    if (bmp != null) {
                        val thumb = ImageAndExportUtils.cropSquareAndResize(bmp, 256)
                        val zoom = ImageAndExportUtils.cropSquareAndResize(bmp, 720)
                        onUploadPhoto(
                            ImageAndExportUtils.bitmapToDataUrl(thumb, png = false, quality = 78),
                            ImageAndExportUtils.bitmapToDataUrl(zoom, png = false, quality = 82)
                        )
                        onDismiss()
                    }
                }
            }
        }
    }

    val list = remember(role, genderFilter) {
        ReferenceData.DEFAULT_AVATARS.filter {
            it.role == role && (genderFilter == "semua" || it.gender == genderFilter)
        }
    }

    Dialog(onDismissRequest = onDismiss, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Surface(
            modifier = Modifier.fillMaxWidth(0.94f).heightIn(max = 620.dp),
            shape = RoundedCornerShape(20.dp),
            color = palette.card
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = if (role == "guru") "Pilih Avatar Guru" else "Pilih Avatar Murid",
                        style = MaterialTheme.typography.titleLarge,
                        color = palette.ink
                    )
                    IconButton(onClick = onDismiss) {
                        Icon(Icons.Default.Close, contentDescription = "Tutup", tint = palette.muted)
                    }
                }

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("semua" to "Semua", "cowok" to "Laki-laki", "cewek" to "Perempuan").forEach { (id, lbl) ->
                        FilterChip(
                            selected = genderFilter == id,
                            onClick = { genderFilter = id },
                            label = { Text(lbl) }
                        )
                    }
                }

                Spacer(Modifier.height(8.dp))
                OutlinedButton(
                    onClick = {
                        pickerLauncher.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Icon(Icons.Default.PhotoLibrary, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(8.dp))
                    Text("Unggah Foto Sendiri dari Galeri")
                }

                Spacer(Modifier.height(10.dp))
                LazyVerticalGrid(
                    columns = GridCells.Adaptive(minSize = 86.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    contentPadding = PaddingValues(bottom = 8.dp),
                    modifier = Modifier.weight(1f, fill = false)
                ) {
                    items(list) { opt ->
                        val selected = opt.file == currentAvatar
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            modifier = Modifier
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (selected) palette.thSurah else Color.Transparent)
                                .border(
                                    if (selected) 2.dp else 1.dp,
                                    if (selected) palette.primary else palette.line,
                                    RoundedCornerShape(12.dp)
                                )
                                .clickable {
                                    onSelectAsset(opt.file)
                                    onDismiss()
                                }
                                .padding(8.dp)
                        ) {
                            AsyncImage(
                                model = "file:///android_asset/avatars/${opt.file}",
                                contentDescription = opt.theme,
                                contentScale = ContentScale.Crop,
                                modifier = Modifier.size(56.dp).clip(CircleShape)
                            )
                            Spacer(Modifier.height(4.dp))
                            Text(
                                text = opt.theme,
                                fontSize = 10.sp,
                                lineHeight = 12.sp,
                                maxLines = 2,
                                overflow = TextOverflow.Ellipsis,
                                textAlign = TextAlign.Center,
                                color = palette.ink
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun BorderPickerDialog(
    currentBorderId: String?,
    previewName: String,
    reducedMotion: Boolean,
    onSelect: (String) -> Unit,
    onDismiss: () -> Unit
) {
    val palette = LocalJurnalPalette.current
    var kategori by remember { mutableStateOf("semua") }
    val filtered = remember(kategori) {
        ReferenceData.AVATAR_BORDERS.filter {
            kategori == "semua" ||
                it.kategori == kategori ||
                (kategori == "perempuan" && it.gender == "cewek") ||
                (kategori == "laki-laki" && it.gender == "cowok")
        }
    }

    Dialog(onDismissRequest = onDismiss, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Surface(
            modifier = Modifier.fillMaxWidth(0.94f).heightIn(max = 600.dp),
            shape = RoundedCornerShape(20.dp),
            color = palette.card
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("Pilih Bingkai Avatar", style = MaterialTheme.typography.titleLarge, color = palette.ink)
                    IconButton(onClick = onDismiss) {
                        Icon(Icons.Default.Close, contentDescription = "Tutup", tint = palette.muted)
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf("semua" to "Semua", "perempuan" to "Cewek", "laki-laki" to "Cowok", "couple" to "Couple").forEach { (k, lbl) ->
                        FilterChip(selected = kategori == k, onClick = { kategori = k }, label = { Text(lbl, fontSize = 11.sp) })
                    }
                }
                Spacer(Modifier.height(8.dp))
                LazyVerticalGrid(
                    columns = GridCells.Adaptive(minSize = 96.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.weight(1f, fill = false)
                ) {
                    item {
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            modifier = Modifier
                                .clip(RoundedCornerShape(12.dp))
                                .border(1.dp, if (currentBorderId.isNullOrBlank()) palette.primary else palette.line, RoundedCornerShape(12.dp))
                                .clickable { onSelect(""); onDismiss() }
                                .padding(10.dp)
                        ) {
                            AvatarWithBorder(name = previewName, avatarFile = null, borderId = null, size = 44.dp)
                            Spacer(Modifier.height(4.dp))
                            Text("Tanpa Bingkai", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = palette.muted, textAlign = TextAlign.Center)
                        }
                    }
                    items(filtered) { def ->
                        val active = ReferenceData.resolveBorder(currentBorderId)?.id == def.id
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            modifier = Modifier
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (active) palette.thSurah else Color.Transparent)
                                .border(if (active) 2.dp else 1.dp, if (active) palette.primary else palette.line, RoundedCornerShape(12.dp))
                                .clickable { onSelect(def.id); onDismiss() }
                                .padding(10.dp)
                        ) {
                            AvatarWithBorder(
                                name = previewName,
                                avatarFile = null,
                                borderId = def.id,
                                size = 44.dp,
                                reducedMotion = reducedMotion
                            )
                            Spacer(Modifier.height(4.dp))
                            Text(def.nama, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = palette.ink, textAlign = TextAlign.Center)
                            Text(
                                text = if (def.kategori == "couple") "Couple ${def.setCouple}" else def.kategori.replaceFirstChar { it.uppercase() },
                                fontSize = 9.sp,
                                color = palette.muted
                            )
                        }
                    }
                }
                Spacer(Modifier.height(8.dp))
                Button(
                    onClick = onDismiss,
                    modifier = Modifier.fillMaxWidth(),
                    colors = ButtonDefaults.buttonColors(containerColor = palette.primary)
                ) {
                    Text("Tutup")
                }
            }
        }
    }
}
