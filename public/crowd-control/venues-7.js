// Venues: moon base, jungle temple ruins, Sunday farmers market, underground crystal cave, Bangkok night market, bamboo forest treehouse.
(function () {
  'use strict';
  const { V, F, M, S, tx, grad, f1, rnd, nstars, bulbs, perRound, ride, checker, cloud, rise } = window.CCV;
  const TH = 'font-family="Thonburi, Noto Sans Thai, Leelawadee UI, Tahoma, sans-serif" font-weight="700"';

  // ---- Moon base: Earth climbs over the horizon, the base adds a module every round, and everything is a bit floaty. ----
  V.moonbase = {
    scene: { name: 'Moon base', clothes: ['#f4f4f5', '#dfe6ee', '#ff7a1e', '#c0c6d0', '#f4f4f5', '#2ee6ff', '#ffd23f', '#e8eef4'], beams: ['#bfe6ff', '#fff'], hello: 'One small step, DJ! 🌙' },
    art(r, { ground }) {
      const dome = (x, y, w, a, k) => `<g class="${a ? 'at' : ''}" style="--at:${a}"><path d="M${x - w} ${y} a${w} ${w * 0.8} 0 0 1 ${w * 2} 0z" fill="#dfe6ee"/><path d="M${x - w * 0.8} ${y} a${w * 0.8} ${w * 0.62} 0 0 1 ${w * 1.6} 0z" fill="#12283e"/><path class="poff tw" style="--t:${2 + k * 0.4}s" d="M${x - w * 0.8} ${y} a${w * 0.8} ${w * 0.62} 0 0 1 ${w * 1.6} 0z" fill="#7dffc8" opacity="0.45"/>
        <path d="M${x - w * 0.5} ${y - w * 0.5} q${w * 0.2} -${w * 0.2} ${w * 0.5} -${w * 0.24}" stroke="#fff" stroke-width="0.3" fill="none" opacity="0.6"/><rect x="${x - w}" y="${y}" width="${w * 2}" height="1.2" fill="#aab4c2"/>${[-0.4, 0, 0.4].map((d, i) => `<path d="M${x + d * w} ${y - 0.4} v-${1.4 + (i % 2)} m-0.8 0.6 l0.8 -0.8 l0.8 0.8" stroke="#3ddc84" stroke-width="0.35" fill="none"/>`).join('')}
        <g class="son"><path d="M${x - w * 0.2} ${y - w * 0.7} l1 1.6 l-1.2 1.4 l1.6 1.8" stroke="#fff" stroke-width="0.3" fill="none"/></g></g>`;
      const tube = (x1, x2, y, a) => `<g class="at" style="--at:${a}"><rect x="${x1}" y="${y - 2}" width="${x2 - x1}" height="1.6" rx="0.8" fill="#c0c6d0"/>${[0.25, 0.5, 0.75].map((t) => `<rect x="${f1(x1 + (x2 - x1) * t)}" y="${y - 2}" width="0.3" height="1.6" fill="#8a94a2"/>`).join('')}</g>`;
      const earth = `<g class="mv" style="--dy:-3.6px"><g transform="translate(116 31) scale(1.55)"><circle r="7.6" fill="#2a7ad8" fill-opacity="0.16"/><circle r="6" fill="#2a6ac8"/><clipPath id="mbe"><circle r="6"/></clipPath><g clip-path="url(#mbe)"><g class="dr" style="--t:60s;--x0:-3px;--y0:0px;--x1:3px;--y1:0px"><path d="M-6 -2 q2 -3 5 -2 q2 1 1 3 q-2 2 -4 1z M1 1 q3 -1 5 1 q0 3 -3 4 q-3 -1 -2 -5z M-3 3 q2 0 2 2 q-1 1 -2 0z" fill="#3fa85a"/><path d="M-6 -4 q4 -1 7 0 M-2 5 q4 1 8 -1 M0 -1 q3 -1 6 -1" stroke="#fff" stroke-width="0.7" fill="none" opacity="0.7"/></g><circle cx="3" cy="-1" r="6.4" fill="#000" opacity="0.28" transform="translate(4 2)"/></g>
        <g class="fon"><circle class="pu" style="--t:0.4s;--p0:1;--p1:1.2;--q0:0.3" r="7" fill="none" stroke="#bfe6ff" stroke-width="0.5"/></g></g></g>`;
      const astro = (x, y, k, cls = '') => `<g transform="translate(${x} ${y})"><g class="bo fgo ${cls}" style="--t:${2.6 + k * 0.5}s;--by:-2.4px;--bx:${k % 2 ? 1 : -1}px;--o:50% 50%;--fa:spin360 1.2s linear infinite"><rect x="-1.2" y="-2.4" width="2.4" height="3" rx="0.8" fill="#f4f4f5"/><circle cy="-3.4" r="1.4" fill="#f4f4f5"/><circle cx="0.2" cy="-3.4" r="0.9" fill="#1a2a44"/><path d="M0.5 -3.9 l0.4 0.4" stroke="#bfe6ff" stroke-width="0.2"/><rect x="-1.9" y="-2.2" width="0.8" height="2.2" rx="0.3" fill="#c0c6d0"/><path d="M-1.2 -1.6 l-1.2 -1 M1.2 -1.6 l1.3 -1.2 M-0.6 0.6 l-0.3 1.4 M0.6 0.6 l0.5 1.3" stroke="#f4f4f5" stroke-width="0.7" stroke-linecap="round"/><rect x="-0.6" y="-1.8" width="1.2" height="0.5" fill="#ff7a1e"/></g></g>`;
      const lander = `<g transform="translate(128 34)"><path d="M-4 0 l-2.4 6 M4 0 l2.4 6 M-1.6 0 l-0.8 6 M1.6 0 l0.8 6" stroke="#c9a24a" stroke-width="0.5"/><path d="M-7 6 h1.6 M5.4 6 h1.6" stroke="#8a94a2" stroke-width="0.6"/><path d="M-4.4 0 l1.4 -5 h6 l1.4 5z" fill="#c9a24a"/><path d="M-4.4 0 l1.4 -5 h2 v5z" fill="#e2c36a"/><rect x="-1.4" y="-4" width="2.8" height="2" rx="0.3" fill="#12283e"/><rect class="poff tw" x="-1.4" y="-4" width="2.8" height="2" rx="0.3" fill="#ffd27a" opacity="0.6"/><path d="M-1 -5 l1 -2.4 l1 2.4z" fill="#c0c6d0"/><line x1="3" y1="-5" x2="5" y2="-9" stroke="#8a94a2" stroke-width="0.25"/><circle class="bk" style="--t:1.1s" cx="5" cy="-9.2" r="0.4" fill="#ff2a2a"/></g>`;
      const rover = `<g class="dr ppause" style="--t:34s;--x0:14px;--y0:40px;--x1:150px;--y1:40.6px"><g class="bo" style="--t:0.5s;--by:-0.3px"><rect x="-3.4" y="-3" width="6.8" height="1.8" rx="0.4" fill="#e8eef4"/><rect x="-1" y="-4.6" width="2.6" height="1.6" fill="#12283e"/><line x1="-2.6" y1="-3" x2="-3.4" y2="-6" stroke="#8a94a2" stroke-width="0.25"/><path d="M-4.4 -6.6 a1.4 1 0 0 0 2.2 0z" fill="#dfe6ee"/>${[-2.6, 0, 2.6].map((x) => `<circle cx="${x}" cy="-0.6" r="0.9" fill="#3a3d48"/>`).join('')}<circle class="tw" cx="3.6" cy="-2.4" r="0.35" fill="#fff6c4"/></g></g>`;
      let craters = '';
      for (let i = 0; i < 14; i += 1) { const x = r() * 160, y = 47 + r() * 50, w = 2 + r() * 5; craters += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(w)}" ry="${f1(w * 0.3)}" fill="#8a8f98"/><path d="M${f1(x - w)} ${f1(y)} a${f1(w)} ${f1(w * 0.3)} 0 0 0 ${f1(w * 2)} 0" stroke="#dfe2e8" stroke-width="0.3" fill="none"/>`; }
      return `<rect width="160" height="42" fill="#03040c"/>${nstars(r, 80, 30)}<g transform="rotate(-14 80 10)"><ellipse cx="80" cy="10" rx="90" ry="4" fill="#8a7ad8" fill-opacity="0.1"/></g>
        ${earth}<g class="zm" style="--t:7s;--x0:150px;--y0:2px;--x1:110px;--y1:18px"><path d="M0 0 l3 -1.2" stroke="#fff" stroke-width="0.3" stroke-linecap="round"/></g>
        <g class="fon">${[...Array(6)].map((_, i) => `<g class="zm" style="--t:${(1.2 + (i % 3) * 0.3).toFixed(1)}s;--dl:${(-i * 0.2).toFixed(1)}s;--x0:${36 + i * 18}px;--y0:-2px;--x1:${12 + i * 18}px;--y1:22px"><path d="M0 0 l2.4 -2.4" stroke="#fff" stroke-width="0.35" stroke-linecap="round"/></g>`).join('')}</g>
        <path d="M0 33 q16 -5 30 -2 q10 -6 24 -2 q14 -5 30 -1 q16 -6 34 -1 q14 -5 42 2 V42 H0z" fill="#6a6f7a"/><path d="M0 36 q30 -4 60 -2 q40 -3 100 2 V42 H0z" fill="#9a9fa8"/>
        ${[[70, 35.6, 3], [146, 38, 5]].map(([x, y, w]) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.28}" fill="#6a6f7a"/>`).join('')}
        ${dome(41, 35.4, 12, 0, 0)}${dome(24.4, 35, 4.8, 1, 1)}<g class="at" style="--at:2"><rect x="53.6" y="27" width="0.5" height="8" fill="#8a94a2"/>${[0, 1].map((i) => `<g transform="translate(53.8 ${27.4 + i * 3}) rotate(-14)"><rect x="-3.4" y="-1" width="6.8" height="2" fill="#1a3a7a" stroke="#c0c6d0" stroke-width="0.2"/><path d="M-1.2 -1 v2 M1.2 -1 v2" stroke="#5a8ad8" stroke-width="0.2"/></g>`).join('')}</g>${tube(104, 108, 36, 3)}${dome(113.4, 36, 6, 3, 3)}
        <g class="at" style="--at:4"><rect x="40.8" y="18" width="0.5" height="8" fill="#8a94a2"/><g class="sw" style="--o:50% 100%;--t:7s;--a0:-24deg;--a1:24deg"><path d="M37.2 18.4 a3.8 2.8 0 0 0 7.6 0z" fill="#e8eef4"/><line x1="41" y1="18.4" x2="41" y2="15.4" stroke="#8a94a2" stroke-width="0.3"/></g></g>
        <g class="at" style="--at:5"><rect x="24" y="14" width="18" height="6.4" rx="0.5" fill="#0a0c14" stroke="#8a94a2" stroke-width="0.3"/>${tx(33, 16.6, 'WELCOME TO', 1.5, '#7dffc8', M)}${tx(33, 19.4, 'THE MOON', 2.2, '#fff', M)}</g>
        <rect x="64" y="5" width="32" height="6" rx="0.6" fill="#0a0c14" stroke="#5a6470" stroke-width="0.4"/>${tx(72, 9.2, 'GRAVITY', 2, '#7dffc8', M)}<g class="foff poff">${tx(88, 9.3, '16%', 2.8, '#ff9a2e', M)}</g><g class="fon">${tx(88, 9.3, '0%', 2.8, '#fff', M, 'class="bk" style="--t:0.3s"')}</g><g class="pon">${tx(88, 9.3, 'LEAK', 2.4, '#ff2a2a', M, 'class="bk" style="--t:0.3s"')}</g>
        <rect x="60.4" y="12" width="6" height="4" rx="0.4" fill="#0a0c14"/>${tx(63.4, 13.6, 'CREW', 0.9, '#8a94a2', M)}${perRound(63.4, 15.4, ['6', '9', '14', '22', '31', '48'], 1.5, '#ffd23f')}
        <line x1="104" y1="38" x2="104" y2="29" stroke="#c0c6d0" stroke-width="0.3"/><g class="sfall" style="--fx:30px;--fy:-20px;--fr:300deg;--fd:0.4s"><rect x="104" y="29" width="5" height="3" fill="#ff4d14"/><circle cx="106.5" cy="30.5" r="0.9" fill="#111"/><circle cx="106.5" cy="30.5" r="0.3" fill="#ff4d14"/></g>
        ${lander}${rover}${astro(50, 20, 0)}${astro(98, 20, 1)}<g class="at" style="--at:3">${astro(58, 12, 2)}</g>
        <g class="pon"><circle class="bk" style="--t:0.25s" cx="41" cy="22.6" r="1.4" fill="#ff2a2a"/>${[0, 1, 2, 3].map((i) => `<g class="pgo" style="--pa:vflyby 1.8s ${(i * 0.2).toFixed(1)}s ease-in both;--x0:0px;--y0:0px;--x1:${60 + i * 20}px;--y1:${-40 - i * 6}px"><rect x="${36 + i * 3}" y="${30 - i}" width="1.6" height="1.2" fill="${['#ff7a1e', '#f4f4f5', '#ffd23f', '#2ee6ff'][i]}"/></g>`).join('')}</g>
        ${ground('#8a8f98', '#b4b8c0', `${craters}${[...Array(10)].map(() => `<path d="M${f1(r() * 160)} ${f1(46 + r() * 50)} h1.4 m0.8 0.8 h1.2" stroke="#6a6f7a" stroke-width="0.4"/>`).join('')}`)}`;
    },
    vip: { name: 'Commander Luna', line: 'Houston, we have a banger. I hope.', skin: '#a86b43', hair: '#151515', clothes: '#f4f4f5' },
    enter(api, p, { end, T }) {
      api.place(p, 40, -20);
      ride(api, p, '<svg viewBox="0 0 50 50"><path d="M12 30 l-8 18 M38 30 l8 18" stroke="#c9a24a" stroke-width="2"/><path d="M10 30 l5 -18 h20 l5 18z" fill="#c9a24a"/><path d="M10 30 l5 -18 h7 v18z" fill="#e2c36a"/><path d="M19 12 l6 -10 l6 10z" fill="#c0c6d0"/><path d="M18 30 q7 16 14 0z" fill="#ffb02e"/><path d="M21 30 q4 9 8 0z" fill="#fff6c4"/></svg>', T + 2900, { w: '9cqw', under: true });
      api.later(() => { api.move(p, 50, 56, { speed: 13, then: 'idle' }); api.burst('🔥', 40, 8); }, T);
      api.later(() => api.burst('💨', 50, 62), T + 2500);
      api.later(() => api.move(p, ...end, { speed: 11, then: 'idle' }), T + 2800);
      return T + 3500;
    },
    kit(api) {
      return {
        yells: ['ABORT!', 'NO SIGNAL!', 'BOOO!', 'SEND HIM TO THE DARK SIDE!'],
        cheers: ['LIFTOFF!', '🌙', 'OVER THE MOON!', 'ONE GIANT LEAP!'],
        filler() { rise(api, 'starp', 44, 3200); api.later(() => api.callout('🌙 ZERO GRAVITY! EVERYBODY FLOAT 🌙', 50, 9, 2600), 400); },
        wreck() { api.later(() => api.callout('🚨 WHO OPENED THE AIRLOCK? 🚨', 50, 25, 2800), 500); api.sweep('v-white', [{ opacity: 0 }, { opacity: 0.7, offset: 0.1 }, { opacity: 0 }], 800); [30, 55, 78].forEach((x, k) => api.later(() => api.burst('💨', x, 20 + k * 8), 300 + k * 200)); },
      };
    },
  };

  // ---- Jungle temple ruins: torches light one by one and the stone idol's eyes glow brighter with every round. ----
  V.jungle = {
    scene: { name: 'Jungle temple ruins', clothes: ['#c9a24a', '#2f6a3a', '#b8452f', '#f4efe6', '#7a4a2a', '#e8742c', '#1d8a8a', '#d9c7a1'], beams: ['#ffcf7a', '#7dffc8'], hello: 'Mind the traps, DJ! 🗿' },
    art(r, { ground, rays }) {
      const step = (i) => { const w = 23 - i * 3.6, y = 27 - (i + 1) * 4.2; return `<rect x="${80 - w}" y="${y}" width="${w * 2}" height="4.2" fill="${i % 2 ? '#6a6a5a' : '#75755f'}"/><rect x="${80 - w}" y="${y}" width="${w * 2}" height="0.6" fill="#8a8a70"/>${[...Array(Math.max(1, 5 - i))].map((_, k) => `<path d="M${f1(80 - w + 2 + k * ((w * 2 - 4) / Math.max(1, 4 - i)))} ${y + 1.4} h1.6 v1.6 h-1.6z" fill="none" stroke="#55554a" stroke-width="0.25"/>`).join('')}`; };
      const torch = (x, y, a) => `<rect x="${x - 0.3}" y="${y}" width="0.6" height="3.4" fill="#5a3418"/><path d="M${x - 0.9} ${y} h1.8 l-0.4 1 h-1z" fill="#3a2412"/><g class="${a ? 'at' : ''}" style="--at:${a}"><g class="poff"><circle cx="${x}" cy="${y - 1}" r="3" fill="#ffb347" fill-opacity="0.14"/><path class="pu ffast" style="--o:50% 100%;--t:${0.3 + (x % 3) * 0.06}s;--ft:0.12s;--p0:0.75;--p1:1.25" d="M${x - 0.9} ${y} q-0.4 -1.8 0.9 -3.2 q1.3 1.4 0.9 3.2z" fill="#ff9a2e"/><path d="M${x - 0.4} ${y} q-0.1 -1 0.4 -1.6 q0.5 0.6 0.4 1.6z" fill="#ffe14a"/></g></g>`;
      const idol = `<rect x="72.6" y="1" width="14.8" height="9.2" rx="1" fill="#7f7f68"/><rect x="72.6" y="1" width="3.6" height="9.2" fill="#6a6a56"/><path d="M74 2.4 h12 M74 9 h12" stroke="#55554a" stroke-width="0.4"/>
        <rect x="75.6" y="3.6" width="3.2" height="2.2" fill="#2a2a22"/><rect x="81.2" y="3.6" width="3.2" height="2.2" fill="#2a2a22"/><g class="poff"><rect class="dn" style="--k:0.2" x="75.6" y="3.6" width="3.2" height="2.2" fill="#3dffb0"/><rect class="dn" style="--k:0.2" x="81.2" y="3.6" width="3.2" height="2.2" fill="#3dffb0"/></g>
        <g class="fon"><rect class="bk" style="--t:0.2s" x="75.6" y="3.6" width="3.2" height="2.2" fill="#fff"/><rect class="bk" style="--t:0.2s" x="81.2" y="3.6" width="3.2" height="2.2" fill="#fff"/><polygon points="77,5.8 78,5.8 60,42 40,42" fill="#3dffb0" fill-opacity="0.16"/><polygon points="82,5.8 83,5.8 120,42 100,42" fill="#3dffb0" fill-opacity="0.16"/></g>
        <g class="pon"><rect class="bk" style="--t:0.3s" x="75.6" y="3.6" width="3.2" height="2.2" fill="#ff2a2a"/><rect class="bk" style="--t:0.3s" x="81.2" y="3.6" width="3.2" height="2.2" fill="#ff2a2a"/></g>
        <path d="M79.4 6 h1.2 v1.4 h-1.2z" fill="#55554a"/><path d="M76.4 8 h7.2 v1 h-7.2z M77.6 8 v1 M79.2 8 v1 M80.8 8 v1 M82.4 8 v1" stroke="#2a2a22" stroke-width="0.3" fill="#3a3a30"/><path d="M72.6 4 h-1.6 v3 h1.6 M87.4 4 h1.6 v3 h-1.6" fill="#7f7f68" stroke="#55554a" stroke-width="0.3"/>
        <g class="son"><path d="M80 1 l-1 2.4 l1.6 1.6 l-1.2 2.6 l1 2.6" stroke="#2a2a22" stroke-width="0.4" fill="none"/></g>`;
      const vine = (x, len, k) => `<path class="sw" style="--o:50% 0;--t:${3 + k * 0.5}s;--a0:-4deg;--a1:5deg;--dl:${-k * 0.6}s" d="M${x} 0 q${k % 2 ? 2 : -2} ${len * 0.5} 0 ${len} m0 -${f1(len * 0.3)} q1.4 -0.4 1.8 0.8 m-1.8 -${f1(len * 0.3)} q-1.4 -0.2 -1.8 1" stroke="#2f6a3a" stroke-width="0.6" fill="none"/>`;
      const leaf = (x, y, s, rot, c) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path class="sw" style="--o:0 100%;--t:${3.4 + (x % 4) * 0.4}s;--a0:-3deg;--a1:4deg" d="M0 0 q-3 -8 0 -16 q4 8 0 16z" fill="${c}"/><path d="M0 0 v-15" stroke="#1f4a28" stroke-width="0.25"/></g>`;
      const monkey = (x, y, a, k) => `<g class="at" style="--at:${a}"><g transform="translate(${x} ${y})"><g class="sw fgo" style="--o:50% 0;--t:${1.6 + k * 0.3}s;--a0:-16deg;--a1:18deg;--fa:vsway 0.3s ease-in-out infinite alternate"><line x1="0" y1="-8" x2="0" y2="0" stroke="#2f6a3a" stroke-width="0.4"/><ellipse cx="0" cy="2" rx="1.3" ry="1.6" fill="#7a4a2a"/><circle cx="0" cy="-0.2" r="1.2" fill="#7a4a2a"/><ellipse cx="0" cy="0" rx="0.8" ry="0.7" fill="#d9b98a"/><circle cx="-1.2" cy="-0.4" r="0.4" fill="#7a4a2a"/><circle cx="1.2" cy="-0.4" r="0.4" fill="#7a4a2a"/><path d="M0.8 3 q2 1 1.4 3" stroke="#7a4a2a" stroke-width="0.4" fill="none"/><path d="M-0.4 0.6 l-0.4 -2 M0.6 3.4 l0.6 1.4 M-0.6 3.4 l-0.6 1.4" stroke="#7a4a2a" stroke-width="0.5"/></g></g></g>`;
      const toucan = `<g transform="translate(116 12)"><path d="M-8 1 h14" stroke="#5a3418" stroke-width="0.8"/><g class="bo" style="--t:1.6s;--by:-0.3px"><ellipse cx="0" cy="-1.6" rx="1.4" ry="2" fill="#111"/><ellipse cx="0.4" cy="-2.6" rx="0.9" ry="1" fill="#fff"/><path d="M0.8 -3.2 q3.4 -0.8 4 1 q-2 0.6 -4 0.2z" fill="#ff9f1c"/><path d="M3.6 -2.6 q1 0 1.2 0.5" stroke="#c8102e" stroke-width="0.4" fill="none"/><circle cx="0.6" cy="-3" r="0.25" fill="#111"/><path d="M-0.6 0.2 v0.9" stroke="#111" stroke-width="0.3"/><path d="M-1 -0.4 l-1.4 2.6" stroke="#111" stroke-width="0.7"/></g></g>`;
      const fall = `<rect x="22" y="8" width="6" height="30" fill="#bfe6f0"/>${[0, 1, 2].map((i) => `<line class="wf poff" style="animation-delay:${-i * 0.17}s" x1="${23.4 + i * 1.6}" y1="8" x2="${23.4 + i * 1.6}" y2="38" stroke="#7ac0d8" stroke-width="0.5" stroke-dasharray="2.4 2"/>`).join('')}<path d="M18 8 q8 -4 14 0 v2 h-14z" fill="#4a4a3e"/>${[0, 1, 2].map((i) => `<ellipse class="pu poff" style="--t:${1 + i * 0.3}s;--p0:0.7;--p1:1.3;--q0:0.3" cx="${23 + i * 2}" cy="37.6" rx="3" ry="1.2" fill="#fff" opacity="0.7"/>`).join('')}<path d="M16 42 q2 -5 8 -5 q8 0 12 5z" fill="#3aa0b8"/>`;
      let moss = '';
      for (let i = 0; i < 16; i += 1) moss += `<ellipse cx="${f1(r() * 160)}" cy="${f1(46 + r() * 50)}" rx="${f1(2 + r() * 5)}" ry="${f1(0.6 + r())}" fill="#3f6a34" opacity="0.5"/>`;
      return `<defs>${grad('jgsky', [[0, '#0e2a24'], [0.6, '#1f4a34'], [1, '#3a6a3e']])}</defs><rect width="160" height="42" fill="url(#jgsky)"/><rect class="dn" style="--k:0.1" width="160" height="42" fill="#041410"/>
        ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${i * 22 - 4} 42 V${10 + (i * 7) % 9} q6 -8 12 -2 q6 -6 12 2 V42z" fill="${i % 2 ? '#14382a' : '#1a4430'}"/>`).join('')}
        <polygon points="74,0 86,0 104,42 56,42" fill="#fff6c4" fill-opacity="0.06"/>
        ${[0, 1, 2, 3, 4].map(step).join('')}<rect x="76.4" y="14.4" width="7.2" height="12.6" fill="#1a1a14"/><path d="M76.4 14.4 h7.2 l-1 -1.6 h-5.2z" fill="#55554a"/><g class="poff"><rect class="dn" style="--k:0.12" x="76.4" y="14.4" width="7.2" height="12.6" fill="#ffb347"/></g>
        ${idol}
        ${torch(60, 23, 0)}${torch(100, 23, 0)}${torch(64.6, 18.6, 1)}${torch(95.4, 18.6, 2)}${torch(68.4, 14.4, 3)}${torch(91.6, 14.4, 4)}${torch(72, 10.2, 5)}${torch(88, 10.2, 5)}
        <path d="M57 27 q3 -2 2 -6 q3 1 4 -3 M103 27 q-3 -3 -2 -7 q-3 0 -3 -3" stroke="#3f7a3a" stroke-width="0.7" fill="none"/>${[[58, 21], [62, 18.4], [101, 20], [98.4, 17.4], [66, 12]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.2" ry="0.6" fill="#3f7a3a"/>`).join('')}
        ${fall}<g transform="translate(40 36)"><rect x="-3" y="-8" width="6" height="14" fill="#75755f"/><rect x="-3.6" y="-9" width="7.2" height="1.4" fill="#8a8a70"/><g class="sfall" style="--o:50% 100%;--fx:2px;--fy:2px;--fr:70deg;--fd:0.5s"><rect x="-2.4" y="-15" width="4.8" height="6" fill="#7f7f68"/><circle cx="-1" cy="-12.6" r="0.6" fill="#2a2a22"/><circle cx="1" cy="-12.6" r="0.6" fill="#2a2a22"/><rect x="-1.2" y="-11" width="2.4" height="0.8" fill="#2a2a22"/></g></g>
        <g transform="translate(130 38)"><ellipse cx="0" cy="0" rx="5" ry="1.4" fill="#5a3418"/><path d="M-4.6 0 v-3.6 h9.2 v3.6" fill="#7a4a2a"/><ellipse cx="0" cy="-3.6" rx="4.6" ry="1.3" fill="#3a2412"/>${[[-2.4, '#ffd23f'], [0, '#e2c36a'], [2.2, '#ffd23f'], [-1, '#fff2a8']].map(([x, c], i) => `<circle class="${i % 2 ? 'tw' : ''}" cx="${x}" cy="${-4 - (i % 2) * 0.6}" r="1" fill="${c}"/>`).join('')}<path class="tw" style="--t:0.7s" d="M3.4 -6 l0.3 0.9 l0.9 0.3 l-0.9 0.3 l-0.3 0.9 l-0.3 -0.9 l-0.9 -0.3 l0.9 -0.3z" fill="#fff"/></g>
        ${toucan}${monkey(50, 8, 2, 0)}${monkey(108, 9, 4, 1)}
        <rect x="104" y="18.4" width="13" height="6" rx="0.5" fill="#5a3a22" stroke="#3a2412" stroke-width="0.3"/>${tx(110.5, 20.6, 'TORCHES LIT', 1.2, '#efe2c0')}<g class="soff">${perRound(110.5, 23.4, ['2', '3', '4', '5', '6', '8'], 2.2, '#ffb347', F)}</g><g class="son">${tx(110.5, 23.4, 'TRAP!', 2, '#ff5a4a')}</g>
        ${vine(30, 16, 0)}${vine(46, 11, 1)}${vine(64, 7, 2)}${vine(96, 8, 3)}${vine(124, 13, 4)}${vine(136, 18, 5)}
        ${leaf(20, 44, 1.5, 24, '#2f6a3a')}${leaf(26, 44, 1.2, 50, '#3f7a3a')}${leaf(140, 44, 1.5, -24, '#2f6a3a')}${leaf(134, 44, 1.2, -52, '#3f7a3a')}
        ${[...Array(12)].map(() => `<circle class="tw" style="--t:${(0.8 + r() * 1.2).toFixed(1)}s;--dl:${(-r() * 2).toFixed(1)}s" cx="${f1(22 + r() * 116)}" cy="${f1(8 + r() * 30)}" r="0.28" fill="#d8ff7a"/>`).join('')}
        ${ground('#3a3a2e', '#5f5f4a', `${checker('#4a4a3a', 10, 5, 0.6)}${moss}`)}`;
    },
    vip: { name: 'Dakota Stone', line: 'I dodged six traps to get here. Play something worth it.', skin: '#c68a5a', hair: '#3a2412', clothes: '#c9a24a' },
    enter(api, p, { end, T }) {
      api.place(p, 16, -8);
      ride(api, p, '<svg viewBox="0 0 10 70"><path d="M5 0 q3 20 0 40 q-3 16 0 30" stroke="#2f6a3a" stroke-width="2.4" fill="none"/><path d="M5 18 q5 -2 6 3 M5 40 q-5 -1 -6 4" stroke="#3f8a4a" stroke-width="2" fill="none"/></svg>', T + 2200, { w: '2cqw', under: false });
      api.later(() => { api.move(p, 48, 56, { speed: 30, then: 'idle' }); api.rain('leafp', 20); }, T);
      api.later(() => { api.burst('💨', 48, 60); api.say(p, 'MADE IT.', 1200); }, T + 1600);
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2500);
      return T + 3200;
    },
    kit(api) {
      const boulder = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#75755f"/><path d="M8 12 q8 -6 16 -2 M12 28 q6 4 14 0 M26 14 l6 8 M10 18 l4 6" stroke="#55554a" stroke-width="2" fill="none"/><circle cx="14" cy="14" r="3" fill="#8a8a70"/></svg>';
      return {
        yells: ['CURSED!', 'IT\'S A TRAP!', 'BOOO!', 'FEED HIM TO THE IDOL!'],
        cheers: ['TREASURE!', '🗿', 'THE IDOL APPROVES!', 'LEGENDARY!'],
        filler() { api.rain('leafp', 40); api.rain('coin', 16); api.later(() => api.callout('🗿 THE IDOL AWAKENS. IT LIKES THIS ONE 🗿', 50, 9, 2600), 400); },
        wreck() { api.later(() => api.callout('🪨 YOU SET OFF THE BOULDER. RUN! 🪨', 50, 25, 2800), 400); api.across('boulder', boulder, 60, 2600, { delay: 900 }); api.later(() => api.burst('💥', 80, 60), 2600); },
      };
    },
  };

  // ---- Sunday farmers market: a stall opens every round, and the watermelon cart is one bad song from disaster. ----
  V.market = {
    scene: { name: 'Sunday farmers market', clothes: ['#e8742c', '#7ab85a', '#f4efe6', '#ffd23f', '#c8102e', '#5a8ad8', '#d9c7a1', '#ff9fc0'], beams: ['#fff2c4', '#ffd9a0'], hello: 'Fresh picks only, DJ! 🍅' },
    art(r, { ground }) {
      const stall = (x, a, c, sign, goods) => `<g class="${a ? 'at' : ''}" style="--at:${a}"><rect x="${x}" y="24" width="0.6" height="18" fill="#7a5230"/><rect x="${x + 15.4}" y="24" width="0.6" height="18" fill="#7a5230"/><rect x="${x}" y="33" width="16" height="9" fill="#a8743c"/><rect x="${x - 0.6}" y="32.2" width="17.2" height="1.2" fill="#c9965a"/>${[0, 1, 2, 3].map((i) => `<line x1="${x + 1 + i * 4.6}" y1="34" x2="${x + 1 + i * 4.6}" y2="42" stroke="#8a5a2a" stroke-width="0.25"/>`).join('')}
        <path d="M${x - 1.4} 24.6 h18.8 l-1.4 -4 h-16z" fill="${c}"/>${[0, 1, 2, 3].map((i) => `<path d="M${x + 1 + i * 4.6} 24.6 h2.3 l-0.3 -4 h-1.9z" fill="#fff" opacity="0.85"/>`).join('')}${[...Array(8)].map((_, i) => `<path d="M${x - 1.4 + i * 2.35} 24.6 q1.18 1.6 2.35 0z" fill="${i % 2 ? '#fff' : c}"/>`).join('')}
        <rect x="${x + 3}" y="26.4" width="10" height="3" rx="0.3" fill="#2a2a24"/>${tx(x + 8, 28.6, sign, 1.6, '#fff')}${goods(x)}</g>`;
      const crate = (x, y, c, n = 5) => `<rect x="${x}" y="${y}" width="4.6" height="1.8" fill="#8a5a2a"/>${[...Array(n)].map((_, i) => `<circle cx="${f1(x + 0.7 + i * (3.2 / (n - 1)))}" cy="${y - 0.2 - (i % 2) * 0.5}" r="0.75" fill="${c}"/>`).join('')}`;
      const juggle = (x, c) => `<g class="fon">${[0, 1, 2].map((i) => `<g class="bo" style="--t:${0.5 + i * 0.08}s;--dl:${-i * 0.17}s;--by:-7px;--bx:${(i - 1) * 2.4}px"><circle cx="${x + 8 + (i - 1) * 2}" cy="30" r="0.9" fill="${c}"/></g>`).join('')}</g>`;
      const veg = (x) => `${crate(x + 1.2, 31, '#e5322d')}${crate(x + 6, 31, '#ff9f1c')}${crate(x + 10.6, 31, '#7ab85a', 4)}${juggle(x, '#e5322d')}`;
      const flowers = (x) => `${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${x + 2 + i * 2.4} 32.4 v-${2 + (i % 2)}" stroke="#3f7a3a" stroke-width="0.35"/><circle class="${i % 2 ? '' : 'sw'}" style="--o:50% 100%;--t:2.4s;--a0:-8deg;--a1:8deg" cx="${x + 2 + i * 2.4}" cy="${30 - (i % 2)}" r="1" fill="${['#ff6fa8', '#ffd23f', '#a855f7', '#ff7a1e', '#f4f4f5', '#e5322d'][i]}"/><rect x="${x + 1.3 + i * 2.4}" y="31.6" width="1.4" height="1" fill="#5a8ad8"/>`).join('')}${juggle(x, '#ff6fa8')}`;
      const bread = (x) => `${[0, 1, 2].map((i) => `<ellipse cx="${x + 3 + i * 4.8}" cy="31.4" rx="2" ry="1" fill="#c9862a"/><path d="M${x + 2 + i * 4.8} 31 l0.6 0.7 m0.6 -0.9 l0.6 0.7 m0.6 -0.9 l0.6 0.7" stroke="#8a5a1e" stroke-width="0.2"/>`).join('')}<path d="M${x + 11} 32.4 l3.4 -3.4" stroke="#d9a04a" stroke-width="1.1" stroke-linecap="round"/>${juggle(x, '#c9862a')}`;
      const honey = (x) => `${[0, 1, 2, 3].map((i) => `<rect x="${x + 2 + i * 3.4}" y="${30 - (i % 2) * 0.6}" width="2" height="${2.4 + (i % 2) * 0.6}" rx="0.4" fill="#ffb02e"/><rect x="${x + 2 + i * 3.4}" y="${29.6 - (i % 2) * 0.6}" width="2" height="0.6" fill="#f4efe6"/>`).join('')}<g class="dr" style="--t:5s;--x0:${x + 2}px;--y0:28px;--x1:${x + 14}px;--y1:26px"><ellipse class="bo" style="--t:0.3s;--by:-0.6px" rx="0.6" ry="0.4" fill="#ffd23f" stroke="#111" stroke-width="0.15"/></g>${juggle(x, '#ffb02e')}`;
      const cheese = (x) => `${[0, 1, 2].map((i) => `<path d="M${x + 2 + i * 4.6} 32.4 l3.4 0 l0 -2.2z" fill="#ffd23f"/><circle cx="${x + 4.4 + i * 4.6}" cy="31.6" r="0.3" fill="#e2b01e"/>`).join('')}${juggle(x, '#ffd23f')}`;
      // The watermelon cart. It tips over on a trainwreck.
      const cart = `<g transform="translate(113 38)"><g class="sfall" style="--o:100% 100%;--fx:1px;--fy:0px;--fr:62deg;--fd:0.5s"><path d="M-8 -3 h14 l-1.4 3.4 h-11.2z" fill="#3f7a3a"/><path d="M-8 -3 h14" stroke="#2f5a2a" stroke-width="0.6"/><path d="M6 -3 l4 -3" stroke="#7a5230" stroke-width="0.7"/><circle cx="-4" cy="1.4" r="1.7" fill="#7a5230"/><circle cx="-4" cy="1.4" r="0.5" fill="#d9c7a1"/><circle cx="3" cy="1.4" r="1.7" fill="#7a5230"/><circle cx="3" cy="1.4" r="0.5" fill="#d9c7a1"/>
        ${[[-5.4, -4.4], [-2, -4.6], [1.4, -4.4], [4.4, -4.2], [-3.6, -6.6], [0, -6.8], [3, -6.4], [-1.6, -8.8]].map(([x, y], i) => `<g class="${i > 2 ? 'at' : ''}" style="--at:${Math.max(0, i - 2)}"><ellipse cx="${x}" cy="${y}" rx="1.9" ry="1.5" fill="#2f8f4a"/><path d="M${x - 1.4} ${y} q1.4 -1.6 2.8 0 M${x - 1.4} ${y + 0.5} q1.4 1.4 2.8 0" stroke="#1f6a34" stroke-width="0.3" fill="none"/></g>`).join('')}</g>
        <g class="son">${[[-12, 2, 20], [-17, 3, -30]].map(([x, y, a]) => `<path d="M${x - 1.8} ${y} a1.8 1.5 0 0 1 3.6 0z" fill="#e5322d" stroke="#2f8f4a" stroke-width="0.5" transform="rotate(${a} ${x} ${y})"/>`).join('')}<ellipse cx="-14" cy="3.4" rx="4" ry="0.7" fill="#e5322d" opacity="0.5"/></g></g>
        <rect x="103" y="26" width="10" height="5.4" fill="#2a2a24" stroke="#7a5230" stroke-width="0.4"/>${tx(108, 28.2, 'MELONS', 1.4, '#fff')}<g class="soff">${perRound(108, 30.6, ['$5', '$5', '$4', '$4', '$3', '$2'], 2, '#7dff9a', F)}</g><g class="son">${tx(108, 30.6, 'FREE', 1.8, '#ff5a4a')}</g><rect x="107.7" y="31.4" width="0.6" height="6" fill="#7a5230"/>`;
      const dog = `<g class="dr ppause" style="--t:26s;--x0:20px;--y0:41.4px;--x1:142px;--y1:41.4px"><g class="bo" style="--t:0.3s;--by:-0.3px"><ellipse cx="0" cy="-1.4" rx="2" ry="0.9" fill="#c9862a"/><circle cx="2" cy="-2.2" r="0.9" fill="#c9862a"/><path d="M2.6 -2 h0.9" stroke="#3a2412" stroke-width="0.4"/><path d="M1.6 -3 l-0.2 -0.8 M2.4 -3 l0.4 -0.7" stroke="#8a5a1e" stroke-width="0.5"/><path class="sw" style="--o:100% 100%;--t:0.2s;--a0:-20deg;--a1:30deg" d="M-2 -1.6 l-1.4 -1.2" stroke="#c9862a" stroke-width="0.5"/><path d="M-1.2 -0.6 v1 M1.2 -0.6 v1" stroke="#c9862a" stroke-width="0.5"/></g></g>`;
      let bunt = '';
      for (let i = 0; i < 22; i += 1) { const t = i / 21, x = 22 + t * 116, y = 3 + 6 * 4 * t * (1 - t) * 0.5; bunt += `<path class="sw" style="--o:50% 0;--t:${2 + (i % 3) * 0.3}s;--a0:-7deg;--a1:7deg" d="M${f1(x - 1.4)} ${f1(y)} h2.8 l-1.4 2.6z" fill="${['#e5322d', '#ffd23f', '#5a8ad8', '#7ab85a'][i % 4]}"/>`; }
      let cobble = '';
      for (let j = 0; j < 7; j += 1) for (let i = 0; i < 12; i += 1) cobble += `<ellipse cx="${f1(i * 14 + (j % 2) * 7 + r() * 2)}" cy="${f1(46 + j * 8)}" rx="${f1(4 + j * 0.5)}" ry="${f1(1.2 + j * 0.2)}" fill="none" stroke="#a89a80" stroke-width="0.3" opacity="0.6"/>`;
      return `<defs>${grad('mksk', [[0, '#7ac0f0'], [0.7, '#cfeaf8'], [1, '#fff2d0']])}</defs><rect width="160" height="42" fill="url(#mksk)"/>
        <g class="mv" style="--dy:-1.6px"><circle cx="44" cy="14" r="5.6" fill="#fff2a8" fill-opacity="0.4"/><circle cx="44" cy="14" r="3.6" fill="#ffe14a"/></g>
        <g class="dr" style="--t:70s;--x0:-20px;--y0:8px;--x1:170px;--y1:7px">${cloud(0, 0, 1.6, '#fff', 0.95)}</g><g class="dr" style="--t:95s;--dl:-45s;--x0:-20px;--y0:15px;--x1:170px;--y1:14px">${cloud(0, 0, 1.1, '#fff', 0.9)}</g>
        <path d="M0 30 q20 -10 44 -5 q24 -9 50 -3 q26 -8 66 2 V42 H0z" fill="#8ac06a"/><path d="M0 34 q40 -6 80 -3 q40 -4 80 2 V42 H0z" fill="#6aa850"/>
        <rect x="118" y="17" width="8" height="7" fill="#b83a2a"/><path d="M117 17 l5 -4 l5 4z" fill="#8a2a1e"/><rect x="120.6" y="20" width="2.8" height="4" fill="#f4efe6"/><rect x="128" y="14" width="3" height="10" fill="#c0c6d0"/><path d="M128 14 a1.5 1.5 0 0 1 3 0z" fill="#8a94a2"/>
        ${[...Array(4)].map((_, i) => `<path d="M${96 + i * 5} 26 q0.6 -4 0 -6" stroke="#5a3418" stroke-width="0.5"/><circle cx="${96 + i * 5}" cy="19" r="2.2" fill="#3f8a3a"/>${i % 2 ? `<circle cx="${96.6 + i * 5}" cy="19.4" r="0.4" fill="#e5322d"/>` : ''}`).join('')}
        <path d="M22 3 q58 12 116 0" stroke="#7a5230" stroke-width="0.2" fill="none"/>${bunt}
        <rect x="62" y="6" width="36" height="7" rx="0.6" fill="#2a2a24" stroke="#7a5230" stroke-width="0.6"/>${tx(80, 9, 'FRESH TODAY', 1.8, '#f4efe2')}${perRound(80, 12, ['TOMATOES', 'SUNFLOWERS', 'SOURDOUGH', 'WILD HONEY', 'GOAT CHEESE', 'EVERYTHING!'], 2, '#ffd23f', F)}
        ${stall(22.6, 0, '#e5322d', 'VEG', veg)}${stall(40, 1, '#ff6fa8', 'FLOWERS', flowers)}${stall(123.4, 2, '#c9862a', 'BAKERY', bread)}<g transform="translate(45.6 1.8) scale(0.6)">${stall(22.6, 3, '#ffb02e', 'HONEY', honey)}</g>
        <g class="at" style="--at:4"><rect x="85" y="16" width="9" height="5" rx="0.4" fill="#ffd23f"/>${tx(89.5, 19.5, 'CHEESE', 1.7, '#7a5a1e')}<path d="M86 21 v6 M93 21 v6" stroke="#7a5230" stroke-width="0.3"/></g>
        <g class="at" style="--at:5"><g class="bo" style="--t:2.4s;--by:-1px">${[0, 1, 2].map((i) => `<line x1="${97 + i * 2}" y1="26" x2="${96 + i * 2.6}" y2="${18 - i}" stroke="#8a94a2" stroke-width="0.12"/><ellipse cx="${96 + i * 2.6}" cy="${16.4 - i}" rx="1.3" ry="1.6" fill="${['#e5322d', '#ffd23f', '#5a8ad8'][i]}"/>`).join('')}</g></g>
        ${cart}${dog}
        ${ground('#cfc2a4', '#e6dcc2', cobble)}`;
    },
    vip: { name: 'Granny Smith', line: 'I have judged every pie contest since 1974. Songs are next.', skin: '#f3d2b3', hair: '#e9e4da', clothes: '#7ab85a' },
    enter(api, p, { end, T }) {
      api.place(p, -14, 76);
      ride(api, p, '<svg viewBox="0 0 64 44"><rect x="14" y="14" width="30" height="16" rx="2" fill="#2f8f4a"/><rect x="34" y="4" width="14" height="14" rx="1" fill="#2f8f4a"/><rect x="36" y="6" width="10" height="8" fill="#bfe6ff"/><rect x="8" y="20" width="8" height="8" fill="#1f6a34"/><rect x="18" y="6" width="3" height="10" fill="#3a3d48"/><circle cx="46" cy="30" r="12" fill="#15151c"/><circle cx="46" cy="30" r="5" fill="#ffd23f"/><circle cx="16" cy="34" r="8" fill="#15151c"/><circle cx="16" cy="34" r="3" fill="#ffd23f"/></svg>', T + 2800, { w: '12cqw', under: false });
      api.later(() => { api.move(p, 50, 56, { speed: 22, then: 'idle' }); api.burst('💨', 4, 74); }, T);
      api.later(() => api.burst('🍎', 54, 46), T + 2000);
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2700);
      return T + 3300;
    },
    kit(api) {
      const melon = '<svg viewBox="0 0 40 32"><ellipse cx="20" cy="16" rx="19" ry="15" fill="#2f8f4a"/><path d="M4 12 q16 -14 32 0 M3 18 q17 12 34 0 M8 6 q12 -6 24 0 M8 26 q12 6 24 0" stroke="#1f6a34" stroke-width="2.4" fill="none"/></svg>';
      return {
        yells: ['ROTTEN!', 'PAST ITS SELL-BY!', 'BOOO!', 'THROW A TOMATO!'],
        cheers: ['FRESH!', '🍅', 'FARM TO FLOOR!', 'ORGANIC BANGER!'],
        filler() { api.rain('vegp', 40); api.rain('petal', 16); api.later(() => api.callout('🍅 FRESH DROP! THE VENDORS ARE JUGGLING 🍅', 50, 9, 2600), 400); },
        wreck() { api.later(() => api.callout('🍉 THERE GOES THE WATERMELON CART 🍉', 50, 25, 2800), 400); [62, 72, 84, 68].forEach((y, k) => api.across('melon', melon, y, 2200 + k * 300, { delay: 700 + k * 350, rtl: true })); api.later(() => api.burst('🍉', 30, 60), 2400); },
      };
    },
  };

  // ---- Underground crystal cave: one more cluster of crystals lights up every round, each in its own color. ----
  V.crystal = {
    scene: { name: 'Underground crystal cave', clothes: ['#7a4ad8', '#2ee6ff', '#ff6fa8', '#ffd23f', '#f4efe6', '#3ddc84', '#8a5a2a', '#3b3b3b'], beams: ['#b07dff', '#2ee6ff'], hello: 'Watch your head, DJ! 💎' },
    art(r, { ground }) {
      // A cluster of crystals: dark stone until its round, then it glows.
      const cluster = (x, y, s, c, a, k) => {
        const shards = [[0, 12, 3.4, 0], [-3.4, 8, 2.6, -18], [3.6, 9, 2.8, 16], [-6, 5, 2, -34], [6.4, 6, 2.2, 30]];
        const shape = (fill, hi) => shards.map(([dx, h, w, rot]) => `<g transform="translate(${dx} 0) rotate(${rot})"><path d="M${-w / 2} 0 L${-w / 2} ${-h * 0.75} L0 ${-h} L${w / 2} ${-h * 0.75} L${w / 2} 0z" fill="${fill}"/>${hi ? `<path d="M${-w / 2} 0 L${-w / 2} ${-h * 0.75} L0 ${-h} L0 0z" fill="#fff" fill-opacity="0.28"/><path d="M${w * 0.2} ${-h * 0.7} v${h * 0.5}" stroke="#fff" stroke-width="0.25" opacity="0.6"/>` : ''}</g>`).join('');
        return `<g transform="translate(${x} ${y}) scale(${s})"><g class="sfall" style="--o:50% 100%;--fx:0px;--fy:0px;--fr:0deg;--fd:0s">${shape('#2a2440', false)}<g class="${a ? 'at' : ''}" style="--at:${a}"><g class="poff"><ellipse cx="0" cy="-5" rx="11" ry="9" fill="${c}" fill-opacity="0.14"/><g class="pu ffast" style="--t:${2.2 + k * 0.4}s;--ft:0.36s;--p0:1;--p1:1;--q0:0.72;--dl:${-k * 0.5}s">${shape(c, true)}</g></g></g>
          <g class="fon"><g class="bk" style="--t:0.36s;--dl:${-k * 0.09}s">${shape('#fff', false)}</g></g></g></g>`;
      };
      let stal = '';
      for (let i = 0; i < 26; i += 1) { const x = i * 6.4 + r() * 3, h = 3 + r() * 9, w = 1.6 + r() * 2; stal += `<path d="M${f1(x - w)} 0 L${f1(x)} ${f1(h)} L${f1(x + w)} 0z" fill="${i % 2 ? '#1c182c' : '#241f38'}"/>`; if (i % 5 === 2) stal += `<circle class="dr" style="--t:${(2 + r() * 2).toFixed(1)}s;--dl:${(-r() * 2).toFixed(1)}s;--x0:${f1(x)}px;--y0:${f1(h)}px;--x1:${f1(x)}px;--y1:40px" r="0.3" fill="#9fd8ff"/>`; }
      const bat = (x, y, k) => `<g class="poff"><g transform="translate(${x} ${y})"><g class="sw" style="--o:50% 0;--t:${3 + k * 0.4}s;--a0:-5deg;--a1:5deg"><path d="M-1 0 q1 3.4 2 0z" fill="#12101c"/><circle cx="0" cy="2.6" r="0.7" fill="#12101c"/><path d="M-0.5 3 l-0.2 0.6 M0.5 3 l0.2 0.6" stroke="#12101c" stroke-width="0.3"/></g></g></g><g class="pon"><g class="pgo" style="--pa:vflyby ${(1.2 + k * 0.2).toFixed(1)}s ${(k * 0.12).toFixed(2)}s ease-in both;--x0:0px;--y0:0px;--x1:${k % 2 ? 90 : -90}px;--y1:${20 + k * 4}px"><g transform="translate(${x} ${y + 2})"><path class="sw" style="--o:100% 50%;--t:0.14s;--a0:-30deg;--a1:30deg" d="M0 0 l-3 -1.4 l0.6 1.4 l-0.6 1z" fill="#12101c"/><path class="sw" style="--o:0 50%;--t:0.14s;--a0:30deg;--a1:-30deg" d="M0 0 l3 -1.4 l-0.6 1.4 l0.6 1z" fill="#12101c"/><circle r="0.7" fill="#12101c"/><circle cx="-0.25" cy="-0.1" r="0.15" fill="#ff2a2a"/><circle cx="0.25" cy="-0.1" r="0.15" fill="#ff2a2a"/></g></g></g>`;
      const lake = `<ellipse cx="80" cy="39" rx="54" ry="4.4" fill="#0c1a34"/><g class="poff">${[['#b07dff', 40, 1], ['#2ee6ff', 62, 2], ['#ff6fa8', 100, 3], ['#ffd23f', 120, 4], ['#3ddc84', 80, 5]].map(([c, x, a]) => `<ellipse class="at tw" style="--at:${a};--t:${2 + a * 0.3}s" cx="${x}" cy="39.4" rx="7" ry="1.2" fill="${c}" opacity="0.35"/>`).join('')}</g>${[...Array(5)].map((_, i) => `<path class="bo" style="--t:${2 + i * 0.4}s;--bx:2px;--by:0px" d="M${36 + i * 20} ${38.6 + (i % 2)} h6" stroke="#4a6aa8" stroke-width="0.2" opacity="0.6"/>`).join('')}`;
      const cartm = `<path d="M100 41.6 h44" stroke="#5a4a3a" stroke-width="0.5"/>${[...Array(11)].map((_, i) => `<rect x="${101 + i * 4}" y="41.4" width="0.8" height="1" fill="#3a2a1e"/>`).join('')}<g transform="translate(126 41)"><path d="M-4 -4 h8 l-1 3.4 h-6z" fill="#5a4a3a"/><path d="M-4 -4 h8" stroke="#3a2a1e" stroke-width="0.5"/><circle cx="-2.2" cy="0" r="0.9" fill="#2a2a30"/><circle cx="2.2" cy="0" r="0.9" fill="#2a2a30"/>${[[-2, '#b07dff'], [0, '#2ee6ff'], [1.8, '#ff6fa8']].map(([x, c], i) => `<path class="tw" style="--dl:${-i * 0.4}s" d="M${x - 0.8} -4 l0.8 -2 l0.8 2z" fill="${c}"/>`).join('')}</g>
        <g transform="translate(136 30)"><path d="M-1 12 v-12 M1 12 v-12 M-1 2 h2 M-1 5 h2 M-1 8 h2 M-1 11 h2" stroke="#7a5230" stroke-width="0.4"/><rect x="3" y="2" width="2" height="3" rx="0.4" fill="#3a2a1e"/><circle class="poff tw" style="--t:0.9s" cx="4" cy="3.6" r="0.8" fill="#ffd27a"/><circle class="poff" cx="4" cy="3.6" r="3.4" fill="#ffd27a" fill-opacity="0.14"/></g>`;
      let gw = '';
      for (let i = 0; i < 26; i += 1) gw += `<circle class="${i % 2 ? 'tw' : ''}" style="--t:${(1.4 + r() * 2).toFixed(1)}s;--dl:${(-r() * 3).toFixed(1)}s" cx="${f1(r() * 160)}" cy="${f1(2 + r() * 12)}" r="0.22" fill="#7dffe0"/>`;
      let floorg = '';
      for (let i = 0; i < 10; i += 1) { const x = r() * 160, y = 50 + r() * 44; floorg += `<path class="poff tw" style="--dl:${(-r() * 2).toFixed(1)}s" d="M${f1(x)} ${f1(y)} l0.8 -2.4 l0.8 2.4z" fill="${['#b07dff', '#2ee6ff', '#ff6fa8'][i % 3]}" opacity="0.7"/>`; }
      return `<rect width="160" height="42" fill="#100c1e"/><path d="M0 42 V16 q10 -8 24 -6 q14 -8 30 -4 q20 -6 40 0 q18 -6 34 2 q16 -4 32 6 V42z" fill="#191430"/><path d="M0 42 V26 q16 -6 30 -2 q20 -8 50 -3 q30 -6 50 2 q16 -4 30 2 V42z" fill="#211a3c"/>${gw}
        ${cluster(80, 27, 1.5, '#3ddc84', 5, 0)}${cluster(64, 27.4, 0.9, '#2ee6ff', 2, 1)}${cluster(97, 27.4, 0.95, '#ff6fa8', 3, 2)}
        ${lake}<path d="M0 42 V36 q14 -3 26 0 v6z M160 42 V35 q-14 -3 -28 1 v6z" fill="#191430"/>
        ${cluster(34, 39, 1.25, '#b07dff', 0, 3)}${cluster(48.6, 40, 0.7, '#b07dff', 1, 4)}${cluster(116, 39.4, 1.1, '#ffd23f', 4, 5)}${cluster(24.6, 41, 0.6, '#2ee6ff', 2, 6)}
        <g class="son"><path d="M30 30 l3 4 l-2 3 l3 2" stroke="#fff" stroke-width="0.4" fill="none"/><path d="M40 41 l3 -1 l2 1.4 M26 41.6 l-3 -0.6" stroke="#b07dff" stroke-width="0.8"/></g>
        ${cartm}<rect x="104" y="20" width="12" height="6.4" rx="0.5" fill="#3a2a1e" stroke="#7a5230" stroke-width="0.3"/>${tx(110, 22.2, 'DEPTH', 1.2, '#d9c7a1')}<g class="soff">${perRound(110, 25.2, ['40 m', '90 m', '160 m', '250 m', '380 m', '500 m'], 2, '#7dffe0', F)}</g><g class="son">${tx(110, 25.2, 'BATS!', 2, '#ff5a4a')}</g><rect x="109.7" y="26.4" width="0.6" height="9" fill="#7a5230"/>
        ${stal}${bat(52, 7, 0)}${bat(58, 9, 1)}${bat(104, 8, 2)}${bat(112, 6, 3)}${bat(124, 9, 4)}${bat(40, 9, 5)}
        <g class="fon"><rect class="bk" style="--t:0.36s" width="160" height="42" fill="#b07dff" fill-opacity="0.12"/></g><g class="pon"><rect width="160" height="42" fill="#000" fill-opacity="0.18"/></g>
        ${ground('#1a1530', '#2a2248', `${[...Array(12)].map(() => `<ellipse cx="${f1(r() * 160)}" cy="${f1(46 + r() * 50)}" rx="${f1(3 + r() * 6)}" ry="${f1(0.8 + r())}" fill="#120e22" opacity="0.7"/>`).join('')}${floorg}`)}`;
    },
    vip: { name: 'Old Man Quartz', line: 'Forty years digging down here. Play me a gem.', skin: '#e8b48e', hair: '#f4f4f5', clothes: '#8a5a2a' },
    enter(api, p, { end, T }) {
      api.place(p, 112, 78);
      ride(api, p, '<svg viewBox="0 0 60 34"><path d="M6 6 h48 l-6 18 h-36z" fill="#5a4a3a"/><path d="M6 6 h48 l-1 3 h-46z" fill="#3a2a1e"/><path d="M14 10 v12 M24 10 v13 M36 10 v13 M46 10 v12" stroke="#3a2a1e" stroke-width="1.6"/><circle cx="18" cy="28" r="5" fill="#2a2a30"/><circle cx="42" cy="28" r="5" fill="#2a2a30"/><path d="M12 6 l4 -6 l4 6z" fill="#b07dff"/><path d="M40 6 l4 -5 l4 5z" fill="#2ee6ff"/></svg>', T + 2700, { w: '11cqw', under: false });
      api.later(() => { api.move(p, 54, 58, { speed: 28, then: 'idle' }); api.rain('sprk', 20); }, T);
      api.later(() => api.burst('💎', 58, 48), T + 2000);
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2600);
      return T + 3200;
    },
    kit(api) {
      const batr = '<svg viewBox="0 0 40 20"><path d="M20 10 l-18 -8 l4 8 l-4 6 l10 -2z M20 10 l18 -8 l-4 8 l4 6 l-10 -2z" fill="#12101c"/><ellipse cx="20" cy="10" rx="4" ry="5" fill="#12101c"/><circle cx="18.6" cy="9" r="1" fill="#ff2a2a"/><circle cx="21.4" cy="9" r="1" fill="#ff2a2a"/></svg>';
      return {
        yells: ['CAVE IN!', 'FOOL\'S GOLD!', 'BOOO!', 'BACK TO THE SURFACE!'],
        cheers: ['A GEM!', '💎', 'CRYSTAL CLEAR!', 'PURE GOLD!'],
        filler() { api.rain('sprk', 50); api.later(() => api.callout('💎 EVERY CRYSTAL IS LIT 💎', 50, 9, 2600), 400); },
        wreck() { api.later(() => api.callout('🦇 YOU WOKE THE BATS 🦇', 50, 25, 2800), 400); [50, 60, 70, 80, 66, 56].forEach((y, k) => api.across(`batr${k % 2 ? ' flipx' : ''}`, batr, y, 1300 + k * 120, { delay: 500 + k * 260, rtl: k % 2 === 1 })); },
      };
    },
  };

  // ---- Night market in Bangkok: a new stall fires up its wok every round, under temple spires and hanging bulbs. ----
  V.bangkok = {
    scene: { name: 'Bangkok night market', clothes: ['#ff4d6a', '#ffd23f', '#2ee6ff', '#f4efe6', '#ff9f1c', '#a855f7', '#3ddc84', '#111'], beams: ['#ffb347', '#ff4d6a'], hello: 'Sawasdee, DJ! 🛺' },
    art(r, { ground }) {
      const spire = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0 h10 l-1.4 -3 h-7.2z" fill="#3a2a5a"/><path d="M-3.6 -3 h7.2 l-1.2 -3 h-4.8z" fill="#33244f"/><path d="M-2.4 -6 h4.8 l-1 -3.4 h-2.8z" fill="#3a2a5a"/><path d="M-1.4 -9.4 h2.8 L0 -18z" fill="#c9a24a"/><path d="M-5.6 0 l-1 -1.6 M5.6 0 l1 -1.6 M-4 -3 l-0.9 -1.4 M4 -3 l0.9 -1.4" stroke="#c9a24a" stroke-width="0.4"/><circle class="tw" cx="0" cy="-18" r="0.5" fill="#fff6c4"/></g>`;
      let towers = '';
      for (let i = 0; i < 14; i += 1) { const x = 18 + i * 9.4, h = 8 + ((i * 7) % 9); towers += `<rect x="${f1(x)}" y="${22 - h}" width="7" height="${h + 2}" fill="${i % 2 ? '#1c1638' : '#231b44'}"/>${[0, 1, 2].map((k) => `<rect class="${(i + k) % 3 ? '' : 'tw'}" style="--dl:${-k}s" x="${f1(x + 1 + k * 1.8)}" y="${24 - h + (k % 2) * 2}" width="1" height="0.8" fill="${k % 2 ? '#ffe9a8' : '#ff9fd0'}" opacity="0.8"/>`).join('')}`; }
      // A food stall: closed until its round, then the wok is on.
      const stall = (x, a, c, name, thai, k) => `<rect x="${x}" y="22" width="0.7" height="20" fill="#3a3d48"/><rect x="${x + 16.3}" y="22" width="0.7" height="20" fill="#3a3d48"/><path d="M${x - 1} 22.6 h19 l-1.4 -3.4 h-16.2z" fill="${c}"/><rect x="${x - 1}" y="22.4" width="19" height="0.8" fill="#fff" opacity="0.5"/>
        <rect x="${x}" y="33.4" width="17" height="8.6" fill="#c0c6d0"/><rect x="${x}" y="33.4" width="17" height="1" fill="#8a94a2"/><rect x="${x + 1}" y="36" width="15" height="4.4" fill="#12202c"/>${tx(x + 8.5, 39.2, name, 1.9, '#ffd23f')}
        <g class="${a ? 'at' : ''}" style="--at:${a}"><rect x="${x + 2.4}" y="24" width="12.2" height="3.6" rx="0.4" fill="#120a1c" stroke="${c}" stroke-width="0.3"/><g class="poff">${tx(x + 8.5, 26.8, thai, 2.4, '#fff', TH, `class="tw ffast" style="--t:${1.6 + k * 0.3}s;--ft:0.14s"`)}</g>
          <path d="M${x + 3} 33.4 a3 1.6 0 0 0 6 0z" fill="#2a2a30"/><path d="M${x + 9} 33 l2.4 -1" stroke="#2a2a30" stroke-width="0.6"/><g class="poff"><path class="pu ffast" style="--o:50% 100%;--t:${0.3 + k * 0.05}s;--ft:0.1s;--p0:0.7;--p1:1.3" d="M${x + 4.4} 33.2 q-0.6 -2.4 1.6 -4.4 q2.2 2 1.6 4.4z" fill="#ff7a1e"/><path d="M${x + 5.2} 33.2 q-0.2 -1.2 0.8 -2.2 q1 1 0.8 2.2z" fill="#ffe14a"/>
            <g class="fon"><path class="pu" style="--o:50% 100%;--t:0.16s;--p0:0.9;--p1:1.1" d="M${x + 3.4} 33.2 q-2 -8 2.6 -14 q4.6 6 2.6 14z" fill="#ff7a1e"/><path d="M${x + 4.8} 33.2 q-1 -5 1.2 -8 q2.2 3 1.2 8z" fill="#ffe14a"/></g>
            ${[0, 1].map((i) => `<path class="bo" style="--t:${1.2 + i * 0.4}s;--by:-1.6px" d="M${x + 12 + i * 1.6} 31 q-0.8 -1.2 0 -2.4 q0.8 -1.2 0 -2.4" stroke="#fff" stroke-width="0.35" fill="none" opacity="0.5"/>`).join('')}</g>
          <circle cx="${x + 13}" cy="30" r="1.3" fill="#e8b48e"/><path d="M${x + 11.4} 33.4 q0 -2.2 1.6 -2.2 q1.6 0 1.6 2.2z" fill="${c}"/><rect x="${x + 11.8}" y="28.4" width="2.4" height="0.8" rx="0.3" fill="#fff"/></g>`;
      const lamp = (x, y, c, k) => `<line x1="${x}" y1="${y - 2}" x2="${x}" y2="${y}" stroke="#111" stroke-width="0.15"/><ellipse cx="${x}" cy="${f1(y + 1.2)}" rx="1.1" ry="1.3" fill="#3a1420"/><g class="poff"><ellipse class="tw ffast" style="--t:${1.4 + k * 0.2}s;--ft:0.14s;--dl:${-k * 0.3}s" cx="${x}" cy="${f1(y + 1.2)}" rx="1.1" ry="1.3" fill="${c}"/></g>`;
      let lamps = '';
      for (let i = 0; i < 15; i += 1) { const t = i / 14, x = 22 + t * 116, y = 2.6 + 5 * 4 * t * (1 - t) * 0.5; lamps += lamp(+f1(x), +f1(y), ['#ff4d6a', '#ffd23f', '#2ee6ff', '#ff9f1c', '#a855f7'][i % 5], i); }
      const cat = `<g transform="translate(60 26.6)"><ellipse cx="0" cy="-0.8" rx="1.6" ry="0.8" fill="#f4f4f5"/><circle cx="1.4" cy="-1.5" r="0.7" fill="#f4f4f5"/><path d="M1 -2 l0.1 -0.7 l0.4 0.5 M1.7 -2.1 l0.4 -0.5 l0.1 0.7" stroke="#f4f4f5" stroke-width="0.3"/><path class="sw" style="--o:100% 100%;--t:1.8s;--a0:-14deg;--a1:16deg" d="M-1.5 -0.8 q-1.4 -0.4 -1.2 -2" stroke="#f4f4f5" stroke-width="0.4" fill="none"/><circle cx="-0.4" cy="-1" r="0.5" fill="#ff9f1c"/></g>`;
      let wet = '';
      const wc = ['#ff4d6a', '#ffd23f', '#2ee6ff', '#ff9f1c', '#a855f7'];
      for (let i = 0; i < 10; i += 1) wet += `<rect class="poff" x="${f1(8 + i * 15 + r() * 5)}" y="${f1(43 + r() * 6)}" width="${f1(1.6 + r() * 2)}" height="${f1(12 + r() * 26)}" rx="1" fill="${wc[i % 5]}" fill-opacity="0.2"/>`;
      return `<defs>${grad('bkk', [[0, '#12082e'], [0.7, '#3a1a5a'], [1, '#7a2a5a']])}</defs><rect width="160" height="42" fill="url(#bkk)"/>${nstars(r, 22, 12)}
        ${towers}${spire(34, 24, 0.9)}${spire(126, 24, 0.75)}${spire(80, 22, 1.25)}
        <g class="zm" style="--t:9s;--x0:-10px;--y0:17px;--x1:170px;--y1:17px"><rect x="0" y="-2" width="18" height="2.4" rx="0.8" fill="#dfe6ee"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${1.2 + i * 3.4}" y="-1.5" width="2.2" height="0.9" fill="#ffe9a8"/>`).join('')}</g><rect x="0" y="17.4" width="160" height="0.8" fill="#0c0818"/>${[20, 56, 104, 140].map((x) => `<rect x="${x}" y="18" width="1.2" height="6" fill="#0c0818"/>`).join('')}
        <rect y="22" width="160" height="20" fill="#1a1230"/>
        ${stall(22.6, 0, '#ff4d6a', 'PAD THAI', 'ผัดไทย', 0)}${stall(40.4, 1, '#ffd23f', 'SATAY', 'สะเต๊ะ', 1)}${stall(103, 2, '#2ee6ff', 'MANGO RICE', 'มะม่วง', 2)}${stall(120.8, 3, '#ff9f1c', 'NOODLES', 'ก๋วยเตี๋ยว', 3)}
        <g class="at" style="--at:4"><rect x="60" y="8" width="16" height="5" rx="0.5" fill="#120a1c" stroke="#a855f7" stroke-width="0.4"/><g class="poff">${tx(68, 11.8, 'ตลาด', 3.2, '#fff', TH, 'class="tw" style="--t:1.3s"')}</g></g>
        <g class="at" style="--at:5"><rect x="84" y="8" width="16" height="5" rx="0.5" fill="#120a1c" stroke="#3ddc84" stroke-width="0.4"/><g class="poff">${tx(92, 11.8, 'อร่อย', 3.2, '#fff', TH, 'class="tw" style="--t:1.1s"')}</g></g>
        <rect x="64" y="14" width="32" height="5.6" rx="0.5" fill="#0a0c14" stroke="#5a6470" stroke-width="0.3"/>${tx(74, 18, 'ORDER No.', 1.7, '#7dff9a', M)}<g class="soff">${perRound(89, 18.2, ['012', '047', '103', '188', '264', '399'], 2.6, '#ff9a2e')}</g><g class="son">${tx(89, 18.2, 'ERR', 2.6, '#ff2a2a', M, 'class="bk" style="--t:0.3s"')}</g>
        <path d="M22 2.6 q58 10 116 0" stroke="#111" stroke-width="0.2" fill="none"/>${lamps}${cat}
        <g class="fon"><rect class="bk" style="--t:0.3s" width="160" height="42" fill="#ff7a1e" fill-opacity="0.1"/></g>
        ${ground('#1a1428', '#2a2040', `${wet}${[52, 68, 86].map((y) => `<line x1="0" y1="${y}" x2="160" y2="${y}" stroke="#120e1e" stroke-width="0.3"/>`).join('')}`)}`;
    },
    vip: { name: 'Chef Nok', line: 'My wok is hotter than your set. Prove me wrong.', skin: '#c68a5a', hair: '#151515', clothes: '#f4f4f5' },
    enter(api, p, { end, T }) {
      api.place(p, 112, 76);
      ride(api, p, '<svg viewBox="0 0 64 40"><path d="M6 30 v-12 h10 l4 -10 h22 l5 10 h9 v12z" fill="#2a6ac8"/><path d="M18 17 l3 -7 h18 l4 7z" fill="#bfe6ff"/><path d="M14 8 h34 l2 -4 h-38z" fill="#ffd23f"/><rect x="6" y="24" width="50" height="2.4" fill="#ffd23f"/><circle cx="14" cy="32" r="6" fill="#15151c"/><circle cx="14" cy="32" r="2.2" fill="#c0c6d0"/><circle cx="46" cy="32" r="6" fill="#15151c"/><circle cx="46" cy="32" r="2.2" fill="#c0c6d0"/><circle cx="4" cy="20" r="2" fill="#fff6c4"/></svg>', T + 2600, { w: '12cqw', under: false });
      api.later(() => { api.move(p, 54, 58, { speed: 30, then: 'idle' }); api.burst('💨', 104, 80); }, T);
      api.later(() => api.burst('🔥', 58, 48), T + 1900);
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2500);
      return T + 3100;
    },
    kit(api) {
      const tukr = '<svg viewBox="0 0 64 40"><path d="M6 30 v-12 h10 l4 -10 h22 l5 10 h9 v12z" fill="#e5322d"/><path d="M18 17 l3 -7 h18 l4 7z" fill="#bfe6ff"/><path d="M14 8 h34 l2 -4 h-38z" fill="#ffd23f"/><rect x="6" y="24" width="50" height="2.4" fill="#ffd23f"/><circle cx="14" cy="32" r="6" fill="#15151c"/><circle cx="46" cy="32" r="6" fill="#15151c"/><circle cx="58" cy="20" r="2.4" fill="#fff6c4"/></svg>';
      return {
        yells: ['MAI AROY!', 'TOO BLAND!', 'BOOO!', 'SEND IT BACK!'],
        cheers: ['AROY MAK!', '🛺', 'EXTRA SPICY!', 'ONE MORE PLATE!'],
        filler() { api.fireworks(4); api.rain('sprk', 30); api.later(() => api.callout('🔥 AROY MAK! EVERY WOK IS ON FIRE 🔥', 50, 9, 2600), 400); },
        wreck() { api.later(() => api.callout('🛺 TUK-TUK COMING THROUGH! 🛺', 50, 25, 2800), 300); api.across('tukr', tukr, 66, 1700, { delay: 800 }); api.later(() => { api.burst('💥', 60, 60); api.burst('🍜', 40, 50); }, 1500); },
      };
    },
  };

  // ---- Bamboo forest treehouse: lanterns come on round by round, and a panda edges closer to the booth. ----
  V.bamboo = {
    scene: { name: 'Bamboo forest treehouse', clothes: ['#7ab85a', '#f4efe6', '#c8102e', '#ffd23f', '#2f6a3a', '#ff9fc0', '#8a5a2a', '#1d8a8a'], beams: ['#d8ff9a', '#ffe9a8'], hello: 'Welcome up, DJ! 🎋' },
    art(r, { ground }) {
      const stalk = (x, w, c, c2, k, top = 0) => `<g class="sw" style="--o:50% 100%;--t:${4 + (k % 4) * 0.7}s;--a0:-0.8deg;--a1:1deg;--dl:${-k * 0.6}s"><rect x="${x - w / 2}" y="${top}" width="${w}" height="${44 - top}" fill="${c}"/><rect x="${x - w / 2}" y="${top}" width="${w * 0.3}" height="${44 - top}" fill="${c2}"/>${[...Array(6)].map((_, i) => `<rect x="${x - w / 2 - 0.15}" y="${top + 3 + i * 7 + (k % 3)}" width="${w + 0.3}" height="0.4" fill="#2a4a24"/>`).join('')}${[0, 1, 2].map((i) => `<path d="M${x + w / 2} ${top + 6 + i * 11 + (k % 4)} q${3 + (i % 2)} -1.6 ${5 + (i % 2)} 0.6 q-3 -0.2 -${5 + (i % 2)} -0.6" fill="${c2}" transform="rotate(${i % 2 ? 160 : -10} ${x + w / 2} ${top + 6 + i * 11 + (k % 4)})"/>`).join('')}</g>`;
      let far = '', mid = '';
      for (let i = 0; i < 30; i += 1) far += `<rect x="${f1(i * 5.6 + r() * 3)}" y="0" width="${f1(0.8 + r() * 0.8)}" height="42" fill="#2a5a3a" opacity="${(0.4 + r() * 0.4).toFixed(2)}"/>`;
      [8, 18, 50, 62, 98, 110, 144, 154].forEach((x, i) => { mid += stalk(x + (i % 2), 2.2, '#4a8a44', '#5fa050', i); });
      const lantern = (x, y, a, k) => `<line x1="${x}" y1="${y - 2}" x2="${x}" y2="${y}" stroke="#3a2412" stroke-width="0.2"/><g class="sw" style="--o:50% 0;--t:${2.6 + k * 0.3}s;--a0:-6deg;--a1:6deg"><rect x="${x - 1.1}" y="${y}" width="2.2" height="3" rx="0.9" fill="#5a2a12"/><g class="${a ? 'at' : ''}" style="--at:${a}"><g class="poff"><circle cx="${x}" cy="${y + 1.5}" r="3.4" fill="#ffb347" fill-opacity="0.16"/><rect class="tw ffast" style="--t:${1.6 + k * 0.2}s;--ft:0.16s" x="${x - 1.1}" y="${y}" width="2.2" height="3" rx="0.9" fill="#ffb347"/><rect x="${x - 0.4}" y="${y + 0.6}" width="0.8" height="1.8" rx="0.4" fill="#fff2b8"/></g></g><rect x="${x - 0.7}" y="${y - 0.3}" width="1.4" height="0.5" fill="#3a2412"/><rect x="${x - 0.7}" y="${y + 2.8}" width="1.4" height="0.5" fill="#3a2412"/></g>`;
      const house = (x, y, s, a, k) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-8" y="0" width="16" height="1.2" fill="#7a5230"/>${[-7, -3.5, 0, 3.5, 7].map((d) => `<rect x="${d - 0.2}" y="-2.4" width="0.4" height="2.4" fill="#8a5a2a"/>`).join('')}<rect x="-8" y="-2.6" width="16" height="0.4" fill="#8a5a2a"/>
        <rect x="-5.4" y="-8" width="10.8" height="8" fill="#a8743c"/>${[-4, -2, 0, 2, 4].map((d) => `<line x1="${d}" y1="-8" x2="${d}" y2="0" stroke="#8a5a2a" stroke-width="0.25"/>`).join('')}<path d="M-7.6 -7.6 q7.6 -7 15.2 0 l-1 0.8 q-6.6 -4.6 -13.2 0z" fill="#5a3a22"/><path d="M-7.6 -7.6 q-1.4 0.2 -1.6 -1 M7.6 -7.6 q1.4 0.2 1.6 -1" stroke="#5a3a22" stroke-width="0.6" fill="none"/>
        <rect x="-1.4" y="-5" width="2.8" height="5" fill="#3a2412"/><circle cx="-3.6" cy="-4.4" r="1.2" fill="#1a1a14"/><g class="${a ? 'at' : ''}" style="--at:${a}"><g class="poff"><circle class="tw" style="--t:${2 + k * 0.4}s" cx="-3.6" cy="-4.4" r="1.2" fill="#ffd27a"/><rect class="tw" style="--t:${2.4 + k * 0.3}s" x="-1.4" y="-5" width="2.8" height="5" fill="#ffd27a" opacity="0.6"/></g></g>
        <path d="M-6 1.2 l-1.4 6 M6 1.2 l1.4 6 M-2 1.2 v6 M2 1.2 v6" stroke="#5a3418" stroke-width="0.5"/></g>`;
      const bridge = (x1, y1, x2, y2, cls = '') => { const mx = (x1 + x2) / 2, my = Math.max(y1, y2) + 3; return `<g class="${cls}"><path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" stroke="#7a5230" stroke-width="0.7" fill="none"/><path d="M${x1} ${y1 - 2.4} Q${mx} ${my - 2.4} ${x2} ${y2 - 2.4}" stroke="#8a5a2a" stroke-width="0.25" fill="none"/>${[...Array(9)].map((_, i) => { const t = (i + 0.5) / 9, x = (1 - t) ** 2 * x1 + 2 * t * (1 - t) * mx + t * t * x2, y = (1 - t) ** 2 * y1 + 2 * t * (1 - t) * my + t * t * y2; return `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x)}" y2="${f1(y - 2.4)}" stroke="#8a5a2a" stroke-width="0.2"/>`; }).join('')}</g>`; };
      // The panda: one step closer to the booth every round.
      const panda = `<g class="mv" style="--dx:3.2px"><g transform="translate(26 40)"><g class="fgo pgo" style="--o:50% 100%;--fa:vdance 0.4s ease-in-out infinite alternate;--pa:vshake 0.1s linear 6 alternate"><ellipse cx="0" cy="-3" rx="3.6" ry="3.2" fill="#f4f4f5"/><path d="M-3.4 -4 q-1.6 2 -0.6 4.4 M3.4 -4 q1.6 2 0.6 4.4" stroke="#15151c" stroke-width="1.6" stroke-linecap="round" fill="none"/><ellipse cx="-2" cy="-0.2" rx="1.3" ry="0.9" fill="#15151c"/><ellipse cx="2" cy="-0.2" rx="1.3" ry="0.9" fill="#15151c"/>
        <circle cx="0" cy="-7.4" r="2.8" fill="#f4f4f5"/><circle cx="-2.2" cy="-9.6" r="1" fill="#15151c"/><circle cx="2.2" cy="-9.6" r="1" fill="#15151c"/><ellipse cx="-1.1" cy="-7.6" rx="0.8" ry="1" fill="#15151c" transform="rotate(18 -1.1 -7.6)"/><ellipse cx="1.1" cy="-7.6" rx="0.8" ry="1" fill="#15151c" transform="rotate(-18 1.1 -7.6)"/><circle cx="-1" cy="-7.7" r="0.25" fill="#fff"/><circle cx="1" cy="-7.7" r="0.25" fill="#fff"/><ellipse cx="0" cy="-6.4" rx="0.5" ry="0.35" fill="#15151c"/><path d="M-0.6 -5.8 q0.6 0.5 1.2 0" stroke="#15151c" stroke-width="0.2" fill="none"/>
        <g class="soff"><g class="sw" style="--o:0 100%;--t:1.4s;--a0:-8deg;--a1:10deg"><rect x="2.4" y="-9" width="0.7" height="7" fill="#5fa050" transform="rotate(24 2.8 -5)"/><path d="M4.4 -8.4 q2 -0.8 2.6 0.8 q-1.6 -0.2 -2.6 -0.8" fill="#7ab85a"/></g></g>
        <g class="son"><path d="M-2.4 -9.4 a2.6 2.6 0 0 1 4.8 0" stroke="#ff4d14" stroke-width="0.5" fill="none"/><rect x="-3.2" y="-9.6" width="1" height="1.6" rx="0.4" fill="#ff4d14"/><path d="M2.4 -8 l1.6 1.4 l-0.4 1.6" stroke="#3b3b3b" stroke-width="0.3" fill="none"/></g></g></g></g>`;
      const crane = `<g transform="translate(132 40)"><path d="M0 0 v-5 M1 0 v-4.6" stroke="#3b3b3b" stroke-width="0.3"/><ellipse cx="0.6" cy="-6" rx="2.4" ry="1.4" fill="#f4f4f5"/><path d="M-1.6 -5.6 l-1.8 1 l2 0.4z" fill="#15151c"/><path class="sw" style="--o:0 100%;--t:3.4s;--a0:-6deg;--a1:14deg" d="M2.4 -6.6 q1.6 -2 1 -4.6" stroke="#f4f4f5" stroke-width="0.7" fill="none"/><circle cx="3.4" cy="-11.4" r="0.6" fill="#f4f4f5"/><circle cx="3.4" cy="-11.8" r="0.3" fill="#c8102e"/><path d="M3.9 -11.3 l1.6 0.5" stroke="#3b3b3b" stroke-width="0.3"/></g>`;
      let mist = '';
      for (let i = 0; i < 5; i += 1) mist += `<ellipse class="bo" style="--t:${6 + i}s;--dl:${-i * 1.3}s;--bx:${i % 2 ? 4 : -4}px;--by:0px" cx="${20 + i * 30}" cy="${32 + (i % 2) * 5}" rx="20" ry="2.4" fill="#eaffea" opacity="0.14"/>`;
      let leaves = '';
      for (let i = 0; i < 14; i += 1) leaves += `<path d="M${f1(r() * 160)} ${f1(46 + r() * 50)} q2 -1.4 3.6 0 q-1.8 0.9 -3.6 0" fill="${i % 2 ? '#5fa050' : '#8ac06a'}" opacity="0.7"/>`;
      return `<defs>${grad('bbsky', [[0, '#12382e'], [0.6, '#2a5a3e'], [1, '#5a8a54']])}</defs><rect width="160" height="42" fill="url(#bbsky)"/><rect class="dn" style="--k:0.11" width="160" height="42" fill="#06180f"/>
        <g class="at" style="--at:3"><circle cx="118" cy="7" r="5.4" fill="#fdf3c8" fill-opacity="0.16"/><circle cx="118" cy="7" r="3.4" fill="#fdf3c8"/></g>${far}
        <polygon points="70,0 90,0 110,42 50,42" fill="#eaffc8" fill-opacity="0.05"/>${mid}
        <rect x="36" y="0" width="3.4" height="44" fill="#5a3a22"/><rect x="36" y="0" width="1" height="44" fill="#6b4a2c"/><rect x="120" y="0" width="3.4" height="44" fill="#5a3a22"/><rect x="120" y="0" width="1" height="44" fill="#6b4a2c"/><rect x="78.4" y="0" width="3.2" height="27" fill="#5a3a22"/>
        ${house(80, 14, 1.15, 0, 0)}${house(37.6, 22, 0.9, 1, 1)}${house(121.6, 20, 0.95, 2, 2)}
        ${bridge(45, 22, 70.6, 14)}<g class="sfall" style="--o:0 0;--fx:0px;--fy:0px;--fr:38deg;--fd:0.4s">${bridge(89.4, 14, 113.2, 20)}</g>
        <path d="M30 22 l-3 20 M32 22 l-3 20" stroke="#8a5a2a" stroke-width="0.3"/>${[0, 1, 2, 3, 4, 5].map((i) => `<line x1="${f1(29.8 - i * 0.5)}" y1="${25 + i * 3}" x2="${f1(31.8 - i * 0.5)}" y2="${25 + i * 3}" stroke="#8a5a2a" stroke-width="0.3"/>`).join('')}
        ${lantern(52, 23, 0, 0)}${lantern(64, 20.4, 1, 1)}${lantern(96, 18, 2, 2)}${lantern(108, 21.6, 3, 3)}${lantern(72.4, 8, 4, 4)}${lantern(87.6, 8, 4, 5)}${lantern(28, 16, 5, 6)}${lantern(130, 14, 5, 7)}
        <rect x="104" y="27.4" width="11" height="5.6" rx="0.5" fill="#5a3a22" stroke="#3a2412" stroke-width="0.3"/>${tx(109.5, 29.6, 'PANDA IS', 1.1, '#efe2c0')}<g class="soff">${perRound(109.5, 32, ['FAR', 'CURIOUS', 'CLOSER', 'CLOSE', 'VERY CLOSE', 'HERE'], 1.5, '#7dff9a', F)}</g><g class="son">${tx(109.5, 32, 'FULL', 1.6, '#ff5a4a')}</g><rect x="109.2" y="33" width="0.6" height="9" fill="#5a3a22"/>
        ${mist}${crane}${panda}${stalk(21, 3.2, '#5fa050', '#7ab85a', 9)}${stalk(139, 3.2, '#5fa050', '#7ab85a', 10)}
        ${[...Array(12)].map(() => `<circle class="tw" style="--t:${(0.8 + r() * 1.2).toFixed(1)}s;--dl:${(-r() * 2).toFixed(1)}s" cx="${f1(22 + r() * 116)}" cy="${f1(6 + r() * 32)}" r="0.28" fill="#e8ff9a"/>`).join('')}
        ${ground('#3a5a34', '#5a7a4a', `${[...Array(8)].map((_, i) => `<ellipse cx="${f1(10 + i * 20 + r() * 6)}" cy="${f1(48 + (i % 3) * 16)}" rx="7" ry="1.6" fill="#2a4a28" opacity="0.5"/>`).join('')}${leaves}`)}`;
    },
    vip: { name: 'Master Bao', line: 'A good song is like good tea. Do not rush it.', skin: '#f3d2b3', hair: '#e9e4da', clothes: '#c8102e' },
    enter(api, p, { end, T }) {
      api.place(p, 64, -18);
      ride(api, p, '<svg viewBox="0 0 60 60"><path d="M30 12 V56" stroke="#5a3418" stroke-width="1.6"/><path d="M2 20 Q30 -12 58 20 q-7 -5 -14 0 q-7 -5 -14 0 q-7 -5 -14 0 q-7 -5 -14 0z" fill="#c8102e"/><path d="M30 2 L16 20 M30 2 L44 20 M30 2 V20" stroke="#8a0a1e" stroke-width="1"/><circle cx="30" cy="2" r="1.6" fill="#ffd23f"/></svg>', T + 3100, { w: '9cqw', under: true });
      api.later(() => { api.move(p, 50, 54, { speed: 11, then: 'idle' }); api.rain('leafp', 24); }, T);
      api.later(() => api.burst('🍵', 54, 44), T + 2600);
      api.later(() => api.move(p, ...end, { speed: 11, then: 'idle' }), T + 3000);
      return T + 3600;
    },
    kit(api) {
      const pandar = '<svg viewBox="0 0 44 32"><ellipse cx="20" cy="18" rx="15" ry="10" fill="#f4f4f5"/><path d="M8 12 q-4 8 0 16 M30 12 q5 8 1 16" stroke="#15151c" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="36" cy="12" r="8" fill="#f4f4f5"/><circle cx="31" cy="5" r="3" fill="#15151c"/><circle cx="41" cy="5" r="3" fill="#15151c"/><ellipse cx="34" cy="11" rx="2" ry="2.6" fill="#15151c"/><ellipse cx="39.6" cy="11" rx="2" ry="2.6" fill="#15151c"/><ellipse cx="37" cy="15" rx="1.4" ry="1" fill="#15151c"/><path d="M30 6 a7 7 0 0 1 12 -1" stroke="#ff4d14" stroke-width="2" fill="none"/></svg>';
      return {
        yells: ['BAD TEA!', 'THE PANDA IS UPSET!', 'BOOO!', 'TIMBER!'],
        cheers: ['ZEN!', '🎋', 'THE PANDA APPROVES!', 'ANOTHER CUP!'],
        filler() { api.rain('leafp', 46); api.later(() => api.callout('🐼 THE PANDA IS DANCING 🐼', 50, 9, 2600), 400); },
        wreck() { api.later(() => api.callout('🐼 THE PANDA ATE YOUR HEADPHONES 🐼', 50, 25, 2800), 400); api.across('pandar', pandar, 70, 4200, { delay: 1100 }); api.rain('leafp', 20); },
      };
    },
  };
})();
