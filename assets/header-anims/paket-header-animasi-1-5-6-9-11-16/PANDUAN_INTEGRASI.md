# Panduan Integrasi Paket Header Animasi (#1, #5, #6, #9, #11, #16)
**Aplikasi:** Jurnal Hafalan Al-Qur'an Pro — MI Plus Darul Falah  
**Pengembang:** Ali Akbar  

Seluruh header dirancang **100% offline**, ringan untuk **Android Chrome (60 FPS, DPR dibatasi maks 2x)**, bebas kedip biru (`-webkit-tap-highlight-color: transparent`), dan otomatis pause saat tab tersembunyi untuk menghemat baterai.

## Isi Folder
- `index.html` — Galeri preview interaktif untuk mencoba semua 6 header sekaligus.
- `01-tinta-serat-kertas/` — Simulasi difusi tinta kapiler pada serat kertas katun (ketuk layar untuk tetes tinta baru).
- `05-tirai-linen-angin/` — Tirai linen tenun tertiup angin pagi & partikel debu cahaya (geser/ketuk untuk hembusan angin).
- `06-rack-focus-kamera/` — Pergeseran fokus (*rack focus*) antara latar masjid & lentera/zaitun memakai crossfade GPU tanpa lag (ketuk untuk pindah fokus).
- `09-kaca-berembun-interaktif/` — Kaca berembun taman pagi yang bisa dihapus dengan usapan jari, lengkap dengan tetesan air yang mengukir jalur jernih.
- `11-uap-kopi-curl-noise/` — Simulasi uap kopi hangat berbasis medan *curl-noise* bebas-divergensi (geser di dekat cangkir untuk mengibaskan uap).
- `16-jam-matahari-arsitektural/` — Jam matahari dinding travertine yang **otomatis sinkron dengan waktu lokal HP** (Subuh, Pagi/Dhuha, Dzuhur, Ashar, Maghrib, Isya) + slider simulasi 24 jam.

## Cara Membuka di HP Android
1. Ekstrak file `paket-header-animasi-1-5-6-9-11-16.zip` memakai **ZArchiver** atau pengelola file bawaan HP.
2. Buka folder hasil ekstrak di aplikasi **Acode** / **QuickEdit** (untuk preview lokal dengan *Live Server* Acode), atau unggah langsung folder ke repositori GitHub / Cloudflare Pages.

## Cara Pasang ke Jurnal Hafalan Al-Qur'an Pro (Tanpa Coding Rumit)
1. Salin folder header yang dipilih (misalnya `16-jam-matahari-arsitektural`) ke dalam folder `headers/` di repositori aplikasi Anda.
2. Tempel tag `<iframe>` ini di bagian header `index.html` (parameter `?embed=1` otomatis menyembunyikan tombol demo agar tampil bersih):

```html
<iframe src="headers/16-jam-matahari-arsitektural/index.html?embed=1"
  style="width:100%;height:190px;border:0;border-radius:18px;display:block;"
  loading="lazy" title="Header Animasi"></iframe>
```

## Ubah Judul / Subjudul
Buka file `index.html` di dalam folder header pilihan, lalu ubah teks di dalam:
- `<h1 class="title">...</h1>`
- `<p class="subtitle">...</p>`
- `<span class="badge">...</span>`

## Kontrol JavaScript Tambahan (Opsional)
Setiap header menyediakan objek `window.HeaderAnim`:
- `#1`: `HeaderAnim.dropInk(0.78, 0.45)`
- `#5`: `HeaderAnim.triggerGust(1.0)`
- `#6`: `HeaderAnim.toggleFocus()` / `HeaderAnim.setFocus(true)`
- `#9`: `HeaderAnim.resetFog()`
- `#11`: `HeaderAnim.fanSteam(50)`
- `#16`: `HeaderAnim.setHour(15.5)` / `HeaderAnim.setLive()`
