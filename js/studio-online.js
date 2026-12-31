// Hanya ID pilihan yang melintasi jaringan. Foto, nama dan isi jurnal tidak dikirim.
window.StudioOnline = (() => {
  const endpoint = 'https://jurnal-studio-profil.donquixoteakbar70.workers.dev/studio';
  const A = StudioArt,
    R = StudioRules,
    E = A.esc;
  async function call(action, params) {
    if (!navigator.onLine) throw Error('Hubungkan internet untuk membuka antrean.');
    const res = await fetch(endpoint, {
      method: 'POST',
      credentials: 'omit',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...params, action }),
      signal: AbortSignal.timeout(18000),
    }).catch(() => null);
    const data = await res?.json().catch(() => null);
    if (!res?.ok || !data)
      throw Error(data?.error || 'Studio tidak terhubung. Periksa internet dan coba lagi.');
    return data;
  }
  let viewer = null;
  function openPupil() {
    if (viewer || _role !== 'murid' || !_state || !_profilId) return;
    const st = _state.students.find((m) => String(m.id) === String(_profilId));
    if (!st) return;
    const journal = _kode,
      pupil = String(st.id),
      stats = R.score(_state, pupil);
    const pic = A.safePhoto(sumberAvatarMurid(_state, st, _state.customMediaSync || {}));
    const idx = A.files.indexOf(st.avatar || st.avatarCode);
    const d = st.studio;
    const key = 'studio.fav.' + JSON.stringify([journal, pupil]);
    let fav = [];
    try {
      fav = JSON.parse(localStorage.getItem(key) || '[]').filter(A.valid);
    } catch {}
    const info = {
      remote: true,
      name: st.name,
      kelas: _state.kelas,
      label: 'Progres gabungan',
      stats,
      progress: stats.pct,
      fav,
      saved: {
        face: idx >= 0 ? idx : pic ? { src: pic, x: 50, y: 50, z: 100 } : null,
        cover: A.valid(d?.cover) ? d.cover : 4,
        ring: A.valid(d?.ring) ? d.ring : 4,
        fx: [0, 1, 2, 3].includes(d?.fx) ? d.fx : 1,
        motion: d?.motion !== false,
        evolve: d?.evolve !== false,
      },
    };
    const dialog = document.createElement('dialog'),
      el = document.createElement('iframe');
    dialog.style.cssText =
      'position:fixed;width:100%;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;overflow:hidden';
    el.style.cssText = 'display:block;width:100%;height:100%;border:0';
    el.src = 'studio.html?v=3.0.8';
    el.title = 'Studio Profil';
    const close = () => {
      dialog.close();
      dialog.remove();
      viewer = null;
      window.removeEventListener('popstate', close);
    };
    const valid = () =>
      viewer?.el === el && journal === _kode && String(_profilId) === pupil && _role === 'murid';
    viewer = {
      el,
      info,
      close,
      async write(action, list) {
        if (!valid() || action !== 'favorite') throw Error('Buka profil kembali.');
        const fav = list.filter(A.valid);
        localStorage.setItem(key, JSON.stringify(fav));
        return { fav };
      },
      async send(action, code, extra) {
        if (!valid() || !['submit', 'status', 'withdraw'].includes(action))
          throw Error('Buka profil kembali.');
        return call(action, { journal, pupil, code, ...extra });
      },
    };
    dialog.oncancel = (e) => {
      e.preventDefault();
      close();
    };
    window.addEventListener('popstate', close);
    dialog.append(el);
    document.body.append(dialog);
    dialog.showModal();
  }
  if (location.pathname.endsWith('/lihat.html')) {
    window.StudioProfil = {
      connect(win) {
        return viewer?.el.contentWindow === win ? viewer : null;
      },
    };
    return { openPupil };
  }
  let last = '',
    busy = false,
    active = null;
  function available() {
    return !!(
      state.setupDone &&
      state.syncId &&
      state.pin &&
      !isPeerReadOnlyMode &&
      !isPimpinanMode &&
      !document.getElementById('mainApp')?.classList.contains('hidden')
    );
  }
  function badge(count) {
    const b = document.getElementById('studioBell');
    if (!b) return;
    b.hidden = !count;
    b.textContent = '🎨 ' + count + ' permintaan desain · Tinjau';
    const dot = document.getElementById('studioCount');
    if (dot) dot.textContent = count ? ' • ' + count : '';
  }
  async function poll() {
    if (!available()) {
      badge(0);
      last = '';
      active = null;
      return;
    }
    if (document.hidden || busy || !navigator.onLine) return;
    const journal = state.syncId;
    if (!last.startsWith(journal + ':')) badge(0);
    busy = true;
    try {
      const { count } = await call('count', { journal, pin: String(state.pin) });
      if (available() && state.syncId === journal) {
        if (count && last !== journal + ':' + count)
          showToast('🎨 Ada ' + count + ' permintaan desain murid.');
        last = journal + ':' + count;
        badge(count);
      }
    } catch {
    } finally {
      busy = false;
    }
  }
  function inbox() {
    if (!available()) {
      showToast('Masuk ke jurnal guru yang sudah tersinkron.');
      return;
    }
    const s = (active = { owner: state, journal: state.syncId, pin: null, items: [], locked: false });
    showModal(
      '🎨 Kotak Desain',
      `<form id="studioLogin" class="card"><label>PIN Guru
    <input class="form-control" id="studioPin" type="password" inputmode="numeric" maxlength="6" required autocomplete="off"></label>
    <p style="font-size:13px">Buka antrean seluruh kelas dan kode pribadi untuk pengajuan lewat link murid.</p>
    <button class="btn" type="submit">Buka Kotak Desain</button></form>`,
      { onBack: bukaPengaturan },
    );
    document.getElementById('studioLogin').onsubmit = (e) => {
      e.preventDefault();
      const input = document.getElementById('studioPin');
      if (input.value !== String(state.pin)) {
        showToast('PIN Guru tidak cocok.');
        input.value = '';
        return;
      }
      s.pin = input.value;
      input.value = '';
      load(s, 'list');
    };
  }
  function check(s) {
    return (
      s &&
      s === active &&
      available() &&
      s.owner === state &&
      s.journal === state.syncId &&
      s.pin === String(state.pin) &&
      document.getElementById('modalOverlay').classList.contains('show') &&
      (document.getElementById('studioBox') || document.getElementById('studioLogin'))
    );
  }
  const child = (id) => state.students.find((x) => String(x.id) === String(id));
  function row(item, i, codes) {
    const st = child(item.pupil);
    if (codes)
      return `<div class="card"><b>${E(st?.name || 'Murid')}</b><details style="margin-top:6px"><summary style="cursor:pointer;padding:10px">Lihat kode pribadi</summary>
   <div style="font-size:24px;letter-spacing:3px">${E(item.code)}</div><button class="btn-small alt" data-index="${i}" data-action="reset">Ganti kode</button></details></div>`;
    const d = R.clean(item.proposal);
    const valid = st && d && R.blocked(d, R.score(state, st.id)) === undefined;
    const src = d?.face != null ? A.avatars[d.face] : st ? getStudentPhotoSrc(st) : '';
    return `<article class="card"><b>${E(st?.name || 'Murid sudah tidak terdaftar')}</b>
    <p style="font-size:12px">${new Date(item.changed).toLocaleString('id-ID')} · ${d ? E(A.names[d.cover] + ' / ' + A.names[d.ring]) : 'Paket tidak sesuai'}</p>
    ${d && st ? A.card({ ...st, studio: d }, src, StudioProfil.progress(st)) : ''}
    ${valid ? '' : '<p>Periksa capaian atau daftar murid sebelum menyetujui.</p>'}
    <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn" style="flex:1" data-index="${i}" data-action="approve" ${valid ? '' : 'disabled'}>Setujui</button>
    <button class="btn alt" style="flex:1" data-index="${i}" data-action="return">Kembalikan</button></div></article>`;
  }
  async function load(s, view) {
    if (!check(s) || s.locked) return;
    s.locked = true;
    try {
      const { items } = await call(view, { journal: s.journal, pin: s.pin });
      if (!check(s)) return;
      s.items = items;
      if (view === 'list') badge(items.length);
      const html = `<div id="studioBox"><div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px"><button class="btn-small" data-action="list">Permintaan</button><button class="btn-small" data-action="codes">Kode Murid</button><button class="btn-small alt" data-action="${view}">Muat ulang</button></div>
    <p style="font-size:13px;margin-bottom:12px">${view === 'codes' ? 'Berikan kode secara pribadi kepada setiap anak. Jangan kirim daftar kode ke grup. Gunakan tautan kelas yang sama.' : items.length ? items.length + ' permintaan masuk. Periksa foto dan desain sebelum menyetujui.' : 'Belum ada permintaan. Buka Kode Murid untuk membagikan akses.'}</p>
    <div id="studioRows">${items.map((it, i) => row(it, i, view === 'codes')).join('')}</div></div>`;
      showModal('🎨 Kotak Desain', html, { onBack: bukaPengaturan });
      document.getElementById('studioBox').onclick = (e) => {
        const b = e.target.closest('button[data-action]');
        if (!b) return;
        const a = b.dataset.action;
        if (a === 'list' || a === 'codes') load(s, a);
        else decide(s, a, +b.dataset.index, b);
      };
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      s.locked = false;
    }
  }
  async function decide(s, a, i, b) {
    if (!check(s) || s.locked) return;
    const item = s.items[i],
      approve = a === 'approve',
      reset = a === 'reset';
    if (reset && !confirm('Ganti kode pribadi dan batalkan permintaan yang tertunda untuk anak ini?')) return;
    s.locked = true;
    b.disabled = true;
    const args = { journal: s.journal, pin: s.pin, pupil: item.pupil, ticket: item.ticket };
    try {
      if (reset) {
        const { code } = await call('reset', args);
        if (check(s)) {
          item.code = code;
          b.closest('.card').outerHTML = row(item, i, true);
        }
        return;
      }
      if (approve) {
        const held = await call('reserve', args);
        args.lease = held.lease;
        try {
          if (!check(s)) throw Error('Buka kembali Kotak Desain.');
          await StudioProfil.approve(child(item.pupil), item.proposal, s.pin);
        } catch (err) {
          await call('release', args).catch(() => {});
          throw err;
        }
      }
      try {
        await call('resolve', { ...args, approve });
      } catch (err) {
        if (approve)
          throw Error(
            'Desain tersimpan di jurnal. Status belum dikonfirmasi. Muat ulang antrean dalam dua menit.',
          );
        throw err;
      }
      if (!check(s)) return;
      b.closest('article').remove();
      const rows = document.getElementById('studioRows');
      const count = rows.children.length;
      badge(count);
      rows.previousElementSibling.textContent = count
        ? count + ' permintaan tersisa.'
        : 'Semua permintaan sudah ditinjau.';
      showToast(
        approve
          ? 'Desain disimpan. Periksa status sinkronisasi jurnal.'
          : 'Dikembalikan agar bisa diajukan lagi.',
      );
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      s.locked = false;
      b.disabled = false;
    }
  }
  const refresh = () => {
    if (!document.hidden) poll();
  };
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('online', refresh);
  setInterval(poll, 90000);
  setTimeout(poll, 4000);
  const main = document.getElementById('mainApp');
  if (main) new MutationObserver(refresh).observe(main, { attributes: true, attributeFilter: ['class'] });
  return { inbox, poll };
})();
