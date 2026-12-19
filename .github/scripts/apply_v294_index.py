#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Terapkan integrasi PWA v2.9.4 pada index.html:
- <head>: manifest + ikon PNG + apple-touch-icon
- akhir <body>: registrasi Service Worker
- cache-busting ?v=2.9.4 (25 referensi css/js) + label versi 2.9.4
Idempoten: berhenti bila v2.9.4 sudah diterapkan."""
import re
import sys

PATH = 'index.html'
HEAD_CHUNK = '  <!-- v2.9.4: PWA — manifest, ikon aplikasi & favicon (aktifkan Install App di Chrome Android) -->\n  <link rel="manifest" href="manifest.json?v=2.9.4">\n  <link rel="icon" type="image/png" sizes="192x192" href="assets/icons/icon-192.png">\n  <link rel="apple-touch-icon" href="assets/icons/icon-192.png">\n\n'
SW_CHUNK = "  <!-- v2.9.4: PWA — daftarkan Service Worker agar aplikasi bisa diinstall & dibuka offline -->\n  <script>\n    if ('serviceWorker' in navigator) {\n      window.addEventListener('load', function () {\n        navigator.serviceWorker.register('sw.js?v=2.9.4').catch(function (err) {\n          console.warn('[PWA] Service Worker gagal didaftarkan:', err);\n        });\n      });\n    }\n  </script>\n"
ANCHOR_FONT = '  <!-- Font Arab Utsmani Bawaan -->'

src = open(PATH, encoding='utf-8', newline='').read()
if 'manifest.json?v=2.9.4' in src:
    print('index.html: v2.9.4 sudah diterapkan - lewati')
    sys.exit(0)
nl = '\r\n' if '\r\n' in src else '\n'
if nl != '\n':
    HEAD_CHUNK = HEAD_CHUNK.replace('\n', nl)
    SW_CHUNK = SW_CHUNK.replace('\n', nl)

before = src.count('?v=2.9.3')
if before != 25:
    print('GAGAL: jumlah ?v=2.9.3 =', before, '(harap 25)')
    sys.exit(1)
src = src.replace('?v=2.9.3', '?v=2.9.4')

if src.count(ANCHOR_FONT) != 1:
    print('GAGAL: anchor komentar font tidak unik')
    sys.exit(1)
src = src.replace(ANCHOR_FONT, HEAD_CHUNK + ANCHOR_FONT, 1)

src, c2 = re.subn(r"\n</body>", lambda m: '\n\n' + SW_CHUNK + '</body>', src, count=1)
if c2 != 1:
    print('GAGAL: </body> tidak ditemukan')
    sys.exit(1)

n3 = src.count('welcomeVerLabel">2.9.3<')
src = src.replace('welcomeVerLabel">2.9.3<', 'welcomeVerLabel">2.9.4<')

open(PATH, 'w', encoding='utf-8', newline='').write(src)
print('index.html: head OK, SW OK, ?v= x%d, label versi x%d' % (before, n3))
