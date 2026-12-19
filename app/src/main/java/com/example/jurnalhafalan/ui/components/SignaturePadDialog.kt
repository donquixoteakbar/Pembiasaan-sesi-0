package com.example.jurnalhafalan.ui.components

import android.graphics.Bitmap
import android.graphics.Canvas as AndroidCanvas
import android.graphics.Paint as AndroidPaint
import android.graphics.Path as AndroidPath
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.example.jurnalhafalan.data.util.ImageAndExportUtils
import com.example.jurnalhafalan.ui.theme.LocalJurnalPalette

@Composable
fun SignaturePadDialog(
    title: String = "Tanda Tangan Digital",
    onSave: (String) -> Unit,
    onDismiss: () -> Unit
) {
    val palette = LocalJurnalPalette.current
    val strokes = remember { mutableStateListOf<List<Offset>>() }
    var currentStroke by remember { mutableStateOf<List<Offset>>(emptyList()) }
    var canvasW by remember { mutableIntStateOf(640) }
    var canvasH by remember { mutableIntStateOf(280) }

    Dialog(onDismissRequest = onDismiss) {
        Surface(shape = RoundedCornerShape(20.dp), color = palette.card, modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text(title, fontWeight = FontWeight.ExtraBold, fontSize = 16.sp, color = palette.ink)
                Text("Goreskan tanda tangan di kotak putih di bawah ini:", fontSize = 12.sp, color = palette.muted)
                Spacer(Modifier.height(10.dp))
                Canvas(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(160.dp)
                        .background(Color.White, RoundedCornerShape(14.dp))
                        .border(2.dp, palette.primary, RoundedCornerShape(14.dp))
                        .pointerInput(Unit) {
                            detectDragGestures(
                                onDragStart = { pos -> currentStroke = listOf(pos) },
                                onDrag = { change, _ ->
                                    change.consume()
                                    currentStroke = currentStroke + change.position
                                },
                                onDragEnd = {
                                    if (currentStroke.size > 1) strokes.add(currentStroke)
                                    currentStroke = emptyList()
                                }
                            )
                        }
                ) {
                    canvasW = size.width.toInt().coerceAtLeast(100)
                    canvasH = size.height.toInt().coerceAtLeast(100)
                    val pathStyle = Stroke(width = 6f, cap = StrokeCap.Round, join = StrokeJoin.Round)
                    (strokes + listOf(currentStroke)).forEach { pts ->
                        if (pts.size >= 2) {
                            val p = androidx.compose.ui.graphics.Path().apply {
                                moveTo(pts.first().x, pts.first().y)
                                for (i in 1 until pts.size) lineTo(pts[i].x, pts[i].y)
                            }
                            drawPath(p, Color(0xFF0F172A), style = pathStyle)
                        }
                    }
                }
                Spacer(Modifier.height(12.dp))
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(onClick = { strokes.clear(); currentStroke = emptyList() }, modifier = Modifier.weight(1f)) {
                        Text("Bersihkan")
                    }
                    Button(
                        onClick = {
                            val bmp = Bitmap.createBitmap(canvasW, canvasH, Bitmap.Config.ARGB_8888)
                            val c = AndroidCanvas(bmp)
                            val p = AndroidPaint(AndroidPaint.ANTI_ALIAS_FLAG).apply {
                                color = android.graphics.Color.parseColor("#0F172A")
                                strokeWidth = 6f
                                style = AndroidPaint.Style.STROKE
                                strokeCap = AndroidPaint.Cap.ROUND
                                strokeJoin = AndroidPaint.Join.ROUND
                            }
                            strokes.forEach { pts ->
                                if (pts.size >= 2) {
                                    val path = AndroidPath().apply {
                                        moveTo(pts.first().x, pts.first().y)
                                        for (i in 1 until pts.size) lineTo(pts[i].x, pts[i].y)
                                    }
                                    c.drawPath(path, p)
                                }
                            }
                            onSave(ImageAndExportUtils.bitmapToDataUrl(bmp, png = true))
                            onDismiss()
                        },
                        modifier = Modifier.weight(1.3f)
                    ) {
                        Text("Gunakan TTD")
                    }
                }
            }
        }
    }
}
