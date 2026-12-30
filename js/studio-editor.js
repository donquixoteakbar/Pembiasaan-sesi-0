'use strict';
const bridge = window.parent.StudioProfil?.connect(window);
if (!bridge) {
  document.body.textContent = 'Buka Studio Profil dari Profil Rapor Murid di jurnal guru.';
}
const { names, categories, order, cats, fx, art, avatars, esc, effect, uploaded } = StudioArt;
const profile = bridge?.info || { saved: {}, fav: [] },
  current = () => profile,
  copy = (x) => structuredClone(x);
const remote = profile.remote === true;
const R = StudioRules;
const lockId = () => R.blocked(edit, profile.stats);
const person = esc(profile.name);
const figure = (e) => StudioArt.figure(e, profile.progress, (profile.name || '?')[0]);
if (profile.quiet) document.body.classList.add('hemat');
const $ = (s) => document.getElementById(s),
  dlg = $('dlg');
let fav = profile.fav,
  teacher = false,
  tab = 0,
  cat = 0,
  likes = false,
  edit = copy(profile.request || profile.saved),
  delay,
  working = false,
  limit = 12;
const icons = {
  spark: 'M10 3Q11 11 19 12Q11 13 10 21Q9 13 1 12Q9 11 10 3Z M19 2V8M16 5H22M20 16V20M18 18H22',
  pupil: 'M2 8 12 3 22 8 12 13Z M6 11V16Q12 21 18 16V11 M22 8V15',
  teacher: 'M3 21V19Q3 15 8 15T13 19V21 M8 5a4 4 0 1 0 .01 0M15 5H22V17H17M14 13L18 10',
  heart: 'M12 21 3 12C-3 4 7-1 12 6C17-1 27 4 21 12Z',
  pack: 'M3 7 12 2 21 7V17L12 22 3 17Z M3 7 12 12 21 7M12 12V22M7.5 4.5 16.5 9.5',
  image:
    'M5 3H19Q21 3 21 5V19Q21 21 19 21H5Q3 21 3 19V5Q3 3 5 3M3 17 9 11 14 16 17 13 21 17M15 7a1.5 1.5 0 1 0 .01 0',
  ring: 'M12 2a10 10 0 1 0 .01 0 M12 6a6 6 0 1 0 .01 0',
  photo: 'M4 21Q4 15 12 15T20 21M12 3a4.5 4.5 0 1 0 .01 0',
  undo: 'M3 4V10H9M3 10A9 9 0 1 1 5 18',
  shuffle: 'M3 6H5Q9 6 12 12T19 18H22M3 18Q7 18 9 15M15 9Q17 6 20 6H22M19 3 22 6 19 9M19 15 22 18 19 21',
  expand: 'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
  down: 'M6 9 12 15 18 9',
  check: 'M4 12 9 17 20 6',
  send: 'M3 4 22 2 14 22 10 13 3 4M10 13 22 2',
  lock: 'M7 11V8a5 5 0 0 1 10 0V11M4 11H20V21H4Z',
  close: 'M5 5 19 19M5 19 19 5',
  shield: 'M12 2 21 6V11Q21 18 12 22Q3 18 3 11V6Z M8 12 11 15 16 9',
  gift: 'M3 8H21V12H3Z M5 12V21H19V12M12 8V21M12 8C0 8 6-4 12 8C18-4 24 8 12 8',
  upload: 'M12 15V3M7 8 12 3 17 8M3 15V21H21V15',
  eye: 'M1 12Q12 -4 23 12Q12 28 1 12M12 9a3 3 0 1 0 .01 0',
};
function ic(k, fill = false) {
  return `<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`;
}
function btn(k, label, fn, cls = 'circle', on = false) {
  return `<button class="${cls} ${on ? 'on' : ''}" title="${label}" aria-label="${label}" onclick="${fn}">${ic(k, on && k === 'heart')}</button>`;
}
const initial = (i) => ({
  cover: i,
  ring: i,
  face: i === 4 ? 0 : i === 6 ? 11 : 9,
  fx: [0, 1, 5].includes(i) ? 2 : i === 3 ? 3 : 1,
  evolve: true,
  motion: true,
});
function toast(msg) {
  $('toast').textContent = msg;
  clearTimeout(delay);
  delay = setTimeout(() => ($('toast').textContent = ''), 3100);
}

