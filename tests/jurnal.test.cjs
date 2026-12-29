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
    syncDebounceTimer:null, localMedia:{}, APP_VERSION:'3.0.5', DEVICE_ID:'one',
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
  const current='jurnal-hafalan-v3.0.5',old='jurnal-hafalan-v3.0.3';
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
  for(const r of ctx.CHANGELOG_DATA){
    assert.ok(ctx.html.includes(r.ver));
    for(const list of [r.added,r.simplified]){
      assert.ok(Array.isArray(list),r.ver);
      for(const item of list) assert.ok(ctx.html.includes(item));
    }
  }
  for(const bab of ctx.PANDUAN_BAB) assert.ok(bab.title && bab.langkah.length);
  const text=JSON.stringify(ctx.PANDUAN_BAB);
  for(const label of ['Kirim ke Cloud','Tarik dari Cloud','Unduh cadangan sebelum perubahan','Unduh versi Cloud sebelum konflik','Pulihkan File','v'+ctx.APP_VERSION]) assert.ok(text.includes(label),label);
});

test('30 juz mencakup 604 halaman, termasuk empat batas di tengah halaman',()=>{
  const pages=vm.runInNewContext(read('js/pojok.js')+'\nPojok.pages');
  const all=Array.from({length:30},(_,i)=>pages(i+1)).flat();
  assert.deepEqual([...new Set(all)],Array.from({length:604},(_,i)=>i+1));
  assert.deepEqual(all.filter((n,i)=>i && all[i-1]===n),[62,121,201,502]);
  assert.equal(pages(30)[0],582);
  assert.equal(pages(30).at(-1),604);
  assert.doesNotMatch(read('sw.js').split('const CORE_ASSETS = [')[1].split('];')[0],/quran_pages_svg/);
});

test('periode melintasi pergantian tahun, Senin dan tahun kabisat',()=>{
  const js=read('js/jurnal305.js');
  const period=vm.runInNewContext(js.slice(js.indexOf('function period('),js.indexOf('function progress('))+'period');
  assert.equal(period('2026-01-01',0),'2025-12-31');
  assert.equal(period('2024-03-01',2),'2024-02-29');
  assert.equal(period('2026-12-28',1),'2026-12-27');
  assert.equal(period('2027-01-03',1),'2026-12-27');
});

test('fitur rilis dan pilihan tampilan tercakup dalam panduan',()=>{
  const guide=read('js/panduan-data.js').toLowerCase();
  const version=read('js/config.js').split('const CHANGELOG_DATA = [')[1].split("ver: 'Versi 3.0.4")[0].toLowerCase();
  for(const name of ['al-qur’an pojok','hybrid premium','bingkai guru','progres kelas','redo','aksi cepat','piagam','ringkasan pribadi','latihan di rumah','hemat baterai','hemat kuota','chrome','lini masa']){
    assert.ok(guide.includes(name),'Panduan: '+name);
    assert.ok(version.includes(name),'Riwayat: '+name);
  }
  const source=read('js/jurnal305.js');
  const menu=vm.runInNewContext(source.slice(source.indexOf('const choices='),source.indexOf('const prefs='))+'choices');
  for(const [name] of Object.values(menu)) assert.ok(guide.includes(name.toLowerCase()),name);
});

test('batal massal, undo dan redo melindungi aspek serta data jurnal pengganti',async()=>{
  const src=read('js/table-simak.js');
  const date='2026-12-29';
  const rec={marks:{},attendance:{2:'S'},aspek:{1:'tartil'}};
  const ctx={isPeerReadOnlyMode:false,undoStack:[],currentDate:date,
    state:{students:[{id:1,name:'A'},{id:2,name:'B'}],surahs:[{id:3,name:'A',ranges:['1-3']}],history:{[date]:rec}},
    ensureDayHistory:()=>rec,confirm:()=>false,document:{getElementById:()=>null},
    perbaruiHeaderUI:noop,tutupModal:noop,renderTabel:noop,saveState:noop,showToast:noop};
  vm.runInNewContext(src.slice(src.indexOf('const redoStack'),src.indexOf('// RENDER TABEL PENILAIAN'))+
    src.slice(src.indexOf('async function terapkanNilaiMassal'),src.indexOf('// MODE SIMAK SATU PER SATU')),ctx);
  await ctx.terapkanNilaiMassal(3,0,'good');
  assert.equal(ctx.undoStack.length,0);
  ctx.confirm=()=>true;
  await ctx.terapkanNilaiMassal(3,0,'good');
  assert.equal(rec.marks['1_3_0'],'good');
  assert.equal(rec.marks['2_3_0'],undefined);
  await ctx.undoLastAction();
  assert.equal(rec.marks['1_3_0'],undefined);
  await ctx.redoLastAction();
  assert.equal(rec.marks['1_3_0'],'good');
  assert.equal(rec.aspek[1],'tartil');
  ctx.state.history={};
  await ctx.undoLastAction();
  assert.deepEqual(ctx.state.history,{});
});
