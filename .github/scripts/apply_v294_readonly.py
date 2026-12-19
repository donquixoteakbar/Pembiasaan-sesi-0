#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Terapkan favicon PNG + cache-busting ?v=2.9.4 pada lihat.html & wali.html."""
import sys

FAV_CHUNK = '  <!-- v2.9.4: favicon PNG -->\n  <link rel="icon" type="image/png" sizes="192x192" href="assets/icons/icon-192.png">\n  <link rel="apple-touch-icon" href="assets/icons/icon-192.png">\n'
ANCHOR_PRECONNECT = '  <link rel="preconnect" href="https://fonts.googleapis.com">'

for name in ('lihat.html', 'wali.html'):
    src = open(name, encoding='utf-8', newline='').read()
    nl = '\r\n' if '\r\n' in src else '\n'
    chunk = FAV_CHUNK if nl == '\n' else FAV_CHUNK.replace('\n', nl)
    if 'v2.9.4: favicon PNG' in src:
        print(name + ': favicon sudah ada - lewati sisipan')
    else:
        if src.count(ANCHOR_PRECONNECT) != 1:
            print('GAGAL: anchor preconnect tidak unik di ' + name)
            sys.exit(1)
        src = src.replace(ANCHOR_PRECONNECT, chunk + ANCHOR_PRECONNECT, 1)
    n = src.count('?v=2.9.3')
    src = src.replace('?v=2.9.3', '?v=2.9.4')
    open(name, 'w', encoding='utf-8', newline='').write(src)
    print(name + ': favicon OK, ?v=2.9.3->2.9.4 x' + str(n))
print('PATCH READONLY OK')
