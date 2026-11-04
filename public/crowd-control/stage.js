// Crowd Control's animated venue: tonight's room, the DJ booth, and a dance floor that fills up or
// empties out with the crowd's energy. People walk up to the booth with requests, and a trainwreck pick
// sends everyone running and screaming, then a few come back to throw things at the DJ.
// Positions are percentages of the venue box, which is always 16:10 (SVG units are 160 x 100).
(function () {
  'use strict';

  const calm = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const POOL = 16;

  // A small seeded random so the same night always has the same crowd.
  function rng(seed) {
    let h = 2166136261;
    for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return () => {
      h = Math.imul(h ^ (h >>> 15), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      h ^= h >>> 16;
      return (h >>> 0) / 4294967296;
    };
  }
  const pick = (r, list) => list[Math.floor(r() * list.length)];

  const SKIN = ['#f3d2b3', '#e8b48e', '#c98d62', '#a86b43', '#7b4a2c', '#5a3520', '#f6dcc6'];
  const HAIR = ['#1b1410', '#3a2516', '#6b4423', '#b07a3c', '#e2c071', '#8c8c8c', '#a3321e', '#151515'];
  const PANTS = ['#1f2a44', '#222', '#3b3b3b', '#4b3a2a', '#2b3d2f', '#5a5f6b'];

  // Each venue: clothes colors, light colors and the backdrop drawing.
  const SCENES = {
    ballroom: { name: 'Ballroom', clothes: ['#1d2b53', '#111', '#7a1f3d', '#d4af37', '#2e5e4e', '#efe6d8', '#6a3d8f', '#b8452f'], beams: ['#ffd27a', '#ff8fb1'], art: ballroom },
    backyard: { name: 'Backyard', clothes: ['#e85d4a', '#3d8bd9', '#f2c14e', '#5bb381', '#ef8fb5', '#f4f1ea', '#7d5ba6', '#2b9aa0'], beams: ['#ffe08a', '#9fd3ff'], art: backyard },
    rooftop: { name: 'Rooftop', clothes: ['#111', '#e9e4da', '#c2403a', '#3e62c9', '#d99a2b', '#8a4fbf', '#2a8a72', '#ff7aa2'], beams: ['#ff7ad9', '#7ad7ff'], art: rooftop },
    club: { name: 'Club', clothes: ['#ff2e88', '#22d3ee', '#a3e635', '#f4f4f5', '#111', '#8b5cf6', '#f97316', '#eab308'], beams: ['#ff2ed1', '#2ee6ff'], art: club },
    beach: { name: 'Beach', clothes: ['#ff6f61', '#ffd166', '#06d6a0', '#118ab2', '#f78fb3', '#fdfcdc', '#ff9f1c', '#7bdff2'], beams: ['#ffd166', '#ff6f91'], art: beach },
    gym: { name: 'Gym', clothes: ['#c8102e', '#1f4fa3', '#f2c14e', '#111', '#e9e4da', '#5bb381', '#7d5ba6', '#ef8fb5'], beams: ['#7ab8ff', '#ff7a7a'], art: gym },
    barn: { name: 'Barn', clothes: ['#8b2f2f', '#3f5f8a', '#d9b45a', '#e9e4da', '#5b7a3a', '#a0522d', '#2f2f2f', '#c97a9a'], beams: ['#ffcf7a', '#ffad5a'], art: barn },
    warehouse: { name: 'Warehouse', clothes: ['#111', '#262626', '#e5e5e5', '#ef4444', '#22c55e', '#3b82f6', '#a855f7', '#facc15'], beams: ['#b4ff3a', '#ff3a6e'], art: warehouse },
    boat: { name: 'Boat', clothes: ['#f4f1ea', '#1d3b6e', '#c8102e', '#7ab8d9', '#f2c14e', '#111', '#2e8b7a', '#e88aa0'], beams: ['#9fd3ff', '#ffe08a'], art: boat },
    house: { name: 'House party', clothes: ['#e85d4a', '#3d8bd9', '#f2c14e', '#5bb381', '#111', '#e9e4da', '#a05bd9', '#ff9f43'], beams: ['#ff9f43', '#a0e7ff'], art: house },
  };

  // ---- Backdrops. Shared parts first. ----
  const FLOOR_TRAP = '22,42 138,42 160,100 0,100';
  function stringLights(y0, sag, color = '#ffd77a') {
    let bulbs = '';
    for (let i = 0; i <= 16; i += 1) {
      const t = i / 16;
      const x = t * 160;
      const y = y0 + sag * 4 * t * (1 - t);
      bulbs += `<circle class="bulb" style="animation-delay:${(-i * 0.37).toFixed(2)}s" cx="${x.toFixed(1)}" cy="${(y + 1.4).toFixed(1)}" r="1.1" fill="${color}"/>`;
    }
    return `<path d="M0 ${y0} Q80 ${y0 + sag * 2} 160 ${y0}" stroke="#222" stroke-width="0.4" fill="none"/>${bulbs}`;
  }
  function stars(r, n, maxY) {
    let s = '';
    for (let i = 0; i < n; i += 1) s += `<circle class="star" style="animation-delay:${(-r() * 4).toFixed(2)}s" cx="${(r() * 160).toFixed(1)}" cy="${(r() * maxY).toFixed(1)}" r="${(0.25 + r() * 0.45).toFixed(2)}" fill="#fff"/>`;
    return s;
  }
  // Floor planks or lines that run from the back of the room to the front.
  function rays(n, color, w = 0.35) {
    let s = '';
    for (let i = 0; i <= n; i += 1) {
      const t = i / n;
      s += `<line x1="${(22 + 116 * t).toFixed(1)}" y1="42" x2="${(160 * t).toFixed(1)}" y2="100" stroke="${color}" stroke-width="${w}"/>`;
    }
    return s;
  }
  function ground(base, dance, extra = '') {
    return `<rect y="42" width="160" height="58" fill="${base}"/><polygon points="${FLOOR_TRAP}" fill="${dance}"/>${extra}
      <rect y="42" width="160" height="58" fill="url(#depth)"/>`;
  }
  const DEFS = `<defs><linearGradient id="depth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.45"/><stop offset="0.5" stop-color="#000" stop-opacity="0.1"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs>`;

  function ballroom() {
    const win = (x) => `<path d="M${x} 30 V12 a8 8 0 0 1 16 0 V30 Z" fill="#17243f" stroke="#c9a24a" stroke-width="0.8"/><line x1="${x + 8}" y1="4" x2="${x + 8}" y2="30" stroke="#c9a24a" stroke-width="0.4"/>`;
    const chand = (x) => `<line x1="${x}" y1="0" x2="${x}" y2="5" stroke="#c9a24a" stroke-width="0.4"/><path d="M${x - 6} 6 Q${x} 12 ${x + 6} 6 Z" fill="#c9a24a"/>${[-5, -2.5, 0, 2.5, 5].map((d) => `<circle class="bulb" cx="${x + d}" cy="6" r="0.9" fill="#fff3c4"/>`).join('')}`;
    const table = (x) => `<ellipse cx="${x}" cy="49" rx="9" ry="3" fill="#f4efe6"/><rect x="${x - 9}" y="49" width="18" height="4" fill="#e6dfd2"/><rect x="${x - 0.4}" y="44.5" width="0.8" height="3" fill="#fff"/><circle class="bulb" cx="${x}" cy="44.2" r="0.6" fill="#ffd27a"/>`;
    let checks = '';
    for (let row = 0; row < 6; row += 1) {
      for (let col = 0; col < 8; col += 1) {
        if ((row + col) % 2) continue;
        const y0 = 46 + row * 8.5, y1 = y0 + 8.5;
        const at = (y) => { const l = 36 - (y - 46) * (36 - 18) / 51; return [l, 160 - l]; };
        const [l0, r0] = at(y0), [l1, r1] = at(y1);
        const xa = (l, r, c) => l + (r - l) * c / 8;
        checks += `<polygon points="${xa(l0, r0, col)},${y0} ${xa(l0, r0, col + 1)},${y0} ${xa(l1, r1, col + 1)},${y1} ${xa(l1, r1, col)},${y1}" fill="#1a1a1a" opacity="0.75"/>`;
      }
    }
    return `<rect width="160" height="42" fill="#3c1220"/><rect y="30" width="160" height="12" fill="#2a0b15"/><line x1="0" y1="30" x2="160" y2="30" stroke="#c9a24a" stroke-width="0.6"/>
      ${win(8)}${win(30)}${win(114)}${win(136)}${chand(52)}${chand(108)}
      ${ground('#5e3a1d', '#8a5a2e', `<polygon points="36,46 124,46 142,97 18,97" fill="#efe9dc"/>${checks}`)}${table(12)}${table(148)}`;
  }
  function backyard(r) {
    const tree = (x, s) => `<g fill="#0a1426"><rect x="${x - 1.2}" y="${30 - 10 * s}" width="2.4" height="${12 * s}"/><circle cx="${x}" cy="${20 - 6 * s}" r="${11 * s}"/><circle cx="${x - 7 * s}" cy="${24 - 4 * s}" r="${8 * s}"/><circle cx="${x + 7 * s}" cy="${23 - 4 * s}" r="${8 * s}"/></g>`;
    let slats = '';
    for (let x = 1; x < 160; x += 4) slats += `<rect x="${x}" y="27" width="3.2" height="15" rx="0.5" fill="#7a5434"/>`;
    return `<rect width="160" height="42" fill="url(#sky)"/><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1630"/><stop offset="1" stop-color="#2a3d6b"/></linearGradient></defs>
      ${stars(r, 34, 22)}<circle cx="132" cy="9" r="4" fill="#f4ecd0"/>${tree(12, 1)}${tree(150, 1.1)}${tree(40, 0.6)}${tree(122, 0.7)}
      <rect y="27" width="160" height="15" fill="#5a3d26"/>${slats}${stringLights(6, 6)}
      ${ground('#2c5527', '#9b6b3f', rays(14, '#7a5230'))}`;
  }
  function rooftop(r) {
    let city = '';
    let x = -2;
    while (x < 162) {
      const w = 8 + r() * 12, h = 10 + r() * 22;
      city += `<rect x="${x.toFixed(1)}" y="${(36 - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="#1b1530"/>`;
      for (let wy = 36 - h + 2; wy < 34; wy += 3) for (let wx = x + 1.5; wx < x + w - 1.5; wx += 2.6) if (r() > 0.55) city += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="1.2" height="1.4" fill="#ffd77a" opacity="0.85"/>`;
      x += w + 1;
    }
    return `<defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1b4f"/><stop offset="0.6" stop-color="#9b3f6c"/><stop offset="1" stop-color="#f0875a"/></linearGradient></defs>
      <rect width="160" height="42" fill="url(#dusk)"/>${stars(r, 14, 12)}${city}
      <rect y="34" width="160" height="8" fill="#ffffff" opacity="0.1"/><line x1="0" y1="34" x2="160" y2="34" stroke="#d8d4e8" stroke-width="0.6"/>
      ${[...Array(9)].map((_, i) => `<line x1="${i * 20}" y1="34" x2="${i * 20}" y2="42" stroke="#d8d4e8" stroke-width="0.4"/>`).join('')}
      ${stringLights(4, 7, '#fff0b8')}${ground('#24222b', '#33303b', rays(10, '#45414f'))}`;
  }
  function club(r) {
    let led = '';
    for (let row = 0; row < 6; row += 1) for (let col = 0; col < 16; col += 1) led += `<rect class="led" style="animation-delay:${(-(row * 0.3 + col * 0.11 + r() * 0.4)).toFixed(2)}s" x="${42 + col * 4.8}" y="${4 + row * 4.4}" width="4" height="3.6" rx="0.4"/>`;
    const speaker = (x) => `<rect x="${x}" y="14" width="14" height="28" rx="1" fill="#141414" stroke="#2a2a2a" stroke-width="0.5"/><circle class="cone" cx="${x + 7}" cy="22" r="4.2" fill="#262626" stroke="#3a3a3a" stroke-width="0.6"/><circle class="cone" cx="${x + 7}" cy="34" r="4.8" fill="#262626" stroke="#3a3a3a" stroke-width="0.6"/>`;
    let tiles = '';
    const rows = 6, cols = 8;
    const at = (y) => { const l = 22 - (y - 42) * 22 / 58; return [l, 160 - l]; };
    for (let row = 0; row < rows; row += 1) {
      const y0 = 42 + row * 58 / rows, y1 = y0 + 58 / rows;
      const [l0, r0] = at(y0), [l1, r1] = at(y1);
      for (let col = 0; col < cols; col += 1) {
        const xa = (l, rr, c) => (l + (rr - l) * c / cols).toFixed(1);
        tiles += `<polygon class="tile t${(row + col) % 4}" style="animation-delay:${(-r() * 2).toFixed(2)}s" points="${xa(l0, r0, col)},${y0.toFixed(1)} ${xa(l0, r0, col + 1)},${y0.toFixed(1)} ${xa(l1, r1, col + 1)},${y1.toFixed(1)} ${xa(l1, r1, col)},${y1.toFixed(1)}" stroke="#000" stroke-width="0.5"/>`;
      }
    }
    return `<rect width="160" height="42" fill="#0b0610"/><rect x="40" y="2" width="80" height="30" rx="1" fill="#050308"/>${led}${speaker(4)}${speaker(142)}
      <line x1="80" y1="0" x2="80" y2="3" stroke="#555" stroke-width="0.3"/><circle class="disco" cx="80" cy="5" r="3" fill="#cfd3da"/>
      ${ground('#0d0a12', '#120d18', tiles)}`;
  }
  function beach() {
    let waves = '';
    for (let y = 31; y < 41; y += 2.5) waves += `<path class="wave" d="M0 ${y} q5 -1.2 10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0" stroke="#bfe6ff" stroke-width="0.35" fill="none" opacity="0.6"/>`;
    const palm = (x, dir) => `<path d="M${x} 46 Q${x + dir * 4} 30 ${x + dir * 2} 12" stroke="#4a2f1b" stroke-width="2.2" fill="none"/>
      ${[-60, -20, 20, 60, 100].map((a) => `<path d="M${x + dir * 2} 12 q${(Math.cos((a * Math.PI) / 180) * 10 * dir).toFixed(1)} ${(-Math.sin((a * Math.PI) / 180) * 6 + 4).toFixed(1)} ${(Math.cos((a * Math.PI) / 180) * 16 * dir).toFixed(1)} ${(-Math.sin((a * Math.PI) / 180) * 4 + 9).toFixed(1)}" stroke="#1f5a34" stroke-width="2" fill="none" stroke-linecap="round"/>`).join('')}`;
    const torch = (x) => `<rect x="${x - 0.5}" y="44" width="1" height="9" fill="#6b4a2a"/><path class="flame" d="M${x} 40 q2 2.5 0 4.6 q-2 -2 0 -4.6" fill="#ffb02e"/>`;
    return `<defs><linearGradient id="sunset" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b3a8a"/><stop offset="0.55" stop-color="#ff7a59"/><stop offset="1" stop-color="#ffd27a"/></linearGradient></defs>
      <rect width="160" height="30" fill="url(#sunset)"/><circle cx="80" cy="30" r="11" fill="#ffe39a"/><rect y="30" width="160" height="12" fill="#2b6c9a"/>${waves}
      <rect x="66" y="31" width="28" height="0.8" fill="#ffe39a" opacity="0.5"/><rect x="70" y="33.5" width="20" height="0.7" fill="#ffe39a" opacity="0.35"/>
      ${ground('#e2c088', '#ecd2a0', '')}${palm(10, 1)}${palm(150, -1)}${torch(26)}${torch(134)}`;
  }
  function gym() {
    const bleach = (x, dir) => [0, 1, 2, 3, 4].map((i) => `<rect x="${dir > 0 ? x : x - 26 + i * 4}" y="${22 + i * 4}" width="${26 - i * 4}" height="4" fill="${i % 2 ? '#8e8e8e' : '#a8a8a8'}"/>`).join('');
    const hoop = (x) => `<rect x="${x - 6}" y="4" width="12" height="8" fill="#f4f4f4" stroke="#c8102e" stroke-width="0.5"/><rect x="${x - 2}" y="7.5" width="4" height="3" fill="none" stroke="#c8102e" stroke-width="0.4"/><path d="M${x - 2.5} 12 h5 l-1 4 h-3 z" fill="none" stroke="#fff" stroke-width="0.3"/>`;
    let streamers = '';
    ['#c8102e', '#1f4fa3', '#f2c14e'].forEach((c, k) => { streamers += `<path d="M0 ${2 + k * 1.5} ${[...Array(16)].map((_, i) => `Q${i * 10 + 5} ${7 + k * 1.5} ${i * 10 + 10} ${2 + k * 1.5}`).join(' ')}" stroke="${c}" stroke-width="0.7" fill="none"/>`; });
    const balloons = (x) => ['#c8102e', '#1f4fa3', '#f2c14e', '#f4f4f4'].map((c, i) => `<line x1="${x + (i - 1.5) * 3}" y1="${15 + (i % 2) * 2}" x2="${x}" y2="26" stroke="#ccc" stroke-width="0.2"/><ellipse class="balloon" style="animation-delay:${-i * 0.6}s" cx="${x + (i - 1.5) * 3}" cy="${13 + (i % 2) * 2}" rx="2" ry="2.5" fill="${c}"/>`).join('');
    return `<rect width="160" height="42" fill="#d9d2c3"/><rect y="20" width="160" height="22" fill="#2c4a8a"/>${bleach(0, 1)}${bleach(160, -1)}${hoop(36)}${hoop(124)}${streamers}${balloons(54)}${balloons(106)}
      ${ground('#b07a40', '#c98f4f', `${rays(18, '#b37b40', 0.25)}<ellipse cx="80" cy="76" rx="26" ry="9" fill="none" stroke="#fff" stroke-width="0.6"/><line x1="80" y1="42" x2="80" y2="100" stroke="#fff" stroke-width="0.5"/>`)}`;
  }
  function barn() {
    let planks = '';
    for (let x = 0; x < 160; x += 6) planks += `<rect x="${x}" width="5.6" height="42" fill="${x % 12 ? '#6e4426' : '#7a4c2b'}"/>`;
    const bale = (x) => `<rect x="${x}" y="38" width="18" height="9" rx="1" fill="#d9b45a"/><line x1="${x + 6}" y1="38" x2="${x + 6}" y2="47" stroke="#a8862f" stroke-width="0.6"/><line x1="${x + 12}" y1="38" x2="${x + 12}" y2="47" stroke="#a8862f" stroke-width="0.6"/>`;
    const lantern = (x) => `<line x1="${x}" y1="0" x2="${x}" y2="12" stroke="#222" stroke-width="0.3"/><rect class="bulb" x="${x - 1.5}" y="12" width="3" height="4" rx="0.6" fill="#ffcf7a"/>`;
    return `${planks}<path d="M0 0 L160 30 M160 0 L0 30" stroke="#3f2614" stroke-width="2.4"/><rect y="28" width="160" height="2.5" fill="#3f2614"/>
      ${lantern(30)}${lantern(130)}${stringLights(8, 5, '#ffcf7a')}${ground('#6b4426', '#8a5a33', rays(16, '#6b4426', 0.4))}${bale(1)}${bale(141)}`;
  }
  function warehouse() {
    let bricks = '';
    for (let y = 0; y < 42; y += 3) for (let x = (y / 3) % 2 ? -3 : 0; x < 160; x += 6) bricks += `<rect x="${x}" y="${y}" width="5.6" height="2.6" fill="#6b2f24"/>`;
    const windowGrid = (x) => `<rect x="${x}" y="6" width="34" height="20" fill="#3d4f63"/>${[1, 2, 3].map((i) => `<line x1="${x + i * 8.5}" y1="6" x2="${x + i * 8.5}" y2="26" stroke="#222" stroke-width="0.6"/>`).join('')}<line x1="${x}" y1="16" x2="${x + 34}" y2="16" stroke="#222" stroke-width="0.6"/>`;
    return `<rect width="160" height="42" fill="#3b1a14"/>${bricks}${windowGrid(8)}${windowGrid(118)}
      <rect y="1" width="160" height="2" fill="#2b2b2b"/><rect y="30" width="160" height="2" fill="#2b2b2b"/>${[0, 40, 80, 120, 158].map((x) => `<rect x="${x}" y="0" width="2" height="42" fill="#2b2b2b"/>`).join('')}
      ${ground('#4a4a4a', '#5a5a5a', '<path d="M30 60 l10 6 l-4 8 M120 80 l-8 4 l3 7" stroke="#3e3e3e" stroke-width="0.4" fill="none"/>')}`;
  }
  function boat(r) {
    const bunting = (x0, x1) => {
      let s = `<path d="M${x0} 4 Q${(x0 + x1) / 2} 14 ${x1} 4" stroke="#ddd" stroke-width="0.3" fill="none"/>`;
      for (let i = 1; i < 8; i += 1) {
        const t = i / 8, x = x0 + (x1 - x0) * t, y = 4 + 10 * 2 * t * (1 - t) * 1;
        s += `<path d="M${x - 1.4} ${y} h2.8 l-1.4 3 z" fill="${['#c8102e', '#f4f1ea', '#1d3b6e'][i % 3]}"/>`;
      }
      return s;
    };
    return `<defs><linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1232"/><stop offset="1" stop-color="#22386a"/></linearGradient></defs>
      <rect width="160" height="30" fill="url(#night)"/>${stars(r, 30, 26)}<circle cx="128" cy="10" r="4.5" fill="#f4ecd0"/>
      <rect y="28" width="160" height="14" fill="#0f2a4a"/><rect x="124" y="29" width="8" height="0.7" fill="#f4ecd0" opacity="0.5"/><rect x="122" y="32" width="12" height="0.6" fill="#f4ecd0" opacity="0.35"/>
      <rect x="79.3" y="0" width="1.4" height="30" fill="#ddd"/>${bunting(0, 80)}${bunting(80, 160)}
      <rect y="35" width="160" height="1.2" fill="#f4f4f4"/>${[...Array(17)].map((_, i) => `<rect x="${i * 10}" y="35" width="0.9" height="7" fill="#f4f4f4"/>`).join('')}
      ${ground('#8a5d33', '#a0703f', rays(14, '#7a4f2a', 0.4))}`;
  }
  function house() {
    let dots = '';
    for (let y = 3; y < 30; y += 5) for (let x = (y % 2) * 2.5; x < 160; x += 5) dots += `<circle cx="${x}" cy="${y}" r="0.5" fill="#56738c"/>`;
    const poster = (x, c) => `<rect x="${x}" y="8" width="11" height="15" fill="${c}"/><circle cx="${x + 5.5}" cy="14" r="3" fill="#111" opacity="0.5"/><rect x="${x + 2}" y="19" width="7" height="1.2" fill="#fff" opacity="0.7"/>`;
    return `<rect width="160" height="42" fill="#3d5a73"/>${dots}<rect y="30" width="160" height="12" fill="#2f475c"/>
      <rect x="12" y="7" width="22" height="18" fill="#0f1a2e" stroke="#e9e4da" stroke-width="1"/><line x1="23" y1="7" x2="23" y2="25" stroke="#e9e4da" stroke-width="0.6"/><circle cx="17" cy="12" r="1.5" fill="#f4ecd0"/>
      ${poster(118, '#e85d4a')}${poster(136, '#f2c14e')}
      <rect x="104" y="18" width="0.8" height="24" fill="#222"/><path d="M100 18 h9 l-2 -6 h-5 z" fill="#f2e2b3"/>
      ${ground('#6b4a2e', '#7a5232', `${rays(12, '#6b4428', 0.3)}<polygon points="44,50 116,50 130,90 30,90" fill="#a8463a"/><polygon points="50,54 110,54 121,86 39,86" fill="none" stroke="#e9c46a" stroke-width="0.6"/>`)}
      <path d="M0 40 h22 v-5 a3 3 0 0 1 3 3 v12 h-25 z" fill="#5b3f73"/><path d="M160 40 h-22 v-5 a3 3 0 0 0 -3 3 v12 h25 z" fill="#5b3f73"/>`;
  }

  // ---- Where people stand. ----
  const edgeAt = (y) => 13.75 * (100 - y) / 58;
  function danceSpots(r) {
    const rows = [{ y: 57, n: 3 }, { y: 67, n: 4 }, { y: 78, n: 4 }, { y: 90, n: 5 }];
    const out = [];
    rows.forEach(({ y, n }) => {
      const l = edgeAt(y) + 12, rt = 100 - l;
      for (let k = 0; k < n; k += 1) out.push({ x: l + (k + 0.5) * (rt - l) / n + (r() - 0.5) * 4, y: y + (r() - 0.5) * 3 });
    });
    return out.sort((a, b) => (Math.abs(a.x - 50) + (a.y - 57) * 0.7) - (Math.abs(b.x - 50) + (b.y - 57) * 0.7));
  }
  function sideSpots(r) {
    const out = [];
    for (let i = 0; i < 8; i += 1) {
      const y = 50 + i * 6 + r() * 2;
      out.push({ x: 2.5 + r() * 5 + (y - 50) * 0.02, y });
      out.push({ x: 97.5 - r() * 5 - (y - 50) * 0.02, y: y + 2 });
    }
    return out;
  }
  const REQ_SPOTS = [{ x: 43, y: 62 }, { x: 57, y: 62 }, { x: 36, y: 73 }, { x: 64, y: 73 }, { x: 50, y: 84 }];
  const BOOTH_FRONT = { x: 50, y: 48 };
  const DJ_HEAD = { x: 50, y: 25 };
  const exitFor = (x) => ({ x: x < 50 ? -8 : 108, y: 78 });

  const GOOD = { FLOOR_FILLER: 1, CROWD_PLEASER: 1, SOLID_PICK: 1 };
  const CHEERS = { FLOOR_FILLER: ['🔥', 'WOO!', '🙌', 'YES!', '💃'], CROWD_PLEASER: ['🙌', 'Ayy!', '🎶', '😄'], SOLID_PICK: ['👍', '🎶', '🙂'] };
  const BOOS = { MIXED_REACTION: ['😐', 'meh', '🤷'], CLEARED_THE_FLOOR: ['🙄', '🥱', 'nope', '😒'] };
  const SCREAMS = ['AAAH!', 'NOOO!', '😱', 'RUN!', 'MY EARS!', 'WHY?!', 'HELP!', '🙉'];
  const THROWN = ['🍅', '🥤', '👟', '🥚', '🍰', '🍅', '🧃'];

  function create(root, { scene: sceneId, seed }) {
    const scene = SCENES[sceneId] || SCENES.club;
    const r = rng(`${seed}:${sceneId}`);
    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };

    root.innerHTML = `<div class="venue scene-${sceneId in SCENES ? sceneId : 'club'}" role="img" aria-label="${scene.name} dance floor">
      <svg class="v-art" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${DEFS}${scene.art(r)}</svg>
      <div class="v-dim"></div>
      <div class="v-beams" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="v-glow"></div>
      <div class="v-people" aria-hidden="true"><div class="booth"><span class="deck"></span><span class="laptop"></span><span class="deck"></span><span class="booth-front"><i class="booth-logo"></i><i class="booth-leds"></i></span></div></div>
      <div class="v-fx" aria-hidden="true"></div>
    </div>`;
    const venue = root.firstElementChild;
    venue.style.setProperty('--b1', scene.beams[0]);
    venue.style.setProperty('--b2', scene.beams[1]);
    const layer = venue.querySelector('.v-people');
    const fx = venue.querySelector('.v-fx');

    function person({ clothes, skin, hair, extra = '' }) {
      const el = document.createElement('div');
      el.className = `p ${extra}`;
      el.style.setProperty('--c', clothes);
      el.style.setProperty('--sk', skin);
      el.style.setProperty('--hr', hair);
      el.style.setProperty('--pt', pick(r, PANTS));
      el.style.setProperty('--dl', `${(-r() * 1).toFixed(2)}s`);
      el.innerHTML = '<span class="pb"><i class="hd"></i><i class="ar al"></i><i class="ar arr"></i><i class="bd"></i><i class="lg"></i></span><span class="bb"></span>';
      layer.appendChild(el);
      return { el, x: 50, y: 110, token: 0 };
    }
    const scaleAt = (y) => (0.68 + Math.max(0, Math.min(1.1, (y - 42) / 52)) * 0.55).toFixed(3);
    function place(p, x, y) {
      p.x = x; p.y = y;
      p.el.style.setProperty('--t', '0s');
      p.el.style.left = `${x}%`;
      p.el.style.top = `${y}%`;
      p.el.style.setProperty('--s', scaleAt(y));
      p.el.style.zIndex = String(Math.round(y * 10));
    }
    // Walks (or runs) someone to a spot, then sets what they do when they get there.
    function move(p, x, y, { speed = 22, run = false, delay = 0, then = 'idle' } = {}) {
      const token = ++p.token;
      const go = () => {
        if (token !== p.token) return;
        if (calm()) { place(p, x, y); setState(p, then); return; }
        const dist = Math.hypot(x - p.x, (y - p.y) * 0.625);
        const t = Math.max(0.2, dist / speed);
        p.x = x; p.y = y;
        setState(p, run ? 'run' : 'walk');
        p.el.style.setProperty('--t', `${t.toFixed(2)}s`);
        p.el.style.left = `${x}%`;
        p.el.style.top = `${y}%`;
        p.el.style.setProperty('--s', scaleAt(y));
        p.el.style.zIndex = String(Math.round(y * 10));
        later(() => { if (token === p.token) setState(p, then); }, t * 1000);
      };
      if (delay && !calm()) later(go, delay); else go();
    }
    function setState(p, state) {
      p.el.classList.remove('dance', 'idle', 'walk', 'run', 'mad');
      p.el.classList.add(state);
    }
    function say(p, text, ms = 1800) {
      const bb = p.el.querySelector('.bb');
      bb.textContent = text;
      p.el.classList.add('say');
      const token = (p.sayToken = (p.sayToken || 0) + 1);
      if (ms) later(() => { if (p.sayToken === token) p.el.classList.remove('say'); }, ms);
    }

    // The regular crowd.
    const spots = danceSpots(r);
    const sides = sideSpots(r);
    const crowd = Array.from({ length: POOL }, (_, i) => {
      const p = person({ clothes: pick(r, scene.clothes), skin: pick(r, SKIN), hair: pick(r, HAIR) });
      p.home = spots[i];
      p.side = sides[i];
      p.where = 'gone';
      place(p, exitFor(p.side.x).x, p.side.y);
      return p;
    });
    // The DJ: you.
    const dj = person({ clothes: '#151515', skin: '#e8b48e', hair: '#1b1410', extra: 'dj' });
    place(dj, 50, 38);
    dj.el.style.zIndex = '300';
    setState(dj, 'dance');

    let energy = 50;
    const reqs = new Map(); // request index -> person

    function setEnergy(e, { instant = false } = {}) {
      energy = Math.max(0, Math.min(100, e));
      venue.style.setProperty('--e', (energy / 100).toFixed(2));
      venue.classList.toggle('hype', energy >= 75);
      venue.classList.toggle('dead', energy < 20);
      const dancers = Math.round((energy / 100) * POOL);
      const hangers = Math.min(POOL - dancers, energy < 15 ? 2 : 7);
      let k = 0;
      crowd.forEach((p, i) => {
        const want = i < dancers ? 'floor' : i < dancers + hangers ? 'side' : 'gone';
        if (want === p.where) return;
        p.where = want;
        const to = want === 'floor' ? p.home : want === 'side' ? p.side : exitFor(p.side.x);
        const then = want === 'floor' ? 'dance' : 'idle';
        if (instant) { place(p, to.x, to.y); setState(p, then); return; }
        move(p, to.x, to.y, { delay: 120 * k + r() * 200, then });
        k += 1;
      });
    }

    function clearFx() {
      fx.innerHTML = '';
      venue.classList.remove('panic', 'scratch');
      layer.querySelectorAll('.p.attacker').forEach((el) => el.remove());
    }
    function flush() {
      timers.forEach((t) => clearTimeout(t));
      timers.clear();
      clearFx();
      setEnergy(energy, { instant: true });
      [...crowd, ...reqs.values()].forEach((p) => { p.el.classList.remove('say'); if (p.dest) { place(p, p.dest.x, p.dest.y); setState(p, p.destState); } });
      dj.el.classList.remove('hit');
    }

    function requester(i, name) {
      const p = person({ clothes: 'var(--label, #ff4d14)', skin: pick(r, SKIN), hair: pick(r, HAIR), extra: 'req' });
      const tag = document.createElement('span');
      tag.className = 'nm';
      tag.textContent = name;
      p.el.appendChild(tag);
      p.isReq = true;
      reqs.set(i, p);
      return p;
    }
    function settleRequester(p, i, tier, animate) {
      p.el.classList.remove('current');
      let to, state, opts = {};
      if (GOOD[tier]) { to = REQ_SPOTS[i % REQ_SPOTS.length]; state = 'dance'; }
      else if (tier === 'MIXED_REACTION') { to = sides[(i * 3 + 1) % sides.length]; state = 'idle'; }
      else { to = exitFor(i % 2 ? 80 : 20); state = 'idle'; opts = tier === 'TRAINWRECK' ? { run: true, speed: 60 } : {}; }
      p.dest = to; p.destState = state;
      if (animate) move(p, to.x, to.y, { ...opts, then: state }); else { place(p, to.x, to.y); setState(p, state); }
    }

    // ---- What the page calls. ----
    return {
      // Puts the room in the state it should be in, with no animation (first load or a reload).
      sync({ energy: e, picks = [], current = -1, names = [] }) {
        flush();
        setEnergy(e, { instant: true });
        reqs.forEach((p) => p.el.remove());
        reqs.clear();
        picks.forEach((pk, i) => {
          if (!pk || !pk.verdict || i === current) return;
          const p = requester(i, names[i] || '');
          settleRequester(p, i, pk.verdict.tier, false);
        });
        dj.el.classList.toggle('stained', picks.some((pk) => pk && pk.verdict && pk.verdict.tier === 'TRAINWRECK'));
        if (current >= 0 && !reqs.has(current)) {
          const p = requester(current, names[current] || '');
          p.el.classList.add('current');
          place(p, BOOTH_FRONT.x, BOOTH_FRONT.y);
          setState(p, 'idle');
        }
      },

      // Someone walks up to the booth with a request.
      arrive(i, name) {
        flush();
        if (reqs.has(i)) return;
        const p = requester(i, name);
        p.el.classList.add('current');
        place(p, 50 + (i % 2 ? 12 : -12), 108);
        move(p, BOOTH_FRONT.x, BOOTH_FRONT.y, { speed: 26, then: 'idle' });
        later(() => say(p, 'Hey DJ! 🎤', 2200), calm() ? 0 : 1900);
      },

      // The pick is in and the judge is thinking.
      waiting(i, empty) {
        const p = reqs.get(i);
        if (p) say(p, empty ? '…?' : '🤞', 0);
        venue.classList.toggle('scratch', Boolean(empty));
      },

      // The crowd's reaction to request i. newEnergy is the energy after this pick.
      react(i, tier, newEnergy) {
        venue.classList.remove('scratch');
        const p = reqs.get(i);
        if (tier === 'TRAINWRECK') return this.trainwreck(p, i, newEnergy);
        if (p) {
          const pool = GOOD[tier] ? CHEERS[tier] : BOOS[tier] || ['🙄'];
          say(p, pick(r, pool), 2200);
          later(() => settleRequester(p, i, tier, true), calm() ? 0 : 900);
        }
        setEnergy(newEnergy);
        const dancing = crowd.filter((c) => c.where === 'floor');
        if (GOOD[tier]) {
          dancing.slice(0, tier === 'FLOOR_FILLER' ? 6 : 3).forEach((c, k) => later(() => say(c, pick(r, CHEERS[tier]), 1500), 300 + k * 180));
          if (tier === 'FLOOR_FILLER') confetti();
        } else {
          crowd.filter((c) => c.where !== 'floor').slice(0, 3).forEach((c, k) => later(() => say(c, pick(r, BOOS[tier] || BOOS.CLEARED_THE_FLOOR), 1500), 200 + k * 200));
          if (tier === 'CLEARED_THE_FLOOR') stamp('🦗 crickets…', 'quiet');
        }
      },

      // Everyone runs screaming, then a few come back and throw things at the booth.
      trainwreck(p, i, newEnergy) {
        venue.classList.add('panic');
        stamp('TRAINWRECK', 'wreck');
        const everyone = [...crowd.filter((c) => c.where !== 'gone'), ...[...reqs.values()].filter((q) => q.dest && q.dest.x > 0 && q.dest.x < 100)];
        if (p) everyone.push(p);
        everyone.forEach((c, k) => {
          later(() => say(c, pick(r, SCREAMS), 1600), calm() ? 0 : k * 40);
          const out = { x: exitFor(c.x).x, y: Math.max(48, Math.min(96, c.y + (r() - 0.5) * 10)) };
          move(c, out.x, out.y, { run: true, speed: 55 + r() * 20, delay: 80 + r() * 300, then: 'idle' });
          if (c.where) c.where = 'gone';
          if (c.isReq) { c.dest = out; c.destState = 'idle'; }
        });
        if (p) p.el.classList.remove('current');
        energy = Math.max(0, Math.min(100, newEnergy));
        venue.style.setProperty('--e', (energy / 100).toFixed(2));
        venue.classList.remove('hype');
        venue.classList.add('dead');
        if (calm()) { dj.el.classList.add('stained'); later(() => setEnergy(newEnergy), 0); return; }

        // The angry mob.
        const mob = [{ x: 33, y: 55 }, { x: 67, y: 55 }, { x: 42, y: 62 }, { x: 58, y: 61 }];
        later(() => {
          mob.forEach((spot, k) => {
            const a = person({ clothes: pick(r, scene.clothes), skin: pick(r, SKIN), hair: pick(r, HAIR), extra: 'attacker' });
            place(a, spot.x < 50 ? -6 : 106, 70 + k * 4);
            move(a, spot.x, spot.y, { run: true, speed: 70, delay: k * 120, then: 'mad' });
            later(() => say(a, pick(r, ['BOO!', '😡', 'BOOOO!', 'GET OFF!']), 2200), 500 + k * 120);
            [0, 1].forEach((n) => later(() => throwAt(spot, pick(r, THROWN)), 1050 + k * 230 + n * 640));
          });
        }, 1500);
        later(() => {
          layer.querySelectorAll('.p.attacker').forEach((el) => {
            const x = parseFloat(el.style.left) < 50 ? -8 : 108;
            el.style.setProperty('--t', '0.9s');
            el.classList.remove('mad'); el.classList.add('run');
            el.style.left = `${x}%`;
          });
          dj.el.classList.add('stained');
        }, 4700);
        later(() => { clearFx(); setEnergy(newEnergy); }, 5800);
      },

      // The end of the night.
      finale(score) {
        flush();
        if (score >= 350) confetti(60);
        if (score < 0) stamp('BANNED FROM THE VENUE', 'wreck');
      },
    };

    function throwAt(from, emoji) {
      const el = document.createElement('span');
      el.className = 'thrown';
      el.textContent = emoji;
      fx.appendChild(el);
      const to = { x: DJ_HEAD.x + (r() - 0.5) * 6, y: DJ_HEAD.y + (r() - 0.5) * 6 };
      const peak = Math.min(from.y, to.y) - 18;
      const anim = el.animate([
        { left: `${from.x}%`, top: `${from.y - 8}%`, transform: 'translate(-50%,-50%) rotate(0deg) scale(0.9)' },
        { left: `${(from.x + to.x) / 2}%`, top: `${peak}%`, transform: 'translate(-50%,-50%) rotate(260deg) scale(1.1)', offset: 0.5 },
        { left: `${to.x}%`, top: `${to.y}%`, transform: 'translate(-50%,-50%) rotate(540deg) scale(1)' },
      ], { duration: 620, easing: 'linear', fill: 'forwards' });
      anim.onfinish = () => {
        el.remove();
        dj.el.classList.remove('hit');
        void dj.el.offsetWidth;
        dj.el.classList.add('hit');
        const splat = document.createElement('span');
        splat.className = 'splat';
        splat.textContent = '💥';
        splat.style.left = `${to.x}%`;
        splat.style.top = `${to.y}%`;
        fx.appendChild(splat);
        later(() => splat.remove(), 500);
      };
    }
    function confetti(n = 36) {
      if (calm()) return;
      const colors = [scene.beams[0], scene.beams[1], '#ff4d14', '#ffffff', '#5bb381'];
      for (let k = 0; k < n; k += 1) {
        const c = document.createElement('i');
        c.className = 'confetti';
        c.style.background = pick(r, colors);
        const x = r() * 100;
        c.style.left = `${x}%`;
        fx.appendChild(c);
        c.animate([
          { transform: `translateY(-10%) rotate(0deg)`, top: '-4%', opacity: 1 },
          { transform: `translateX(${(r() - 0.5) * 60}px) rotate(${360 + r() * 360}deg)`, top: '104%', opacity: 0.9 },
        ], { duration: 1800 + r() * 1400, delay: r() * 500, easing: 'cubic-bezier(.3,.6,.6,1)', fill: 'forwards' }).onfinish = () => c.remove();
      }
    }
    function stamp(text, kind) {
      fx.querySelectorAll('.stamp').forEach((s) => s.remove());
      const s = document.createElement('span');
      s.className = `stamp ${kind}`;
      s.textContent = text;
      fx.appendChild(s);
      later(() => s.remove(), kind === 'wreck' ? 4600 : 2200);
    }
  }

  window.CrowdStage = { create, SCENES: Object.keys(SCENES) };
})();
