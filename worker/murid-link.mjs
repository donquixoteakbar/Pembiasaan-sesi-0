/**
 * murid — Worker Tautan Pendek Jurnal Hafalan (v3.0.9)
 * =====================================================
 * Memperpendek tautan yang dibagikan guru lewat menu Bagikan aplikasi:
 *
 *   /m/<KODE>             →  lihat.html#k=<KODE>&r=murid       (tabel kelas + profil teman)
 *   /murid/<KODE>         →  sama dengan /m/<KODE>
 *   /w/<KODE>             →  lihat.html#k=<KODE>&r=walikelas   (pantau perkembangan kelas)
 *   /wali/<KODE>          →  sama dengan /w/<KODE>
 *   /o/<KODE>/<ID>        →  wali.html#w=<KODE>&m=<ID>         (laporan orang tua per murid)
 *   /ortu/<KODE>/<ID>     →  sama dengan /o/<KODE>/<ID>
 *   /<KODE>               →  dianggap /m/<KODE> (peran murid)
 *
 * Tujuan redirect selalu ke GitHub Pages (origin yang sama dengan aplikasi
 * utama) supaya Studio Profil, cache offline PWA, dan data jurnal tetap
 * 100% berfungsi tanpa perubahan apa pun. Worker ini TIDAK menyimpan data —
 * hanya membalikkan redirect 302. Sumber resmi: worker/murid-link.mjs di repo.
 */
const DASAR_LIHAT = 'https://donquixoteakbar.github.io/Pembiasaan-sesi-0/lihat.html';
const DASAR_WALI = 'https://donquixoteakbar.github.io/Pembiasaan-sesi-0/wali.html';
const KODE_OK = /^[A-Za-z0-9][A-Za-z0-9-]{0,31}$/;
const ID_OK = /^[A-Za-z0-9_-]{1,64}$/;

const reply = (msg, status) =>
  new Response(msg, {
    status,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
  });

export default {
  async fetch(request) {
    let pathname = '/';
    try {
      pathname = decodeURIComponent(new URL(request.url).pathname);
    } catch (e) {
      return reply('Tautan tidak valid.', 400);
    }
    const seg = pathname.replace(/\/+$/, '').split('/').filter(Boolean);

    if (seg.length === 0) {
      return reply(
        'Worker tautan pendek Jurnal Hafalan.\nGunakan /m/<KODE> (murid), /w/<KODE> (wali kelas), atau /o/<KODE>/<ID-Murid> (laporan orang tua).',
        200,
      );
    }
    if (seg.length > 3) return reply('Tautan tidak valid.', 400);

    let role = 'murid';
    let kode = seg[0];
    let idMurid = null;

    if (seg.length >= 2) {
      const pre = seg[0].toLowerCase();
      if (pre === 'm' || pre === 'murid') role = 'murid';
      else if (pre === 'w' || pre === 'wali') role = 'walikelas';
      else if (pre === 'o' || pre === 'ortu') role = 'ortu';
      else {
        return reply('Tautan tidak valid. Gunakan /m/<KODE>, /w/<KODE>, atau /o/<KODE>/<ID-Murid>.', 404);
      }
      kode = seg[1];
      if (role === 'ortu') {
        if (seg.length !== 3 || !ID_OK.test(seg[2])) {
          return reply('Tautan laporan wali murid tidak valid.', 404);
        }
        idMurid = seg[2];
      } else if (seg.length !== 2) {
        return reply('Tautan tidak valid.', 404);
      }
    }

    if (!KODE_OK.test(kode)) return reply('Kode Jurnal tidak valid.', 404);

    let tujuan;
    if (role === 'ortu') {
      tujuan = DASAR_WALI + '#w=' + encodeURIComponent(kode.toUpperCase()) + '&m=' + encodeURIComponent(idMurid);
    } else {
      tujuan =
        DASAR_LIHAT + '#k=' + encodeURIComponent(kode.toUpperCase()) + '&r=' + (role === 'walikelas' ? 'walikelas' : 'murid');
    }
    return new Response(null, { status: 302, headers: { Location: tujuan, 'Cache-Control': 'no-store' } });
  },
};
