#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Generator ikon PWA (192/512) — Jurnal Hafalan Al-Qur'an Pro.

Dijalankan oleh GitHub Actions (.github/workflows/pwa-icons.yml) agar
PNG biner asli dibuat langsung di runner CI (jalur commit teks yang
dipakai asisten AI tidak dapat menulis file biner). Desain: mushaf
terbuka + bulan sabit & bintang emas di atas gradien biru
#0ea5e9 -> #075985 (senada theme_color #0284c7). Latar full-bleed
square sehingga aman untuk purpose "any" maupun "maskable".

Pemakaian: python .github/scripts/gen_pwa_icons.py [output_dir]
"""
import hashlib
import io
import os
import sys

from PIL import Image, ImageDraw

OUT_DIR = sys.argv[1] if len(sys.argv) > 1 else 'assets/icons'

TOP = (14, 165, 233)             # #0ea5e9
BOT = (7, 89, 133)               # #075985
NAVY = (12, 74, 110, 255)        # #0c4a6e
WHITE = (255, 255, 255, 255)
OFFWHITE = (241, 245, 249, 255)  # #f1f5f9
LINE = (125, 211, 252, 255)      # #7dd3fc
GOLD = (251, 191, 36, 255)       # #fbbf24


def P(x, y, S):
    return (x * S, y * S)


def make_icon(size):
    R = 4
    S = size * R

    # ---- latar gradien full-bleed ----
    bg = Image.new('RGBA', (S, S))
    bd = ImageDraw.Draw(bg)
    for y in range(S):
        t = y / (S - 1)
        col = tuple(int(TOP[i] + (BOT[i] - TOP[i]) * t) for i in range(3)) + (255,)
        bd.line([(0, y), (S, y)], fill=col)

    img = bg.copy()
    d = ImageDraw.Draw(img)

    # ---- cover mushaf (navy) ----
    cover = [
        P(0.175, 0.35, S), P(0.468, 0.407, S), P(0.532, 0.407, S), P(0.825, 0.35, S),
        P(0.825, 0.71, S), P(0.532, 0.775, S), P(0.468, 0.775, S), P(0.175, 0.71, S),
    ]
    d.polygon(cover, fill=NAVY)

    # ---- halaman kiri & kanan ----
    left = [P(0.205, 0.382, S), P(0.488, 0.437, S), P(0.488, 0.742, S), P(0.205, 0.688, S)]
    right = [P(0.795, 0.382, S), P(0.512, 0.437, S), P(0.512, 0.742, S), P(0.795, 0.688, S)]
    d.polygon(left, fill=WHITE)
    d.polygon(right, fill=OFFWHITE)

    # ---- garis teks di halaman ----
    lw = max(2, int(S * 0.011))
    for i in range(3):
        y0 = 0.475 + i * 0.062
        d.line([P(0.245, y0, S), P(0.445, y0 + 0.034, S)], fill=LINE, width=lw)
        d.line([P(0.555, y0 + 0.034, S), P(0.755, y0, S)], fill=LINE, width=lw)

    # ---- bulan sabit emas di atas mushaf ----
    r1 = S * 0.075
    cx1, cy1 = S * 0.5, S * 0.18
    d.ellipse([cx1 - r1, cy1 - r1, cx1 + r1, cy1 + r1], fill=GOLD)
    r2 = S * 0.063
    cx2, cy2 = S * 0.542, S * 0.157
    cut = bg.crop((int(cx2 - r2), int(cy2 - r2), int(cx2 + r2), int(cy2 + r2)))
    cmask = Image.new('L', cut.size, 0)
    ImageDraw.Draw(cmask).ellipse([0, 0, 2 * r2 - 1, 2 * r2 - 1], fill=255)
    img.paste(cut, (int(cx2 - r2), int(cy2 - r2)), cmask)

    # ---- bintang kecil emas ----
    r = S * 0.03
    cx, cy = S * 0.615, S * 0.155
    k = r * 0.30
    star = [
        (cx, cy - r), (cx + k, cy - k), (cx + r, cy), (cx + k, cy + k),
        (cx, cy + r), (cx - k, cy + k), (cx - r, cy), (cx - k, cy - k),
    ]
    d.polygon(star, fill=GOLD)

    return img.resize((size, size), Image.LANCZOS)


def blob_sha(data):
    h = hashlib.sha1()
    h.update(('blob %d\0' % len(data)).encode())
    h.update(data)
    return h.hexdigest()


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    for s in (192, 512):
        path = os.path.join(OUT_DIR, 'icon-%d.png' % s)
        make_icon(s).save(path, 'PNG', optimize=True)
        data = open(path, 'rb').read()
        assert data[:8] == b'\x89PNG\r\n\x1a\n', 'signature PNG salah: ' + path
        chk = Image.open(io.BytesIO(data))
        assert chk.size == (s, s), 'ukuran salah: %s' % (chk.size,)
        px = list(chk.convert('RGB').getdata())
        nonflat = sum(1 for c in px if c != (255, 255, 255))
        md5 = hashlib.md5(data).hexdigest()
        pmd5 = hashlib.md5(repr(px).encode()).hexdigest()
        print('%s: %dx%d bytes=%d md5=%s piksel=%s blob=%s non-putih=%.1f%%'
              % (os.path.basename(path), s, s, len(data), md5, pmd5,
                 blob_sha(data), 100.0 * nonflat / len(px)))
    print('IKON OK')


if __name__ == '__main__':
    main()