async function commitStudio(action, value, msg) {
  if (working) return false;
  working = true;
  try {
    const next = await bridge.write(action, value);
    Object.assign(profile, next);
    fav = next.fav;
    dlg.close();
    render();
    if (msg) toast(msg);
    return true;
  } catch (err) {
    dlg.close();
    toast(err.message || 'Gagal menyimpan, coba lagi.');
    return false;
  } finally {
    working = false;
  }
}
function design(e) {
  return typeof e.cover === 'object' ? 'Sampul sendiri' : names[e.cover];
}
function reason() {
  const id = lockId();
  return id === undefined ? 'Paket tersedia' : R.requirement(id);
}
function describe(e) {
  return `<p>Sampul · ${design(e)}<br>Bingkai · ${names[e.ring]} · ${e.motion ? 'Animasi aktif' : 'Diam'}<br>${fx[e.fx]} · Evolusi ${e.evolve ? 'aktif' : 'nonaktif'}</p>`;
}
function preview(e, full = false) {
  let p = current(),
    ok = lockId() === undefined,
    pending = p.request;
  return `<div class="preview ${full ? '' : 'card'}"><div class="cover">${typeof e.cover === 'number' ? art(e.cover) : uploaded(e.cover)}${StudioArt.aura(e.cover, e.motion)}${effect(e.fx)}
${full ? '' : `<div class="float"><span>${ic('eye')} Pratinjau</span>${btn('expand', 'Perbesar', 'enlarge()', 'glass')}</div>`}</div>
${figure(e)}<div class="info">${
    full
      ? `<h2>${person}</h2>${describe(e)}`
      : `<h2 class="person">${person}</h2><p>${esc(profile.kelas)} · ${esc(profile.label)} &nbsp;•&nbsp; ${design(e)}</p>
<div class="meter"><div class="line"><span>Progres hafalan</span><b>${p.progress}%</b></div><div class="track"><i style="width:${p.progress}%"></i></div>
<div class="note ${!ok ? 'pending' : ''}">${ic(ok ? 'shield' : 'lock')} ${esc(reason())}</div></div>
<div class="actions">
${
  remote
    ? `<button class="primary" onclick="requestDesign()" ${ok ? '' : 'disabled'}>${ic(ok ? 'send' : 'lock')} ${ok ? 'Ajukan desain' : 'Prestasi terkunci'}</button>`
    : teacher
      ? `<button class="primary" onclick="review(${!!pending})" ${ok || pending ? '' : 'disabled'}>${ic('check')} ${pending ? 'Tinjau permintaan lama' : 'Simpan'}</button>`
      : '<button class="primary" onclick="setRole(true)">Masuk sebagai guru</button>'
}
</div>
${remote ? '<button id="statusStudio" onclick="checkStatus()">Cek status pengajuan</button>' : ''}
${teacher && profile.active && !pending ? '<button class="small" style="min-height:40px;color:var(--p)" onclick="removeStudio()">Lepas tema Studio</button>' : ''}
${pending ? `<button class="small" style="margin-top:10px;color:var(--p)" onclick="review(true)">Lihat permintaan</button>` : ''}`
  }</div></div>`;
}
function header() {
  if (remote) {
    $('head').innerHTML =
      `<div class="row logo">${btn('down', 'Kembali ke profil', 'bridge.close()', 'back')}Studio Profil</div><button class="light" onclick="checkStatus()">Cek status</button>`;
    return;
  }
  let n = profile.request ? 1 : 0;
  $('head').innerHTML =
    `<div class="row logo">${btn('down', 'Kembali ke profil', 'bridge.close()', 'back')}<div class="brand">${ic('spark')}</div>Studio Profil</div><div class="segment">${['Coba', 'Guru'].map((s, i) => `<button class="${teacher === !!i ? 'on' : ''}" onclick="setRole(${!!i})">${ic(i ? 'teacher' : 'pupil')} ${s}${i && n ? ' (' + n + ')' : ''}</button>`).join('')}</div>`;
}
function left() {
  $('left').innerHTML =
    preview(edit) +
    `<div class="below">${ic('shield')} ${teacher ? 'Mode Guru' : 'Persetujuan desain oleh guru'}</div>`;
  $('mini').innerHTML =
    figure(edit) +
    `<span>${names[edit.ring]}</span><button class="light" onclick="window.scrollTo(0,0)">Lihat profil ↑</button>`;
}
function render() {
  header();
  left();
  right();
}
function right() {
  let old = document.querySelector('.pills')?.scrollLeft || 0;
  $('right').innerHTML =
    `<div class="line"><h1>Koleksi tema</h1><div class="tools">${btn('heart', 'Tema favorit', 'favorites()', 'circle', likes)}${btn('shuffle', 'Acak tema', 'shuffle()')}${btn('undo', 'Kembali ke desain tersimpan', 'restore()')}</div></div>
<div class="tabs">${['Paket', 'Sampul', 'Bingkai', 'Foto', 'Efek'].map((s, i) => `<button class="${tab === i ? 'on' : ''}" onclick="changeTab(${i})">${ic(['pack', 'image', 'ring', 'photo', 'spark'][i])}${s}</button>`).join('')}</div>
${tab <= 2 ? `<div class="pills">${categories.map((s, i) => `<button class="${cat === i ? 'on' : ''}" onclick="filterBy(${i})">${s}</button>`).join('')}</div>` : ''}
${!remote && [1, 3].includes(tab) ? uploadUI() : ''}
${cat === 5 && tab < 3 ? `<p class="box" style="margin-bottom:10px">🏆 ${profile.stats?.done || 0}/${profile.stats?.total || 0} blok tuntas · ${profile.stats?.pct || 0}%. ${profile.stats?.terms === 2 ? 'Sem 1 + Sem 2' : 'Semester tersedia'}. Ketuk desain terkunci untuk mencoba.</p>` : ''}
${tab === 4 ? effectsUI() : tab === 3 ? faces() : tiles()}`;
  if (document.querySelector('.pills')) document.querySelector('.pills').scrollLeft = old;
}
function filtered() {
  return order.filter((i) => (!cat || cats[i] === cat) && (!likes || fav.includes(i)));
}
function tiles() {
  return `<div class="grid">${filtered()
    .slice(0, limit)
    .map((i) => {
      const locked = R.locked(i, profile.stats);
      let on =
        tab === 0 ? edit.cover === i && edit.ring === i : tab === 1 ? edit.cover === i : edit.ring === i;
      return `<div class="tile"><button class="pick ${locked ? 'locked' : ''} ${on ? 'on' : ''}" onclick="pick(${i})" aria-pressed="${on}"><span class="thumb ${tab === 2 ? 'framebox' : ''}">${tab === 2 ? figure({ ...edit, ring: i }) : art(i)}${on ? '<span class="check">' + ic('check') + '</span>' : ''}</span><span class="caption">${names[i]}</span>${R.goals[i] ? `<small class="lockline">${locked ? '🔒 ' + R.requirement(i) : '🏆 Terbuka'}</small>` : ''}</button>${btn('heart', 'Favorit ' + names[i], 'like(' + i + ')', 'heart', fav.includes(i))}</div>`;
    })
    .join(
      '',
    )}</div>${filtered().length > limit ? '<button class="light" style="margin-top:14px;width:100%" onclick="limit+=12;right()">Lihat lainnya (' + (filtered().length - limit) + ')</button>' : ''}${filtered().length ? '' : '<p class="box">Belum ada favorit di sini. Tekan ikon hati di atas untuk melihat semua tema.</p>'}`;
}
function faces() {
  return `<div class="grid facegrid">${avatars.map((a, i) => `<button aria-label="Avatar ${i + 1}" class="pick ${edit.face === i ? 'on' : ''}" onclick="edit.face=${i};render()"><span class="thumb"><img alt="" src="${a}"></span></button>`).join('')}</div>`;
}
function effectsUI() {
  return `<div class="stack">
<div class="box stack"><label class="line">Animasi bingkai<input type="checkbox" id="motion" onchange="edit.motion=this.checked;left()" ${edit.motion ? 'checked' : ''}></label>
<p>Gerakan terlihat di pratinjau profil. Galeri tetap diam agar ringan. Pengaturan kurangi gerakan di perangkat diutamakan.</p></div>
<h3>Animasi sampul</h3><div class="grid">${fx.map((s, i) => `<button class="pick ${edit.fx === i ? 'on' : ''}" onclick="edit.fx=${i};render()"><span class="thumb">${typeof edit.cover === 'number' ? art(edit.cover) : uploaded(edit.cover)}${effect(i)}</span><span class="caption">${s}</span></button>`).join('')}</div>
<div class="box stack"><label class="line">Evolusi bingkai<input type="checkbox" onchange="edit.evolve=this.checked;left()" ${edit.evolve ? 'checked' : ''}></label>
<p>Ornamen bertambah saat progres mencapai 10%, 25%, 50%, 75% dan 90%. Mahkota muncul di 100%. Progres mengikuti nilai pada room dan tanggal yang dibuka.</p></div></div>`;
}
function pick(i) {
  if (!tab) edit = { ...initial(i), face: edit.face, evolve: edit.evolve, motion: edit.motion };
  else edit[tab === 1 ? 'cover' : 'ring'] = i;
  render();
}

