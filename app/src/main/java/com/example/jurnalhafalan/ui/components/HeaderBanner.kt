package com.example.jurnalhafalan.ui.components

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.Campaign
import androidx.compose.material.icons.filled.Fullscreen
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.jurnalhafalan.data.model.JournalState
import com.example.jurnalhafalan.data.model.LembagaMeta
import com.example.jurnalhafalan.data.model.LocalMedia
import com.example.jurnalhafalan.data.reference.ReferenceData
import com.example.jurnalhafalan.data.util.DateUtils
import com.example.jurnalhafalan.data.util.ImageAndExportUtils
import com.example.jurnalhafalan.ui.SyncStatus
import com.example.jurnalhafalan.ui.theme.LocalJurnalPalette
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

@Composable
fun HeaderBanner(
    state: JournalState,
    media: LocalMedia,
    meta: LembagaMeta?,
    syncStatus: SyncStatus,
    isPeerReadOnly: Boolean,
    prefetchProgress: String,
    onFullscreen: () -> Unit,
    onExit: () -> Unit,
    onGuruAvatarClick: () -> Unit
) {
    val palette = LocalJurnalPalette.current
    val reduced = state.animasiHemat
    val t = if (!reduced) {
        val tr = rememberInfiniteTransition(label = "hdr_bg")
        val v by tr.animateFloat(
            initialValue = 0f,
            targetValue = 1f,
            animationSpec = infiniteRepeatable(tween(9000, easing = LinearEasing), RepeatMode.Restart),
            label = "t"
        )
        v
    } else 0.25f

    val logoBmp = remember(media.logo, state.customMediaSync.logo, meta?.logo) {
        ImageAndExportUtils.decodeBase64ToBitmap(
            meta?.logo?.takeIf { it.isNotBlank() } ?: media.logo.ifBlank { state.customMediaSync.logo }
        )
    }
    val infoKelas = remember(state.kelas) { ReferenceData.parseKelasInfo(state.kelas) }
    val countdownDays = remember(state.targetDate) { DateUtils.daysUntil(state.targetDate) }

    Column(modifier = Modifier.fillMaxWidth()) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(Brush.linearGradient(listOf(palette.primaryDark, palette.primary)))
                .windowInsetsPadding(WindowInsets.statusBars)
        ) {
            // Animated 4-scene background Canvas (native replacement of Three.js header scenes)
            Canvas(modifier = Modifier.matchParentSize()) {
                val w = size.width
                val h = size.height
                when (state.bgHeader) {
                    1 -> {
                        // Hills & Rising Sun
                        val sunX = w * (0.72f + 0.08f * sin(t * 2 * PI).toFloat())
                        val sunY = h * (0.28f + 0.06f * cos(t * 2 * PI).toFloat())
                        drawCircle(Color(0xFFFDE047).copy(alpha = 0.25f), radius = h * 0.42f, center = Offset(sunX, sunY))
                        drawCircle(Color(0xFFFBBF24).copy(alpha = 0.45f), radius = h * 0.22f, center = Offset(sunX, sunY))
                        val hill1 = Path().apply {
                            moveTo(0f, h); lineTo(0f, h * 0.65f)
                            quadraticTo(w * 0.3f, h * 0.35f, w * 0.65f, h * 0.7f)
                            quadraticTo(w * 0.85f, h * 0.55f, w, h * 0.62f)
                            lineTo(w, h); close()
                        }
                        drawPath(hill1, Color.White.copy(alpha = 0.12f))
                    }
                    2 -> {
                        // Ka'bah & Tawaf Orbit
                        val cx = w * 0.82f
                        val cy = h * 0.55f
                        drawCircle(Color.White.copy(alpha = 0.15f), radius = 34.dp.toPx(), center = Offset(cx, cy))
                        drawRect(Color(0xFF0F172A).copy(alpha = 0.5f), topLeft = Offset(cx - 14.dp.toPx(), cy - 14.dp.toPx()), size = Size(28.dp.toPx(), 28.dp.toPx()))
                        drawRect(Color(0xFFFBBF24).copy(alpha = 0.85f), topLeft = Offset(cx - 14.dp.toPx(), cy - 8.dp.toPx()), size = Size(28.dp.toPx(), 4.dp.toPx()))
                        for (i in 0 until 8) {
                            val a = (t * 2 * PI) + (i * PI / 4.0)
                            drawCircle(
                                Color.White.copy(alpha = 0.6f),
                                radius = 2.6.dp.toPx(),
                                center = Offset(cx + (28.dp.toPx() * cos(a)).toFloat(), cy + (20.dp.toPx() * sin(a)).toFloat())
                            )
                        }
                    }
                    3 -> {
                        // Mosque Dome & Minarets
                        val mx = w * 0.78f
                        drawArc(Color.White.copy(alpha = 0.16f), 180f, 180f, true, Offset(mx - 36.dp.toPx(), h * 0.28f), Size(72.dp.toPx(), 72.dp.toPx()))
                        drawRect(Color.White.copy(alpha = 0.12f), Offset(mx - 54.dp.toPx(), h * 0.2f), Size(10.dp.toPx(), h * 0.8f))
                        drawRect(Color.White.copy(alpha = 0.12f), Offset(mx + 44.dp.toPx(), h * 0.2f), Size(10.dp.toPx(), h * 0.8f))
                        drawCircle(Color(0xFFFBBF24).copy(alpha = 0.55f), radius = 5.dp.toPx(), center = Offset(mx, h * 0.22f))
                    }
                    else -> {
                        // Floating Golden Geometric Sparkles (Hijaiyah vibe)
                        for (i in 0 until 12) {
                            val x = ((i * 97 + t * w * 0.6f) % w)
                            val y = h * (0.2f + 0.6f * ((i * 37) % 10) / 10f) + sin(t * 2 * PI + i).toFloat() * 6.dp.toPx()
                            drawCircle(Color(0xFFFDE047).copy(alpha = 0.24f), radius = (3 + i % 4).dp.toPx(), center = Offset(x, y))
                        }
                    }
                }
            }

            Column(modifier = Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 12.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    if (logoBmp != null) {
                        Image(
                            bitmap = logoBmp.asImageBitmap(),
                            contentDescription = "Logo Sekolah",
                            contentScale = ContentScale.Fit,
                            modifier = Modifier
                                .size(40.dp)
                                .clip(RoundedCornerShape(10.dp))
                                .background(Color.White)
                                .padding(3.dp)
                        )
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = state.sekolah.ifBlank { "Jurnal Hafalan Al-Qur'an" },
                            color = Color.White,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.ExtraBold,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Box(
                                modifier = Modifier
                                    .size(9.dp)
                                    .clip(CircleShape)
                                    .background(
                                        when (syncStatus) {
                                            SyncStatus.ONLINE -> Color(0xFF4ADE80)
                                            SyncStatus.SYNCING -> Color(0xFFFACC15)
                                            SyncStatus.ERROR -> Color(0xFFF87171)
                                            SyncStatus.IDLE -> Color(0xFFCBD5E1)
                                        }
                                    )
                            )
                            Text(
                                text = "${state.guru} • ${infoKelas.shortLabel}",
                                color = Color.White.copy(alpha = 0.92f),
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    }

                    AvatarWithBorder(
                        name = state.guru,
                        avatarFile = state.guruAvatar.ifBlank { ReferenceData.AVATAR_GURU_DEFAULT },
                        photoBase64 = media.photo.ifBlank { state.customMediaSync.photo },
                        borderId = state.bingkaiGuru,
                        size = 38.dp,
                        compactRingOnly = true,
                        reducedMotion = reduced,
                        modifier = Modifier.clickable(onClick = onGuruAvatarClick)
                    )

                    IconButton(onClick = onFullscreen) {
                        Icon(Icons.Default.Fullscreen, contentDescription = "Layar penuh", tint = Color.White)
                    }
                    IconButton(onClick = onExit) {
                        Icon(Icons.AutoMirrored.Filled.Logout, contentDescription = "Keluar", tint = Color.White)
                    }
                }

                Spacer(Modifier.height(6.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Surface(color = Color.White.copy(alpha = 0.2f), shape = RoundedCornerShape(99.dp)) {
                        Text(
                            text = "Kelas ${infoKelas.shortLabel} (${infoKelas.legacyLabel})",
                            color = Color.White,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                        )
                    }
                    if (countdownDays != null) {
                        Surface(color = palette.gold, shape = RoundedCornerShape(99.dp)) {
                            Row(
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(Icons.Default.Schedule, contentDescription = null, tint = Color(0xFF0F172A), modifier = Modifier.size(11.dp))
                                Spacer(Modifier.width(3.dp))
                                Text(
                                    text = if (countdownDays >= 0) "H-$countdownDays Khatam" else "Target Lewat",
                                    color = Color(0xFF0F172A),
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.ExtraBold
                                )
                            }
                        }
                    }
                    if (prefetchProgress.isNotBlank()) {
                        Text(prefetchProgress, color = Color.White.copy(alpha = 0.85f), fontSize = 10.sp)
                    }
                }
            }
        }

        if (isPeerReadOnly) {
            Surface(color = Color(0xFFFEF3C7), modifier = Modifier.fillMaxWidth()) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 6.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        "👁️ Mode Pantau Rekan (Baca-Saja) • ${state.guru}",
                        color = Color(0xFF92400E),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.weight(1f)
                    )
                    Text(
                        "Keluar",
                        color = Color(0xFFB91C1C),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.ExtraBold,
                        modifier = Modifier.clickable(onClick = onExit).padding(horizontal = 8.dp, vertical = 4.dp)
                    )
                }
            }
        }

        meta?.announcement?.takeIf { it.text.isNotBlank() }?.let { ann ->
            Surface(color = palette.thSurah, modifier = Modifier.fillMaxWidth()) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.Top
                ) {
                    Icon(Icons.Default.Campaign, contentDescription = "Pengumuman", tint = palette.thSurahInk, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(8.dp))
                    Column {
                        Text(
                            text = "Pengumuman ${ann.author} (${ann.role})",
                            fontSize = 10.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = palette.thSurahInk
                        )
                        Text(text = ann.text, fontSize = 12.sp, color = palette.ink)
                    }
                }
            }
        }
    }
}
