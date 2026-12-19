package com.example.jurnalhafalan.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import com.example.jurnalhafalan.R
import kotlin.math.roundToInt

val PlusJakartaSansFamily = FontFamily(Font(R.font.plus_jakarta_sans, FontWeight.Normal))
val PoppinsFamily = FontFamily(Font(R.font.poppins, FontWeight.Normal))
val AmiriFamily = FontFamily(Font(R.font.amiri, FontWeight.Normal))
val ScheherazadeFamily = FontFamily(Font(R.font.scheherazade_new, FontWeight.Normal))

fun parseHexColor(hex: String, fallback: Color): Color = try {
    val clean = hex.trim().removePrefix("#")
    val full = if (clean.length == 3) clean.map { "$it$it" }.joinToString("") else clean
    Color(android.graphics.Color.parseColor("#$full"))
} catch (_: Exception) {
    fallback
}

fun shiftColor(color: Color, amount: Int): Color {
    val r = ((color.red * 255).roundToInt() + amount).coerceIn(0, 255)
    val g = ((color.green * 255).roundToInt() + amount).coerceIn(0, 255)
    val b = ((color.blue * 255).roundToInt() + amount).coerceIn(0, 255)
    return Color(r, g, b)
}

@Immutable
data class JurnalPalette(
    val id: String,
    val label: String,
    val isDark: Boolean,
    val bg: Color,
    val card: Color,
    val ink: Color,
    val muted: Color,
    val line: Color,
    val primary: Color,
    val primaryDark: Color,
    val gold: Color,
    val thSurah: Color,
    val thSurahInk: Color
) {
    val goodBg = Color(0xFFDCFCE7)
    val goodInk = Color(0xFF15803D)
    val midBg = Color(0xFFDBEAFE)
    val midInk = Color(0xFF1D4ED8)
    val badBg = Color(0xFFFEE2E2)
    val badInk = Color(0xFFB91C1C)
    val noteBg = if (isDark) Color(0xFF334155) else Color(0xFFF1F5F9)
    val noteInk = if (isDark) Color(0xFFCBD5E1) else Color(0xFF64748B)
    val liburBg = Color(0xFF93C5FD)
    val liburInk = Color(0xFF0C2D6B)
    val jamKosongBg = Color(0xFFFDBA74)
    val jamKosongInk = Color(0xFF7C2D12)
    val substituteDot = Color(0xFF7C3AED)
    val mumtazBg = if (isDark) Color(0xFF422006) else Color(0xFFFEF9C3)
    val mumtazInk = if (isDark) Color(0xFFFDE047) else Color(0xFFB45309)
    val mutqinBg = if (isDark) Color(0xFF1E293B) else Color(0xFFF1F5F9)
}

val PresetPalettes: List<JurnalPalette> = listOf(
    JurnalPalette(
        id = "daylight", label = "Daylight (Biru)", isDark = false,
        bg = Color(0xFFF1F5F9), card = Color(0xFFFFFFFF), ink = Color(0xFF0F172A),
        muted = Color(0xFF64748B), line = Color(0xFFE2E8F0),
        primary = Color(0xFF0284C7), primaryDark = Color(0xFF0369A1), gold = Color(0xFFF59E0B),
        thSurah = Color(0xFFE0F2FE), thSurahInk = Color(0xFF0369A1)
    ),
    JurnalPalette(
        id = "toska", label = "Toska", isDark = false,
        bg = Color(0xFFF0FDFA), card = Color(0xFFFFFFFF), ink = Color(0xFF0F172A),
        muted = Color(0xFF4B776F), line = Color(0xFFCCFBF1),
        primary = Color(0xFF0D9488), primaryDark = Color(0xFF0F766E), gold = Color(0xFFF59E0B),
        thSurah = Color(0xFFCCFBF1), thSurahInk = Color(0xFF115E59)
    ),
    JurnalPalette(
        id = "zamrud", label = "Zamrud", isDark = false,
        bg = Color(0xFFF0FDF4), card = Color(0xFFFFFFFF), ink = Color(0xFF0F172A),
        muted = Color(0xFF4D6B59), line = Color(0xFFD1FAE5),
        primary = Color(0xFF059669), primaryDark = Color(0xFF047857), gold = Color(0xFFD97706),
        thSurah = Color(0xFFD1FAE5), thSurahInk = Color(0xFF065F46)
    ),
    JurnalPalette(
        id = "safir", label = "Safir", isDark = false,
        bg = Color(0xFFEFF6FF), card = Color(0xFFFFFFFF), ink = Color(0xFF0F172A),
        muted = Color(0xFF475569), line = Color(0xFFBFDBFE),
        primary = Color(0xFF2563EB), primaryDark = Color(0xFF1D4ED8), gold = Color(0xFFEAB308),
        thSurah = Color(0xFFDBEAFE), thSurahInk = Color(0xFF1E40AF)
    ),
    JurnalPalette(
        id = "pesantren", label = "Pesantren", isDark = false,
        bg = Color(0xFFFEFCE8), card = Color(0xFFFFFFFF), ink = Color(0xFF1E293B),
        muted = Color(0xFF5F6B50), line = Color(0xFFE5E7B8),
        primary = Color(0xFF15803D), primaryDark = Color(0xFF166534), gold = Color(0xFFCA8A04),
        thSurah = Color(0xFFFEF08A), thSurahInk = Color(0xFF713F12)
    ),
    JurnalPalette(
        id = "rose", label = "Rose", isDark = false,
        bg = Color(0xFFFFF1F2), card = Color(0xFFFFFFFF), ink = Color(0xFF1E293B),
        muted = Color(0xFF7D565D), line = Color(0xFFFECDD3),
        primary = Color(0xFFE11D48), primaryDark = Color(0xFFBE123C), gold = Color(0xFFF59E0B),
        thSurah = Color(0xFFFFE4E6), thSurahInk = Color(0xFF9F1239)
    ),
    JurnalPalette(
        id = "malam", label = "Malam (Gelap)", isDark = true,
        bg = Color(0xFF0F172A), card = Color(0xFF1E293B), ink = Color(0xFFF8FAFC),
        muted = Color(0xFF94A3B8), line = Color(0xFF334155),
        primary = Color(0xFF38BDF8), primaryDark = Color(0xFF0284C7), gold = Color(0xFFFBBF24),
        thSurah = Color(0xFF1E3A5F), thSurahInk = Color(0xFF7DD3FC)
    )
)

