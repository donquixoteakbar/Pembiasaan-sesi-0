// Panel gambar bersama untuk editor guru dan profil baca-saja.
window.StudioArt = (() => {
  const files = [
    'murid/cewek/1797481807856.jpg',
    'murid/cewek/1797481861487.jpg',
    'murid/cewek/1797481960356.jpg',
    'murid/cewek/1797482053629.jpg',
    'murid/cewek/1797482107699.jpg',
    'murid/cewek/1797482131904.jpg',
    'murid/cewek/1797482151981.jpg',
    'murid/cewek/1797482163832.jpg',
    'murid/cewek/1797482185499.jpg',
    'murid/cewek/1797482218160.jpg',
    'murid/cowok/1797481793505.jpg',
    'murid/cowok/1797481844079.jpg',
    'murid/cowok/1797481909736.jpg',
    'murid/cowok/1797482014789.jpg',
    'murid/cowok/1797482096491.jpg',
    'murid/cowok/1797482129334.jpg',
    'murid/cowok/1797482149436.jpg',
    'murid/cowok/1797482159712.jpg',
    'murid/cowok/1797482184121.jpg',
    'murid/cowok/1797482215460.jpg',
    'murid/cewek/studio-20.webp',
    'murid/cowok/studio-21.webp',
    'murid/cewek/studio-22.webp',
    'murid/cowok/studio-23.webp',
  ];
  const avatars = files.map((_, i) => 'assets/studio/a' + i + '.webp');
  const esc = (v) =>
    String(v ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  const safePhoto = (s) =>
    typeof s === 'string' &&
    /^(data:image\/(?:png|jpeg|jpg|webp);base64,[a-z0-9+/=]+|assets\/(?:avatars|studio)\/[a-z0-9_.\/-]+)$/i.test(
      s,
    )
      ? s
      : '';
  const valid = (i) => Number.isInteger(i) && i >= 0 && i < names.length;
  const names = [
    'Pink Slime',
    'Squishy Friends',
    'Teddy Bear',
    'Sakura Butterfly',
    'Panda Bamboo',
    'Ocean Aquarium',
    'Super Racing',
    'Mecha Robot',
    'Dragon Inferno',
    'Anime Warrior',
    'Royal Emerald',
    'Legendary Mumtaz',
  ];
  const categories = ['Semua', 'Feminin', 'Maskulin', 'Universal', 'Islami', 'Prestasi'];
  const palette = [
    'e63a91 ff8ecb fff2fb',
    'ff9139 ffd761 fff6db',
    '944829 d9925a ffe5ad',
    '9e4da1 ff9fcd ffebe9',
    '106451 39b984 e0fc9b',
    '075bb4 23d4ee c4ffff',
    'a0122c f53436 ffd057',
    '293881 258bfe 91ffff',
    '8f1422 f75a23 ffd553',
    '33258a 815be3 82f4ff',
    '05574f 0ca282 ffdf8b',
    '935316 eaa92c fff3bd',
  ];
  const order = [4, 0, 8, 6, 3, 7, 2, 5, 9, 1, 10, 11],
    cats = [1, 1, 3, 1, 3, 3, 2, 2, 2, 3, 4, 5],
    fx = ['Tanpa efek', 'Kilau bintang', 'Gelembung', 'Kelopak bunga'];

  // Per tema: nama tampilan, jenis bingkai, warna utama. Urutan ID disimpan bersama jurnal.
  const more = [
    'Donat Stroberi|Mochi Biru|Boba Ceria|Istana Permen|Macaron Pelangi',
    'Kitty Rajut|Kelinci Lavender|Unicorn Awan|Axolotl Mini|Puppy Bunga',
    'Teh Sakura|Rumah Peri|Angsa Teratai|Desa Mentari|Nada Neon',
    'Rubah Senja|Lebah Madu|Pinguin Tidur|Domba Wol|Katak Jamur',
    'Balap Biru|Ekskavator|Mobil Pemadam|Kereta Kilat|Monster Truck',
    'Astronaut Cilik|Robot Hijau|Mecha Biru|Robo Puppy|Elang Siber',
    'T-Rex Mini|Ptero Vulkanik|Kesatria|Naga Es|Phoenix Api',
    'Pendekar Sakura|Ninja Bulan|Panah Jitu|Motor Merah|Gol Juara',
    'Kubah Biru|Lentera Ramadan|Gerbang Zamrud|Masjid Sakura|Bulan Gurun',
    'Oasis Kurma|Bintang Falak|Air Mancur|Lentera Ungu|Masjid Senja',
    'Piala Kristal|Puncak Juara|Medali Emas|Mahkota Raja|Buku Cahaya',
    'Daun Emas|Permata Rubi|Bintang Perak|Garis Akhir|Tangga Impian',
    'Paus Mini|Karang Ceria|Kapal Senja|Kapal Selam|Lumba Selancar',
    'Burung Salju|Panda Merah|Koala Daun|Harimau Cilik|Jerapah Savana',
    'Balon Udara|Kunang-kunang|Roket Galaksi|Komet Saturnus|Pulau Awan',
    'Slime Mint|Jeli Jeruk|Kedai Es Krim|Dino Menetas|Koki Roti',
    'Aurora Utara|Bulan Safir|Senja Keemasan',
  ].flatMap((row) => row.split('|'));
  const styles = [
    0, 1, 0, 3, 1, 2, 1, 3, 0, 2, 3, 3, 5, 3, 9, 2, 4, 5, 2, 4, 6, 7, 6, 9, 6, 7, 7, 7, 7, 9, 8, 8, 9, 8, 8,
    9, 9, 6, 6, 6, 10, 10, 10, 10, 10, 4, 10, 5, 10, 10, 11, 9, 11, 11, 10, 11, 10, 11, 6, 11, 5, 5, 6, 7, 5,
    4, 4, 2, 2, 4, 3, 4, 7, 9, 3, 0, 0, 1, 8, 2, 9, 10, 11,
  ];
  const hues = [
    337, 249, 350, 320, 35, 345, 275, 205, 333, 32, 334, 280, 189, 44, 309, 21, 42, 213, 22, 98, 220, 40, 3,
    201, 25, 252, 134, 215, 278, 201, 25, 11, 221, 189, 15, 355, 239, 35, 1, 107, 218, 37, 162, 335, 231, 123,
    224, 191, 282, 25, 162, 20, 41, 352, 32, 49, 345, 210, 104, 46, 208, 183, 19, 46, 196, 201, 24, 134, 27,
    39, 20, 105, 353, 243, 269, 156, 34, 341, 116, 24, 157, 216, 35,
  ];
  more.forEach((label, j) => {
    names.push(label);
    order.push(12 + j);
    cats.push(
      j < 15 ? 1 : j < 20 ? 3 : j < 40 ? 2 : j < 50 ? 4 : j < 60 ? 5 : j === 81 ? 4 : j === 82 ? 5 : 3,
    );
  });
  function art(i) {
    if (i < 12)
      return `<div class="art s${i < 6 ? 0 : 1}" style="--x:${(i % 2) * 100}%;--y:${Math.floor((i % 6) / 2) * 50}%"></div>`;
    if (i < 92) {
      const j = i - 12;
      return `<div class="art extra s${2 + Math.floor(j / 20)}" style="--x:${(j % 5) * 25}%;--y:${(Math.floor((j % 20) / 5) * 100) / 3}%"></div>`;
    }
    const [night, light] = [
      ['#082657', '#07c9a8'],
      ['#1b1245', '#406aca'],
      ['#a12b64', '#fa9a39'],
    ][i - 92];
    return `<div class="art sky" style="--night:${night};--light:${light}"><svg viewBox="0 0 360 190" preserveAspectRatio="xMidYMid slice">
 ${Array.from({ length: 60 }, (_, j) => at((j * 61) % 360, (j * 37) % 119, 0.08 + (j % 6) * 0.035, star)).join('')}
 ${i === 93 ? '<path d="M265 31a36 36 0 1 0 40 47A37 37 0 0 1 265 31" fill="#fff3c4"/>' : i === 94 ? '<circle cx="80" cy="89" r="42" fill="#ffefb8"/>' : '<path d="M-40 5Q100 181 238 28T400 76" stroke="#92fff1" stroke-opacity=".45" stroke-width="30" fill="none"/>'}
 <path d="M0 149 65 93 108 140 215 107 267 142 330 106 360 122V190H0" fill="${night}" opacity=".55"/>
 <path d="M0 155 62 134 144 165 209 144 270 164 360 119V190H0" fill="${night}"/></svg></div>`;
  }
  let uid = 0;
  function laurel(grad) {
    const leaves = [-59, -45, -31, -17, -3, 11, 25, 39]
      .map((angle, j) => {
        const blades = '<path d="M15 110Q-4 109 -7 86Q11 90 15 110ZM15 110Q13 94 30 90Q31 105 15 110Z"/>';
        return `<g transform="rotate(${angle} 110 110)">
 <g stroke="#99550e" stroke-width="1.35" stroke-linejoin="round" fill="${grad}">${blades}</g>
 <g opacity="0" class="leaflight" style="--delay:${j * 0.18 - 1.35}s" fill="#fff8b4">${blades}</g>
 <path d="M14 109L-3 91M16 108L27 94" stroke="#ffefad" stroke-width="1.5" fill="none"/></g>`;
      })
      .join('');
    return (
      '<path d="M66 193 Q16 169 15 110 Q15 72 41 46" stroke="#aa6917" stroke-width="4" fill="none"/>' + leaves
    );
  }
  function orbit() {
    return `<g class="orbiter"><rect x="12" y="12" width="196" height="196" fill="none"/>
 <path d="M110 30A80 80 0 0 1 169 56" fill="none" stroke="#fffbd2" stroke-width="5" stroke-linecap="round" opacity=".65"/>
 <path d="M142 36.7A80 80 0 0 1 169 56" stroke="white" stroke-width="4" fill="none"/>
 ${at(169, 56, 0.95, star, 25)}${at(51, 164, 0.62, star)}
 </g>`;
  }
  const star =
    '<path d="M0 -11Q1 -1 10 0Q1 1 0 11Q-1 1 -10 0Q-1 -1 0 -11" fill="#fff8bf" stroke="#ffb637" stroke-width="1.3"/>';
  const at = (x, y, scale, shape, angle = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${shape}</g>`;

  // Satu motif, warna dan kecepatan sorot untuk setiap koleksi Prestasi.
  const prizes = [62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 94, 11];
  const emblems = [
    'M-10 -10H10Q10 4 0 5Q-10 4 -10 -10M0 5V10M-7 11H7M-10 -8H-15Q-15 0 -8 0M10 -8H15Q15 0 8 0',
    'M-15 9L-5 -7 0 0 6 -12 15 9Z',
    'M-9 -13L0 1 9 -13H3L0 -7 -3 -13ZM0 -3a8 8 0 1 0 .1 0',
    'M-12 -8L-7 0 0 -10 7 0 12 -8 10 8H-10Z',
    'M0 -5Q-5 -10 -13 -8V7Q-5 5 0 10Q5 5 13 7V-8Q5 -10 0 -5V10',
    'M-10 12Q-18 -8 10 -13Q13 9 -10 12L5 -6',
    'M-13 -4L-6 -11H6L13 -4 0 12Z M-13 -4H13M-5 -4L0 12 5 -4',
    'M0 -14L4 -5 14 -4 6 3 9 13 0 8 -9 13 -6 3 -14 -4 -4 -5Z',
    'M-9 13V-12Q0 -6 11 -11V2Q1 7 -9 1',
    'M-13 10H13V-11H5V-4H-3V3H-13Z',
    'M0 -11A11 11 0 1 0 .1 -11M0 -16V-13M0 16V13M-16 0H-13M16 0H13',
    'M0 -15L5 -6 15 -7 9 1 13 10 3 9 0 15 -4 9 -13 10 -9 1 -15 -7 -5 -6Z',
  ];
  function medal(i) {
    if (i < 0) return '';
    const ink = [
      '#057a77',
      '#932a39',
      '#1b499d',
      '#783694',
      '#008474',
      '#086337',
      '#ac123d',
      '#384a69',
      '#147545',
      '#7f4314',
      '#ac4317',
      '#302153',
    ][i];
    const badge = `<circle r="19" fill="${ink}" stroke="#ac6811" stroke-width="5"/><circle r="19" fill="none" stroke="#ffeb9a" stroke-width="3"/><path d="${emblems[i]}" fill="#ffdf7c" stroke="#ffefbe" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>`;
    return at(110, 190, 0.87, `<g class="medal" style="--speed:${(2 + i * 0.18).toFixed(2)}s">${badge}</g>`);
  }
  function aura(cover, motion) {
    const i = prizes.indexOf(cover);
    if (i < 0) return '';
    return `<div aria-hidden="true" class="aura ${motion ? 'live' : ''}" style="--tone:${[170, 15, 40, 277, 205, 65, 345, 195, 138, 55, 20, 43][i]};--speed:${4 + i * 0.21}s">${Array.from({ length: 9 }, (_, j) => `<i style="left:${(11 * j + 3) % 96}%;top:${((i * 13 + j * 37) % 80) + 3}%;animation-delay:-${j * 0.69}s">${['✧', '✦', '◆', '♛', '✺', '❧', '♦', '★', '✶', '✷', '☀', '✵'][i]}</i>`).join('')}</div>`;
  }
  function frame(theme, progress, motion) {
    const i = theme < 12 ? theme : styles[theme - 12];
    let [a, b, c] = palette[i].split(' ').map((v) => '#' + v),
      id = 'r' + ++uid,
      grad = 'url(#' + id + ')';
    if (theme >= 12) {
      const h = hues[theme - 12];
      a = `hsl(${h} 72% 28%)`;
      b = `hsl(${h} 84% 58%)`;
      c = `hsl(${h + 24} 98% 86%)`;
    }
    let leaf = `<path d="M35 161Q5 148 6 119Q29 132 35 161M36 166Q9 166 1 146Q22 146 36 166M40 173Q21 182 7 169Q19 161 40 173" fill="${grad}" stroke="${a}" stroke-width="2"/>`;
    let flower = `<g fill="#ffbade" stroke="#fff1f6" stroke-width="1.5">${[0, 72, 144, 216, 288].map((n) => '<ellipse cy="-10" rx="8" ry="11" transform="rotate(' + n + ')"/>').join('')}<circle r="6" fill="#ffb627"/></g>`;
    let ear = (color, inside) =>
      `<circle cx="50" cy="46" r="23" fill="${color}" stroke="white" stroke-width="3"/><circle cx="50" cy="46" r="13" fill="${inside}"/>`;
    let detail = [
      `<path d="M23 119Q36 98 34 73Q39 58 48 61Q56 66 48 85L46 102Q43 114 38 101L37 97L34 119Q28 132 23 119" fill="${grad}" stroke="white" stroke-width="1.5"/><circle cx="26" cy="143" r="11" fill="${grad}" stroke="white" stroke-width="2"/><circle cx="23" cy="139" r="3" fill="white"/>`,
      '<g transform="rotate(-22 60 55)"><rect x="43" y="1" width="32" height="62" rx="16" fill="#fffaf1" stroke="#ffb568" stroke-width="3"/><rect x="51" y="10" width="16" height="43" rx="8" fill="#ffbbbe"/></g>',
      ear('#bb7043', '#ffc78d') +
        '<ellipse cx="37" cy="146" rx="13" ry="11" fill="#e19965" stroke="#fff1e5" stroke-width="2"/><path d="M30 139L33 144M37 137L39 143" stroke="#a55632" stroke-width="2"/>',
      at(36, 68, 1, flower) + at(28, 100, 0.56, flower) + at(52, 169, 0.76, flower),
      ear('#14233b', '#394760') + leaf,
      `<g fill="${grad}" stroke="#cefbff" stroke-width="2.5"><circle cx="31" cy="65" r="12"/><circle cx="20" cy="87" r="6"/></g><g transform="translate(28 145) rotate(28)" stroke="#fff3d8" stroke-width="2" fill="#ff8727"><path d="M-9 0L-24 -11V11Z"/><ellipse rx="17" ry="12"/><path d="M-4 -10Q-9 0 -4 10M5 -9Q0 0 5 9" fill="none" stroke-width="4"/><circle cx="10" cy="-2" r="2" stroke="#222"/></g>`,
      `<g transform="rotate(-30 37 69)"><path d="M16 48H59V72H16Z" fill="white" stroke="#201c39" stroke-width="2"/><path d="M16 48h11v12H16ZM27 60h11v12H27ZM38 48h11v12H38ZM49 60h10v12H49Z" fill="#1d172e"/></g><path d="M40 160L4 114L23 121L11 97L37 116Z" stroke="#fff1ce" stroke-width="2" fill="${grad}"/>`,
      `<path d="M28 83 6 38 50 70 37 87V125L19 140 9 126V84Z" fill="${grad}" stroke="#25396c" stroke-width="3"/><path d="M17 92H29V121H17Z" fill="#86ffff" stroke="white" stroke-width="2"/><path d="M19 101H28M19 110H28" stroke="#234eab" stroke-width="4"/>`,
      `<path d="M45 87Q25 60 3 61Q14 79 5 116L23 105 32 119Z" fill="${grad}" stroke="#a82d15" stroke-width="3"/><path d="M39 83L10 68 23 104M44 68Q45 39 24 21Q52 26 63 47Z" fill="#ffb833" stroke="#b94515" stroke-width="3"/>`,
      `<path d="M43 154L4 75 26 88 18 41 57 94 32 84Z" fill="${grad}" stroke="#eeffff" stroke-width="3"/><path d="M41 148L14 119 26 153 65 185Z" fill="#5af1ff" stroke="#4353c1" stroke-width="3"/>`,
      `<path d="M63 179Q9 159 19 113Q3 94 23 78Q20 45 59 43Q53 26 77 24" stroke="#f7c453" stroke-width="6" fill="none"/><path d="M23 74L39 99 23 124 7 99Z" fill="#008173" stroke="#ffe295" stroke-width="4"/><path d="M23 85L29 99 23 110 17 99Z" fill="#7df6cb"/>`,
      i === 11 ? laurel(grad) : '',
    ][i];
    let jewel = `<path d="M0 -9 8 0 0 9 -8 0Z" fill="${c}" stroke="white" stroke-width="2"/>`;
    let crown =
      '<path d="M-25 -8L-12 2 0 -14 12 2 25 -8 18 15H-18Z" stroke="#ae630b" stroke-width="2" fill="#ffcc42"/><path d="M-16 9H16" stroke="#fff892" stroke-width="4"/><circle cy="1" r="4" fill="#ed486a"/>';
    let back = [1, 2, 4, 8].includes(i);
    let anim = [
      'bob',
      'bounce',
      'sway',
      'sway',
      'bounce',
      'bob',
      'shine',
      'shine',
      'wing',
      'shine',
      'sway',
      'sprig',
    ][i];
    detail = `<g class="${anim}">${detail}</g>`;
    let pair = (sh) => sh + '<g transform="translate(220 0) scale(-1 1)">' + sh + '</g>';
    return `<svg class="frame ${motion ? 'moving' : ''}" viewBox="-22 -22 264 264" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="1" x2=".6" y2="0"><stop stop-color="${a}"/><stop offset=".44" stop-color="${b}"/><stop offset=".77" stop-color="${c}"/><stop offset="1" stop-color="${b}"/></linearGradient><clipPath id="clip${id}"><path clip-rule="evenodd" d="M-22 -22H242V242H-22Z M110 33A77 77 0 1 0 110 187A77 77 0 1 0 110 33"/></clipPath></defs>
<g clip-path="url(#clip${id})">${back ? pair(detail) : ''}</g>
<g fill="none"><circle cx="110" cy="110" r="80" stroke="white" stroke-width="21"/><circle cx="110" cy="110" r="80" stroke="${a}" stroke-width="15"/><circle cx="110" cy="110" r="80" stroke="${grad}" stroke-width="12"/><circle cx="110" cy="110" r="83" stroke="white" stroke-opacity=".66" stroke-width="2" stroke-dasharray="46 20 26 32"/></g>${motion ? orbit() : ''}
${back ? '' : pair(detail)}${i === 4 ? pair('<g class="sway">' + leaf + '</g>') : ''}
${i === 10 ? at(110, 27, 1, '<path d="M11 -9A15 15 0 1 0 14 9A13 13 0 0 1 11 -9" fill="#ffdd73" stroke="#976425"/>') : ''}
${progress >= 10 ? at(110, 190, 1, jewel) : ''}${progress >= 25 ? pair(at(66, 177, 0.82, star)) : ''}${progress >= 50 ? pair(at(79, 33, 0.68, jewel)) : ''}${progress >= 75 ? pair(at(23, 49, 1.16, '<g class="sparkle">' + star + '</g>') + at(10, 64, 0.56, star)) : ''}${progress >= 90 ? pair(at(85, 187, 0.65, star)) : ''}${progress >= 100 ? at(110, 22, 1, '<g class="royal">' + crown + '</g>') : ''}${medal(prizes.indexOf(theme))}</svg>`;
  }
  function uploaded(o) {
    return `<div class="uploaded"><img alt="" src="${esc(safePhoto(o.src))}" style="object-position:${Number(o.x)}% ${Number(o.y)}%;transform-origin:${Number(o.x)}% ${Number(o.y)}%;transform:scale(${Number(o.z) / 100})"></div>`;
  }
  function figure(e, progress, letter) {
    return `<div class="figure"><div class="photo">${e.face == null ? '<div class="initial">' + esc(letter) + '</div>' : uploaded(typeof e.face === 'number' ? { src: avatars[e.face], x: 50, y: 22, z: 114 } : e.face)}</div>${frame(e.ring, e.evolve ? progress : 0, e.motion)}</div>`;
  }
  function effect(i) {
    return !i
      ? ''
      : `<div class="particles" aria-hidden="true">${Array.from({ length: 15 }, (_, j) => `<span class="spot ${['', '', 'bubble', 'petal'][i]}" style="--l:${(j * 43 + 6) % 97}%;--t:${(j * 23 + 10) % 90}%;--d:-${j * 0.47}s;--sz:${11 + ((j * 7) % 16)}px">${i === 1 ? '✦' : ''}</span>`).join('')}</div>`;
  }

  // Thumbnail memakai gambar vektor yang sama, tanpa animasi per baris tabel.
  function mini(st, src, progress, size = 40) {
    const d = st.studio;
    if (!valid(d?.ring)) return '';
    const photo = safePhoto(src);
    const face = photo ? { src: photo, x: 50, y: 50, z: 100 } : null;
    const attrs = { ring: d.ring, evolve: !!d.evolve, face, progress, letter: (st.name || '?')[0] };
    return `<studio-mini data-item="${esc(JSON.stringify(attrs))}" aria-label="Bingkai ${names[d.ring]}" style="display:inline-block;flex:0 0 ${size}px;width:${size}px;height:${size}px;vertical-align:middle;pointer-events:none"></studio-mini>`;
  }
  if (window.customElements)
    customElements.define(
      'studio-mini',
      class extends HTMLElement {
        connectedCallback() {
          if (this.shadowRoot) return;
          const d = JSON.parse(this.dataset.item);
          if (!valid(d.ring)) return;
          this.attachShadow({ mode: 'open' }).innerHTML =
            `<style>.figure{position:relative;width:94%;height:94%;margin:3%}.photo{position:absolute;inset:16%;border-radius:50%;background:white;overflow:hidden}.uploaded,.initial,img{display:grid;height:100%;width:100%;object-fit:cover;place-items:center}.frame{position:absolute;width:120%;height:120%;inset:-10%}.initial{font:700 12px sans-serif;color:#464289}</style>${figure({ ...d, motion: false }, d.progress, d.letter)}`;
        }
      },
    );
  function card(st, src, progress, localCover) {
    const d = st.studio;
    if (!valid(d?.ring) || !valid(d.cover)) return '';
    const photo = safePhoto(src);
    const attrs = {
      ring: d.ring,
      cover: d.cover,
      fx: d.fx,
      motion: d.motion,
      evolve: d.evolve,
      progress,
      letter: (st.name || '?')[0],
      photo,
      upload: safePhoto(localCover),
    };
    return `<studio-portrait data-design="${esc(JSON.stringify(attrs))}" role="img" aria-label="Profil dengan bingkai ${names[d.ring]}"></studio-portrait>`;
  }
  if (window.customElements)
    customElements.define(
      'studio-portrait',
      class extends HTMLElement {
        connectedCallback() {
          if (this.shadowRoot) return;
          const d = JSON.parse(this.dataset.design);
          if (!valid(d.ring) || !valid(d.cover)) return;
          const quiet = document.body.classList.contains('v292-hemat-animasi');
          const face = d.photo ? { src: d.photo, x: 50, y: 50, z: 100 } : null;
          const bg = safePhoto(d.upload) ? uploaded({ src: d.upload, x: 50, y: 50, z: 100 }) : art(d.cover);
          const style = document.createElement('link');
          style.rel = 'stylesheet';
          style.href = 'css/studio.css?v=3.0.7';
          const root = this.attachShadow({ mode: 'open' });
          root.innerHTML = `<div class="preview" style="visibility:hidden"><div class="cover">${bg}${aura(d.cover, d.motion && !quiet)}${quiet ? '' : effect([1, 2, 3].includes(d.fx) ? d.fx : 0)}</div>
   ${figure({ ...d, face, motion: d.motion && !quiet }, d.progress, d.letter)}</div>`;
          style.onload = () => {
            root.querySelector('.preview').style.visibility = '';
          };
          root.prepend(style);
        }
      },
    );
  return {
    names,
    categories,
    palette,
    order,
    cats,
    fx,
    art,
    avatars,
    files,
    esc,
    valid,
    figure,
    effect,
    uploaded,
    card,
    mini,
    aura,
    safePhoto,
  };
})();
