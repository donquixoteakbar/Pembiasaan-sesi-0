const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = file => fs.readFileSync(file, 'utf8');
const base = 'https://donquixoteakbar.github.io/Pembiasaan-sesi-0/';
const version = require('../package.json').version;

function pembuatTautan() {
  const ctx = { window: {}, URL, location: new URL('index.html#tes', base) };
  vm.runInNewContext(read('js/v27-addon.js') + '\n' + read('js/fitur-tambahan.js'), ctx);
  return ctx;
}

test('tautan pendek dan langsung membuka laporan yang sama untuk setiap penerima', async () => {
  const worker = (await import('../worker/murid-link.mjs')).default;
  const { bangunUrlLihat, bangunUrlWali } = pembuatTautan();
  for (const [buat, path, target] of [
    [direct => bangunUrlLihat(' demo-309 ', 'murid', direct), 'm/DEMO-309', 'lihat.html#k=DEMO-309&r=murid'],
    [direct => bangunUrlLihat('demo-309', 'walikelas', direct), 'w/DEMO-309', 'lihat.html#k=DEMO-309&r=walikelas'],
    [direct => bangunUrlWali('demo-309', 'a_77', direct), 'o/DEMO-309/a_77', 'wali.html#w=DEMO-309&m=a_77']
  ]) {
    assert.equal(buat(), 'https://murid.donquixoteakbar70.workers.dev/' + path);
    const result = await worker.fetch(new Request(buat()));
    assert.equal(result.status, 302);
    assert.equal(result.headers.get('cache-control'), 'no-store');
    assert.equal(result.headers.get('location'), base + target);
    assert.equal(buat(true), base + target);
  }
});

test('kode dan ID lama di luar format Worker tetap dapat dibagikan', () => {
  const { bangunUrlLihat, bangunUrlWali } = pembuatTautan();
  assert.equal(bangunUrlLihat('a_b', 'murid'), base + 'lihat.html#k=A_B&r=murid');
  assert.equal(bangunUrlWali('abc', 'x&y'), base + 'wali.html#w=ABC&m=x%26y');
});

test('halaman guru, murid dan wali memakai konfigurasi lengkap yang sama dengan cache', async () => {
  const config = read('js/config.js');
  assert.doesNotMatch(config, /^PLACEHOLDER\s*$/m);
  const ctx = {
    URL, Request, Response,
    self: { registration: { scope: base }, addEventListener() {} }
  };
  vm.runInNewContext(read('sw.js') + '\nthis.path = CONFIG_URL;', ctx);
  for (const file of ['index.html', 'lihat.html', 'wali.html']) {
    const html = read(file).replaceAll('&amp;', '&');
    assert.ok(html.includes('src="' + ctx.path + '"'), file);
    for (const [, v] of html.matchAll(/src="js\/[^"]+\?v=([\d.]+)/g)) assert.equal(v, version, file);
  }
  const saved = new Map();
  const cache = {
    put: (req, res) => { saved.set(req.url, res); return Promise.resolve(); },
    match: async req => saved.get(req.url)?.clone()
  };
  ctx.caches = { open: async () => cache };
  const old = new Request(base + 'js/config.js?v=' + version);
  const current = new Request(base + ctx.path);
  ctx.fetch = async () => new Response(config);
  assert.equal(await (await ctx.networkFirst(current, false)).text(), config);
  ctx.fetch = async () => new Response('// terpotong\nPLACEHOLDER');
  await assert.rejects(ctx.ambilKonfigurasi(current), /belum lengkap/);
  assert.equal(await (await ctx.networkFirst(old, false)).text(), config);
  ctx.fetch = async () => { throw Error('offline'); };
  assert.equal(await (await ctx.networkFirst(current, false)).text(), config);
});

test('daftar modul hanya menandai versi terkini sebagai rilis aktif', () => {
  const aktif = [];
  for (const [, file] of read('index.html').matchAll(/src="(js\/v\d+-[^"]+\.js)\?v=/g)) {
    const src = read(file);
    if (src.includes('JURNAL_ADDON_REGISTRY') && /\bactive:\s*true/.test(src)) aktif.push(file);
  }
  assert.deepEqual(aktif, ['js/v' + version.replaceAll('.', '') + '-addon.js']);
});
