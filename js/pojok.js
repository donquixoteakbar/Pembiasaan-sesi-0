// Nomor halaman cetak Mushaf Madinah (Hafs). Halaman peralihan tetap utuh.
const Pojok = (() => {
  const starts = [1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582,605];
  // Batas juz dari Tanzil Quran Metadata © Tanzil.info, CC BY, https://tanzil.net/docs/quran_metadata
  const verses = ["1:1", "2:142", "2:253", "3:93", "4:24", "4:148", "5:82", "6:111", "7:88", "8:41", "9:93", "11:6", "12:53", "15:1", "17:1", "18:75", "21:1", "23:1", "25:21", "27:56", "29:46", "33:31", "36:28", "39:32", "41:47", "46:1", "51:31", "58:1", "67:1", "78:1"];
  const source = 'https://www.mp3quran.net/api/quran_pages_svg/';
  const byId = id => document.getElementById(id);
  let db, job, url, requestId = 0;
  function pages(j) {
    const last = starts[j] - ([3,6,10,25].includes(j) ? 0 : 1);
    return Array.from({length:last-starts[j-1]+1},(_,k)=>starts[j-1]+k);
  }
  async function access(action, mode='readonly') {
    if (!db) db = await new Promise((resolve,reject)=>{
      const r=indexedDB.open('JurnalMushafMadinah',1);
      r.onupgradeneeded=()=>r.result.createObjectStore('lembar');
      r.onerror=()=>reject(r.error);
      r.onsuccess=()=>resolve(r.result);
    });
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('lembar',mode);
      const r=action(tx.objectStore('lembar'));
      tx.oncomplete=()=>resolve(r.result);
      tx.onabort=()=>reject(tx.error);
    });
  }
  function message(s) {
    if(byId('pojokStatus')) byId('pojokStatus').textContent=s;
  }
  function release() {
    requestId++;
    if(url) URL.revokeObjectURL(url);
    url=null;
  }
  async function read(j,n) {
    if(!pages(j).includes(n)) return;
    release();
    const token=requestId;
    try {
      const blob=await access(s=>s.get(n));
      if(token!==requestId) return;
      if(!blob) return open(j);
      url=URL.createObjectURL(blob);
      const list=pages(j);
      showModal('Juz '+j+' · Halaman '+n, `
        <div class="jrow">
          <button class="btn" ${n===list.at(-1)?'disabled':''} onclick="Pojok.read(${j},${n+1})">← Lanjut</button>
          <select aria-label="Halaman mushaf" onchange="Pojok.read(${j},+this.value)">${list.map(p=>'<option '+(n===p?'selected':'')+'>'+p+'</option>').join('')}</select>
          <button class="btn" ${n===list[0]?'disabled':''} onclick="Pojok.read(${j},${n-1})">Sebelum →</button>
        </div>
        <img id="mushafPage" src="${url}" alt="Mushaf Madinah halaman ${n}" style="display:block;background:white;width:100%;padding:8px;border-radius:8px">
        <small>MP3Quran · Juz ${j} mulai QS ${verses[j-1]} (Tanzil.info). Perbesar dengan dua jari. Halaman peralihan juz ditampilkan utuh.</small>`,
        {onBack:()=>open(j)});
      try { localStorage.setItem('pojok-'+j,n); } catch {}
    } catch { showToast('Halaman tidak dapat dibaca. Periksa penyimpanan perangkat.','error'); }
  }
  async function status(j) {
    const list=pages(j);
    byId('readJuz').disabled=true;
    byId('downloadJuz').disabled=true;
    const keys=await access(s=>s.getAllKeys());
    if(+byId('juzSelect')?.value!==j) return;
    const count=list.filter(n=>keys.includes(n)).length;
    message('Mulai QS '+verses[j-1]+' · Halaman '+list[0]+'–'+list.at(-1)+' • '+count+' dari '+list.length+' tersimpan');
    byId('readJuz').disabled=count!==list.length;
    byId('downloadJuz').disabled=count===list.length || !!job;
    byId('downloadJuz').textContent=count===list.length?'Sudah diunduh':count?'Lanjutkan unduhan':'Unduh juz ini';
  }
  function open(j=1) {
    if(!Number.isInteger(j)||j<1||j>30) j=1;
    release();
    if(job) j=job.j;
    showModal('Al-Qur’an Pojok',`
      <div class="card jpanel"><b>Mushaf Madinah · Hafs</b>
      <p>604 halaman dari MP3Quran. Tata letak 15 baris dengan halaman pembuka khusus. Pilih satu juz dan unduh lewat Wi-Fi. Siapkan sekitar 15 MB per juz.</p>
      <select aria-label="Pilih juz" id="juzSelect" onchange="Pojok.status(+this.value)" ${job?'disabled':''}>${starts.slice(0,30).map((_,k)=>'<option value="'+(k+1)+'" '+(j===k+1?'selected':'')+'>Juz '+(k+1)+'</option>').join('')}</select>
      <p role="status" id="pojokStatus"></p>
      <button class="btn" disabled id="downloadJuz" onclick="Pojok.download()">Unduh juz ini</button>
      <button class="btn alt" id="stopJuz" ${job?'':'hidden'} onclick="Pojok.stop()">Hentikan unduhan</button>
      <button class="btn alt" disabled id="readJuz" onclick="Pojok.resume()">Baca dari halaman terakhir</button>
      <small>Batas juz © Tanzil.info (CC BY). Disimpan di IndexedDB peramban ini. Menghapus data situs juga menghapus halaman unduhan. Mushaf terpisah dari cadangan jurnal.</small></div>`,{onBack:byId('mainApp').classList.contains('hidden')?tutupModal:bukaPengaturan});
    status(j).catch(()=>message('IndexedDB tidak tersedia. Izinkan penyimpanan situs.'));
  }
  async function download() {
    if(job || !byId('juzSelect')) return;
    const j=+byId('juzSelect').value;
    const list=pages(j);
    job={j,controller:new AbortController()};
    open(j);
    let result;
    try {
      const keys=await access(s=>s.getAllKeys());
      for(const n of list){
        if(job.controller.signal.aborted) throw new DOMException('Stop','AbortError');
        if(keys.includes(n)) continue;
        message('Mengunduh halaman '+n+' • '+(list.indexOf(n)+1)+' / '+list.length);
        const r=await fetch(source+String(n).padStart(3,'0')+'.svg',{signal:job.controller.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
        if(!r.ok) throw Error();
        const svg=await r.text();
        const doc=new DOMParser().parseFromString(svg,'image/svg+xml');
        if(doc.documentElement.localName!=='svg'|| !doc.querySelector('path') || doc.querySelector('parsererror,script,foreignObject')) throw Error();
        await access(s=>s.put(new Blob([svg],{type:'image/svg+xml'}),n),'readwrite');
      }
      result='Juz '+j+' siap dibaca offline.';
    } catch(e) {
      result=e.name==='AbortError'?'Unduhan dihentikan.':e.name==='QuotaExceededError'?'Ruang tidak cukup. Kosongkan ruang perangkat.':'Unduhan terhenti. Periksa jaringan dan lanjutkan unduhan.';
    } finally {
      job=null;
      if(byId('juzSelect') && byId('modalOverlay').classList.contains('show')) open(j);
      showToast(result);
    }
  }
  function resume(){
    const j=+byId('juzSelect').value;
    let n;
    try { n=+localStorage.getItem('pojok-'+j); } catch {}
    read(j,pages(j).includes(n)?n:starts[j-1]);
  }
  return {open,read,status,download,resume,pages,release,stop:()=>job?.controller.abort()};
})();
