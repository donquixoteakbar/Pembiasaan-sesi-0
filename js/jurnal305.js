const J305 = (() => {
  const el=id=>document.getElementById(id);
  const root=document.documentElement;
  const choices={
    size:['Ukuran sel','Normal','Ringkas','Besar'],
    quality:['Kualitas gerak','Otomatis','Rendah','Sedang','Tinggi'],
    load:['Animasi pemuatan','Hybrid Premium','Cincin','Sederhana'],
    frame:['Bingkai guru','Emas ganda','Zamrud','Tanpa bingkai'],
    diploma:['Desain piagam','Klasik emas','Safir','Zamrud'],
    side:['Jangkauan satu tangan','Kanan','Kiri'],
    fav:['Aksi favorit','Al-Qur’an Pojok','Progres kelas','Absensi','Bagikan','Setelan'],
    power:['Hemat baterai','Tidak','Ya'],
    data:['Hemat kuota','Tidak','Ya'],
    motion:['Animasi dekoratif','Aktif','Nonaktif']
  };
  const prefs={};
  try {Object.assign(prefs,JSON.parse(localStorage.getItem('jurnal305')||'{}'));} catch {}
  const value=k=>Number(prefs[k])||0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const simple=()=>value('motion')||reduced.matches||value('power')||value('data')||navigator.connection?.saveData;
  let slow=false;
  const light=()=>simple()||value('quality')===1||(!value('quality')&&slow);
  function measureFrames(){
    if(document.hidden||value('quality')||light())return;
    const start=performance.now();
    let frames=0;
    function step(t){
      if(document.hidden||value('quality')||simple())return;
      frames++;
      if(t-start<1500) requestAnimationFrame(step);
      else if(frames<32){slow=true;apply();refreshTheme();}
    }
    requestAnimationFrame(step);
  }
  function apply(){
    const quality=value('quality')||((navigator.hardwareConcurrency||4)<=4?1:3);
    root.dataset.gerak=simple()?'off':light()?'1':String(quality);
    root.dataset.loader=String(value('load'));
    root.dataset.frame=String(value('frame'));
    root.dataset.side=String(value('side'));
    root.style.setProperty('--jcell',[40,32,52][value('size')]+'px');
    root.style.setProperty('--jrow',[42,36,54][value('size')]+'px');

    if(el('jQuick')) {
      el('jQuick').style.cssText='';
      el('jQuick').title=choices.fav[value('fav')+1];
    }
  }
  function change(k,v){
    prefs[k]=Number(v);
    try {localStorage.setItem('jurnal305',JSON.stringify(prefs));} catch {}
    apply();
    if(['motion','quality','data','power'].includes(k)) refreshTheme();
  }
  function refreshTheme(){
    if(!window.HeaderAnims)return;
    HeaderAnims.destroy();
    if(!document.hidden&&!light()) HeaderAnims.init();
  }
  function settings(){
    showModal('Tampilan dan gerakan',`<div class="card jpanel">
      ${Object.entries(choices).map(([k,[label,...options]])=>`<label>${label}<select onchange="J305.change('${k}',this.value)">${options.map((o,i)=>`<option value="${i}" ${i===value(k)?'selected':''}>${o}</option>`).join('')}</select></label>`).join('')}
      <button class="btn" onclick="J305.preview()">Pratinjau loading</button>
      <p>Mode hemat dan pengurangan gerakan HP membatasi animasi. Hemat kuota juga menunda unduhan avatar otomatis. Ketuk tombol pintas untuk favorit, tahan atau geser untuk opsi lainnya.</p>
    </div>`,{onBack:bukaPengaturan});
  }
  function preview(){
    showLoading('Pratinjau · Menganalisis jurnal');
    const node=el('loadingText');
    setTimeout(()=>{if(node.textContent.startsWith('Pratinjau'))hideLoading();},2300);
  }
  function tools(){
    return `<div class="jpanel card"><input type="search" placeholder="Cari pengaturan" aria-label="Cari pengaturan" oninput="J305.search(this.value)">
      <div class="jgrid">
      <button onclick="Pojok.open()">Al-Qur’an Pojok</button><button onclick="J305.progress()">Progres kelas</button>
      <button onclick="J305.settings()">Tampilan dan gerakan</button><button onclick="J305.quick()">Aksi cepat</button>
      </div><small id="jCapacity"></small></div>`;
  }
  function search(q){
    el('modalBody').querySelectorAll('.settings-list-item,.jgrid button').forEach(b=>{
      b.classList.toggle('jhide',!b.textContent.toLowerCase().includes(q.trim().toLowerCase()));
    });
  }
  async function capacity(){
    try {
      const {usage,quota}=await navigator.storage.estimate();
      if(!quota)return;
      const ratio=usage/quota;
      const msg='Ruang situs terpakai '+Math.round(ratio*100)+'%. '+(ratio>=.85?'Unduh backup dan kosongkan ruang perangkat. Jangan hapus data situs.':'');
      if(el('jCapacity')) el('jCapacity').textContent=msg;
      if(ratio>=.85)showToast(msg,'error');
    } catch {}
  }
  function quick(){
    showModal('Aksi cepat',`<div class="card jpanel jgrid">
      <button onclick="Pojok.open()">Al-Qur’an Pojok</button>
      <button onclick="J305.progress()">Progres kelas</button>
      <button onclick="bukaAbsensiHarian()">Absensi</button>
      <button onclick="bukaMenuBagikan()">Bagikan</button>
      <button onclick="bukaPengaturan()">Setelan</button>
      <button onclick="J305.settings()">Atur favorit</button>
      <button onclick="tutupModal();undoLastAction()" ${!undoStack.length||isPeerReadOnlyMode?'disabled':''}>↶ Urungkan</button>
      <button onclick="tutupModal();redoLastAction()" ${!redoStack.length||isPeerReadOnlyMode?'disabled':''}>↷ Ulangi</button></div>`);
  }
  function period(date,unit){
    const d=new Date(date+'T12:00:00Z');
    if(unit===1)d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
    if(unit===2)d.setUTCDate(1);
    d.setUTCDate(d.getUTCDate()-1);
    return d.toISOString().slice(0,10);
  }
  function progress(unit=0){
    const before=period(currentDate,unit);
    const students=state.students||[];
    const total=totalKolomDari(state)*students.length;
    const points=[before,currentDate].map(date=>{
      const marks=getAllMarksMerged(state,date);
      return students.reduce((sum,s)=>sum+tuntasDari(state,s.id,marks),0);
    });
    const delta=points[1]-points[0];
    showModal('Perbandingan progres',`<div class="card jpanel">
      <div class="jrow">${['Harian','Mingguan','Bulanan'].map((v,i)=>`<button aria-pressed="${i===unit}" onclick="J305.progress(${i})">${v}</button>`).join('')}</div>
      <p>Semester aktif · ${students.length} murid · ${total} blok target kelas</p>
      ${points.map((n,i)=>`<div>${i?currentDate:before} · <b>${n} tuntas</b><progress max="${total||1}" value="${n}"></progress></div>`).join('')}
      <strong>${delta>0?'+':''}${delta} blok sejak akhir ${['hari','pekan','bulan'][unit]} sebelumnya</strong>
      <small>Hingga tanggal pilihan. Pekan dimulai Senin. Kedua tanggal memakai murid dan target aktif yang sama.</small></div>`,{onBack:bukaPengaturan});
  }
  function profile(st,pct){
    const prev=state.arsipSemester?.[0];
    const id=st.id;
    const stat=(data,date)=>{
      const n=tuntasDari(data,id,getAllMarksMerged(data,date));
      const total=totalKolomDari(data);
      return total?n+'/'+total+' blok ('+Math.round(100*n/total)+'%)':'Belum ada target';
    };
    const active=stat(state,currentDate);
    const earlier=prev&&(!prev.students?.length||prev.students.some(m=>String(m.id)===String(id)))?stat(prev,'9999-12-31'):'Belum ada arsip';
    const level=[100,75,50,25].find(n=>pct>=n);
    const text=[st.name+' • '+currentDate,'Semester aktif: '+active,'Semester sebelumnya: '+earlier,'Mari ulangi hafalan sedikit demi sedikit.'].join('\n');
    return `<section class="card jpanel">
      ${level?'<b class="jmile">✦ Pencapaian '+level+'%</b>':''}
      <b>Perbandingan semester</b><span>Aktif · ${active}</span><span>Sebelumnya · ${earlier}</span>
      <button data-summary="${escapeHTML(text)}" onclick="J305.share(this.dataset.summary)">Bagikan ringkasan pribadi</button></section>`;
  }
  async function share(text){
    try{
      if(navigator.share)await navigator.share({text});
      else {await navigator.clipboard.writeText(text);showToast('Ringkasan disalin untuk wali murid.');}
    }catch(e){if(e.name!=='AbortError')prompt('Salin ringkasan untuk wali murid',text);}
  }
  function day(){
    const h=new Date().getHours();
    const part=h<5||h>=18?3:h<11?0:h<15?1:2;
    root.dataset.waktu=part;
    const quote=el('jQuote');
    quote.textContent=['Mulai dengan satu ayat.','Sedikit demi sedikit, tetap istiqamah.','Luangkan waktu untuk murajaah.','Tutup hari dengan mengulang hafalan.'][part];
    return ['pagi','siang','sore','malam'][part];
  }
  function enter(){
    showToast('Selamat '+day()+', '+(state.guru||'Ustadz/Ustadzah'));
    setTimeout(capacity,3500);
    setTimeout(measureFrames,2000);
  }
  function setup(){
    const ws=el('workspace'),fab=el('jQuick'),nav=document.querySelector('.bottom-nav');
    const adapt=()=>{
      const theme=document.body.dataset.headerAnim||'';
      root.dataset.accent=/under-sea|waterfall/.test(theme)?'blue':/ramadhan|malam/.test(theme)?'night':'emerald';
    };
    new MutationObserver(adapt).observe(document.body,{attributes:true,attributeFilter:['data-header-anim']});
    adapt();
    let drag,hold,ignore=false;
    fab.onpointerdown=e=>{
      fab.setPointerCapture(e.pointerId);
      drag=[e.clientX,e.clientY];ignore=false;
      hold=setTimeout(()=>{ignore=true;drag=null;quick();},550);
    };
    fab.onpointermove=e=>{
      if(!drag||Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<7)return;
      clearTimeout(hold);ignore=true;
      fab.style.cssText='left:'+Math.min(innerWidth-48,Math.max(0,e.clientX-22))+'px;top:'+Math.max(0,Math.min(innerHeight-110,e.clientY-22))+'px;bottom:auto;right:auto';
    };
    fab.onpointercancel=fab.onpointerup=()=>{clearTimeout(hold);drag=null;};
    fab.onclick=()=>{if(!ignore)[()=>Pojok.open(),progress,bukaAbsensiHarian,bukaMenuBagikan,bukaPengaturan][value('fav')]();ignore=false;};
    fab.addEventListener('contextmenu',e=>e.preventDefault());
    const setNav=i=>{
      nav.style.setProperty('--pos',i);
      nav.querySelectorAll('.nav-item').forEach((b,k)=>b.classList.toggle('active',i===k));
    };
    nav.querySelectorAll('.nav-item').forEach((b,i)=>b.addEventListener('click',()=>setNav(i)));
    new MutationObserver(()=>{
      if(!el('modalOverlay').classList.contains('show')){setNav(0);Pojok.release();}

    }).observe(el('modalOverlay'),{attributes:true,attributeFilter:['class']});
    ws.addEventListener('scroll',()=>{
      const y=ws.scrollTop;
      if(y>75||y<8)root.classList.toggle('jcompact',y>75);
      el('jTop').hidden=y<180;
      if(!simple())el('headerAnimMount').style.translate='0 '+(-Math.min(5,y/18))+'px';
      if(y>100&&el('toolbarStrip').classList.contains('is-open')&&innerHeight<650)terapkanStatusToolbarMenu(false);
    },{passive:true});
    day();
    setInterval(()=>{if(!document.hidden)day();},60000);
    reduced.addEventListener('change',()=>{apply();refreshTheme();});
    document.addEventListener('visibilitychange',()=>{
      root.classList.toggle('jpaused',document.hidden);
      refreshTheme();
      if(!document.hidden){day();checkUpdate();}
    });
    window.addEventListener('online',()=>{capacity();checkUpdate();});
    setInterval(()=>{if(!document.hidden)checkUpdate();},3600000);
  }
  async function checkUpdate(){
    if(!navigator.onLine||!navigator.serviceWorker)return;
    try{const reg=await navigator.serviceWorker.getRegistration();await reg?.update();}catch{}
  }
  apply();
  setup();
  return {value,light,settings,change,preview,tools,search,quick,progress,period,profile,share,enter,capacity};
})();
