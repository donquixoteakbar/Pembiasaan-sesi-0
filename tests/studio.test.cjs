const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function fixture() {
  const records = new Map();
  const child = {};
  const noop = () => {};
  const st = { id: 5, name: 'Contoh', bingkai: 'klasik' };
  const ctx = {
    structuredClone,
    currentDate: '2026-12-29',
    isPeerReadOnlyMode: false,
    localMedia: {},
    state: { syncId: 'kelas-A', students: [st], pin: '1234', history: {} },
    document: {
      createElement: () => ({
        style: {},
        contentWindow: child,
        append: noop,
        setAttribute: noop,
        showModal: noop,
        close: noop,
        remove: noop,
      }),
      body: { append: noop, classList: { contains: () => false } },
    },
    getStudentPhotoSrc: () => '',
    saveState: async () => true,
    renderTabel: noop,
    bukaProfilLengkapMurid: noop,
    hitungStatusTuntasRoomMurid: () => ({ mode: 'aktif', tuntas: 1, total: 4 }),
    JurnalDB: {
      get: async (k) => records.get(k),
      set: async (k, v) => {
        records.set(k, v);
        return true;
      },
      open: async () => true,
    },
  };
  ctx.window = ctx;
  for (const script of ['rules', 'art', 'profil'])
    vm.runInNewContext(fs.readFileSync('js/studio-' + script + '.js', 'utf8'), ctx);
  ctx.launch = async () => {
    await ctx.StudioProfil.open(5);
    return ctx.StudioProfil.connect(child);
  };
  return ctx;
}

test('95 paket, 20 avatar, gambar aman dan galeri offline', () => {
  const { StudioArt: a } = fixture();
  assert.equal(new Set(a.names).size, 95);
  assert.equal(new Set(a.order).size, 95);
  for (const id of a.order) {
    assert.ok(a.valid(id) && a.cats[id] >= 1 && a.cats[id] <= 5);
    assert.doesNotMatch(
      a.art(id) + a.figure({ ring: id, face: null, evolve: true, motion: true }, 100, 'T'),
      /undefined|NaN/,
    );
  }
  assert.equal(a.files.length, 24);
  const sw = { self: { addEventListener: () => {} } };
  vm.runInNewContext(fs.readFileSync('sw.js', 'utf8') + ';this.core=CORE_ASSETS', sw);
  const css = fs.readFileSync('css/studio.css', 'utf8');
  for (let i = 0; i < 6; i++) assert.ok(css.includes('url(../assets/studio/set' + i + '.webp)'));
  for (const url of [
    ...a.avatars,
    ...Array.from({ length: 6 }, (_, i) => 'assets/studio/set' + i + '.webp'),
    'studio.html',
    'js/studio-art.js',
    'js/studio-editor.js',
    'css/studio.css',
  ]) {
    assert.ok(fs.existsSync(url) && sw.core.includes(url), url);
  }
  assert.equal(a.safePhoto('https://example.org/bad.jpg'), '');
  assert.equal(a.card({ studio: { ring: 200, cover: 1 } }, '', 100), '');
});

test('apresiasi membuka satu permintaan, hanya guru menyimpan, nilai dan bingkai lama tetap utuh', async () => {
  const c = fixture(),
    a = await c.launch();
  const design = { ring: 3, cover: 20, motion: true, evolve: true, fx: 1 };
  await assert.rejects(a.write('request', design), /Kesempatan/);
  assert.ok(a.unlock('0000'));
  await assert.rejects(a.write('save', { design }), /guru/);
  assert.equal(a.unlock('1234'), '');
  await a.write('award', { target: 75, praise: true, complete: false });
  a.lock();
  await a.write('request', design);
  assert.equal(c.state.students[0].studio, undefined);
  await assert.rejects(a.write('request', design), /Kesempatan/);
  a.close();
  const b = await c.launch();
  assert.equal(b.info.request.ring, 3);
  await b.write('withdraw');
  await b.write('request', design);
  b.unlock('1234');
  await b.write('save', { design });
  await assert.rejects(b.write('request', design), /Kesempatan/);
  assert.equal(c.state.students[0].studio.cover, 20);
  await b.write('remove');
  assert.equal(c.state.students[0].studio, undefined);
  assert.equal(c.state.students[0].bingkai, 'klasik');
  assert.deepEqual(c.state.history, {});
});

test('room, tanggal, mode pantau dan kegagalan simpan dilindungi', async () => {
  const c = fixture();
  c.isPeerReadOnlyMode = true;
  assert.equal(await c.launch(), null);
  c.isPeerReadOnlyMode = false;
  c.hitungStatusTuntasRoomMurid = () => ({ mode: 'aktif', total: 240, tuntas: 239 });
  const a = await c.launch();
  assert.equal(a.info.progress, 99);
  a.unlock('1234');
  c.saveState = async () => false;
  await assert.rejects(a.write('save', { design: { ring: 2, cover: 2, fx: 0 } }), /belum tersimpan/);
  assert.equal(c.state.students[0].studio, undefined);
  c.currentDate = '2026-12-28';
  await assert.rejects(a.write('remove'), /berubah/);
});
