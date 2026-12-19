#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Finalisasi versi v2.9.4 pada js/config.js:
APP_VERSION, stamp rilis, blok CHANGELOG baru, demosi judul & tanggal
blok 2.9.3 (dikunci literal), cache-busting URL injeksi ?v=2.9.4.
Idempoten: berhenti bila v2.9.4 sudah diterapkan."""
import re
import sys

PATH = 'js/config.js'
CFG_BLOCK = '  {\n    ver: \'Versi 2.9.4 (Rilis Terbaru)\',\n    date: APP_RELEASE_DATETIME,\n    added: [\n      \'📱 INSTAL SEBAGAI APLIKASI KINI AKTIF di Chrome Android: Chrome selama ini menolak dengan pesan "Aplikasi ini tidak dapat diinstal" karena manifest, ikon PNG & service worker belum ada — kini ketiga syaratnya lengkap, sehingga muncul opsi "Install app / Tambahkan ke layar utama" dan jurnal terbuka layar penuh ala aplikasi native (standalone, portrait) dengan ikon sendiri di launcher HP\',\n      \'🧩 manifest.json baru: nama "Jurnal Hafalan Al-Qur\\\'an Pro" (short name "Jurnal Hafalan"), warna tema biru #0284c7 & latar #f8fafc, ikon PNG 192×192 dan 512×512 (purpose "any" + "maskable") — tampil rapi di launcher Android maupun layar utama iPhone (apple-touch-icon)\',\n      \'⚙️ Service Worker baru (sw.js) offline-first: halaman, CSS & JS memakai strategi network-first agar pembaruan versi langsung terbaca, aset inti (3 halaman + seluruh css/js + ikon) di-pra-cache saat install, cache versi lama otomatis dibuang saat service worker baru aktif — dan permintaan POST serta seluruh API Cloud (workers.dev) TIDAK PERNAH di-cache supaya data sinkronisasi D1 selalu segar\',\n      \'🖼️ Favicon PNG buku Al-Qur\\\'an kini terpasang di index.html, lihat.html & wali.html — tab browser, daftar aplikasi & layar utama tidak lagi memakai ikon kosong\',\n      \'🔢 Versi naik ke 2.9.4 dan cache-busting seluruh css/js naik ke ?v=2.9.4 agar perangkat murid & wali langsung menerima berkas terbaru tanpa cache lama\'\n    ],\n    simplified: []\n  },\n'

src = open(PATH, encoding='utf-8', newline='').read()
if "APP_VERSION = '2.9.4'" in src:
    print('config.js: v2.9.4 sudah diterapkan - lewati')
    sys.exit(0)
nl = '\r\n' if '\r\n' in src else '\n'
if nl != '\n':
    CFG_BLOCK = CFG_BLOCK.replace('\n', nl)

src, c1 = re.subn(r"const APP_VERSION = '[^']*';",
                  "const APP_VERSION = '2.9.4';", src, count=1)
src, c2 = re.subn(r"const APP_RELEASE_DATETIME = '[^']*';",
                  "const APP_RELEASE_DATETIME = '19 Desember 2026 • Pukul 18:45 WIB';",
                  src, count=1)
if c1 != 1 or c2 != 1:
    print('GAGAL: APP_VERSION/STAMP tidak ditemukan', c1, c2)
    sys.exit(1)

marker = 'const CHANGELOG_DATA = [' + nl
if marker not in src:
    print('GAGAL: marker CHANGELOG_DATA tidak ditemukan')
    sys.exit(1)
src = src.replace(marker, marker + CFG_BLOCK, 1)

src, c3 = re.subn(r"ver: 'Versi 2\.9\.3 \(Rilis Terbaru\)',",
                  "ver: 'Versi 2.9.3',", src, count=1)
if c3 != 1:
    print('GAGAL: judul blok 2.9.3 tidak ditemukan')
    sys.exit(1)

# kunci tanggal blok 2.9.3 ke literal (APP_RELEASE_DATETIME kini milik 2.9.4)
pos = src.index("ver: 'Versi 2.9.3',")
tanda = 'date: APP_RELEASE_DATETIME,'
dpos = src.find(tanda, pos)
if dpos == -1:
    print('GAGAL: tanggal blok 2.9.3 tidak ditemukan')
    sys.exit(1)
if src.find(tanda, dpos + 1) != -1:
    print('GAGAL: tanggal blok 2.9.3 tidak unik')
    sys.exit(1)
src = src[:dpos] + "date: '19 Desember 2026 • Pukul 11:00 WIB'," + src[dpos + len(tanda):]

n = src.count('?v=2.9.3')
src = src.replace('?v=2.9.3', '?v=2.9.4')

open(PATH, 'w', encoding='utf-8', newline='').write(src)
print('config.js: versi+stamp OK, blok 2.9.4 OK, judul+tanggal 2.9.3 OK, ?v= x' + str(n))
