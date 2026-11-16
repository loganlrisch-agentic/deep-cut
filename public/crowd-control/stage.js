// Crowd Control's animated venue: tonight's room, the DJ booth, and a dance floor that fills up or
// empties out with the crowd's energy. People walk up to the booth with requests, and a trainwreck pick
// sends everyone running and screaming, then a few come back to throw things at the DJ.
// Positions are percentages of the venue box, which is always 16:10 (SVG units are 160 x 100).
(function () {
  'use strict';

  const calm = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const POOL = 48;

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

  // A college football stadium at night: packed stands in orange and blue, light towers and a scoreboard.
  // No team names or logos anywhere, just the colors.
  function stadium(r) {
    const FANS = ['#fa4616', '#fa4616', '#0021a5', '#0021a5', '#f4f1ea', '#ff7a3d', '#1a3fc4'];
    // The stands, in 16 slices so the crowd up there can do the wave.
    let stands = '';
    for (let c = 0; c < 16; c += 1) {
      let g = '';
      for (let row = 0; row < 7; row += 1) {
        const y = 15 + row * 2.6;
        for (let x = c * 10 + 0.8 + (row % 2) * 0.9; x < c * 10 + 10; x += 1.8) {
          g += `<circle cx="${x.toFixed(1)}" cy="${(y + r() * 0.5).toFixed(1)}" r="0.72" fill="${pick(r, FANS)}"/>`;
        }
      }
      stands += `<g class="col" style="animation-delay:${(c * 0.09).toFixed(2)}s">${g}</g>`;
    }
    const tower = (x) => `<rect x="${x - 0.6}" y="2" width="1.2" height="32" fill="#2a2f45"/><rect x="${x - 5}" y="0" width="10" height="5" rx="0.5" fill="#1d2235"/>${[0, 1, 2, 3].map((i) => [0, 1].map((j) => `<circle class="bulb" style="animation-delay:${(-(i + j) * 0.3).toFixed(1)}s" cx="${x - 3.6 + i * 2.4}" cy="${1.4 + j * 2.2}" r="0.85" fill="#fffbe6"/>`).join('')).join('')}`;
    const board = `<rect x="62" y="1" width="36" height="11" rx="0.8" fill="#0b0b10" stroke="#3a3f55" stroke-width="0.5"/><text x="70" y="5" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="2.4" fill="#ffd23f">HOME</text><text x="90" y="5" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="2.4" fill="#ffd23f">QTR</text><text class="score-text" x="70" y="10.6" text-anchor="middle" font-family="Courier New, monospace" font-weight="700" font-size="5" fill="#ff7a3d">0</text><text x="90" y="10.6" text-anchor="middle" font-family="Courier New, monospace" font-weight="700" font-size="5" fill="#ff7a3d">3</text>`;
    // Yard lines across the field, getting farther apart toward the front.
    let lines = '';
    [46, 51, 57, 64, 72, 81, 91].forEach((y) => {
      const l = 22 * (100 - y) / 58;
      lines += `<line x1="${l.toFixed(1)}" y1="${y}" x2="${(160 - l).toFixed(1)}" y2="${y}" stroke="#e8f5e9" stroke-width="${(0.25 + (y - 42) * 0.008).toFixed(2)}" opacity="0.75"/>`;
    });
    return `<rect width="160" height="42" fill="#0a1230"/>${stars(r, 10, 10)}
      <path d="M0 34 L0 13 Q80 9 160 13 L160 34 Z" fill="#141a33"/>${stands}
      <rect y="33" width="160" height="9" fill="#0021a5"/><rect y="33" width="160" height="1" fill="#fa4616"/><rect y="40.6" width="160" height="1.4" fill="#fa4616"/>
      ${tower(7)}${tower(153)}${board}
      ${ground('#2f7d34', '#358a3a', `${lines}`)}`;
  }

  // A glossy Frutiger Aero dreamworld: a bright sky with soft light swooshes, shiny bubbles drifting up,
  // rolling green hills, a turquoise lagoon with a jumping dolphin, and a floor of glassy aqua tiles.
  function aero(r) {
    const bands = ['#2f9cf5', '#45aaf7', '#5db8f9', '#78c6fb', '#94d3fc', '#b2e1fd'].map((c, i) => `<rect y="${i * 5}" width="160" height="${i === 5 ? 12 : 5.2}" fill="${c}"/>`).join('');
    const sun = `<circle cx="128" cy="9" r="11" fill="#fff" opacity="0.14"/><circle cx="128" cy="9" r="7.5" fill="#fff" opacity="0.22"/><circle cx="128" cy="9" r="4.4" fill="#fffbe6"/>`;
    // Soft white light swooshes across the sky.
    const swoosh = `<path class="swoosh" d="M-10 22 Q40 4 90 14 T170 6 L170 10 Q130 20 90 18 T-10 26Z" fill="#fff" opacity="0.18"/><path class="swoosh s2" d="M-10 30 Q50 14 100 22 T170 16 L170 18 Q120 28 100 25 T-10 32Z" fill="#fff" opacity="0.14"/>`;
    const cloud = (x, y, s) => `<g class="acloud" style="animation-delay:${(-r() * 60).toFixed(1)}s"><g transform="translate(${x} ${y}) scale(${s})" fill="#fff"><circle cx="0" cy="0" r="3.4"/><circle cx="4" cy="-1.6" r="4.2"/><circle cx="8.6" cy="0" r="3.2"/><rect x="-3" y="0" width="14" height="3" rx="1.5"/></g></g>`;
    const clouds = cloud(14, 8, 1) + cloud(56, 5, 0.8) + cloud(92, 11, 1.1) + cloud(150, 6, 0.9) + cloud(196, 9, 1);
    // Rolling hills and the lagoon.
    const hills = `<path d="M0 30 Q24 18 52 26 Q78 33 104 24 Q132 15 160 26 V36 H0Z" fill="#8fe063"/><path d="M0 33 Q30 25 62 31 Q96 37 124 29 Q144 24 160 30 V38 H0Z" fill="#5cc93f"/><path d="M8 27 Q24 21 40 25" stroke="#c8f5a8" stroke-width="0.6" fill="none" opacity="0.8"/><path d="M112 22 Q128 17 146 22" stroke="#c8f5a8" stroke-width="0.6" fill="none" opacity="0.8"/>`;
    let shine = '';
    for (let i = 0; i < 16; i += 1) shine += `<rect class="shim" style="animation-delay:${(-r() * 3).toFixed(2)}s" x="${(4 + r() * 150).toFixed(1)}" y="${(36.4 + r() * 4.6).toFixed(1)}" width="${(1 + r() * 2.6).toFixed(1)}" height="0.35" fill="#fff" opacity="0.7"/>`;
    const lagoon = `<rect y="35.5" width="160" height="6.5" fill="#22c1d8"/><rect y="35.5" width="160" height="0.8" fill="#9df0ff" opacity="0.8"/>${shine}`;
    const dolphin = `<g class="dolphin"><path d="M0 0 q5 -4 11 -2 l2 -2 l0 3 q2 1 3 2 l-3 0 q-6 2 -13 -1z" fill="#6aa9d8"/><path d="M1 0.4 q5 2 12 0.4" stroke="#d9f2ff" stroke-width="0.6" fill="none"/><path d="M5 -2.6 l1.6 -2.4 l1 2.2z" fill="#5b97c4"/><circle cx="12.4" cy="-0.6" r="0.35" fill="#123"/></g>`;
    // Glossy bubbles drifting up: a see-through sphere, a bright rim and a highlight.
    const bubble = (x, y, rad, delay, dur) => `<g class="abub" style="animation-delay:${delay}s;animation-duration:${dur}s"><circle cx="${x}" cy="${y}" r="${rad}" fill="#e6f8ff" opacity="0.28" stroke="#fff" stroke-width="0.3"/><ellipse cx="${(x - rad * 0.35).toFixed(2)}" cy="${(y - rad * 0.4).toFixed(2)}" rx="${(rad * 0.38).toFixed(2)}" ry="${(rad * 0.22).toFixed(2)}" fill="#fff" opacity="0.85" transform="rotate(-30 ${x} ${y})"/><circle cx="${(x + rad * 0.45).toFixed(2)}" cy="${(y + rad * 0.45).toFixed(2)}" r="${(rad * 0.12).toFixed(2)}" fill="#fff" opacity="0.6"/></g>`;
    let bubbles = '';
    for (let i = 0; i < 16; i += 1) bubbles += bubble(+(6 + r() * 148).toFixed(1), 40, +(0.9 + r() * 2.4).toFixed(2), (-r() * 14).toFixed(2), (9 + r() * 7).toFixed(1));
    // A big glass orb with a sprout inside floats over the hills.
    const orb = `<g class="orb"><circle cx="30" cy="16" r="5" fill="#d7f6ff" opacity="0.35" stroke="#fff" stroke-width="0.4"/><path d="M30 19.5 v-3.6" stroke="#3fae2a" stroke-width="0.5"/><path d="M30 16.4 q-2.4 -0.4 -2.6 -2.6 q2.2 0.2 2.6 2.6z M30 16 q2.2 -0.6 2.8 -2.8 q-2.4 0.2 -2.8 2.8z" fill="#6ad14a"/><ellipse cx="28" cy="13.4" rx="1.8" ry="0.9" fill="#fff" opacity="0.8" transform="rotate(-30 28 13.4)"/></g>`;
    // The floor: glassy aqua tiles with soft reflections.
    let tiles = '';
    [48, 55, 63, 72, 82, 93].forEach((y) => { const l = 22 * (100 - y) / 58; tiles += `<line x1="${l.toFixed(1)}" y1="${y}" x2="${(160 - l).toFixed(1)}" y2="${y}" stroke="#fff" stroke-width="0.3" opacity="0.6"/>`; });
    for (let i = 0; i <= 10; i += 1) { const t = i / 10; tiles += `<line x1="${(22 + 116 * t).toFixed(1)}" y1="42" x2="${(160 * t).toFixed(1)}" y2="100" stroke="#fff" stroke-width="0.3" opacity="0.6"/>`; }
    const gloss = `<path d="M18 50 Q80 44 142 50 L146 56 Q80 50 14 56Z" fill="#fff" opacity="0.18"/>`;
    return `${bands}${sun}${swoosh}${clouds}${orb}${hills}${lagoon}<g clip-path="url(#aeroclip)">${dolphin}</g><defs><clipPath id="aeroclip"><rect width="160" height="36.2"/></clipPath></defs>${bubbles}
      ${ground('#8edcf0', '#b9ecf8', `${tiles}${gloss}`)}`;
  }

  // Medieval night in front of the king's grand castle: towers with waving banners, torches by the gate
  // and a cobblestone courtyard.
  function castle(r) {
    const bands = ['#1d1838', '#2a2148', '#3d2c58', '#5a3a63', '#8a4f6e', '#c4705e'].map((c, i) => `<rect y="${i * 6}" width="160" height="${i === 5 ? 8 : 6.2}" fill="${c}"/>`).join('');
    const moon = `<circle cx="20" cy="8" r="4.6" fill="#f4ecd0"/><circle cx="18.6" cy="7" r="0.9" fill="#e2d6b0"/><circle cx="21.6" cy="9.6" r="0.6" fill="#e2d6b0"/>`;
    const STONE = '#7d7f8c', DARK = '#5f6170';
    // Brick lines on a wall.
    const bricks = (x, y, w, h) => { let s = ''; for (let yy = y + 2; yy < y + h; yy += 2.4) { s += `<line x1="${x}" y1="${yy.toFixed(1)}" x2="${x + w}" y2="${yy.toFixed(1)}" stroke="${DARK}" stroke-width="0.25"/>`; for (let xx = x + ((yy / 2.4) % 2 ? 2 : 4); xx < x + w; xx += 4.4) s += `<line x1="${xx.toFixed(1)}" y1="${(yy - 2.4).toFixed(1)}" x2="${xx.toFixed(1)}" y2="${yy.toFixed(1)}" stroke="${DARK}" stroke-width="0.2"/>`; } return s; };
    const crenel = (x, y, w) => { let s = ''; for (let xx = x; xx < x + w - 0.5; xx += 3) s += `<rect x="${xx}" y="${y - 2}" width="1.8" height="2" fill="${STONE}"/>`; return s; };
    const win = (x, y) => `<path d="M${x} ${y + 3} v-2 a1 1 0 0 1 2 0 v2z" fill="#ffcf6a" class="flick" style="animation-delay:${(-r() * 9).toFixed(1)}s"/>`;
    const banner = (x, y, c) => `<g class="banner" style="animation-delay:${(-r() * 2).toFixed(2)}s"><path d="M${x} ${y} h5 v8 l-2.5 -1.6 l-2.5 1.6z" fill="${c}"/><path d="M${x + 1.2} ${y + 2.6} l1.3 1.3 l1.3 -1.3 l-1.3 2.4z" fill="#ffd23f"/></g>`;
    const flag = (x, y, c) => `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - 5}" stroke="#3a2a1a" stroke-width="0.35"/><path class="pennant" style="animation-delay:${(-r() * 1.4).toFixed(2)}s" d="M${x} ${y - 5} q3 0.6 6 0.4 q-3 1 -6 2.2z" fill="${c}"/>`;
    const tower = (x, w, top, roof) => `<rect x="${x}" y="${top}" width="${w}" height="${36 - top}" fill="${STONE}"/>${bricks(x, top, w, 36 - top)}<path d="M${x - 1.2} ${top} L${x + w / 2} ${top - 10} L${x + w + 1.2} ${top}z" fill="${roof}"/>${flag(x + w / 2, top - 10, '#ffd23f')}${win(x + w / 2 - 1, top + 4)}${win(x + w / 2 - 1, top + 11)}`;
    const torch = (x) => `<rect x="${x - 0.4}" y="27" width="0.8" height="3" fill="#3a2a1a"/><path class="flame" d="M${x - 1} 27 q1 -3.4 1 -4.4 q1.4 2 1 4.4z" fill="#ff9f1c"/><path class="flame" style="animation-delay:-0.15s" d="M${x - 0.5} 27 q0.5 -2 0.5 -2.6 q0.8 1.2 0.5 2.6z" fill="#ffe08a"/><circle cx="${x}" cy="25" r="3.4" fill="#ffb347" opacity="0.18"/>`;
    // The gatehouse in the middle, with a portcullis that slams shut on a trainwreck.
    let grid = '';
    for (let gx = 71; gx <= 89; gx += 2.2) grid += `<line x1="${gx}" y1="16" x2="${gx}" y2="36" stroke="#2a2420" stroke-width="0.5"/>`;
    for (let gy = 18; gy <= 36; gy += 2.4) grid += `<line x1="70" y1="${gy}" x2="90" y2="${gy}" stroke="#2a2420" stroke-width="0.5"/>`;
    const gate = `<rect x="64" y="8" width="32" height="28" fill="${STONE}"/>${bricks(64, 8, 32, 28)}${crenel(64, 8, 32)}
      <path d="M70 36 V22 a10 8 0 0 1 20 0 V36z" fill="#1c1410"/><path d="M71 36 V22.6 a9 7.2 0 0 1 18 0 V36z" fill="#ffb347" opacity="0.25"/>
      <g clip-path="url(#gateclip)"><g class="portcullis">${grid}</g></g><defs><clipPath id="gateclip"><path d="M70 36 V22 a10 8 0 0 1 20 0 V36z"/></clipPath></defs>
      ${banner(66, 11, '#8b1a1a')}${banner(89, 11, '#8b1a1a')}`;
    const walls = `<rect x="22" y="16" width="116" height="20" fill="${STONE}"/>${bricks(22, 16, 116, 20)}${crenel(22, 16, 116)}${win(40, 22)}${win(52, 24)}${win(108, 24)}${win(120, 22)}${banner(44, 18, '#1d3b6e')}${banner(112, 18, '#1d3b6e')}`;
    const keep = `<rect x="58" y="-2" width="44" height="12" fill="${DARK}"/>${crenel(58, -2, 44)}${win(66, 1)}${win(78, 0)}${win(90, 1)}`;
    // Distant hills and pine trees on each side.
    const pines = [4, 10, 146, 153].map((x, i) => `<path d="M${x} 36 l3.4 -9 l3.4 9z M${x + 0.6} 31 l2.8 -7 l2.8 7z" fill="${i % 2 ? '#1f3a2a' : '#24452f'}"/>`).join('');
    // Cobblestones in the courtyard.
    let cobbles = '';
    for (let row = 0; row < 9; row += 1) {
      const y = 45 + row * row * 0.75 + row * 2.4, s = 0.6 + row * 0.22;
      for (let x = (row % 2) * 2.4; x < 160; x += 4.6 + row * 0.6) cobbles += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(1.6 * s).toFixed(2)}" ry="${(0.6 * s).toFixed(2)}" fill="#5c544b" opacity="0.7"/>`;
    }
    return `${bands}${stars(r, 14, 14)}${moon}<path d="M0 36 Q30 26 60 32 Q100 26 160 32 V36 H0Z" fill="#2c2a3e"/>${pines}
      ${keep}${walls}${tower(16, 12, 6, '#8b1a1a')}${tower(132, 12, 6, '#8b1a1a')}${tower(46, 8, 10, '#1d3b6e')}${tower(106, 8, 10, '#1d3b6e')}${gate}${torch(66)}${torch(94)}
      <rect y="36" width="160" height="6" fill="#4a4540"/><rect y="36" width="160" height="0.7" fill="#6b6359"/>
      ${ground('#6b6258', '#7a7064', cobbles)}`;
  }

  // A Louisiana bayou at dusk: cypress trees dripping with Spanish moss, a stilt shack with string lights,
  // fireflies, and alligators gliding through the water all around.
  function swamp(r) {
    const bands = ['#0f2420', '#163029', '#1f3d33', '#2c4d3c', '#3f6046', '#5b7650'].map((c, i) => `<rect y="${i * 5}" width="160" height="${i === 5 ? 12 : 5.2}" fill="${c}"/>`).join('');
    const moon = `<circle cx="104" cy="14" r="10" fill="#f6e7b0" opacity="0.12"/><circle cx="104" cy="14" r="6" fill="#f6e7b0"/><circle cx="102" cy="12.6" r="1" fill="#e6d494"/>`;
    const treeline = `<path d="M0 30 q4 -6 8 -2 q4 -7 9 -1 q5 -5 9 0 q6 -6 11 -1 q5 -4 10 1 q6 -6 12 -1 q5 -4 10 0 q6 -6 11 0 q5 -5 10 1 q6 -6 12 0 q5 -4 10 0 q6 -5 11 0 q5 -6 10 0 q5 -4 9 1 q4 -3 8 0 V34 H0Z" fill="#0f1f19"/>`;
    // Cypress trees: flared trunks, flat canopies and swaying Spanish moss.
    const moss = (x, y, len) => `<path class="moss" style="animation-delay:${(-r() * 3).toFixed(2)}s" d="M${x} ${y} q-0.8 ${len * 0.5} 0.4 ${len} q0.4 ${-len * 0.3} 0.6 0" stroke="#9fb39a" stroke-width="0.6" fill="none" opacity="0.85"/>`;
    const cypress = (x, h, s) => {
      let m = '';
      for (let k = 0; k < 7; k += 1) m += moss(x - 7 * s + k * 2.2 * s, 36 - h + 3 * s, 3 + r() * 5);
      return `<path d="M${x - 1.2 * s} ${36 - h + 4} L${x - 3 * s} 36 L${x + 3 * s} 36 L${x + 1.2 * s} ${36 - h + 4}z" fill="#3b2f25"/><path d="M${x - 3 * s} 36 l-1.4 1 M${x + 3 * s} 36 l1.4 1" stroke="#3b2f25" stroke-width="0.8"/>
        <ellipse cx="${x}" cy="${36 - h + 2}" rx="${8 * s}" ry="${2.6 * s}" fill="#1f3a2a"/><ellipse cx="${x - 3 * s}" cy="${36 - h + 4.4}" rx="${5 * s}" ry="${1.8 * s}" fill="#24452f"/><ellipse cx="${x + 3.4 * s}" cy="${36 - h + 4}" rx="${5 * s}" ry="${1.8 * s}" fill="#24452f"/>${m}`;
    };
    // The stilt shack with string lights.
    const shack = `<g><rect x="122" y="24" width="0.9" height="12" fill="#3b2f25"/><rect x="138" y="24" width="0.9" height="12" fill="#3b2f25"/><rect x="129" y="24" width="0.9" height="12" fill="#3b2f25"/>
      <rect x="120" y="14" width="22" height="10" fill="#6b4a2e"/>${[0, 1, 2, 3].map((k) => `<line x1="120" y1="${16 + k * 2.2}" x2="142" y2="${16 + k * 2.2}" stroke="#56391f" stroke-width="0.25"/>`).join('')}
      <path d="M118 14.4 L131 8 L144 14.4z" fill="#8a8f8f"/><path d="M121 13 L131 8.4 L141 13" stroke="#6d7272" stroke-width="0.3" fill="none"/>
      <rect x="124" y="17" width="4" height="3.4" fill="#ffcf6a" class="flick"/><rect x="134" y="17" width="3" height="7" fill="#3b2a1a"/>
      <rect x="118" y="24" width="26" height="1" fill="#56391f"/>
      <path d="M100 18 Q112 22 124 18" stroke="#222" stroke-width="0.3" fill="none"/>${[0, 1, 2, 3, 4].map((k) => `<circle class="bulb" style="animation-delay:${-k * 0.4}s" cx="${102 + k * 4.4}" cy="${19.4 + Math.sin((k / 4) * Math.PI) * 1.6}" r="0.6" fill="#ffd77a"/>`).join('')}</g>`;
    // Murky water with lily pads and gators. Each gator is a pair of eyes, a snout and a bumpy back.
    let ripples = '';
    for (let i = 0; i < 14; i += 1) ripples += `<path class="shim" style="animation-delay:${(-r() * 3).toFixed(2)}s" d="M${(r() * 150).toFixed(1)} ${(34 + r() * 7).toFixed(1)} q2 -0.6 4 0" stroke="#7fa08a" stroke-width="0.25" fill="none"/>`;
    const pad = (x, y, s, flower) => `<path d="M${x} ${y} m${-2 * s} 0 a${2 * s} ${0.7 * s} 0 1 0 ${4 * s} 0 l${-2 * s} 0z" fill="#4f8a3e"/>${flower ? `<circle cx="${x - 0.4}" cy="${y - 0.4}" r="${0.5 * s}" fill="#ff9ec7"/>` : ''}`;
    const gatorArt = (s) => `<g transform="scale(${s})"><path d="M0 0 q2 -1.2 6 -0.8 q2 0.2 3 0.8z" fill="#5f8a45"/><path d="M8 -0.2 q4 -1.4 9 -0.6 q4 0.4 7 0.8 q-8 0.8 -16 0.4z" fill="#557d3e"/>${[10, 12.6, 15.2, 17.8, 20.4].map((x) => `<path d="M${x} -0.8 l0.6 -0.8 l0.6 0.8z" fill="#3e5f2c"/>`).join('')}<circle cx="6.6" cy="-1.1" r="0.7" fill="#557d3e"/><circle cx="6.7" cy="-1.2" r="0.4" fill="#f2e04a"/><path d="M6.6 -1.4 v0.5" stroke="#111" stroke-width="0.12"/><circle cx="0.6" cy="-0.4" r="0.2" fill="#1f2c18"/><path d="M-1 0.4 q12 1.4 26 0" stroke="#9fc0a8" stroke-width="0.25" fill="none" opacity="0.7"/></g>`;
    const gator = (y, dur, delay, dir, s) => `<g class="gator ${dir}" style="--y:${y}px;animation-duration:${dur}s;animation-delay:${delay}s">${gatorArt(s)}</g>`;
    const gators = gator(34.6, 34, -6, 'r', 1.1) + gator(37.4, 42, -21, 'l', 1.4) + gator(40.2, 30, -12, 'r', 1.7) + gator(36, 50, -38, 'l', 1)
      + gator(38.8, 38, -30, 'r', 1.5) + gator(41, 46, -4, 'l', 1.9);
    // Gators basking on the muddy banks at each side.
    const bask = (x, y, s, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><path d="M0 0 q1 -2 6 -2.2 l6 0.2 q4 -1.6 10 -0.4 q5 1 9 2.4 q-14 1.4 -31 0z" fill="#557d3e"/><path d="M0 0 q3 0.9 7 0.3 l-1 -1 q-3 0.6 -6 0.7z" fill="#e9e2c8"/>${[13, 15.6, 18.2, 20.8, 23.4].map((k) => `<path d="M${k} -2 l0.7 -0.9 l0.7 0.9z" fill="#3e5f2c"/>`).join('')}<circle cx="7.4" cy="-2.1" r="0.6" fill="#f2e04a"/><path d="M4 0 l-0.6 1.6 M10 0.2 l-0.6 1.6 M20 0.4 l-0.6 1.6 M26 0.6 l-0.6 1.4" stroke="#466b33" stroke-width="0.8" stroke-linecap="round"/></g>`;
    const banks = `<path d="M0 42 L0 37 Q10 35 22 38 L26 42z" fill="#4a3a26"/><path d="M160 42 L160 36.6 Q148 35 136 38 L132 42z" fill="#4a3a26"/>${bask(2, 39.2, 0.62, false)}${bask(158, 38.8, 0.62, true)}`;
    // The big gator that lunges out of the water behind the booth on a trainwreck.
    let teeth = '';
    for (let k = 0; k < 9; k += 1) teeth += `<path d="M${58 + k * 5} 20.6 l1.2 2.2 l1.2 -2.2z M${59.4 + k * 5} 25 l1.2 -2 l1.2 2z" fill="#f4efe0"/>`;
    const big = `<g class="biggator"><path d="M50 42 Q50 26 58 22 L104 18 Q112 18 112 21 L104 24 Q110 26 108 30 Q90 34 62 32 Q58 34 58 42z" fill="#3e5a32"/>
      <g class="bg-jaw"><path d="M56 24 L104 19 Q110 19 110 21 L104 22 Q80 22 58 25z" fill="#2f4826"/></g>
      <path d="M58 25 Q82 23 104 23 Q102 28 80 29 Q64 29 58 27z" fill="#8a2a2a"/>${teeth}
      <circle cx="62" cy="19.6" r="2" fill="#36502b"/><circle cx="62.3" cy="19.4" r="1.2" fill="#e8d44a"/><path d="M62.3 18.4 v2" stroke="#111" stroke-width="0.35"/>
      ${[66, 72, 78, 84].map((x) => `<path d="M${x} 21.6 l1 -1.6 l1 1.6z" fill="#2c4224"/>`).join('')}</g>`;
    const fireflies = [...Array(14)].map(() => `<circle class="firefly" style="animation-delay:${(-r() * 5).toFixed(2)}s;animation-duration:${(4 + r() * 3).toFixed(1)}s" cx="${(4 + r() * 152).toFixed(1)}" cy="${(6 + r() * 26).toFixed(1)}" r="0.45" fill="#e9ff7a"/>`).join('');
    let planks = '';
    [48, 54, 61, 69, 78, 88].forEach((y) => { const l = 22 * (100 - y) / 58; planks += `<line x1="${l.toFixed(1)}" y1="${y}" x2="${(160 - l).toFixed(1)}" y2="${y}" stroke="#3f2e20" stroke-width="0.35"/>`; });
    for (let i = 0; i <= 14; i += 1) { const t = i / 14; planks += `<line x1="${(22 + 116 * t).toFixed(1)}" y1="42" x2="${(160 * t).toFixed(1)}" y2="100" stroke="#3f2e20" stroke-width="0.3" opacity="0.8"/>`; }
    return `${bands}${stars(r, 8, 8)}${moon}${treeline}
      <rect y="33" width="160" height="9" fill="#26402f"/><rect y="33" width="160" height="0.6" fill="#4d6b52"/>${ripples}
      ${pad(20, 37, 1, true)}${pad(44, 40, 1.2)}${pad(90, 36, 0.9, true)}${pad(116, 39.6, 1.1)}${pad(146, 37.6, 1, true)}
      <g clip-path="url(#swampclip)">${gators}${big}</g>${banks}<defs><clipPath id="swampclip"><rect width="160" height="42"/></clipPath></defs>
      ${cypress(10, 30, 1.1)}${cypress(34, 24, 0.8)}${shack}${cypress(152, 32, 1.2)}${fireflies}
      ${ground('#4a3828', '#5a4330', planks)}`;
  }

  // Each venue: clothes colors, light colors and the backdrop drawing.
  const SCENES = {
    ballroom: { name: 'Ballroom', clothes: ['#1d2b53', '#111', '#7a1f3d', '#d4af37', '#2e5e4e', '#efe6d8', '#6a3d8f', '#b8452f'], beams: ['#ffd27a', '#ff8fb1'], art: ballroom, hello: 'Excuse me, DJ! 🎤' },
    backyard: { name: 'Backyard', clothes: ['#e85d4a', '#3d8bd9', '#f2c14e', '#5bb381', '#ef8fb5', '#f4f1ea', '#7d5ba6', '#2b9aa0'], beams: ['#ffe08a', '#9fd3ff'], art: backyard, hello: 'Hey DJ! 🎤' },
    rooftop: { name: 'Rooftop', clothes: ['#111', '#e9e4da', '#c2403a', '#3e62c9', '#d99a2b', '#8a4fbf', '#2a8a72', '#ff7aa2'], beams: ['#ff7ad9', '#7ad7ff'], art: rooftop, hello: 'Hey DJ! 🎤' },
    club: { name: 'Club', clothes: ['#ff2e88', '#22d3ee', '#a3e635', '#f4f4f5', '#111', '#8b5cf6', '#f97316', '#eab308'], beams: ['#ff2ed1', '#2ee6ff'], art: club, hello: 'DJ!! 🎤' },
    beach: { name: 'Beach', clothes: ['#ff6f61', '#ffd166', '#06d6a0', '#118ab2', '#f78fb3', '#fdfcdc', '#ff9f1c', '#7bdff2'], beams: ['#ffd166', '#ff6f91'], art: beach, hello: 'Aloha DJ! 🎤' },
    gym: { name: 'Gym', clothes: ['#c8102e', '#1f4fa3', '#f2c14e', '#111', '#e9e4da', '#5bb381', '#7d5ba6', '#ef8fb5'], beams: ['#7ab8ff', '#ff7a7a'], art: gym, hello: 'Hey DJ! 🎤' },
    barn: { name: 'Barn', clothes: ['#8b2f2f', '#3f5f8a', '#d9b45a', '#e9e4da', '#5b7a3a', '#a0522d', '#2f2f2f', '#c97a9a'], beams: ['#ffcf7a', '#ffad5a'], art: barn, hello: 'Howdy DJ! 🤠' },
    warehouse: { name: 'Warehouse', clothes: ['#111', '#262626', '#e5e5e5', '#ef4444', '#22c55e', '#3b82f6', '#a855f7', '#facc15'], beams: ['#b4ff3a', '#ff3a6e'], art: warehouse, hello: 'DJ!! 🎤' },
    pirate: { name: 'Pirate ship', clothes: ['#8b1a1a', '#111', '#f4ecd8', '#2b3a55', '#c9a24a', '#5a3a22', '#3a5a3a', '#d6c7a1'], beams: ['#ffcf7a', '#ff8a4a'], art: pirate, hello: 'Arr, DJ! ⚓' },
    yacht: { name: 'Super yacht', clothes: ['#f4f1ea', '#111', '#1d2b53', '#c9a24a', '#e8d9c0', '#ff8fa3', '#7ab8d9', '#2e8b7a'], beams: ['#7ad7ff', '#ffd27a'], art: yacht, hello: 'Hey DJ! 🥂' },
    block: { name: 'Block party', clothes: ['#e85d4a', '#2e7dd8', '#f2c14e', '#5bb381', '#111', '#f4f1ea', '#a05bd9', '#ff9f43'], beams: ['#ffe08a', '#ff7ad9'], art: block, hello: 'Yo DJ! 🎤' },
    house: { name: 'House party', clothes: ['#e85d4a', '#3d8bd9', '#f2c14e', '#5bb381', '#111', '#e9e4da', '#a05bd9', '#ff9f43'], beams: ['#ff9f43', '#a0e7ff'], art: house, hello: 'Yo DJ! 🎤' },
    space: { name: 'Space station', clothes: ['#d9dde4', '#c0c6d0', '#f4f4f5', '#ff7a1e', '#1d3b6e', '#9aa3b2', '#e9e4da', '#2ee6ff'], beams: ['#2ee6ff', '#a78bfa'], art: space, hello: 'Come in, DJ! 🚀' },
    haunted: { name: 'Haunted mansion', clothes: ['#ff7a1e', '#111', '#6a3d8f', '#3a7a3a', '#f4f4ff', '#8b0000', '#2b2b2b', '#c9a24a'], beams: ['#a3e635', '#a855f7'], art: haunted, hello: 'Boo! 🎤' },
    aquarium: { name: 'Aquarium', clothes: ['#1d2b53', '#f4efe6', '#0f766e', '#7bdff2', '#111', '#c9a24a', '#6a3d8f', '#ff6f91'], beams: ['#7fd4ff', '#5eead4'], art: aquarium, hello: 'Hey DJ! 🐠' },
    ski: { name: 'Ski lodge', clothes: ['#c8102e', '#1d3b6e', '#f4efe6', '#2f5a3a', '#f2c14e', '#7a4a2a', '#5a6b8c', '#e88aa0'], beams: ['#ffcf7a', '#ff9f5a'], art: ski, hello: 'Hey DJ! ❄️' },
    desert: { name: 'Desert festival', clothes: ['#ff6f91', '#ffd166', '#f4efe6', '#06d6a0', '#c46b3f', '#7d5ba6', '#2ee6ff', '#ff9f1c'], beams: ['#ffb347', '#ff6fd8'], art: desert, hello: 'Hey DJ! 🌵' },
    rink: { name: 'Roller rink', clothes: ['#ff2e88', '#2ee6ff', '#ffd23f', '#a3e635', '#f4f4f5', '#a855f7', '#ff9f1c', '#111'], beams: ['#ff2e88', '#2ee6ff'], art: rink, hello: 'Hey DJ! 🛼' },
    subway: { name: 'Subway platform', clothes: ['#111', '#3b3b3b', '#c8102e', '#f2c14e', '#e9e4da', '#1d3b6e', '#2f5a3a', '#ff7a1e'], beams: ['#fff0b8', '#ff4d14'], art: subway, hello: 'Yo DJ! 🚇' },
    arcade: { name: 'Arcade', clothes: ['#ff2e88', '#2ee6ff', '#a855f7', '#ffd23f', '#111', '#f4f4f5', '#a3e635', '#ff9f1c'], beams: ['#a855f7', '#2ee6ff'], art: arcade, hello: 'Player 2, DJ! 🕹️' },
    stadium: { name: 'Football stadium', clothes: ['#fa4616', '#0021a5', '#fa4616', '#0021a5', '#f4f1ea', '#111', '#ff7a3d', '#1a3fc4'], beams: ['#fffbe6', '#ffd9a0'], art: stadium, hello: 'Hey DJ! 🏈' },
    aero: { name: 'Aero lagoon', clothes: ['#2ec4ff', '#7ed957', '#f4fbff', '#c0d6e4', '#00a8a8', '#9be15d', '#5ab4ff', '#e6f7ff'], beams: ['#9df0ff', '#c8f5a8'], art: aero, hello: 'Hey DJ! 🫧' },
    castle: { name: "The king's castle", clothes: ['#8b1a1a', '#1d3b6e', '#2f5a3a', '#6b4423', '#d4af37', '#e9e4d0', '#5a2a6b', '#4a4a52'], beams: ['#ffcf7a', '#ff9f4a'], art: castle, hello: 'Hark, DJ! 👑' },
    swamp: { name: 'Louisiana bayou', clothes: ['#5b7a3a', '#8b2f2f', '#3f5f8a', '#c9b48a', '#6a3d8f', '#d4af37', '#f4f1ea', '#2f2f2f'], beams: ['#e9ff7a', '#ffcf6a'], art: swamp, hello: 'Hey DJ! 🐊' },
    volcano: { name: 'Volcano island', clothes: ['#ff6f61', '#ffd166', '#06d6a0', '#f4efe6', '#ff9f1c', '#118ab2', '#e85d4a', '#f78fb3'], beams: ['#ff7a1e', '#ffd166'], art: volcano, hello: 'Aloha DJ! 🌋' },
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

  function ballroom(r) {
    const win = (x) => `<path d="M${x} 30 V12 a8 8 0 0 1 16 0 V30 Z" fill="#17243f" stroke="#c9a24a" stroke-width="0.8"/><line x1="${x + 8}" y1="4" x2="${x + 8}" y2="30" stroke="#c9a24a" stroke-width="0.4"/>`;
    const chand = (x) => `<g class="chand"><line x1="${x}" y1="0" x2="${x}" y2="5" stroke="#c9a24a" stroke-width="0.4"/><path d="M${x - 6} 6 Q${x} 12 ${x + 6} 6 Z" fill="#c9a24a"/>${[-5, -2.5, 0, 2.5, 5].map((d) => `<circle class="bulb" cx="${x + d}" cy="6" r="0.9" fill="#fff3c4"/>`).join('')}${[-4, 0, 4].map((d) => `<path d="M${x + d} 8.5 l0.6 1.4 l-0.6 1.4 l-0.6 -1.4z" fill="#fff8dc" opacity="0.8"/>`).join('')}</g>`;
    const table = (x) => `<ellipse cx="${x}" cy="49" rx="9" ry="3" fill="#f4efe6"/><rect x="${x - 9}" y="49" width="18" height="4" fill="#e6dfd2"/>`;
    let checks = '';
    for (let row = 0; row < 6; row += 1) {
      for (let col = 0; col < 8; col += 1) {
        if ((row + col) % 2) continue;
        const y0 = 46 + row * 8.5, y1 = y0 + 8.5;
        const at = (y) => { const l = 36 - (y - 46) * (36 - 18) / 51; return [l, 160 - l]; };
        const [l0, r0] = at(y0), [l1, r1] = at(y1);
        const xa = (l, rr, c) => l + (rr - l) * c / 8;
        checks += `<polygon points="${xa(l0, r0, col)},${y0} ${xa(l0, r0, col + 1)},${y0} ${xa(l1, r1, col + 1)},${y1} ${xa(l1, r1, col)},${y1}" fill="#1a1a1a" opacity="0.75"/>`;
      }
    }
    // A wedding cake on the left table (it falls over on a trainwreck) and a champagne tower on the right.
    const cake = `<ellipse class="cake-splat" cx="20" cy="51" rx="7" ry="1.8" fill="#fffaf0"/><g class="cake"><rect x="7.5" y="42" width="9" height="4.6" rx="0.6" fill="#fffaf0"/><rect x="9" y="38.6" width="6" height="3.6" rx="0.5" fill="#fffaf0"/><rect x="10.2" y="36" width="3.6" height="2.8" rx="0.4" fill="#fffaf0"/><path d="M7.5 43.4 q1.1 1 2.2 0 t2.2 0 t2.2 0 t2.2 0 M9 39.8 q1 0.8 2 0 t2 0 t2 0" stroke="#f2b8c6" stroke-width="0.5" fill="none"/><path d="M11.4 35.8 q0.6 -1.4 1.2 0 M12.2 35.8 q0.6 -1.4 1.2 0" stroke="#c8102e" stroke-width="0.4" fill="none"/></g>`;
    let tower = '';
    [[4, 46.2], [3, 43.6], [2, 41], [1, 38.4]].forEach(([n, y]) => { for (let k = 0; k < n; k += 1) { const x = 148 - (n * 2.8) / 2 + k * 2.8; tower += `<path d="M${x} ${y} h2.4 l-0.8 1.6 h-0.8z" fill="#f1d27a" opacity="0.9"/><rect x="${x + 1.05}" y="${y + 1.6}" width="0.3" height="0.9" fill="#f1d27a"/>`; } });
    let fizz = '';
    for (let k = 0; k < 8; k += 1) fizz += `<circle class="sparkle" style="animation-delay:${(-r() * 2).toFixed(2)}s" cx="${(143 + r() * 10).toFixed(1)}" cy="${(37 + r() * 10).toFixed(1)}" r="0.35" fill="#fff"/>`;
    return `<rect width="160" height="42" fill="#3c1220"/><rect y="30" width="160" height="12" fill="#2a0b15"/><line x1="0" y1="30" x2="160" y2="30" stroke="#c9a24a" stroke-width="0.6"/>
      ${win(8)}${win(30)}${win(114)}${win(136)}${chand(52)}${chand(108)}
      ${ground('#5e3a1d', '#8a5a2e', `<polygon points="36,46 124,46 142,97 18,97" fill="#efe9dc"/>${checks}`)}${table(12)}${table(148)}${cake}${tower}${fizz}`;
  }
  function backyard(r) {
    const tree = (x, s) => `<g fill="#0a1426"><rect x="${x - 1.2}" y="${30 - 10 * s}" width="2.4" height="${12 * s}"/><circle cx="${x}" cy="${20 - 6 * s}" r="${11 * s}"/><circle cx="${x - 7 * s}" cy="${24 - 4 * s}" r="${8 * s}"/><circle cx="${x + 7 * s}" cy="${23 - 4 * s}" r="${8 * s}"/></g>`;
    let slats = '';
    for (let x = 1; x < 160; x += 4) slats += `<rect x="${x}" y="27" width="3.2" height="15" rx="0.5" fill="#7a5434"/>`;
    let flies = '';
    for (let i = 0; i < 16; i += 1) { const left = i % 2 === 0; flies += `<circle class="firefly" style="animation-delay:${(-r() * 6).toFixed(2)}s;animation-duration:${(4 + r() * 4).toFixed(1)}s" cx="${(left ? 2 + r() * 48 : 112 + r() * 46).toFixed(1)}" cy="${(8 + r() * 20).toFixed(1)}" r="0.55" fill="#e8ff7a"/>`; }
    return `<rect width="160" height="42" fill="url(#sky)"/><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1630"/><stop offset="1" stop-color="#2a3d6b"/></linearGradient></defs>
      ${stars(r, 34, 22)}<circle cx="132" cy="9" r="4" fill="#f4ecd0"/>${tree(12, 1)}${tree(150, 1.1)}${tree(40, 0.6)}${tree(122, 0.7)}${flies}
      <rect y="27" width="160" height="15" fill="#5a3d26"/>${slats}${stringLights(6, 6)}
      ${ground('#2c5527', '#9b6b3f', rays(14, '#7a5230'))}`;
  }
  function rooftop(r) {
    // Lit windows. Each gets its own delay so the city can black out (or light up) floor by floor.
    const windows = (x0, x1, y0, y1, { on = 0.5, color = '#ffd77a', dx = 2.6, dy = 3, w = 1.2, h = 1.4 } = {}) => {
      let out = '';
      for (let wy = y0; wy < y1; wy += dy) for (let wx = x0; wx < x1 - w; wx += dx) {
        const v = r();
        if (v > Math.min(0.9, on * 1.8)) continue;
        const flick = v < 0.05;
        // --t: how late in the night this window switches on (see the rooftop kit).
        out += `<rect class="rw${flick ? ' flick' : ''}" style="--t:${r().toFixed(2)};--d:${((wy - y0) * 0.04 + r() * 0.5).toFixed(2)}s${flick ? `;animation-delay:${(-r() * 9).toFixed(1)}s` : ''}" x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="${w}" height="${h}" fill="${color}" opacity="0.85"/>`;
      }
      return out;
    };
    // Far skyline: hazy purple shapes with a few dim lights.
    let far = '';
    for (let x = -3; x < 162;) {
      const w = 6 + r() * 9, h = x > 40 && x < 68 ? 5 + r() * 5 : 9 + r() * 15;
      far += `<rect x="${x.toFixed(1)}" y="${(34 - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="#4a2e6b"/>`;
      if (r() > 0.6) far += `<line x1="${(x + w / 2).toFixed(1)}" y1="${(34 - h).toFixed(1)}" x2="${(x + w / 2).toFixed(1)}" y2="${(31 - h).toFixed(1)}" stroke="#4a2e6b" stroke-width="0.4"/>`;
      far += windows(x + 1, x + w - 0.5, 34 - h + 1.5, 33, { on: 0.18, color: '#ffb98a', dx: 2.2, dy: 2.6, w: 0.8, h: 0.9 });
      x += w + 0.6;
    }
    // Middle skyline: plain towers with warm windows, behind the landmarks.
    let mid = '';
    for (let x = -2; x < 162;) {
      const w = 7 + r() * 10, nearSun = x > 40 && x < 70, h = nearSun ? 4 + r() * 4 : 7 + r() * 11;
      const top = 36 - h;
      mid += `<rect x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="#22183b"/>`;
      if (r() > 0.7) mid += `<rect x="${(x + w * 0.25).toFixed(1)}" y="${(top - 2).toFixed(1)}" width="${(w * 0.5).toFixed(1)}" height="2" fill="#22183b"/>`;
      mid += windows(x + 1.4, x + w - 0.6, top + 2, 34, { on: 0.42 });
      x += w + 0.8;
    }
    // Landmarks. An art deco spire with a blinking beacon.
    const deco = `<g transform="translate(-6 0)"><rect x="12" y="13" width="15" height="23" fill="#1d1533"/><rect x="14" y="8.5" width="11" height="4.6" fill="#1d1533"/><rect x="16" y="5" width="7" height="3.6" fill="#1d1533"/>
      <path d="M17.5 5 L19.5 -1.5 L21.5 5 Z" fill="#1d1533"/><line x1="19.5" y1="-1.5" x2="19.5" y2="-5" stroke="#1d1533" stroke-width="0.4"/><circle class="blink" cx="19.5" cy="-5" r="0.55" fill="#ff3b3b"/>
      <path d="M12 13 H27 M14 8.5 H25 M16 5 H23" stroke="#e2b04a" stroke-width="0.35"/>
      ${[0, 1, 2].map((k) => `<path d="M${17.5 + k * 1.3} 4.6 l0.65 -1.6 l0.65 1.6" stroke="#e2b04a" stroke-width="0.25" fill="none"/>`).join('')}
      ${windows(13.2, 26.4, 14.5, 34, { on: 0.55, dx: 2.2 })}${windows(15, 24.4, 9.6, 12.5, { on: 0.6, dx: 2 })}</g>`;
    // A glass tower that catches the sunset.
    const glass = `<g transform="translate(16 0)"><polygon points="118,9 136,3 136,36 118,36" fill="url(#glassg)"/><polygon points="121,8 125,6.6 125,36 121,36" fill="#fff" opacity="0.07"/><polygon points="129,4.4 131,3.7 131,36 129,36" fill="#fff" opacity="0.09"/>
      ${[...Array(10)].map((_, i) => `<line x1="118" y1="${(12 + i * 2.5).toFixed(1)}" x2="136" y2="${(9 + i * 2.5).toFixed(1)}" stroke="#7ad7ff" stroke-width="0.12" opacity="0.6"/>`).join('')}
      ${[0, 1, 2, 3, 4, 5].map((i) => `<line x1="${121 + i * 3}" y1="${(8 - i).toFixed(1)}" x2="${121 + i * 3}" y2="36" stroke="#7ad7ff" stroke-width="0.12" opacity="0.5"/>`).join('')}
      <line x1="134" y1="3.6" x2="134" y2="0" stroke="#22183b" stroke-width="0.35"/><circle class="blink alt" cx="134" cy="0" r="0.5" fill="#ff3b3b"/>
      <polygon class="glass-glint" points="118,9 136,3 136,8 118,14" fill="#ffd2a8" opacity="0.18"/></g>`;
    // A New York water tower on a squat brick building.
    const tank = `<g transform="translate(-17 0)"><rect x="45" y="22" width="18" height="14" fill="#2a1a2e"/>${windows(46.4, 62, 24, 34, { on: 0.5, dx: 2.4 })}
      <line x1="50" y1="22" x2="50.6" y2="17" stroke="#3a2a2a" stroke-width="0.45"/><line x1="58" y1="22" x2="57.4" y2="17" stroke="#3a2a2a" stroke-width="0.45"/><line x1="50" y1="20" x2="58" y2="18" stroke="#3a2a2a" stroke-width="0.25"/>
      <rect x="49.6" y="11" width="8.8" height="6.2" rx="0.4" fill="#5a3a2a"/><path d="M49.6 12.4 h8.8 M49.6 14.6 h8.8" stroke="#3a2418" stroke-width="0.3"/><polygon points="49.2,11 54,7.4 58.8,11" fill="#3a2418"/><line x1="54" y1="7.4" x2="54" y2="6.2" stroke="#3a2418" stroke-width="0.3"/></g>`;
    // A neon billboard. It reads ROOFTOP, switches to ON FIRE for a floor filler, and shorts out on a trainwreck.
    const board = `<g transform="translate(28 0)"><rect x="70" y="24" width="20" height="12" fill="#1d1533"/>${windows(71.2, 89.4, 26, 34, { on: 0.45, dx: 2.4 })}
      <line x1="73" y1="24" x2="73" y2="20.5" stroke="#2c2340" stroke-width="0.5"/><line x1="87" y1="24" x2="87" y2="20.5" stroke="#2c2340" stroke-width="0.5"/>
      <rect x="66" y="13.4" width="28" height="7.4" rx="0.6" fill="#120c22" stroke="#2c2340" stroke-width="0.4"/>
      <g class="neon"><rect x="67" y="14.3" width="26" height="5.6" rx="0.5" fill="none" stroke="#ff4fb4" stroke-width="0.35"/>
      <text class="bb-a" x="80" y="18.6" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="4" letter-spacing="0.4" fill="#ffd1ec" stroke="#ff4fb4" stroke-width="0.2">ROOFTOP</text>
      <text class="bb-b" x="80" y="18.6" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="4" letter-spacing="0.3" fill="#fff3b0" stroke="#ff9f1c" stroke-width="0.2">ON FIRE</text></g></g>`;
    // Searchlights sweep up from behind the skyline.
    const beam = (k, x) => `<polygon class="slight s${k}" style="transform-origin:${x}px 34px" points="${x - 0.6},34 ${x + 0.6},34 ${x + 7},-6 ${x - 7},-6" fill="url(#beamg)"/>`;
    // A blimp drifts across with a light strip.
    const blimp = `<g class="blimp"><ellipse cx="0" cy="0" rx="7.5" ry="2.5" fill="#d8d4e8"/><ellipse cx="0" cy="-0.6" rx="6.8" ry="1.2" fill="#fff" opacity="0.25"/><path d="M-7 0 l-2 -2 v4 z" fill="#b9b3cf"/>
      <rect x="-1.6" y="2.2" width="3.2" height="1" rx="0.3" fill="#8f88a8"/><rect class="blimp-led" x="-4.5" y="-0.45" width="9" height="0.9" rx="0.3" fill="#ff4fb4"/></g>`;
    const plane = (k) => `<g class="plane p${k}"><path d="M0 0 h4 l1 -0.5 v1 z" fill="#2a2440"/><circle class="blink" cx="0" cy="0.2" r="0.45" fill="#fff"/><circle class="blink alt" cx="4.6" cy="0" r="0.4" fill="#ff3b3b"/></g>`;
    // On the roof: a disco ball, a hot tub, a bar, palms, heat lamps and a helipad painted on the floor.
    let facets = '';
    for (let fy = -2; fy <= 2; fy += 1) for (let fx = -2; fx <= 2; fx += 1) {
      if (fx * fx + fy * fy > 5) continue;
      facets += `<rect class="sparkle" style="animation-delay:${(-r() * 2).toFixed(2)}s" x="${(80 + fx * 1.15 - 0.45).toFixed(2)}" y="${(10 + fy * 1.15 - 0.45).toFixed(2)}" width="0.9" height="0.9" fill="${pick(r, ['#ffffff', '#cfe8ff', '#ffd1ec', '#e8e8f0'])}"/>`;
    }
    const ball = `<line x1="80" y1="0" x2="80" y2="7.2" stroke="#222" stroke-width="0.3"/><circle cx="80" cy="10" r="3" fill="#9aa0b4"/>${facets}<g class="dglints">${[0, 1, 2, 3, 4, 5].map((k) => `<circle class="dglint" style="animation-delay:${-k * 0.5}s" cx="${(80 + Math.cos(k) * 9).toFixed(1)}" cy="${(14 + Math.sin(k) * 3).toFixed(1)}" r="0.45" fill="#fff"/>`).join('')}</g>`;
    let bubbles = '';
    for (let k = 0; k < 9; k += 1) bubbles += `<circle class="tubbub" style="animation-delay:${(-r() * 2.4).toFixed(2)}s" cx="${(5 + r() * 13).toFixed(1)}" cy="46.6" r="${(0.3 + r() * 0.3).toFixed(2)}" fill="#e6fbff"/>`;
    const tub = `<rect x="1.5" y="43.6" width="20" height="6.4" rx="2.2" fill="#5a4636"/><rect x="3" y="44.4" width="17" height="3.8" rx="1.6" fill="#2ec4d6"/><rect x="3" y="44.4" width="17" height="1.2" rx="0.6" fill="#8ff0ff" opacity="0.6"/>${bubbles}
      ${[0, 1, 2].map((k) => `<path class="steam" style="animation-delay:${-k * 1.1}s" d="M${6 + k * 5} 44 q-1 -2 0 -3.4 q1 -1.4 0 -3" stroke="#fff" stroke-width="0.5" fill="none" opacity="0.5"/>`).join('')}`;
    const bottles = ['#2f7a3a', '#c9a24a', '#7a2a2a', '#e8e4f0', '#2f7a3a', '#3a5a8a'].map((c, k) => `<rect x="${126.8 + k * 1.9}" y="${40.4 - (k % 2) * 0.6}" width="0.9" height="${2.4 + (k % 2) * 0.6}" rx="0.3" fill="${c}"/>`).join('');
    const bar = `<rect x="125" y="42.8" width="15" height="4.4" rx="0.4" fill="#1c1824"/><rect x="125" y="42.8" width="15" height="0.6" fill="#3a3346"/><line class="neon-strip" x1="125.4" y1="46.2" x2="139.6" y2="46.2" stroke="#7ad7ff" stroke-width="0.4"/>${bottles}`;
    const palm = (x, flip) => `<g transform="translate(${x} 0) scale(${flip ? -1 : 1} 1)"><rect x="-2.4" y="38.4" width="4.8" height="3.8" rx="0.5" fill="#7a4a2a"/><path d="M0 38.6 q0.6 -6 -0.6 -12" stroke="#6b4a2a" stroke-width="0.7" fill="none"/>
      <g class="frond">${[[-6, -1.5], [-4, -4], [0, -5], [4, -3.5], [6, -0.6]].map(([dx, dy]) => `<path d="M-0.6 26.6 q${dx * 0.5} ${dy - 2} ${dx} ${dy + 2.6}" stroke="#2f7a4a" stroke-width="1" fill="none" stroke-linecap="round"/>`).join('')}</g></g>`;
    const heater = (x) => `<line x1="${x}" y1="47" x2="${x}" y2="33" stroke="#8f8a9a" stroke-width="0.6"/><ellipse cx="${x}" cy="47.2" rx="1.6" ry="0.5" fill="#5a5666"/><path d="M${x - 2.6} 33 h5.2 l-1 -1.2 h-3.2 z" fill="#8f8a9a"/><circle class="heatglow" cx="${x}" cy="34.4" r="1.8" fill="#ff7a1e" opacity="0.55"/><rect x="${x - 0.5}" y="33.2" width="1" height="2.4" fill="#ffb347"/>`;
    const pad = `<g opacity="0.55"><ellipse cx="80" cy="76" rx="24" ry="8" fill="none" stroke="#f2c14e" stroke-width="0.7"/><ellipse cx="80" cy="76" rx="21.5" ry="7" fill="none" stroke="#f2c14e" stroke-width="0.25" stroke-dasharray="1.2 1.2"/>
      <path d="M74.5 73.2 v5.6 M85.5 73.2 v5.6 M74.5 76 h11" stroke="#f2c14e" stroke-width="1.2"/></g>`;
    return `<defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1442"/><stop offset="0.45" stop-color="#5a2a6b"/><stop offset="0.8" stop-color="#c2476a"/><stop offset="1" stop-color="#f59a5a"/></linearGradient>
      <radialGradient id="sung"><stop offset="0" stop-color="#fff1b8"/><stop offset="0.6" stop-color="#ffb36b"/><stop offset="1" stop-color="#ff7a5a"/></radialGradient>
      <radialGradient id="sunhalo"><stop offset="0" stop-color="#ffb36b" stop-opacity="0.55"/><stop offset="1" stop-color="#ffb36b" stop-opacity="0"/></radialGradient>
      <linearGradient id="glassg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9f7a"/><stop offset="0.18" stop-color="#5a4a8a"/><stop offset="1" stop-color="#16203f"/></linearGradient>
      <linearGradient id="beamg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0.55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
      <clipPath id="abovehz"><rect x="0" y="-20" width="160" height="56"/></clipPath>
      <rect width="160" height="42" fill="url(#dusk)"/><rect class="rt-night" width="160" height="42" fill="#0a0620"/><g class="rt-stars">${stars(r, 26, 16)}</g>
      <g clip-path="url(#abovehz)"><g class="rt-sun"><circle class="rt-halo" cx="56" cy="25" r="22" fill="url(#sunhalo)"/><circle cx="56" cy="25" r="9" fill="url(#sung)"/>
      ${[26.5, 29, 31.2, 33].map((y, i) => `<rect x="46" y="${y - 3}" width="20" height="${0.5 + i * 0.25}" fill="#c2476a" opacity="0.8"/>`).join('')}</g></g>
      ${beam(1, 24)}${beam(2, 92)}${beam(3, 128)}${blimp}${plane(1)}${plane(2)}
      ${far}${mid}${deco}${tank}${board}${glass}
      <rect y="34" width="160" height="8" fill="#ffffff" opacity="0.1"/><line x1="0" y1="34" x2="160" y2="34" stroke="#d8d4e8" stroke-width="0.6"/>
      ${[...Array(9)].map((_, i) => `<line x1="${i * 20}" y1="34" x2="${i * 20}" y2="42" stroke="#d8d4e8" stroke-width="0.4"/>`).join('')}
      ${palm(6, false)}${palm(154, true)}${stringLights(4, 7, '#fff0b8')}${ball}
      ${ground('#24222b', '#33303b', rays(10, '#45414f') + pad)}${tub}${bar}${heater(24)}${heater(146)}`;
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
  function beach(r) {
    let waves = '';
    for (let y = 31; y < 41; y += 2.5) waves += `<path class="wave" d="M0 ${y} q5 -1.2 10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0" stroke="#bfe6ff" stroke-width="0.35" fill="none" opacity="0.6"/>`;
    const palm = (x, dir, top = 12) => `<path d="M${x} 46 Q${x + dir * 4} 30 ${x + dir * 2} ${top}" stroke="#4a2f1b" stroke-width="2.2" fill="none"/>
      <g class="bc-frond" style="transform-origin:${x + dir * 2}px ${top}px">${[-60, -20, 20, 60, 100].map((a) => `<path d="M${x + dir * 2} ${top} q${(Math.cos((a * Math.PI) / 180) * 10 * dir).toFixed(1)} ${(-Math.sin((a * Math.PI) / 180) * 6 + 4).toFixed(1)} ${(Math.cos((a * Math.PI) / 180) * 16 * dir).toFixed(1)} ${(-Math.sin((a * Math.PI) / 180) * 4 + 9).toFixed(1)}" stroke="#1f5a34" stroke-width="2" fill="none" stroke-linecap="round"/>`).join('')}<circle cx="${x + dir * 2.6}" cy="${top + 1.6}" r="1" fill="#5a3a20"/><circle cx="${x + dir * 1}" cy="${top + 2}" r="1" fill="#5a3a20"/></g>`;
    const torch = (x) => `<rect x="${x - 0.5}" y="44" width="1" height="9" fill="#6b4a2a"/><path class="flame" d="M${x} 40 q2 2.5 0 4.6 q-2 -2 0 -4.6" fill="#ffb02e"/>`;
    const gull = (k) => `<path class="gull g${k}" d="M0 0 q1.5 -1.4 3 0 q1.5 -1.4 3 0" stroke="#fff" stroke-width="0.45" fill="none"/>`;
    let sparks = '';
    for (let k = 0; k < 8; k += 1) sparks += `<circle class="spark" style="animation-delay:${(-r() * 2).toFixed(2)}s" cx="${(22 + r() * 6).toFixed(1)}" cy="46" r="0.35" fill="#ffd23f"/>`;
    const fire = `<g class="bc-fire" style="transform-origin:25px 54px"><path d="M20 54 l10 -3 M20 51 l10 3" stroke="#5a3a20" stroke-width="1.4" stroke-linecap="round"/><path class="flame" d="M25 52 q4 -4 1 -9 q-1 3 -3 3 q-2 3 2 6z" fill="#ff7a1e"/><path class="flame" style="animation-delay:-0.15s" d="M25 52 q2 -3 0 -6 q-1 2 -2 2 q-1 2 2 4z" fill="#ffd23f"/>${sparks}</g>`;
    let nstars = '';
    for (let i = 0; i < 26; i += 1) nstars += `<circle class="at star" style="--at:${2 + (i % 4)};animation-delay:${(-r() * 3).toFixed(1)}s" cx="${(r() * 160).toFixed(1)}" cy="${(r() * 18).toFixed(1)}" r="${(0.2 + r() * 0.35).toFixed(2)}" fill="#fff"/>`;
    // Out on the water: islands, a sailboat, dolphins (floor fillers) and a fin (trainwrecks).
    const dolph = (x, k) => `<g class="bc-dolph d${k}" style="transform-origin:${x}px 34px"><path d="M${x - 4} 34 q4 -7 8 0 q-2 -1.6 -4 -1.4 q-2 0.2 -4 1.4z" fill="#5a7a9a"/><path d="M${x} 29.4 l1 -1.8 l0.6 2z" fill="#5a7a9a"/></g>`;
    const sea = `<path d="M0 30 q6 -3 14 -1 q5 -4 12 0 V30z" fill="#3a2a5a" opacity="0.8"/><path d="M126 30 q8 -5 18 -1.6 q8 -3 16 0 V30z" fill="#3a2a5a" opacity="0.8"/>
      <g class="bc-boat"><path d="M-3 0 h6 l-1 1.6 h-4z" fill="#f4efe6"/><path d="M0 0 v-5 l3 4.4z" fill="#fff"/><path d="M-0.4 -0.4 v-4 l-2.4 3.6z" fill="#ffd1a8"/></g>`;
    const fin = `<g class="bc-fin"><path d="M0 0 q2 -5 4.6 -5.4 q-1 3 0.6 5.4z" fill="#3a4654"/><path d="M-2 0 q4 -1 9 0" stroke="#fff" stroke-width="0.4" fill="none" opacity="0.7"/></g>`;
    // On the sand: a lifeguard tower, surfboards, and a tiki bar whose lights come on after dark.
    const tower = `<g><path d="M36 46 l2 -12 M48 46 l-2 -12 M37 40 l10 -4 M47 40 l-10 -4" stroke="#8a6a44" stroke-width="0.7" fill="none"/><rect x="35" y="27" width="14" height="7.4" fill="#f4efe6"/><rect x="35" y="27" width="14" height="1.6" fill="#e85d4a"/><path d="M33.6 27 L42 22.6 L50.4 27z" fill="#e85d4a"/><rect x="39" y="29.6" width="5" height="3" fill="#7fd4ff"/><path d="M42 22.6 v-3 l3 0.9 l-3 0.9" stroke="#8a6a44" stroke-width="0.3" fill="#ffd23f"/><path d="M33.6 34.4 h16.8" stroke="#8a6a44" stroke-width="0.8"/><circle cx="51.6" cy="31" r="1.5" fill="none" stroke="#e85d4a" stroke-width="0.9"/></g>`;
    const board = (x, c1, c2, rot) => `<g transform="rotate(${rot} ${x} 47)"><path d="M${x} 47 q-2.2 -8 0 -15 q2.2 7 0 15z" fill="${c1}"/><path d="M${x} 46 v-12" stroke="${c2}" stroke-width="0.6"/></g>`;
    let bar = '';
    for (let i = 0; i < 12; i += 1) bar += `<path d="M${112 + i * 3.2} 24.6 l1.6 5.4 l1.6 -5.4z" fill="${i % 2 ? '#b8894a' : '#a37a3c'}"/>`;
    const tiki = `<g><rect x="114" y="30" width="34" height="14" fill="#6b4a2a"/>${[...Array(9)].map((_, i) => `<line x1="${116 + i * 4}" y1="36" x2="${116 + i * 4}" y2="44" stroke="#4a2f1b" stroke-width="0.5"/>`).join('')}<rect x="112.6" y="35" width="36.8" height="1.6" fill="#8a6038"/>
      <path d="M110 25 L131 19 L152 25z" fill="#c29a56"/>${bar}<rect x="115" y="24.6" width="1.2" height="11" fill="#4a2f1b"/><rect x="145.8" y="24.6" width="1.2" height="11" fill="#4a2f1b"/>
      ${['#2f7a3a', '#c9a24a', '#e85d4a', '#7bdff2', '#2f7a3a'].map((c, k) => `<rect x="${119 + k * 2.4}" y="${31.6 - (k % 2) * 0.5}" width="1.1" height="${3.2 + (k % 2) * 0.5}" rx="0.3" fill="${c}"/>`).join('')}
      <rect x="133" y="27.4" width="11" height="4.6" rx="0.5" fill="#1d1420"/><text class="neon" x="138.5" y="30.9" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="3" fill="#ffb02e">TIKI</text>
      ${[0, 1, 2, 3, 4, 5, 6].map((k) => `<circle class="at bulb" style="--at:${1 + (k % 3)};animation-delay:${-k * 0.3}s" cx="${116 + k * 5}" cy="${25.6 + ((k % 2) ? 0.9 : 0.3)}" r="0.7" fill="${['#ff6f61', '#ffd166', '#06d6a0', '#7bdff2'][k % 4]}"/>`).join('')}</g>`;
    const crab = `<g class="bc-crab"><ellipse cx="0" cy="0" rx="1.6" ry="1" fill="#e85d4a"/><path d="M-1.6 -0.2 l-1.4 -1 M1.6 -0.2 l1.4 -1 M-1.4 0.6 l-1.2 0.8 M1.4 0.6 l1.2 0.8" stroke="#e85d4a" stroke-width="0.4"/><circle cx="-3.1" cy="-1.5" r="0.5" fill="#e85d4a"/><circle cx="3.1" cy="-1.5" r="0.5" fill="#e85d4a"/><circle cx="-0.5" cy="-1" r="0.25" fill="#111"/><circle cx="0.5" cy="-1" r="0.25" fill="#111"/></g>`;
    return `<defs><linearGradient id="sunset" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b3a8a"/><stop offset="0.55" stop-color="#ff7a59"/><stop offset="1" stop-color="#ffd27a"/></linearGradient><clipPath id="bchz"><rect width="160" height="30"/></clipPath></defs>
      <rect width="160" height="30" fill="url(#sunset)"/><rect class="bc-night" width="160" height="30" fill="#0a0d2a"/>${nstars}
      <g class="at" style="--at:5"><circle cx="118" cy="9" r="3.4" fill="#fdf3c8"/><circle cx="119.4" cy="8.2" r="3" fill="#0a0d2a" opacity="0.92"/></g>
      <g clip-path="url(#bchz)"><g class="bc-sun"><circle cx="80" cy="24" r="17" fill="#ffe39a" opacity="0.22"/><circle cx="80" cy="24" r="10" fill="#ffe39a"/></g></g>${gull(1)}${gull(2)}${gull(3)}
      <rect y="30" width="160" height="12" fill="#2b6c9a"/><rect class="bc-nightsea" y="30" width="160" height="12" fill="#0d2440"/>${sea}${waves}
      <g class="bc-glow"><rect x="66" y="31" width="28" height="0.8" fill="#ffe39a" opacity="0.5"/><rect x="70" y="33.5" width="20" height="0.7" fill="#ffe39a" opacity="0.35"/><rect x="74" y="36" width="12" height="0.6" fill="#ffe39a" opacity="0.25"/></g>
      ${dolph(54, 1)}${dolph(98, 2)}${dolph(110, 3)}${fin}
      <path class="surf" d="M0 41 q8 -1.4 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" stroke="#fff" stroke-width="1.1" fill="none" opacity="0.85"/>
      ${ground('#e2c088', '#ecd2a0', `${[...Array(18)].map(() => `<ellipse cx="${(r() * 160).toFixed(1)}" cy="${(48 + r() * 50).toFixed(1)}" rx="${(1 + r() * 2).toFixed(1)}" ry="0.5" fill="#d2ad72" opacity="0.7"/>`).join('')}<path d="M52 96 l1 -1.6 l1 1.6 l1.6 -1 l-0.6 1.8 l1.6 0.6 l-1.8 0.4 l0.4 1.6 l-1.6 -1 l-1.2 1.4 l-0.2 -1.8 l-1.8 0 l1.4 -1z" fill="#ff8f6b" opacity="0.8"/>`)}
      ${tower}${board(56, '#ff6f61', '#fff', -8)}${board(60, '#06d6a0', '#ffd166', 4)}${board(64.4, '#ffd166', '#118ab2', 12)}${tiki}${palm(8, 1)}${palm(154, -1, 15)}${torch(104)}${fire}${crab}`;
  }
  function gym() {
    const bleach = (x, dir) => [0, 1, 2, 3, 4].map((i) => `<rect x="${dir > 0 ? x : x - 26 + i * 4}" y="${22 + i * 4}" width="${26 - i * 4}" height="4" fill="${i % 2 ? '#8e8e8e' : '#a8a8a8'}"/>`).join('');
    const hoop = (x) => `<rect x="${x - 6}" y="4" width="12" height="8" fill="#f4f4f4" stroke="#c8102e" stroke-width="0.5"/><rect x="${x - 2}" y="7.5" width="4" height="3" fill="none" stroke="#c8102e" stroke-width="0.4"/><path d="M${x - 2.5} 12 h5 l-1 4 h-3 z" fill="none" stroke="#fff" stroke-width="0.3"/>`;
    let streamers = '';
    ['#c8102e', '#1f4fa3', '#f2c14e'].forEach((c, k) => { streamers += `<path d="M0 ${2 + k * 1.5} ${[...Array(16)].map((_, i) => `Q${i * 10 + 5} ${7 + k * 1.5} ${i * 10 + 10} ${2 + k * 1.5}`).join(' ')}" stroke="${c}" stroke-width="0.7" fill="none"/>`; });
    const balloons = (x) => ['#c8102e', '#1f4fa3', '#f2c14e', '#f4f4f4'].map((c, i) => `<line x1="${x + (i - 1.5) * 3}" y1="${15 + (i % 2) * 2}" x2="${x}" y2="26" stroke="#ccc" stroke-width="0.2"/><ellipse class="balloon" style="animation-delay:${-i * 0.6}s" cx="${x + (i - 1.5) * 3}" cy="${13 + (i % 2) * 2}" rx="2" ry="2.5" fill="${c}"/>`).join('');
    // The scoreboard shows the player's score; the fire alarm goes off on a trainwreck.
    const board = `<rect x="66" y="1" width="28" height="13" rx="0.8" fill="#111" stroke="#555" stroke-width="0.5"/><text x="80" y="5.2" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="2.8" fill="#ffd23f">HOME</text><text class="score-text" x="80" y="12" text-anchor="middle" font-family="Courier New, monospace" font-weight="700" font-size="6" fill="#ff3b2e">0</text>`;
    const alarm = `<rect x="148" y="12" width="5" height="6" rx="0.6" fill="#c8102e"/><circle class="alarm" cx="150.5" cy="14.4" r="1.4" fill="#ff6b6b"/><rect x="149" y="16.4" width="3" height="0.8" fill="#fff"/>`;
    return `<rect width="160" height="42" fill="#d9d2c3"/><rect y="20" width="160" height="22" fill="#2c4a8a"/>${bleach(0, 1)}${bleach(160, -1)}${hoop(36)}${hoop(124)}${streamers}${balloons(54)}${balloons(106)}${board}${alarm}
      ${ground('#b07a40', '#c98f4f', `${rays(18, '#b37b40', 0.25)}<ellipse cx="80" cy="76" rx="26" ry="9" fill="none" stroke="#fff" stroke-width="0.6"/><line x1="80" y1="42" x2="80" y2="100" stroke="#fff" stroke-width="0.5"/>`)}`;
  }
  function barn(r) {
    let planks = '';
    for (let x = 0; x < 160; x += 6) planks += `<rect x="${x}" width="5.6" height="42" fill="${x % 12 ? '#6e4426' : '#7a4c2b'}"/>`;
    const bale = (x, y = 38) => `<rect x="${x}" y="${y}" width="18" height="9" rx="1" fill="#d9b45a"/><line x1="${x + 6}" y1="${y}" x2="${x + 6}" y2="${y + 9}" stroke="#a8862f" stroke-width="0.6"/><line x1="${x + 12}" y1="${y}" x2="${x + 12}" y2="${y + 9}" stroke="#a8862f" stroke-width="0.6"/>`;
    const lantern = (x) => `<line x1="${x}" y1="0" x2="${x}" y2="12" stroke="#222" stroke-width="0.3"/><rect class="bulb" x="${x - 1.5}" y="12" width="3" height="4" rx="0.6" fill="#ffcf7a"/>`;
    const cow = `<g clip-path="url(#stallL)" transform="translate(13 0)"><g class="cow"><ellipse cx="18" cy="24" rx="4.6" ry="4" fill="#f4f1ea"/><ellipse cx="16.4" cy="22.6" rx="1.6" ry="1.2" fill="#222"/><ellipse cx="18" cy="27.4" rx="3.2" ry="2" fill="#f2a7b5"/><circle cx="17" cy="27.4" r="0.4" fill="#5a2a2a"/><circle cx="19" cy="27.4" r="0.4" fill="#5a2a2a"/><circle cx="16.4" cy="23.6" r="0.5" fill="#111"/><circle cx="19.6" cy="23.6" r="0.5" fill="#111"/><path d="M13.6 20.6 q-1.6 -1.6 -1 -3 M22.4 20.6 q1.6 -1.6 1 -3" stroke="#e6d9b8" stroke-width="0.9" fill="none" stroke-linecap="round"/></g></g>`;
    const horse = `<g clip-path="url(#stallR)" transform="translate(-13 0)"><g class="horse"><path d="M138 32 q-1 -8 2 -12 q3 -3 6 -1 q2 2 1 6 q-1 4 -3 7z" fill="#7a4a22"/><path d="M139 20 q2 -2 6 -1 l-1 3 q-3 -1 -5 0z" fill="#2a180c"/><circle cx="143.6" cy="22.4" r="0.5" fill="#111"/><ellipse cx="141" cy="29" rx="2.2" ry="1.6" fill="#5e3818"/><path d="M141.4 18.6 l-0.6 -2 l1.6 1.4z M144.4 18.6 l0.8 -2 l0.6 2z" fill="#7a4a22"/></g></g>`;
    // The big doors stand open on the night: a rising moon, a windmill, a silo, corn and fireflies.
    let corn = '';
    for (let x = 51; x < 110; x += 1.6) corn += `<path d="M${x.toFixed(1)} 34 q${(r() - 0.5).toFixed(1)} -3 0 -${(4 + r() * 2.4).toFixed(1)}" stroke="#2f4a22" stroke-width="0.6" fill="none"/>`;
    let flies = '';
    for (let i = 0; i < 12; i += 1) flies += `<circle class="firefly${i > 4 ? ' at' : ''}" style="--at:${1 + (i % 5)};animation-delay:${(-r() * 4).toFixed(1)}s" cx="${(52 + r() * 56).toFixed(1)}" cy="${(16 + r() * 16).toFixed(1)}" r="0.4" fill="#eaff7a"/>`;
    let nstars = '';
    for (let i = 0; i < 16; i += 1) nstars += `<circle class="at" style="--at:${1 + (i % 5)}" cx="${(51 + r() * 58).toFixed(1)}" cy="${(4 + r() * 16).toFixed(1)}" r="${(0.25 + r() * 0.3).toFixed(2)}" fill="#fff"/>`;
    const blades = [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 0 L${(Math.cos((a * Math.PI) / 180) * 3.6).toFixed(2)} ${(Math.sin((a * Math.PI) / 180) * 3.6).toFixed(2)}" stroke="#1a1410" stroke-width="0.7"/>`).join('');
    const night = `<clipPath id="barndoor"><rect x="50" y="3" width="60" height="39"/></clipPath><g clip-path="url(#barndoor)"><rect x="50" y="3" width="60" height="39" fill="#101a3a"/><rect class="bn-deep" x="50" y="3" width="60" height="39" fill="#050817"/>${nstars}
      <g class="bn-moon"><circle cx="58" cy="30" r="4.4" fill="#fdf3c8"/><circle cx="56.6" cy="29" r="0.9" fill="#e6d9a8"/><circle cx="59.6" cy="31.6" r="0.6" fill="#e6d9a8"/></g>
      <path d="M50 34 q14 -5 30 -2 q16 3 30 -3 V42 H50z" fill="#16261a"/>
      <rect x="96" y="17" width="6.4" height="16" fill="#1a1410"/><path d="M96 17 a3.2 3.2 0 0 1 6.4 0z" fill="#1a1410"/><rect x="96" y="22" width="6.4" height="0.5" fill="#3a2a20"/><rect x="96" y="27" width="6.4" height="0.5" fill="#3a2a20"/>
      <path d="M64 34 L66 19 L68 34 M64.6 29 h2.8 M65.2 24 h1.6" stroke="#1a1410" stroke-width="0.5" fill="none"/><g transform="translate(66 18.6)"><g class="bn-mill">${blades}<circle r="0.7" fill="#1a1410"/></g></g>
      ${corn}${flies}</g>`;
    const door = (x, flip) => `<g transform="translate(${x} 0) scale(${flip ? -1 : 1} 1)"><path d="M0 3 L-9 5 V42 H0z" fill="#8b2f2f"/><path d="M0 3 L-9 5 V42 H0z" fill="none" stroke="#f4efe6" stroke-width="0.6"/><path d="M-0.4 6 L-8.6 22 M-8.6 6.6 L-0.4 22 M-0.4 24 L-8.6 40 M-8.6 24 L-0.4 40 M-9 23 H0" stroke="#f4efe6" stroke-width="0.5"/></g>`;
    // An owl on the door beam: asleep early, wide awake late.
    const owl = `<g class="bn-owl"><ellipse cx="80" cy="1.6" rx="2.2" ry="2.6" fill="#6b4a2a"/><path d="M78.2 -0.6 l-0.6 -1.2 l1.4 0.6z M81.8 -0.6 l0.6 -1.2 l-1.4 0.6z" fill="#6b4a2a"/><circle cx="79.1" cy="1" r="0.75" fill="#f4e7b0"/><circle cx="80.9" cy="1" r="0.75" fill="#f4e7b0"/><circle class="bn-pupil" cx="79.1" cy="1" r="0.35" fill="#111"/><circle class="bn-pupil" cx="80.9" cy="1" r="0.35" fill="#111"/><rect class="bn-lid" x="78.2" y="0.2" width="3.6" height="1.6" fill="#6b4a2a"/><path d="M79.7 1.9 l0.3 0.6 l0.3 -0.6z" fill="#e2a52b"/></g>`;
    const wheel = `<g transform="translate(11 22)"><circle r="5" fill="none" stroke="#3f2614" stroke-width="1"/><circle r="1" fill="#3f2614"/>${[0, 30, 60, 90, 120, 150].map((a) => `<line x1="${(-Math.cos((a * Math.PI) / 180) * 5).toFixed(2)}" y1="${(-Math.sin((a * Math.PI) / 180) * 5).toFixed(2)}" x2="${(Math.cos((a * Math.PI) / 180) * 5).toFixed(2)}" y2="${(Math.sin((a * Math.PI) / 180) * 5).toFixed(2)}" stroke="#3f2614" stroke-width="0.5"/>`).join('')}</g>`;
    const tools = `<g transform="translate(26 0)"><path d="M118 36 V16 M116.6 16 v-4 M118 16 v-4.6 M119.4 16 v-4 M116.6 16 h2.8" stroke="#2a180c" stroke-width="0.6" fill="none"/><path d="M123 36 V18 l3 -3 v6z" stroke="#2a180c" stroke-width="0.6" fill="#8a8a8a"/></g><path d="M28.8 9 a2.2 2.2 0 1 0 4.4 0" stroke="#9a9aa2" stroke-width="0.9" fill="none"/>`;
    const banner = `<g transform="translate(-10 3.4) scale(0.8)"><path d="M112 6 h36 l-2 2 l2 2 h-36 l2 -2z" fill="#f4efe6"/><text x="130" y="9.4" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="2.6" fill="#8b2f2f">HOEDOWN TONIGHT</text></g>`;
    return `${planks}<rect y="1" width="160" height="2.2" fill="#3f2614"/>
      <defs><clipPath id="stallL"><rect x="10" y="14" width="16" height="15"/></clipPath><clipPath id="stallR"><rect x="134" y="14" width="16" height="15"/></clipPath></defs>
      ${night}${door(50, false)}${door(110, true)}<rect x="48" y="1" width="64" height="2.6" fill="#3f2614"/>${owl}
      <rect x="23" y="14" width="16" height="15" fill="#2a180c"/><rect x="121" y="14" width="16" height="15" fill="#2a180c"/>${cow}${horse}
      <rect x="23" y="14" width="16" height="15" fill="none" stroke="#3f2614" stroke-width="1.2"/><rect x="121" y="14" width="16" height="15" fill="none" stroke="#3f2614" stroke-width="1.2"/><rect x="22" y="28.6" width="18" height="1.2" fill="#3f2614"/><rect x="120" y="28.6" width="18" height="1.2" fill="#3f2614"/>
      ${wheel}${tools}${banner}${lantern(44)}${lantern(116)}${stringLights(4.4, 4, '#ffcf7a')}
      ${ground('#6b4426', '#8a5a33', `${rays(16, '#6b4426', 0.4)}${[...Array(26)].map(() => `<path d="M${(r() * 160).toFixed(1)} ${(46 + r() * 52).toFixed(1)} l${(1 + r() * 2).toFixed(1)} ${(r() - 0.5).toFixed(1)}" stroke="#d9b45a" stroke-width="0.35" opacity="0.7"/>`).join('')}`)}
      ${bale(1)}${bale(141)}${bale(4, 30.6)}<g class="bn-loft">${bale(137, 30.6)}</g>`;
  }
  function warehouse(r) {
    let bricks = '';
    for (let y = 0; y < 42; y += 3) for (let x = (y / 3) % 2 ? -3 : 0; x < 160; x += 6) bricks += `<rect x="${x}" y="${y}" width="5.6" height="2.6" fill="${r() > 0.86 ? '#7c3a2c' : '#6b2f24'}"/>`;
    // Through the arched factory windows: smokestacks, a crane and a sky that goes from midnight to sunrise
    // over the night. On a trainwreck the police lights fill both windows.
    const win = (x, k) => {
      const arch = `M${x} 29 V11 a17 8 0 0 1 34 0 V29z`;
      let sk = '';
      for (let i = 0; i < 9; i += 1) sk += `<circle class="star" style="animation-delay:${(-r() * 3).toFixed(1)}s" cx="${(x + 2 + r() * 30).toFixed(1)}" cy="${(4 + r() * 12).toFixed(1)}" r="0.3" fill="#fff"/>`;
      const stacks = [3, 10, 26].map((dx, i) => `<rect x="${x + dx}" y="${13 + i * 2}" width="${3.2 - i * 0.5}" height="16" fill="#15131c"/><rect x="${x + dx}" y="${14.4 + i * 2}" width="${3.2 - i * 0.5}" height="0.8" fill="#c8102e"/>${[0, 1, 2].map((j) => `<circle class="wh-puff" style="animation-delay:${(-j * 1.6 - i * 0.7).toFixed(1)}s" cx="${x + dx + 1.5}" cy="${12 + i * 2}" r="1.5" fill="#6a6678"/>`).join('')}`).join('');
      const extra = k ? `<path d="M${x + 19} 29 V8 M${x + 9} 8 H${x + 32} M${x + 19} 8 L${x + 13} 5.4 L${x + 25} 8 M${x + 30} 8 v6" stroke="#15131c" stroke-width="0.6" fill="none"/><circle class="blink" cx="${x + 19}" cy="7.4" r="0.5" fill="#ff3b3b"/><rect class="wh-hook" x="${x + 28.8}" y="14" width="2.4" height="1.8" fill="#15131c"/>`
        : `<circle class="wh-moon" cx="${x + 25}" cy="9" r="2.6" fill="#f4efe0"/><circle cx="${x + 24}" cy="8.4" r="0.6" fill="#d8d2c0"/>`;
      const sky = [...Array(5)].map((_, i) => `<rect x="${x + i * 7}" y="${22 - (i % 3) * 3}" width="6" height="${7 + (i % 3) * 3}" fill="#1b1826"/>`).join('');
      return `<clipPath id="whw${k}"><path d="${arch}"/></clipPath><g clip-path="url(#whw${k})"><rect x="${x}" y="2" width="34" height="28" fill="#0c0f24"/><rect class="wh-dawn" x="${x}" y="2" width="34" height="28" fill="url(#whdawn)"/>
        <g class="wh-stars">${sk}</g>${extra}${sky}${stacks}<rect class="wh-cop c1" x="${x}" y="2" width="17" height="28" fill="#2f6bff"/><rect class="wh-cop c2" x="${x + 17}" y="2" width="17" height="28" fill="#ff2a2a"/></g>
        <path d="${arch}" fill="none" stroke="#1c1c1c" stroke-width="1.1"/>${[1, 2, 3].map((i) => `<line x1="${x + i * 8.5}" y1="4" x2="${x + i * 8.5}" y2="29" stroke="#1c1c1c" stroke-width="0.5"/>`).join('')}<line x1="${x}" y1="14" x2="${x + 34}" y2="14" stroke="#1c1c1c" stroke-width="0.5"/><line x1="${x}" y1="22" x2="${x + 34}" y2="22" stroke="#1c1c1c" stroke-width="0.5"/>`;
    };
    // Speaker stacks either side of the sign. The cones thump with the room.
    const stack = (x) => [0, 1].map((j) => `<rect x="${x}" y="${19 + j * 11.5}" width="9" height="11" rx="0.6" fill="#0d0d10" stroke="#2a2a30" stroke-width="0.4"/><circle class="wh-cone" style="animation-delay:${-j * 0.2}s" cx="${x + 4.5}" cy="${25.4 + j * 11.5}" r="3.2" fill="#1c1c22" stroke="#3a3a44" stroke-width="0.5"/><circle cx="${x + 4.5}" cy="${25.4 + j * 11.5}" r="1.1" fill="#34343e"/><circle cx="${x + 4.5}" cy="${21 + j * 11.5}" r="0.9" fill="#1c1c22" stroke="#3a3a44" stroke-width="0.3"/><circle class="wh-ring" style="animation-delay:${-j * 0.3}s" cx="${x + 4.5}" cy="${25.4 + j * 11.5}" r="3.4" fill="none" stroke="#b4ff3a" stroke-width="0.3"/>`).join('');
    // A lighting truss with moving heads, and chains off the roof beams.
    const heads = [14, 38, 62, 98, 122, 146].map((x, i) => `<g class="wh-head" style="animation-delay:${-i * 0.9}s;transform-origin:${x}px 3px"><rect x="${x - 1}" y="3" width="2" height="2.6" rx="0.5" fill="#1a1a1e"/><circle cx="${x}" cy="5.6" r="0.8" fill="${i % 2 ? '#ff3aa8' : '#b4ff3a'}"/></g>`).join('');
    const chain = (x, len) => `<path d="M${x} 3 v${len}" stroke="#55555c" stroke-width="0.5" stroke-dasharray="0.9 0.5"/><path d="M${x - 0.8} ${3 + len} q0.8 1.6 1.6 0" stroke="#55555c" stroke-width="0.4" fill="none"/>`;
    // Graffiti: a new tag goes up every round.
    const tag = (at, x, y, rot, txt, c, size = 3.4) => `<text class="at wh-tag" style="--at:${at}" x="${x}" y="${y}" transform="rotate(${rot} ${x} ${y})" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="${size}" fill="${c}" stroke="#111" stroke-width="0.25" paint-order="stroke">${txt}</text>`;
    const tags = `<text x="24" y="38" transform="rotate(-6 24 38)" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="3.6" fill="#2ee6ff" stroke="#111" stroke-width="0.25" paint-order="stroke">BASS</text>
      ${tag(1, 27, 41.4, 3, 'DEEP CUT', '#ff3aa8', 2.8)}${tag(2, 117, 37.4, -5, 'LOUD', '#ffd23f', 4)}${tag(3, 124, 41, 4, '♛ DJ', '#b4ff3a', 3)}${tag(4, 23, 33.6, -3, 'NO SLEEP', '#ff7a1e', 2.6)}${tag(5, 116, 33, 3, 'SUNRISE SET', '#fff', 2.4)}`;
    return `<defs><linearGradient id="whdawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3f8a"/><stop offset="0.6" stop-color="#ff8a5a"/><stop offset="1" stop-color="#ffd27a"/></linearGradient></defs>
      <rect width="160" height="42" fill="#3b1a14"/>${bricks}${win(8, 0)}${win(118, 1)}
      <rect y="0" width="160" height="2.2" fill="#232326"/><rect y="2.2" width="160" height="0.9" fill="#3a3a40"/>${[0, 52, 106, 158].map((x) => `<rect x="${x}" y="0" width="2" height="42" fill="#2b2b2b"/>`).join('')}
      ${heads}${chain(50, 9)}${chain(110, 12)}${chain(4.6, 6)}
      <rect x="57" y="5" width="46" height="13" rx="1.2" fill="#120a10" opacity="0.9"/><g class="neon rave"><text class="wh-a" x="80" y="15.4" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="9.4" letter-spacing="1" fill="#b4ff3a" fill-opacity="0.25" stroke="#b4ff3a" stroke-width="0.7">RAVE</text>
      <text class="wh-b" x="80" y="14.8" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="6.6" letter-spacing="0.6" fill="#ff3aa8" fill-opacity="0.3" stroke="#ff7ac8" stroke-width="0.6">LOUDER</text></g>
      ${stack(46)}${stack(105)}${tags}
      <rect x="150.5" y="31" width="7" height="3.4" rx="0.4" fill="#0d1a10"/><text class="wh-exit" x="154" y="33.7" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="2.4" fill="#3dff7a">EXIT</text>
      <rect x="1.2" y="24" width="4" height="6" rx="0.4" fill="#4a4a50" stroke="#2a2a2e" stroke-width="0.3"/><path d="M2.4 26 h1.6 M2.4 27.4 h1.6" stroke="#222" stroke-width="0.4"/><path class="wh-zap" d="M3 23 l-1.4 -2.4 l1.6 0.4 l-0.8 -2.4" stroke="#ffe066" stroke-width="0.5" fill="none"/>
      ${ground('#4a4a4a', '#5a5a5a', `<path d="M30 60 l10 6 l-4 8 M120 80 l-8 4 l3 7 M62 92 l6 -3 l5 4" stroke="#3e3e3e" stroke-width="0.4" fill="none"/><ellipse cx="34" cy="88" rx="9" ry="2.4" fill="#3f4650" opacity="0.6"/><ellipse cx="128" cy="62" rx="6" ry="1.6" fill="#3f4650" opacity="0.5"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${46 + i * 10} 97 l4 -5 h4 l-4 5z" fill="#f2c14e" opacity="0.5"/>`).join('')}`)}`;
  }
  // A tentacle as a closed SVG path, base at (0,0) and reaching up `len` units, with suckers on one side.
  function tentacle(len, w0, amp, phase = 0, color = '#93356f', sucker = '#f2b5cc') {
    const n = 26, pts = [];
    for (let i = 0; i <= n; i += 1) {
      const t = i / n;
      pts.push([amp * Math.sin(Math.PI * 1.4 * t + phase) * t + amp * 0.9 * Math.pow(t, 5), -len * t]);
    }
    const left = [], right = [], dots = [];
    pts.forEach(([x, y], i) => {
      const [x0, y0] = pts[Math.max(0, i - 1)], [x1, y1] = pts[Math.min(n, i + 1)];
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1;
      const nx = -dy / l, ny = dx / l, w = (w0 / 2) * (1 - (i / n) * 0.88);
      left.push(`${(x + nx * w).toFixed(2)} ${(y + ny * w).toFixed(2)}`);
      right.push(`${(x - nx * w).toFixed(2)} ${(y - ny * w).toFixed(2)}`);
      if (i % 3 === 1 && i < n - 2) dots.push(`<circle cx="${(x - nx * w * 0.45).toFixed(2)}" cy="${(y - ny * w * 0.45).toFixed(2)}" r="${(w * 0.32).toFixed(2)}" fill="${sucker}"/>`);
    });
    return `<path d="M${left.join(' L')} L${right.reverse().join(' L')} Z" fill="${color}"/>${dots.join('')}`;
  }
  function pirate(r) {
    const tent = (k, x, len, amp, ph, delay) => `<g transform="translate(${x} 42)"><g class="tent t${k}" style="transition-delay:${delay}s"><g class="tsway" style="animation-delay:${(-k * 0.37).toFixed(2)}s">${tentacle(len, 5.4, amp, ph)}</g></g></g>`;
    // Lanterns strung from the mast down to the rails.
    const lanterns = (x1) => {
      let s = `<path d="M80 9 Q${(80 + x1) / 2} 20 ${x1} 22" stroke="#2a1a10" stroke-width="0.3" fill="none"/>`;
      for (let i = 1; i < 8; i += 1) {
        const t = i / 8, x = 80 + (x1 - 80) * t, y = 9 + 13 * t + 6 * t * (1 - t);
        s += `<rect class="bulb" style="animation-delay:${(-i * 0.4).toFixed(1)}s" x="${(x - 0.7).toFixed(1)}" y="${(y + 0.4).toFixed(1)}" width="1.4" height="1.9" rx="0.3" fill="#ffcf7a"/>`;
      }
      return s;
    };
    const shrouds = (x1, x2) => {
      let s = `<path d="M80 8 L${x1} 35 M80 8 L${x2} 35" stroke="#2a1a10" stroke-width="0.35"/>`;
      for (let k = 1; k < 9; k += 1) { const t = k / 9; s += `<line x1="${80 + (x1 - 80) * t}" y1="${8 + 27 * t}" x2="${80 + (x2 - 80) * t}" y2="${8 + 27 * t}" stroke="#2a1a10" stroke-width="0.2"/>`; }
      return s;
    };
    const sail = (x0, x1, y0, y1, bulge) => `<path d="M${x0} ${y0} Q80 ${y0 - 1.5} ${x1} ${y0} Q${x1 + bulge} ${(y0 + y1) / 2} ${x1 - 2} ${y1} Q80 ${y1 + bulge * 0.8} ${x0 + 2} ${y1} Q${x0 - bulge} ${(y0 + y1) / 2} ${x0} ${y0}Z" fill="#e6dbc0"/><path d="M${(x0 + 80) / 2} ${y0} V${y1} M${(x1 + 80) / 2} ${y0} V${y1}" stroke="#cbbd9a" stroke-width="0.3"/><rect x="${x0 - 1}" y="${y0 - 1}" width="${x1 - x0 + 2}" height="1" rx="0.5" fill="#4a2c18"/>`;
    const wheel = `<g transform="translate(15 27)"><g class="helm">${[0, 45, 90, 135].map((a) => `<rect x="-0.4" y="-7.4" width="0.8" height="14.8" fill="#6b3f22" transform="rotate(${a})"/>`).join('')}<circle r="5.2" fill="none" stroke="#7a4a2a" stroke-width="1.3"/><circle r="1.4" fill="#4a2c18"/></g></g><rect x="14.2" y="27" width="1.6" height="9" fill="#4a2c18"/>`;
    const parrot = `<g class="parrot" transform="translate(15 19.6)"><g class="parrot-b"><path d="M-1.4 0.4 q-0.4 -3 1.6 -3.6 q2 0 1.6 2.6 q-0.2 1.6 -1.2 2.6 l0.6 3.4 l-1.6 -2.6 q-1.2 -0.6 -1 -2.4z" fill="#d62828"/><path d="M-0.6 0 q1.6 1 1.4 3.2 q-1.4 -0.6 -1.4 -3.2z" fill="#2b7dd8"/><path d="M1.8 -2.6 l1.2 0.6 l-1 0.8z" fill="#f2c14e"/><circle cx="1" cy="-2.4" r="0.35" fill="#111"/></g></g>`;
    const chest = `<g transform="translate(146 44)"><ellipse cx="0" cy="-0.4" rx="9" ry="1.6" fill="#000" opacity="0.3"/><rect x="-7" y="-7" width="14" height="7" rx="0.6" fill="#7a4a22"/><path d="M-7 -7 q7 -6 14 0z" fill="#8b5a2b"/><rect x="-7.4" y="-7.6" width="14.8" height="1.2" fill="#c9a24a"/><rect x="-0.9" y="-6" width="1.8" height="2.4" fill="#c9a24a"/>${[[-5, -8.6], [-2, -9.6], [1.6, -9.2], [4.4, -8.4], [-3.4, -10.6], [0, -11]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#ffd23f" stroke="#c9a24a" stroke-width="0.25"/>`).join('')}${[0, 1, 2, 3].map((k) => `<circle class="sparkle" style="animation-delay:${-k * 0.5}s" cx="${-5 + k * 3.4}" cy="${-11 + (k % 2) * 1.6}" r="0.4" fill="#fff"/>`).join('')}</g>`;
    const ship = `<g class="farship"><path d="M24 28.6 h10 l-1.4 1.4 h-7.2z" fill="#1a1622"/><rect x="28.6" y="21" width="0.4" height="7.6" fill="#1a1622"/><path d="M25.4 22 h6.6 l-0.6 5 h-5.4z" fill="#1a1622" opacity="0.85"/></g>`;
    let rail = `<rect y="34.6" width="160" height="1.7" fill="#4a2c18"/><rect y="40.4" width="160" height="1.8" fill="#3f2614"/>`;
    for (let x = 2; x < 160; x += 6) rail += `<rect x="${x}" y="36" width="1.4" height="4.6" rx="0.5" fill="#5e3a20"/>`;
    // On a trainwreck, the kraken rises behind the stern and tears a hole in the railing.
    const head = `<g class="khead"><path d="M108 42 Q106 16 128 12 Q150 14 150 42z" fill="#7d2f5e"/><path d="M114 30 q14 -10 30 0" stroke="#5e2046" stroke-width="1" fill="none"/>${[120, 136].map((x) => `<g class="keye"><ellipse cx="${x}" cy="25" rx="3.6" ry="2.6" fill="#ffd23f"/><rect x="${x - 0.5}" y="23" width="1" height="4" rx="0.5" fill="#111"/></g>`).join('')}</g>`;
    const broken = `<g class="railbreak"><rect x="52" y="34.4" width="20" height="8" fill="#0f2a4a"/><path d="M52 34.4 l1.6 3 l-1.6 1.6 M72 34.4 l-2 2.6 l2 1.4" stroke="#4a2c18" stroke-width="1.2" fill="none"/></g>`;
    return `<defs><linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0f26"/><stop offset="1" stop-color="#2a2a52"/></linearGradient><clipPath id="abovedeck"><rect width="160" height="42"/></clipPath></defs>
      <rect width="160" height="30" fill="url(#night)"/>${stars(r, 30, 24)}<circle cx="40" cy="9" r="4.4" fill="#f4ecd0"/><circle cx="41.6" cy="8" r="4" fill="#232448" opacity="0.25"/>
      <rect y="28" width="160" height="14" fill="#0f2a4a"/><rect x="34" y="29" width="12" height="0.7" fill="#f4ecd0" opacity="0.45"/><rect x="36" y="31.6" width="8" height="0.6" fill="#f4ecd0" opacity="0.3"/>
      ${[0, 1, 2].map((k) => `<path class="wave" d="M0 ${30 + k * 2.6} q5 -1 10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0" stroke="#3d6a96" stroke-width="0.3" fill="none" opacity="0.6"/>`).join('')}${ship}
      <g clip-path="url(#abovedeck)">${head}${tent(1, 10, 32, 5, 0.3, 0.1)}${tent(2, 38, 36, -6, 1.1, 0.35)}${tent(3, 104, 30, 6, 2, 0.2)}${tent(4, 150, 34, -5, 0.6, 0.45)}</g>
      ${shrouds(36, 46)}${shrouds(124, 114)}
      <rect x="79" y="2" width="2" height="40" fill="#4a2c18"/>
      <g class="jolly"><path d="M81 1 h10 q-1 2.4 0 5 h-10z" fill="#111"/><circle cx="85.6" cy="3" r="1.15" fill="#f4f1ea"/><rect x="85" y="3.6" width="1.2" height="0.8" fill="#f4f1ea"/><path d="M83.6 4.6 l4 1.2 M87.6 4.6 l-4 1.2" stroke="#f4f1ea" stroke-width="0.45"/></g>
      ${sail(64, 96, 10, 19, 2.4)}${sail(56, 104, 21, 32, 3)}<path d="M76 7 h8 l-1 2.6 h-6z" fill="#5e3a20"/>
      ${lanterns(0)}${lanterns(160)}${rail}${broken}${wheel}${parrot}
      ${ground('#6b4426', '#7d5030', rays(16, '#5a3820', 0.4))}${chest}`;
  }
  function yacht(r) {
    // Lower Manhattan across the water, with Lady Liberty off to the left.
    let city = '';
    let x = 30;
    while (x < 162) {
      const w = 5 + r() * 7, h = 6 + r() * 14;
      city += `<rect x="${x.toFixed(1)}" y="${(29 - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="#141c33"/>`;
      for (let wy = 29 - h + 1.4; wy < 28; wy += 2.2) for (let wx = x + 1; wx < x + w - 1; wx += 2) if (r() > 0.5) city += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="0.9" height="1" fill="#ffd98a" opacity="${(0.5 + r() * 0.4).toFixed(2)}"/>`;
      x += w + 0.6;
    }
    const spire = `<path d="M62 29 L64 5 L68 5 L70 29z" fill="#1c2742"/><path d="M64 5 L66 0.6 L68 5z" fill="#1c2742"/><rect x="65.85" y="-2" width="0.3" height="3" fill="#9aa3b2"/>${[...Array(10)].map((_, i) => `<rect x="${64.2 + (i % 3) * 1.6}" y="${8 + i * 2}" width="0.8" height="1" fill="#bfe3ff" opacity="0.7"/>`).join('')}<circle class="blink" cx="66" cy="-1.6" r="0.5" fill="#ff3b3b"/>`;
    const deco = `<g transform="translate(118 0)"><rect x="-5" y="12" width="10" height="17" fill="#1c2742"/><rect x="-3.4" y="8" width="6.8" height="4" fill="#1c2742"/><rect x="-2" y="4.6" width="4" height="3.4" class="deco-top"/><rect x="-0.9" y="2" width="1.8" height="2.6" class="deco-top"/><rect x="-0.15" y="-1" width="0.3" height="3" fill="#9aa3b2"/>${[...Array(12)].map((_, i) => `<rect x="${-4 + (i % 4) * 2.2}" y="${14 + Math.floor(i / 4) * 4}" width="1" height="1.2" fill="#ffd98a" opacity="0.8"/>`).join('')}</g>`;
    const liberty = `<g fill="#3a7a6a"><path d="M8 29 h14 l-2 -3 h-10z" fill="#24304a"/><rect x="12.6" y="20" width="4.8" height="6" fill="#24304a"/><path d="M13.4 20 l0.6 -6 l1 -1 l1 1 l0.6 6z"/><circle cx="15" cy="12.4" r="1.1"/><path d="M13.8 11.6 l-0.6 -1.2 M15 11.2 v-1.4 M16.2 11.6 l0.6 -1.2" stroke="#3a7a6a" stroke-width="0.35"/><path d="M15.8 14 l1.6 -5.4" stroke="#3a7a6a" stroke-width="0.8"/></g><path class="flame" d="M17.6 8.6 q1 -1.2 0 -2.6 q-1 1.4 0 2.6" fill="#ffd23f"/>`;
    let shimmer = '';
    for (let i = 0; i < 26; i += 1) shimmer += `<rect class="shim" style="animation-delay:${(-r() * 3).toFixed(2)}s" x="${(30 + r() * 128).toFixed(1)}" y="${(30 + r() * 4).toFixed(1)}" width="${(0.5 + r() * 1.4).toFixed(1)}" height="0.35" fill="#ffd98a" opacity="0.6"/>`;
    // The megalodon. Its fin cruises past now and then; on a trainwreck it breaches right behind the booth.
    const fin = `<g class="megfin"><path d="M0 0 q2 -5 6 -6.4 q-1.4 3 0 6.4z" fill="#3d4a57"/><path d="M-3 0.3 q6 -1 12 0" stroke="#bfe3ff" stroke-width="0.25" fill="none" opacity="0.7"/></g>`;
    let upperT = '', lowerT = '';
    for (let k = 0; k < 11; k += 1) {
      const t = (k + 0.5) / 11, tx = 58 + 44 * t, ty = 16 - 4 * Math.sin(Math.PI * t), by = 26 + 3 * Math.sin(Math.PI * t);
      upperT += `<path d="M${(tx - 1.8).toFixed(1)} ${(ty - 0.4).toFixed(1)} L${tx.toFixed(1)} ${(ty + 3.4).toFixed(1)} L${(tx + 1.8).toFixed(1)} ${(ty - 0.4).toFixed(1)}z" fill="#f4f1ea"/>`;
      lowerT += `<path d="M${(tx - 1.6).toFixed(1)} ${(by + 0.4).toFixed(1)} L${tx.toFixed(1)} ${(by - 3).toFixed(1)} L${(tx + 1.6).toFixed(1)} ${(by + 0.4).toFixed(1)}z" fill="#f4f1ea"/>`;
    }
    const meg = `<g class="meg"><path d="M40 44 Q38 6 80 2 Q122 6 120 44z" fill="#5f6e7d"/><path d="M48 44 Q50 30 80 30 Q110 30 112 44z" fill="#d9dde2"/>
        <ellipse class="maw" cx="80" cy="21" rx="24" ry="8.5" fill="#4a0d18"/><ellipse cx="80" cy="22" rx="12" ry="4" fill="#26050c"/>
        <g class="jaw-up"><path d="M54 18 Q56 6 80 5 Q104 6 106 18 Q80 8 54 18z" fill="#5f6e7d"/>${upperT}</g>
        <g class="jaw-lo"><path d="M56 25 Q80 36 104 25 Q102 31 80 33 Q58 31 56 25z" fill="#d9dde2"/>${lowerT}</g>
        <circle cx="50" cy="14" r="1.6" fill="#0b0b0b"/><circle cx="110" cy="14" r="1.6" fill="#0b0b0b"/><circle cx="50.5" cy="13.5" r="0.45" fill="#fff"/><circle cx="110.5" cy="13.5" r="0.45" fill="#fff"/>
        ${[0, 1, 2].map((k) => `<path d="M${43 + k * 2} ${24 + k * 2} q1.4 4 0.4 8 M${117 - k * 2} ${24 + k * 2} q-1.4 4 -0.4 8" stroke="#46525e" stroke-width="0.6" fill="none"/>`).join('')}</g>`;
    // The bite it takes out of the glass railing.
    let bite = '';
    for (let k = 0; k <= 16; k += 1) { const t = k / 16; bite += ` L${(108 - 56 * t).toFixed(1)} ${(34.4 + 6 * Math.sin(Math.PI * t) + (k % 2 ? 1.2 : -0.4)).toFixed(1)}`; }
    const biteMark = `<g class="bite"><path d="M52 34 L108 34${bite} Z" fill="#0b1830"/></g>`;
    let glass = '';
    for (let gx = 0; gx < 160; gx += 16) glass += `<rect x="${gx + 0.3}" y="35.4" width="15.4" height="6.6" fill="#bfe3ff" opacity="0.12"/><line x1="${gx}" y1="35" x2="${gx}" y2="42" stroke="#c9d3de" stroke-width="0.5"/>`;
    const sofa = (x, dir) => `<path d="M${x} 46 h${dir * 18} v-4 h${-dir * 15} v-3 h${-dir * 3}z" fill="#f4f1ea"/><rect x="${dir > 0 ? x + 3 : x - 15}" y="40.6" width="12" height="1.6" rx="0.6" fill="#e8d9c0"/><rect x="${dir > 0 ? x + 5 : x - 9}" y="38.6" width="4" height="2.4" rx="0.6" fill="#7ab8d9"/>`;
    const bucket = (x) => `<path d="M${x - 2} 40 h4 l-0.6 4 h-2.8z" fill="#c9d3de"/><path d="M${x - 0.6} 40 l0.2 -4 h0.8 l0.2 4z" fill="#1f4a2a"/><rect x="${x - 0.4}" y="35.4" width="0.8" height="1" fill="#c9a24a"/>`;
    return `<defs><linearGradient id="nycsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1230"/><stop offset="1" stop-color="#3a3f6e"/></linearGradient></defs>
      <rect width="160" height="30" fill="url(#nycsky)"/>${stars(r, 10, 10)}
      ${liberty}${city}${spire}${deco}
      <rect y="29" width="160" height="13" fill="#0b1830"/>${shimmer}
      <g clip-path="url(#seaclip)">${fin}</g><defs><clipPath id="seaclip"><rect y="0" width="160" height="33.6"/></clipPath><clipPath id="megclip"><rect width="160" height="42"/></clipPath></defs>
      <g clip-path="url(#megclip)">${meg}</g>
      <rect y="35" width="160" height="7" fill="#7ad7ff" opacity="0.06"/>${glass}<rect y="34.6" width="160" height="0.8" rx="0.4" fill="#e6ecf2"/><rect y="41.4" width="160" height="0.8" fill="#2ee6ff" class="strip" opacity="0.8"/>${biteMark}
      <rect width="160" height="3" fill="#f4f1ea"/><rect y="3" width="160" height="0.6" fill="#d9d4c8"/>${[...Array(12)].map((_, i) => `<circle class="bulb" cx="${8 + i * 13.3}" cy="1.6" r="0.6" fill="#fff6c4"/>`).join('')}
      <rect x="0" y="0" width="3" height="42" fill="#f4f1ea"/><rect x="157" y="0" width="3" height="42" fill="#f4f1ea"/>
      ${ground('#9a6a3e', '#b07c4a', `${rays(22, '#7f5530', 0.25)}<polygon points="40,50 120,50 134,94 26,94" fill="#f4f1ea" opacity="0.08"/>`)}${sofa(4, 1)}${sofa(156, -1)}${bucket(26)}${bucket(134)}`;
  }
  function house() {
    let dots = '';
    for (let y = 3; y < 30; y += 5) for (let x = (y % 2) * 2.5; x < 160; x += 5) dots += `<circle cx="${x}" cy="${y}" r="0.5" fill="#56738c"/>`;
    const poster = (x, c, k) => `<g class="shake k${k}"><rect x="${x}" y="8" width="11" height="15" fill="${c}"/><circle cx="${x + 5.5}" cy="14" r="3" fill="#111" opacity="0.5"/><rect x="${x + 2}" y="19" width="7" height="1.2" fill="#fff" opacity="0.7"/></g>`;
    // The neighbor pops up in the window on a trainwreck.
    const neighbor = `<g clip-path="url(#housewin)"><g class="neighbor"><circle cx="20" cy="18" r="3.4" fill="#e8b48e"/><path d="M16.4 16.6 q3.6 -4 7.2 0 q-0.4 -2.6 -3.6 -2.8 q-3.2 0.2 -3.6 2.8z" fill="#8c8c8c"/><path d="M17.8 17.6 h1.4 M20.8 17.6 h1.4" stroke="#111" stroke-width="0.4"/><ellipse cx="20" cy="20" rx="1" ry="0.8" fill="#5a2a2a"/><rect x="15.6" y="21.4" width="8.8" height="5" rx="1.6" fill="#c8b8e8"/><path d="M24 22 l3 -5" stroke="#e8b48e" stroke-width="1.2" stroke-linecap="round"/></g></g>`;
    return `<defs><clipPath id="housewin"><rect x="12" y="7" width="22" height="18"/></clipPath></defs><rect width="160" height="42" fill="#3d5a73"/>${dots}<rect y="30" width="160" height="12" fill="#2f475c"/>
      <rect x="12" y="7" width="22" height="18" fill="#0f1a2e"/><circle cx="17" cy="12" r="1.5" fill="#f4ecd0"/>${neighbor}<rect x="12" y="7" width="22" height="18" fill="none" stroke="#e9e4da" stroke-width="1"/><line x1="23" y1="7" x2="23" y2="25" stroke="#e9e4da" stroke-width="0.6" class="mullion"/>
      ${poster(118, '#e85d4a', 1)}${poster(136, '#f2c14e', 2)}
      <g class="shake k3"><rect x="104" y="18" width="0.8" height="24" fill="#222"/><path d="M100 18 h9 l-2 -6 h-5 z" fill="#f2e2b3"/></g>
      ${ground('#6b4a2e', '#7a5232', `${rays(12, '#6b4428', 0.3)}<polygon points="44,50 116,50 130,90 30,90" fill="#a8463a"/><polygon points="50,54 110,54 121,86 39,86" fill="none" stroke="#e9c46a" stroke-width="0.6"/>`)}
      <path d="M0 40 h22 v-5 a3 3 0 0 1 3 3 v12 h-25 z" fill="#5b3f73"/><path d="M160 40 h-22 v-5 a3 3 0 0 0 -3 3 v12 h25 z" fill="#5b3f73"/>`;
  }
  function space(r) {
    let drift = '';
    for (let i = 0; i < 40; i += 1) { const x = r() * 160, y = r() * 42, rad = (0.2 + r() * 0.5).toFixed(2); drift += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad}" fill="#fff"/><circle cx="${(x + 160).toFixed(1)}" cy="${y.toFixed(1)}" r="${rad}" fill="#fff"/>`; }
    let panels = '';
    for (let x = 0; x < 160; x += 16) panels += `<rect x="${x + 0.4}" y="31" width="15.2" height="11" fill="#2b3140" stroke="#3e4658" stroke-width="0.4"/><circle cx="${x + 2}" cy="33" r="0.4" fill="#6b7488"/><circle cx="${x + 14}" cy="33" r="0.4" fill="#6b7488"/>`;
    const astro = `<g class="astro"><circle cx="0" cy="0" r="2.2" fill="#f4f4f5"/><ellipse cx="0.4" cy="0" rx="1.4" ry="1" fill="#2a3a5a"/><rect x="-1.8" y="1.8" width="3.6" height="4" rx="1" fill="#f4f4f5"/><rect x="-2.6" y="2" width="1" height="3.2" rx="0.5" fill="#d9dde4"/><rect class="astro-arm" x="1.8" y="1" width="1" height="3.2" rx="0.5" fill="#f4f4f5"/><rect x="-1.6" y="5.6" width="1.2" height="2.4" fill="#f4f4f5"/><rect x="0.4" y="5.6" width="1.2" height="2.4" fill="#f4f4f5"/><path d="M-1.8 4 q-6 2 -10 -1" stroke="#d9dde4" stroke-width="0.3" fill="none"/></g>`;
    return `<defs><clipPath id="win"><rect x="8" y="3" width="144" height="27" rx="6"/></clipPath><radialGradient id="earth" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#4fa3ff"/><stop offset="0.7" stop-color="#1d5fb8"/><stop offset="1" stop-color="#0d2f66"/></radialGradient></defs>
      <rect width="160" height="42" fill="#1b2030"/>
      <g clip-path="url(#win)"><rect width="160" height="42" fill="#03040b"/><g class="drift">${drift}</g>
        <circle cx="44" cy="38" r="24" fill="#7fc3ff" opacity="0.25"/><circle cx="44" cy="38" r="22" fill="url(#earth)"/>
        <path d="M30 22 q6 -4 12 0 q4 3 10 1 q-2 6 -10 6 q-8 -1 -12 -7z M50 32 q6 -3 10 2 q-4 4 -10 -2z M28 32 q3 -2 6 1 q-2 3 -6 -1z" fill="#3f9a5a" opacity="0.9"/>
        <path d="M26 28 q10 -3 22 1" stroke="#fff" stroke-width="1.2" opacity="0.5" fill="none"/>
        <circle cx="128" cy="11" r="3.4" fill="#d9d6cc"/><circle cx="127" cy="10" r="0.7" fill="#b8b4a8"/>
        <g class="sat"><rect x="-6" y="-0.8" width="4" height="1.6" fill="#7aa7d9"/><rect x="-1.5" y="-1.2" width="3" height="2.4" fill="#ccc"/><rect x="2" y="-0.8" width="4" height="1.6" fill="#7aa7d9"/></g>${astro}</g>
      <rect x="8" y="3" width="144" height="27" rx="6" fill="none" stroke="#8a93a6" stroke-width="1.4"/>
      ${panels}<rect y="30" width="160" height="1" fill="#2ee6ff" class="strip"/>
      <circle class="alarm" cx="40" cy="36" r="1.3" fill="#ff3b3b"/><circle class="alarm" style="animation-delay:-0.3s" cx="120" cy="36" r="1.3" fill="#ff3b3b"/>
      <rect x="140" y="34.2" width="16" height="4" rx="0.6" fill="#111"/><text x="148" y="37.3" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="2.6" fill="#ffd23f">AIRLOCK ›</text>
      ${ground('#2d3341', '#1d2230', `${rays(12, '#2ee6ff', 0.25)}${[50, 62, 76, 92].map((y) => `<line x1="${(22 - (y - 42) * 22 / 58).toFixed(1)}" y1="${y}" x2="${(138 + (y - 42) * 22 / 58).toFixed(1)}" y2="${y}" stroke="#2ee6ff" stroke-width="0.25" opacity="0.7"/>`).join('')}`)}`;
  }
  function haunted(r) {
    let dam = '';
    for (let y = 4; y < 30; y += 6) for (let x = (y % 12 ? 3 : 0); x < 160; x += 6) dam += `<path d="M${x} ${y} l1.2 -1.6 l1.2 1.6 l-1.2 1.6z" fill="#33243f"/>`;
    const cand = (x) => `<rect x="${x - 0.4}" y="10" width="0.8" height="6" fill="#b08d3a"/><path d="M${x - 4} 12 q4 4 8 0" stroke="#b08d3a" stroke-width="0.6" fill="none"/>${[-4, 0, 4].map((d) => `<rect x="${x + d - 0.5}" y="${d ? 9 : 7.5}" width="1" height="3" fill="#f4efe0"/><path class="flame candle" d="M${x + d} ${d ? 6.5 : 5} q1 1.2 0 2.4 q-1 -1.2 0 -2.4" fill="#ffb02e"/><path class="wisp" d="M${x + d} ${d ? 6.5 : 5} q-1 -2 0.4 -3.6" stroke="#bbb" stroke-width="0.3" fill="none"/>`).join('')}`;
    const web = (x, dir) => `<g stroke="#bdb6c8" stroke-width="0.2" fill="none" opacity="0.7">${[0, 25, 50, 75, 90].map((a) => `<line x1="${x}" y1="0" x2="${(x + dir * Math.cos((a * Math.PI) / 180) * 14).toFixed(1)}" y2="${(Math.sin((a * Math.PI) / 180) * 14).toFixed(1)}"/>`).join('')}${[5, 9, 13].map((rr) => `<path d="M${x + dir * rr} 0 Q${x + dir * rr * 0.8} ${rr * 0.8} ${x} ${rr}"/>`).join('')}</g>`;
    const bat = (k) => `<path class="bat b${k}" d="M0 0 q1.5 -1.6 3 0 q1.5 -1.6 3 0 q-1.5 0.4 -3 1.4 q-1.5 -1 -3 -1.4z" fill="#0b0710"/>`;
    const lantern = (x) => `<circle cx="${x}" cy="47" r="3" fill="#ff8a1e"/><path d="M${x - 1.4} 46.4 l0.7 -0.9 l0.7 0.9z M${x + 0.1} 46.4 l0.7 -0.9 l0.7 0.9z M${x - 1.2} 48 q1.2 0.8 2.4 0" fill="#3a1600" stroke="#3a1600" stroke-width="0.3"/><rect x="${x - 0.4}" y="43.6" width="0.8" height="1" fill="#3a5a1a"/>`;
    // A coffin in the corner: the lid creaks open and a vampire peeks out.
    const coffin = `<path d="M146 14 l6 0 l3 5 l-2 23 l-8 0 l-2 -23z" fill="#120a0c"/><g class="vamp"><circle cx="148.2" cy="21" r="0.6" fill="#ff2e2e"/><circle cx="150.6" cy="21" r="0.6" fill="#ff2e2e"/><path d="M148.4 23.4 l0.4 1 l0.4 -1 M150 23.4 l0.4 1 l0.4 -1" fill="#fff"/></g><g class="lid"><path d="M146 14 l6 0 l3 5 l-2 23 l-8 0 l-2 -23z" fill="#3a2418" stroke="#5a3a24" stroke-width="0.4"/><path d="M149.5 20 v8 M147.5 23 h4" stroke="#b08d3a" stroke-width="0.6"/></g>`;
    return `<rect width="160" height="42" fill="#241a2e"/>${dam}<rect y="30" width="160" height="12" fill="#1a1220"/><line x1="0" y1="30" x2="160" y2="30" stroke="#5a4630" stroke-width="0.8"/>
      <defs><clipPath id="hwin"><path d="M16 30 V10 a11 11 0 0 1 22 0 V30Z"/></clipPath></defs>
      <path d="M16 30 V10 a10 10 0 0 1 22 0 V30Z" fill="#1c2440"/><g clip-path="url(#hwin)"><rect class="sky-flash" x="16" y="0" width="22" height="30" fill="#dfe6ff" opacity="0"/><circle cx="31" cy="11" r="4" fill="#f4ecd0"/><path class="bolt" d="M24 0 l-3 8 l3 0 l-4 9 l7 -11 l-3 0 l3 -6z" fill="#fff8c4" opacity="0"/></g>
      <path d="M18 26 q6 -6 4 -12 M22 18 l4 -3 M20 22 l-2 -3" stroke="#0b0710" stroke-width="0.7" fill="none"/><path d="M16 30 V10 a10 10 0 0 1 22 0 V30Z" fill="none" stroke="#5a4630" stroke-width="1"/>
      <g class="bats">${bat(1)}${bat(2)}${bat(3)}</g>
      <rect x="116" y="5" width="22" height="22" fill="#2a1a10" stroke="#b08d3a" stroke-width="1.4"/><ellipse cx="127" cy="14" rx="5" ry="6" fill="#d8c9a8"/><rect x="121" y="19" width="12" height="7" fill="#3a2a40"/>
      <g class="eyes"><circle cx="125" cy="13" r="0.7" fill="#111"/><circle cx="129" cy="13" r="0.7" fill="#111"/></g>
      <path class="m-flat" d="M125.6 17 h2.8" stroke="#5a2a2a" stroke-width="0.4"/><path class="m-smile" d="M125.2 16.6 q1.8 1.8 3.6 0" stroke="#5a2a2a" stroke-width="0.45" fill="none"/><ellipse class="m-scream" cx="127" cy="17.4" rx="1" ry="1.6" fill="#2a0a0a"/>
      ${cand(54)}${cand(106)}${web(0, 1)}${coffin}
      <g class="ghost"><path d="M0 0 q0 -6 5 -6 q5 0 5 6 v6 l-1.6 -1.4 l-1.7 1.4 l-1.7 -1.4 l-1.7 1.4 l-1.7 -1.4 l-1.6 1.4z" fill="#f4f4ff" opacity="0.8"/><circle cx="3.4" cy="-1.5" r="0.7" fill="#222"/><circle cx="6.4" cy="-1.5" r="0.7" fill="#222"/><ellipse cx="5" cy="1.4" rx="1" ry="1.3" fill="#222"/></g>
      ${ground('#2a1e18', '#3a2a22', `${rays(14, '#2a1e18', 0.4)}<polygon points="40,50 120,50 134,92 26,92" fill="#3c1f4a" opacity="0.8"/>`)}${lantern(16)}${lantern(144)}`;
  }
  // The aquarium's sea life. Every creature is drawn facing left with its nose near (0, 0).
  const SEA = {
    tropical: (c1, c2, s = 1) => `<g transform="scale(${s})"><path class="tail" d="M8.6 0 l3 -2.4 q-0.6 2.4 0 4.8z" fill="${c2}"/><path d="M0 0 q3.6 -3.4 8.8 -1 q0.6 1 0 2 q-5.2 2.4 -8.8 -1z" fill="${c1}"/><path d="M3.4 -2.3 q2.4 -1.8 4.6 -0.8 l-0.6 0.8z" fill="${c2}"/><path d="M5 -2.2 v4.2" stroke="${c2}" stroke-width="0.7"/><circle cx="1.8" cy="-0.5" r="0.45" fill="#111"/></g>`,
    clown: (s = 1) => `<g transform="scale(${s})"><path class="tail" d="M7.4 0 l2.6 -2 q-0.5 2 0 4z" fill="#ff7a1e" stroke="#111" stroke-width="0.25"/><path d="M0 0 q3.2 -3 7.6 -0.9 q0.5 0.9 0 1.8 q-4.4 2.2 -7.6 -0.9z" fill="#ff7a1e"/>${[1.6, 4, 6.4].map((x, i) => `<path d="M${x} ${-2.1 + i * 0.15} q0.7 2.1 0 ${4.2 - i * 0.3}" stroke="#fff" stroke-width="0.85" fill="none"/>`).join('')}<circle cx="1.1" cy="-0.5" r="0.4" fill="#111"/></g>`,
    tang: (s = 1) => `<g transform="scale(${s})"><path class="tail" d="M9 0 l2.8 -2.6 q-0.6 2.6 0 5.2z" fill="#ffd23f"/><path d="M0 0 q1.6 -4 9.2 -2 q0.8 2 0 4 q-7.6 2 -9.2 -2z" fill="#1e5fd8"/><path d="M2.6 -1.6 q3 -1.4 5.8 0.2 q-2.4 0.4 -1.6 2.2 q-1.8 -1.6 -4.2 -2.4z" fill="#0b1f4a"/><circle cx="1.6" cy="-0.6" r="0.45" fill="#111"/></g>`,
    yellowtang: (s = 1) => `<g transform="scale(${s})"><path class="tail" d="M7.6 0 l2.4 -2.2 q-0.5 2.2 0 4.4z" fill="#ffd23f"/><path d="M0 0.3 l1.6 -1 q2.4 -4.6 6.2 -1.6 q0.6 2.3 0 4.6 q-3.8 3 -6.2 -1.6z" fill="#ffd23f"/><path d="M6.8 0 h0.9" stroke="#fff" stroke-width="0.4"/><circle cx="2.2" cy="-0.7" r="0.4" fill="#111"/></g>`,
    angel: (c, stripe, s = 1) => `<g transform="scale(${s})"><path class="tail" d="M7.6 0 l2.6 -2 v4z" fill="${c}" opacity="0.85"/><path d="M3 -3.2 q3 -6 7.6 -7.4 q-2.4 3.8 -3.4 8.4z M3 3.2 q3 6 7.6 7.4 q-2.4 -3.8 -3.4 -8.4z" fill="${c}" opacity="0.9"/><path d="M0 0 q2.2 -4.2 7.8 -1.8 q0.6 1.8 0 3.6 q-5.6 2.4 -7.8 -1.8z" fill="${c}"/><path d="M3.2 -3.6 q0.8 3.6 0 7.2 M5.6 -3 q0.6 3 0 6" stroke="${stripe}" stroke-width="0.8" fill="none"/><circle cx="1.5" cy="-0.6" r="0.45" fill="#111"/></g>`,
    turtle: () => `<g class="turtle-b"><path class="flip fl1" d="M7 -1.6 q-3 -6 -8 -6.4 q3.4 2.6 5 7z" fill="#5f8f4a"/><path class="flip fl2" d="M16 1.4 q2.4 3 5 3.2 q-2 -2 -2.6 -3.8z" fill="#5f8f4a"/><path class="head" d="M4.6 0 q-3 -2.4 -5.4 -0.6 q-0.6 1.6 1 2.2 q2.6 0.4 4.4 -0.4z" fill="#6f9f58"/><circle cx="-0.8" cy="-0.2" r="0.4" fill="#111"/>
      <path d="M3.8 0.4 q4 -7 14 -2.6 q2.6 2.8 -1 4.8 q-8 2.8 -13 -2.2z" fill="#7a5a2a"/><path d="M7 -2.8 l3 -1 l3 0.8 l0.6 2.6 l-3 1.2 l-3.4 -0.8z M13 -2.6 l3 1 l0.4 2 l-2.2 1.2" stroke="#4e3a18" stroke-width="0.5" fill="none"/><path class="flip fl3" d="M7 2.2 q-1 4.6 -4.8 6 q1.4 -2.8 2.4 -6.4z" fill="#5f8f4a"/></g>`,
    jelly: (c) => `<g class="jelly-b"><g class="jtent" stroke="${c}" stroke-width="0.35" fill="none" opacity="0.8"><path d="M-2 0 q-1 3 0 6 t0 6"/><path d="M0 0 q1 3 0 7 t0 6"/><path d="M2 0 q1 3 0 6 t0 5"/><path d="M-0.8 0 q0.6 2 -0.3 4" stroke-width="0.8"/><path d="M0.8 0 q-0.6 2 0.3 4" stroke-width="0.8"/></g><path class="bell" d="M-3.6 0.4 q0 -5 3.6 -5 q3.6 0 3.6 5 q-1.8 -0.8 -3.6 0 q-1.8 -0.8 -3.6 0z" fill="${c}" opacity="0.7"/><path d="M-1.8 -2.6 q1.8 -1.6 3.6 0" stroke="#fff" stroke-width="0.35" fill="none" opacity="0.6"/></g>`,
    manta: () => `<g class="manta-b" fill="#123a5a"><path class="wing" d="M0 0 q6 -2 10 -10 q2 8 3 10 q-1 2 -3 10 q-4 -8 -10 -10z"/><path d="M0.4 -1.6 q-2 -0.4 -2.2 0.6 q1 0 2.2 0.4z M0.4 1.6 q-2 0.4 -2.2 -0.6 q1 0 2.2 -0.4z"/><path d="M12 0 h14" stroke="#123a5a" stroke-width="0.4"/></g>`,
    hammer: () => `<g fill="#3f5f7a"><path d="M3 0 q8 -3 18 -0.6 l4 -3 l-0.8 3.6 q0.8 0.6 0 1.2 l0.8 3.6 l-4 -3 q-10 2.4 -18 -0.6z M9 -1.6 l2.4 -3.6 l1.2 3z"/><path d="M0 -3 h1.4 q1.6 0 1.6 3 q0 3 -1.6 3 h-1.4z"/></g>`,
    seahorse: () => `<g class="horse-b"><path d="M0 0 q-1.6 -1 -3.2 -0.6 l0.2 -0.8 q1.8 -0.2 3 0.4 q1 -2.6 2.6 -1.4 q1.4 2 -0.6 4 q1.6 1.6 0.6 4.4 q-0.6 2 -2 2.4 q-1.4 0.2 -1 -1 q0.8 0.6 1.2 -0.4 q0.6 -2 -0.8 -3.6 q-0.6 -1.6 0 -3.4z" fill="#ffb02e"/><circle cx="1.2" cy="-1.2" r="0.3" fill="#111"/><path d="M2.6 0.6 l1 0.4 l-0.8 0.6" fill="#ff7a1e"/></g>`,
  };
  function aquarium(r) {
    const swimmer = (art, y, dur, delay, dir = 'l', extra = '') => `<g class="swimmer ${dir} ${extra}" style="--y:${y}px;animation-duration:${dur}s;animation-delay:${delay}s"><g class="bob" style="animation-delay:${(-r() * 3).toFixed(2)}s">${art}</g></g>`;
    let bubbles = '';
    for (let i = 0; i < 14; i += 1) bubbles += `<circle class="bubble" style="animation-delay:${(-r() * 6).toFixed(2)}s;animation-duration:${(4 + r() * 4).toFixed(1)}s" cx="${(10 + r() * 140).toFixed(1)}" cy="36" r="${(0.4 + r() * 0.6).toFixed(2)}" fill="none" stroke="#bfefff" stroke-width="0.25"/>`;
    for (let i = 0; i < 8; i += 1) bubbles += `<circle class="bubble" style="animation-delay:${(-i * 0.5).toFixed(2)}s;animation-duration:4s" cx="${(132 + (i % 2) * 0.8).toFixed(1)}" cy="32" r="0.5" fill="none" stroke="#e6fbff" stroke-width="0.25"/>`;
    let kelp = '';
    [9, 14, 148, 152].forEach((x, i) => { kelp += `<path class="kelp" style="animation-delay:${(-r() * 3).toFixed(2)}s" d="M${x} 37 q-2 -6 0 -11 q2 -5 0 -10 q-2 -4 0 -8" stroke="${i % 2 ? '#3fa36b' : '#2f8f5b'}" stroke-width="1.3" fill="none"/>`; });
    // The reef.
    const branch = (x, y, c, k) => `<g class="sway" style="animation-delay:${-k * 0.7}s" stroke="${c}" stroke-width="1.1" stroke-linecap="round" fill="none"><path d="M${x} ${y} v-4 l-2 -3 M${x} ${y - 4} l2 -2.6 l-0.6 -2.4 M${x + 2} ${y - 6.6} l1.8 -1.2 M${x - 2} ${y - 7} l-1.6 -1.6 M${x} ${y - 2} l-2.6 -1.4"/></g>`;
    const brain = (x, y, w, c, d) => `<path d="M${x - w} ${y} q0 -${w * 0.9} ${w} -${w * 0.9} q${w} 0 ${w} ${w * 0.9}z" fill="${c}"/><path d="M${x - w * 0.7} ${y - w * 0.3} q${w * 0.3} -${w * 0.4} ${w * 0.6} 0 t${w * 0.6} 0 t${w * 0.6} 0 M${x - w * 0.5} ${y - w * 0.6} q${w * 0.25} -${w * 0.25} ${w * 0.5} 0 t${w * 0.5} 0" stroke="${d}" stroke-width="0.35" fill="none"/>`;
    const fan = (x, y, h, c) => { let f = ''; for (let k = 0; k <= 8; k += 1) { const a = Math.PI * (0.15 + 0.7 * k / 8); f += `<path d="M${x} ${y} Q${(x + Math.cos(a) * h * 0.4).toFixed(1)} ${(y - h * 0.5).toFixed(1)} ${(x - Math.cos(a) * h).toFixed(1)} ${(y - Math.sin(a) * h).toFixed(1)}"/>`; } for (let k = 1; k < 4; k += 1) f += `<path d="M${x - h * 0.85 * k / 4 - 1} ${y - h * 0.5 * k / 4 - 1} A${h * k / 4} ${h * k / 4} 0 0 1 ${x + h * 0.85 * k / 4 + 1} ${y - h * 0.5 * k / 4 - 1}"/>`; return `<g class="sway slow" stroke="${c}" stroke-width="0.4" fill="none">${f}</g>`; };
    const anemone = (x, y) => { let t = ''; for (let k = 0; k < 13; k += 1) { const a = -160 + k * (140 / 12); const rad = (a * Math.PI) / 180; t += `<path class="anem" style="animation-delay:${(-k * 0.15).toFixed(2)}s" d="M${x} ${y} q${(Math.cos(rad) * 2).toFixed(1)} ${(Math.sin(rad) * 3).toFixed(1)} ${(Math.cos(rad) * 4.6).toFixed(1)} ${(Math.sin(rad) * 5).toFixed(1)}" stroke="#ff8fb1" stroke-width="0.9" stroke-linecap="round" fill="none"/><circle cx="${(x + Math.cos(rad) * 4.6).toFixed(1)}" cy="${(y + Math.sin(rad) * 5).toFixed(1)}" r="0.5" fill="#c6ff7a" class="anem" style="animation-delay:${(-k * 0.15).toFixed(2)}s"/>`; } return `<ellipse cx="${x}" cy="${y + 0.6}" rx="3.4" ry="1.4" fill="#b2456e"/>${t}`; };
    const tubes = (x, y) => [[0, 7, '#8b5cf6'], [2.2, 5, '#a78bfa'], [-2.2, 4.4, '#7c3aed']].map(([dx, h, c]) => `<rect x="${x + dx - 0.9}" y="${y - h}" width="1.8" height="${h}" rx="0.9" fill="${c}"/><ellipse cx="${x + dx}" cy="${y - h + 0.4}" rx="0.6" ry="0.3" fill="#2e1065"/>`).join('');
    const table = (x, y) => `<rect x="${x - 0.5}" y="${y - 4}" width="1" height="4" fill="#d97706"/><ellipse cx="${x}" cy="${y - 4.2}" rx="5" ry="1.1" fill="#f59e0b"/>`;
    const star = (x, y, c) => `<path transform="translate(${x} ${y}) scale(0.9)" d="${[...Array(10)].map((_, k) => { const rad = (k * 36 - 90) * Math.PI / 180, rr = k % 2 ? 0.8 : 2; return `${k ? 'L' : 'M'}${(Math.cos(rad) * rr).toFixed(2)} ${(Math.sin(rad) * rr * 0.6).toFixed(2)}`; }).join(' ')}Z" fill="${c}"/>`;
    const urchin = (x, y) => `<g stroke="#2a1640" stroke-width="0.25">${[...Array(12)].map((_, k) => { const rad = Math.PI + (k / 11) * Math.PI; return `<line x1="${x}" y1="${y}" x2="${(x + Math.cos(rad) * 2.4).toFixed(1)}" y2="${(y + Math.sin(rad) * 2.4).toFixed(1)}"/>`; }).join('')}</g><circle cx="${x}" cy="${y}" r="1.2" fill="#3b1d5a"/>`;
    const rock = (x, y, w, h, c = '#43515e') => `<path d="M${x - w} ${y} q${w * 0.2} -${h} ${w * 0.8} -${h} q${w * 0.9} -${h * 0.2} ${w * 1.2} ${h * 0.6} q0 ${h * 0.4} 0 ${h * 0.4}z" fill="${c}"/>`;
    // An octopus hides in the rocks on the right and squirts ink on a trainwreck.
    const octo = `<g class="octo"><path d="M138 30 q-2 -6 2.6 -7 q4.6 0.6 2.8 7z" fill="#e2553f"/>${[0, 1, 2, 3].map((k) => `<path class="otent" style="animation-delay:${-k * 0.4}s" d="M${138.6 + k * 1.3} 29.6 q${k < 2 ? -2 : 2} 2 ${k < 2 ? -3.4 : 3.4} 1.2" stroke="#e2553f" stroke-width="0.8" stroke-linecap="round" fill="none"/>`).join('')}<circle cx="139.6" cy="26.6" r="0.8" fill="#fff"/><circle cx="142" cy="26.6" r="0.8" fill="#fff"/><circle class="opup" cx="139.8" cy="26.8" r="0.4" fill="#111"/><circle class="opup" cx="142.2" cy="26.8" r="0.4" fill="#111"/><circle class="ink" cx="140.6" cy="27" r="3" fill="#120d1f"/></g>`;
    let school = '';
    for (let k = 0; k < 11; k += 1) school += `<g class="sf" style="animation-delay:${(-r()).toFixed(2)}s" transform="translate(${((k % 4) * 3.2 + (k % 2) * 1.2).toFixed(1)} ${(Math.floor(k / 4) * 2.2 + (k % 3) * 0.4).toFixed(1)})"><path d="M0 0 q1.4 -1 3 -0.2 l1.2 -0.8 v2 l-1.2 -0.8 q-1.6 0.8 -3 -0.2z" fill="#c9d6e2"/><path d="M0.6 -0.1 h2.4" stroke="#7aa7d9" stroke-width="0.25"/></g>`;
    const crack = `<g class="crack" stroke="#f4fbff" stroke-width="0.35" fill="none">${[0, 50, 110, 160, 215, 270, 320].map((a) => { const rad = (a * Math.PI) / 180; return `<path d="M80 18 l${(Math.cos(rad) * 5).toFixed(1)} ${(Math.sin(rad) * 4).toFixed(1)} l${(Math.cos(rad + 0.3) * 6).toFixed(1)} ${(Math.sin(rad + 0.3) * 5).toFixed(1)} l${(Math.cos(rad - 0.2) * 5).toFixed(1)} ${(Math.sin(rad - 0.2) * 4).toFixed(1)}"/>`; }).join('')}<circle cx="80" cy="18" r="3" /><circle cx="80" cy="18" r="6.5" stroke-dasharray="2 2.6"/></g>`;
    return `<defs><linearGradient id="tank" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f8cc4"/><stop offset="1" stop-color="#05385c"/></linearGradient><clipPath id="tankclip"><rect x="6" y="2" width="148" height="36" rx="2"/></clipPath></defs>
      <rect width="160" height="42" fill="#06192a"/>
      <g clip-path="url(#tankclip)"><rect x="6" y="2" width="148" height="36" fill="url(#tank)"/><rect x="6" y="2" width="148" height="1.4" fill="#bfefff" opacity="0.18"/>
        <path d="M6 30 q14 -9 30 -4 q12 -8 26 -2 q16 -6 30 -1 q14 -7 30 -2 q14 -5 32 0 V38 H6z" fill="#0d4e78" opacity="0.7"/>
        ${[20, 60, 100, 140].map((x) => `<polygon class="ray" points="${x},2 ${x + 8},2 ${x + 20},38 ${x - 6},38" fill="#bfefff" opacity="0.08"/>`).join('')}
        <g opacity="0.55">${swimmer(SEA.manta(), 9, 40, -12, 'l')}${swimmer(SEA.hammer(), 15, 30, -20, 'r')}</g>
        <g class="drift j1">${SEA.jelly('#ff9ec7')}</g><g class="drift j2">${SEA.jelly('#c4a7ff')}</g>
        <path d="M6 34 q20 -3 40 0 t40 0 t40 0 t40 0 V38 H6z" fill="#d9c08a"/><path d="M10 36 q6 -0.8 12 0 M40 35.6 q6 -0.8 12 0 M96 36 q6 -0.8 12 0 M124 35.6 q6 -0.8 12 0" stroke="#c4a870" stroke-width="0.35" fill="none"/>
        ${kelp}${swimmer(SEA.turtle(), 11, 36, -8, 'r', 'turtle')}
        <g class="school-wrap">${swimmer(`<g class="school">${school}</g>`, 21, 22, -5, 'l')}</g>
        ${swimmer(SEA.angel('#e8e4d8', '#222', 1.1), 16, 19, -2, 'l')}${swimmer(SEA.angel('#3b6fd9', '#ffd23f', 0.95), 25, 23, -13, 'r')}
        ${swimmer(SEA.tang(1), 7, 15, -4, 'r')}${swimmer(SEA.yellowtang(1), 28, 17, -9, 'l')}${swimmer(SEA.tropical('#ff6f91', '#ffd23f', 0.8), 12, 13, -7, 'l')}${swimmer(SEA.tropical('#7bdff2', '#1d3b6e', 0.7), 30, 11, -1, 'r')}
        <g class="shark"><path d="M26 -1 l5 -4 l-1 5 q3 1 0 2 l1 5 l-5 -4z" fill="#6f7d8b"/><path d="M0 0 q12 -5.4 26 -1 q1.4 1.4 0 3 q-14 4 -26 -2z" fill="#7d8b99"/><path d="M2 0.6 q12 3.4 24 0.8 q-12 2.6 -24 -0.8z" fill="#e3e8ec"/><path d="M12 -3 l4 -5 l2 4z M13 1.6 l-2.6 3.2 l4 -2.4z" fill="#6f7d8b"/><path d="M7 -1.6 v2.4 M8.2 -1.8 v2.6 M9.4 -1.8 v2.6" stroke="#5a6773" stroke-width="0.3"/><circle cx="4" cy="-0.6" r="0.6" fill="#111"/><path d="M1.4 0.8 q2 0.8 4 0" stroke="#3a3a44" stroke-width="0.3" fill="none"/></g>
        ${rock(18, 37, 10, 6)}${rock(46, 37, 7, 4, '#4b5a68')}${rock(142, 37, 12, 9)}${rock(118, 37, 8, 5, '#4b5a68')}
        ${brain(30, 36.4, 4.4, '#e0a458', '#b97b33')}${branch(16, 34, '#ff7aa2', 0)}${branch(22, 32, '#ff9f5a', 1)}${fan(40, 35, 9, '#a855f7')}${tubes(52, 36.6)}${table(9.5, 35)}
        ${anemone(112, 33)}<g class="clown-loop">${SEA.clown(0.7)}</g>${brain(124, 36.6, 3.6, '#7bd389', '#3f9a5a')}${branch(128, 33, '#ff6f91', 2)}${fan(150, 35, 8, '#ff7a1e')}${table(102, 36)}${octo}
        ${star(62, 36.6, '#ff6f61')}${star(96, 37, '#ffb02e')}${urchin(70, 37)}${urchin(90, 37.2)}<path d="M77 37.4 q1.6 -2.6 3.4 0z" fill="#f4d6c0"/>
        <g class="horse-wrap" transform="translate(12 18)">${SEA.seahorse()}</g>
        ${bubbles}${crack}</g>
      <rect x="6" y="2" width="148" height="36" rx="2" fill="none" stroke="#0a1a26" stroke-width="2"/>
      ${ground('#0b1d2e', '#12304a', `<g class="caustic">${[...Array(7)].map((_, i) => `<path d="M0 ${50 + i * 8} q20 -2 40 0 t40 0 t40 0 t40 0" stroke="#7fd4ff" stroke-width="0.4" fill="none" opacity="0.35"/>`).join('')}</g>`)}`;
  }
  function ski(r) {
    let logs = '';
    for (let y = 0; y < 42; y += 4) logs += `<rect y="${y}" width="160" height="3.6" rx="1.8" fill="${y % 8 ? '#7a4a2a' : '#6b3f22'}"/>`;
    let flakes = '';
    for (let i = 0; i < 26; i += 1) flakes += `<circle class="flake" style="animation-delay:${(-r() * 5).toFixed(2)}s;animation-duration:${(3.5 + r() * 3).toFixed(1)}s" cx="${(8 + r() * 46).toFixed(1)}" cy="${(r() * 4).toFixed(1)}" r="${(0.3 + r() * 0.4).toFixed(2)}" fill="#fff"/>`;
    return `${logs}<defs><clipPath id="skiwin"><rect x="6" y="4" width="48" height="26"/></clipPath><linearGradient id="skisky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4f86"/><stop offset="1" stop-color="#9db4dd"/></linearGradient></defs>
      <g clip-path="url(#skiwin)"><rect x="6" y="4" width="48" height="26" fill="url(#skisky)"/><path d="M4 30 L18 12 L26 20 L36 8 L50 24 L58 16 V30Z" fill="#e9eef7"/><path d="M14 17 L18 12 L22 16 L19 15z M32 13 L36 8 L40 12 L36 11z" fill="#fff"/><path d="M4 30 L12 24 L20 28 L30 22 L44 28 L58 24 V30Z" fill="#2f4f3a"/>${flakes}
        <g class="avalanche"><path d="M4 30 L4 14 Q14 8 22 14 Q30 6 40 12 Q50 8 58 14 V30Z" fill="#fbfdff"/><circle cx="14" cy="14" r="3" fill="#fff"/><circle cx="30" cy="10" r="3.4" fill="#fff"/><circle cx="46" cy="12" r="3" fill="#fff"/></g></g>
      <rect x="6" y="4" width="48" height="26" fill="none" stroke="#3f2614" stroke-width="1.4"/><line x1="30" y1="4" x2="30" y2="30" stroke="#3f2614" stroke-width="1"/><line x1="6" y1="17" x2="54" y2="17" stroke="#3f2614" stroke-width="1"/>
      <path d="M76 3 l8 14 M84 3 l-8 14" stroke="#c8102e" stroke-width="1.2" stroke-linecap="round"/>
      <rect x="110" y="12" width="40" height="30" fill="#7d7a74"/>${[...Array(5)].map((_, i) => `<rect x="${110 + (i % 2) * 4}" y="${12 + i * 6}" width="40" height="0.5" fill="#5e5b56"/>`).join('')}<rect x="106" y="10" width="48" height="3" fill="#4a2c18"/>
      <path d="M118 42 v-14 a12 8 0 0 1 24 0 v14z" fill="#1a1210"/><path class="flame" d="M124 42 q2 -10 6 -12 q-1 6 4 4 q2 4 -2 8z" fill="#ff7a1e"/><path class="flame" style="animation-delay:-0.2s" d="M128 42 q1 -6 4 -8 q0 4 3 3 q1 3 -2 5z" fill="#ffd23f"/>
      ${ground('#6b4426', '#8a5a33', `${rays(14, '#6b4426', 0.4)}<ellipse cx="80" cy="74" rx="40" ry="14" fill="#8b2f2f" opacity="0.85"/><ellipse cx="80" cy="74" rx="34" ry="11" fill="none" stroke="#f4efe6" stroke-width="0.6" stroke-dasharray="2 1.4"/>`)}`;
  }
  function desert(r) {
    const gondolas = [...Array(10)].map((_, i) => { const a = (i / 10) * Math.PI * 2; return `<line x1="0" y1="0" x2="${(Math.cos(a) * 12).toFixed(2)}" y2="${(Math.sin(a) * 12).toFixed(2)}" stroke="#f4efe6" stroke-width="0.3"/><circle cx="${(Math.cos(a) * 12).toFixed(2)}" cy="${(Math.sin(a) * 12).toFixed(2)}" r="1.3" fill="${['#ff6f91', '#ffd23f', '#2ee6ff', '#a3e635', '#ff9f1c'][i % 5]}"/><circle class="ds-lamp" style="animation-delay:${-i * 0.15}s" cx="${(Math.cos(a) * 12).toFixed(2)}" cy="${(Math.sin(a) * 12).toFixed(2)}" r="0.5" fill="#fff"/>`; }).join('');
    const cactus = (x, s) => `<g fill="#2f5a3a"><rect x="${x - 1.2 * s}" y="${42 - 12 * s}" width="${2.4 * s}" height="${12 * s}" rx="${1.2 * s}"/><rect x="${x - 4 * s}" y="${42 - 9 * s}" width="${1.8 * s}" height="${5 * s}" rx="${0.9 * s}"/><rect x="${x + 2.2 * s}" y="${42 - 10 * s}" width="${1.8 * s}" height="${4 * s}" rx="${0.9 * s}"/><rect x="${x - 4 * s}" y="${42 - 5.6 * s}" width="${4 * s}" height="${1.4 * s}"/><rect x="${x}" y="${42 - 7 * s}" width="${4 * s}" height="${1.4 * s}"/></g>`;
    let nstars = '';
    for (let i = 0; i < 40; i += 1) nstars += `<circle class="at star" style="--at:${1 + (i % 5)};animation-delay:${(-r() * 3).toFixed(1)}s" cx="${(r() * 160).toFixed(1)}" cy="${(r() * 20).toFixed(1)}" r="${(0.2 + r() * 0.4).toFixed(2)}" fill="#fff"/>`;
    // Tent city: little camps whose lanterns come on as it gets dark.
    let tents = '';
    [[50, 35.4, '#ff6f91'], [57, 36.6, '#2ee6ff'], [63, 35.2, '#ffd23f'], [98, 36.2, '#a3e635'], [104, 35, '#ff9f1c'], [110, 36.8, '#c9a8ff']].forEach(([x, y, c], i) => {
      tents += `<g class="ds-tent" style="transform-origin:${x}px ${y}px"><path d="M${x - 3} ${y} L${x} ${y - 4} L${x + 3} ${y}z" fill="${c}"/><path d="M${x - 0.7} ${y} L${x} ${y - 2.2} L${x + 0.7} ${y}z" fill="#3a2418"/><circle class="at" style="--at:${2 + (i % 3)}" cx="${x}" cy="${y - 1}" r="1.8" fill="#ffe08a" opacity="0.5"/><path d="M${x} ${y - 4} v-1.6 l1.6 0.5 l-1.6 0.5" stroke="#f4efe6" stroke-width="0.25" fill="${c}"/></g>`;
    });
    // The main stage: a pyramid of light with an eye at the top.
    const pyr = `<g transform="translate(19 0)"><path d="M4 38 L21 12 L38 38z" fill="#1c1630"/>${[0, 1, 2, 3, 4].map((i) => `<path class="ds-bar" style="animation-delay:${-i * 0.3}s" d="M${7.6 + i * 2.7} ${34 - i * 4.2} H${34.4 - i * 2.7}" stroke="${['#ff6f91', '#ffd23f', '#2ee6ff', '#a3e635', '#c9a8ff'][i]}" stroke-width="1.1"/>`).join('')}
      <circle cx="21" cy="15.6" r="1.8" fill="#fff6c4"/><circle class="blink" cx="21" cy="15.6" r="0.8" fill="#ff4d14"/>
      <polygon class="ds-beam b1" points="21,13 15,-8 19,-8" fill="#fff6c4"/><polygon class="ds-beam b2" points="21,13 23,-8 27,-8" fill="#fff6c4"/></g>`;
    // A giant astronaut sculpture and a row of date palms.
    const astro = `<g transform="translate(74 0)" class="ds-astro"><rect x="-2.4" y="24" width="4.8" height="7" rx="1.6" fill="#f4efe6"/><circle cx="0" cy="21.6" r="3" fill="#f4efe6"/><ellipse cx="0.4" cy="21.6" rx="1.9" ry="1.5" fill="#ffb347"/><rect x="-4.4" y="24.6" width="2" height="5" rx="1" fill="#e2dccb"/><rect class="ds-wave" x="2.4" y="20" width="2" height="5.4" rx="1" fill="#e2dccb"/><rect x="-2.2" y="30.6" width="1.9" height="5" fill="#e2dccb"/><rect x="0.3" y="30.6" width="1.9" height="5" fill="#e2dccb"/></g>`;
    const palmr = (x, h) => `<path d="M${x} 36 q0.6 -${h / 2} -0.2 -${h}" stroke="#3a2a1c" stroke-width="0.6" fill="none"/>${[-70, -30, 10, 50, 90, 130].map((a) => `<path d="M${x - 0.2} ${36 - h} q${(Math.cos((a * Math.PI) / 180) * 2.4).toFixed(1)} ${(-Math.sin((a * Math.PI) / 180) * 1.6 - 0.6).toFixed(1)} ${(Math.cos((a * Math.PI) / 180) * 4).toFixed(1)} ${(-Math.sin((a * Math.PI) / 180) * 1.2 + 1.6).toFixed(1)}" stroke="#20402a" stroke-width="0.6" fill="none"/>`).join('')}`;
    return `<defs><linearGradient id="dusksky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e2363"/><stop offset="0.55" stop-color="#ff7a59"/><stop offset="1" stop-color="#ffd08a"/></linearGradient><clipPath id="dshz"><rect width="160" height="33"/></clipPath></defs>
      <rect width="160" height="42" fill="url(#dusksky)"/><rect class="ds-night" width="160" height="42" fill="#0b0a2a"/>${nstars}
      <g class="at" style="--at:3"><path class="ds-shoot" d="M0 0 l-7 2.4" stroke="#fff" stroke-width="0.4" stroke-linecap="round"/></g>
      <g clip-path="url(#dshz)"><g class="ds-sun"><circle cx="46" cy="27" r="13" fill="#ffe39a" opacity="0.25"/><circle cx="46" cy="27" r="7" fill="#ffe39a"/></g></g>
      <path d="M0 33 L10 27 L24 28 L30 24 L52 25 L58 30 L84 31 L92 26 L118 26 L126 31 L160 28 V42 H0z" fill="#7a4a6a" opacity="0.8"/>
      <path d="M0 34 q30 -8 60 -2 q30 6 60 -4 q22 -6 40 0 V42 H0z" fill="#c46b3f"/>
      <g transform="translate(134 20)"><g class="wheel">${gondolas}<circle r="12" fill="none" stroke="#f4efe6" stroke-width="0.5"/><circle r="8" fill="none" stroke="#f4efe6" stroke-width="0.25"/><circle r="1.2" fill="#f4efe6"/></g></g><path d="M134 20 l-6 19 M134 20 l6 19" stroke="#ddd" stroke-width="0.7"/>
      ${palmr(60, 9)}${palmr(63.6, 7)}${pyr}${astro}${palmr(116, 8)}${palmr(119.4, 10)}
      <path d="M0 38 q40 -6 80 0 q40 5 80 -2 V42 H0z" fill="#a8552f"/>${tents}${cactus(90, 0.7)}${cactus(152, 0.9)}
      ${stringLights(5, 6, '#fff0b8')}${ground('#b58350', '#c99560', `${rays(12, '#b0804d', 0.3)}${[...Array(14)].map(() => `<path d="M${(r() * 160).toFixed(1)} ${(48 + r() * 50).toFixed(1)} q3 -0.8 6 0" stroke="#a06f3f" stroke-width="0.35" fill="none" opacity="0.7"/>`).join('')}`)}`;
  }
  function rink(r) {
    let carpet = '';
    const shapes = ['#ff2e88', '#2ee6ff', '#ffd23f', '#a3e635'];
    for (let y = 3; y < 22; y += 7) for (let x = (y % 2) * 4; x < 160; x += 9) carpet += `<path d="M${x} ${y} l2 -2 l2 2 M${x + 4} ${y + 3} q1.5 -2 3 0" stroke="${shapes[(x + y) % 4]}" stroke-width="0.6" fill="none"/>`;
    let shine = '';
    for (let i = 0; i < 6; i += 1) shine += `<ellipse class="spot" style="animation-delay:${-i * 0.7}s;fill:${shapes[i % 4]}" cx="${34 + i * 18}" cy="${62 + (i % 3) * 9}" rx="7" ry="2.6"/>`;
    let chase = '';
    for (let i = 0; i < 40; i += 1) chase += `<circle class="rk-chase" style="animation-delay:${(-(i % 4) * 0.2).toFixed(1)}s" cx="${2 + i * 4}" cy="1.3" r="0.6" fill="${shapes[i % 4]}"/>`;
    // The snack bar: a popcorn machine, two slushie tanks and a menu board.
    let kernels = '';
    for (let i = 0; i < 7; i += 1) kernels += `<circle class="rk-pop" style="animation-delay:${(-r() * 1.2).toFixed(2)}s;--px:${((r() - 0.5) * 4).toFixed(1)}px" cx="${(13 + r() * 5).toFixed(1)}" cy="31.5" r="0.45" fill="#fff6c4"/>`;
    const slush = (x, c) => `<rect x="${x}" y="27" width="5" height="6.6" rx="0.8" fill="#dff6ff" opacity="0.35"/><rect x="${x + 0.4}" y="28.6" width="4.2" height="4.8" rx="0.6" fill="${c}"/><path class="rk-swirl" d="M${x + 0.6} 30.4 q1 -1 2 0 t2 0" stroke="#fff" stroke-width="0.4" fill="none" opacity="0.7"/><rect x="${x + 1.6}" y="33.6" width="1.8" height="1.2" fill="#444"/><rect class="rk-gush" x="${x + 1.8}" y="34" width="1.4" height="6" fill="${c}"/>`;
    const snack = `<path d="M5 22 h46 l-2 3.6 h-42z" fill="#ff2e88"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${7.6 + i * 5.6} 22 h2.8 l-0.2 3.6 h-2.6z" fill="#fff" opacity="0.85"/>`).join('')}
      <rect x="7" y="25.6" width="42" height="12.6" fill="#1d0d33"/><rect x="6" y="35" width="44" height="3.2" fill="#ffd23f"/><rect x="6" y="35" width="44" height="0.7" fill="#fff" opacity="0.5"/>
      <rect x="11" y="26.6" width="9" height="8.4" rx="0.6" fill="#c8102e"/><rect x="12" y="27.6" width="7" height="5.6" fill="#fff3d0" opacity="0.5"/><path d="M12.4 33 q3.2 -3.4 6.4 0z" fill="#ffe08a"/>${kernels}
      ${slush(24, '#ff3b5c')}${slush(31, '#2ea8ff')}
      <rect x="38.6" y="26.6" width="9.4" height="7" rx="0.4" fill="#0a0612" stroke="#ffd23f" stroke-width="0.3"/>${['NACHOS 2', 'SLUSH 1', 'DOGS 3'].map((t, i) => `<text x="39.4" y="${28.8 + i * 2}" font-family="Courier New, monospace" font-weight="700" font-size="1.5" fill="${shapes[i]}">${t}</text>`).join('')}`;
    // Skate rental: cubbies of skates.
    let cubbies = '';
    for (let j = 0; j < 2; j += 1) for (let i = 0; i < 7; i += 1) {
      const x = 112 + i * 5.6, y = 27 + j * 4.4, c = shapes[(i + j) % 4];
      cubbies += `<rect x="${x}" y="${y}" width="5" height="3.9" fill="#120a24"/><path d="M${x + 1} ${y + 2.8} v-2 h1.4 l0.4 1 h1.6 v1z" fill="${c}"/><circle cx="${x + 1.6}" cy="${y + 3.3}" r="0.45" fill="#f4f4f5"/><circle cx="${x + 3.8}" cy="${y + 3.3}" r="0.45" fill="#f4f4f5"/>`;
    }
    const rental = `<rect x="110" y="24" width="42" height="14.2" fill="#2a1a12"/>${cubbies}<rect x="109" y="35.6" width="44" height="2.6" fill="#ff2e88"/><rect x="120" y="21" width="22" height="3.6" rx="0.5" fill="#0a0612"/><text class="neon" x="131" y="23.8" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="2.8" fill="#2ee6ff">RENTALS</text>`;
    // Five neon skates on the wall: one lights up each round.
    const skate = (i) => { const x = 111 + i * 8.6; return `<g class="rk-skate" opacity="0.13"><path d="M${x} 13 v-5 h3 l1 2.6 h3.4 v2.4z" fill="none" stroke="${shapes[i % 4]}" stroke-width="0.6"/><circle cx="${x + 1.6}" cy="14.4" r="1" fill="none" stroke="${shapes[i % 4]}" stroke-width="0.5"/><circle cx="${x + 5.6}" cy="14.4" r="1" fill="none" stroke="${shapes[i % 4]}" stroke-width="0.5"/></g>
      <g class="at neon" style="--at:${i + 1}"><path d="M${x} 13 v-5 h3 l1 2.6 h3.4 v2.4z" fill="${shapes[i % 4]}" fill-opacity="0.35" stroke="${shapes[i % 4]}" stroke-width="0.7"/><circle cx="${x + 1.6}" cy="14.4" r="1" fill="none" stroke="#fff" stroke-width="0.5"/><circle cx="${x + 5.6}" cy="14.4" r="1" fill="none" stroke="#fff" stroke-width="0.5"/></g>`; };
    let facets = '';
    for (let fy = -2; fy <= 2; fy += 1) for (let fx = -2; fx <= 2; fx += 1) { if (fx * fx + fy * fy > 5) continue; facets += `<rect class="sparkle" style="animation-delay:${(-r() * 2).toFixed(2)}s" x="${(80 + fx * 1.3 - 0.5).toFixed(2)}" y="${(7 + fy * 1.3 - 0.5).toFixed(2)}" width="1" height="1" fill="${pick(r, ['#fff', '#cfe8ff', '#ffd1ec'])}"/>`; }
    return `<rect width="160" height="42" fill="#2b1446"/>${carpet}<rect y="22" width="160" height="20" fill="#1d0d33"/>${chase}
      <rect x="14" y="4" width="40" height="14" rx="2" fill="#120a24"/><g class="neon"><text class="rk-a" x="34" y="14.6" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="8.4" fill="#ff2e88" fill-opacity="0.25" stroke="#ff7ab8" stroke-width="0.8">SKATE</text>
      <text class="rk-b" x="34" y="13.6" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="5.2" fill="#ffd23f" fill-opacity="0.3" stroke="#ffe98a" stroke-width="0.6">ALL SKATE!</text></g>
      <rect x="108" y="4" width="46" height="14" rx="2" fill="#120a24"/>${[0, 1, 2, 3, 4].map(skate).join('')}
      ${snack}${rental}
      <line x1="80" y1="0" x2="80" y2="3.4" stroke="#888" stroke-width="0.3"/><circle cx="80" cy="7" r="3.6" fill="#9aa0b4"/>${facets}<g class="rk-glints">${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => `<circle class="rk-glint" style="animation-delay:${-k * 0.4}s" cx="${(80 + Math.cos(k * 0.8) * 16).toFixed(1)}" cy="${(13 + Math.sin(k * 0.8) * 5).toFixed(1)}" r="0.5" fill="#fff"/>`).join('')}</g>
      ${ground('#9a6a3a', '#d39b5e', `<g opacity="0.25">${rays(10, '#fff', 0.2)}</g><ellipse cx="80" cy="72" rx="46" ry="16" fill="none" stroke="#ff2e88" stroke-width="0.6" opacity="0.5"/><ellipse cx="80" cy="72" rx="30" ry="10" fill="none" stroke="#2ee6ff" stroke-width="0.5" opacity="0.5"/>${[[40, 90], [120, 90], [80, 56]].map(([x, y]) => `<path d="M${x} ${y - 2.4} l0.8 1.7 l1.9 0.2 l-1.4 1.3 l0.4 1.9 l-1.7 -1 l-1.7 1 l0.4 -1.9 l-1.4 -1.3 l1.9 -0.2z" fill="#ffd23f" opacity="0.5"/>`).join('')}${shine}`)}
      <rect y="41" width="160" height="2.2" fill="#f2c14e"/>${[...Array(17)].map((_, i) => `<rect x="${i * 10}" y="38" width="0.8" height="4" fill="#f2c14e"/>`).join('')}<rect y="38" width="160" height="0.9" fill="#f2c14e"/>`;
  }
  function subway() {
    let tiles = '';
    for (let y = 0; y < 26; y += 3) tiles += `<line x1="0" y1="${y}" x2="160" y2="${y}" stroke="#cfcabe" stroke-width="0.2"/>`;
    for (let x = 0; x < 160; x += 5) tiles += `<line x1="${x}" y1="0" x2="${x}" y2="26" stroke="#cfcabe" stroke-width="0.2"/>`;
    const car = (x) => `<rect x="${x}" y="13" width="78" height="22" rx="3" fill="#c9ced6"/><rect x="${x}" y="27" width="78" height="2" fill="#7d1f8a"/>${[...Array(6)].map((_, i) => `<rect x="${x + 4 + i * 12.4}" y="16" width="9" height="8" rx="1" fill="#fff6c4"/>`).join('')}`;
    const rat = (k) => `<g class="rat r${k}"><ellipse cx="0" cy="0" rx="1.6" ry="0.8" fill="#5a5550"/><circle cx="-1.6" cy="-0.2" r="0.6" fill="#5a5550"/><path d="M1.5 0 q2 0.4 3 -0.6" stroke="#8a7f78" stroke-width="0.25" fill="none"/></g>`;
    return `<rect width="160" height="42" fill="#e9e6dc"/>${tiles}<rect y="11" width="160" height="2" fill="#2f5d50"/>
      <rect x="28" y="3" width="44" height="7" fill="#111"/><text x="50" y="8.3" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="4.2" fill="#fff">DEEP CUT ST</text>
      <circle cx="112" cy="6.5" r="3.2" fill="#ff4d14"/><text x="112" y="8" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="4" fill="#fff">D</text><circle cx="120" cy="6.5" r="3.2" fill="#2e7dd8"/><text x="120" y="8" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="4" fill="#fff">C</text>
      <rect y="26" width="160" height="16" fill="#1a1a1a"/><rect y="38" width="160" height="0.8" fill="#6b6b6b"/>${rat(1)}${rat(2)}
      <g class="train">${car(0)}${car(80)}${car(160)}${car(240)}</g>
      <rect x="18" y="0" width="4" height="42" fill="#2f5d50"/><rect x="138" y="0" width="4" height="42" fill="#2f5d50"/>
      ${ground('#8c8a84', '#9a978f', '<rect y="42" width="160" height="2.4" fill="#f2c14e"/><path d="M0 44.4 H160" stroke="#c9a02e" stroke-width="0.3" stroke-dasharray="0.8 0.8"/>')}`;
  }
  function arcade(r) {
    const cab = (x, c, k) => `<rect x="${x}" y="12" width="14" height="30" fill="#141024"/><rect x="${x}" y="12" width="14" height="5" fill="${c}" class="marquee"/><rect class="screen s${k % 3}" x="${x + 2}" y="19" width="10" height="9" fill="#2ee6ff"/><text class="go" x="${x + 7}" y="22.9" text-anchor="middle" font-family="Courier New, monospace" font-weight="700" font-size="2.4" fill="#fff">GAME</text><text class="go" x="${x + 7}" y="25.8" text-anchor="middle" font-family="Courier New, monospace" font-weight="700" font-size="2.4" fill="#fff">OVER</text><rect x="${x + 1}" y="30" width="12" height="3" fill="#2a2440"/><circle cx="${x + 4}" cy="31.5" r="0.8" fill="#ff2e88"/><circle cx="${x + 8}" cy="31.5" r="0.8" fill="#ffd23f"/><circle cx="${x + 10.5}" cy="31.5" r="0.8" fill="#a3e635"/>`;
    let confetti = '';
    const cols = ['#ff2e88', '#2ee6ff', '#ffd23f', '#a3e635', '#a855f7'];
    for (let i = 0; i < 40; i += 1) { const x = r() * 160, y = 44 + r() * 54; confetti += r() > 0.5 ? `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l1.6 -2 l1.6 2z" fill="${pick(r, cols)}" opacity="0.8"/>` : `<path d="M${x.toFixed(1)} ${y.toFixed(1)} q1 -1.6 2 0 t2 0" stroke="${pick(r, cols)}" stroke-width="0.5" fill="none" opacity="0.8"/>`; }
    const hiscore = `<rect x="60" y="1" width="40" height="12" rx="1" fill="#05030a" stroke="#a855f7" stroke-width="0.4"/><text class="neon" x="80" y="5.6" text-anchor="middle" font-family="Courier New, monospace" font-weight="700" font-size="3.2" fill="#ffd23f">HIGH SCORE</text><text class="score-text" x="80" y="11.4" text-anchor="middle" font-family="Courier New, monospace" font-weight="700" font-size="5" fill="#ff2e88">000000</text>`;
    return `<rect width="160" height="42" fill="#120a24"/>${[...Array(9)].map((_, i) => `<line x1="0" y1="${4 + i * 3}" x2="160" y2="${4 + i * 3}" stroke="#a855f7" stroke-width="0.15" opacity="0.5"/>`).join('')}
      ${hiscore}${cab(2, '#ff2e88', 0)}${cab(18, '#2ee6ff', 1)}${cab(34, '#ffd23f', 2)}${cab(112, '#a3e635', 3)}${cab(128, '#ff9f1c', 4)}${cab(144, '#a855f7', 5)}
      ${ground('#0b0814', '#0e0a1a', confetti)}`;
  }
  function volcano(r) {
    let smoke = '';
    for (let i = 0; i < 5; i += 1) smoke += `<circle class="smoke" style="animation-delay:${-i * 1.1}s" cx="128" cy="8" r="2.4" fill="#5a4a4a"/>`;
    let lava = '';
    for (let i = 0; i < 10; i += 1) lava += `<circle class="lava" style="--lx:${((r() - 0.5) * 50).toFixed(1)}px;--ly:${(-14 - r() * 16).toFixed(1)}px;animation-delay:${(r() * 0.5).toFixed(2)}s" cx="128" cy="8" r="${(0.8 + r() * 1).toFixed(2)}" fill="#ff7a1e"/>`;
    const torch = (x) => `<rect x="${x - 0.6}" y="40" width="1.2" height="12" fill="#6b4a2a"/><path d="M${x - 1.4} 40 h2.8 l-0.6 2 h-1.6z" fill="#4a2f1b"/><path class="flame" d="M${x} 35.5 q2.2 2.6 0 4.5 q-2.2 -1.9 0 -4.5" fill="#ffb02e"/>`;
    const palm = (x, dir) => `<path d="M${x} 44 Q${x + dir * 3} 28 ${x + dir * 1} 16" stroke="#3a2414" stroke-width="2" fill="none"/>${[-50, -10, 30, 70, 110].map((a) => `<path d="M${x + dir} 16 q${(Math.cos((a * Math.PI) / 180) * 9 * dir).toFixed(1)} ${(-Math.sin((a * Math.PI) / 180) * 5 + 3).toFixed(1)} ${(Math.cos((a * Math.PI) / 180) * 14 * dir).toFixed(1)} ${(-Math.sin((a * Math.PI) / 180) * 3 + 8).toFixed(1)}" stroke="#16462a" stroke-width="1.8" fill="none" stroke-linecap="round"/>`).join('')}`;
    return `<defs><linearGradient id="volsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1a3a"/><stop offset="0.7" stop-color="#b8443a"/><stop offset="1" stop-color="#ff8a4a"/></linearGradient></defs>
      <rect width="160" height="42" fill="url(#volsky)"/>${stars(r, 10, 10)}<rect y="30" width="160" height="12" fill="#1f3c5a"/><rect y="33" width="160" height="0.5" fill="#ff8a4a" opacity="0.4"/>
      <g class="smokes">${smoke}</g><g class="erupt">${lava}</g>
      <path d="M96 34 L122 9 Q128 6 134 9 L160 30 V34z" fill="#3a2422"/><path d="M122 9 Q128 6 134 9 L131 12 Q128 10 125 12z" fill="#ff7a1e" class="crater"/>
      <path d="M126 12 q-2 8 -8 14 M130 12 q2 6 6 10" stroke="#ff7a1e" stroke-width="0.7" fill="none" opacity="0.8"/>
      ${palm(12, 1)}${torch(30)}${torch(76)}
      ${ground('#9a7040', '#b98a4f', `${rays(16, '#8a6338', 0.5)}`)}`;
  }

  function block(r) {
    const stone = ['#7a3f2a', '#8a4a30', '#6b3524', '#93553a'];
    let houses = '';
    [0, 40, 80, 120].forEach((x, k) => {
      houses += `<rect x="${x}" y="2" width="40" height="40" fill="${stone[k]}"/><rect x="${x}" y="2" width="40" height="2.4" fill="#3a1f14"/>`;
      [8, 18].forEach((wy) => [x + 5, x + 17, x + 29].forEach((wx) => {
        const lit = r() > 0.4;
        houses += `<rect x="${wx}" y="${wy}" width="6" height="7" fill="${lit ? '#ffd77a' : '#1c2238'}" class="${lit && r() > 0.7 ? 'flick' : ''}" style="animation-delay:${(-r() * 8).toFixed(1)}s"/><rect x="${wx - 0.6}" y="${wy - 0.8}" width="7.2" height="0.9" fill="#e9e4da"/>`;
      }));
      houses += `<rect x="${x + 16}" y="28" width="8" height="10" fill="#2a1a12"/><rect x="${x + 16.4}" y="28.4" width="7.2" height="2.4" fill="#ffd77a" opacity="0.7"/>
        ${[0, 1, 2, 3].map((s) => `<rect x="${x + 13 - s * 1.2}" y="${38 + s}" width="${14 + s * 2.4}" height="1" fill="#a8988a"/>`).join('')}
        <path d="M${x + 12.6} 37 l-3 5 M${x + 27.4} 37 l3 5" stroke="#111" stroke-width="0.5"/>`;
    });
    const truck = `<rect x="2" y="22" width="34" height="17" rx="2" fill="#f4f1ea"/><rect x="2" y="22" width="34" height="4" rx="1.6" fill="#ff4d14"/><text x="19" y="25.2" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="3" fill="#fff">TACOS</text>
      <rect x="7" y="28" width="20" height="6" fill="#2a2a33"/><rect x="7.6" y="28.6" width="18.8" height="4.8" fill="#ffd77a" opacity="0.85"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${6 + i * 4.4} 27.4 h4.4 v1.4 q-2.2 1.2 -4.4 0z" fill="${i % 2 ? '#fff' : '#2e7dd8'}"/>`).join('')}
      <rect x="28" y="28" width="6" height="8" fill="#9fc3e0"/><circle cx="9" cy="39.4" r="2.4" fill="#222"/><circle cx="29" cy="39.4" r="2.4" fill="#222"/><circle cx="9" cy="39.4" r="0.9" fill="#888"/><circle cx="29" cy="39.4" r="0.9" fill="#888"/>`;
    let chalk = '';
    const cc = ['#ff8fb1', '#7ad7ff', '#ffe14d', '#a3e635', '#fff'];
    chalk += `<g fill="none" stroke-width="0.5" opacity="0.8"><path d="M30 86 h8 v-6 h-8z M38 86 h8 v-6 h-8z M34 80 h8 v-6 h-8z" stroke="${cc[4]}"/><path d="M120 60 l2 4 l4 0.4 l-3 2.6 l1 4 l-4 -2 l-4 2 l1 -4 l-3 -2.6 l4 -0.4z" stroke="${cc[2]}"/><path d="M66 92 q4 -5 8 0 q4 -5 8 0 l-8 7z" stroke="${cc[0]}"/><circle cx="104" cy="88" r="4" stroke="${cc[1]}"/><path d="M104 82 v-2 M110 88 h2 M104 94 v2 M98 88 h-2" stroke="${cc[1]}"/><path d="M52 62 q6 -4 12 0 t12 0" stroke="${cc[3]}"/></g>`;
    return `<rect width="160" height="42" fill="#1b2440"/>${houses}${truck}${stringLights(5, 6, '#ffe08a')}
      <rect y="40" width="160" height="2.4" fill="#b8b2a8"/>${ground('#38383e', '#3f3f46', `${chalk}<path d="M0 98 H160" stroke="#f2c14e" stroke-width="0.6" stroke-dasharray="4 3" opacity="0.6"/>`)}`;
  }

  // ---- VIPs: one larger-than-life character per room, with their own entrance. ----
  const VIPS = {
    ballroom: { name: 'Great-Grandma Rosalind', ride: 'throne', line: 'Make an old lady dance!', skin: '#f3d2b3', hair: '#ececec', clothes: '#6a3d8f' },
    backyard: { name: 'Uncle Gary', ride: 'mower', line: 'Burgers are done. Now PLAY!', skin: '#e8b48e', hair: '#6b4423', clothes: '#f4f1ea' },
    rooftop: { name: 'Valentina Vane', ride: 'helicopter', line: "Hi besties! We're LIVE!", skin: '#f6dcc6', hair: '#e2c071', clothes: '#ff8fc7' },
    club: { name: 'Mr. Midnight', ride: 'smoke', line: 'Impress me.', skin: '#a86b43', hair: '#151515', clothes: '#f4f4f0' },
    beach: { name: 'Captain Sandy', ride: 'surf', line: 'Cowabunga, DJ!', skin: '#c98d62', hair: '#e2c071', clothes: '#151515' },
    gym: { name: 'Principal Pemberton', ride: 'scooter', line: 'No running! Except to the dance floor.', skin: '#e8b48e', hair: '#e8b48e', clothes: '#7a5a3a' },
    barn: { name: 'Big Earl', ride: 'horse', line: "Yeehaw! Gimme somethin' good!", skin: '#c98d62', hair: '#3a2516', clothes: '#8b2f2f' },
    warehouse: { name: 'VOLTA', ride: 'platform', line: '. . .', skin: '#7b4a2c', hair: '#151515', clothes: '#111111' },
    pirate: { name: 'Captain Ironhook', ride: 'swing', line: 'Play me a banger or walk the plank!', skin: '#e8b48e', hair: '#1b1410', clothes: '#8b1a1a' },
    yacht: { name: 'Sterling Banks', ride: 'jetski', line: "Money's no object. Make it worth it.", skin: '#f3d2b3', hair: '#2a1a10', clothes: '#1d2b53' },
    house: { name: 'Dennis', ride: 'door', line: 'So. This is a party?', skin: '#f3d2b3', hair: '#6b4423', clothes: '#5a6b8c' },
    space: { name: 'Commander Nova', ride: 'airlock', line: 'Houston, we have a party.', skin: '#a86b43', hair: '#151515', clothes: '#d4af37' },
    haunted: { name: 'Count Vlador', ride: 'coffin', line: 'I vant to DANCE!', skin: '#e9e4ee', hair: '#111111', clothes: '#111111' },
    aquarium: { name: 'Coral', ride: 'splash', line: 'Splish splash, DJ!', skin: '#f6dcc6', hair: '#d62828', clothes: '#7bdff2' },
    ski: { name: 'Sven', ride: 'skijump', line: 'Perfect landing! Now a perfect song.', skin: '#f6dcc6', hair: '#e2c071', clothes: '#c8102e' },
    desert: { name: 'Solstice', ride: 'balloon', line: 'Hello, festival!', skin: '#c98d62', hair: '#3a2516', clothes: '#f4efe6' },
    rink: { name: 'Roller Queen Dolores', ride: 'skates', line: 'Still undefeated, baby!', skin: '#7b4a2c', hair: '#1b1410', clothes: '#ff6f91' },
    subway: { name: 'Conductor Lou', ride: 'train', line: 'All aboard the dance floor!', skin: '#a86b43', hair: '#9a9a9a', clothes: '#1d3b6e' },
    arcade: { name: 'PIXEL', ride: 'teleport', line: 'PLAYER 1 HAS ENTERED.', skin: '#e8b48e', hair: '#151515', clothes: '#a855f7' },
    volcano: { name: 'Ember', ride: 'lava', line: 'Things are about to heat up!', skin: '#a86b43', hair: '#1b1410', clothes: '#ff7a1e' },
    aero: { name: 'Aqua', ride: 'bubble', line: 'Everything is so shiny!', skin: '#f6dcc6', hair: '#7ad7ff', clothes: '#2ec4ff' },
    castle: { name: 'King Reginald', ride: 'throne', line: 'The King demands a banger!', skin: '#f3d2b3', hair: '#d8d8d8', clothes: '#8b1a1a' },
    swamp: { name: 'Big Boudreaux', ride: 'airboat', line: "Ayyy! Let's pass a good time, cher!", skin: '#e8b48e', hair: '#3a2516', clothes: '#5b7a3a' },
    stadium: { name: 'The Head Coach', ride: 'tunnel', line: "Let's go! Who's ready?!", skin: '#f3d2b3', hair: '#6b4423', clothes: '#0021a5' },
    block: { name: 'Mrs. Delgado', ride: 'stoop', line: 'Play one for the whole block, sweetheart!', skin: '#c98d62', hair: '#d8d8d8', clothes: '#2e7dd8' },
  };
  // One more detail for each of the older venues, drawn over its backdrop. Most of them change as the
  // night goes on (--n is the number of rounds played; class="at" shows from round --at on).
  const T_FONT = 'font-family="Arial Black, Arial, sans-serif" font-weight="900"';
  const TOUCH = {
    // A banner over the room and a gift table that fills up.
    ballroom: () => `<path d="M54 4 q26 5 52 0" stroke="#d4af37" stroke-width="0.3" fill="none"/>${'CONGRATS!'.split('').map((ch, i) => `<g transform="translate(${57.5 + i * 5.6} ${5.4 + 2.2 * (1 - ((i - 4) / 4) ** 2)}) rotate(${(i - 4) * -2.4})"><path d="M-2.3 0 h4.6 v4.6 l-2.3 1.6 l-2.3 -1.6z" fill="${i % 2 ? '#f4efe6' : '#d4af37'}"/><text x="0" y="3.9" text-anchor="middle" ${T_FONT} font-size="3.2" fill="#3b1420">${ch}</text></g>`).join('')}
      <rect x="105" y="36" width="15" height="6" fill="#efe6d8"/><rect x="105" y="36" width="15" height="0.8" fill="#d4af37"/>${[[106.5, 31.6, 4, 4.4, '#7a1f3d'], [111, 32.6, 3.4, 3.4, '#1d2b53'], [115, 31, 3.6, 5, '#2e5e4e'], [108.4, 28, 3.2, 3.6, '#d4af37'], [112.6, 29, 3, 3.6, '#6a3d8f']].map(([x, y, w, h, c], i) => `<g class="at" style="--at:${i + 1}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/><rect x="${x + w / 2 - 0.3}" y="${y}" width="0.6" height="${h}" fill="#f4efe6"/><path d="M${x + w / 2} ${y} l-1 -1 M${x + w / 2} ${y} l1 -1" stroke="#f4efe6" stroke-width="0.4"/></g>`).join('')}`,
    // The neighbor's cat walks the fence, and more fireflies come out as it gets late.
    backyard: (r) => `<g class="tc-cat"><ellipse cx="0" cy="0" rx="2.6" ry="1.1" fill="#1a1a22"/><circle cx="2.6" cy="-0.9" r="1" fill="#1a1a22"/><path d="M2 -1.6 l0.2 -1 l0.6 0.7z M3 -1.7 l0.4 -0.9 l0.3 1z" fill="#1a1a22"/><path class="tc-tail" d="M-2.4 -0.2 q-1.8 -0.4 -1.6 -2.6" stroke="#1a1a22" stroke-width="0.6" fill="none" stroke-linecap="round"/><path d="M-1.4 0.8 v1.4 M1.2 0.8 v1.4" stroke="#1a1a22" stroke-width="0.5"/><circle cx="3" cy="-1" r="0.18" fill="#eaff7a"/></g>
      ${[...Array(14)].map((_, i) => `<circle class="at firefly" style="--at:${1 + (i % 5)};animation-delay:${(-r() * 4).toFixed(1)}s" cx="${(24 + r() * 112).toFixed(1)}" cy="${(8 + r() * 26).toFixed(1)}" r="0.4" fill="#eaff7a"/>`).join('')}`,
    // Bottle service: another sparkler bottle arrives at the tables every round.
    club: () => [[30, 0], [36, 2], [42, 4], [118, 1], [124, 3], [130, 5]].map(([x, at]) => `<g ${at ? `class="at" style="--at:${at}"` : ''}><rect x="${x - 0.7}" y="35" width="1.4" height="4.4" rx="0.4" fill="#1d6b3a"/><rect x="${x - 0.3}" y="33.4" width="0.6" height="1.8" fill="#d4af37"/><g class="tc-spark" style="animation-delay:${-x * 0.07}s">${[0, 60, 120, 180, 240, 300].map((a) => `<line x1="${x}" y1="32.6" x2="${(x + Math.cos((a * Math.PI) / 180) * 1.7).toFixed(2)}" y2="${(32.6 + Math.sin((a * Math.PI) / 180) * 1.7).toFixed(2)}" stroke="#fff6c4" stroke-width="0.3"/>`).join('')}<circle cx="${x}" cy="32.6" r="0.5" fill="#fff"/></g></g>`).join('') + '<rect x="26" y="39.2" width="20" height="1.2" fill="#2a2038"/><rect x="114" y="39.2" width="20" height="1.2" fill="#2a2038"/>',
    // A hand-painted banner, and a mirror ball lowered from the rafters halfway through the dance.
    gym: () => `<path d="M54 20 h52 l-1.6 2.4 l1.6 2.4 h-52 l1.6 -2.4z" fill="#f4efe6"/><text x="80" y="23.9" text-anchor="middle" ${T_FONT} font-size="3.6" letter-spacing="0.6" fill="#c8102e">HOMECOMING</text><clipPath id="tcgym"><rect x="70" y="11.6" width="20" height="30"/></clipPath>
      <g clip-path="url(#tcgym)"><g class="tc-ball"><line x1="80" y1="-14" x2="80" y2="28" stroke="#666" stroke-width="0.3"/><circle cx="80" cy="30.4" r="2.8" fill="#aab0c4"/>${[[-1, -1], [0.6, -1.4], [1.2, 0.4], [-0.6, 1], [0.2, 0]].map(([dx, dy], i) => `<rect class="sparkle" style="animation-delay:${-i * 0.3}s" x="${80 + dx - 0.4}" y="${30.4 + dy - 0.4}" width="0.8" height="0.8" fill="#fff"/>`).join('')}</g></g>`,
    // Something long is swimming alongside the ship.
    pirate: () => `<g class="tc-serpent">${[0, 1, 2].map((k) => `<path class="tc-hump" style="animation-delay:${-k * 0.5}s" d="M${k * 5.4} 0 q2.2 -${4.4 - k * 0.8} 4.4 0z" fill="#1f5a4a"/>`).join('')}<path class="tc-hump" style="animation-delay:-1.4s" d="M17 0 q0.4 -4.6 3 -5 q1.6 0.2 1.8 1.4 l-1.6 0.4 q-0.8 0 -1 3.2z" fill="#1f5a4a"/><circle cx="20.6" cy="-4" r="0.3" fill="#ffd23f"/></g>`,
    // The pizza boxes pile up.
    house: () => `<rect x="42" y="37.4" width="13" height="1" fill="#5a3a22"/><path d="M43.6 38.4 v3.6 M53.4 38.4 v3.6" stroke="#5a3a22" stroke-width="0.8"/>${[0, 1, 2, 3, 4].map((i) => `<g class="at" style="--at:${i + 1}"><rect x="${43.6 + (i % 2) * 0.6}" y="${36.2 - i * 1.3}" width="9" height="1.2" fill="#e9dcc0" stroke="#b9a37a" stroke-width="0.2"/><circle cx="${48 + (i % 2) * 0.6}" cy="${36.8 - i * 1.3}" r="0.35" fill="#c8102e"/></g>`).join('')}
      ${[0, 1, 2].map((i) => `<path d="M${53.6 + i * 0.1} ${35.2 + i * 0.7} h1.6 l-0.3 2.2 h-1z" fill="#d62828"/>`).join('')}`,
    // A comet goes by, and a ringed planet rises as the station comes around.
    space: () => `<g class="tc-planet"><ellipse cx="104" cy="13" rx="7.4" ry="1.6" fill="none" stroke="#e8cf9a" stroke-width="0.7" transform="rotate(-18 104 13)"/><circle cx="104" cy="13" r="3.6" fill="#d9a85a"/><path d="M100.6 12 h6.8 M100.8 14 h6.4" stroke="#b9853a" stroke-width="0.5"/><path d="M96.9 15.2 a7.4 1.6 -18 0 0 14.2 -4.4" fill="none" stroke="#e8cf9a" stroke-width="0.7"/></g>
      <g class="tc-comet"><path d="M0 0 l9 -3" stroke="#bfe6ff" stroke-width="0.5" stroke-linecap="round" opacity="0.7"/><circle r="0.7" fill="#fff"/></g>`,
    // A spider comes down for a look.
    haunted: () => `<path d="M136 0 L122 0 Q128 4 136 12z" fill="none" stroke="#cfc8e0" stroke-width="0.2" opacity="0.6"/><path d="M136 3 Q131 3 128 0 M136 7 Q129 6 125 0" stroke="#cfc8e0" stroke-width="0.2" fill="none" opacity="0.6"/>
      <g class="tc-spider"><line x1="60" y1="-30" x2="60" y2="8" stroke="#cfc8e0" stroke-width="0.15"/><circle cx="60" cy="9" r="1.2" fill="#15101c"/><circle cx="60" cy="10.4" r="0.7" fill="#15101c"/>${[-1, 1].map((d) => [0, 1, 2].map((k) => `<path d="M60 ${8.6 + k * 0.5} q${d * 1.6} ${-1 + k * 0.5} ${d * 2.4} ${0.6 + k * 0.6}" stroke="#15101c" stroke-width="0.25" fill="none"/>`).join('')).join('')}<circle cx="59.7" cy="10.5" r="0.15" fill="#ff3b3b"/><circle cx="60.3" cy="10.5" r="0.15" fill="#ff3b3b"/></g>`,
    // A diver swims the length of the tank.
    aquarium: () => `<g class="tc-diver"><ellipse cx="0" cy="0" rx="3.4" ry="1.1" fill="#16202e"/><circle cx="3.6" cy="-0.2" r="1.1" fill="#f3d2b3"/><rect x="3.3" y="-0.8" width="1.5" height="0.9" rx="0.3" fill="#7fd4ff" stroke="#ffd23f" stroke-width="0.2"/><rect x="-1.6" y="-2" width="3" height="1.1" rx="0.5" fill="#ffd23f"/><path class="tc-fin" d="M-3.2 0 l-2.6 -1.2 v2.4z" fill="#ff7a1e"/><path d="M1 0.6 l1.6 1.6" stroke="#16202e" stroke-width="0.6" stroke-linecap="round"/>${[0, 1, 2].map((k) => `<circle class="tc-bub" style="animation-delay:${-k * 0.6}s" cx="4.4" cy="-1.4" r="0.4" fill="none" stroke="#dff6ff" stroke-width="0.2"/>`).join('')}</g>`,
    // Night falls outside the window while the snow piles up on the sill.
    ski: () => `<rect class="tc-skinight" x="6" y="4" width="48" height="26" fill="#0a1030"/><g class="at" style="--at:3">${[[14, 8], [24, 6], [40, 9], [48, 6.4], [33, 12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.3" fill="#fff"/>`).join('')}</g>
      <path class="tc-sill" d="M6 30 q6 -4 12 -2.4 q6 -3 12 -1 q8 -3.6 12 -1.4 q6 -2 12 0 V30z" fill="#fbfdff"/>
      <rect x="6" y="4" width="48" height="26" fill="none" stroke="#3f2614" stroke-width="1.4"/><line x1="30" y1="4" x2="30" y2="30" stroke="#3f2614" stroke-width="1"/><line x1="6" y1="17" x2="54" y2="17" stroke="#3f2614" stroke-width="1"/>`,
    // The arrivals board counts down to the next train.
    subway: () => `<rect x="62" y="12" width="36" height="7.4" rx="0.5" fill="#0c0c0c" stroke="#3a3a3a" stroke-width="0.3"/><line x1="68" y1="9" x2="68" y2="12" stroke="#3a3a3a" stroke-width="0.4"/><line x1="92" y1="9" x2="92" y2="12" stroke="#3a3a3a" stroke-width="0.4"/>
      <circle cx="66.4" cy="15.7" r="2" fill="#e85d1c"/><text x="66.4" y="16.8" text-anchor="middle" ${T_FONT} font-size="2.8" fill="#fff">D</text><text x="70" y="15" font-family="Courier New, monospace" font-weight="700" font-size="2.3" fill="#ffb02e">DOWNTOWN</text>
      ${['5 MIN', '4 MIN', '3 MIN', '2 MIN', '1 MIN', 'NOW'].map((t, i) => `<text class="tc-eta e${i}" x="70" y="18" font-family="Courier New, monospace" font-weight="700" font-size="2.6" fill="${i === 5 ? '#ff4d3a' : '#ffd23f'}">${t}</text>`).join('')}`,
    // INSERT COIN, and a row of pixel critters marching across the wall.
    arcade: () => { const bug = (x, c, k) => `<g class="tc-bug" style="animation-delay:${-k * 0.25}s"><rect x="${x}" y="15.6" width="4" height="3.6" rx="0.4" fill="${c}"/><rect x="${x + 0.8}" y="16.4" width="0.7" height="0.9" fill="#120a24"/><rect x="${x + 2.5}" y="16.4" width="0.7" height="0.9" fill="#120a24"/><rect x="${x + 0.9}" y="18" width="2.2" height="0.5" fill="#120a24"/></g>`;
      return `<g class="tc-march">${[0, 1, 2, 3, 4].map((k) => bug(60 + k * 7, ['#ff2e88', '#2ee6ff', '#ffd23f', '#a3e635', '#a855f7'][k], k)).join('')}</g><text class="blink" x="80" y="24.4" text-anchor="middle" font-family="Courier New, monospace" font-weight="700" font-size="2.8" fill="#fff">INSERT COIN</text>`; },
    // The lava creeps a little farther down the mountain every round.
    volcano: () => `<path class="tc-lava" pathLength="1" d="M127 11 q-3 6 -7 9 q-5 4 -8 9 q-2 3 -6 4" stroke="#ff7a1e" stroke-width="1.6" fill="none" stroke-linecap="round"/><path class="tc-lava" pathLength="1" d="M127 11 q-3 6 -7 9 q-5 4 -8 9 q-2 3 -6 4" stroke="#ffd23f" stroke-width="0.5" fill="none" stroke-linecap="round"/>
      <path class="tc-lava" pathLength="1" d="M130 11 q4 5 7 11 q2 4 7 7" stroke="#ff7a1e" stroke-width="1.2" fill="none" stroke-linecap="round"/>`,
    // A banner across the street, and the pigeons that gather on it.
    block: () => `<path d="M30 6 q50 7 100 0" stroke="#222" stroke-width="0.3" fill="none"/><path d="M58 8.6 q22 2 44 0 v5 q-22 2 -44 0z" fill="#ffd23f"/><text x="80" y="13.2" text-anchor="middle" ${T_FONT} font-size="3.4" fill="#c8102e">BLOCK PARTY</text>
      ${[36, 42, 47, 112, 118, 124].map((x, i) => `<g class="at" style="--at:${i < 2 ? 1 : i}"><ellipse cx="${x}" cy="${6.2 + ((x - 80) ** 2) * -0.0014 + 2.2}" rx="1.3" ry="0.9" fill="#8a8f9c"/><circle cx="${x + 1}" cy="${5.4 + ((x - 80) ** 2) * -0.0014 + 2.2}" r="0.6" fill="#6d7280"/><path d="M${x + 1.5} ${5.5 + ((x - 80) ** 2) * -0.0014 + 2.2} l0.6 0.2" stroke="#e2a52b" stroke-width="0.3"/></g>`).join('')}`,
    // A rainbow grows across the hills.
    aero: () => ['#ff5d5d', '#ffb02e', '#ffe84a', '#6fdc6f', '#4fb4ff', '#9a7bff'].map((c, i) => `<path class="tc-bow" pathLength="1" d="M44 34 A36 ${30 - i * 1.2} 0 0 1 116 34" stroke="${c}" stroke-width="1.2" fill="none" opacity="0.75" transform="translate(0 ${i * 1.1})"/>`).join(''),
    // A dragon crosses the sky above the towers.
    castle: () => `<g class="tc-dragon"><path d="M0 0 q4 -2 8 0 q3 1.4 6 0.4 l3 -1.6 l-0.6 2.4 q-4 2.4 -8.4 1 q-4 -1.6 -8 -2.2z" fill="#1a1028"/><path class="tc-wing" d="M5 0 l-1.6 -6 l5 3.4 l1.2 -3 l1.6 5.6z" fill="#2a1a3a"/><path d="M0 0 l-2.4 -1 l0.4 1.4 l-2 0.6 l4 0.4z" fill="#1a1028"/><circle cx="-1.4" cy="-0.2" r="0.25" fill="#ffd23f"/></g>`,
    // More eyes open in the water every round.
    swamp: () => [[30, 36.4, 1], [44, 38.6, 2], [110, 36, 2], [121, 38.8, 3], [132, 36.6, 4], [38, 40, 5], [116, 40.4, 5]].map(([x, y, at]) => `<g class="at" style="--at:${at}"><path d="M${x - 2} ${y + 0.5} q2 -1.6 4 0" fill="#1c2a1c"/><circle class="tc-eye" style="animation-delay:${-x * 0.13}s" cx="${x - 0.9}" cy="${y - 0.1}" r="0.42" fill="#f2e94e"/><circle class="tc-eye" style="animation-delay:${-x * 0.13}s" cx="${x + 0.9}" cy="${y - 0.1}" r="0.42" fill="#f2e94e"/></g>`).join(''),
    // A crescent moon comes up over the water tower late in the night.
    rooftop: () => `<g class="tc-rtmoon"><circle cx="49" cy="4.6" r="2.6" fill="#fdf3c8"/><circle cx="50.2" cy="3.9" r="2.3" fill="#1e1442"/></g><g class="tc-rtmoon"><path class="ds-shoot" d="M0 0 l-7 2.4" stroke="#fff" stroke-width="0.4" stroke-linecap="round"/></g>`,
    // A news helicopter circles the harbor with its searchlight on.
    yacht: () => `<g class="tc-heli"><polygon points="0,1 -5,16 5,16" fill="#fff6c4" opacity="0.18"/><ellipse cx="0" cy="0" rx="2.4" ry="1.1" fill="#1a1a26"/><path d="M-2 0 h-3.4 M-5.4 -0.8 v1.6" stroke="#1a1a26" stroke-width="0.4"/><line class="tc-rotor" x1="-3" y1="-1.4" x2="3" y2="-1.4" stroke="#8a8fa0" stroke-width="0.3"/><circle class="blink" cx="0.6" cy="1" r="0.3" fill="#ff3b3b"/></g>`,
    // A blimp over the stadium.
    stadium: () => `<g class="tc-blimp"><ellipse cx="0" cy="0" rx="8" ry="2.6" fill="#e9e4da"/><ellipse cx="0" cy="-0.7" rx="7.2" ry="1.2" fill="#fff" opacity="0.3"/><path d="M-7.4 0 l-2.2 -2 v4z" fill="#c9c3b5"/><rect x="-1.6" y="2.3" width="3.2" height="1" rx="0.3" fill="#8f8a7a"/><text x="0" y="0.9" text-anchor="middle" ${T_FONT} font-size="2" fill="#fa4616">GO GATORS</text></g>`,
  };
  for (const [id, more] of Object.entries(TOUCH)) { const base = SCENES[id].art; SCENES[id].art = (r) => base(r) + more(r); }
  // A second, bigger layer for the venues that needed it most (venues-8.js).
  for (const [id, more] of Object.entries(window.CCMore || {})) { if (!SCENES[id]) continue; const base = SCENES[id].art; SCENES[id].art = (r) => base(r) + more(r); }
  // Venues redrawn from scratch (venues-8.js): these replace the old backdrop and its touches.
  const REDRAWN = Object.entries(window.CCArt || {}).filter(([id]) => SCENES[id]);
  // More venues live in their own files (venues-*.js, loaded before this one). Each registers
  // { scene: { name, clothes, beams, hello }, art(r, tools), vip, enter(api, p, at), kit(api) } under its id.
  const EXTRA = window.CCVenues || {};
  const ART_TOOLS = { stars, rays, ground, stringLights, pick, FLOOR_TRAP };
  for (const [id, art] of REDRAWN) SCENES[id].art = (r) => art(r, ART_TOOLS);
  for (const [id, v] of Object.entries(EXTRA)) {
    SCENES[id] = { ...v.scene, art: (r) => v.art(r, ART_TOOLS) };
    VIPS[id] = v.vip;
  }
  // How long a VIP entrance takes, so the page can hold the clock until the VIP is at the booth.
  const VIP_ENTRANCE_MS = 5600;
  // Vehicles that travel with the VIP, drawn under or around them.
  const VEHICLES = {
    bubble: '<i class="veh bubble"></i>',
    airboat: '<svg class="veh airboat" viewBox="0 0 56 30"><path class="wake" d="M0 26 Q10 16 20 24 Q14 20 6 28Z" fill="#cfe3d8"/><path d="M6 22 L50 21 Q54 21 53 24 L50 27 L8 27 Q4 26 6 22Z" fill="#9aa3a8"/><path d="M8 25 L50 24.4 L49.4 27 L9 27Z" fill="#6d767b"/><rect x="10" y="10" width="2" height="12" fill="#555"/><circle class="prop-fan" cx="11" cy="10" r="7" fill="none" stroke="#333" stroke-width="1.6" stroke-dasharray="4 3"/><rect x="34" y="14" width="1.4" height="8" fill="#555"/><rect x="31" y="13" width="8" height="1.4" fill="#555"/></svg>',
    throne: '<i class="veh throne"><b></b></i>',
    mower: '<svg class="veh mower" viewBox="0 0 40 20"><rect x="4" y="6" width="26" height="9" rx="3" fill="#2f8f3a"/><rect x="26" y="2" width="3" height="8" fill="#222"/><rect x="2" y="12" width="32" height="3" fill="#1f6b2a"/><circle cx="9" cy="16" r="3.4" fill="#222"/><circle cx="29" cy="16" r="3.4" fill="#222"/><circle class="puff" cx="1" cy="9" r="2" fill="#bbb"/></svg>',
    surf: '<svg class="veh surf" viewBox="0 0 60 30"><path class="wavecrest" d="M0 30 Q6 6 26 4 Q44 2 52 14 Q40 8 34 16 Q30 24 40 30Z" fill="#2b8fd9"/><path d="M8 26 Q20 20 34 22" stroke="#fff" stroke-width="2" fill="none"/><ellipse cx="30" cy="25" rx="16" ry="2.4" fill="#ffd166" stroke="#c8102e" stroke-width="0.8"/></svg>',
    scooter: '<svg class="veh scooter" viewBox="0 0 30 20"><rect x="4" y="15" width="20" height="2" fill="#c8102e"/><rect x="22" y="2" width="2" height="14" fill="#555"/><rect x="18" y="2" width="8" height="1.6" fill="#555"/><circle cx="6" cy="17.5" r="2.4" fill="#222"/><circle cx="23" cy="17.5" r="2.4" fill="#222"/></svg>',
    horse: '<svg class="veh horse" viewBox="0 0 50 34"><path d="M8 12 Q24 6 38 12 L44 4 Q48 2 48 8 L46 14 Q42 16 40 16 L38 20 Q24 24 10 20 Q4 18 4 14 L0 22 L2 12Z" fill="#7a4a22"/><path d="M42 4 Q38 2 36 8 L40 8Z" fill="#2a180c"/><circle cx="45" cy="7" r="0.8" fill="#111"/><g class="gallop"><rect x="10" y="19" width="3" height="14" fill="#5e3818"/><rect x="16" y="19" width="3" height="14" fill="#5e3818"/><rect x="30" y="19" width="3" height="14" fill="#5e3818"/><rect x="36" y="18" width="3" height="14" fill="#5e3818"/></g></svg>',
    platform: '<i class="veh platform"></i>',
    balloon: '<svg class="veh balloon" viewBox="0 0 40 60"><path d="M20 2 C4 2 2 18 8 28 C12 34 16 36 17 40 L23 40 C24 36 28 34 32 28 C38 18 36 2 20 2Z" fill="#ff7a1e"/><path d="M20 2 C14 2 12 18 15 28 C16 34 18 38 18.5 40 L21.5 40 C22 38 24 34 25 28 C28 18 26 2 20 2Z" fill="#ffd23f"/><path d="M17 40 L14 50 M23 40 L26 50" stroke="#5a3a20" stroke-width="0.6"/><rect x="13" y="49" width="14" height="9" rx="1" fill="#8b5a2b"/></svg>',
    skis: '<i class="veh skis"></i>',
    skates: '<i class="veh skates"></i>',
    jetski: '<svg class="veh jetski" viewBox="0 0 50 22"><path class="wake" d="M0 18 Q10 8 20 16 Q14 12 6 20Z" fill="#e6f4ff"/><path d="M8 14 L40 12 Q48 12 48 16 L44 19 L10 19 Q6 18 8 14Z" fill="#f4f1ea"/><path d="M10 17 L44 16.6 L43 19 L11 19Z" fill="#2e7dd8"/><rect x="26" y="6" width="2" height="7" fill="#333"/><rect x="23" y="5" width="8" height="1.6" rx="0.8" fill="#333"/><path d="M14 12 h10 v2 h-10z" fill="#111"/></svg>',
  };

  // ---- Where people stand. ----
  const edgeAt = (y) => 13.75 * (100 - y) / 58;
  function danceSpots(r) {
    const rows = [{ y: 54, n: 5 }, { y: 59, n: 6 }, { y: 64, n: 6 }, { y: 70, n: 7 }, { y: 76, n: 7 }, { y: 83, n: 8 }, { y: 91, n: 9 }];
    const out = [];
    rows.forEach(({ y, n }) => {
      const l = edgeAt(y) + 12, rt = 100 - l;
      for (let k = 0; k < n; k += 1) out.push({ x: l + (k + 0.5) * (rt - l) / n + (r() - 0.5) * 3.5, y: y + (r() - 0.5) * 2.4 });
    });
    return out.sort((a, b) => (Math.abs(a.x - 50) + (a.y - 57) * 0.7) - (Math.abs(b.x - 50) + (b.y - 57) * 0.7));
  }
  function sideSpots(r) {
    const out = [];
    for (let i = 0; i < 24; i += 1) {
      const y = 50 + (i % 12) * 3.9 + r() * 1.5;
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

  // quiet: no sound from this stage (the home screen's showreel uses it).
  // callouts: false hides the big banner text a venue shows on a reaction (the showreel turns it off).
  function create(root, { scene: sceneName, seed, quiet = false, callouts = true }) {
    const sceneId = sceneName === 'boat' ? 'pirate' : sceneName; // the boat became the pirate ship
    const scene = SCENES[sceneId] || SCENES.club;
    const r = rng(`${seed}:${sceneId}`);
    const timers = new Set();
    const intervals = new Set();
    let gone = false;
    const later = (fn, ms) => { if (gone) return 0; const t = setTimeout(() => { timers.delete(t); if (!gone) fn(); }, ms); timers.add(t); return t; };
    const every = (fn, ms) => { const t = setInterval(() => { if (!gone) fn(); }, ms); intervals.add(t); return t; };

    root.innerHTML = `<div class="venue scene-${sceneId in SCENES ? sceneId : 'club'}" role="img" aria-label="${scene.name} dance floor">
      <svg class="v-art" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${DEFS}${scene.art(r)}</svg>
      <div class="v-dim"></div>
      <div class="v-beams" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="v-glow"></div>
      <div class="v-people" aria-hidden="true"><div class="booth"><span class="deck"></span><span class="laptop"></span><span class="deck"></span><span class="booth-front"><i class="booth-logo"></i><i class="booth-leds"></i></span></div></div>
      <div class="v-over" aria-hidden="true"></div>
      <div class="v-fx" aria-hidden="true"></div>
    </div>`;
    const venue = root.firstElementChild;
    venue.style.setProperty('--b1', scene.beams[0]);
    venue.style.setProperty('--b2', scene.beams[1]);
    const layer = venue.querySelector('.v-people');
    const fx = venue.querySelector('.v-fx');
    const over = venue.querySelector('.v-over');

    function person({ clothes, skin, hair, extra = '' }) {
      const el = document.createElement('div');
      el.className = `p ${extra} v${Math.floor(r() * 5)}`;
      el.style.setProperty('--c', clothes);
      el.style.setProperty('--sk', skin);
      el.style.setProperty('--hr', hair);
      el.style.setProperty('--pt', pick(r, PANTS));
      el.style.setProperty('--dl', `${(-r() * 1).toFixed(2)}s`);
      el.style.setProperty('--hat', pick(r, scene.clothes));
      el.innerHTML = '<span class="pb"><i class="hd"></i><i class="ar al"></i><i class="ar arr"></i><i class="bd"></i><i class="lg"><i class="lgl"></i><i class="lgr"></i></i><i class="acc"></i></span><span class="bb"></span>';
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
    let energy = 50;
    // The crowd grows with the score: at 300 points a first wave of extra people comes in, and at 450 the
    // house is packed, with people dancing all over the venue.
    const GROWING_AT = 300;
    const PACKED_AT = 450;
    let crowdLevel = 0; // 0, 1 (300+) or 2 (450+)
    let grewShown = false;
    let packedShown = false;
    let extras = [];
    function setState(p, state) {
      p.el.classList.remove('dance', 'idle', 'walk', 'run', 'mad');
      p.el.classList.add(state);
      if (state === 'dance' && !p.el.className.includes('mv-')) setMove(p);
    }
    // Dance moves. The more hyped the room, the wilder the moves.
    const MOVES = {
      low: ['bounce', 'bounce', 'twist'],
      mid: ['bounce', 'charlie', 'disco', 'twist', 'running', 'robot', 'floss', 'sprinkler', 'roof', 'ymca', 'fistpump', 'lawnmower'],
      hype: ['charlie', 'disco', 'running', 'robot', 'pogo', 'pogo', 'floss', 'sprinkler', 'roof', 'headbang', 'spin', 'headspin', 'moonwalk', 'ymca', 'fistpump', 'fistpump', 'starjump', 'cancan', 'lawnmower'],
    };
    const ALL_MOVES = [...new Set([...MOVES.mid, ...MOVES.hype])].map((m) => `mv-${m}`);
    function setMove(p, level) {
      if (p.el.classList.contains('dj') || p.el.classList.contains('side') || p.el.classList.contains('surfer')) return;
      const pool = MOVES[level || (energy >= 75 ? 'hype' : energy >= 40 ? 'mid' : 'low')];
      p.el.classList.remove(...ALL_MOVES);
      const m = pool[Math.floor(Math.random() * pool.length)];
      if (m !== 'bounce') p.el.classList.add(`mv-${m}`);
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

    const reqs = new Map(); // request index -> person
    let riotAnims = [];
    let fxAnims = [];
    if (!calm()) {
      every(() => {
        if (document.hidden) return;
        const dancing = [...crowd, ...extras, ...reqs.values()].filter((c) => c.el.classList.contains('dance'));
        const switches = energy >= 90 ? 7 : energy >= 70 ? 5 : 3;
        for (let k = 0; k < switches && dancing.length; k += 1) setMove(dancing.splice(Math.floor(Math.random() * dancing.length), 1)[0]);
      }, 2600);
    }

    // The subway: a train rushes past every so often and blows everyone's hair back.
    if (sceneId === 'subway' && !calm()) {
      const pass = () => {
        venue.classList.add('train-pass');
        crowd.filter((c) => c.where !== 'gone').slice(0, 2).forEach((c) => say(c, pick(r, ['whoa!', '💨', 'woo!']), 1500));
        setTimeout(() => venue.classList.remove('train-pass'), 2300);
      };
      setTimeout(pass, 5000);
      every(pass, 17000);
    }


    // ---- Room extras: props, side characters and what each room does on a floor filler or a trainwreck. ----
    function prop(cls, x, y, html = '') {
      const el = document.createElement('div');
      el.className = `prop ${cls}`;
      el.style.left = `${x}%`;
      el.style.top = `${y}%`;
      el.style.setProperty('--s', scaleAt(y));
      el.style.zIndex = String(Math.round(y * 10));
      el.innerHTML = html;
      layer.appendChild(el);
      return el;
    }
    function overlay(cls, html = '') {
      const el = document.createElement('div');
      el.className = cls;
      el.innerHTML = html;
      // Without callouts, text pop-ups (the vaporwave blue screen, the aero error box) stay off screen.
      if (!callouts && el.textContent.replace(/\s+/g, '').length > 2) return el;
      over.appendChild(el);
      return el;
    }
    function callout(text, x, y, ms = 2200) {
      if (!callouts) return;
      const el = document.createElement('span');
      el.className = 'callout';
      el.textContent = text;
      el.style.left = `${x}%`;
      el.style.top = `${y}%`;
      fx.appendChild(el);
      later(() => el.remove(), ms);
    }
    function extra(cls, x, y, { clothes, state = 'idle' } = {}) {
      const p = person({ clothes: clothes || pick(r, scene.clothes), skin: pick(r, SKIN), hair: pick(r, HAIR), extra: `side ${cls}` });
      place(p, x, y);
      setState(p, state);
      return p;
    }
    function fireworks(n = 5) {
      const cols = ['#ffd23f', '#ff4d6d', '#7ad7ff', '#a3e635', '#ff9f1c', '#fff'];
      for (let k = 0; k < n; k += 1) {
        later(() => {
          const x = 12 + r() * 76, y = 6 + r() * 20, c = pick(r, cols);
          for (let j = 0; j < 20; j += 1) {
            const d = document.createElement('i');
            d.className = 'spark-dot';
            d.style.color = c;
            d.style.background = c;
            d.style.left = `${x}%`;
            d.style.top = `${y}%`;
            fx.appendChild(d);
            const a = (j / 20) * Math.PI * 2, dist = 7 + r() * 3;
            d.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * dist}cqw, ${Math.sin(a) * dist}cqw) scale(0.4)`, opacity: 0 }], { duration: 1300, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' }).onfinish = () => d.remove();
          }
          burst('✨', x, y);
        }, k * 420);
      }
    }
    function drones() {
      const n = 34;
      for (let k = 0; k < n; k += 1) {
        const t = (k / n) * Math.PI * 2;
        const hx = 50 + 16 * Math.pow(Math.sin(t), 3) * 0.9;
        const hy = 15 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.75;
        const sx = 10 + r() * 80, sy = 4 + r() * 26;
        const d = document.createElement('i');
        d.className = 'drone';
        fx.appendChild(d);
        d.animate([
          { left: `${sx}%`, top: `${sy}%`, opacity: 0 },
          { left: `${sx}%`, top: `${sy}%`, opacity: 1, offset: 0.12 },
          { left: `${hx}%`, top: `${hy}%`, opacity: 1, offset: 0.45 },
          { left: `${hx}%`, top: `${hy}%`, opacity: 1, offset: 0.85 },
          { left: `${hx}%`, top: `${hy - 4}%`, opacity: 0 },
        ], { duration: 5200, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => d.remove();
      }
    }
    function beachBalls() {
      for (let k = 0; k < 4; k += 1) {
        const b = document.createElement('i');
        b.className = 'beachball';
        fx.appendChild(b);
        const x0 = 15 + r() * 20, x1 = 65 + r() * 20;
        const hops = [0, 1, 2, 3, 4].map((h) => ({ left: `${x0 + ((x1 - x0) * h) / 4}%`, top: `${h % 2 ? 44 + r() * 6 : 58 + r() * 8}%`, transform: `translate(-50%,-50%) rotate(${h * 160}deg)` }));
        if (k % 2) hops.reverse();
        b.animate(hops, { duration: 3200, delay: k * 300, easing: 'ease-in-out', fill: 'both' }).onfinish = () => b.remove();
      }
    }
    function batSwarm() {
      for (let k = 0; k < 16; k += 1) {
        const b = document.createElement('span');
        b.className = 'swarm';
        b.textContent = '🦇';
        fx.appendChild(b);
        const y = 8 + r() * 40;
        b.animate([{ left: '18%', top: '14%', transform: 'scale(0.4)' }, { left: `${40 + r() * 20}%`, top: `${y}%`, transform: 'scale(1.1)', offset: 0.5 }, { left: `${r() > 0.5 ? 110 : -10}%`, top: `${y - 10 + r() * 20}%`, transform: 'scale(0.8)' }], { duration: 1400 + r() * 600, delay: k * 50, easing: 'ease-in', fill: 'both' }).onfinish = () => b.remove();
      }
    }
    // Skeletons climb out of the dance floor, dance, then sink back down.
    function skeletons() {
      [{ x: 30, y: 70 }, { x: 70, y: 70 }, { x: 50, y: 88 }].forEach((spot, k) => {
        const sk = person({ clothes: '#f4f4f0', skin: '#f4f4f0', hair: '#f4f4f0', extra: 'skeleton rise' });
        place(sk, spot.x, spot.y);
        setState(sk, 'dance');
        later(() => say(sk, pick(r, ['💀', 'rattle!', '🦴']), 1500), 500 + k * 200);
        later(() => { sk.el.classList.add('sink'); }, 5200);
        later(() => sk.el.remove(), 6200);
      });
    }
    function surfer() {
      const sf = person({ clothes: pick(r, scene.clothes), skin: pick(r, SKIN), hair: pick(r, HAIR), extra: 'surfer' });
      place(sf, 18, 62);
      sf.el.style.zIndex = '990';
      say(sf, 'WOOOO!', 2600);
      sf.el.animate([{ left: '18%', top: '62%' }, { left: '50%', top: '58%' }, { left: '84%', top: '62%' }], { duration: 3400, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => sf.el.remove();
    }

    // Gold coins on a pirate ship, cash on the yacht.
    function rain(kind, n) {
      if (calm()) return;
      for (let k = 0; k < n; k += 1) {
        const c = document.createElement('i');
        c.className = kind;
        c.style.left = `${r() * 100}%`;
        fx.appendChild(c);
        c.animate([
          { transform: 'translateY(-10%) rotateY(0deg) rotate(0deg)', top: '-5%' },
          { transform: `translateX(${(r() - 0.5) * 80}px) rotateY(${720 + r() * 720}deg) rotate(${(r() - 0.5) * 120}deg)`, top: '104%' },
        ], { duration: 1900 + r() * 1500, delay: r() * 700, easing: 'cubic-bezier(.3,.5,.6,1)', fill: 'both' }).onfinish = () => c.remove();
      }
    }
    function cannons(guns) {
      [0, 1, 0, 1].forEach((g, k) => later(() => {
        const gun = guns[g];
        gun.classList.remove('fire'); void gun.offsetWidth; gun.classList.add('fire');
        const x = g ? 93 : 7;
        burst('💥', x, 44);
        const puff = document.createElement('i');
        puff.className = 'cpuff';
        puff.style.left = `${x}%`;
        puff.style.top = '43%';
        fx.appendChild(puff);
        later(() => puff.remove(), 1600);
        callout('BOOM!', g ? 88 : 12, 30, 900);
      }, 150 + k * 520));
    }
    // The kraken rises behind the stern, slams the deck and grabs the DJ.
    function kraken() {
      venue.classList.add('kraken');
      later(() => callout('KRAKEN!!', 50, 6, 2600), 400);
      ['l', 'r'].forEach((side, k) => {
        const el = document.createElement('div');
        el.className = `ftent ${side}`;
        el.innerHTML = `<svg viewBox="-12 -62 24 64" preserveAspectRatio="xMidYMax meet">${tentacle(60, 9, 5, 0.4 + k)}</svg>`;
        el.style.animationDelay = `${0.7 + k * 0.25}s`;
        fx.appendChild(el);
        later(() => { venue.classList.remove('quake'); void venue.offsetWidth; venue.classList.add('quake'); burst('💥', side === 'l' ? 26 : 74, 80); }, 1920 + k * 250);
      });
      const grab = document.createElement('div');
      grab.className = 'grab';
      grab.innerHTML = `<svg viewBox="-10 0 20 64" preserveAspectRatio="xMidYMin meet"><g transform="rotate(180)">${tentacle(62, 10, 3, 2.2)}</g></svg>`;
      grab.style.animationDelay = '1.3s';
      fx.appendChild(grab);
      later(() => {
        say(dj, 'HELP!!', 2200);
        fxAnims.push(dj.el.querySelector('.pb').animate([
          { transform: 'none' }, { transform: 'none', offset: 0.45 },
          { transform: 'translateY(-7.4cqw) rotate(-10deg)', offset: 0.6 }, { transform: 'translateY(-7.4cqw) rotate(10deg)', offset: 0.66 },
          { transform: 'translateY(-7.4cqw) rotate(-8deg)', offset: 0.72 }, { transform: 'translateY(-7.4cqw) rotate(6deg)', offset: 0.8 },
          { transform: 'translateY(0)', offset: 0.88 }, { transform: 'translateY(-1.4cqw)', offset: 0.93 }, { transform: 'none' },
        ], { duration: 3400, easing: 'ease-in-out' }));
      }, 1300);
      later(() => { dj.el.classList.add('stained'); venue.classList.remove('kraken'); }, 4600);
    }
    // The megalodon breaches right behind the booth, takes a bite out of the yacht and drenches everyone.
    function megalodon() {
      venue.classList.add('meg-up');
      later(() => callout('MEGALODON!!', 50, 4, 2600), 500);
      later(() => say(dj, 'AAAAH!', 1200), 1100);
      later(() => {
        venue.classList.add('meg-chomp', 'bitten');
        venue.classList.remove('quake'); void venue.offsetWidth; venue.classList.add('quake');
        fxAnims.push(dj.el.querySelector('.pb').animate([
          { transform: 'none' }, { transform: 'translateY(85%)', offset: 0.12 }, { transform: 'translateY(85%)', offset: 0.75 }, { transform: 'translateY(-20%)', offset: 0.88 }, { transform: 'none' },
        ], { duration: 2400, easing: 'ease-in-out' }));
      }, 1700);
      later(() => { venue.classList.remove('meg-up'); }, 2500);
      later(() => {
        venue.classList.remove('meg-chomp');
        const drench = document.createElement('i');
        drench.className = 'drench';
        fx.appendChild(drench);
        for (let k = 0; k < 46; k += 1) {
          const d = document.createElement('i');
          d.className = 'drop';
          fx.appendChild(d);
          const x0 = 38 + r() * 24, x1 = x0 + (r() - 0.5) * 110;
          d.animate([
            { left: `${x0}%`, top: '34%', transform: 'scale(0.6)' },
            { left: `${(x0 + x1) / 2}%`, top: `${2 + r() * 14}%`, transform: 'scale(1.2)', offset: 0.4 },
            { left: `${x1}%`, top: `${70 + r() * 40}%`, transform: 'scale(0.8)' },
          ], { duration: 1300 + r() * 600, delay: r() * 200, easing: 'cubic-bezier(.2,.6,.6,1)', fill: 'both' }).onfinish = () => d.remove();
        }
        dj.el.classList.add('stained');
        say(dj, '…', 1600);
      }, 2900);
    }

    // Something that crosses the floor once: a loose pig, a tumbleweed.
    function across(cls, html, top, ms, { delay = 0, rtl = false } = {}) {
      if (calm()) return;
      const el = document.createElement('i');
      el.className = `runner ${cls}`;
      el.innerHTML = html;
      el.style.top = `${top}%`;
      fx.appendChild(el);
      el.animate([{ left: rtl ? '108%' : '-10%' }, { left: rtl ? '-10%' : '108%' }], { duration: ms, delay, easing: 'linear', fill: 'both' }).onfinish = () => el.remove();
    }
    // Something that sweeps over the whole room once: a dust storm, a rogue wave.
    function sweep(cls, frames, ms) {
      if (calm()) return null;
      const el = overlay(`${cls} tmp`);
      fxAnims.push(el.animate(frames, { duration: ms, easing: 'ease-in-out', fill: 'both' }));
      later(() => el.remove(), ms + 100);
      return el;
    }
    const kits = {
      block() {
        prop('hydrant', 8, 66, '<i class="cap"></i><i class="spray"></i><i class="geyser"></i>');
      },
      backyard() {
        prop('grill', 86, 52, '<i class="smoke1"></i><i class="smoke2"></i>');
        const dad = extra('griller', 91.5, 52, { clothes: '#3d8bd9' });
        prop('dog', 50, 97, '<span class="dogrun"><span class="dogb"><i class="leg l1"></i><i class="leg l2"></i></span></span>');
        overlay('sprink l'); overlay('sprink r');
        return { wreck() { say(dad, 'HEY!', 1800); } };
      },
      // Rooftop: a floor filler lights up the whole skyline (searchlights go wild, the billboard reads ON FIRE);
      // a trainwreck shorts out the sign and the city turns its lights off on you, floor by floor.
      rooftop() {
        // The night goes on: each round the sun sinks lower, the sky darkens and more windows switch on.
        const wins = [...venue.querySelectorAll('.v-art .rw')].map((w) => [w, Number(w.style.getPropertyValue('--t')) || 0]);
        function dusk(level) {
          const k = Math.max(0, Math.min(5, level)) / 5;
          venue.style.setProperty('--dusk', k.toFixed(2));
          const lit = 0.32 + k * 0.68;
          wins.forEach(([w, t]) => w.classList.toggle('off', t > lit));
        }
        dusk(0);
        return {
          arrive(i, { encore }) { dusk(encore ? 5 : i); },
          sync(picks) { dusk(picks.filter((pk) => pk && pk.verdict).length); },
          yells: ['BOOO!', 'WRONG ROOF!', 'NOISE COMPLAINT!', 'CUT IT!'],
          cheers: ["LET'S GOOO!", '🍾', 'ROOFTOP!!', 'THE CITY HEARD THAT!'],
          filler() {
            venue.classList.add('rt-lit');
            later(() => venue.classList.remove('rt-lit'), 4600);
            fireworks(6);
            later(() => burst('🍾', 84, 41), 300);
            later(() => callout('🏙️ THE WHOLE CITY HEARD THAT 🏙️', 50, 9, 2400), 500);
          },
          wreck() {
            venue.classList.add('rt-out');
            later(() => venue.classList.remove('rt-out'), 5200);
            later(() => burst('⚡', 67.5, 16), 250);
            for (let k = 0; k < 4; k += 1) later(() => burst('🐦', 30 + r() * 40, 20 + r() * 8), 500 + k * 160);
          },
        };
      },
      // Aero lagoon: glossy bubbles rise off the floor on a floor filler; a trainwreck pops up an error box.
      aero() {
        function bubbleUp(n) {
          if (calm()) return;
          for (let k = 0; k < n; k += 1) {
            const b = document.createElement('i');
            b.className = 'gbub';
            const size = 1.4 + r() * 3.2;
            b.style.width = `${size}cqw`;
            b.style.height = `${size}cqw`;
            b.style.left = `${4 + r() * 92}%`;
            fx.appendChild(b);
            b.animate([
              { top: '104%', transform: 'translateX(0) scale(0.6)', opacity: 0 },
              { opacity: 1, offset: 0.12 },
              { top: `${-8 + r() * 30}%`, transform: `translateX(${(r() - 0.5) * 60}px) scale(1)`, opacity: 0.85 },
            ], { duration: 2600 + r() * 2200, delay: r() * 900, easing: 'ease-out', fill: 'both' }).onfinish = () => b.remove();
          }
        }
        return {
          cheers: ['SO SHINY!', '✨', 'WOW!', '🫧', 'CRYSTAL CLEAR!'],
          filler() { bubbleUp(36); later(() => callout('✨ CRYSTAL CLEAR ✨', 50, 12, 2200), 500); },
          wreck() {
            const box = overlay('aero-error tmp', '<b>Crowd Control</b><p>The crowd has stopped responding.</p><span>OK</span>');
            snd('glass', true);
            later(() => box.remove(), 3400);
          },
        };
      },
      // The king's castle: heralds blow trumpets for a floor filler; a trainwreck slams the gate and the
      // knights call for the dungeon while tomatoes fly.
      castle() {
        const knights = [extra('knight crossed', 9, 52, { clothes: '#8b1a1a' }), extra('knight crossed', 91, 52, { clothes: '#8b1a1a' })];
        return {
          yells: ['BOO!', 'TO THE DUNGEON!', 'OFF WITH HIS HEAD!', 'HERETIC!'],
          cheers: ['HUZZAH!', 'LONG LIVE THE KING!', '👑', 'HEAR HEAR!'],
          filler() {
            for (let k = 0; k < 4; k += 1) later(() => burst('🎺', k % 2 ? 76 : 24, 22 + (k % 2) * 3), k * 260);
            later(() => callout('HUZZAH!', 50, 10, 2000), 400);
            later(() => rain('coin', 40), 600);
          },
          wreck() {
            venue.classList.add('gate-down');
            later(() => venue.classList.remove('gate-down'), 6000);
            later(() => { say(knights[0], 'SEIZE HIM!', 2200); say(knights[1], 'TO THE DUNGEON!', 2200); }, 500);
            for (let k = 0; k < 6; k += 1) later(() => burst('🍅', 42 + r() * 16, 38 + r() * 8), 900 + k * 180);
          },
        };
      },
      // The bayou: a floor filler sets the fireflies swirling and throws beads; a trainwreck brings the
      // big gator lunging out of the water.
      swamp() {
        return {
          yells: ['GATOR BAIT!', 'BOOO!', 'GET OUTTA DA BAYOU!', 'AWW NAH!'],
          cheers: ['AYYYE!', "ÇA C'EST BON!", '🐊', 'YEAUX!'],
          filler() {
            venue.classList.add('fly-swarm');
            later(() => venue.classList.remove('fly-swarm'), 3600);
            later(() => callout('LAISSEZ LES BONS TEMPS ROULER!', 50, 10, 2400), 400);
            later(() => rain('bead', 30), 600);
          },
          wreck() {
            venue.classList.add('gator-up');
            [700, 1300].forEach((t) => { later(() => venue.classList.add('gator-chomp'), t); later(() => venue.classList.remove('gator-chomp'), t + 300); });
            later(() => venue.classList.remove('gator-up'), 3800);
          },
        };
      },
      stadium() {
        const ref = extra('ref crossed', 90, 52, { clothes: '#111' });
        // Four jets in a diamond fly over the stands, trailing smoke.
        const JET = '<svg viewBox="0 0 60 24" aria-hidden="true"><path d="M22 10.6 L36 10.4 L24 1.5 L19 1.5 Z M22 13.4 L36 13.6 L24 22.5 L19 22.5 Z" fill="#6f788c"/><path d="M4 11 L12 10.8 L6 5 L3 5 Z M4 13 L12 13.2 L6 19 L3 19 Z" fill="#6f788c"/><path d="M3 10.4 L40 9.8 Q54 10.4 59 12 Q54 13.6 40 14.2 L3 13.6 Z" fill="#9aa3b5"/><path d="M42 10.4 Q48 10.4 51 11.5 L42 11.8 Z" fill="#cfe6ff"/><circle cx="2" cy="12" r="1.8" fill="#ff9f43"/></svg>';
        let flown = false;
        function flyover() {
          const el = overlay('flyover tmp', ['lead', 'left', 'right', 'slot'].map((k) => `<i class="jet ${k}">${JET}</i>`).join(''));
          snd('jets');
          later(() => callout('FLYOVER!', 24, 30, 2000), 900);
          later(() => el.remove(), 4400);
        }
        return {
          // A flyover to start the set.
          arrive(i, { encore }) { if (i === 0 && !encore && !flown) { flown = true; later(flyover, 700); } },
          filler({ vip } = {}) {
            fireworks(6);
            venue.classList.add('wave');
            later(() => venue.classList.remove('wave'), 3600);
            // The coach's song gets a second flyover.
            if (vip) later(flyover, 900);
          },
          wreck() {
            later(() => { say(ref, 'FLAG! 🟨', 2600); callout('FLAG ON THE PLAY!', 50, 12, 2600); }, 400);
          },
        };
      },
      club() {
        overlay('lasers', '<i></i><i></i><i></i><i></i><i></i><i></i>');
        overlay('fog');
        overlay('co2 l'); overlay('co2 r');
        const bouncer = extra('bouncer crossed', 92, 50, { clothes: '#111' });
        return { wreck() { later(() => say(bouncer, "YOU'RE DONE.", 2200), 600); } };
      },
      // Beach: dolphins, fireworks and beach balls for a floor filler; a rogue wave for a trainwreck.
      beach() {
        return {
          yells: ['BOOO!', 'SHARK BAIT!', 'KOOK!', 'GO HOME, BARNEY!'],
          cheers: ["SURF'S UP!", '🌊', 'COWABUNGA!', '🤙'],
          filler() { beachBalls(); fireworks(4); later(() => callout("🌊 SURF'S UP! 🌊", 50, 9, 2400), 400); },
          wreck() {
            later(() => callout('🌊 ROGUE WAVE! 🌊', 50, 9, 2600), 300);
            later(() => sweep('bc-tsu', [{ height: '0%' }, { height: '78%', offset: 0.45 }, { height: '78%', offset: 0.6 }, { height: '0%' }], 4200), 700);
            later(() => { burst('🦀', 50, 40); burst('🌿', 38, 62); burst('🌿', 64, 74); burst('🐚', 30, 84); }, 4300);
          },
        };
      },
      gym() {
        const mascot = extra('mascot', 13, 90, { clothes: '#c8102e', state: 'dance' });
        const teacher = extra('teacher crossed', 90, 52, { clothes: '#6b6b6b' });
        return {
          wreck() {
            later(() => say(teacher, 'DETENTION!', 2600), 500);
            move(mascot, -8, 88, { run: true, speed: 50, then: 'idle' });
            later(() => move(mascot, 13, 90, { then: 'dance' }), 6200);
          },
        };
      },
      // Barn: hay and fireworks over the field for a floor filler; a trainwreck lets the pigs out,
      // drops a bale from the loft and sends the owl off the beam.
      barn() {
        prop('chick c1', 30, 94, '<span class="chickw"><i></i></span>');
        prop('chick c2', 72, 92, '<span class="chickw"><i></i></span>');
        prop('chick c3', 14, 76, '<span class="chickw"><i></i></span>');
        return {
          yells: ['BOO!', 'GIT!', 'WELL I NEVER!', 'HOGWASH!'],
          cheers: ['YEEHAW!', '🤠', 'YEE-HAW!', 'SWING YER PARTNER!'],
          filler() { rain('hay', 40); fireworks(3); later(() => callout('🤠 YEEHAW! 🤠', 50, 9, 2200), 400); },
          wreck() {
            later(() => callout('MOO!', 12, 10), 300);
            later(() => callout('NEIGH!', 88, 10), 700);
            later(() => callout('🐖 THE PIGS ARE LOOSE 🐖', 50, 9, 2600), 1100);
            for (let k = 0; k < 5; k += 1) across('pig', '<b></b>', 56 + k * 8, 1700 + r() * 700, { delay: 900 + k * 260, rtl: k % 2 === 1 });
          },
        };
      },
      // Warehouse: a floor filler turns the sign to LOUDER and fires the lasers; a trainwreck trips the
      // breaker, and then the police lights fill the windows.
      warehouse() {
        overlay('fog'); overlay('strobe'); overlay('wh-dark');
        overlay('wh-lasers', '<i></i><i></i><i></i><i></i><i></i><i></i>');
        return {
          yells: ['BOOO!', 'CUT THE POWER!', 'WHO BOOKED THIS?', 'NARC!'],
          cheers: ['LOUDER!', '🔊', 'ALL NIGHT!', 'ONE MORE TUNE!'],
          filler() { later(() => callout('🔊 THE WALLS ARE SHAKING 🔊', 50, 9, 2400), 400); later(() => { burst('💨', 32, 46); burst('💨', 68, 46); }, 200); },
          wreck() {
            venue.classList.add('wh-bust');
            later(() => venue.classList.remove('wh-bust'), 5600);
            burst('⚡', 3, 22);
            later(() => callout("🚨 POLICE! PARTY'S OVER 🚨", 50, 9, 3000), 900);
          },
        };
      },
      pirate() {
        const guns = [prop('cannon l', 14, 47.5, '<i class="barrel"></i><i class="cw"></i>'), prop('cannon r', 86, 47.5, '<i class="barrel"></i><i class="cw"></i>')];
        return {
          mob: false,
          yells: ['WALK THE PLANK!', 'MUTINY!', 'ARRR!', 'OVERBOARD!'],
          cheers: ['ARRR!', 'YO HO!', '🏴‍☠️', 'AHOY!'],
          filler() { cannons(guns); later(() => rain('coin', 46), 500); later(() => callout('SQUAWK! BANGER!', 14, 14, 2000), 1400); },
          // On a trainwreck, people run to the railing and jump overboard while the kraken attacks.
          flee(c, k) {
            const x = Math.max(8, Math.min(92, c.x + (r() - 0.5) * 20)), y = 45.5;
            const delay = 80 + k * 70;
            move(c, x, y, { run: true, speed: 60, delay, then: 'idle' });
            const t = delay + (Math.hypot(x - c.x, (y - c.y) * 0.625) / 60) * 1000;
            later(() => {
              const pb = c.el.querySelector('.pb');
              pb.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-120%) rotate(-20deg)', opacity: 1, offset: 0.5 }, { transform: 'translateY(-40%) rotate(-40deg) scale(0.6)', opacity: 0 }], { duration: 700, easing: 'ease-out' }).onfinish = () => {
                const out = exitFor(c.x); place(c, out.x, out.y);
              };
              later(() => burst('💦', x, 40), 450);
            }, t + 100);
            return exitFor(x);
          },
          wreck() { kraken(); },
        };
      },
      yacht() {
        // Things out on the water sit behind the deck and the people: a rival party boat, dolphins, the Coast Guard.
        const back = document.createElement('div');
        back.className = 'v-back';
        venue.querySelector('.v-art').after(back);
        const guests = ['#ff6f91', '#ffd166', '#7ad7ff', '#f4f1ea', '#a3e635', '#ff9f1c'];
        const rival = document.createElement('div');
        rival.className = 'rival';
        rival.innerHTML = `<svg viewBox="0 0 60 22" aria-hidden="true">
          <path d="M8 13 L5 9 H18 L22 5 H44 L48 9 H57 L52 17 H12 Z" fill="#f4f1ea"/><path d="M10 15 H53 L52 17 H12 Z" fill="#c8102e"/>
          <rect x="24" y="6" width="18" height="3" rx="0.6" fill="#1d2b53"/>
          <path d="M6 9 Q31 5 57 9" stroke="#333" stroke-width="0.25" fill="none"/>${[...Array(9)].map((_, i) => `<circle class="bulb" style="animation-delay:${-i * 0.3}s" cx="${8 + i * 6}" cy="${8.4 - Math.sin((i / 8) * Math.PI) * 1.4}" r="0.55" fill="#fff6c4"/>`).join('')}
          ${[0, 1, 2, 3, 4, 5].map((i) => `<g class="rg" style="animation-delay:${-i * 0.17}s"><rect x="${11 + i * 6.6}" y="${i % 2 ? 5.6 : 6.2}" width="2.2" height="3.4" rx="0.8" fill="${guests[i]}"/><circle cx="${12.1 + i * 6.6}" cy="${i % 2 ? 4.8 : 5.4}" r="1" fill="#e8b48e"/></g>`).join('')}
          <path class="rwake" d="M54 17 q4 -1 6 1 q-3 0 -6 0z M50 18 q6 -1 10 1" stroke="#e6f4ff" stroke-width="0.4" fill="#e6f4ff" opacity="0.8"/></svg>`;
        back.appendChild(rival);
        const DRIFT = 42000;
        let driftAnim = null;
        if (!calm()) {
          driftAnim = rival.animate([{ left: '108%' }, { left: '-32%' }], { duration: DRIFT, iterations: Infinity });
          driftAnim.currentTime = r() * DRIFT;
        } else rival.style.left = '66%';
        const rivalLeft = () => (driftAnim ? 108 - 140 * ((driftAnim.currentTime % DRIFT) / DRIFT) : 66);
        // Brings the rival boat into view if it has drifted off, then calls back with where it is.
        function rivalInView(then) {
          if (!driftAnim) { then(rivalLeft()); return; }
          const x = rivalLeft();
          if (x > 12 && x < 78) { then(x); return; }
          driftAnim.currentTime = ((108 - 104) / 140) * DRIFT;
          driftAnim.playbackRate = 9;
          later(() => { driftAnim.playbackRate = 1; then(rivalLeft()); }, 1300);
        }

        // The champagne tower: a level for every good pick, so a hot streak builds it tall. A trainwreck knocks it down.
        const row = (n, y) => [...Array(n)].map((_, i) => { const x = 15 - (n - 1) * 2.6 + i * 5.2; return `<g><path d="M${x - 2.3} ${y - 3.6} q2.3 2.6 4.6 0z" fill="#f6d36b"/><path d="M${x - 2.4} ${y - 3.7} h4.8" stroke="#f4f6fa" stroke-width="0.35"/><line x1="${x}" y1="${y - 2.4}" x2="${x}" y2="${y - 0.3}" stroke="#e6ecf2" stroke-width="0.4"/><line x1="${x - 1}" y1="${y - 0.2}" x2="${x + 1}" y2="${y - 0.2}" stroke="#e6ecf2" stroke-width="0.4"/></g>`; }).join('');
        const tower = prop('ctower', 80, 52, `<svg viewBox="0 0 30 42" aria-hidden="true">
          <rect x="3" y="38" width="24" height="1.4" rx="0.4" fill="#e6ecf2"/><rect x="5" y="39.4" width="1" height="2.6" fill="#c9d3de"/><rect x="24" y="39.4" width="1" height="2.6" fill="#c9d3de"/>
          <g class="lvl l1">${row(5, 38)}</g><g class="lvl l2">${row(4, 33.6)}</g><g class="lvl l3">${row(3, 29.2)}</g><g class="lvl l4">${row(2, 24.8)}</g><g class="lvl l5">${row(1, 20.4)}</g>
          <g class="lvl l6"><g transform="rotate(-38 15 10)"><rect x="13.4" y="2" width="3.2" height="9" rx="1" fill="#1f4a2a"/><rect x="14.2" y="-0.6" width="1.6" height="3" fill="#1f4a2a"/><rect x="13.4" y="5" width="3.2" height="2.4" fill="#f4f1ea"/></g><path class="pour" d="M19.6 9.6 q-1 3 -4.4 6.4" stroke="#f6d36b" stroke-width="0.7" fill="none"/></g>
        </svg>`);
        let level = 0;
        function setLevel(n, { show = true } = {}) {
          const grew = n > level;
          level = Math.max(0, Math.min(6, n));
          for (let k = 1; k <= 6; k += 1) tower.classList.toggle(`lv-${k}`, level >= k);
          if (grew && show && !calm()) { burst('✨', 80, 40 - level * 2.2); snd('glass', false); }
        }
        function topple() {
          if (calm() || level === 0) { setLevel(0); return; }
          level = 0;
          tower.classList.add('topple');
          // Cleared when the fall ends (an event, so a new request can't leave it half-fallen).
          tower.querySelector('svg').addEventListener('animationend', () => { tower.classList.remove('topple'); if (level === 0) setLevel(0); }, { once: true });
          snd('glass', true);
          later(() => { callout('CRASH!', 80, 30, 1400); burst('🥂', 78, 48); burst('💥', 83, 46); }, 350);
        }

        // The hot tub: people splash on big moments and climb out when the music dies.
        const heads = [['#e8b48e', '#1b1410'], ['#a86b43', '#151515'], ['#f6dcc6', '#e2c071'], ['#c98d62', '#3a2516']];
        const tub = prop('tub', 17, 57, `<svg viewBox="0 0 40 18" aria-hidden="true">
          <ellipse cx="20" cy="10" rx="19.5" ry="7.6" fill="#e8e1d4"/><ellipse cx="20" cy="9.4" rx="16.6" ry="5.6" fill="#38b6e8"/>
          ${heads.map(([sk, hr], k) => `<g class="th" style="animation-delay:${-k * 0.4}s"><circle cx="${9 + k * 7.4}" cy="${8.4 + (k % 2) * 1.4}" r="2" fill="${sk}"/><path d="M${7 + k * 7.4} ${7.8 + (k % 2) * 1.4} a2 2 0 0 1 4 0z" fill="${hr}"/></g>`).join('')}
          <ellipse cx="20" cy="11.6" rx="16.6" ry="3.2" fill="#38b6e8" opacity="0.92"/>
          ${[...Array(7)].map((_, k) => `<circle class="bub" style="animation-delay:${(-k * 0.37).toFixed(2)}s" cx="${7 + k * 4.4}" cy="11.4" r="0.6" fill="#e6f7ff"/>`).join('')}
          <g class="drops">${[...Array(8)].map((_, k) => `<circle cx="${8 + k * 3.4}" cy="7" r="0.7" fill="#9fdcff" style="--dx:${(k - 3.5) * 1.6}px"/>`).join('')}</g>
        </svg>`);
        function splash() { tub.classList.remove('splash'); void tub.offsetWidth; tub.classList.add('splash'); later(() => tub.classList.remove('splash'), 1600); }

        // The captain, up by the bridge. He blasts the horn on a floor filler.
        const captain = extra('captain', 84.5, 46.5, { clothes: '#f4f1ea' });
        function hornBlast() {
          snd('horn');
          say(captain, 'HOOOONK! 📯', 1800);
        }

        // Dolphins leap out of the water on a floor filler. On a bad pick the megalodon's fin chases them off.
        const DOLPHIN = '<svg viewBox="0 0 20 9" aria-hidden="true"><path d="M1 6 Q6 0 14 2 L17 0.6 L16.4 3 Q19 4 19.6 5.4 L16.6 5.2 Q12 8 6 7 L3.6 8.6 L4 6.6Z" fill="#7d93a8"/><path d="M6 6.4 Q11 7.4 16 5" stroke="#c9d6e2" stroke-width="0.6" fill="none"/><circle cx="15.6" cy="3.6" r="0.35" fill="#111"/></svg>';
        function dolphin(x0, dx, delay, ms = 1400) {
          const d = document.createElement('i');
          d.className = 'dolphin tmp';
          d.innerHTML = DOLPHIN;
          back.appendChild(d);
          fxAnims.push(d.animate([
            { left: `${x0}%`, top: '33%', transform: 'rotate(-35deg)', opacity: 0 },
            { opacity: 1, offset: 0.1 },
            { left: `${x0 + dx / 2}%`, top: '22%', transform: 'rotate(0deg)', offset: 0.5 },
            { left: `${x0 + dx}%`, top: '33.5%', transform: 'rotate(40deg)', opacity: 1, offset: 0.92 },
            { left: `${x0 + dx}%`, top: '34%', transform: 'rotate(45deg)', opacity: 0 },
          ], { duration: ms, delay, easing: 'linear', fill: 'both' }));
          later(() => { d.remove(); burst('💦', x0 + dx + 2, 32); }, delay + ms);
        }
        function dolphinShow() { for (let k = 0; k < 3; k += 1) dolphin(18 + k * 22 + r() * 8, 9 + r() * 4, k * 380 + r() * 200); }
        function dolphinsFlee() {
          for (let k = 0; k < 3; k += 1) dolphin(8 + k * 7, 20, 300 + k * 260, 1100);
          const fin = document.createElement('i');
          fin.className = 'chasefin tmp';
          fin.innerHTML = '<svg viewBox="-4 -7 14 8" aria-hidden="true"><path d="M0 0 q2 -5 6 -6.4 q-1.4 3 0 6.4z" fill="#3d4a57"/><path d="M-3 0.3 q6 -1 12 0" stroke="#bfe3ff" stroke-width="0.25" fill="none"/></svg>';
          back.appendChild(fin);
          fxAnims.push(fin.animate([{ left: '-6%' }, { left: '72%' }], { duration: 2600, delay: 200, easing: 'ease-in', fill: 'both' }));
          later(() => fin.remove(), 2900);
          later(() => callout('🦈 !!', 30, 22, 1200), 900);
        }

        // People from the rival boat dive in and swim over to the better party.
        const boarders = [];
        function boardersSwimOver() {
          rivalInView((bx) => {
            const from = Math.max(8, Math.min(88, bx + 10));
            burst('🤿', from, 30);
            callout('WE’RE COMING OVER!', Math.max(16, Math.min(84, from)), 18, 1800);
            for (let k = 0; k < 3; k += 1) {
              const to = 26 + r() * 48;
              const sw = document.createElement('i');
              sw.className = 'swimmer tmp';
              sw.textContent = '🏊';
              back.appendChild(sw);
              fxAnims.push(sw.animate([{ left: `${from + k * 3}%`, top: '31%' }, { left: `${to}%`, top: '33.5%' }], { duration: 2200, delay: 300 + k * 250, easing: 'ease-in-out', fill: 'both' }));
              later(() => {
                sw.remove();
                if (boarders.length >= 6) return;
                const b = person({ clothes: pick(r, guests), skin: pick(r, SKIN), hair: pick(r, HAIR), extra: 'boarder' });
                boarders.push(b);
                place(b, to, 43.5);
                say(b, pick(r, ['WOOO!', 'Way better!', '🥂', 'Hi!']), 1400);
                const spot = { x: 26 + r() * 48, y: 54 + r() * 30 };
                move(b, spot.x, spot.y, { speed: 26, delay: 300, then: 'dance' });
              }, 2600 + k * 250);
            }
          });
        }
        function rivalLaughs() {
          rivalInView((bx) => {
            const x = Math.max(10, Math.min(86, bx + 10));
            callout('HAHAHA!', x, 18, 2200);
            for (let k = 0; k < 4; k += 1) later(() => burst(pick(r, ['😂', '🤣', '😂']), x - 6 + r() * 12, 24 + r() * 4), 300 + k * 240);
          });
        }

        // The Coast Guard shows up if the night ends in a riot.
        const cg = document.createElement('div');
        cg.className = 'cgboat';
        cg.hidden = true;
        cg.innerHTML = `<svg viewBox="0 0 50 20" aria-hidden="true"><path d="M4 12 L2 8 H20 L24 3 H38 L40 8 H48 L44 16 H8 Z" fill="#f4f1ea"/><path d="M12 9 L18 15 H22 L16 9Z" fill="#ff5a26"/><path d="M16 9 L22 15 H24 L18 9Z" fill="#1d3b6e"/><rect x="26" y="4.4" width="10" height="2.6" rx="0.5" fill="#1d2b53"/><rect class="lb r" x="28" y="0.6" width="2.6" height="2" rx="0.6" fill="#ff2e2e"/><rect class="lb b" x="31.4" y="0.6" width="2.6" height="2" rx="0.6" fill="#2e7dff"/></svg>`;
        back.appendChild(cg);
        function coastGuard(instant = false) {
          cg.hidden = false;
          cg.style.left = '62%';
          if (instant || calm()) return;
          fxAnims.push(cg.animate([{ left: '110%' }, { left: '62%' }], { duration: 2600, delay: 1200, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }));
          later(() => { snd('siren'); callout('COAST GUARD! 🚨', 72, 18, 2600); }, 2400);
        }

        return {
          mob: false,
          cheers: ['🥂', 'YES!', '💸', 'WOOO!'],
          tier(t) {
            if (t === 'FLOOR_FILLER' || t === 'CROWD_PLEASER' || t === 'SOLID_PICK') setLevel(level + 1);
            else if ((t === 'MIXED_REACTION' || t === 'CLEARED_THE_FLOOR') && !calm()) dolphinsFlee();
          },
          filler() {
            rain('bill', 40);
            for (let k = 0; k < 6; k += 1) later(() => burst(pick(r, ['🍾', '🥂', '✨']), 12 + r() * 76, 40 + r() * 30), 200 + k * 260);
            later(() => callout('MAKE IT RAIN!', 50, 10, 2000), 300);
            later(hornBlast, 500);
            later(splash, 200);
            later(dolphinShow, 700);
            later(boardersSwimOver, 1400);
          },
          // On a trainwreck, the megalodon attacks, people jump overboard, the tower falls and the rival boat laughs.
          wreck() {
            megalodon();
            topple();
            later(() => callout('MAN OVERBOARD!', 78, 26, 2400), 600);
            later(rivalLaughs, 1800);
            boarders.splice(0).forEach((b, k) => move(b, b.x < 50 ? -8 : 108, 60 + k * 5, { run: true, speed: 60, delay: k * 90, then: 'idle' }));
          },
          // Some people dive over the railing; the rest run for it.
          flee(c, k) {
            if (k % 3) {
              const out = { x: exitFor(c.x).x, y: Math.max(48, Math.min(96, c.y + (r() - 0.5) * 10)) };
              move(c, out.x, out.y, { run: true, speed: 55 + r() * 20, delay: 80 + r() * 300, then: 'idle' });
              return out;
            }
            const x = Math.max(8, Math.min(92, c.x + (r() - 0.5) * 20)), y = 45.5;
            const delay = 80 + k * 50;
            move(c, x, y, { run: true, speed: 60, delay, then: 'idle' });
            const t = delay + (Math.hypot(x - c.x, (y - c.y) * 0.625) / 60) * 1000;
            later(() => {
              c.el.querySelector('.pb').animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-120%) rotate(-20deg)', opacity: 1, offset: 0.5 }, { transform: 'translateY(-40%) rotate(-40deg) scale(0.6)', opacity: 0 }], { duration: 700, easing: 'ease-out' }).onfinish = () => { const out = exitFor(c.x); place(c, out.x, out.y); };
              later(() => burst('💦', x, 38), 450);
            }, t + 100);
            return exitFor(x);
          },
          riot() {
            topple();
            coastGuard();
            boarders.splice(0).forEach((b, k) => move(b, b.x < 50 ? -8 : 108, 60 + k * 5, { run: true, speed: 60, delay: k * 90, then: 'idle' }));
          },
          // On a reload: rebuild the tower from the picks so far, and park the Coast Guard if the night rioted.
          sync(picks) {
            let n = 0;
            picks.forEach((pk) => {
              const t = pk && pk.verdict && pk.verdict.tier;
              if (t === 'FLOOR_FILLER' || t === 'CROWD_PLEASER' || t === 'SOLID_PICK') n += 1;
              if (t === 'TRAINWRECK' || t === 'RIOT') n = 0;
            });
            setLevel(n, { show: false });
            boarders.splice(0).forEach((b) => b.el.remove());
            if (picks.some((pk) => pk && pk.verdict && pk.verdict.tier === 'RIOT')) coastGuard(true);
            else cg.hidden = true;
          },
        };
      },
      house() {
        return {
          filler() { later(surfer, 400); },
          wreck() { later(() => callout('KEEP IT DOWN!', 24, 6, 2800), 500); },
        };
      },
      haunted() {
        overlay('fog purple');
        overlay('hghost g1'); overlay('hghost g2'); overlay('hghost g3');
        overlay('lflash');
        if (!calm()) {
          const strike = () => {
            venue.classList.add('lightning');
            setTimeout(() => venue.classList.remove('lightning'), 700);
            setTimeout(strike, 9000 + Math.random() * 6000);
          };
          setTimeout(strike, 3500);
        }
        return { filler() { skeletons(); }, wreck() { batSwarm(); } };
      },
      // Desert festival: a drone show and flame cannons for a floor filler; a trainwreck brings a dust
      // storm that stops the wheel and rolls tumbleweeds across the floor.
      desert() {
        return {
          yells: ['BAD VIBES!', 'BOOO!', 'NOT THE VIBE!', 'HEADLINER? HIM?'],
          cheers: ['VIBES!', '🌵', '✌️', 'ONE MORE SONG!'],
          filler() {
            drones();
            [52, 60, 100, 108].forEach((x, k) => later(() => burst('🔥', x, 30), 300 + k * 150));
            later(() => callout('🌵 THE WHOLE VALLEY IS DANCING 🌵', 50, 9, 2400), 500);
          },
          wreck() {
            later(() => callout('🌪️ DUST STORM! 🌪️', 50, 9, 2600), 400);
            sweep('ds-storm', [{ transform: 'translateX(-130%)' }, { transform: 'translateX(130%)' }], 4800);
            for (let k = 0; k < 6; k += 1) across('tweed', '', 50 + k * 8, 1500 + r() * 900, { delay: 500 + k * 380 });
          },
        };
      },
      // Roller rink: ALL SKATE on a floor filler; a trainwreck is a pileup, with everyone wiping out on the
      // way to the door while the slushie machine lets go.
      rink() {
        if (!calm()) {
          every(() => {
            const dancers = crowd.filter((c) => c.where === 'floor');
            if (!dancers.length || venue.classList.contains('panic')) return;
            const c = pick(r, dancers);
            c.el.classList.add('wipeout');
            say(c, pick(r, ['oof!', 'whoa!', 'ow!']), 1300);
            setTimeout(() => c.el.classList.remove('wipeout'), 1500);
          }, 8000);
        }
        return {
          yells: ['WIPEOUT!', 'MY ANKLES!', 'BOOO!', 'RETURN YOUR SKATES!'],
          cheers: ['ALL SKATE!', '🛼', 'SHOOT THE DUCK!', 'COUPLES SKATE!'],
          filler() {
            later(() => callout('🛼 ALL SKATE! 🛼', 50, 9, 2400), 400);
            for (let k = 0; k < 8; k += 1) later(() => burst('✨', 12 + r() * 76, 50 + r() * 40), 200 + k * 160);
          },
          flee(c, k) {
            const out = { x: exitFor(c.x).x, y: Math.max(48, Math.min(96, c.y + (r() - 0.5) * 10)) };
            const delay = 80 + k * 55;
            move(c, out.x, out.y, { run: true, speed: 48 + r() * 16, delay, then: 'idle' });
            later(() => { c.el.classList.add('wipeout'); later(() => c.el.classList.remove('wipeout'), 1500); }, delay + 250);
            return out;
          },
          wreck() {
            later(() => callout('🛼 TWELVE-SKATER PILEUP 🛼', 50, 9, 2800), 600);
            later(() => { burst('💦', 16, 37); burst('💦', 21, 35); }, 500);
            overlay('rk-wet tmp', '<b>!</b>');
          },
        };
      },
      subway() {
        return {
          // On a trainwreck, a train pulls in, the whole crowd gets on, and it leaves without you.
          flee(c, k) {
            const x = 24 + (k % 12) * 4.6, y = 45.5, delay = 600 + k * 60;
            move(c, x, y, { run: true, speed: 55, delay, then: 'idle' });
            const t = delay + (Math.hypot(x - c.x, (y - c.y) * 0.625) / 55) * 1000;
            later(() => { c.el.classList.add('boarded'); }, t + 150);
            later(() => { const out = exitFor(c.x); c.el.classList.remove('boarded'); place(c, out.x, out.y); }, 4600);
            return exitFor(x);
          },
          wreck() {
            venue.classList.add('boarding');
            later(() => { venue.classList.add('departing'); say(dj, 'WAIT!', 1600); }, 3600);
            later(() => venue.classList.remove('boarding', 'departing'), 5600);
          },
        };
      },
    };
    // Pyro on each side of the booth, lit during a hot streak.
    overlay('pyro l'); overlay('pyro r');
    // What a venue file gets to work with.
    const api = {
      venue, fx, over, layer, r, later, calm, pick, prop, overlay, callout, extra, fireworks, rain, across, sweep, person, place, move, setState, say,
      burst: (...a) => burst(...a), confetti: (...a) => confetti(...a), stamp: (...a) => stamp(...a), flyTo: (...a) => flyTo(...a), snd: (...a) => snd(...a),
      exitFor: (...a) => exitFor(...a), get dj() { return dj; }, get crowd() { return crowd; },
    };
    // The night moves on in every venue: --n counts the rounds played (0 to 5), and anything in the art
    // marked class="at" style="--at:3" appears from round 3 on. A venue file can also give level(n).
    function roundKit(k) {
      const level = (n) => {
        const lv = Math.max(0, Math.min(5, n));
        venue.style.setProperty('--n', String(lv));
        for (let i = 0; i <= 5; i += 1) venue.classList.toggle(`lv-${i}`, i === lv);
        // Marked with a class as well, so a twinkling or pulsing detail (whose animation sets its own opacity) still waits its turn.
        venue.querySelectorAll('.at').forEach((el) => el.classList.toggle('on', lv >= Number(el.style.getPropertyValue('--at') || 0)));
        if (k.level) k.level(lv);
      };
      level(0);
      return { arrive(i, { encore }) { level(encore ? 5 : i); }, sync(picks) { level(picks.filter((pk) => pk && pk.verdict).length); }, ...k };
    }
    const builtIn = sceneId in kits || !EXTRA[sceneId] ? (kits[sceneId] && kits[sceneId]()) || {} : null;
    const kit = builtIn ? (builtIn.arrive || builtIn.sync ? builtIn : roundKit(builtIn)) : (EXTRA[sceneId] ? roundKit((EXTRA[sceneId].kit && EXTRA[sceneId].kit(api)) || {}) : {});

    function setEnergy(e, { instant = false } = {}) {
      energy = Math.max(0, Math.min(100, e));
      venue.style.setProperty('--e', (energy / 100).toFixed(2));
      venue.classList.toggle('hype', energy >= 75);
      const mood = energy >= 90 ? 4 : energy >= 70 ? 3 : energy >= 45 ? 2 : energy >= 20 ? 1 : 0;
      for (let m = 0; m <= 4; m += 1) venue.classList.toggle(`mood-${m}`, m === mood);
      snd('tempo', BEATS[mood], energy);
      venue.classList.toggle('dead', energy < 20);
      const dancers = Math.round((energy / 100) * POOL);
      const hangers = Math.min(POOL - dancers, energy < 15 ? 3 : 10);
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
      syncPacked(instant);
    }

    // The extra crowd fills the whole floor, both sides and the space beside the booth. Every fourth spot
    // fills at 300 points; the rest pour in at 450. They stay while the room is up (energy 60+) and leave
    // when it dies down.
    function packedSpots() {
      const rows = [{ y: 47, n: 6 }, { y: 51, n: 8 }, { y: 55, n: 9 }, { y: 59, n: 10 }, { y: 63, n: 10 }, { y: 67, n: 11 }, { y: 71, n: 11 }, { y: 75, n: 12 }, { y: 80, n: 12 }, { y: 85, n: 12 }, { y: 90, n: 12 }, { y: 96, n: 13 }];
      const out = [];
      rows.forEach(({ y, n }, row) => {
        for (let k = 0; k < n; k += 1) {
          let x = 3 + (k + 0.5 + (row % 2 ? 0.5 : 0)) * (94 / (n + 0.5)) + (r() - 0.5) * 3;
          if (y < 53) x = k < n / 2 ? 4 + k * (24 / (n / 2)) + r() * 3 : 68 + (k - n / 2) * (24 / (n / 2)) + r() * 3; // keep clear of the booth
          out.push({ x: Math.max(2.5, Math.min(97.5, x)), y: y + (r() - 0.5) * 2.4, tier: (k + row) % 4 === 0 ? 1 : 2 });
        }
      });
      return out;
    }
    function syncPacked(instant = false) {
      if (crowdLevel > 0 && energy >= 60 && !extras.length) {
        extras = packedSpots().map((home) => {
          const p = person({ clothes: pick(r, scene.clothes), skin: pick(r, SKIN), hair: pick(r, HAIR) });
          p.home = home;
          p.tier = home.tier;
          p.where = 'gone';
          place(p, exitFor(home.x).x, home.y);
          return p;
        });
      }
      let k = 0;
      extras.forEach((p) => {
        const where = crowdLevel >= p.tier && energy >= 60 ? 'floor' : 'gone';
        if (where === p.where) return;
        p.where = where;
        const to = where === 'floor' ? p.home : exitFor(p.home.x);
        const then = where === 'floor' ? 'dance' : 'idle';
        if (instant || calm()) { place(p, to.x, to.y); setState(p, then); return; }
        move(p, to.x, to.y, { delay: 45 * k + r() * 300, then });
        k += 1;
      });
    }

    // Now and then people dance together: high fives, twirls, slow dancing as a pair, hip bumps, a dance-off
    // with people cheering around it, or a few people suddenly in sync. Busier when the room is hyped.
    const DUO = ['duo-hi5l', 'duo-hi5r', 'duo-lead', 'duo-twirl', 'duo-pairl', 'duo-pairr', 'duo-bumpl', 'duo-bumpr', 'duo-cheer', 'duo-cheerl', 'duo-cheerr', 'duo-solo', 'duo-sync'];
    let duoTimer = null;
    let duoStarted = false;
    const duoEnds = new Set();
    function free(p) {
      return p.where === 'floor' && p.el.classList.contains('dance') && !p.el.classList.contains('req') && !DUO.some((c) => p.el.classList.contains(c));
    }
    function floorPeople() { return [...crowd, ...extras].filter(free); }
    function nearest(p, list, n, maxD = 14) {
      return list.filter((q) => q !== p).map((q) => [q, Math.hypot(q.x - p.x, (q.y - p.y) * 1.6)]).filter(([, d]) => d < maxD).sort((a, b) => a[1] - b[1]).slice(0, n).map(([q]) => q);
    }
    function headOf(p) { return { x: p.x, y: p.y - 9 * Number(p.el.style.getPropertyValue('--s') || 1) }; }
    // Gives people a temporary partner pose, then puts them back the way they were.
    function pose(list, ms) {
      list.forEach(([p, cls, extra]) => {
        p.duoSaved = { dl: p.el.style.getPropertyValue('--dl'), mv: [...p.el.classList].filter((c) => c.startsWith('mv-')) };
        if (extra && extra.dl !== undefined) p.el.style.setProperty('--dl', extra.dl);
        if (extra && extra.mv) { p.el.classList.remove(...ALL_MOVES); p.el.classList.add(extra.mv); }
        p.el.classList.add(...cls.split(' '));
      });
      const t = setTimeout(() => { duoEnds.delete(t); unpose(list.map(([p]) => p)); }, ms);
      duoEnds.add(t);
    }
    function unpose(people) {
      people.forEach((p) => {
        p.el.classList.remove(...DUO);
        if (!p.duoSaved) return;
        p.el.style.setProperty('--dl', p.duoSaved.dl);
        p.el.classList.remove(...ALL_MOVES);
        if (p.el.classList.contains('dance')) p.el.classList.add(...p.duoSaved.mv);
        p.duoSaved = null;
      });
    }
    function stopDuos() {
      duoEnds.forEach((t) => clearTimeout(t));
      duoEnds.clear();
      unpose([...crowd, ...extras]);
    }
    function duoMoment() {
      const people = floorPeople();
      if (people.length < 4) return;
      const a = pick(r, people);
      const near = nearest(a, people, 6);
      if (!near.length) return;
      const b = near[0];
      const [l, rt] = a.x <= b.x ? [a, b] : [b, a];
      const mid = { x: (headOf(l).x + headOf(rt).x) / 2, y: Math.min(headOf(l).y, headOf(rt).y) - 1 };
      // Partner moves need someone right next to them; otherwise it's a group moment.
      const close = Math.hypot(b.x - a.x, (b.y - a.y) * 1.6) < 8;
      const kind = !close ? pick(r, ['sync', 'off']) : pick(r, energy >= 75 ? ['hi5', 'twirl', 'bump', 'off', 'off', 'sync', 'sync', 'pair'] : ['hi5', 'hi5', 'twirl', 'pair', 'pair', 'bump', 'sync', 'off']);
      if (kind === 'hi5') {
        pose([[l, 'duo-hi5l'], [rt, 'duo-hi5r']], 1500);
        setTimeout(() => burst('✋', mid.x, mid.y), 650);
      } else if (kind === 'twirl') {
        pose([[l, 'duo-lead'], [rt, 'duo-twirl', { mv: 'mv-spin' }]], 2600);
        setTimeout(() => burst('✨', headOf(rt).x, headOf(rt).y - 2), 500);
      } else if (kind === 'pair') {
        const dl = `${(-r()).toFixed(2)}s`;
        pose([[l, 'duo-pairl', { dl }], [rt, 'duo-pairr', { dl }]], 5200);
        if (r() < 0.5) setTimeout(() => burst('💕', mid.x, mid.y - 1), 900);
      } else if (kind === 'bump') {
        pose([[l, 'duo-bumpl'], [rt, 'duo-bumpr']], 1800);
        setTimeout(() => burst('💥', mid.x, (l.y + rt.y) / 2 - 4), 700);
      } else if (kind === 'off') {
        const fans = near.slice(0, 4);
        pose([[a, 'duo-solo', { mv: pick(r, ['mv-headspin', 'mv-moonwalk', 'mv-spin', 'mv-robot']) }], ...fans.map((q) => [q, `duo-cheer ${q.x < a.x ? 'duo-cheerr' : 'duo-cheerl'}`])], 4200);
        for (let k = 0; k < 3; k += 1) setTimeout(() => burst(pick(r, ['👏', '🔥', '🙌']), headOf(a).x - 5 + r() * 10, headOf(a).y - 2), 500 + k * 800);
      } else {
        const group = [a, ...near.slice(0, 5)];
        const mv = pick(r, ['mv-ymca', 'mv-floss', 'mv-sprinkler', 'mv-cancan', 'mv-roof', 'mv-starjump']);
        pose(group.map((q) => [q, 'duo-sync', { mv, dl: '0s' }]), 4800);
      }
    }
    function duoLoop() {
      clearTimeout(duoTimer);
      const busy = energy >= 75 ? 2600 : 4400;
      duoTimer = setTimeout(() => {
        if (duoStarted && !venue.isConnected) return; // this stage was replaced
        duoStarted = true;
        const ok = !calm() && !document.hidden && energy >= 40 && !venue.classList.contains('panic') && !venue.classList.contains('riot') && !venue.classList.contains('wrecked');
        if (ok) {
          duoMoment();
          if (energy >= 75 && crowdLevel > 0) setTimeout(duoMoment, 900);
        }
        duoLoop();
      }, busy + Math.random() * 2400);
    }
    duoLoop();

    function clearFx() {
      fx.innerHTML = '';
      venue.querySelectorAll('.v-back .tmp, .v-over .tmp').forEach((el) => el.remove());
      fxAnims.forEach((a) => a.cancel());
      fxAnims = [];
      venue.classList.remove('panic', 'scratch', 'riot', 'filler', 'boarding', 'departing', 'kraken', 'meg-up', 'meg-chomp', 'quake', 'gate-down', 'gator-up', 'gator-chomp', 'fly-swarm', 'rt-lit', 'rt-out', 'wh-bust', 'gag');
      layer.querySelectorAll('.p.attacker').forEach((el) => el.remove());
      stopDuos();
    }
    function flush() {
      timers.forEach((t) => clearTimeout(t));
      timers.clear();
      clearFx();
      setEnergy(energy, { instant: true });
      // Finish anyone still walking, right where they were headed.
      crowd.forEach((p) => {
        p.token += 1;
        const to = p.where === 'floor' ? p.home : p.where === 'side' ? p.side : exitFor(p.side.x);
        place(p, to.x, to.y);
        setState(p, p.where === 'floor' ? 'dance' : 'idle');
      });
      extras.forEach((p) => {
        p.token += 1;
        const to = p.where === 'floor' ? p.home : exitFor(p.home.x);
        place(p, to.x, to.y);
        setState(p, p.where === 'floor' ? 'dance' : 'idle');
      });
      [...crowd, ...extras, ...reqs.values()].forEach((p) => { p.el.classList.remove('say'); if (p.dest) { p.token += 1; place(p, p.dest.x, p.dest.y); setState(p, p.destState); } });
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

    // Sound is optional and lives in sound.js; the venue works the same without it.
    const snd = (name, ...args) => { try { if (!quiet && window.CCSound && window.CCSound[name]) window.CCSound[name](...args); } catch { /* no sound */ } };
    const BEATS = [0.66, 0.54, 0.46, 0.4, 0.34];

    const vip = VIPS[sceneId] || VIPS.club;
    function vipPerson(i) {
      const p = person({ clothes: vip.clothes, skin: vip.skin, hair: vip.hair, extra: `req vip vip-${sceneId in VIPS ? sceneId : 'club'}` });
      p.el.classList.remove('v0', 'v1', 'v2', 'v3', 'v4');
      const tag = document.createElement('span');
      tag.className = 'nm';
      tag.innerHTML = `<b>VIP</b> ${vip.name}`;
      p.el.appendChild(tag);
      p.isReq = true;
      reqs.set(i, p);
      return p;
    }
    function addVehicle(p) {
      const html = VEHICLES[vip.ride === 'skijump' ? 'skis' : vip.ride];
      if (!html) return null;
      p.el.querySelector('.pb').insertAdjacentHTML('afterbegin', html);
      return p.el.querySelector('.veh');
    }
    function flyTo(p, path, ms) {
      const frames = path.map(([x, y]) => ({ left: `${x}%`, top: `${y}%` }));
      const end = path[path.length - 1];
      p.el.style.setProperty('--t', '0s');
      p.el.style.zIndex = '520';
      const a = p.el.animate(frames, { duration: ms, easing: 'ease-in-out' });
      a.onfinish = () => place(p, end[0], end[1]);
    }
    function cameraFlashes(n = 10) {
      for (let k = 0; k < n; k += 1) later(() => burst('📸', 12 + r() * 76, 56 + r() * 34), 200 + k * 260);
    }
    // The crowd steps aside to clear a path down the middle, then fills back in.
    function partCrowd(on) {
      crowd.forEach((c) => {
        if (c.where !== 'floor') return;
        if (on && Math.abs(c.home.x - 50) < 15) move(c, c.home.x < 50 ? c.home.x - 14 : c.home.x + 14, c.home.y, { speed: 30, then: 'dance' });
        if (!on && Math.abs(c.home.x - 50) < 15) move(c, c.home.x, c.home.y, { speed: 24, then: 'dance' });
      });
    }

    // The big entrance. Every VIP gets the spotlight, a red carpet, flashing cameras and the crowd parting,
    // then arrives in their own style.
    function vipEntrance(i) {
      const p = vipPerson(i);
      p.el.classList.add('current', 'arriving');
      venue.classList.add('vip-on');
      snd('fanfare');
      stamp('VIP ARRIVING', 'vip', 2600);
      const carpet = prop('carpet', 50, 99);
      partCrowd(true);
      crowd.filter((c) => c.where !== 'gone').slice(0, 6).forEach((c, k) => later(() => say(c, pick(r, ['OMG!', 'IS THAT…', 'No way!', '😱', 'VIP!!']), 1600), 300 + k * 180));
      cameraFlashes();
      const veh = addVehicle(p);
      const T = 700; // the ride starts once the carpet is down
      const ride = vip.ride;
      const arrive = (at) => {
        later(() => {
          p.el.classList.remove('arriving');
          if (veh) veh.classList.add('gone');
          setState(p, 'idle');
          say(p, vip.line, 3200);
          confetti(50, ['#ffd23f', '#f4d27a', '#fff6c4', '#ff4d14']);
          snd('cheer', 1);
          crowd.filter((c) => c.where === 'floor').slice(0, 5).forEach((c, k) => later(() => say(c, pick(r, ['WOOO!', '👑', 'LEGEND!', '🙌']), 1500), 200 + k * 150));
        }, at);
        later(() => {
          venue.classList.remove('vip-on', 'freeze', 'coffin-open', 'erupt', 'boarding', 'departing');
          carpet.remove();
          over.querySelectorAll('.vipfx').forEach((el) => el.remove());
          partCrowd(false);
          if (veh) veh.remove();
        }, at + 1500);
      };
      const end = [BOOTH_FRONT.x, BOOTH_FRONT.y];
      if (calm()) { place(p, ...end); arrive(0); return; }
      // A venue file can stage its own entrance: it moves the VIP and returns when (in ms) they reach the booth.
      if (EXTRA[sceneId] && EXTRA[sceneId].enter) { arrive(Math.min(4100, EXTRA[sceneId].enter(api, p, { end, T }) || T + 3000)); return; }
      switch (ride) {
        case 'throne': place(p, 50, 112); later(() => move(p, 50, 52, { speed: 11, then: 'walk' }), T); later(() => move(p, ...end, { speed: 10, then: 'idle' }), T + 3300); arrive(T + 3700); break;
        case 'mower': place(p, -10, 80); later(() => move(p, 50, 50, { speed: 26, then: 'idle' }), T); arrive(T + 2700); break;
        case 'tunnel': {
          // Out of the tunnel through the smoke, sprinting, with the stands going wild.
          place(p, -10, 80);
          later(() => { burst('💨', 4, 78); burst('💨', 8, 72); venue.classList.add('wave'); move(p, 50, 52, { speed: 34, run: true, then: 'idle' }); }, T);
          later(() => burst('🏈', 30, 70), T + 900);
          later(() => venue.classList.remove('wave'), T + 3400);
          arrive(T + 2500);
          break;
        }
        case 'scooter': place(p, 110, 76); later(() => move(p, 50, 50, { speed: 30, then: 'idle' }), T); arrive(T + 2400); break;
        case 'horse': place(p, -12, 78); later(() => move(p, 50, 52, { speed: 30, run: true, then: 'idle' }), T); later(() => burst('💨', 30, 70), T + 900); arrive(T + 2500); break;
        case 'skates': place(p, -10, 72); later(() => { p.el.classList.add('spinning'); move(p, 50, 50, { speed: 34, then: 'idle' }); }, T); later(() => p.el.classList.remove('spinning'), T + 2300); arrive(T + 2300); break;
        case 'stoop': place(p, -8, 60); later(() => { venue.classList.add('filler'); move(p, ...end, { speed: 15, then: 'idle' }); }, T); later(() => venue.classList.remove('filler'), T + 3600); arrive(T + 3800); break;
        case 'door': place(p, 108, 66); venue.classList.add('freeze'); snd('scratch'); later(() => move(p, ...end, { speed: 13, then: 'idle' }), T); arrive(T + 4000); break;
        case 'surf': place(p, -12, 72); later(() => move(p, 50, 50, { speed: 32, then: 'idle' }), T); later(() => burst('🌊', 50, 50), T + 2200); arrive(T + 2300); break;
        case 'airlock': place(p, 104, 26); p.el.classList.add('tumbling'); later(() => move(p, ...end, { speed: 15, then: 'idle' }), T); later(() => p.el.classList.remove('tumbling'), T + 3600); arrive(T + 3700); break;
        case 'helicopter': {
          overlay('vipfx heli', '<svg viewBox="0 0 60 60" overflow="visible"><rect class="rotor" x="2" y="1" width="56" height="1.6" rx="0.8" fill="#222"/><rect x="29" y="1.5" width="2" height="5" fill="#333"/><polygon points="26,20 34,20 52,60 8,60" fill="#fff6c4" opacity="0.35"/><path d="M12 8 Q12 6 18 6 L38 6 Q46 6 46 14 Q46 20 38 20 L18 20 Q12 20 12 14Z" fill="#f4f1ea"/><rect x="12" y="13" width="34" height="2.4" fill="#c8102e"/><path d="M38 9 Q44 9 44 14 L38 14Z" fill="#2a3a5a"/><rect x="46" y="11" width="12" height="2" fill="#f4f1ea"/><circle class="blink" cx="58" cy="12" r="1.2" fill="#ff3b3b"/><path d="M16 24 L40 24" stroke="#333" stroke-width="1.4"/></svg>');
          overlay('vipfx ladder');
          venue.classList.add('train-pass');
          place(p, 50, 18);
          later(() => move(p, ...end, { speed: 9, then: 'idle' }), T + 400);
          later(() => venue.classList.remove('train-pass'), T + 3500);
          arrive(T + 3800);
          break;
        }
        case 'platform': overlay('vipfx beam'); place(p, 50, 10); later(() => move(p, ...end, { speed: 10, then: 'idle' }), T); venue.classList.add('hype'); arrive(T + 3800); break;
        case 'balloon': place(p, 50, -14); later(() => move(p, ...end, { speed: 10, then: 'idle' }), T); arrive(T + 4400); break;
        case 'swing': {
          // Swings down on a rope from the top of the mast.
          const L = 28.75;
          const angles = [72, 60, 46, 32, 18, 6, 0];
          const pts = angles.map((a) => { const rad = (a * Math.PI) / 180; return [50 - L * Math.sin(rad), 2 + (L * Math.cos(rad)) / 0.625]; });
          const rope = overlay('vipfx rope');
          rope.style.transform = `rotate(${angles[0]}deg)`;
          place(p, ...pts[0]);
          later(() => { flyTo(p, pts, 1500); rope.animate(angles.map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 1500, easing: 'ease-in-out', fill: 'forwards' }); say(p, 'YO HO HO!', 1300); }, T);
          later(() => rope.animate([{ transform: 'rotate(0deg)', opacity: 1 }, { transform: 'rotate(-50deg)', opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'forwards' }), T + 1600);
          later(() => cannons([...venue.querySelectorAll('.prop.cannon')]), T + 1500);
          arrive(T + 1600);
          break;
        }
        case 'bubble': {
          // Floats down from the sky inside a giant glossy bubble, which pops at the booth.
          place(p, 50, -16);
          later(() => move(p, ...end, { speed: 10, then: 'idle' }), T);
          later(() => { for (let k = 0; k < 8; k += 1) burst('🫧', 44 + r() * 12, 34 + r() * 14); snd('glass'); }, T + 4300);
          arrive(T + 4400);
          break;
        }
        case 'airboat': {
          // Roars in across the bayou on an airboat and hops onto the dock.
          place(p, -12, 33);
          later(() => flyTo(p, [[-12, 33], [12, 33.6], [30, 33], [42, 18], [50, 48]], 2300), T);
          later(() => burst('💦', 30, 31), T + 1100);
          later(() => { burst('🐊', 20, 34); burst('💦', 50, 46); }, T + 2300);
          arrive(T + 2400);
          break;
        }
        case 'jetski': {
          place(p, -10, 33);
          later(() => flyTo(p, [[-10, 33], [12, 33.6], [28, 33], [40, 14], [50, 48]], 2100), T);
          later(() => burst('💦', 30, 31), T + 1000);
          later(() => { burst('💦', 50, 46); burst('💦', 44, 48); }, T + 2100);
          later(() => rain('bill', 30), T + 2200);
          arrive(T + 2200);
          break;
        }
        case 'zipline': overlay('vipfx zip'); place(p, 8, 10); later(() => flyTo(p, [[8, 10], [30, 28], end], 1600), T); arrive(T + 1700); break;
        case 'skijump': place(p, 18, 18); later(() => flyTo(p, [[18, 18], [30, 2], [42, 20], end], 1500), T); later(() => burst('❄️', 50, 46), T + 1500); arrive(T + 1600); break;
        case 'splash': place(p, 50, 24); p.el.classList.add('hidden-in'); later(() => { p.el.classList.remove('hidden-in'); burst('💦', 50, 22); flyTo(p, [[50, 24], [56, 6], end], 1300); }, T + 300); arrive(T + 1700); break;
        case 'coffin': place(p, 93, 32); p.el.classList.add('hidden-in'); venue.classList.add('coffin-open', 'lightning'); later(() => venue.classList.remove('lightning'), 700); later(() => { p.el.classList.remove('hidden-in'); batSwarmFrom(93, 30); flyTo(p, [[93, 32], [72, 12], end], 1500); }, T + 300); arrive(T + 1900); break;
        case 'smoke': {
          overlay('vipfx smoke-burst');
          place(p, ...end);
          p.el.classList.add('hidden-in');
          const guards = [extra('bouncer crossed guard', 41, 52, { clothes: '#111' }), extra('bouncer crossed guard', 59, 52, { clothes: '#111' })];
          guards.forEach((g) => g.el.classList.add('hidden-in'));
          later(() => { p.el.classList.remove('hidden-in'); guards.forEach((g) => g.el.classList.remove('hidden-in')); }, T + 900);
          later(() => guards.forEach((g) => move(g, g.x < 50 ? -10 : 110, 60, { speed: 20, then: 'idle' })), T + 4200);
          later(() => guards.forEach((g) => g.el.remove()), T + 7000);
          arrive(T + 1200);
          break;
        }
        case 'train': venue.classList.add('boarding'); place(p, 50, 44); p.el.classList.add('hidden-in'); later(() => { p.el.classList.remove('hidden-in'); move(p, ...end, { speed: 8, then: 'idle' }); }, T + 1300); later(() => venue.classList.add('departing'), T + 2600); arrive(T + 2000); break;
        case 'teleport': place(p, ...end); p.el.classList.add('hidden-in'); later(() => { for (let k = 0; k < 14; k += 1) burst(pick(r, ['🟪', '🟦', '🟩', '🟨']), 44 + r() * 12, 26 + r() * 22); }, T); later(() => { p.el.classList.remove('hidden-in'); p.el.classList.add('pixel-in'); }, T + 600); arrive(T + 1400); break;
        case 'lava': place(p, ...end); p.el.classList.add('hidden-in'); venue.classList.add('erupt'); later(() => { p.el.classList.remove('hidden-in'); p.el.classList.add('rise-up'); for (let k = 0; k < 8; k += 1) burst('🔥', 44 + r() * 12, 36 + r() * 14); }, T + 500); arrive(T + 1600); break;
        default: place(p, 50, 108); later(() => move(p, ...end, { speed: 20, then: 'idle' }), T); arrive(T + 3000);
      }
    }
    function batSwarmFrom(x, y) {
      for (let k = 0; k < 14; k += 1) {
        const b = document.createElement('span');
        b.className = 'swarm';
        b.textContent = '🦇';
        fx.appendChild(b);
        b.animate([{ left: `${x}%`, top: `${y}%`, transform: 'scale(0.4)' }, { left: `${20 + r() * 60}%`, top: `${r() * 30}%`, transform: 'scale(1)' }, { left: `${r() > 0.5 ? 110 : -10}%`, top: `${r() * 40}%`, transform: 'scale(0.7)' }], { duration: 1500 + r() * 500, delay: k * 40, easing: 'ease-out', fill: 'both' }).onfinish = () => b.remove();
      }
    }

    // Hot streak: back-to-back floor fillers turn the room up. Level 1 is x1.5, level 2 is x2.
    let streakLevel = 0;
    let surfTimer = null;
    function setStreak(level, { announce = true } = {}) {
      const was = streakLevel;
      streakLevel = level;
      venue.classList.toggle('streak-1', level >= 1);
      venue.classList.toggle('streak-2', level >= 2);
      if (level >= 2 && !surfTimer && !calm()) surfTimer = every(() => { if (!document.hidden) surfer(); }, 4200);
      if (level < 2 && surfTimer) { clearInterval(surfTimer); surfTimer = null; }
      if (announce && level > was) {
        later(() => {
          callout(level >= 2 ? 'ON FIRE ×2' : 'HOT STREAK ×1.5', 50, 8, 2600);
          snd('riser');
          for (let k = 0; k < 6; k += 1) later(() => burst('🔥', 30 + r() * 40, 36 + r() * 10), k * 120);
        }, 900);
      }
    }

    // ---- What the page calls. ----
    return {
      // Stops everything this stage started and empties its box.
      destroy() { gone = true; timers.forEach((t) => clearTimeout(t)); timers.clear(); intervals.forEach((t) => clearInterval(t)); intervals.clear(); root.innerHTML = ''; },
      // Puts the room in the state it should be in, with no animation (first load or a reload).
      sync({ energy: e, picks = [], current = -1, names = [], vip: vipIndex = -1, streak = 0 }) {
        flush();
        venue.classList.remove('bitten');
        setStreak(streak, { announce: false });
        const rioted = picks.some((pk) => pk && pk.verdict && pk.verdict.tier === 'RIOT');
        riotAnims.forEach((a) => a.cancel());
        riotAnims = [];
        venue.classList.toggle('wrecked', rioted);
        venue.classList.toggle('blackout', rioted);
        venue.classList.toggle('scarred', picks.some((pk) => pk && pk.verdict && pk.verdict.tier === 'TRAINWRECK'));
        setEnergy(e, { instant: true });
        if (kit.sync) kit.sync(picks);
        reqs.forEach((p) => p.el.remove());
        reqs.clear();
        picks.forEach((pk, i) => {
          if (!pk || !pk.verdict || i === current || i >= 5) return;
          const p = i === vipIndex ? vipPerson(i) : requester(i, names[i] || '');
          settleRequester(p, i, pk.verdict.tier, false);
        });
        dj.el.classList.toggle('stained', picks.some((pk) => pk && pk.verdict && pk.verdict.tier === 'TRAINWRECK'));
        if (current >= 0 && current < 5 && !reqs.has(current)) {
          const p = current === vipIndex ? vipPerson(current) : requester(current, names[current] || '');
          p.el.classList.add('current');
          place(p, BOOTH_FRONT.x, BOOTH_FRONT.y);
          setState(p, 'idle');
        }
      },

      // Someone walks up to the booth with a request.
      arrive(i, name, { vip: isVip = false, encore = false } = {}) {
        flush();
        if (reqs.has(i)) return;
        if (kit.arrive && !calm()) kit.arrive(i, { vip: isVip, encore });
        if (encore) return this.encore();
        if (isVip) return vipEntrance(i);
        const p = requester(i, name);
        p.el.classList.add('current');
        place(p, 50 + (i % 2 ? 12 : -12), 108);
        move(p, BOOTH_FRONT.x, BOOTH_FRONT.y, { speed: 26, then: 'idle' });
        later(() => say(p, scene.hello || 'Hey DJ! 🎤', 2200), calm() ? 0 : 1900);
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
        snd('reaction', tier);
        // Rooms can track the night as it goes (the yacht's champagne tower). Runs even with reduced motion.
        if (kit.tier) kit.tier(tier);
        const p = reqs.get(i);
        if (tier === 'TRAINWRECK') return this.trainwreck(p, i, newEnergy);
        if (tier === 'RIOT') return this.riot(p, i);
        if (p) {
          const pool = GOOD[tier] ? CHEERS[tier] : BOOS[tier] || ['🙄'];
          say(p, pick(r, pool), 2200);
          later(() => settleRequester(p, i, tier, true), calm() ? 0 : 900);
        }
        setEnergy(newEnergy);
        const dancing = crowd.filter((c) => c.where === 'floor');
        if (GOOD[tier]) {
          const cheers = kit.cheers && tier !== 'SOLID_PICK' ? [...CHEERS[tier], ...kit.cheers] : CHEERS[tier];
          dancing.slice(0, tier === 'FLOOR_FILLER' ? 6 : 3).forEach((c, k) => later(() => say(c, pick(r, cheers), 1500), 300 + k * 180));
          if (tier === 'FLOOR_FILLER') {
            [...crowd, ...reqs.values()].forEach((c, k) => later(() => { if (c.el.classList.contains('dance')) setMove(c, 'hype'); }, 200 + k * 60));
            confetti();
            venue.classList.add('filler');
            later(() => venue.classList.remove('filler'), 4500);
            if (kit.filler && !calm()) kit.filler({ vip: Boolean(p && p.el.classList.contains('vip')) });
          }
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
          let out;
          if (kit.flee && !calm()) out = kit.flee(c, k);
          else {
            out = { x: exitFor(c.x).x, y: Math.max(48, Math.min(96, c.y + (r() - 0.5) * 10)) };
            move(c, out.x, out.y, { run: true, speed: 55 + r() * 20, delay: 80 + r() * 300, then: 'idle' });
          }
          if (c.where) c.where = 'gone';
          if (c.isReq) { c.dest = out; c.destState = 'idle'; }
        });
        if (p) p.el.classList.remove('current');
        energy = Math.max(0, Math.min(100, newEnergy));
        venue.style.setProperty('--e', (energy / 100).toFixed(2));
        venue.classList.remove('hype');
        venue.classList.add('dead');
        if (kit.wreck && !calm()) kit.wreck();
        if (calm()) { dj.el.classList.add('stained'); venue.classList.add('scarred'); later(() => setEnergy(newEnergy), 0); return; }

        // The angry mob (unless the room has its own disaster).
        if (kit.mob !== false) {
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
        }
        later(() => { clearFx(); venue.classList.add('scarred'); setEnergy(newEnergy); }, 5800);
      },

      // Something truly offensive: the whole room storms the booth, smashes the gear, throws the DJ out,
      // and the venue cuts the power. The night is over.
      riot(p) {
        venue.classList.add('panic', 'riot');
        stamp('RIOT', 'wreck');
        energy = 0;
        venue.style.setProperty('--e', '0');
        venue.classList.remove('hype');
        venue.classList.add('dead');
        const present = [...crowd.filter((c) => c.where !== 'gone'), ...[...reqs.values()].filter((q) => q !== p && q.dest && q.dest.x > 0 && q.dest.x < 100)];
        if (p) { present.push(p); p.el.classList.remove('current'); }
        const spots = Array.from({ length: 14 }, (_, k) => ({ x: 26 + (k % 7) * 8 + (r() - 0.5) * 3, y: 50 + Math.floor(k / 7) * 8 + r() * 2 }));
        const yells = ['😡', 'BOO!', '🤬', 'GET HIM!', 'HOW DARE YOU', 'GET OUT!', 'NOPE!', ...(kit.yells || [])];
        if (kit.riot) kit.riot();
        if (calm()) { venue.classList.add('wrecked', 'blackout'); setEnergy(0, { instant: true }); return; }
        present.forEach((c, k) => {
          const spot = spots[k % spots.length];
          move(c, spot.x, spot.y, { run: true, speed: 65, delay: k * 50, then: 'mad' });
          later(() => say(c, pick(r, yells), 2400), 300 + k * 60);
          if (c.isReq) { c.dest = exitFor(spot.x); c.destState = 'idle'; } else c.where = 'mob';
        });
        // More people pour in from outside.
        for (let k = 0; k < 6; k += 1) {
          const spot = spots[(present.length + k) % spots.length];
          const a = person({ clothes: pick(r, scene.clothes), skin: pick(r, SKIN), hair: pick(r, HAIR), extra: 'attacker' });
          place(a, k % 2 ? 108 : -8, 64 + k * 4);
          move(a, spot.x, spot.y, { run: true, speed: 75, delay: 200 + k * 90, then: 'mad' });
        }
        for (let k = 0; k < 12; k += 1) later(() => throwAt(pick(r, spots), pick(r, THROWN)), 900 + k * 130);
        later(() => {
          // Smash the gear.
          venue.querySelectorAll('.deck, .laptop').forEach((el, k) => {
            const dir = k === 0 ? -1 : k === 2 ? 1 : (r() > 0.5 ? 1 : -1);
            riotAnims.push(el.animate([
              { transform: el.classList.contains('laptop') ? 'translateX(-50%)' : 'none' },
              { transform: `translate(${dir * (180 + r() * 120)}%, -${380 + r() * 200}%) rotate(${dir * 900}deg)`, opacity: 0 },
            ], { duration: 900, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' }));
          });
          venue.querySelector('.booth-front').classList.add('smashed');
          ['💥', '⚡', '💥', '🔥', '💨'].forEach((e, k) => later(() => burst(e, 38 + r() * 24, 36 + r() * 8), k * 140));
        }, 2400);
        later(() => {
          // Throw the DJ out.
          say(dj, 'AAAAH!', 1400);
          const pb = dj.el.querySelector('.pb');
          riotAnims.push(pb.animate([
            { transform: 'none' },
            { transform: 'translate(120%, -260%) rotate(260deg)', offset: 0.45 },
            { transform: 'translate(520%, -60%) rotate(720deg)', opacity: 0 },
          ], { duration: 1200, easing: 'ease-in', fill: 'forwards' }));
        }, 3100);
        later(() => { venue.classList.add('blackout'); stamp('SHUT DOWN', 'wreck', 0); }, 4300);
        later(() => {
          venue.classList.add('wrecked');
          layer.querySelectorAll('.p.attacker').forEach((el) => { el.style.setProperty('--t', '1.4s'); el.classList.remove('mad'); el.classList.add('walk'); el.style.left = `${parseFloat(el.style.left) < 50 ? -8 : 108}%`; });
          [...reqs.values()].forEach((q) => { if (q.dest) move(q, q.dest.x, q.dest.y, { then: 'idle' }); });
          setEnergy(0);
        }, 6800);
      },

      streak(level) { setStreak(level); },

      // The floor is packed after the last request: the whole room chants for one more.
      encore() {
        venue.classList.add('encore-chant');
        stamp('ENCORE!', 'vip', 3000);
        snd('chant');
        const chants = ['ONE MORE SONG!', 'ONE MORE!', 'ENCORE!', 'ONE MORE SONG!'];
        const chanters = crowd.filter((c) => c.where !== 'gone');
        const some = () => chanters.filter(() => r() < 0.3).slice(0, 7);
        some().forEach((c, k) => later(() => say(c, pick(r, chants), 1600), k * 160));
        later(() => some().forEach((c, k) => later(() => say(c, pick(r, chants), 1400), k * 160)), 2000);
        later(() => venue.classList.remove('encore-chant'), 4600);
      },

      // The score shows on the gym scoreboard and the arcade's high score.
      score(n) {
        venue.querySelectorAll('.score-text').forEach((t) => {
          const arcade = sceneId === 'arcade';
          t.textContent = arcade ? (n < 0 ? `-${String(Math.abs(n)).padStart(5, '0')}` : String(n).padStart(6, '0')) : (n < 0 ? `−${Math.abs(n)}` : String(n));
        });
        // 300 points brings in more people; 450 packs the house and they dance everywhere.
        const was = crowdLevel;
        crowdLevel = n >= PACKED_AT ? 2 : n >= GROWING_AT ? 1 : 0;
        if (crowdLevel === was) return;
        if (crowdLevel === 1 && was === 0 && !grewShown) {
          grewShown = true;
          later(() => { callout('MORE PEOPLE ARE SHOWING UP!', 50, 12, 2400); snd('cheer'); }, 900);
        }
        if (crowdLevel === 2 && !packedShown) {
          packedShown = true;
          later(() => { stamp('PACKED HOUSE!', 'vip', 2600); confetti(40); snd('cheer'); }, 900);
        }
        syncPacked();
      },

      // The end of the night.
      finale(score, ended) {
        flush();
        if (ended) { venue.classList.add('wrecked', 'blackout'); stamp('BANNED FOR LIFE', 'wreck', 0); return; }
        if (score >= 350) confetti(60);
        if (score < 0) stamp('BANNED FROM THE VENUE', 'wreck', 0);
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
    function confetti(n = 36, palette) {
      if (calm()) return;
      const colors = palette || [scene.beams[0], scene.beams[1], '#ff4d14', '#ffffff', '#5bb381'];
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
    // ms = 0 keeps the stamp up until the next one.
    function stamp(text, kind, ms = kind === 'wreck' ? 4600 : 2200) {
      if (!callouts) return;
      fx.querySelectorAll('.stamp').forEach((el) => el.remove());
      const el = document.createElement('span');
      el.className = `stamp ${kind}`;
      el.textContent = text;
      fx.appendChild(el);
      if (ms) later(() => el.remove(), ms);
    }
    function burst(emoji, x, y) {
      const el = document.createElement('span');
      el.className = 'splat';
      el.textContent = emoji;
      el.style.left = `${x}%`;
      el.style.top = `${y}%`;
      fx.appendChild(el);
      later(() => el.remove(), 500);
    }
  }

  window.CrowdStage = { create, SCENES: Object.keys(SCENES), NAMES: Object.fromEntries(Object.entries(SCENES).map(([k, v]) => [k, v.name])), VIPS, VIP_ENTRANCE_MS };
})();
