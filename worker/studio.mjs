import '../js/studio-rules.js';
const R = globalThis.StudioRules;
const web = 'https://donquixoteakbar.github.io';
const headers = {
  'Access-Control-Allow-Origin': web,
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST,OPTIONS',
  'Cache-Control': 'no-store',
  Vary: 'Origin',
};
const reply = (data, status = 200) => Response.json(data, { status, headers });
const fail = (error, status = 400) => reply({ error }, status);
const uid = () => crypto.randomUUID();
const newCode = () => String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
async function route(req, db) {
  if (req.method === 'OPTIONS') return new Response(null, { headers });
  if (new URL(req.url).pathname !== '/studio') return fail('Studio Profil 3.0.8', 404);
  if (req.method !== 'POST' || req.headers.get('Origin') !== web) return fail('Gunakan tautan kelas.', 403);
  const n = Number(req.headers.get('Content-Length'));
  if (!n || n > 1800) return fail('Permintaan tidak sesuai.', 413);
  const data = await req.json().catch(() => null);
  if (!data || typeof data.journal !== 'string' || data.journal.length > 120)
    return fail('Kode jurnal tidak sesuai.');
  const journal = data.journal.trim().toUpperCase(),
    pupil = String(data.pupil ?? ''),
    action = data.action;
  if (!journal || pupil.length > 80) return fail('Periksa kelas atau murid.');
  const teacher = ['count', 'list', 'codes', 'reset', 'resolve', 'reserve', 'release'].includes(action);
  if (!teacher && !['submit', 'status', 'withdraw'].includes(action)) return fail('Aksi tidak sesuai.');
  const sql = (q, ...args) => db.prepare(q).bind(...args);
  const now = Date.now(),
    ip = req.headers.get('CF-Connecting-IP') || 'unknown';
  const token = Array.from(
    new Uint8Array(
      await crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode([ip, teacher, journal, Math.floor(now / 600000)].join(':')),
      ),
    ),
  ).join('-');
  const failures = await sql('SELECT hits FROM studio_throttle_v1 WHERE token=?', token).first();
  if (failures?.hits >= 8) return fail('Terlalu banyak percobaan. Tunggu 10 menit.', 429);
  const auth = teacher
    ? await sql(
        'SELECT 1 AS valid FROM journals WHERE sync_id=? AND pin=? AND length(pin)>=4',
        journal,
        String(data.pin || ''),
      ).first()
    : await sql(
        'SELECT status,ticket FROM studio_queue_v1 WHERE journal=? AND pupil=? AND code=?',
        journal,
        pupil,
        String(data.code || ''),
      ).first();
  if (!auth) {
    await sql(
      'INSERT INTO studio_throttle_v1(token,start,hits) VALUES(?,?,1) ON CONFLICT(token) DO UPDATE SET hits=hits+1',
      token,
      now,
    ).run();
    await sql('DELETE FROM studio_throttle_v1 WHERE start<?', now - 600000).run();
    return fail(
      teacher
        ? 'Periksa PIN Guru dan sinkronisasi jurnal.'
        : 'Periksa nama dan kode Studio. Minta kode pribadi dari guru.',
      403,
    );
  }
  // Persetujuan mengunci tiket sesaat. Penarikan atau persetujuan kedua tidak boleh menyalip.
  if (['list', 'status', 'reserve'].includes(action)) {
    const expired = await sql(
      "UPDATE studio_queue_v1 SET status='pending' WHERE journal=? AND status LIKE 'hold:%' AND changed<?",
      journal,
      now - 120000,
    ).run();
    if (action === 'status' && auth.status.startsWith('hold:'))
      return reply({ status: expired.meta.changes ? 'pending' : 'saving', ticket: auth.ticket });
  }
  const ticketId = String(data.ticket || '');
  const held = 'hold:' + String(data.lease || '');
  if (action === 'reserve' || action === 'release') {
    const reserve = action === 'reserve',
      lease = uid();
    const result = await sql(
      'UPDATE studio_queue_v1 SET status=?,changed=? WHERE journal=? AND pupil=? AND ticket=? AND status=?',
      reserve ? 'hold:' + lease : 'pending',
      now,
      journal,
      pupil,
      ticketId,
      reserve ? 'pending' : held,
    ).run();
    return result.meta.changes
      ? reply({ lease })
      : fail('Permintaan berubah atau sedang diproses. Muat ulang.', 409);
  }
  const pending = " FROM studio_queue_v1 WHERE journal=? AND status='pending'";
  if (action === 'count')
    return reply(
      await sql(
        "SELECT count(*) AS count FROM studio_queue_v1 WHERE journal=? AND (status='pending' OR (status LIKE 'hold:%' AND changed<?))",
        journal,
        now - 120000,
      ).first(),
    );
  if (action === 'list') {
    const list = await sql(
      'SELECT pupil,proposal,ticket,changed' + pending + ' ORDER BY changed LIMIT 250',
      journal,
    ).all();
    return reply({ items: list.results.map((r) => ({ ...r, proposal: JSON.parse(r.proposal) })) });
  }
  if (action === 'status') return reply(auth);
  if (action === 'resolve' || action === 'withdraw') {
    const next = action === 'withdraw' ? 'empty' : data.approve === true ? 'approved' : 'returned';
    const result = await sql(
      'UPDATE studio_queue_v1 SET proposal=NULL,status=?,changed=? WHERE journal=? AND pupil=? AND ticket=? AND status=?',
      next,
      now,
      journal,
      pupil,
      ticketId,
      next === 'approved' ? held : 'pending',
    ).run();
    return result.meta.changes ? reply({ status: next }) : fail('Permintaan sudah berubah. Muat ulang.', 409);
  }
  const row = await sql('SELECT payload FROM journals WHERE sync_id=?', journal).first();
  if (!row) return fail('Sinkronkan jurnal lebih dulu.', 404);
  const parsed = JSON.parse(row.payload);
  const state = await R.unpack(parsed.state || parsed);
  const ids = (state.students || []).map((x) => String(x.id));
  if (action === 'codes') {
    for (let i = 0; i < ids.length; i += 50)
      await db.batch(
        ids
          .slice(i, i + 50)
          .map((id) =>
            sql(
              'INSERT OR IGNORE INTO studio_queue_v1(journal,pupil,code) VALUES(?,?,?)',
              journal,
              id,
              newCode(),
            ),
          ),
      );
    const codes = await sql('SELECT pupil,code FROM studio_queue_v1 WHERE journal=?', journal).all();
    return reply({ items: codes.results.filter((x) => ids.includes(x.pupil)) });
  }
  if (!ids.includes(pupil)) return fail('Murid tidak terdaftar.', 404);
  if (action === 'reset') {
    const code = newCode();
    const result = await sql(
      "UPDATE studio_queue_v1 SET code=?,ticket=NULL,proposal=NULL,status='empty',changed=? WHERE journal=? AND pupil=? AND status NOT LIKE 'hold:%'",
      code,
      now,
      journal,
      pupil,
    ).run();
    if (!result.meta.changes) return fail('Permintaan sedang diproses. Coba lagi nanti.', 409);
    return reply({ code });
  }
  const d = R.clean(data.design);
  if (!d) return fail('Pilih gambar dari koleksi Studio.');
  const lock = R.blocked(d, R.score(state, pupil));
  if (lock !== undefined) return fail('Prestasi belum terbuka. ' + R.requirement(lock), 403);
  const ticket = uid();
  const result = await sql(
    "UPDATE studio_queue_v1 SET proposal=?,ticket=?,status='pending',changed=? WHERE journal=? AND pupil=? AND code=? AND status IN ('approved','returned','empty')",
    JSON.stringify(d),
    ticket,
    now,
    journal,
    pupil,
    String(data.code),
  ).run();
  return result.meta.changes
    ? reply({ ticket, status: 'pending' })
    : fail('Masih ada permintaan menunggu. Cek status.', 409);
}
export default {
  async fetch(request, env) {
    try {
      return await route(request, env.DB);
    } catch {
      return fail('Studio belum tersedia. Coba lagi nanti.', 503);
    }
  },
};
