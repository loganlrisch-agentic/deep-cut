// Venues: lighthouse in a storm, night train through the Alps, storm chasers in Tornado Alley, Dublin pub lock-in, Marrakech rooftop.
(function () {
  'use strict';
  const { V, F, M, S, tx, grad, f1, rnd, nstars, bulbs, perRound, ride, checker, cloud, rise } = window.CCV;
  const rainLines = (r, n, c, slant) => { let s = ''; for (let i = 0; i < n; i += 1) { const x = r() * 180; s += `<line class="dr" style="--t:${(0.4 + r() * 0.3).toFixed(2)}s;--dl:${(-r()).toFixed(2)}s;--x0:${f1(x)}px;--y0:-6px;--x1:${f1(x - slant)}px;--y1:44px" x1="0" y1="0" x2="${f1(-slant / 12)}" y2="4" stroke="${c}" stroke-width="0.2" opacity="0.5"/>`; } return s; };

  // ---- Lighthouse in a storm: the beam sweeps, the sea rises, and a ship fights its way in a little closer each round. ----
  V.lighthouse = {
    scene: { name: 'Lighthouse in a storm', clothes: ['#f2c81e', '#f2c81e', '#1d2b53', '#f4efe6', '#c8102e', '#f2c81e', '#2f5a5a', '#111'], beams: ['#fff6c4', '#9fd8ff'], hello: 'Ahoy, DJ! ⚓' },
    art(r, { ground, rays }) {
      const wave = (y, c, t, bx, dy) => { let d = `M-12 ${y}`; for (let i = 0; i < 20; i += 1) d += ` q4.6 ${i % 2 ? 2.2 : -2.6} 9.2 0`; return `<g class="mv" style="--dy:${dy}px"><path class="bo" style="--t:${t}s;--bx:${bx}px;--by:0.7px" d="${d} V46 H-12z" fill="${c}"/></g>`; };
      const cloudy = (x, y, s, c, t, dl) => `<g class="dr" style="--t:${t}s;--dl:${dl}s;--x0:${x + 190}px;--y0:${y}px;--x1:${x - 60}px;--y1:${y}px">${cloud(0, 0, s, c)}</g>`;
      const tower = `<path d="M28.6 38 l2.4 -28 h6 l2.4 28z" fill="#f4efe6"/>${[0, 1, 2].map((i) => { const y0 = 12.6 + i * 9.4, y1 = y0 + 4.7; const xl = (y) => 31 - ((y - 10) * 2.4) / 28, xr = (y) => 37 + ((y - 10) * 2.4) / 28; return `<polygon points="${f1(xl(y0))},${y0} ${f1(xr(y0))},${y0} ${f1(xr(y1))},${y1} ${f1(xl(y1))},${y1}" fill="#c8102e"/>`; }).join('')}
        <rect x="29.4" y="9" width="9.2" height="1.2" fill="#2a2a30"/>${[30, 32, 34, 36, 38].map((x) => `<line x1="${x}" y1="9" x2="${x}" y2="7.4" stroke="#2a2a30" stroke-width="0.25"/>`).join('')}<line x1="29.4" y1="7.4" x2="38.6" y2="7.4" stroke="#2a2a30" stroke-width="0.25"/>
        <rect x="31.4" y="3.6" width="5.2" height="5.4" fill="#22303c"/><g class="poff"><rect class="tw ffast" style="--t:0.7s;--ft:0.12s" x="31.8" y="4" width="4.4" height="4.6" fill="#fff6a8"/><circle cx="34" cy="6.2" r="1.2" fill="#fff"/></g><path d="M30.6 3.8 l3.4 -3 l3.4 3z" fill="#c8102e"/><line x1="34" y1="0.8" x2="34" y2="-0.6" stroke="#2a2a30" stroke-width="0.3"/>
        <rect x="33" y="33" width="2" height="5" rx="1" fill="#22303c"/><rect class="tw" style="--t:3s" x="33.2" y="20" width="1.6" height="2.4" rx="0.8" fill="#ffe9a8"/>`;
      const beam = `<g class="poff"><g class="sp ffast" style="--t:9s;--ft:1.1s"><circle cx="34" cy="6.2" r="120" fill="none"/><polygon points="34,6.2 154,-8 154,20" fill="#fff6c4" fill-opacity="0.3"/><polygon points="34,6.2 -86,-8 -86,20" fill="#fff6c4" fill-opacity="0.3"/></g></g>
        <g class="fon"><g class="sp" style="--t:1.1s"><circle cx="34" cy="6.2" r="120" fill="none"/><polygon points="34,6.2 40,126 20,126" fill="#ff6f91" fill-opacity="0.25"/><polygon points="34,6.2 28,-114 48,-114" fill="#7bdff2" fill-opacity="0.25"/></g></g>`;
      const cottage = `<rect x="44" y="30.4" width="11" height="6" fill="#e2dcd0"/><path d="M42.8 30.6 l6.7 -4.4 l6.7 4.4z" fill="#4a3a34"/><rect x="46" y="32" width="2.4" height="2.2" fill="#1a1a22"/><rect class="poff tw" style="--t:2.4s" x="46" y="32" width="2.4" height="2.2" fill="#ffd27a"/><rect x="50.6" y="32.4" width="2" height="4" fill="#5a3418"/><rect x="52.6" y="26.2" width="1.4" height="2.6" fill="#4a3a34"/>${[0, 1, 2].map((i) => `<circle class="bo" style="--t:${0.9 + i * 0.3}s;--bx:-2px;--by:-0.6px" cx="${52 - i * 1.8}" cy="${25.4 - i * 0.6}" r="${0.8 + i * 0.3}" fill="#8a94a2" opacity="${0.6 - i * 0.15}"/>`).join('')}
        <rect x="56" y="29.6" width="0.5" height="7" fill="#5a3418"/><rect x="56.5" y="29.6" width="7.4" height="4.4" fill="#12202c"/>${tx(60.2, 31.4, 'GALE FORCE', 1, '#fff')}${perRound(60.2, 33.6, ['7', '8', '9', '10', '11', '12!'], 2, '#ff9a2e', F)}`;
      // The ship: out at sea to start with, nearly home by the last round.
      const ship = `<g class="mv" style="--dx:-4.2px;--dy:0.4px"><g transform="translate(131 27.4) scale(1.5)"><g class="sfall" style="--o:50% 100%;--fx:0px;--fy:5px;--fr:64deg;--fd:0.8s"><g class="sw fgo" style="--o:50% 100%;--t:1.9s;--a0:-9deg;--a1:9deg;--fa:vjump 0.2s ease-in-out infinite alternate;--j:-1px"><path d="M-6 0 h12 l-1.6 2.6 h-8.8z" fill="#3a2418"/><rect x="-6" y="-0.4" width="12" height="0.6" fill="#c8102e"/><rect x="-2.6" y="-2.6" width="4.4" height="2.4" fill="#f4efe6"/><rect class="poff tw" x="-2" y="-2.1" width="1" height="1" fill="#ffd27a"/><rect class="poff tw" style="--dl:-0.6s" x="0" y="-2.1" width="1" height="1" fill="#ffd27a"/><line x1="-4" y1="-0.4" x2="-4" y2="-6" stroke="#3a2418" stroke-width="0.3"/><rect x="2.2" y="-4.4" width="1.2" height="2" fill="#2a2a30"/><circle class="bk" style="--t:0.9s" cx="-4" cy="-6.2" r="0.4" fill="#ff2a2a"/><g class="fon">${tx(0, -8, '📯', 3, '#fff')}</g></g></g></g></g>`;
      const tentacle = (x, k) => `<g class="at" style="--at:4"><path class="sw fgo" style="--o:50% 100%;--t:${1.8 + k * 0.5}s;--a0:-12deg;--a1:14deg;--fa:vsway 0.28s ease-in-out infinite alternate" d="M${x - 1.4} 34 q${k ? 2 : -2} -6 ${k ? -0.6 : 0.6} -9 q${k ? -2.4 : 2.4} -2.4 ${k ? -3.4 : 3.4} 0.4 q${k ? 1.4 : -1.4} -1.6 ${k ? 2.4 : -2.4} 0.6 q${k ? 2.6 : -2.6} 3.4 ${k ? 1.6 : -1.6} 8z" fill="#7a3a6a"/>${[0, 1, 2].map((i) => `<circle cx="${x + (k ? 0.6 : -0.6)}" cy="${31 - i * 2.2}" r="0.4" fill="#ffb8d8"/>`).join('')}</g>`;
      const buoy = `<g transform="translate(112 35)"><g class="sw" style="--o:50% 100%;--t:1.5s;--a0:-16deg;--a1:16deg"><path d="M-1.6 0 l0.8 -4 h1.6 l0.8 4z" fill="#c8102e"/><rect x="-0.9" y="-2.6" width="1.8" height="0.9" fill="#f4efe6"/><circle class="bk" style="--t:1.7s" cy="-4.6" r="0.5" fill="#7dff9a"/></g></g>`;
      const gull = `<g transform="translate(24.6 34.6)"><ellipse cx="0" cy="-1" rx="1.5" ry="0.9" fill="#f4f4f5"/><circle cx="1.2" cy="-1.8" r="0.6" fill="#f4f4f5"/><path d="M1.7 -1.8 h0.8" stroke="#ffb02e" stroke-width="0.3"/><path class="sw" style="--o:100% 100%;--t:0.3s;--a0:-8deg;--a1:14deg" d="M-0.4 -1.4 l-1.8 -0.8 l0.6 1z" fill="#c0c6d0"/><path d="M-0.3 -0.1 v0.7 M0.4 -0.1 v0.7" stroke="#ffb02e" stroke-width="0.25"/></g>`;
      let rocks = '';
      for (let i = 0; i < 9; i += 1) { const x = 12 + i * 6.4, h = 3 + ((i * 5) % 4) * 1.4; rocks += `<path d="M${x} 42 l1.6 -${h} l2.4 -1.2 l3 1.6 l1.6 ${h - 0.4}z" fill="${i % 2 ? '#22262e' : '#2c323c'}"/>`; }
      let puddles = '';
      for (let i = 0; i < 8; i += 1) puddles += `<ellipse cx="${f1(r() * 160)}" cy="${f1(48 + r() * 48)}" rx="${f1(3 + r() * 5)}" ry="${f1(0.8 + r())}" fill="#9fd8ff" opacity="0.14"/>`;
      return `<defs>${grad('lhsky', [[0, '#0a0e1a'], [0.7, '#27344a'], [1, '#3a4a5e']])}</defs><rect width="160" height="42" fill="url(#lhsky)"/>
        <path class="lz" style="--t:5.3s" d="M70 0 l-3 8 h2.4 l-4 9 l1.6 0 l-3 6" stroke="#fff" stroke-width="0.5" fill="none"/><path class="lz" style="--t:7.9s;--dl:-3s" d="M118 0 l2 6 h-2 l3 8 h-1.6 l2 5" stroke="#dff2ff" stroke-width="0.5" fill="none"/><rect class="lz" style="--t:5.3s" width="160" height="42" fill="#bfd8ff" fill-opacity="0.18"/>
        <g class="at" style="--at:3"><path class="lz" style="--t:3.7s;--dl:-1s" d="M96 0 l-2 5 h1.6 l-2.4 7" stroke="#fff" stroke-width="0.4" fill="none"/></g>
        ${beam}${cloudy(0, 5, 2.6, '#1a2030', 50, 0)}${cloudy(0, 10, 2, '#222a3c', 38, -14)}${cloudy(0, 3, 3, '#141a28', 64, -40)}${cloudy(0, 13, 1.6, '#2a3448', 30, -22)}
        ${wave(27, '#1c3448', 2.4, 3, -0.3)}${ship}${wave(30, '#22405a', 1.9, -4, -0.45)}${tentacle(104, 0)}${tentacle(120, 1)}${buoy}${wave(33.4, '#2a4c68', 1.5, 3.4, -0.6)}
        ${[...Array(7)].map((_, i) => `<path class="bo" style="--t:${1.2 + (i % 3) * 0.4}s;--bx:${i % 2 ? 2 : -2}px;--by:-0.4px" d="M${62 + i * 13} ${29 + (i % 3) * 2.4} q1.6 -1.2 3.2 0" stroke="#fff" stroke-width="0.4" fill="none" opacity="0.7"/>`).join('')}
        <path d="M0 42 V34 q8 -3 16 -2 q10 -3.6 22 -1.4 q10 -1 20 4 q4 3 6 7.4z" fill="#1a1e26"/>${tower}${cottage}${rocks}${gull}
        <g class="pu" style="--o:50% 100%;--t:1.5s;--p0:0.5;--p1:1.3;--q0:0.2"><path d="M62 36 q1 -6 3 -8 q1 4 3 3 q1 3 0 5z" fill="#fff" opacity="0.8"/></g><g class="at" style="--at:2"><g class="pu" style="--o:50% 100%;--t:1.1s;--p0:0.4;--p1:1.4;--q0:0.2;--dl:-0.5s"><path d="M104 38 q1 -8 4 -11 q1 5 3 4 q2 4 0 7z" fill="#fff" opacity="0.8"/></g></g>
        ${wave(38.6, '#35607e', 1.2, -3, -0.7)}${rainLines(r, 16, '#bfd8ff', 26)}
        ${ground('#1e2630', '#2c3644', `${rays(12, '#161c24', 0.4)}${puddles}`)}`;
    },
    vip: { name: 'Salty Sal', line: 'Forty years keeping this light. Keep that beat.', skin: '#e8b48e', hair: '#f4f4f5', clothes: '#f2c81e' },
    enter(api, p, { end, T }) {
      api.place(p, 112, 78);
      ride(api, p, '<svg viewBox="0 0 60 22"><path d="M2 6 h56 q-4 14 -14 14 h-28 q-10 0 -14 -14z" fill="#7a4a2a"/><path d="M2 6 h56 l-1 3 h-54z" fill="#c8102e"/><path d="M14 10 l-12 10 M46 10 l12 10" stroke="#d9c7a1" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="2" cy="20" rx="3" ry="1.4" fill="#d9c7a1"/><ellipse cx="58" cy="20" rx="3" ry="1.4" fill="#d9c7a1"/></svg>', T + 2800, { w: '12cqw', under: false });
      api.later(() => { api.move(p, 54, 58, { speed: 22, then: 'idle' }); api.burst('🌊', 104, 82); }, T);
      api.later(() => api.burst('💦', 62, 62), T + 1700);
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2700);
      return T + 3300;
    },
    kit(api) {
      return {
        yells: ['MAN OVERBOARD!', 'ABANDON SHIP!', 'BOOO!', 'WALK THE PLANK!'],
        cheers: ['LAND HO!', '⚓', 'STEADY AS SHE GOES!', 'AHOY!'],
        filler() { api.later(() => api.callout('⚓ LAND HO! THE LIGHT IS DANCING ⚓', 50, 9, 2600), 400); api.later(() => { api.burst('📯', 78, 28); api.burst('🌊', 30, 40); }, 500); },
        wreck() {
          api.later(() => api.callout('🌊 THE LIGHT WENT OUT 🌊', 50, 25, 2800), 500);
          api.sweep('v-wave', [{ transform: 'translateY(100%)' }, { transform: 'translateY(30%)', offset: 0.4 }, { transform: 'translateY(40%)', offset: 0.6 }, { transform: 'translateY(100%)' }], 4600);
          api.later(() => { api.burst('💥', 76, 30); api.burst('🌊', 50, 50); }, 1200);
        },
      };
    },
  };

  // ---- Night train through the Alps: the mountains roll past the windows and the next stop changes every round. ----
  V.train = {
    scene: { name: 'Night train through the Alps', clothes: ['#1d2b53', '#6b1a2a', '#f4efe6', '#c9a24a', '#2f5a3a', '#111', '#8a3f6a', '#5a6b8c'], beams: ['#ffd9a0', '#ffb8c8'], hello: 'All aboard, DJ! 🚂' },
    art(r, { ground }) {
      const strip = (inner, t, ft) => `<g class="dr ffast ppause" style="--t:${t}s;--ft:${ft}s;--x0:0px;--y0:0px;--x1:-160px;--y1:0px">${inner}<g transform="translate(160 0)">${inner}</g></g>`;
      const alps = `<path d="M0 27 V20 l8 -6 l6 4 l10 -9 l9 8 l7 -4 l12 9 l10 -11 l11 9 l8 -5 l12 8 l9 -10 l10 8 l8 -4 l10 7 l10 -8 l10 6 V27z" fill="#3a4a7a"/><path d="M24 9 l-4.4 4 l4 -1 l2.6 2.4 l2.4 -1.4z M62 11 l-4.4 4.8 l4.4 -1.4 l3 2 l1.6 -1.6z M101 9 l-4 4.4 l4 -1 l2.4 2 l2.4 -1.4z M148 12 l-4 3.2 l4 -0.6 l3 1.6z" fill="#e8f0ff"/>`;
      const hills = `<path d="M0 27 V22 q14 -5 28 -1 q12 -4 26 0 q14 -5 30 -1 q14 -4 28 0 q12 -4 24 0 q12 -3 24 1 V27z" fill="#1e2a4a"/>${[14, 60, 108].map((x, i) => `<rect x="${x}" y="${20.4 - (i % 2)}" width="3.4" height="2.4" fill="#2a1c14"/><path d="M${x - 0.6} ${20.4 - (i % 2)} l2.3 -1.6 l2.3 1.6z" fill="#e8f0ff"/><rect class="tw" style="--dl:${-i * 0.5}s" x="${x + 0.6}" y="${21 - (i % 2)}" width="0.9" height="0.9" fill="#ffd27a"/>`).join('')}
        <g class="at" style="--at:2"><rect x="84" y="15.4" width="5" height="5" fill="#141c34"/><rect x="83" y="13" width="1.8" height="7.4" fill="#141c34"/><rect x="88.2" y="13.6" width="1.8" height="6.8" fill="#141c34"/><path d="M83 13 l0.9 -1.6 l0.9 1.6z M88.2 13.6 l0.9 -1.6 l0.9 1.6z" fill="#141c34"/><rect class="tw" x="85.8" y="16.6" width="0.8" height="1.2" fill="#ffd27a"/></g>
        <g class="at" style="--at:4"><path d="M120 12 l30 6" stroke="#0e1428" stroke-width="0.2"/>${[126, 138].map((x, i) => `<rect x="${x}" y="${13.6 + i * 2.4}" width="2.4" height="1.8" rx="0.4" fill="#c8102e"/><line x1="${x + 1.2}" y1="${13.6 + i * 2.4}" x2="${x + 1.2}" y2="${13.2 + i * 2.4}" stroke="#0e1428" stroke-width="0.2"/>`).join('')}</g>`;
      const near = `${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${i * 20 + 4} 27 l3 -${7 + (i % 3) * 2} l3 ${7 + (i % 3) * 2}z" fill="#0e1428"/><path d="M${i * 20 + 5.6} ${22 - (i % 3) * 2} l1.4 -${2 + (i % 3)} l1.4 ${2 + (i % 3)}z" fill="#dfe8f8" opacity="0.7"/>`).join('')}${[30, 110].map((x) => `<rect x="${x}" y="14" width="0.6" height="13" fill="#0e1428"/><rect x="${x - 1.6}" y="15" width="3.8" height="0.4" fill="#0e1428"/>`).join('')}
        <g class="at" style="--at:3">${[0, 1, 2, 3].map((i) => `<path d="M${60 + i * 9} 27 v-5 a4.5 4.5 0 0 1 9 0 v5" fill="none" stroke="#2a1c14" stroke-width="1.4"/>`).join('')}<rect x="58" y="20.4" width="40" height="1.2" fill="#2a1c14"/></g>`;
      const view = `<clipPath id="trwin"><rect x="23" y="11" width="30" height="16.4" rx="1.6"/><rect x="59" y="11" width="42" height="16.4" rx="1.6"/><rect x="107" y="11" width="30" height="16.4" rx="1.6"/></clipPath><g clip-path="url(#trwin)"><rect x="22" y="10" width="116" height="18" fill="#0c1230"/>${nstars(r, 26, 8, 0, 22, 138).replace(/cy="/g, 'transform="translate(0 11)" cy="')}<circle cx="124" cy="15" r="2.4" fill="#fdf3c8"/>
        <g class="at" style="--at:5"><rect x="22" y="24" width="116" height="4" fill="#ffb347" fill-opacity="0.25"/>${[...Array(24)].map((_, i) => `<rect class="${i % 3 ? '' : 'tw'}" x="${24 + i * 4.8}" y="${25 + (i % 3) * 0.6}" width="0.7" height="0.7" fill="#ffe9a8"/>`).join('')}</g>
        ${strip(alps, 90, 12)}${strip(hills, 26, 3)}${strip(near, 3.4, 0.7)}
        ${[...Array(10)].map(() => `<line class="dr ppause" style="--t:${(0.5 + r() * 0.4).toFixed(2)}s;--dl:${(-r()).toFixed(2)}s;--x0:150px;--y0:${f1(11 + r() * 16)}px;--x1:10px;--y1:${f1(13 + r() * 16)}px" x1="0" y1="0" x2="3" y2="0.3" stroke="#fff" stroke-width="0.25" opacity="0.7"/>`).join('')}
        <g class="pon"><g transform="translate(80 21)"><ellipse cx="0" cy="0" rx="5" ry="5.6" fill="#f4f4f5"/><path d="M-5 -2 q-3 -3 -5 -1 q2 2.4 5 2.6z M5 -2 q3 -3 5 -1 q-2 2.4 -5 2.6z" fill="#3a2a22"/><path d="M-4.4 -3.6 q2 -3 4.4 -0.6 q-1 3.4 -3.4 3.4z" fill="#3a2a22"/><ellipse cx="0" cy="3.4" rx="3.6" ry="2.4" fill="#ffb8c8"/><circle cx="-1.2" cy="3.4" r="0.6" fill="#8a4a5a"/><circle cx="1.2" cy="3.4" r="0.6" fill="#8a4a5a"/><circle cx="-2" cy="-1" r="0.7" fill="#111"/><circle cx="2" cy="-1" r="0.7" fill="#111"/><path d="M-3 -5.4 l-1 -2 M3 -5.4 l1 -2" stroke="#d9c7a1" stroke-width="0.8" stroke-linecap="round"/></g>${tx(92, 16, 'MOO.', 2.6, '#fff')}</g></g>`;
      const frame = (x, w) => `<rect x="${x}" y="11" width="${w}" height="16.4" rx="1.6" fill="none" stroke="#c9a24a" stroke-width="0.7"/><path class="sw" style="--o:0 0;--t:2.6s;--a0:-1.4deg;--a1:1.4deg" d="M${x} 11 h4 q0 8 -3 16.4 h-1z" fill="#8a1a2a"/><path class="sw" style="--o:100% 0;--t:2.6s;--a0:1.4deg;--a1:-1.4deg" d="M${x + w} 11 h-4 q0 8 3 16.4 h1z" fill="#8a1a2a"/><rect x="${x - 0.6}" y="10" width="${w + 1.2}" height="1.2" rx="0.6" fill="#c9a24a"/>`;
      const bags = [[25, 5, 4, '#7a4a2a'], [31, 6, 3.4, '#2f5a3a'], [39, 4.4, 4.4, '#8a1a2a'], [45.6, 6, 3, '#c9a24a'], [109, 5.4, 4, '#1d2b53'], [116, 5, 3.6, '#b8452f'], [122.4, 6.4, 3.2, '#5a6b8c'], [130, 4.6, 4.2, '#7a4a2a']].map(([x, w, h, c], i) => `<g class="sfall" style="--fx:${(i % 3) - 1}px;--fy:${22 + (i % 3) * 2}px;--fr:${(i % 2 ? 1 : -1) * (40 + i * 14)}deg;--fd:${(0.2 + (i % 4) * 0.1).toFixed(1)}s"><rect x="${x}" y="${8.8 - h}" width="${w}" height="${h}" rx="0.5" fill="${c}"/><rect x="${x + w / 2 - 0.8}" y="${8 - h}" width="1.6" height="0.8" rx="0.4" fill="none" stroke="#2a180c" stroke-width="0.3"/><path d="M${x + 0.8} ${8.8 - h} v${h} M${x + w - 0.8} ${8.8 - h} v${h}" stroke="#2a180c" stroke-width="0.25" opacity="0.6"/></g>`).join('');
      const lamp = (x) => `<rect x="${x - 3}" y="33" width="6" height="0.8" fill="#c9a24a"/><rect x="${x - 2.4}" y="33.8" width="4.8" height="8.2" fill="#4a1c24"/><g class="sw pgo" style="--o:50% 100%;--t:1.3s;--a0:-2deg;--a1:2deg;--pa:vsway 0.16s ease-in-out infinite alternate"><rect x="${x - 0.3}" y="29.6" width="0.6" height="3.4" fill="#c9a24a"/><path d="M${x - 1.8} 29.8 l0.7 -2.6 h2.2 l0.7 2.6z" fill="#ff9fb8"/><path class="tw" d="M${x - 1.8} 29.8 l0.7 -2.6 h2.2 l0.7 2.6z" fill="#ffd9a0" opacity="0.6"/></g>`;
      let carpet = '';
      for (let i = 0; i < 8; i += 1) { const y = 46 + i * 7; carpet += `<path d="M80 ${y} l${5 + i * 0.6} ${2.4 + i * 0.2} l-${5 + i * 0.6} ${2.4 + i * 0.2} l-${5 + i * 0.6} -${2.4 + i * 0.2}z" fill="none" stroke="#c9a24a" stroke-width="0.4" opacity="0.6"/>`; }
      return `<rect width="160" height="42" fill="#5a2c1c"/><path d="M0 0 H160 V5 Q80 1 0 5z" fill="#efe6d2"/><rect y="5" width="160" height="0.8" fill="#c9a24a"/>${[...Array(9)].map((_, i) => `<rect x="${i * 19 + 2}" y="28.4" width="15" height="13.6" fill="#6b3622" stroke="#3e2014" stroke-width="0.3"/>`).join('')}<rect y="27.8" width="160" height="0.7" fill="#c9a24a"/>
        ${view}${frame(23, 30)}${frame(59, 42)}${frame(107, 30)}
        <path d="M22 9 h34 M104 9 h34" stroke="#c9a24a" stroke-width="0.6"/>${[24, 34, 44, 54, 106, 116, 126, 136].map((x) => `<path d="M${x} 9 v1.6" stroke="#c9a24a" stroke-width="0.4"/>`).join('')}${bags}
        <rect x="64" y="5.6" width="32" height="4.6" rx="0.6" fill="#0c0f14" stroke="#c9a24a" stroke-width="0.4"/><g class="soff">${perRound(80, 9, ['NEXT: ZÜRICH', 'NEXT: ST. ANTON', 'NEXT: INNSBRUCK', 'NEXT: BRENNER', 'NEXT: VERONA', 'NEXT: VENEZIA'], 2.1, '#ffb347')}</g><g class="son">${tx(80, 9, 'DELAYED: COW', 2.1, '#ff2a2a', M, 'class="bk" style="--t:0.6s"')}</g>
        <rect x="54.4" y="12" width="3.4" height="6" rx="0.4" fill="#0c0f14" stroke="#c9a24a" stroke-width="0.3"/>${tx(56.1, 14, 'ALT', 1, '#c9a24a')}${perRound(56.1, 16.6, ['408', '1304', '574', '1370', '59', '1'], 1.3, '#7dff9a')}
        <rect x="102.4" y="12" width="3.4" height="6" rx="0.4" fill="#c8102e"/><g class="soff"><rect x="103.6" y="13" width="1" height="2.6" rx="0.5" fill="#f4efe6"/></g><g class="son"><rect x="103.6" y="15" width="1" height="2.6" rx="0.5" fill="#f4efe6"/></g>${tx(104.1, 19.6, 'BRAKE', 0.9, '#f4efe6')}
        ${lamp(55.6)}${lamp(104.4)}<rect x="22" y="33" width="10" height="0.8" fill="#c9a24a"/><rect x="23" y="33.8" width="8" height="8.2" fill="#4a1c24"/><path d="M25 33 l0.6 -3.4 h2.8 l0.6 3.4z" fill="#c0c6d0"/><rect x="26.4" y="26.6" width="1.2" height="3.4" rx="0.5" fill="#2f5a3a"/><rect x="26.5" y="26" width="1" height="0.8" fill="#c9a24a"/>
        ${ground('#2e1018', '#5a1c2c', `<polygon points="60,42 100,42 112,100 48,100" fill="#7a2434"/><path d="M60 42 L48 100 M100 42 L112 100" stroke="#c9a24a" stroke-width="0.6"/>${carpet}`)}`;
    },
    vip: { name: 'Countess Odette', line: 'First class only, darling. That goes for the music.', skin: '#f6dcc6', hair: '#e9e4da', clothes: '#1d6b5a' },
    enter(api, p, { end, T }) {
      api.place(p, 110, 64);
      api.callout('🔔 MAKE WAY FOR THE COUNTESS', 50, 14, 2200);
      api.later(() => { api.move(p, 66, 60, { speed: 15, then: 'idle' }); api.rain('starp', 24); }, T);
      api.later(() => api.burst('🥂', 60, 50), T + 1800);
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2500);
      return T + 3300;
    },
    kit(api) {
      return {
        yells: ['DERAILED!', 'THIRD CLASS!', 'BOOO!', 'OFF AT THE NEXT STOP!'],
        cheers: ['FIRST CLASS!', '🚂', 'FULL STEAM!', 'ENCORE, DARLING!'],
        filler() { api.rain('tick', 36); api.later(() => api.callout('🚂 FULL STEAM AHEAD 🚂', 50, 9, 2600), 400); api.later(() => { api.burst('🍾', 26, 44); api.burst('💨', 80, 14); }, 500); },
        wreck() { api.later(() => api.callout('🛑 WHO PULLED THE EMERGENCY BRAKE? 🛑', 50, 25, 2800), 600); api.later(() => { api.burst('🧳', 30, 30); api.burst('🧳', 72, 34); }, 700); },
      };
    },
  };

  // ---- Storm chasers in Tornado Alley: a twister on the horizon that gets bigger and closer every round. ----
  V.storm = {
    scene: { name: 'Tornado Alley', clothes: ['#c8102e', '#1d3b6e', '#f2c14e', '#f4efe6', '#2f5a3a', '#ff7a1e', '#3b3b3b', '#7ab8d9'], beams: ['#e9ff9a', '#fff'], hello: 'Hold on tight, DJ! 🌪️' },
    art(r, { ground, rays }) {
      // The twister: its foot stays on the ground while it grows up into the cloud.
      const funnel = `<g class="mv" style="--dx:-4.2px"><g transform="translate(104 31)"><g class="gr" style="--o:50% 100%;--s0:0.78;--ds:0.1"><g class="sw fgo" style="--o:50% 100%;--t:1.5s;--a0:-4deg;--a1:4deg;--fa:vsway 0.22s ease-in-out infinite alternate"><rect x="-13" y="-27" width="26" height="27" fill="none"/><path d="M-12 -27 h24 q-4 8 -6 14 q-2 6 -3.4 13 h-5.2 q-1.4 -7 -3.4 -13 q-2 -6 -6 -14z" fill="#6a7268"/><path d="M-12 -27 h7 q3 8 4.4 14 q1.4 6 2 13 h-4 q-1.4 -7 -3.4 -13 q-2 -6 -6 -14z" fill="#525a50"/>
        ${[0, 1, 2, 3, 4, 5].map((i) => { const y = -24 + i * 4.2, w = 10.4 - i * 1.5; return `<path class="bo" style="--t:${0.3 + i * 0.07}s;--bx:${i % 2 ? 1.4 : -1.4}px;--by:0px" d="M${-w} ${y} q${w} ${2 + i * 0.2} ${w * 2} 0" stroke="#c8d0c0" stroke-width="0.6" fill="none" opacity="0.7"/>`; }).join('')}</g></g>
        <g transform="scale(1 0.34)"><g class="sp ffast" style="--t:1.1s;--ft:0.4s"><circle r="8" fill="none"/><rect x="5" y="-1" width="2.6" height="1" fill="#7a5a34"/><rect x="-7.4" y="1" width="2" height="1.6" fill="#c8102e"/><rect x="-1" y="6" width="3" height="0.8" fill="#d9c7a1"/><rect x="0" y="-7.6" width="1.6" height="1.6" fill="#3b3b3b"/><g class="at" style="--at:3"><ellipse cx="-5" cy="-5" rx="2" ry="1.6" fill="#f4f4f5"/><circle cx="-4" cy="-5.4" r="0.7" fill="#3a2a22"/></g></g></g>
        <ellipse class="pu" style="--t:0.5s;--p0:0.8;--p1:1.25;--q0:0.4" cx="0" cy="0.4" rx="6" ry="1.4" fill="#8a7a54" opacity="0.7"/></g></g>`;
      const cell = `${[[30, 4, 5], [58, 2, 6], [86, 4, 6.4], [114, 2, 6], [140, 5, 5]].map(([x, y, s]) => cloud(x, y - 5, s, '#1e2622')).join('')}${[[44, 9, 3.4], [74, 10.4, 3.6], [104, 10, 4], [128, 10.6, 3]].map(([x, y, s], i) => `<g class="bo" style="--t:${3 + i * 0.6}s;--bx:${i % 2 ? 2 : -2}px;--by:0.3px">${cloud(x, y - 5, s * 0.9, '#2c362e')}</g>`).join('')}
        <g class="dn" style="--k:0.2"><rect width="160" height="10" fill="#0e1410" fill-opacity="0.6"/></g>`;
      const farm = `<g class="sfall" style="--o:50% 50%;--fx:52px;--fy:-20px;--fr:205deg;--fd:0.9s"><rect x="27" y="24.6" width="9" height="6.4" fill="#e8e0d0"/><path d="M26 24.8 l5.5 -4 l5.5 4z" fill="#5a3a34"/><rect x="29" y="27" width="1.8" height="1.8" fill="#22303c"/><rect class="tw" x="29" y="27" width="1.8" height="1.8" fill="#ffd27a" opacity="0.8"/><rect x="32.6" y="27.4" width="1.8" height="3.6" fill="#5a3418"/></g>
        <rect x="39" y="23.4" width="8" height="7.6" fill="#a02a22"/><path d="M38.4 23.6 l1.6 -2.4 h4.8 l1.6 2.4z" fill="#6a1c18"/><path d="M41 31 v-4 h4 v4 M41 27 l4 4 M45 27 l-4 4" stroke="#f4efe6" stroke-width="0.3" fill="none"/>
        <line x1="52" y1="31" x2="52" y2="19" stroke="#6b6b73" stroke-width="0.4"/><path d="M50.6 31 l1.4 -8 l1.4 8" stroke="#6b6b73" stroke-width="0.25" fill="none"/><g class="sp ffast" style="--t:0.7s;--ft:0.18s"><circle cx="52" cy="19" r="3" fill="none"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M52 19 l-0.5 -3 h1z" fill="#c0c6d0" transform="rotate(${a} 52 19)"/>`).join('')}</g><path d="M52 19 h3.4 l0.8 -0.8 v1.6z" fill="#c0c6d0"/>`;
      const truck = `<g transform="translate(120 39)"><path d="M-11 0 v-4 h6 l1.6 -3.4 h7 l1.6 3.4 h5.8 v4z" fill="#f4f4f5"/><path d="M-4 -4.2 l1.2 -2.6 h5.6 l1.2 2.6z" fill="#9fd0ff" opacity="0.7"/><rect x="-11" y="-2.6" width="22" height="0.8" fill="#ff7a1e"/><circle cx="-6.6" cy="0.4" r="1.9" fill="#15151c"/><circle cx="-6.6" cy="0.4" r="0.7" fill="#8a94a2"/><circle cx="6.6" cy="0.4" r="1.9" fill="#15151c"/><circle cx="6.6" cy="0.4" r="0.7" fill="#8a94a2"/>
        <rect x="-2.4" y="-8.2" width="4.8" height="0.8" fill="#2a2a30"/><rect class="bk" style="--t:0.4s" x="-2.2" y="-8.1" width="2" height="0.6" fill="#ffb02e"/><rect class="bk" style="--t:0.4s;--dl:-0.2s" x="0.2" y="-8.1" width="2" height="0.6" fill="#ffb02e"/>
        <rect x="4.4" y="-10" width="0.5" height="3" fill="#6b6b73"/><g class="sw" style="--o:50% 100%;--t:1.4s;--a0:-40deg;--a1:40deg"><path d="M2.6 -11.4 a2.2 2.2 0 0 0 4.2 0z" fill="#dfe6ee"/></g><line x1="-7" y1="-4" x2="-9" y2="-11" stroke="#6b6b73" stroke-width="0.2"/>${[[-9, -1], [-2, -3], [8, -3.4], [9.6, -1]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.4" fill="#c0c6d0"/>`).join('')}${tx(0, -0.4, 'CHASE 1', 1.3, '#1d3b6e')}</g>`;
      const radar = `<g transform="translate(106.4 33)"><path d="M0 4 l-2 5 M0 4 l2 5 M0 4 v5" stroke="#3b3b3b" stroke-width="0.4"/><rect x="-4" y="-3" width="8" height="7" rx="0.6" fill="#15151c"/><circle cx="0" cy="0.5" r="3" fill="#0c2a14"/><circle cx="0" cy="0.5" r="1.6" fill="none" stroke="#2a8a3a" stroke-width="0.2"/><g class="sp" style="--t:2s"><circle cx="0" cy="0.5" r="3" fill="none"/><path d="M0 0.5 L3 0.5 A3 3 0 0 0 1.5 -2.1z" fill="#3dff7a" opacity="0.5"/></g><g class="gr" style="--o:50% 50%;--s0:0.5;--ds:0.24"><circle class="tw" style="--t:0.5s" cx="0.8" cy="0" r="0.8" fill="#ff2a2a"/></g></g>`;
      const sign = `<rect x="57.6" y="18" width="0.6" height="13" fill="#6b6b73"/><rect x="52.6" y="13" width="10.6" height="6" rx="0.5" fill="#1d6b3a" stroke="#fff" stroke-width="0.3"/>${tx(57.9, 15.2, 'TWISTER', 1.4, '#fff')}<g class="soff">${perRound(57.9, 18.2, ['EF0', 'EF1', 'EF2', 'EF3', 'EF4', 'EF5'], 2.6, '#ffe14a', F)}</g><g class="son">${tx(57.9, 18.2, 'EF6?!', 2.2, '#ff5a4a')}</g>`;
      const flying = (a, y, t, inner) => `<g class="${a ? 'at' : ''}" style="--at:${a}"><g class="dr" style="--t:${t}s;--dl:${-a * 1.3}s;--x0:-10px;--y0:${y}px;--x1:170px;--y1:${y - 4}px"><g class="sp" style="--t:${(0.8 + a * 0.3).toFixed(1)}s">${inner}</g></g></g>`;
      const debris = `${flying(0, 20, 5, '<rect x="-1.4" y="-0.3" width="2.8" height="0.6" fill="#7a5a34"/>')}${flying(1, 16, 6.4, '<rect x="-1.2" y="-0.9" width="2.4" height="1.8" fill="#f4efe6"/><path d="M-0.8 -0.3 h1.6 M-0.8 0.3 h1" stroke="#888" stroke-width="0.2"/>')}${flying(2, 23, 4.4, '<path d="M-2 0 a2 2 0 0 1 4 0z" fill="#c8102e"/><path d="M0 0 v1.8" stroke="#3b3b3b" stroke-width="0.3"/>')}
        ${flying(3, 18, 7, '<ellipse rx="2.4" ry="1.5" fill="#f4f4f5"/><ellipse cx="-0.6" cy="-0.4" rx="1" ry="0.7" fill="#3a2a22"/><circle cx="2.6" cy="-0.8" r="0.9" fill="#f4f4f5"/><path d="M-1.4 1.4 v1.2 M1 1.4 v1.2" stroke="#f4f4f5" stroke-width="0.5"/>')}${flying(4, 14, 5.6, '<path d="M-1.4 1.6 v-3.2 h2.8 v3.2 M-1.4 0 h2.8 M-2 1.6 q2 1 4 0" stroke="#7a4a2a" stroke-width="0.5" fill="none"/>')}${flying(5, 21, 6, '<rect x="-2" y="-1.4" width="4" height="2.8" fill="#a02a22"/><path d="M-2.4 -1.4 l2.4 -1.6 l2.4 1.6z" fill="#6a1c18"/>')}`;
      let wheat = '';
      for (let i = 0; i < 26; i += 1) { const x = 22 + i * 4.6 + r() * 2; wheat += `<path class="${i % 3 ? '' : 'sw'}" style="--o:50% 100%;--t:${(0.5 + r() * 0.4).toFixed(2)}s;--a0:8deg;--a1:26deg" d="M${f1(x)} 42 q0.6 -3 0.2 -5.6 M${f1(x + 1.2)} 42 q0.8 -2.6 0.6 -4.6" stroke="#c9a23a" stroke-width="0.4" fill="none"/>`; }
      const poles = [66, 78, 92].map((x, i) => `<rect x="${x}" y="${22 - i}" width="0.4" height="${9 + i}" fill="#2a2a24"/><rect x="${x - 1.2}" y="${22.6 - i}" width="2.8" height="0.3" fill="#2a2a24"/>`).join('');
      return `<defs>${grad('stsky', [[0, '#1c2620'], [0.55, '#55664a'], [1, '#c8b46a']])}</defs><rect width="160" height="42" fill="url(#stsky)"/>
        <path class="lz" style="--t:4.3s" d="M40 12 l-2 6 h2 l-3 8" stroke="#fff" stroke-width="0.5" fill="none"/><path class="lz" style="--t:6.1s;--dl:-2s" d="M140 12 l2 5 h-1.6 l2 6" stroke="#fff" stroke-width="0.4" fill="none"/><rect class="lz" style="--t:4.3s" width="160" height="42" fill="#e9ff9a" fill-opacity="0.14"/>
        ${funnel}${cell}${debris}
        <rect y="30.6" width="160" height="11.4" fill="#6a5a2a"/><path d="M0 30.8 q40 -1.4 80 0 q40 -1.2 80 0.2 v2 H0z" fill="#8a7a34"/><polygon points="106,31 112,31 132,42 100,42" fill="#3a3a3a"/><path d="M109 31.4 L116 42" stroke="#f2c14e" stroke-width="0.4" stroke-dasharray="1.4 1.2"/>
        ${poles}<path d="M66 21.8 q6 2 12 -0.2 q7 2 14 -0.8" stroke="#2a2a24" stroke-width="0.15" fill="none"/>${farm}${sign}${radar}${truck}${wheat}${rainLines(r, 12, '#dfe8d0', 34)}
        ${ground('#5a4a2a', '#7a6638', `${rays(12, '#5a4a2a', 0.4)}${[...Array(14)].map(() => `<path d="M${f1(r() * 160)} ${f1(48 + r() * 50)} q1 -2 0.6 -3.4 m1.4 3.4 q1 -1.6 1.2 -2.8" stroke="#c9a23a" stroke-width="0.4" fill="none" opacity="0.7"/>`).join('')}`)}`;
    },
    vip: { name: 'Tornado Tina', line: 'I chase F5s. Your set had better be one.', skin: '#c68a5a', hair: '#b8452f', clothes: '#ff7a1e' },
    enter(api, p, { end, T }) {
      api.place(p, 112, 76);
      ride(api, p, '<svg viewBox="0 0 64 30"><path d="M2 22 v-9 h16 l5 -9 h20 l5 9 h14 v9z" fill="#f4f4f5"/><path d="M21 12 l3.6 -6.4 h16.8 l3.6 6.4z" fill="#9fd0ff"/><rect x="2" y="16" width="60" height="2.4" fill="#ff7a1e"/><circle cx="14" cy="23" r="5.4" fill="#15151c"/><circle cx="14" cy="23" r="2" fill="#8a94a2"/><circle cx="50" cy="23" r="5.4" fill="#15151c"/><circle cx="50" cy="23" r="2" fill="#8a94a2"/><rect x="26" y="1" width="12" height="2.4" fill="#ffb02e"/><path d="M44 4 a6 6 0 0 0 11 -3z" fill="#dfe6ee"/></svg>', T + 2700, { w: '13cqw', under: false });
      api.later(() => { api.move(p, 54, 58, { speed: 30, then: 'idle' }); api.burst('💨', 104, 80); }, T);
      api.later(() => api.burst('💨', 62, 62), T + 1500);
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2600);
      return T + 3200;
    },
    kit(api) {
      const cow = '<svg viewBox="0 0 44 30"><ellipse cx="20" cy="14" rx="15" ry="9" fill="#f4f4f5"/><ellipse cx="14" cy="11" rx="6" ry="4" fill="#3a2a22"/><ellipse cx="27" cy="17" rx="4" ry="3" fill="#3a2a22"/><circle cx="37" cy="9" r="6" fill="#f4f4f5"/><ellipse cx="40" cy="12" rx="3.4" ry="2.4" fill="#ffb8c8"/><circle cx="37" cy="7" r="1" fill="#111"/><path d="M33 4 l-2 -3 M40 4 l2 -3" stroke="#d9c7a1" stroke-width="1.6"/><path d="M10 21 v8 M16 22 v8 M24 22 v8 M30 21 v8" stroke="#f4f4f5" stroke-width="2.6"/><path d="M5 12 q-5 2 -4 8" stroke="#f4f4f5" stroke-width="1.4" fill="none"/></svg>';
      return {
        yells: ['TAKE COVER!', 'TO THE CELLAR!', 'BOOO!', 'BLOWN AWAY, AND NOT IN A GOOD WAY!'],
        cheers: ['CATEGORY FIVE!', '🌪️', 'BLOWN AWAY!', 'SPIN IT AGAIN!'],
        filler() { api.rain('strawp', 46); api.later(() => api.callout('🌪️ THE CROWD IS AN EF5 🌪️', 50, 9, 2600), 400); api.across('cowr', cow, 70, 2200, { delay: 600 }); },
        wreck() {
          api.later(() => api.callout('🏠 THERE GOES THE HOUSE 🏠', 50, 25, 2800), 500);
          api.rain('strawp', 60);
          api.sweep('v-dust', [{ transform: 'translateX(110%)' }, { transform: 'translateX(-110%)' }], 3600);
          api.across('cowr', cow, 62, 1500, { delay: 500, rtl: true });
          api.across('cowr', cow, 82, 1700, { delay: 1500, rtl: true });
        },
      };
    },
  };

  // ---- Dublin pub lock-in: doors bolted, a trad session in the corner, and the clock creeping toward dawn. ----
  V.pub = {
    scene: { name: 'Dublin pub lock-in', clothes: ['#1d6b3a', '#7a4a2a', '#f4efe6', '#1d2b53', '#b8452f', '#c9a24a', '#3b3b3b', '#5a6b8c'], beams: ['#ffcf7a', '#ffe9a8'], hello: 'Howya, DJ! ☘️' },
    art(r, { ground, rays }) {
      const bottle = (x, y, c, h) => `<rect x="${x}" y="${y - h}" width="1.2" height="${h}" rx="0.3" fill="${c}"/><rect x="${x + 0.35}" y="${y - h - 0.9}" width="0.5" height="1" fill="${c}"/><rect x="${x}" y="${y - h * 0.6}" width="1.2" height="0.7" fill="#f4efe6" opacity="0.7"/>`;
      const bc = ['#b8862e', '#5a8a3a', '#8b1a1a', '#c9a24a', '#3a2412', '#2f5a3a'];
      let shelves = '';
      for (let j = 0; j < 2; j += 1) { for (let i = 0; i < 7; i += 1) { shelves += bottle(59.4 + i * 1.7, 13 + j * 6, bc[(i + j * 2) % 6], 2.4 + ((i + j) % 3) * 0.5) + bottle(89 + i * 1.7, 13 + j * 6, bc[(i * 5 + j) % 6], 2.4 + ((i + j * 2) % 3) * 0.5); } shelves += `<rect x="58.6" y="${13 + j * 6}" width="13" height="0.5" fill="#2a180c"/><rect x="88.4" y="${13 + j * 6}" width="13" height="0.5" fill="#2a180c"/>`; }
      const pint = (x, a) => `<g class="${a ? 'at' : ''}" style="--at:${a}"><path d="M${x} 23.4 h2.4 l-0.3 3.6 h-1.8z" fill="#1a0e08"/><rect x="${x - 0.05}" y="23" width="2.5" height="0.9" rx="0.3" fill="#f4e8cc"/></g>`;
      const backbar = `<rect x="56.6" y="2" width="46.8" height="25" fill="#3a1e10"/><path d="M56.6 6 V2 h46.8 v4 q-23.4 -5 -46.8 0z" fill="#5a2e18"/>${shelves}
        <rect x="72" y="5" width="16" height="15" rx="1" fill="#c9a24a"/><rect x="73" y="6" width="14" height="13" fill="#b8c8c8"/><path d="M73 12 l6 -6 h3 l-9 9z" fill="#fff" opacity="0.3"/>${tx(80, 10, 'THE', 2, '#7a5a1e', S)}${tx(80, 13.4, 'DEEP CUT', 2.5, '#7a5a1e', S)}${tx(80, 16.6, 'EST. 1884', 1.5, '#7a5a1e', S)}<path d="M75 17.6 h10" stroke="#7a5a1e" stroke-width="0.2"/>
        ${[0, 1, 2, 3, 4].map((i) => `<rect x="${71.4 + i * 4}" y="21" width="1.2" height="3" rx="0.4" fill="${['#111', '#c9a24a', '#1d6b3a', '#8b1a1a', '#111'][i]}"/><rect x="${71 + i * 4}" y="23.6" width="2" height="0.8" fill="#c0c6d0"/>`).join('')}
        ${pint(59, 0)}${pint(62.4, 1)}${pint(65.8, 2)}${pint(91, 3)}${pint(94.4, 4)}${pint(97.8, 5)}<rect x="56.6" y="26.4" width="46.8" height="0.8" fill="#c9a24a"/>
        <g transform="translate(69.6 4.4)"><g class="pgo" style="--o:50% 0;--pa:vsway 0.14s ease-in-out infinite alternate;--a0:-28deg;--a1:28deg"><line x1="0" y1="0" x2="0" y2="1" stroke="#c9a24a" stroke-width="0.3"/><path d="M-1.2 3.2 q0 -2.4 1.2 -2.4 q1.2 0 1.2 2.4z" fill="#e2c36a"/><circle cx="0" cy="3.4" r="0.35" fill="#7a5a1e"/></g></g>`;
      // The front door: bolted, with the night (and now and then a guard) outside the frosted glass.
      const doorway = `<rect x="23" y="13" width="13.6" height="29" fill="#1d4a2a"/><clipPath id="pbglass"><rect x="25" y="15.4" width="9.6" height="12"/></clipPath><g clip-path="url(#pbglass)"><rect x="25" y="15.4" width="9.6" height="12" fill="#1a2a4a"/><rect class="dn" style="--k:0.17" x="25" y="15.4" width="9.6" height="12" fill="#ffb88a"/>
        <g class="at" style="--at:3"><g class="pgo" style="--pa:vjump 0.16s ease-in-out infinite alternate;--j:-0.8px"><path d="M26.6 28 q0 -6 3.2 -6 q3.2 0 3.2 6z" fill="#0e1420" opacity="0.85"/><circle cx="29.8" cy="20.4" r="1.7" fill="#0e1420" opacity="0.85"/><path d="M27.6 19.8 q2.2 -2.6 4.4 0 l0.6 0.4 h-5.6z" fill="#0e1420"/><rect x="29.4" y="18.2" width="0.8" height="0.6" fill="#c9a24a"/></g></g>
        ${[0, 1, 2, 3, 4].map((i) => `<line x1="25" y1="${17 + i * 2.4}" x2="34.6" y2="${17 + i * 2.4}" stroke="#fff" stroke-width="0.25" opacity="0.2"/>`).join('')}</g><rect x="25" y="15.4" width="9.6" height="12" fill="none" stroke="#c9a24a" stroke-width="0.4"/>
        <rect x="27" y="29.4" width="5.6" height="2.6" fill="#f4efe2" transform="rotate(-4 29.8 30.7)"/>${tx(29.8, 31.4, 'CLOSED', 1.3, '#c8102e', F, 'transform="rotate(-4 29.8 30.7)"')}<rect x="33" y="33" width="3" height="1" rx="0.3" fill="#c9a24a"/><rect x="32.6" y="35.6" width="3.4" height="1" rx="0.3" fill="#c9a24a"/><circle cx="25.6" cy="34" r="0.6" fill="#c9a24a"/><g class="pon">${tx(29.8, 14, 'KNOCK KNOCK', 1.5, '#fff', F, 'class="bk" style="--t:0.3s"')}</g>`;
      const hearth = `<rect x="39.6" y="24" width="15" height="18" fill="#5a5048"/>${[...Array(12)].map((_, i) => `<rect x="${39.8 + (i % 4) * 3.8 + (Math.floor(i / 4) % 2) * 1.2}" y="${24.4 + Math.floor(i / 4) * 2}" width="3" height="1.6" fill="#6a6058"/>`).join('')}<rect x="38.8" y="23" width="16.6" height="1.4" fill="#3a1e10"/><path d="M42.6 42 v-8 a4.5 4.5 0 0 1 9 0 v8z" fill="#15100c"/>
        <g class="poff">${[0, 1, 2].map((i) => `<path class="pu ffast" style="--o:50% 100%;--t:${0.34 + i * 0.09}s;--ft:0.12s;--p0:0.75;--p1:1.2" d="M${44.4 + i * 1.8} 42 q-1 -3 0.9 -5.6 q1.9 2.6 0.9 5.6z" fill="${['#ff7a1e', '#ffb02e', '#ff5a1e'][i]}"/>`).join('')}</g><path d="M43.4 42 h7.4 l-0.8 -1.2 h-5.8z" fill="#3a2412"/><g class="pon"><circle cx="46" cy="41" r="0.5" fill="#ff5a1e"/><circle cx="48.4" cy="41.2" r="0.4" fill="#ff5a1e"/></g>
        <circle cx="47.1" cy="16.6" r="3.8" fill="#3a1e10"/><circle cx="47.1" cy="16.6" r="3.1" fill="#f4efe2"/>${[0, 3, 6, 9].map((h) => `<rect x="46.95" y="13.8" width="0.3" height="0.7" fill="#111" transform="rotate(${h * 30} 47.1 16.6)"/>`).join('')}<g transform="rotate(60 47.1 16.6)"><g class="rt" style="--o:50% 100%;--dr:30deg"><rect x="46.85" y="14.8" width="0.5" height="1.8" fill="#111"/></g></g><rect x="47" y="14" width="0.25" height="2.6" fill="#c8102e"/><circle cx="47.1" cy="16.6" r="0.3" fill="#111"/>
        ${[41, 47, 53].map((x, i) => `<rect x="${x - 1}" y="${21.2 - (i % 2) * 0.6}" width="2" height="${1.8 + (i % 2) * 0.6}" fill="${['#c9a24a', '#8b1a1a', '#2f5a3a'][i]}"/>`).join('')}`;
      const player = (x, c, skin, hat, inst) => `<path d="M${x - 2.6} 39 v-5 q0 -2.4 2.6 -2.4 q2.6 0 2.6 2.4 v5z" fill="${c}"/><circle cx="${x}" cy="29.6" r="1.8" fill="${skin}"/><path d="M${x - 2} 29 q2 -2.8 4 0 l0.9 0.2 v0.5 h-5z" fill="${hat}"/>${inst}<rect x="${x - 2.4}" y="39" width="4.8" height="0.8" fill="#3a1e10"/><path d="M${x - 2} 39.8 v2.2 M${x + 2} 39.8 v2.2" stroke="#3a1e10" stroke-width="0.5"/>`;
      const session = `<g class="ppause">${player(111, '#2f5a3a', '#f3d2b3', '#5a6b8c', `<g transform="translate(113 33)"><ellipse cx="0" cy="0" rx="1.2" ry="1.8" fill="#b8562e" transform="rotate(30)"/><line x1="0.6" y1="-1" x2="2.6" y2="-4.2" stroke="#3a2412" stroke-width="0.4"/><g class="sw ffast" style="--o:0 100%;--t:0.36s;--ft:0.14s;--a0:-16deg;--a1:14deg"><line x1="-2.6" y1="1.4" x2="3.4" y2="-2.6" stroke="#f4efe6" stroke-width="0.25"/></g></g>`)}
        ${player(119.6, '#7a4a2a', '#c68a5a', '#3b3b3b', `<g transform="translate(119.6 35.4)"><circle r="2.6" fill="#efe2c0" stroke="#7a4a2a" stroke-width="0.5"/><g class="sw ffast" style="--o:100% 0;--t:0.2s;--ft:0.09s;--a0:-22deg;--a1:22deg"><line x1="2.4" y1="-2.4" x2="0" y2="0.4" stroke="#3a2412" stroke-width="0.5" stroke-linecap="round"/></g></g>`)}
        ${player(128.4, '#8b1a1a', '#e8b48e', '#c9a24a', `<g transform="translate(128.4 35)"><g class="pu ffast" style="--t:0.5s;--ft:0.2s;--p0:0.8;--p1:1.15;--q0:1"><rect x="-2.6" y="-1.6" width="5.2" height="3.6" fill="#15151c"/>${[-2, -1, 0, 1, 2].map((d) => `<line x1="${d * 0.8}" y1="-1.6" x2="${d * 0.8}" y2="2" stroke="#c8102e" stroke-width="0.3"/>`).join('')}</g><rect x="-3.6" y="-1.8" width="1.2" height="4" fill="#f4efe6"/><rect x="2.4" y="-1.8" width="1.2" height="4" fill="#f4efe6"/></g>`)}
        ${['♪', '♫', '♪', '♫'].map((n, i) => tx(108 + i * 7, 26 - (i % 2) * 2.4, n, 2.6, '#ffe9a8', F, `class="bo" style="--t:${0.7 + i * 0.2}s;--by:-1.6px" opacity="0.8"`)).join('')}</g>`;
      const glass = `<rect x="104" y="5" width="12" height="15" fill="#2a180c"/>${[...Array(12)].map((_, i) => { const cx = 106 + (i % 3) * 4, cy = 7 + Math.floor(i / 3) * 3.6; return `<path class="${i % 4 ? '' : 'tw'}" d="M${cx} ${cy - 1.6} l1.8 1.6 l-1.8 1.6 l-1.8 -1.6z" fill="${['#2f8f4a', '#c8102e', '#ffd23f', '#1d6bd8'][i % 4]}" opacity="0.85"/>`; }).join('')}`;
      const darts = `<circle cx="131" cy="12" r="4.4" fill="#15151c"/>${[3.6, 2.6, 1.6].map((rr, i) => `<circle cx="131" cy="12" r="${rr}" fill="${['#efe2c0', '#1d6b3a', '#efe2c0'][i]}"/>`).join('')}<circle cx="131" cy="12" r="0.7" fill="#c8102e"/>${[[130, 10.4], [132.6, 13], [131.2, 11.8], [128.8, 13.4], [131, 12]].map(([x, y], i) => `<g class="at" style="--at:${i + 1}"><line x1="${x}" y1="${y}" x2="${x + 1.6}" y2="${y - 1.6}" stroke="#c0c6d0" stroke-width="0.3"/><path d="M${x + 1.6} ${y - 1.6} l0.9 -0.2 l-0.2 -0.9z" fill="${i === 4 ? '#ffd23f' : '#c8102e'}"/></g>`).join('')}`;
      const board = `<rect x="118" y="18.4" width="19" height="7.6" fill="#1a1a1a" stroke="#7a4a2a" stroke-width="0.5"/>${tx(127.5, 21, 'LOCK-IN SESSION', 1.5, '#f4efe2', S)}${tx(122.6, 24.6, 'TUNES:', 1.4, '#f4efe2', S)}${[1, 2, 3, 4].map((i) => `<line class="at" style="--at:${i}" x1="${126.6 + i * 1.3}" y1="22.6" x2="${126.6 + i * 1.3}" y2="25" stroke="#f4efe2" stroke-width="0.35"/>`).join('')}<line class="at" style="--at:5" x1="127" y1="25" x2="132.6" y2="22.6" stroke="#f4efe2" stroke-width="0.35"/>`;
      let bunting = '';
      for (let i = 0; i < 18; i += 1) { const t = i / 17, x = 22 + t * 116, y = 1 + 5 * t * (1 - t) * 1.2; bunting += `<path class="sw" style="--o:50% 0;--t:${2 + (i % 3) * 0.4}s;--a0:-6deg;--a1:6deg" d="M${f1(x - 1.4)} ${f1(y)} h2.8 l-1.4 2.6z" fill="${['#1d6b3a', '#f4efe6', '#ff8a2e'][i % 3]}"/>`; }
      return `<rect width="160" height="42" fill="#d9c08a"/>${[...Array(20)].map((_, i) => `<path d="M${i * 8 + 4} 4 q1.4 2 0 4 q-1.4 2 0 4 q1.4 2 0 4 q-1.4 2 0 4" stroke="#c9ae74" stroke-width="0.5" fill="none"/>`).join('')}<rect y="27" width="160" height="15" fill="#1d4a2a"/><rect y="26.6" width="160" height="0.8" fill="#3a1e10"/>${[...Array(14)].map((_, i) => `<rect x="${i * 12 + 1}" y="29" width="10" height="11.6" fill="none" stroke="#143a20" stroke-width="0.4"/>`).join('')}
        ${backbar}${doorway}${hearth}${glass}${darts}${board}${session}<path d="M22 1 q58 7 116 0" stroke="#3a2412" stroke-width="0.2" fill="none"/>${bunting}
        <rect class="pon" width="160" height="42" fill="#fff" fill-opacity="0.3"/>
        ${ground('#3a2a1c', '#5a4028', `${rays(14, '#3a2a1c', 0.45)}${[54, 70, 88].map((y) => `<line x1="0" y1="${y}" x2="160" y2="${y}" stroke="#3a2a1c" stroke-width="0.3" opacity="0.6"/>`).join('')}`)}`;
    },
    vip: { name: 'Nuala the Landlady', line: 'Doors are locked. Nobody leaves till I hear a proper tune.', skin: '#f6dcc6', hair: '#b8452f', clothes: '#1d6b3a' },
    enter(api, p, { end, T }) {
      api.place(p, 30, 46);
      p.el.classList.add('hidden-in');
      api.later(() => { p.el.classList.remove('hidden-in'); api.burst('🔑', 26, 40); api.say(p, 'CLICK.', 1100); }, T);
      api.later(() => api.move(p, 42, 60, { speed: 14, then: 'idle' }), T + 900);
      api.later(() => api.move(p, ...end, { speed: 13, then: 'idle' }), T + 2400);
      return T + 3300;
    },
    kit(api) {
      return {
        yells: ['LAST ORDERS!', 'TIME, PLEASE!', 'AH HERE!', 'BOOO!'],
        cheers: ['SLÁINTE!', '☘️', 'GWAN THE DJ!', 'ONE MORE TUNE!'],
        filler() { api.rain('sham', 44); api.later(() => api.callout('☘️ SLÁINTE! ONE MORE TUNE ☘️', 50, 9, 2600), 400); [28, 50, 72].forEach((x, k) => api.later(() => api.burst('🍻', x, 44), 300 + k * 200)); },
        wreck() { api.later(() => api.callout('🔔 TIME, PLEASE! LIGHTS UP 🔔', 50, 25, 2800), 500); api.sweep('v-white', [{ opacity: 0 }, { opacity: 0.75, offset: 0.1 }, { opacity: 0.25, offset: 0.4 }, { opacity: 0.25, offset: 0.85 }, { opacity: 0 }], 4400); api.later(() => api.burst('🔔', 44, 6), 300); },
      };
    },
  };

  // ---- Marrakech rooftop: sunset over the medina, storks on the wall, and a lantern lit for every round. ----
  V.marrakech = {
    scene: { name: 'Marrakech rooftop', clothes: ['#1d8a8a', '#e8742c', '#f4efe6', '#c8102e', '#ffd23f', '#6a3d8f', '#2a5ad8', '#ff9fc0'], beams: ['#ffb347', '#ff6fa8'], hello: 'Salam, DJ! 🫖' },
    art(r, { ground }) {
      const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 q-0.8 -5 0.4 -10" stroke="#3a2a1a" stroke-width="0.8" fill="none"/><g class="sw" style="--o:50% 100%;--t:${3 + (x % 3) * 0.5}s;--a0:-3deg;--a1:4deg">${[-80, -40, 0, 40, 90, 130].map((a) => `<path d="M0.4 -10 q3 -1.8 5.4 1" stroke="#2f5a3a" stroke-width="0.9" fill="none" transform="rotate(${a} 0.4 -10)"/>`).join('')}</g></g>`;
      let medina = '';
      const mc = ['#d98a6a', '#c8745a', '#e8a07a', '#b8644e', '#d9906e'];
      for (let i = 0; i < 16; i += 1) { const x = 18 + i * 8 + (i % 3), w = 6 + (i * 3) % 5, h = 5 + (i * 7) % 6, y = 33 - h; medina += `<rect x="${x}" y="${y}" width="${w}" height="${h + 2}" fill="${mc[i % 5]}"/><rect x="${x}" y="${y}" width="${w}" height="0.5" fill="#f2c0a0" opacity="0.6"/>${i % 2 ? `<rect x="${x + 1.2}" y="${y + 1.6}" width="1" height="1.6" fill="#5a2a1e"/><rect class="at tw" style="--at:${1 + (i % 5)};--dl:${-i * 0.3}s" x="${x + 1.2}" y="${y + 1.6}" width="1" height="1.6" fill="#ffd27a"/>` : `<path d="M${x + w - 2.4} ${y + 3.4} v-1.4 a0.7 0.7 0 0 1 1.4 0 v1.4z" fill="#5a2a1e"/><path class="at tw" style="--at:${1 + ((i + 2) % 5)}" d="M${x + w - 2.4} ${y + 3.4} v-1.4 a0.7 0.7 0 0 1 1.4 0 v1.4z" fill="#ffd27a"/>`}${i % 4 === 1 ? `<path d="M${x + 1} ${y} a1.4 1.4 0 0 0 2.6 -0.6z" fill="#e8eef4"/>` : ''}`; }
      const minaret = `<rect x="75.6" y="7" width="8.8" height="22" fill="#d9906e"/><rect x="75.6" y="7" width="4" height="22" fill="#e8a07a"/>${[76.2, 78, 79.8, 81.6, 83.4].map((x) => `<rect x="${x}" y="5.8" width="0.9" height="1.4" fill="#d9906e"/>`).join('')}<rect x="75.6" y="9" width="8.8" height="1.6" fill="#1d8a8a" opacity="0.8"/>
        ${[13, 19].map((y) => `<path d="M78.6 ${y + 4} v-2.6 a1.4 1.4 0 0 1 2.8 0 v2.6z" fill="#5a2a1e"/><path class="at tw" style="--at:2" d="M78.6 ${y + 4} v-2.6 a1.4 1.4 0 0 1 2.8 0 v2.6z" fill="#ffd27a"/>`).join('')}<rect x="78" y="2.4" width="4" height="4" fill="#d9906e"/><path d="M78 2.4 a2 2 0 0 1 4 0z" fill="#e8a07a"/><line x1="80" y1="0.4" x2="80" y2="-2.6" stroke="#c9a24a" stroke-width="0.3"/>${[0, 1, 2].map((i) => `<circle cx="80" cy="${0 - i * 0.9}" r="${0.6 - i * 0.14}" fill="#e2c36a"/>`).join('')}`;
      // Storks on the old wall. They leave when it goes badly.
      const storks = `<path d="M118 33 V17 h2 v-1.6 h2 v1.6 h3 v-1.6 h2 v1.6 h2 V33z" fill="#b8644e"/><path d="M119.6 21 l1.6 1 M124 26 l2 -1 M122 30 l1.6 0.6" stroke="#8a4434" stroke-width="0.3"/><path d="M120.4 15.6 q4 -1.6 8 0 l-0.8 1.2 h-6.4z" fill="#5a3a22"/><path d="M121 15.6 l1 -1 M124 15 l0.6 -1.2 M127 15.6 l-0.8 -1" stroke="#5a3a22" stroke-width="0.3"/>
        <g class="pgo" style="--pa:vflyby 2.6s 0.3s ease-in both;--x0:0px;--y0:0px;--x1:60px;--y1:-30px"><g transform="translate(124.4 14.6)"><g class="bo ffast" style="--t:1.6s;--ft:0.14s;--by:-0.5px"><ellipse cx="0" cy="-2.4" rx="1.9" ry="1.2" fill="#f4f4f5"/><path d="M-1.9 -2.4 l-1.4 0.8 l1.6 0.3z" fill="#15151c"/><path d="M1 -3 q1.2 -1.4 1 -3.2" stroke="#f4f4f5" stroke-width="0.7" fill="none"/><circle cx="2" cy="-6.4" r="0.6" fill="#f4f4f5"/><path d="M2.5 -6.4 l2 0.4" stroke="#e8452c" stroke-width="0.35"/><path d="M-0.4 -1.2 v1.6 M0.5 -1.2 v1.6" stroke="#e8452c" stroke-width="0.25"/></g></g></g>
        <g class="poff"><g class="dr" style="--t:17s;--x0:170px;--y0:9px;--x1:-12px;--y1:6px"><ellipse rx="1.6" ry="0.6" fill="#f4f4f5"/><path d="M-1.4 0 l-2 0.3" stroke="#e8452c" stroke-width="0.3"/><path class="sw" style="--o:50% 100%;--t:0.5s;--a0:-30deg;--a1:30deg" d="M-0.6 0 l1 -3 l1.2 2.8z" fill="#15151c"/></g></g>`;
      const swallow = (k) => `<g class="dr" style="--t:${5 + k * 1.7}s;--dl:${-k * 2}s;--x0:${k % 2 ? 165 : -8}px;--y0:${12 + k * 3}px;--x1:${k % 2 ? -8 : 165}px;--y1:${8 + k * 4}px"><path class="bo" style="--t:0.3s;--by:-0.8px" d="M-1.4 -0.6 q1 0.2 1.4 0.8 q0.4 -0.6 1.4 -0.8" stroke="#1a1020" stroke-width="0.35" fill="none"/></g>`;
      const hang = (x, y, k) => `<line x1="${x}" y1="1.6" x2="${x}" y2="${y}" stroke="#3a2412" stroke-width="0.2"/><g class="sw" style="--o:50% 0;--t:${2.6 + k * 0.3}s;--a0:-5deg;--a1:5deg;--dl:${-k * 0.4}s"><path d="M${x - 1.5} ${y + 1.4} l1.5 -1.4 l1.5 1.4 v2.6 l-1.5 1.6 l-1.5 -1.6z" fill="#7a5a1e"/><g class="poff"><g class="at" style="--at:${k}"><path class="tw ffast" style="--t:${1.2 + k * 0.2}s;--ft:0.14s" d="M${x - 1.5} ${y + 1.4} l1.5 -1.4 l1.5 1.4 v2.6 l-1.5 1.6 l-1.5 -1.6z" fill="#ffb347"/><circle cx="${x}" cy="${y + 2.8}" r="3" fill="#ffb347" fill-opacity="0.14"/>${[[-0.7, 2], [0.7, 2], [0, 3], [-0.7, 4], [0.7, 4]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="0.25" fill="#fff6c4"/>`).join('')}</g></g><path d="M${x - 1.5} ${y + 1.4} l1.5 -1.4 l1.5 1.4 v2.6 l-1.5 1.6 l-1.5 -1.6z" fill="none" stroke="#c9a24a" stroke-width="0.25"/></g>`;
      const rug = (x, c1, c2, c3) => `<rect x="${x}" y="33" width="11" height="9" fill="${c1}"/>${[0, 1, 2].map((i) => `<rect x="${x}" y="${34.4 + i * 2.6}" width="11" height="0.8" fill="${c2}"/><path d="M${x + 1} ${35.8 + i * 2.6} l1.5 -0.7 l1.5 0.7 l1.5 -0.7 l1.5 0.7 l1.5 -0.7 l1.5 0.7" stroke="${c3}" stroke-width="0.35" fill="none"/>`).join('')}${[0, 1, 2, 3, 4, 5].map((i) => `<line x1="${x + 0.8 + i * 1.9}" y1="33" x2="${x + 0.8 + i * 1.9}" y2="32.2" stroke="${c2}" stroke-width="0.3"/>`).join('')}`;
      let zellige = '';
      for (let i = 0; i < 40; i += 1) zellige += `<path d="M${i * 4 + 2} 33.6 l1.4 1.2 l-1.4 1.2 l-1.4 -1.2z" fill="${['#1d8a8a', '#ffd23f', '#2a5ad8', '#f4efe6'][i % 4]}"/>`;
      const tea = `<rect x="40" y="38.4" width="13" height="0.9" rx="0.4" fill="#c9a24a"/><path d="M42 39.3 l1.2 2.7 M51 39.3 l-1.2 2.7" stroke="#7a4a2a" stroke-width="0.5"/><g class="sfall" style="--o:50% 100%;--fx:-1px;--fy:0px;--fr:-84deg;--fd:0.4s"><path d="M43.6 38.4 q-1.6 -2.4 0.6 -3.6 h1.6 q2.2 1.2 0.6 3.6z" fill="#c0c6d0"/><path d="M46.6 36.4 q1.6 -1.6 2.4 -1.4" stroke="#c0c6d0" stroke-width="0.5" fill="none"/><path d="M44.2 34.8 q0.8 -1.2 1.6 0z" fill="#c0c6d0"/><circle cx="45" cy="33.9" r="0.3" fill="#c9a24a"/></g>
        ${[0, 1].map((i) => `<path class="bo poff" style="--t:${1.3 + i * 0.4}s;--by:-1.2px" d="M${49.2 + i * 0.6} 33.6 q-0.8 -1 0 -2 q0.8 -1 0 -2" stroke="#fff" stroke-width="0.3" fill="none" opacity="0.5"/>`).join('')}${[48.6, 50.4, 52].map((x) => `<rect x="${x}" y="36.8" width="1" height="1.6" fill="#7ab85a" opacity="0.85"/>`).join('')}`;
      const tagine = (x) => `<ellipse cx="${x}" cy="41" rx="2.6" ry="0.8" fill="#8a3a22"/><path d="M${x - 2.2} 40.6 l1.6 -4 q0.6 -0.8 1.2 0 l1.6 4z" fill="#b8562e"/><circle cx="${x}" cy="36.2" r="0.45" fill="#b8562e"/><path d="M${x - 1.4} 39 h2.8" stroke="#ffd23f" stroke-width="0.25"/>`;
      const argan = `<g transform="translate(60 30)"><path d="M0 0 q-0.6 -3 0.6 -5 M0.2 -3 q2 -1 3.4 -2.4 M0.2 -2.4 q-2 -1 -3 -2.6" stroke="#5a3a22" stroke-width="0.7" fill="none"/><ellipse cx="0.4" cy="-6" rx="4.6" ry="2.4" fill="#4a6a34"/><ellipse cx="-2.6" cy="-4.8" rx="2.4" ry="1.4" fill="#567a3c"/><ellipse cx="3.4" cy="-4.8" rx="2.4" ry="1.4" fill="#567a3c"/>
        ${[[-2.6, -6.6, 0], [2.4, -7.4, 0], [0, -8.6, 4]].map(([x, y, a], i) => `<g class="${a ? 'at' : ''}" style="--at:${a}"><g class="bo" style="--t:${1.2 + i * 0.3}s;--by:-0.3px"><ellipse cx="${x}" cy="${y}" rx="1" ry="0.6" fill="#f4efe6"/><circle cx="${x + 0.9}" cy="${y - 0.5}" r="0.4" fill="#f4efe6"/><path d="M${x - 0.5} ${y + 0.4} v0.6 M${x + 0.5} ${y + 0.4} v0.6" stroke="#3a2412" stroke-width="0.2"/></g></g>`).join('')}</g>`;
      const square = `<g class="at" style="--at:3">${[...Array(10)].map((_, i) => `<circle class="tw" style="--dl:${-i * 0.2}s" cx="${92 + i * 2.2}" cy="${31.4 + (i % 2) * 0.6}" r="0.4" fill="#ffd27a"/>`).join('')}${[0, 1, 2].map((i) => `<path class="bo" style="--t:${2 + i * 0.5}s;--by:-1.4px;--bx:1px" d="M${95 + i * 6} 30.6 q-1 -2 0.4 -4" stroke="#f4efe6" stroke-width="0.6" fill="none" opacity="0.35"/>`).join('')}</g>`;
      const cat = `<g class="dr" style="--t:38s;--x0:20px;--y0:33px;--x1:142px;--y1:33px"><g class="bo" style="--t:0.3s;--by:-0.2px"><ellipse cx="0" cy="-0.9" rx="1.6" ry="0.7" fill="#2a1a14"/><circle cx="1.6" cy="-1.4" r="0.6" fill="#2a1a14"/><path d="M1.2 -1.8 l0.2 -0.6 l0.3 0.5 M1.8 -1.9 l0.3 -0.5 l0.2 0.6" stroke="#2a1a14" stroke-width="0.25"/><path d="M-1.4 -1 q-1 -0.6 -0.8 -2.2" stroke="#2a1a14" stroke-width="0.35" fill="none"/><path d="M-1 -0.3 v0.6 M0.8 -0.3 v0.6" stroke="#2a1a14" stroke-width="0.3"/></g></g>`;
      return `<defs>${grad('mksky', [[0, '#6a4a9a'], [0.5, '#ff8a6a'], [1, '#ffd08a']])}</defs><rect width="160" height="42" fill="url(#mksky)"/><circle class="up" style="--k:0.34" cx="100" cy="27" r="5" fill="#fff0b8"/><rect class="dn" style="--k:0.17" width="160" height="42" fill="#12103a"/>${nstars(r, 36, 20, 2)}
        <g class="at" style="--at:3"><path d="M134 5 a3.4 3.4 0 1 0 2.4 5.8 a2.8 2.8 0 1 1 -2.4 -5.8z" fill="#fff6c8"/></g>
        <path d="M0 30 l12 -8 l8 4 l12 -9 l10 7 l10 -5 l14 8 l16 -9 l12 7 l10 -6 l14 8 l12 -6 l12 6 l8 -3 V34 H0z" fill="#8a6a9a" opacity="0.75"/><path d="M32 17 l-4 3 l4 -0.8 l3 1.8 l2 -1.2z M82 18 l-5 3 l5 -1 l3 2 l3 -1.4z M118 19 l-4 2.6 l4 -0.8 l2.4 1.4z" fill="#f4e8f0" opacity="0.8"/>
        ${swallow(0)}${swallow(1)}${swallow(2)}${palm(26, 33, 1)}${palm(68, 33, 0.8)}${palm(108, 33, 1.1)}${palm(136, 33, 0.9)}${minaret}${medina}${square}${argan}${storks}
        <rect y="32.6" width="160" height="9.4" fill="#e8a890"/><rect y="32.6" width="160" height="0.6" fill="#f6c8b0"/>${zellige}<rect y="36" width="160" height="0.3" fill="#c88a70"/>${cat}${rug(24, '#a02a22', '#ffd23f', '#f4efe6')}${rug(122, '#1d5a8a', '#f4efe6', '#e8742c')}${tea}${tagine(108)}${tagine(114)}
        <rect x="56" y="34" width="1.2" height="8" fill="#b8562e"/><ellipse cx="56.6" cy="33" rx="2.4" ry="2.6" fill="#2f6a3a"/>${[[55.6, 32], [57.6, 33.4], [56.4, 34.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.5" fill="#ff9f1c"/>`).join('')}
        <rect x="22" y="0" width="1.4" height="34" fill="#7a4a2a"/><rect x="136.6" y="0" width="1.4" height="34" fill="#7a4a2a"/><rect x="20" y="0.6" width="120" height="1.2" fill="#7a4a2a"/>${[...Array(10)].map((_, i) => `<circle cx="${135.6 - (i % 3) * 0.9}" cy="${3 + i * 2.6}" r="0.8" fill="${i % 2 ? '#e84a9a' : '#c82a7a'}"/>`).join('')}
        ${hang(34, 5, 1)}${hang(50, 8, 2)}${hang(66, 5.6, 3)}${hang(94, 5.6, 4)}${hang(110, 8, 5)}${hang(126, 5, 0)}
        ${ground('#c8a078', '#ead6b4', `${checker('#1d8a8a', 12, 6, 0.3)}${[...Array(12)].map(() => `<path d="M${f1(r() * 160)} ${f1(48 + r() * 48)} l1 1 l-1 1 l-1 -1z" fill="#e8742c" opacity="0.6"/>`).join('')}`)}`;
    },
    vip: { name: 'Madame Zahra', line: 'Three glasses of tea, then one perfect song.', skin: '#c68a5a', hair: '#151515', clothes: '#1d8a8a' },
    enter(api, p, { end, T }) {
      api.place(p, 110, 70);
      api.later(() => { api.move(p, 64, 58, { speed: 17, then: 'idle' }); api.rain('petal', 24); }, T);
      [0, 1, 2].forEach((k) => api.later(() => api.burst('🍵', 92 - k * 12, 62 - k * 3), T + 500 + k * 450));
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2500);
      return T + 3300;
    },
    kit(api) {
      const goat = '<svg viewBox="0 0 40 30"><ellipse cx="18" cy="15" rx="12" ry="7" fill="#f4efe6"/><path d="M28 12 l6 -6 l4 1 l1 5 l-5 3z" fill="#f4efe6"/><path d="M33 6 q-1 -5 -5 -5 M36 6 q1 -4 -2 -6" stroke="#8a7a5a" stroke-width="1.4" fill="none"/><circle cx="36" cy="9" r="0.9" fill="#111"/><path d="M38 13 q1 3 -1 5" stroke="#f4efe6" stroke-width="1.4" fill="none"/><path d="M10 20 v9 M15 21 v9 M22 21 v9 M27 20 v9" stroke="#f4efe6" stroke-width="2.2"/><path d="M39 11 q6 2 4 8 q-3 4 -8 2" stroke="#15151c" stroke-width="1.2" fill="none"/><path d="M6 13 l-4 -3" stroke="#f4efe6" stroke-width="1.6"/></svg>';
      return {
        yells: ['SAFI!', 'BARAKA!', 'BOOO!', 'THE GOAT PLAYS BETTER!'],
        cheers: ['YALLAH!', '🫖', 'ZWINA!', 'ANOTHER GLASS!'],
        filler() { api.rain('petal', 46); api.fireworks(4); api.later(() => api.callout('✨ YALLAH! THE WHOLE MEDINA IS DANCING ✨', 50, 9, 2600), 400); },
        wreck() { api.later(() => api.callout('🐐 A GOAT ATE THE AUX CABLE 🐐', 50, 25, 2800), 500); api.across('goatr', goat, 66, 3000, { delay: 500 }); api.later(() => api.burst('🔌', 52, 44), 900); },
      };
    },
  };
})();
