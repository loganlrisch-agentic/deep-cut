// Venues: the Hollow Throne (dark fantasy) and the Dragon's roost.
(function () {
  'use strict';
  const { V, F, M, S, tx, grad, f1, nstars, perRound, ride, checker } = window.CCV;
  const at = (n, s) => `<g class="at" style="--at:${n}">${s}</g>`;
  const flame = (x, y, s = 1, t = 0.3, c1 = '#ff9a2e', c2 = '#ffe14a') => `<g transform="translate(${x} ${y}) scale(${s})"><path class="pu ffast" style="--o:50% 100%;--t:${t}s;--ft:0.12s;--p0:0.75;--p1:1.2" d="M-1 0 q-0.5 -2 1 -3.6 q1.5 1.6 1 3.6z" fill="${c1}"/><path d="M-0.45 0 q-0.1 -1.1 0.45 -1.8 q0.55 0.7 0.45 1.8z" fill="${c2}"/></g>`;
  const raven = (x, y, flip = 1) => `<g transform="translate(${x} ${y}) scale(${flip} 1)"><ellipse cx="0" cy="0" rx="1.3" ry="0.8" fill="#08060c"/><circle cx="1" cy="-0.6" r="0.55" fill="#08060c"/><path d="M1.5 -0.6 l0.8 0.2 l-0.8 0.2z" fill="#3a3440"/><path d="M-1.2 0.2 l-1.2 0.8" stroke="#08060c" stroke-width="0.5"/></g>`;

  // ---- The Hollow Throne: an armored king asleep on his throne lifts his head a little every round, under an eclipse. ----
  V.throne = {
    scene: { name: 'The Hollow Throne', clothes: ['#3a3046', '#5a1a2a', '#8a8f9c', '#2a3a4a', '#4a3a2a', '#6a5a7a', '#1f2a3a', '#7a2a3a'], beams: ['#7ad7ff', '#8a2a4a'], hello: 'Kneel. Then dance, DJ. ⚔️' },
    art(r, { ground }) {
      const lancet = (x) => `M${x} 34 V13 Q${x + 7} 2 ${x + 14} 13 V34z`;
      const statue = (x, n, flip) => `<rect x="${x - 4}" y="37.4" width="8" height="4.2" fill="#2a2834"/><rect x="${x - 4.6}" y="36.8" width="9.2" height="1" fill="#34323e"/>
        <path d="M${x - 2} 36.8 v-6 h4 v6z" fill="#3a3846"/><path d="M${x - 2.8} 30.8 q2.8 -2 5.6 0 v-5.6 q-2.8 -1.6 -5.6 0z" fill="#44424e"/><path d="M${x - 2.8} 25.4 l-1.8 5 M${x + 2.8} 25.4 l1.8 5" stroke="#3a3846" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M${x - 1.8} 24.4 v-2.8 a1.8 1.8 0 0 1 3.6 0 v2.8z" fill="#4a4856"/><rect x="${x - 1.3}" y="21.9" width="2.6" height="0.7" fill="#08060c"/><path d="M${x} 19.8 q${flip * 0.6} -2.4 ${flip * 2.4} -2.2" stroke="#3a0c18" stroke-width="0.7" fill="none"/>
        <line x1="${x}" y1="26.6" x2="${x}" y2="37" stroke="#8a8f9c" stroke-width="0.5"/><line x1="${x - 1.4}" y1="27.6" x2="${x + 1.4}" y2="27.6" stroke="#8a8f9c" stroke-width="0.5"/>
        ${at(n, `<g class="poff"><circle class="tw" style="--t:1.6s" cx="${x - 0.6}" cy="22.25" r="0.28" fill="#7ad7ff"/><circle class="tw" style="--t:1.6s" cx="${x + 0.6}" cy="22.25" r="0.28" fill="#7ad7ff"/></g>`)}<g class="pon"><circle cx="${x - 0.6}" cy="22.25" r="0.35" fill="#ff2a2a"/><circle cx="${x + 0.6}" cy="22.25" r="0.35" fill="#ff2a2a"/></g>`;
      const brazier = (x, k) => `<path d="M${x - 2} 41.6 l1.4 -5 M${x + 2} 41.6 l-1.4 -5 M${x} 41.6 v-5" stroke="#2a2834" stroke-width="0.5"/><path d="M${x - 2.6} 34.6 h5.2 l-0.8 2.2 h-3.6z" fill="#34323e"/><g class="poff"><circle cx="${x}" cy="32.6" r="4" fill="#7ad7ff" fill-opacity="0.12"/>${flame(x - 0.9, 34.6, 0.9, 0.28 + k * 0.04, '#3a9ad8', '#c8f0ff')}${flame(x + 0.7, 34.6, 1.2, 0.24 + k * 0.03, '#3a9ad8', '#c8f0ff')}</g>`;
      const banner = (x, k) => `<g class="sw" style="--o:50% 0;--t:${4 + k * 0.6}s;--a0:-1.6deg;--a1:1.8deg"><path d="M${x - 2.6} 0 h5.2 v13 l-1.3 -1.6 l-1.3 2.4 l-1.3 -2.4 l-1.3 1.6z" fill="#4a0c1a"/><path d="M${x - 2.6} 0 h1 v13 l-1 0z" fill="#3a0812"/><path d="M${x - 1.2} 6.4 l0.5 -1.6 l0.7 1 l0.7 -1 l0.5 1.6z" fill="#b8962e"/><circle cx="${x}" cy="8.2" r="0.7" fill="none" stroke="#b8962e" stroke-width="0.25"/></g>`;
      const candle = (x, h, k) => `<rect x="${x - 0.3}" y="${41.6 - h}" width="0.6" height="${h}" fill="#d9d2c0"/><g class="poff"><ellipse class="tw" style="--t:${0.5 + k * 0.13}s" cx="${x}" cy="${41.1 - h}" rx="0.3" ry="0.55" fill="#ffd27a"/></g>`;
      let stones = '';
      for (let j = 0; j < 9; j += 1) stones += `<path d="M0 ${4 + j * 4.4} h160" stroke="#0c0a10" stroke-width="0.25"/>${[...Array(11)].map((_, i) => `<path d="M${i * 16 + (j % 2) * 8} ${4 + j * 4.4} v4.4" stroke="#0c0a10" stroke-width="0.25"/>`).join('')}`;
      const king = `<path d="M68 27.4 V8 L72 2 L76 8 L80 0 L84 8 L88 2 L92 8 V27.4z" fill="#1c1824"/><path d="M68 27.4 V8 L72 2 L74 5 V27.4z" fill="#241f2e"/><rect x="71.4" y="10" width="17.2" height="17.4" fill="#3a0c18"/><path d="M71.4 10 h17.2" stroke="#b8962e" stroke-width="0.3"/>
        <path d="M66 27.4 q1 -6 8 -6.4 h12 q7 0.4 8 6.4z" fill="#2a2630"/><ellipse cx="68.6" cy="24.6" rx="4" ry="2.8" fill="#4a4a58"/><ellipse cx="91.4" cy="24.6" rx="4" ry="2.8" fill="#4a4a58"/><path d="M66.4 23 l-1.4 -3 l2.6 1.6 M93.6 23 l1.4 -3 l-2.6 1.6" fill="#5a5a6a"/>
        <g transform="translate(0 2.6)"><g class="mv" style="--dy:-0.52px"><path d="M75.4 23.4 V17.6 Q80 13 84.6 17.6 V23.4 Q80 25.6 75.4 23.4z" fill="#5a5a6a"/><path d="M75.4 23.4 V17.6 Q77 15.6 78.4 15 V24.4z" fill="#6a6a7a"/><rect x="76.4" y="19.4" width="7.2" height="1.3" fill="#08060c"/><path d="M80 20.7 v3.4" stroke="#08060c" stroke-width="0.4"/>
          <path d="M75.2 17.4 l0.8 -4 l1.4 2.6 l1.3 -4.6 l1.3 3.6 l1.3 -3.6 l1.3 4.6 l1.4 -2.6 l0.8 4z" fill="#8a7424"/><circle cx="80" cy="16.2" r="0.5" fill="#8a1a2a"/>
          <g class="poff"><circle class="dn" style="--k:0.2" cx="78.1" cy="20.05" r="0.6" fill="#7ad7ff"/><circle class="dn" style="--k:0.2" cx="81.9" cy="20.05" r="0.6" fill="#7ad7ff"/><ellipse class="dn" style="--k:0.06" cx="80" cy="20" rx="6" ry="3" fill="#7ad7ff"/></g>
          <g class="pon"><circle class="bk" style="--t:0.3s" cx="78.1" cy="20.05" r="0.8" fill="#ff2a2a"/><circle class="bk" style="--t:0.3s" cx="81.9" cy="20.05" r="0.8" fill="#ff2a2a"/></g></g></g>
        <g class="fon"><g class="bo" style="--t:0.5s;--by:-1px"><path d="M93 25 l6 -6" stroke="#4a4a58" stroke-width="1.8" stroke-linecap="round"/><path d="M98 18 h3.6 l-0.5 2.4 h-2.6z M99.8 20.4 v1.6 M98.6 22 h2.4" fill="#b8962e" stroke="#b8962e" stroke-width="0.4"/><ellipse cx="99.8" cy="18" rx="1.8" ry="0.4" fill="#8a1a2a"/></g></g>
        <g class="pon"><g class="pgo" style="--pa:vshake 0.1s linear 8 alternate"><rect x="59.2" y="3" width="1.6" height="24.4" fill="#aab2bd"/><rect x="59.8" y="3" width="0.4" height="24.4" fill="#dfe6ee"/><path d="M59.2 3 l0.8 -2.4 l0.8 2.4z" fill="#aab2bd"/><rect x="56.4" y="20.6" width="7.2" height="1.1" fill="#8a7424"/></g></g>`;
      return `<defs><clipPath id="htw1"><path d="${lancet(24)}"/></clipPath><clipPath id="htw2"><path d="${lancet(122)}"/></clipPath></defs>
        <rect width="160" height="42" fill="#15121c"/>${stones}<rect class="dn" style="--k:0.05" width="160" height="42" fill="#3a0812"/>
        <g clip-path="url(#htw1)"><rect x="24" y="2" width="14" height="32" fill="#5a1420"/><rect class="dn" style="--k:0.14" x="24" y="2" width="14" height="32" fill="#16060e"/><circle cx="31" cy="22" r="5" fill="#ffb02e" fill-opacity="0.25"/><circle cx="31" cy="22" r="3.2" fill="#ffb02e"/>
          <g class="mv" style="--dx:1.3px"><circle cx="24.5" cy="22" r="3.2" fill="#0e0a12"/></g>${at(5, '<circle class="tw" style="--t:1.2s" cx="31" cy="22" r="3.9" fill="none" stroke="#ffe9a8" stroke-width="0.6"/>')}<path d="M24 31 l3 -4 l2 2 l3 -5 l3 4 l3 -2 v8 h-14z" fill="#0e0a12"/></g>
        <g clip-path="url(#htw2)"><rect x="122" y="2" width="14" height="32" fill="#5a1420"/><rect class="dn" style="--k:0.14" x="122" y="2" width="14" height="32" fill="#16060e"/><path d="M122 34 v-8 h2 v-6 l1.4 -3 l1.4 3 v4 h2 v-9 l1.6 -4 l1.6 4 v9 h2 v-3 l1 -2 l1 2 v13z" fill="#0e0a12"/><rect class="tw" style="--t:2.4s" x="130" y="18.6" width="0.8" height="1.2" fill="#ffb02e"/>
          ${[[10, 0], [15, -9]].map(([y, dl], i) => `<g class="dr" style="--t:${16 + i * 5}s;--dl:${dl}s;--x0:120px;--y0:${y}px;--x1:140px;--y1:${y - 2}px"><path class="bo" style="--t:0.4s;--by:-0.3px" d="M-1 0 q0.5 -0.7 1 0 q0.5 -0.7 1 0" stroke="#0e0a12" stroke-width="0.35" fill="none"/></g>`).join('')}</g>
        <path d="${lancet(24)}" fill="none" stroke="#2a2834" stroke-width="1"/><path d="${lancet(122)}" fill="none" stroke="#2a2834" stroke-width="1"/><path d="M31 6.6 V34 M129 6.6 V34 M24 22 h14 M122 22 h14" stroke="#2a2834" stroke-width="0.4"/>
        ${banner(44, 0)}${banner(56, 1)}${banner(104, 2)}${banner(116, 3)}${king}
        ${statue(49.4, 1, 1)}${statue(110.6, 3, -1)}${at(4, raven(46.4, 24.6))}${at(2, raven(113.4, 24.6, -1))}
        ${brazier(41, 0)}${brazier(119, 1)}
        ${candle(26, 2.4, 0)}${at(1, candle(28.4, 3.4, 1))}${at(2, candle(31, 2, 2))}${at(3, candle(33.4, 3, 3))}${at(4, candle(35.6, 1.8, 4))}${candle(134, 2.6, 5)}${at(1, candle(131.6, 3.2, 6))}${at(3, candle(129, 2, 7))}${at(5, candle(126.6, 3.4, 8))}
        ${[0, 1, 2, 3].map((i) => `<ellipse class="bo" style="--t:${5 + i}s;--dl:${-i * 1.4}s;--bx:${i % 2 ? 5 : -5}px;--by:0px" cx="${28 + i * 35}" cy="${40 + (i % 2)}" rx="18" ry="1.5" fill="#b4b0d0" opacity="0.1"/>`).join('')}
        <g class="son"><rect width="160" height="42" fill="#000" opacity="0.25"/></g>
        ${ground('#110f17', '#191520', `${checker('#221c2c', 10, 5, 0.55)}<polygon points="70,42 90,42 106,100 54,100" fill="#4a0c1a" opacity="0.8"/><path d="M70 42 L54 100 M90 42 L106 100" stroke="#8a7424" stroke-width="0.5"/>
          <ellipse cx="80" cy="70" rx="26" ry="8" fill="none" stroke="#2a2440" stroke-width="0.6"/><g class="poff"><ellipse class="dn" style="--k:0.18" cx="80" cy="70" rx="26" ry="8" fill="none" stroke="#7ad7ff" stroke-width="0.6"/><path class="dn" style="--k:0.18" d="M80 62 L95 75.4 L57 67 H103 L65 75.4z" fill="none" stroke="#7ad7ff" stroke-width="0.35"/><ellipse class="dn" style="--k:0.03" cx="80" cy="70" rx="26" ry="8" fill="#7ad7ff"/></g>
          ${[...Array(9)].map(() => `<path d="M${f1(r() * 160)} ${f1(48 + r() * 48)} l${f1(3 + r() * 4)} 1 l${f1(1 + r() * 3)} -1.4" stroke="#08060c" stroke-width="0.4" fill="none"/>`).join('')}`)}`;
    },
    vip: { name: 'The Pale Knight', line: 'I crossed nine cursed kingdoms for one good song.', skin: '#d9d2e0', hair: '#f4f4f5', clothes: '#8a8f9c' },
    enter(api, p, { end, T }) {
      api.place(p, -14, 74);
      ride(api, p, '<svg viewBox="0 0 64 44"><path d="M12 18 h30 q8 0 10 -10 l4 -4 l2 6 l-3 8 q-2 4 -8 4" stroke="#e9e4ee" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M18 18 v8 M24 18 v8 M30 18 v8 M36 18 v8" stroke="#e9e4ee" stroke-width="2"/><path d="M14 20 l-4 20 M20 24 l-2 16 M40 22 l2 18 M46 20 l6 20" stroke="#e9e4ee" stroke-width="3" stroke-linecap="round"/><path d="M12 18 q-8 2 -10 12" stroke="#b4b0c4" stroke-width="2" fill="none"/><circle cx="55" cy="7" r="1.4" fill="#7ad7ff"/></svg>', T + 2700, { w: '13cqw', under: false });
      api.later(() => { api.move(p, 48, 56, { speed: 22, then: 'idle' }); api.burst('💨', 6, 76); }, T);
      api.later(() => api.burst('⚔️', 52, 46), T + 2000);
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2600);
      return T + 3200;
    },
    kit(api) {
      const rav = '<svg viewBox="0 0 40 20"><path d="M20 10 l-18 -8 l5 8 l-4 6 l10 -3z M20 10 l18 -8 l-5 8 l4 6 l-10 -3z" fill="#08060c"/><ellipse cx="20" cy="10" rx="5" ry="3.4" fill="#08060c"/><path d="M24 9 l5 1 l-5 1.6z" fill="#3a3440"/><circle cx="22" cy="9" r="0.8" fill="#7ad7ff"/></svg>';
      return {
        yells: ['HERESY!', 'TO THE DUNGEON!', 'BOOO!', 'THE KING FROWNS!'],
        cheers: ['HAIL!', '⚔️', 'THE KING NODS!', 'A SONG FOR THE AGES!'],
        filler() { api.rain('sprk', 44); api.later(() => api.callout('👑 THE HOLLOW KING RAISES HIS CUP 👑', 50, 9, 2600), 400); },
        wreck() { api.later(() => api.callout('⚔️ THE KING IS DISPLEASED ⚔️', 50, 25, 2800), 400); api.sweep('v-white', [{ opacity: 0 }, { opacity: 0.5, offset: 0.1 }, { opacity: 0 }], 700); [48, 58, 68, 78, 62].forEach((y, k) => api.across('batr', rav, y, 1400 + k * 140, { delay: 500 + k * 240, rtl: k % 2 === 1 })); },
      };
    },
  };

  // ---- Dragon's roost: a dragon asleep on its hoard. Its eye opens a little more every round, and the eggs hatch. ----
  V.dragon = {
    scene: { name: "Dragon's roost", clothes: ['#8a8f9c', '#c9962a', '#8b1a1a', '#2a6a56', '#5a3a22', '#d9c7a1', '#3a4a6a', '#a8743c'], beams: ['#ffb02e', '#ff5a14'], hello: "Don't wake him, DJ! 🐉" },
    art(r, { ground }) {
      const mouth = 'M20 36 Q17 12 30 4 Q44 -3 54 8 Q60 18 57 36z';
      const flyer = (y, t, dl, s, rtl) => `<g class="dr" style="--t:${t}s;--dl:${dl}s;--x0:${rtl ? 64 : 12}px;--y0:${y}px;--x1:${rtl ? 12 : 64}px;--y1:${y - 4}px"><g transform="scale(${rtl ? -s : s} ${s})"><path d="M-3 0 q2 -1 4 0 l2.4 -0.6 l-0.6 1 q-3 1.4 -5.8 -0.4z" fill="#0e0a12"/><path class="sw" style="--o:50% 100%;--t:0.4s;--a0:-30deg;--a1:24deg" d="M-0.6 -0.2 l-1.6 -3.6 l3.4 2 l1 1.6z" fill="#0e0a12"/><path d="M-3 0 l-2.6 0.8" stroke="#0e0a12" stroke-width="0.5"/></g></g>`;
      const egg = (x, y, c, c2, n, k) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="3" fill="${c}"/>${[[-0.8, -1], [0.9, 0.4], [-0.2, 1.4]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="0.35" fill="${c2}"/>`).join('')}
        ${at(n, `<path d="M${x - 2.4} ${y - 0.4} l1 -1.2 l0.9 1 l0.9 -1.4 l0.9 1.2 l0.7 -0.8 v-3.4 h-4.4z" fill="#1a1418"/><path d="M${x - 2.4} ${y - 0.4} l1 -1.2 l0.9 1 l0.9 -1.4 l0.9 1.2 l0.7 -0.8" stroke="${c2}" stroke-width="0.3" fill="none"/>
          <g class="bo fgo" style="--t:${0.9 + k * 0.2}s;--by:-0.7px;--fa:vdance 0.3s ease-in-out infinite alternate"><circle cx="${x}" cy="${y - 2.6}" r="1.5" fill="#3ddc84"/><path d="M${x - 1} ${y - 3.8} l-0.5 -1.1 M${x + 1} ${y - 3.8} l0.5 -1.1" stroke="#2a9a5a" stroke-width="0.4"/><circle cx="${x - 0.5}" cy="${y - 2.8}" r="0.3" fill="#111"/><circle cx="${x + 0.5}" cy="${y - 2.8}" r="0.3" fill="#111"/><path d="M${x - 0.5} ${y - 2} q0.5 0.4 1 0" stroke="#111" stroke-width="0.15" fill="none"/>
          <g class="fon">${flame(x + 2.2, y - 2, 0.6, 0.2).replace('scale(0.6)', 'rotate(70) scale(0.6)')}</g></g>`)}`;
      let coins = '';
      for (let i = 0; i < 46; i += 1) coins += `<ellipse class="${i % 8 === 0 ? 'tw' : ''}" style="--t:${(0.8 + r() * 1.4).toFixed(1)}s" cx="${f1(r() * 160)}" cy="${f1(45 + r() * 53)}" rx="${f1(1 + r() * 1.2)}" ry="${f1(0.4 + r() * 0.4)}" fill="${i % 3 ? '#c9962a' : '#ffd23f'}" opacity="0.85"/>`;
      const glint = (x, y, k) => `<path class="tw" style="--t:${0.7 + k * 0.25}s;--dl:${-k * 0.4}s" d="M${x} ${y - 1.2} l0.3 0.9 l0.9 0.3 l-0.9 0.3 l-0.3 0.9 l-0.3 -0.9 l-0.9 -0.3 l0.9 -0.3z" fill="#fff"/>`;
      const hoard = `<path d="M0 42 V36 Q14 30 26 34 Q38 30 50 35 Q56 37 60 42z" fill="#c9962a"/><path d="M100 42 Q104 36 112 37 Q124 33 136 36 Q150 32 160 37 V42z" fill="#c9962a"/><path d="M4 37 Q14 32 26 35.4 Q38 32 48 36" stroke="#ffd23f" stroke-width="0.8" fill="none"/><path d="M106 38.4 Q124 34.4 136 37.4 Q150 33.6 158 38" stroke="#ffd23f" stroke-width="0.8" fill="none"/>
        ${[[8, 39], [18, 37.6], [30, 39.6], [52, 39.6], [108, 40], [140, 39], [152, 38.4], [146, 40.6]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.3" ry="0.5" fill="#ffd23f"/><ellipse cx="${x}" cy="${y}" rx="1.3" ry="0.5" fill="none" stroke="#8a6a1a" stroke-width="0.15"/>`).join('')}
        <path d="M49 36 l0.8 -2.6 l1 1.6 l1 -2.4 l1 2.4 l1 -1.6 l0.8 2.6z" fill="#ffd23f" stroke="#8a6a1a" stroke-width="0.2"/><circle cx="52" cy="35" r="0.4" fill="#e5322d"/>
        <path d="M142 37 l1.2 -10" stroke="#aab2bd" stroke-width="0.6"/><path d="M141.6 29.6 l3.4 0.4" stroke="#8a6a1a" stroke-width="0.6"/><circle cx="143.3" cy="26.6" r="0.6" fill="#8a6a1a"/>
        <path d="M150 37.6 h3 l-0.5 -2.6 h-2z M151.5 37.6 v1.2" fill="#dfe6ee" stroke="#dfe6ee" stroke-width="0.3"/>${glint(14, 35, 0)}${glint(34, 34, 1)}${glint(126, 35, 2)}${glint(148, 34, 3)}${glint(54, 37, 4)}`;
      const spikes = [...Array(11)].map((_, i) => { const t = i / 10, x = 50 + t * 52, y = 18.6 - Math.sin(t * Math.PI) * 5.4 + (t > 0.5 ? (t - 0.5) * 9 : 0); return `<path d="M${f1(x - 1.4)} ${f1(y + 0.8)} l1.4 -${f1(2.4 + Math.sin(t * Math.PI) * 1.6)} l1.4 ${f1(2.4 + Math.sin(t * Math.PI) * 1.6)}z" fill="#123a30"/>`; }).join('');
      const body = `<path d="M60 9 L66 0 L92 4 L98 20 L70 19z" fill="#17463a"/><path d="M66 0 L72 18 M76 1.4 L80 17 M86 3 L88 18" stroke="#0e2e26" stroke-width="0.5"/><path d="M60 9 L66 0 L92 4" stroke="#2a6a56" stroke-width="0.7" fill="none"/>
        <g class="pu ppause" style="--o:50% 100%;--t:3.2s;--p0:1;--p1:1.035;--q0:1">${spikes}<path d="M22 42 Q26 34 36 34 Q44 22 62 18 Q80 12.6 96 19 Q108 23 112 31 Q114 36 112 42z" fill="#1f5a4a"/><path d="M36 42 Q48 28 66 24 Q84 20 98 26 Q106 30 108 42z" fill="#2a6a56"/>
        ${[...Array(12)].map((_, i) => `<path d="M${46 + i * 5} ${30 - Math.sin((i / 11) * Math.PI) * 5} q1.6 1.4 3.2 0" stroke="#17463a" stroke-width="0.4" fill="none"/>`).join('')}</g>
        <path d="M22 40.6 Q30 31 42 36.6" stroke="#1f5a4a" stroke-width="3" fill="none" stroke-linecap="round"/><g class="sw ffast" style="--o:100% 100%;--t:2.6s;--ft:0.3s;--a0:-8deg;--a1:10deg"><path d="M23 40 q-3 -1 -4.4 -4 l3.4 0.6 l0.4 -3 q2.4 3 0.6 6.4z" fill="#123a30"/></g>`;
      const eye = `<ellipse cx="2" cy="-3.2" rx="2.6" ry="1.7" fill="#0e2e26"/>
        <g class="rng" style="--a:0;--b:1"><path d="M-0.2 -3 q2.2 1.4 4.4 0" stroke="#3a8a6e" stroke-width="0.5" fill="none"/></g>
        <g class="rng poff" style="--a:2;--b:3"><ellipse cx="2" cy="-3" rx="2" ry="0.6" fill="#ffb02e"/><ellipse cx="2" cy="-3" rx="0.3" ry="0.6" fill="#111"/></g>
        <g class="rng poff" style="--a:4;--b:5"><ellipse cx="2" cy="-3.2" rx="5" ry="3.4" fill="#ffb02e" fill-opacity="0.2"/><ellipse class="tw" style="--t:1.2s" cx="2" cy="-3.2" rx="2.1" ry="1.3" fill="#ffd23f"/><ellipse cx="2" cy="-3.2" rx="0.35" ry="1.3" fill="#111"/></g>
        <g class="pon son"><ellipse cx="2" cy="-3.2" rx="2.2" ry="1.5" fill="#ff2a2a"/><ellipse cx="2" cy="-3.2" rx="0.3" ry="1.5" fill="#111"/></g>`;
      const head = `<g transform="translate(121 32.4)"><g class="fgo pgo" style="--o:100% 100%;--fa:vsway 0.5s ease-in-out infinite alternate;--pa:vshake 0.09s linear 10 alternate">
        <path d="M9 -7 q6 -3 10 -9 q-1 7 -6 11z M12 -5 q6 -1 10 -5 q-2 6 -8 8z" fill="#e9e0c8"/>
        <path d="M-16 2 Q-17.4 -3 -11 -5 L-2 -8.4 Q8 -10.4 14 -5 Q17.4 0 13 5.4 Q2 8.4 -10 6.4 Q-15.4 5.4 -16 2z" fill="#2a6a56"/><path d="M-16 2 Q-17.4 -3 -11 -5 L-2 -8.4 Q8 -10.4 14 -5 Q6 -6 -2 -4 Q-10 -2 -16 2z" fill="#34806a"/>
        <path d="M-15.6 3 Q-6 5.6 4 4 Q10 3 13.6 4.6" stroke="#0e2e26" stroke-width="0.5" fill="none"/>${[-13, -10.4, -7.8, -5.2, -2.6, 0].map((x) => `<path d="M${x} 3.6 l0.6 1.5 l0.6 -1.3z" fill="#f4efe6"/>`).join('')}
        <ellipse cx="-13.2" cy="-1.4" rx="0.9" ry="0.5" fill="#0e2e26"/>${[5, 8, 11].map((x, i) => `<path d="M${x} -8 l1 -${2.4 - i * 0.4} l1 ${2 - i * 0.3}z" fill="#123a30"/>`).join('')}
        <g class="poff"><g transform="translate(-13.4 -2)"><g class="gr" style="--o:50% 100%;--s0:0.4;--ds:0.24">${[0, 1, 2].map((i) => `<circle class="bo" style="--t:${1.6 + i * 0.5}s;--by:-1.6px;--bx:${i % 2 ? -0.8 : 0.6}px" cx="${-i * 0.6}" cy="${-1.4 - i * 2}" r="${0.8 + i * 0.4}" fill="#b4b0b0" opacity="${0.5 - i * 0.1}"/>`).join('')}</g></g></g>
        ${eye}</g></g>`;
      const fire = `<g class="fon"><path class="pu" style="--o:100% 100%;--t:0.14s;--p0:0.96;--p1:1.04" d="M105 34 Q88 18 34 6 Q56 18 60 27 Q84 22 105 36z" fill="#ff7a1e"/><path class="pu" style="--o:100% 100%;--t:0.11s;--p0:0.95;--p1:1.05" d="M105 34.4 Q88 21 50 12 Q66 20 70 25.6 Q88 23.6 105 35.4z" fill="#ffe14a"/><ellipse cx="52" cy="14" rx="22" ry="10" fill="#ff7a1e" opacity="0.18"/></g>`;
      return `<defs>${grad('drsky', [[0, '#2a1a4a'], [0.6, '#8a3a4a'], [1, '#e8843a']])}<clipPath id="drm"><path d="${mouth}"/></clipPath></defs>
        <rect width="160" height="42" fill="#18121a"/>${[...Array(9)].map((_, i) => `<path d="M${f1(60 + i * 12 + r() * 4)} 0 l${f1(1.6 + r() * 2)} ${f1(4 + r() * 8)} l${f1(1.6 + r() * 2)} -${f1(4 + r() * 8)}z" fill="#241a22"/>`).join('')}<path d="M100 42 Q110 20 136 14 Q150 12 160 18 V42z" fill="#201820"/>
        <g clip-path="url(#drm)"><rect x="14" y="0" width="48" height="38" fill="url(#drsky)"/><circle cx="44" cy="12" r="3" fill="#fff2c4" opacity="0.9"/>${nstars(r, 8, 10, 0, 20, 56)}<path d="M14 36 L24 20 L30 27 L38 15 L46 26 L52 21 L62 36z" fill="#2a2038"/><path d="M38 15 l-2.4 3.4 l2 -0.6 l1.4 1.6 l1.4 -1.4z" fill="#e9e4ee" opacity="0.8"/>
          ${at(1, flyer(14, 20, -4, 0.8, false))}${at(3, flyer(24, 15, -9, 1.1, true))}${at(5, flyer(9, 24, -14, 0.6, true))}</g>
        <path d="${mouth}" fill="none" stroke="#0e0a10" stroke-width="1.4"/>
        <circle cx="80" cy="40" r="26" fill="#ffb02e" fill-opacity="0.07"/>${body}${fire}${hoard}
        ${egg(28, 33.6, '#e8e0c8', '#a89a78', 1, 0)}${egg(35.4, 34.6, '#7ac8c0', '#3a8a84', 3, 1)}${egg(42.6, 34, '#d88a7a', '#a8503a', 5, 2)}
        <path d="M103 41.6 l1 -3.4 l1.2 2.4 l1 -3 l1.2 2.8 l1 -2.4 l0.8 3.6z" fill="#e9e0c8"/><path d="M102 42 q4.4 -4 9 0z" fill="#2a6a56"/>
        ${head}
        <g class="pon"><rect class="bk" style="--t:0.3s" width="160" height="42" fill="#ff5a14" opacity="0.14"/>${[5, 8, 11].map((rad, i) => `<path class="pu" style="--t:0.3s;--dl:${-i * 0.1}s;--p0:0.8;--p1:1.2;--q0:0.3" d="M102 ${34 - rad} a${rad} ${rad} 0 0 0 0 ${rad * 2}" stroke="#fff" stroke-width="0.5" fill="none"/>`).join('')}</g>
        ${ground('#241c16', '#33281a', `${coins}${[[30, 60], [126, 74], [70, 90]].map(([x, y]) => `<path d="M${x} ${y} h5 M${x - 0.6} ${y - 0.5} v1 M${x + 5.6} ${y - 0.5} v1" stroke="#d9d2c0" stroke-width="0.6" stroke-linecap="round" opacity="0.5"/>`).join('')}<rect class="dn" style="--k:0.02" y="42" width="160" height="58" fill="#ffb02e"/>`)}`;
    },
    vip: { name: 'Wyrmkeeper Isolde', line: 'He only wakes for bad songs. No pressure.', skin: '#c98d62', hair: '#c8102e', clothes: '#2a6a56' },
    enter(api, p, { end, T }) {
      api.place(p, 110, -16);
      ride(api, p, '<svg viewBox="0 0 70 40"><path d="M10 26 q14 -8 34 -2 l14 -8 l-2 8 q-6 8 -22 8 q-14 0 -24 -6z" fill="#3ddc84"/><path d="M28 22 l-10 -20 l24 12 l6 10z" fill="#2a9a5a"/><path d="M10 26 l-10 4" stroke="#3ddc84" stroke-width="3" stroke-linecap="round"/><circle cx="54" cy="20" r="1.4" fill="#111"/><path d="M58 16 l4 -5 M55 15 l1 -6" stroke="#e9e0c8" stroke-width="1.6" stroke-linecap="round"/></svg>', T + 2700, { w: '14cqw', under: true });
      api.later(() => { api.move(p, 54, 56, { speed: 26, then: 'idle' }); api.rain('coin', 14); }, T);
      api.later(() => api.burst('🔥', 58, 46), T + 2000);
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2600);
      return T + 3200;
    },
    kit(api) {
      const big = '<svg viewBox="0 0 120 60"><path d="M10 36 q26 -14 62 -4 l24 -12 l12 2 l-6 10 q-12 14 -40 14 q-30 0 -52 -10z" fill="#2a6a56"/><path d="M48 30 l-22 -30 l48 16 l12 16z" fill="#17463a"/><path d="M40 4 l14 24 M56 8 l8 20" stroke="#0e2e26" stroke-width="1.4"/><path d="M10 36 l-10 6 l8 -1 l-3 6" stroke="#2a6a56" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="98" cy="24" r="2.4" fill="#ff2a2a"/><path d="M104 18 l8 -8 M98 16 l2 -10" stroke="#e9e0c8" stroke-width="2.4" stroke-linecap="round"/><path d="M108 28 l12 4 l-4 -6 l4 -6 l-12 4z" fill="#ff7a1e"/><path d="M110 28 l7 2 l-2 -3 l2 -3 l-7 2z" fill="#ffe14a"/></svg>';
      return {
        yells: ['YOU WOKE HIM!', 'DRAGON FOOD!', 'BOOO!', 'ROAST HIM!'],
        cheers: ['FIRE!', '🐉', 'WORTH ITS WEIGHT IN GOLD!', 'LEGENDARY!'],
        filler() { api.rain('coin', 40); api.later(() => api.callout('🐉 HE LOVES IT! EVEN ASLEEP 🐉', 50, 9, 2600), 400); },
        wreck() { api.later(() => api.callout('🔥 YOU WOKE THE DRAGON 🔥', 50, 25, 2800), 300); api.across('dragr flipx', big, 58, 2200, { delay: 900, rtl: true }); api.rain('coin', 24); api.later(() => { api.burst('🔥', 40, 56); api.burst('🔥', 70, 66); }, 1700); },
      };
    },
  };
})();
