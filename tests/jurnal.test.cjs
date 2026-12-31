const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const read = path => require('node:fs').readFileSync(path, 'utf8');
const source = read('js/storage.js');
const noop = () => {};

function fixture() {
  const db = new Map(), sent = [], events = {};
  let timer;
  const ctx = {
    state: {syncId:'A', setupDone:true, students:[], history:{a:1,b:2}, updatedAt:20, customMediaSync:{}},
    remote: {syncId:'A', students:[], history:{a:1}, updatedAt:10, deviceId:'other'},
    JurnalDB: {
      get: async k => db.get(k),
      set: async (k,v) => { db.set(k,structuredClone(v)); return true; }
    },
    localStorage: {getItem:k=>db.get(k), setItem:(k,v)=>db.set(k,v), removeItem:k=>db.delete(k)},
    setTimeout: fn => { timer=fn; }, clearTimeout:()=>{timer=null;},
    window: {addEventListener:(k,f)=>events[k]=f},
    syncDebounceTimer:null, localMedia:{}, APP_VERSION:'3.0.9', DEVICE_ID:'one',
    isPeerReadOnlyMode:false, mediaSyncKotor:false, isCloudConfigured:()=>true,
    syncMediaToStatePayload:noop, hydrateLocalMediaFromState:noop, confirm:()=>false,
    hitungHashState:s=>JSON.stringify(s.history),
    cloudGetRow:async()=>({payload:ctx.remote}),
    cloudUpsertRow:async r=>{sent.push(r.payload);ctx.remote=r.payload;},
    showToast:noop, showLoading:noop, hideLoading:noop, terapkanTemaDanUkuran:noop,
    perbaruiHeaderUI:noop, renderTabel:noop, updateSyncDot:s=>{ctx.status=s;}
  };
  vm.runInNewContext(source.slice(source.indexOf('let revisiLokal'),source.indexOf('function eksporBackupJSON')),ctx);
  return {ctx,db,sent,events,flush:async()=>{timer();await new Promise(setImmediate);}};
}

test('tarik manual dibatalkan dan tarik otomatis mengabaikan Cloud lama',async()=>{
  const {ctx}=fixture();
  for(const silent of [true,false]){
    await ctx.cekUpdateDariServer(silent);
    assert.equal(ctx.state.history.b,2);
  }
});
test('tarik disetujui menyimpan cadangan sebelum mengganti data',async()=>{
  const {ctx,db}=fixture();
  ctx.confirm=()=>true;
  await ctx.cekUpdateDariServer(false);
  assert.equal(db.get('sebelum_ganti_A').state.history.b,2);
  assert.equal(ctx.state.updatedAt,10);
});
test('cadangan gagal membatalkan penggantian',async()=>{
  const {ctx}=fixture();
  ctx.confirm=()=>true;
  ctx.JurnalDB.set=async()=>false;
  await ctx.cekUpdateDariServer(false);
  assert.equal(ctx.state.updatedAt,20);
  assert.equal(ctx.status,'error');
});
test('perubahan saat pengiriman tersimpan di pengiriman kedua',async()=>{
  const {ctx,sent,flush}=fixture();
  const send=ctx.cloudUpsertRow;
  ctx.cloudUpsertRow=async r=>{
    await send(r);
    ctx.cloudUpsertRow=send;
    ctx.state.history.b=3;
    await ctx.saveState();
    await ctx.kirimKeOnlineOtomatis(false);
  };
  await ctx.kirimKeOnlineOtomatis(false);
  await flush();
  assert.deepEqual(sent.map(s=>s.history.b),[2,3]);
  assert.equal(ctx.belumTerkirim('A'),false);
});
test('kembali online mengirim antrean',async()=>{
  const {ctx,sent,events,flush}=fixture();
  const send=ctx.cloudUpsertRow;
  ctx.cloudUpsertRow=async()=>{throw Error('offline');};
  await ctx.kirimKeOnlineOtomatis(false);
  assert.equal(ctx.belumTerkirim('A'),true);
  ctx.cloudUpsertRow=send;
  events.online();
  await flush();
  assert.equal(sent.length,1);
});
test('perubahan perangkat lain menahan pengiriman otomatis',async()=>{
  const {ctx,db,sent}=fixture();
  db.set('cloud_revisi_A',5);
  await ctx.kirimKeOnlineOtomatis(false);
  assert.equal(sent.length,0);
  assert.equal(ctx.belumTerkirim('A'),true);
  assert.match(ctx.lastSyncErrorMsg,/perangkat lain/);
});
test('aktivasi hanya menghapus cache jurnal usang',async()=>{
  const handlers={},removed=[];
  const current='jurnal-hafalan-v3.0.9',old='jurnal-hafalan-v3.0.8';
  vm.runInNewContext(read('sw.js'),{
    self:{addEventListener:(k,f)=>handlers[k]=f,clients:{claim:noop}},
    caches:{keys:async()=>['lain',old,current],delete:k=>removed.push(k)}
  });
  let done;
  handlers.activate({waitUntil:p=>{done=p;}});
  await done;
  assert.deepEqual(removed,[old]);
});
test('perubahan lokal selama tarik otomatis dipertahankan',async()=>{
  const {ctx}=fixture();
  ctx.cloudGetRow=async()=>{
    ctx.state.history.b=7;
    await ctx.saveState();
    return {payload:{...ctx.remote,updatedAt:Date.now()+5000}};
  };
  await ctx.cekUpdateDariServer(true);
  assert.equal(ctx.state.history.b,7);
  assert.equal(ctx.belumTerkirim('A'),true);
});
test('mode pantau tidak mengirim atau mengganti jurnal',async()=>{
  const {ctx,sent}=fixture();
  ctx.isPeerReadOnlyMode=true;
  ctx.confirm=()=>true;
  await ctx.kirimKeOnlineOtomatis();
  await ctx.cekUpdateDariServer(false);
  assert.equal(ctx.state.updatedAt,20);
  assert.equal(sent.length,0);
});

