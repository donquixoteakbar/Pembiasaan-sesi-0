package com.example.jurnalhafalan

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Undo
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.CloseFullscreen
import androidx.compose.material.icons.filled.GridOn
import androidx.compose.material.icons.filled.Mic
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Share
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.jurnalhafalan.data.model.Student
import com.example.jurnalhafalan.ui.AppMode
import com.example.jurnalhafalan.ui.MainTab
import com.example.jurnalhafalan.ui.MainUiState
import com.example.jurnalhafalan.ui.MainViewModel
import com.example.jurnalhafalan.ui.components.BorderPickerDialog
import com.example.jurnalhafalan.ui.components.HeaderBanner
import com.example.jurnalhafalan.ui.screens.CalendarAndRekapScreen
import com.example.jurnalhafalan.ui.screens.ExtraSetoranDialog
import com.example.jurnalhafalan.ui.screens.GlobalSearchDialog
import com.example.jurnalhafalan.ui.screens.MainTableScreen
import com.example.jurnalhafalan.ui.screens.MushafDialog
import com.example.jurnalhafalan.ui.screens.PimpinanDashboardScreen
import com.example.jurnalhafalan.ui.screens.SettingsScreen
import com.example.jurnalhafalan.ui.screens.ShareExportScreen
import com.example.jurnalhafalan.ui.screens.SimakScreen
import com.example.jurnalhafalan.ui.screens.StudentProfileDialog
import com.example.jurnalhafalan.ui.screens.WelcomeScreen
import com.example.jurnalhafalan.ui.theme.JurnalHafalanTheme
import com.example.jurnalhafalan.ui.theme.LocalJurnalPalette
import kotlin.math.roundToInt

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            val vm: MainViewModel = viewModel()
            val ui by vm.ui.collectAsStateWithLifecycle()

            JurnalHafalanTheme(
                themeId = ui.state.uiTheme,
                customPrimary = ui.state.customPrimary,
                customAccent = ui.state.customAccent,
                uiFontChoice = ui.state.uiFont,
                arabFontChoice = ui.state.arabFont
            ) {
                JurnalRootApp(ui = ui, vm = vm)
            }
        }
    }
}

