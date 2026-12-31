// Editor khusus jurnal guru. Draf, favorit dan sampul pribadi tetap di perangkat ini.
window.StudioProfil = (() => {
  const { valid, files, safePhoto, avatars } = StudioArt;
  let session = null;
  function cover(st) {
    if (!st.studio?.local) return '';
    const item = localMedia.studioCovers?.[st.studio.local];
    return item && item.journal === state.syncId && item.id === st.id ? safePhoto(item.src) : '';
  }
  function allowed(s) {
    return (
      s &&
      s === session &&
      !isPeerReadOnlyMode &&
      state === s.journal &&
      state.syncId === s.id &&
      state.students.includes(s.st) &&
      currentDate === s.date &&
      hitungStatusTuntasRoomMurid(s.st.id).mode === s.room
    );
  }
  function progress(st) {
    const r = hitungStatusTuntasRoomMurid(st.id);
    return r.total ? Math.floor((100 * r.tuntas) / r.total) : 0;
  }
  function close() {
    const s = session;
    if (!s || s.busy) return;
    const refresh = allowed(s);
    session = null;
    s.dialog.close();
    s.dialog.remove();
    if (refresh) {
      if (s.applied) renderTabel();
      bukaProfilLengkapMurid(s.st.id);
    }
  }
  async function open(id) {
    const st = state.students.find((p) => p.id === id);
    if (!st || session || isPeerReadOnlyMode) return;
    const room = hitungStatusTuntasRoomMurid(id);
    const term = state.metaSemester || {};
    const key =
      'studio-v1:' +
      JSON.stringify([
        state.syncId || [state.guru, state.sekolah, state.kelas],
        id,
        term.tahunAjaran,
        term.semesterAktif,
        room.mode,
      ]);
    const dialog = document.createElement('dialog');
    const s = (session = {
      st,
      key,
      journal: state,
      id: state.syncId,
      room: room.mode,
      date: currentDate,
      dialog,
      teacher: false,
    });
    const local = await JurnalDB.get(key);
    if (!allowed(s)) {
      close();
      return;
    }
    const d = st.studio;
    const f = files.indexOf(st.avatar || st.avatarCode);
    const photo = safePhoto(getStudentPhotoSrc(st));
    const custom = cover(st);
    const img = (src) => ({ src, x: 50, y: 50, z: 100 });
    const saved = {
      face: f >= 0 ? f : photo ? img(photo) : null,
      cover: custom ? img(custom) : valid(d?.cover) ? d.cover : 4,
      ring: valid(d?.ring) ? d.ring : 4,
      fx: [0, 1, 2, 3].includes(d?.fx) ? d.fx : 1,
      motion: d?.motion !== false,
      evolve: d?.evolve !== false,
    };
    s.local = local || { target: 75, used: false, complete: false, praise: false, fav: [], request: null };
    s.info = {
      stats: StudioRules.score(state, id),
      saved,
      name: st.name,
      kelas: state.kelas,
      label: room.label,
      progress: progress(st),
      quiet: document.body.classList.contains('v292-hemat-animasi'),
      active: !!d,
    };
    const el = (s.el = document.createElement('iframe'));
    dialog.style.cssText =
      'width:100vw;max-width:none;height:100dvh;max-height:none;border:0;padding:0;margin:0;overflow:hidden;background:white';
    dialog.setAttribute('aria-label', 'Studio Profil');
    el.title = 'Studio Profil';
    el.style.cssText = 'width:100%;height:100%;display:block;border:none';
    dialog.oncancel = (e) => {
      e.preventDefault();
      close();
    };
    el.src = 'studio.html?v=3.0.9';
    dialog.append(el);
    document.body.append(dialog);
    dialog.showModal();
  }
  async function localSave(s, next) {
    const ok = await JurnalDB.set(s.key, next);
    if (!ok || (!(await JurnalDB.open()) && JSON.stringify(JurnalDB._getLS(s.key)) !== JSON.stringify(next)))
      throw Error('Penyimpanan penuh. Kosongkan ruang dan coba lagi.');
    s.local = next;
  }
  async function apply(s, design, face) {
    const st = s.st;
    if (design && (!valid(design.ring) || ![0, 1, 2, 3].includes(design.fx)))
      throw Error('Pilih paket yang tersedia.');
    const prev = { ...st },
      mediaBefore = localMedia,
      previousSync = structuredClone(state.customMediaSync);
    const media = {
      ...localMedia,
      studentPhotos: { ...localMedia.studentPhotos },
      studioCovers: { ...localMedia.studioCovers },
    };
    const old = st.studio;
    if (old?.local && cover(st)) delete media.studioCovers[old.local];
    const next = {};
    if (design) {
      const lock = StudioRules.blocked(design, StudioRules.score(state, st.id));
      if (lock !== undefined) throw Error(StudioRules.requirement(lock));
      const { ring, fx, motion, evolve } = design;
      next.studio = {
        ring,
        fx,
        motion: !!motion,
        evolve: !!evolve,
        cover: valid(design.cover) ? design.cover : ring,
      };
      if (!valid(design.cover)) {
        const src = safePhoto(design.cover?.src);
        if (!src) throw Error('Sampul tidak terbaca.');
        next.studio.local = crypto.randomUUID();
        media.studioCovers[next.studio.local] = { id: st.id, journal: s.id, src };
      } else if (old?.local && !cover(st) && old.cover === design.cover) next.studio.local = old.local;
      if (face !== undefined) {
        if (Number.isInteger(face) && files[face]) {
          next.avatar = files[face];
          media.studentPhotos[st.id] = cachedDefaultAvatars[next.avatar] || avatars[face];
        } else if (safePhoto(face)) {
          next.avatar = '';
          media.studentPhotos[st.id] = face;
        } else throw Error('Foto tidak terbaca.');
        next.avatarCode = '';
      }
    }
    if (!allowed(s)) throw Error('Jurnal berubah. Buka kembali profil.');
    const updateMedia = !!old?.local || !!next.studio?.local || face !== undefined;
    if (updateMedia) {
      if (!(await JurnalDB.set('app_media_v21', media))) throw Error('Media gagal disimpan.');
      if (!allowed(s)) throw Error('Buka kembali jurnal.');
      localMedia = media;
      if (face !== undefined) mediaSyncKotor = true;
    }
    if (design) Object.assign(st, next);
    else delete st.studio;
    try {
      if ((await saveState()) === false)
        throw Error('Profil belum tersimpan. Periksa penyimpanan perangkat.');
      s.applied = true;
    } catch (err) {
      if (state === s.journal) {
        delete st.studio;
        Object.assign(st, prev);
        state.customMediaSync = previousSync;
        if (updateMedia) {
          localMedia = mediaBefore;
          mediaSyncKotor = true;
          await JurnalDB.set('app_media_v21', mediaBefore);
        }
      }
      throw err;
    }
  }
  function connect(win) {
    const s = session;
    if (!allowed(s) || s.el.contentWindow !== win) return null;
    s.teacher = false;
    return {
      info: structuredClone({ ...s.info, ...s.local }),
      close,
      unlock(pin) {
        if (!allowed(s)) return 'Jurnal berubah. Buka ulang profil.';
        if (!state.pin) return 'Atur PIN Guru di Setelan terlebih dahulu.';
        if (String(state.pin) !== pin) return 'PIN Guru tidak cocok.';
        s.teacher = true;
        return '';
      },
      lock() {
        s.teacher = false;
      },
      async write(action, arg) {
        if (!allowed(s) || s.busy) throw Error('Jurnal berubah atau masih menyimpan. Buka ulang profil.');
        const next = structuredClone(s.local);
        s.busy = true;
        try {
          if (action === 'favorite') next.fav = arg.filter(valid);
          else if (action === 'request') {
            if (next.request || next.used || !(progress(s.st) >= next.target || next.complete || next.praise))
              throw Error('Kesempatan belum tersedia.');
            next.request = structuredClone(arg);
          } else if (action === 'withdraw') next.request = null;
          else if (!s.teacher) throw Error('Masuk sebagai guru terlebih dahulu.');
          else if (action === 'award') {
            const { target, complete, praise } = arg;
            if (!Number.isInteger(target) || target < 5 || target > 100) throw Error('Periksa target.');
            if (complete || praise || target > next.target) next.used = false;
            Object.assign(next, { target, complete, praise });
          } else if (action === 'save' || action === 'remove') {
            if (action === 'remove' && next.request) throw Error('Tinjau permintaan dahulu.');
            await apply(s, action === 'remove' ? null : arg.design, arg?.face);
            if (next.request) {
              next.used = true;
              next.request = null;
              next.complete = next.praise = false;
            }
          } else throw Error('Pilihan tidak dikenali.');
          await localSave(s, next);
          return structuredClone(next);
        } finally {
          s.busy = false;
        }
      },
    };
  }
  async function approve(st, proposal, pin) {
    const design = StudioRules.clean(proposal);
    if (!design || !st || isPeerReadOnlyMode || session || !state.pin || pin !== String(state.pin))
      throw Error('Buka kembali Kotak Desain.');
    const s = (session = {
      journal: state,
      st,
      id: state.syncId,
      date: currentDate,
      room: hitungStatusTuntasRoomMurid(st.id).mode,
      busy: true,
    });
    try {
      await apply(s, design, design.face ?? undefined);
      renderTabel();
    } finally {
      session = null;
    }
  }
  return { open, connect, cover, progress, approve };
})();