test('riwayat semua rilis dan panduan dapat dibaca pada versi aktif',()=>{
  const config=read('js/config.js');
  const guide=read('js/settings-guide.js');
  const ctx={escapeHTML:String,showModal:(_,html)=>{ctx.html=html;}};
  vm.runInNewContext([
    config.slice(config.indexOf('const APP_VERSION'),config.indexOf('\n];')+3),
    read('js/panduan-data.js'),
    guide.slice(guide.indexOf('function bukaRiwayatVersi()')),
    'Object.assign(this,{APP_VERSION, CHANGELOG_DATA, PANDUAN_BAB});'
  ].join('\n'),ctx);
  assert.equal(ctx.APP_VERSION,JSON.parse(read('package.json')).version);
  assert.equal(ctx.CHANGELOG_DATA[0].ver,'Versi '+ctx.APP_VERSION+' (Rilis Terbaru)');
  assert.equal(ctx.CHANGELOG_DATA.filter(x=>x.ver.includes('Rilis Terbaru')).length,1);
  ctx.bukaRiwayatVersi();
  const listHtml = ctx.html;
  for(let i=0; i<ctx.CHANGELOG_DATA.length; i++){
    const r = ctx.CHANGELOG_DATA[i];
    assert.ok(listHtml.includes(r.ver), 'daftar versi tidak memuat ' + r.ver);
    ctx.bukaDetailVersi(i);
    assert.ok(ctx.html.includes(r.ver), 'detail versi tidak memuat ' + r.ver);
    for(const list of [r.added,r.simplified]){
      assert.ok(Array.isArray(list),r.ver);
      for(const item of list) assert.ok(ctx.html.includes(item), 'detail ' + r.ver + ' tidak memuat: ' + item);
    }
  }
  for(const bab of ctx.PANDUAN_BAB) assert.ok(bab.title && bab.langkah.length);
  const text=JSON.stringify(ctx.PANDUAN_BAB);
  for(const label of ['Kirim ke Cloud','Tarik dari Cloud','Unduh cadangan sebelum perubahan','Unduh versi Cloud sebelum konflik','Pulihkan File','v'+ctx.APP_VERSION]) assert.ok(text.includes(label),label);
});