async function like(i) {
  const next = fav.includes(i) ? fav.filter((x) => x !== i) : [...fav, i];
  await commitStudio('favorite', next);
}
function favorites() {
  likes = !likes;
  cat = 0;
  if (tab > 2) tab = 0;
  right();
}
function changeTab(i) {
  limit = 12;
  tab = i;
  if (i > 2) likes = false;
  right();
}
function filterBy(i) {
  limit = 12;
  cat = i;
  right();
  document.querySelectorAll('.pills button')[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
function shuffle() {
  let opts = filtered().filter((i) => i !== edit.cover && !R.locked(i, profile.stats));
  if (!opts.length) {
    toast('Tidak ada paket lain di filter ini.');
    return;
  }
  tab = 0;
  const id = opts[Math.floor(Math.random() * opts.length)];
  limit = Math.max(limit, filtered().indexOf(id) + 1);
  pick(id);
}
function restore() {
  edit = copy(current().saved);
  tab = cat = 0;
  likes = false;
  render();
  toast('Kembali ke desain yang disimpan guru.');
}

if (bridge)
  dlg.onclose = () => {
    if (!dlg.open) dlg.innerHTML = '';
  };
function modal(title, body) {
  dlg.innerHTML = `<div class="line"><h2>${title}</h2>${btn('close', 'Tutup', 'dlg.close()')}</div><div class="stack">${body}</div>`;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
function enlarge() {
  modal('Pratinjau lengkap', preview(edit, true));
}

function setRole(t) {
  if (remote || teacher === t) return;
  if (!t) {
    bridge.lock();
    teacher = false;
    render();
    window.scrollTo(0, 0);
    return;
  }
  modal(
    'Konfirmasi guru',
    `<form class="stack" onsubmit="event.preventDefault();unlockTeacher()"><label for="pin">Masukkan PIN Guru jurnal ini</label>
 <input id="pin" class="pin" type="password" inputmode="numeric" maxlength="6" required autocomplete="off">
 <p id="warning" role="alert"></p><button class="primary">Masuk sebagai guru</button></form>`,
  );
  $('pin').focus();
}
function unlockTeacher() {
  const error = bridge.unlock($('pin').value);
  $('pin').value = '';
  if (error) {
    $('warning').textContent = error;
    return;
  }
  teacher = true;
  dlg.close();
  render();
  window.scrollTo(0, 0);
  if (profile.request) review(true);
}
function askCode(statusOnly) {
  if (!remote) return;
  if (!statusOnly && lockId() !== undefined) {
    toast(reason());
    return;
  }
  modal(
    statusOnly ? 'Status desain' : 'Ajukan ke guru',
    (statusOnly ? '' : preview(edit, true)) +
      `<form id="codeForm" class="stack"><p>Untuk ${person}. Gunakan kode Studio pribadi dari guru. Jangan bagikan kode ke teman.</p>
 <label>Kode Studio<input class="pin" id="studentCode" inputmode="numeric" autocomplete="off" type="password" pattern="[0-9]{6}" maxlength="6" required></label>
 <p id="remoteError" role="alert"></p>
 <button class="primary">${statusOnly ? 'Lihat status' : 'Kirim permintaan'}</button></form>`,
  );
  $('codeForm').onsubmit = async (evt) => {
    evt.preventDefault();
    const code = $('studentCode').value;
    const b = evt.currentTarget.querySelector('button');
    b.disabled = true;
    try {
      const design = R.clean({ ...edit, face: Number.isInteger(edit.face) ? edit.face : null });
      const r = await bridge.send(statusOnly ? 'status' : 'submit', code, statusOnly ? {} : { design });
      if (!dlg.open || !b.isConnected) return;
      const msg = {
        saving: 'Sedang diperiksa guru. Coba lagi setelah dua menit.',
        pending: 'Menunggu persetujuan guru. Satu permintaan saja boleh menunggu.',
        approved: 'Disetujui guru. Muat ulang link kelas setelah jurnal tersinkron.',
        returned: 'Dikembalikan oleh guru. Kamu boleh mengajukan lagi.',
        empty: 'Belum ada permintaan.',
      };
      modal(
        statusOnly ? 'Status desain' : 'Terkirim',
        `<p>${msg[r.status]}</p>${r.status === 'pending' ? '<button class="ghost" id="withdraw">Tarik permintaan</button>' : ''}<button class="primary" onclick="dlg.close()">Selesai</button>`,
      );
      if ($('withdraw'))
        $('withdraw').onclick = async () => {
          try {
            await bridge.send('withdraw', code, { ticket: r.ticket });
            dlg.close();
            toast('Permintaan ditarik.');
          } catch (err) {
            dlg.close();
            toast(err.message);
          }
        };
    } catch (err) {
      if (b.isConnected) {
        $('remoteError').textContent = err.message;
        b.disabled = false;
      }
    }
  };
}
function requestDesign() {
  askCode(false);
}
function checkStatus() {
  askCode(true);
}
function review(request) {
  let p = current();
  if ((request && !p.request) || (!request && !teacher)) return;
  modal(
    request ? 'Permintaan murid' : 'Simpan profil',
    preview(request ? p.request : edit, true) +
      (request ? `<p>${reason(p)} · Progres ${p.progress}%</p>` : '') +
      (teacher
        ? `<button class="primary" onclick="saveDesign(${request})">${request ? 'Setujui & simpan' : 'Simpan desain ini'}</button>${request ? '<button class="light" onclick="saveDesign(false)">Simpan hasil suntingan guru</button><button class="ghost" onclick="decline()">Kembalikan untuk diperbaiki</button>' : ''}`
        : '<button class="ghost" onclick="decline()">Tarik permintaan</button>'),
  );
  if (teacher && request) {
    let b = dlg.querySelector('.light');
    if (JSON.stringify(p.request) === JSON.stringify(edit)) b.remove();
    else b.setAttribute('onclick', 'confirmEdit()');
  }
}
function confirmEdit() {
  modal(
    'Perubahan dari guru',
    preview(edit, true) +
      '<p>Desain ini akan menggantikan permintaan murid.</p><button class="primary" onclick="saveDesign(false)">Simpan perubahan guru</button>',
  );
}

async function decline() {
  const proposal = profile.request;
  if (await commitStudio('withdraw', null, 'Desain bisa diajukan ulang.')) {
    edit = copy(proposal);
    render();
  }
}
async function crop(obj, width, height) {
  const img = new Image();
  img.src = obj.src;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const scale = (Math.max(width / img.naturalWidth, height / img.naturalHeight) * obj.z) / 100;
  const w = img.naturalWidth * scale,
    h = img.naturalHeight * scale;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, ((width - w) * obj.x) / 100, ((height - h) * obj.y) / 100, w, h);
  return canvas.toDataURL('image/webp', 0.86);
}
async function saveDesign(request) {
  if (!teacher || working) return;
  const design = copy(request ? profile.request : edit);
  if (!design) return;
  try {
    let face;
    if (JSON.stringify(design.face) !== JSON.stringify(profile.saved.face) && design.face != null)
      face = typeof design.face === 'number' ? design.face : await crop(design.face, 480, 480);
    if (typeof design.cover === 'object') design.cover.src = await crop(design.cover, 960, 452);
    if (await commitStudio('save', { design, face })) bridge.close();
  } catch {
    dlg.close();
    toast('Gambar tidak bisa dibaca. Pilih ulang.');
  }
}
function removeStudio() {
  if (!teacher || profile.request) return;
  modal(
    'Lepas tema Studio?',
    `<p>Sampul dan bingkai Studio dilepas. Foto atau avatar tetap tersimpan.</p>
 <button class="primary" onclick="commitStudio('remove').then(ok=>{if(ok)bridge.close()})">Lepas tema</button>`,
  );
}
function uploadUI() {
  let prop = tab === 1 ? 'cover' : 'face',
    obj = edit[prop],
    title = tab === 1 ? 'sampul' : 'foto';
  return `<div class="box stack" style="margin-bottom:15px"><button class="light" onclick="selectFile()">${ic('upload')} Unggah ${title} sendiri</button><p>JPG, PNG, WebP hingga 15 MB. ${tab === 1 ? 'Sampul unggahan hanya tersedia di jurnal guru pada perangkat ini. Tautan murid dan wali memakai sampul tema bingkai.' : 'Foto yang disetujui ikut tersinkron ke jurnal dan bisa terlihat di tautan kelas. Gunakan foto dengan izin.'}</p>
${obj && typeof obj === 'object' ? ['Perbesaran', 'Posisi horizontal', 'Posisi vertikal'].map((s, i) => `<label class="line small">${s}<input type="range" min="${i ? 0 : 100}" max="${i ? 100 : 300}" value="${obj['zxy'[i]]}" oninput="edit.${prop}.${'zxy'[i]}=+this.value;left()"></label>`).join('') + '<p>Perbesar dahulu agar gambar bisa digeser ke semua arah.</p>' : ''}</div>`;
}
function selectFile() {
  if (!teacher) {
    toast('Minta guru untuk mengunggah gambar.');
    return;
  }
  $('file').value = '';
  $('file').click();
}
if (bridge)
  $('file').onchange = async function () {
    let f = this.files[0];
    this.value = '';
    if (!f) return;
    let prop = tab === 1 ? 'cover' : 'face',
      focus = edit;
    try {
      if (!['image/jpeg', 'image/webp', 'image/png'].includes(f.type) || f.size > 15 * 1024 * 1024)
        throw Error();
      let img = await createImageBitmap(f),
        canvas = document.createElement('canvas'),
        k = Math.min(1, (prop === 'cover' ? 1200 : 640) / Math.max(img.width, img.height));
      canvas.width = Math.max(1, Math.round(k * img.width));
      canvas.height = Math.max(1, Math.round(k * img.height));
      let ctx = canvas.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      img.close();
      if (focus !== edit) return;
      edit[prop] = { src: canvas.toDataURL('image/webp', 0.82), x: 50, y: 50, z: 100 };
      render();
    } catch {
      toast('Gambar gagal dibaca. Coba JPG, PNG atau WebP hingga 15 MB.');
    }
  };

if (bridge) {
  document.querySelector('footer span').textContent = remote
    ? 'Semua tema bisa dicoba. Ajukan satu desain dan tunggu keputusan guru.'
    : 'Murid mengajukan desain lewat tautan kelas. Buka Kotak Desain di Setelan untuk meninjau.';
  render();
  new IntersectionObserver(([e]) => {
    $('mini').hidden = e.isIntersecting;
  }).observe($('left'));
}
