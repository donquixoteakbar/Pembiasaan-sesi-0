// Dipakai bersama oleh halaman murid, kotak masuk dan Worker.
globalThis.StudioRules = (() => {
  const goals = {
    62: [50, 'Piala Kristal'],
    63: [55, 'Puncak Juara'],
    64: [60, 'Medali Emas'],
    65: [65, 'Mahkota Raja'],
    66: [70, 'Buku Cahaya'],
    67: [75, 'Daun Emas'],
    68: [80, 'Permata Rubi'],
    69: [85, 'Bintang Perak'],
    70: [90, 'Garis Akhir'],
    71: [95, 'Tangga Impian'],
    94: [100, 'Senja Keemasan'],
    11: [100, 'Legendary Mumtaz'],
  };
  function today() {
    return new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
  }
  function score(s, id, ymd = today()) {
    const archives = s.arsipSemester || [],
      first = archives[0];
    const stages = [s.surahs || []];
    if (first?.surahs?.length && Number(s.metaSemester?.semesterAktif) !== 1) stages.unshift(first.surahs);
    const sources = [s.carryOverSemester?.marksByDate, ...archives.map((a) => a.history), s.history];
    const days = new Set();
    for (const h of sources) for (const k of Object.keys(h || {})) if (k <= ymd) days.add(k);
    const values = Object.create(null);
    for (const k of [...days].sort()) {
      sources.forEach((h, i) => {
        const m = i ? h?.[k]?.marks : h?.[k];
        for (const [key, v] of Object.entries(m || {}))
          if (key.startsWith(id + '_') && (v || k === ymd)) values[key] = v;
      });
    }
    let total = 0,
      done = 0,
      terms = 0;
    for (const stage of stages) {
      const before = total;
      for (const item of stage)
        (item.ranges || []).forEach((_, j) => {
          total++;
          if (['good', 'mid'].includes(values[id + '_' + item.id + '_' + j])) done++;
        });
      if (total > before) terms++;
    }
    return { total, done, terms, pct: total ? Math.floor((100 * done) / total) : 0 };
  }
  function requirement(id) {
    if (!goals[id]) return '';
    return id === 11 ? 'Tuntaskan semua blok Sem 1 dan Sem 2' : goals[id][0] + '% blok tuntas';
  }
  function locked(id, stats) {
    return !!goals[id] && (!stats || stats.pct < goals[id][0] || (id === 11 && stats.terms !== 2));
  }
  function blocked(d, stats) {
    return [d?.ring, d?.cover].find((i) => locked(i, stats));
  }
  function clean(d) {
    if (
      !d ||
      ![d.ring, d.cover].every((i) => Number.isInteger(i) && i >= 0 && i < 95) ||
      ![0, 1, 2, 3].includes(d.fx) ||
      !(d.face === null || (Number.isInteger(d.face) && d.face >= 0 && d.face < 24)) ||
      typeof d.evolve !== 'boolean' ||
      typeof d.motion !== 'boolean'
    )
      return null;
    return { ring: d.ring, cover: d.cover, fx: d.fx, face: d.face, evolve: d.evolve, motion: d.motion };
  }
  async function unpack(raw) {
    async function expand(x) {
      if (x?.__gz !== 1) return x;
      const stream = new Blob([Uint8Array.from(atob(x.data), (c) => c.charCodeAt(0))])
        .stream()
        .pipeThrough(new DecompressionStream('gzip'));
      return new Response(stream).json();
    }
    let s = await expand(raw);
    if (s?.arsipSemesterGz?.__gz === 1) s = { ...s, arsipSemester: await expand(s.arsipSemesterGz) };
    return s;
  }
  return { score, goals, locked, requirement, blocked, clean, unpack };
})();
