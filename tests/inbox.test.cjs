const test = require('node:test'),
  assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
test('antrean Studio lintas perangkat, PIN, kode pribadi, Prestasi dan persetujuan', async () => {
  const api = (await import('../worker/studio.mjs')).default;
  const db = new DatabaseSync(':memory:');
  db.exec(fs.readFileSync('worker/schema.sql', 'utf8'));
  db.exec('CREATE TABLE journals (sync_id TEXT PRIMARY KEY,pin TEXT,payload TEXT)');
  const state = {
    students: [{ id: 55 }],
    surahs: [{ id: 'a', ranges: ['1', '2'] }],
    history: { '2025-01-01': { marks: { '55_a_0': 'good' } } },
  };
  db.prepare('INSERT INTO journals VALUES(?,?,?)').run('J', '9876', JSON.stringify(state));
  const DB = {
    prepare(q) {
      return {
        bind(...args) {
          const run = db.prepare(q);
          return {
            first: () => run.get(...args),
            run: () => ({ meta: run.run(...args) }),
            all: () => ({ results: run.all(...args) }),
          };
        },
      };
    },
    batch: (rows) => rows.map((x) => x.run()),
  };
  async function call(action, params = {}, status = 200) {
    const body = JSON.stringify({ action, journal: 'J', pupil: '55', ...params });
    const r = await api.fetch(
      new Request('https://example.test/studio', {
        method: 'POST',
        headers: { Origin: 'https://donquixoteakbar.github.io', 'Content-Length': String(body.length) },
        body,
      }),
      { DB },
    );
    const data = await r.json();
    assert.equal(r.status, status, action + JSON.stringify(data));
    return data;
  }
  const teacher = { pin: '9876' };
  await call('codes', { pin: '0000' }, 403);
  const { code } = (await call('codes', teacher)).items[0];
  const design = { cover: 4, ring: 0, face: 21, evolve: true, motion: true, fx: 2 };
  await call('submit', { code: '000000', design }, 403);
  await call('submit', { code, design: { ...design, ring: 11 } }, 403);
  await call('submit', { code, design: { ...design, cover: 94 } }, 403);
  await call('submit', { code, design: { ...design, face: 'url' } }, 400);
  await call('submit', { code, design: { ...design, ring: 62 } });
  await call('submit', { code, design }, 409);
  const { ticket } = await call('status', { code });
  assert.equal((await call('count', teacher)).count, 1);
  await call('list', { code }, 403);
  assert.equal((await call('list', teacher)).items[0].proposal.ring, 62);
  await call('resolve', { ticket, code }, 403);
  const { lease } = await call('reserve', { ticket, ...teacher });
  await call('reserve', { ticket, ...teacher }, 409);
  await call('withdraw', { ticket, code }, 409);
  assert.equal((await call('status', { code })).status, 'saving');
  await call('resolve', { ticket, ...teacher, approve: true, lease });
  assert.equal((await call('status', { code })).status, 'approved');
  await call('submit', { code, design });
  await call('resolve', { ticket, ...teacher }, 409);
  await call('withdraw', { code, ticket: (await call('status', { code })).ticket });
  assert.equal((await call('count', teacher)).count, 0);
  const R = globalThis.StudioRules;
  state.arsipSemester = [
    { surahs: [{ id: 'b', ranges: ['1'] }], history: { '2025-01-01': { marks: { '55_b_0': 'mid' } } } },
  ];
  assert.equal(R.score(state, 55).pct, 66);
  assert.equal(R.locked(11, R.score(state, 55)), true);
  state.history['2025-01-01'].marks['55_a_1'] = 'good';
  assert.equal(R.locked(11, R.score(state, 55)), false);
  assert.equal(R.locked(11, R.score({ ...state, arsipSemester: [] }, 55)), true);
  assert.equal(db.prepare('SELECT payload FROM journals').get().payload.includes('studio'), false);
  db.close();
});