fun resolvePalette(themeId: String, customPrimary: String, customAccent: String): JurnalPalette {
    if (themeId == "custom") {
        val prim = parseHexColor(customPrimary, Color(0xFF0284C7))
        val acc = parseHexColor(customAccent, Color(0xFFF59E0B))
        return JurnalPalette(
            id = "custom", label = "Kustom", isDark = false,
            bg = Color(0xFFF1F5F9), card = Color(0xFFFFFFFF), ink = Color(0xFF0F172A),
            muted = Color(0xFF64748B), line = Color(0xFFE2E8F0),
            primary = prim, primaryDark = shiftColor(prim, -38), gold = acc,
            thSurah = shiftColor(prim, 155), thSurahInk = shiftColor(prim, -50)
        )
    }
    return PresetPalettes.find { it.id == themeId } ?: PresetPalettes.first()
}

fun resolveUiFontFamily(choice: String): FontFamily = when (choice) {
    "Poppins" -> PoppinsFamily
    "Plus Jakarta Sans", "default" -> PlusJakartaSansFamily
    else -> PlusJakartaSansFamily
}

fun resolveArabFontFamily(choice: String): FontFamily = when (choice) {
    "Scheherazade New" -> ScheherazadeFamily
    else -> AmiriFamily
}

val LocalJurnalPalette = staticCompositionLocalOf { PresetPalettes.first() }
val LocalArabFont = staticCompositionLocalOf { AmiriFamily }

@Composable
fun JurnalHafalanTheme(
    themeId: String = "daylight",
    customPrimary: String = "#0284c7",
    customAccent: String = "#f59e0b",
    uiFontChoice: String = "default",
    arabFontChoice: String = "default",
    content: @Composable () -> Unit
) {
    val palette = resolvePalette(themeId, customPrimary, customAccent)
    val uiFamily = resolveUiFontFamily(uiFontChoice)
    val arabFamily = resolveArabFontFamily(arabFontChoice)

    val colorScheme = if (palette.isDark) {
        darkColorScheme(
            primary = palette.primary,
            onPrimary = Color(0xFF0F172A),
            secondary = palette.gold,
            onSecondary = Color(0xFF0F172A),
            background = palette.bg,
            onBackground = palette.ink,
            surface = palette.card,
            onSurface = palette.ink,
            surfaceVariant = palette.thSurah,
            onSurfaceVariant = palette.thSurahInk,
            outline = palette.line
        )
    } else {
        lightColorScheme(
            primary = palette.primary,
            onPrimary = Color.White,
            secondary = palette.gold,
            onSecondary = Color.White,
            background = palette.bg,
            onBackground = palette.ink,
            surface = palette.card,
            onSurface = palette.ink,
            surfaceVariant = palette.thSurah,
            onSurfaceVariant = palette.thSurahInk,
            outline = palette.line
        )
    }

    val typography = Typography(
        headlineMedium = TextStyle(fontFamily = uiFamily, fontWeight = FontWeight.ExtraBold, fontSize = 22.sp, lineHeight = 28.sp),
        titleLarge = TextStyle(fontFamily = uiFamily, fontWeight = FontWeight.Bold, fontSize = 18.sp, lineHeight = 24.sp),
        titleMedium = TextStyle(fontFamily = uiFamily, fontWeight = FontWeight.Bold, fontSize = 15.sp, lineHeight = 20.sp),
        bodyLarge = TextStyle(fontFamily = uiFamily, fontWeight = FontWeight.Normal, fontSize = 14.sp, lineHeight = 20.sp),
        bodyMedium = TextStyle(fontFamily = uiFamily, fontWeight = FontWeight.Normal, fontSize = 13.sp, lineHeight = 18.sp),
        labelLarge = TextStyle(fontFamily = uiFamily, fontWeight = FontWeight.Bold, fontSize = 12.sp, lineHeight = 16.sp),
        labelSmall = TextStyle(fontFamily = uiFamily, fontWeight = FontWeight.Medium, fontSize = 11.sp, lineHeight = 14.sp)
    )

    CompositionLocalProvider(
        LocalJurnalPalette provides palette,
        LocalArabFont provides arabFamily
    ) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = typography,
            content = content
        )
    }
}