@Composable
private fun JurnalRootApp(ui: MainUiState, vm: MainViewModel) {
    val palette = LocalJurnalPalette.current

    var profileStudent by remember { mutableStateOf<Student?>(null) }
    var showExtraDialog by remember { mutableStateOf(false) }
    var showGlobalSearch by remember { mutableStateOf(false) }
    var showGuruBorderQuick by remember { mutableStateOf(false) }
    var fsOffX by remember { mutableFloatStateOf(0f) }
    var fsOffY by remember { mutableFloatStateOf(0f) }

    val lifecycleOwner = LocalLifecycleOwner.current
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_STOP) vm.stopAudio()
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    // Hardware Back handling on secondary tabs/modes
    BackHandler(enabled = ui.mode == AppMode.PIMPINAN || (ui.mode == AppMode.MAIN && (ui.isFullscreen || ui.mainTab != MainTab.TABEL))) {
        when {
            ui.mode == AppMode.PIMPINAN -> vm.backToWelcome()
            ui.isFullscreen -> vm.toggleFullscreen()
            ui.mainTab != MainTab.TABEL -> vm.setMainTab(MainTab.TABEL)
        }
    }

    Box(modifier = Modifier.fillMaxSize().background(palette.bg)) {
        if (!ui.isReady) {
            CircularProgressIndicator(modifier = Modifier.align(Alignment.Center))
        } else {
            when (ui.mode) {
                AppMode.WELCOME -> WelcomeScreen(ui = ui, vm = vm)
                AppMode.PIMPINAN -> PimpinanDashboardScreen(ui = ui, vm = vm)
                AppMode.MAIN -> {
                    Scaffold(
                        containerColor = palette.bg,
                        contentWindowInsets = WindowInsets(0, 0, 0, 0),
                        topBar = {
                            if (!ui.isFullscreen) {
                                HeaderBanner(
                                    state = ui.state,
                                    media = ui.media,
                                    meta = ui.meta,
                                    syncStatus = ui.syncStatus,
                                    isPeerReadOnly = ui.isPeerReadOnly,
                                    prefetchProgress = ui.prefetchProgress,
                                    onFullscreen = { vm.toggleFullscreen() },
                                    onExit = { vm.backToWelcome() },
                                    onGuruAvatarClick = {
                                        if (!ui.isPeerReadOnly) showGuruBorderQuick = true
                                    }
                                )
                            }
                        },
                        bottomBar = {
                            if (!ui.isFullscreen) {
                                NavigationBar(
                                    containerColor = palette.card,
                                    windowInsets = WindowInsets.navigationBars
                                ) {
                                    val tabs = buildList {
                                        add(Triple(MainTab.TABEL, "Tabel", Icons.Default.GridOn))
                                        add(Triple(MainTab.SIMAK, "Simak", Icons.Default.Mic))
                                        add(Triple(MainTab.KALENDER, "Kalender", Icons.Default.CalendarMonth))
                                        add(Triple(MainTab.BAGIKAN, "Bagikan", Icons.Default.Share))
                                        if (!ui.isPeerReadOnly) {
                                            add(Triple(MainTab.SETELAN, "Setelan", Icons.Default.Settings))
                                        }
                                    }
                                    tabs.forEach { (tab, label, icon) ->
                                        NavigationBarItem(
                                            selected = ui.mainTab == tab,
                                            onClick = { vm.setMainTab(tab) },
                                            icon = { Icon(icon, contentDescription = label) },
                                            label = { Text(label, fontSize = 11.sp, fontWeight = FontWeight.Bold) },
                                            modifier = Modifier.testTag("nav_${tab.name.lowercase()}")
                                        )
                                    }
                                }
                            }
                        },
                        floatingActionButton = {
                            Column(
                                verticalArrangement = Arrangement.spacedBy(8.dp),
                                horizontalAlignment = Alignment.End
                            ) {
                                ui.destructiveUndo?.let { dUndo ->
                                    FloatingActionButton(
                                        onClick = { vm.performDestructiveUndo() },
                                        containerColor = palette.primary,
                                        contentColor = Color.White,
                                        modifier = Modifier.testTag("fab_destructive_undo")
                                    ) {
                                        Row(modifier = Modifier.padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                                            Icon(Icons.AutoMirrored.Filled.Undo, contentDescription = "Urungkan")
                                            Spacer(Modifier.width(4.dp))
                                            Text("Urungkan", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                        }
                                    }
                                }
                                if (ui.undoStackSize > 0 && ui.mainTab == MainTab.TABEL && !ui.isPeerReadOnly) {
                                    FloatingActionButton(
                                        onClick = { vm.performUndo() },
                                        containerColor = palette.gold,
                                        contentColor = Color(0xFF0F172A),
                                        modifier = Modifier.testTag("fab_undo")
                                    ) {
                                        Icon(Icons.AutoMirrored.Filled.Undo, contentDescription = "Urungkan perubahan")
                                    }
                                }
                            }
                        }
                    ) { innerPadding ->
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(innerPadding)
                                .then(if (ui.isFullscreen) Modifier.windowInsetsPadding(WindowInsets.safeDrawing) else Modifier)
                        ) {
                            when (ui.mainTab) {
                                MainTab.TABEL -> MainTableScreen(
                                    ui = ui,
                                    vm = vm,
                                    onOpenStudentProfile = { profileStudent = it },
                                    onOpenExtraTable = { showExtraDialog = true },
                                    onOpenGlobalSearch = { showGlobalSearch = true }
                                )
                                MainTab.SIMAK -> SimakScreen(
                                    ui = ui,
                                    vm = vm,
                                    onOpenExtraTable = { showExtraDialog = true }
                                )
                                MainTab.KALENDER -> CalendarAndRekapScreen(
                                    ui = ui,
                                    vm = vm,
                                    onJumpToTable = { ymd ->
                                        vm.setActiveDate(ymd)
                                        vm.setMainTab(MainTab.TABEL)
                                    }
                                )
                                MainTab.BAGIKAN -> ShareExportScreen(ui = ui, vm = vm)
                                MainTab.SETELAN -> SettingsScreen(ui = ui, vm = vm)
                            }
                        }
                    }

                    // Draggable Exit Fullscreen Button
                    if (ui.isFullscreen) {
                        FloatingActionButton(
                            onClick = { vm.toggleFullscreen() },
                            containerColor = palette.primaryDark,
                            contentColor = Color.White,
                            shape = CircleShape,
                            modifier = Modifier
                                .align(Alignment.TopEnd)
                                .windowInsetsPadding(WindowInsets.safeDrawing)
                                .padding(12.dp)
                                .offset { IntOffset(fsOffX.roundToInt(), fsOffY.roundToInt()) }
                                .pointerInput(Unit) {
                                    detectDragGestures { change, dragAmount ->
                                        change.consume()
                                        fsOffX += dragAmount.x
                                        fsOffY += dragAmount.y
                                    }
                                }
                        ) {
                            Icon(Icons.Default.CloseFullscreen, contentDescription = "Keluar layar penuh")
                        }
                    }
                }
            }
        }

        // Modals
        if (ui.mushafRequest != null) {
            MushafDialog(ui = ui, vm = vm)
        }
        profileStudent?.let { st ->
            StudentProfileDialog(student = st, ui = ui, vm = vm, onDismiss = { profileStudent = null })
        }
        if (showExtraDialog) {
            ExtraSetoranDialog(ui = ui, vm = vm, onDismiss = { showExtraDialog = false })
        }
        if (showGlobalSearch) {
            GlobalSearchDialog(
                ui = ui,
                onSelectStudent = { profileStudent = it },
                onSelectDate = { ymd ->
                    vm.setActiveDate(ymd)
                    vm.setMainTab(MainTab.TABEL)
                },
                onDismiss = { showGlobalSearch = false }
            )
        }
        if (showGuruBorderQuick) {
            BorderPickerDialog(
                currentBorderId = ui.state.bingkaiGuru,
                previewName = ui.state.guru,
                reducedMotion = ui.state.animasiHemat,
                onSelect = { bId -> vm.mutateState { it.copy(bingkaiGuru = bId) } },
                onDismiss = { showGuruBorderQuick = false }
            )
        }

        // Surah Celebration Banner
        AnimatedVisibility(
            visible = ui.celebrationText != null,
            enter = fadeIn(),
            exit = fadeOut(),
            modifier = Modifier.align(Alignment.TopCenter).windowInsetsPadding(WindowInsets.safeDrawing).padding(16.dp)
        ) {
            Surface(color = palette.gold, shape = RoundedCornerShape(16.dp), shadowElevation = 8.dp) {
                Text(
                    text = ui.celebrationText.orEmpty(),
                    color = Color(0xFF0F172A),
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = 14.sp,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.padding(horizontal = 18.dp, vertical = 12.dp)
                )
            }
        }

        // Toast Banner
        AnimatedVisibility(
            visible = ui.toastMessage != null,
            enter = fadeIn(),
            exit = fadeOut(),
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .windowInsetsPadding(WindowInsets.navigationBars)
                .padding(bottom = 86.dp, start = 20.dp, end = 20.dp)
        ) {
            Surface(color = Color(0xFF0F172A), shape = RoundedCornerShape(14.dp), shadowElevation = 6.dp) {
                Text(
                    text = ui.toastMessage.orEmpty(),
                    color = Color.White,
                    fontSize = 12.5.sp,
                    fontWeight = FontWeight.SemiBold,
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp)
                )
            }
        }

        // Blocking Loading Overlay
        ui.loadingMessage?.let { msg ->
            Box(
                modifier = Modifier.fillMaxSize().background(Color.Black.copy(alpha = 0.55f)),
                contentAlignment = Alignment.Center
            ) {
                Surface(color = palette.card, shape = RoundedCornerShape(18.dp)) {
                    Column(
                        modifier = Modifier.padding(horizontal = 28.dp, vertical = 22.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        CircularProgressIndicator(color = palette.primary)
                        Spacer(Modifier.height(12.dp))
                        Text(msg, fontWeight = FontWeight.Bold, fontSize = 13.sp, color = palette.ink)
                    }
                }
            }
        }
    }
}
