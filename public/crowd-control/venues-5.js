// Venues: balloon valley at dawn (hot-air balloons over the desert), grand prix night race, mountaintop observatory.
(function () {
  'use strict';
  const { V, F, M, S, tx, grad, f1, rnd, nstars, bulbs, perRound, ride, stageFx, checker, cloud, rise } = window.CCV;

  // ---- Balloon valley at dawn: eleven hot-air balloons over red-rock desert, lifting off as the sun comes up. ----
  V.balloons = {
    scene: { name: 'Balloon valley at dawn', clothes: ['#ff6f61', '#ffd166', '#06d6a0', '#f4efe6', '#7d5ba6', '#2ee6ff', '#ff9f1c', '#e85d9a'], beams: ['#ffd9a0', '#ff9fc0'], hello: 'Up, up and away, DJ! 🎈' },
    art(r, { ground }) {
      const ENV = 'M0 -6 C4.6 -6 6.2 -3 6.2 -0.6 C6.2 2.6 2.6 4.8 1.3 7 h-2.6 C-2.6 4.8 -6.2 2.6 -6.2 -0.6 C-6.2 -3 -4.6 -6 0 -6z';
      const P = {
        stripes: (c) => [...Array(7)].map((_, i) => `<path d="M0 -6.4 Q${(i - 3.5) * 3.9} 0 ${(i - 3.5) * 0.7} 7.4 L${(i - 2.5) * 0.7} 7.4 Q${(i - 2.5) * 3.9} 0 0 -6.4z" fill="${c[i % c.length]}"/>`).join(''),
        bands: (c) => [...Array(7)].map((_, i) => `<rect x="-7" y="${-6.4 + i * 2}" width="14" height="2.1" fill="${c[i % c.length]}"/>`).join(''),
        zig: (c) => `<rect x="-7" y="-7" width="14" height="15" fill="${c[0]}"/>${[-3, 0.4].map((y, k) => `<path d="M-7 ${y} l2.4 -2 l2.3 2 l2.3 -2 l2.3 2 l2.3 -2 l2.4 2 v1.8 l-2.4 -2 l-2.3 2 l-2.3 -2 l-2.3 2 l-2.3 -2 l-2.4 2z" fill="${c[1 + (k % 2)]}"/>`).join('')}<rect x="-7" y="3.4" width="14" height="1" fill="${c[1]}"/>`,
        check: (c) => { let s = `<rect x="-7" y="-7" width="14" height="15" fill="${c[0]}"/>`; for (let j = 0; j < 7; j += 1) for (let i = 0; i < 7; i += 1) if ((i + j) % 2) s += `<rect x="${-7 + i * 2}" y="${-7 + j * 2}" width="2" height="2" fill="${c[1]}"/>`; return s; },
        star: (c) => `<rect x="-7" y="-7" width="14" height="15" fill="${c[0]}"/><rect x="-7" y="2.6" width="14" height="1.4" fill="${c[1]}"/><path d="M0 -4.6 l1 2.4 l2.6 0.2 l-2 1.7 l0.7 2.5 l-2.3 -1.4 l-2.3 1.4 l0.7 -2.5 l-2 -1.7 l2.6 -0.2z" fill="${c[1]}"/>`,
        diag: (c) => `<g transform="rotate(34)">${[...Array(9)].map((_, i) => `<rect x="${-9 + i * 2}" y="-10" width="2.05" height="20" fill="${c[i % c.length]}"/>`).join('')}</g>`,
        sun: (c) => `<rect x="-7" y="-7" width="14" height="15" fill="${c[0]}"/>${[...Array(12)].map((_, i) => (i % 2 ? '' : `<path d="M0 -0.6 L${f1(Math.cos((i / 12) * 6.283) * 10)} ${f1(-0.6 + Math.sin((i / 12) * 6.283) * 10)} L${f1(Math.cos(((i + 1) / 12) * 6.283) * 10)} ${f1(-0.6 + Math.sin(((i + 1) / 12) * 6.283) * 10)}z" fill="${c[1]}"/>`)).join('')}<circle cx="0" cy="-0.6" r="2" fill="${c[2]}"/>`,
        harl: (c) => { let s = `<rect x="-7" y="-7" width="14" height="15" fill="${c[0]}"/>`; for (let j = 0; j < 5; j += 1) for (let i = 0; i < 5; i += 1) s += `<path d="M${-6 + i * 3 + (j % 2) * 1.5} ${-6 + j * 3} l1.5 1.5 l-1.5 1.5 l-1.5 -1.5z" fill="${c[1 + ((i + j) % 2)]}"/>`; return s; },
        halves: (c) => `<rect x="-7" y="-7" width="7" height="15" fill="${c[0]}"/><rect x="0" y="-7" width="7" height="15" fill="${c[1]}"/><rect x="-7" y="-1.4" width="14" height="1.8" fill="${c[2]}"/>`,
        heart: (c) => `<rect x="-7" y="-7" width="14" height="15" fill="${c[0]}"/><path d="M0 2 q-4.4 -3 -3.4 -5.4 q1.4 -2 3.4 0.2 q2 -2.2 3.4 -0.2 q1 2.4 -3.4 5.4z" fill="${c[1]}"/>`,
        record: () => `<rect x="-7" y="-7" width="14" height="15" fill="#15151c"/>${[5, 4, 3].map((rr) => `<circle cx="0" cy="-0.6" r="${rr}" fill="none" stroke="#3a3a44" stroke-width="0.3"/>`).join('')}<circle cx="0" cy="-0.6" r="2.2" fill="#c8102e"/><circle cx="0" cy="-0.6" r="0.5" fill="#f4efe6"/>`,
      };
      let n = 0;
      const balloon = (x, y, s, art, { dy = -0.8, at = 0, t = 3, fall = '', lift = true } = {}) => { n += 1; const inner = `<clipPath id="bl${n}"><path d="${ENV}"/></clipPath><g clip-path="url(#bl${n})">${art}<path d="M-6.4 -7 h3.6 q-2 7 0.6 15 h-4.2z" fill="#000" fill-opacity="0.12"/><path d="M2 -6 q3 2 3.4 6" stroke="#fff" stroke-width="0.6" fill="none" opacity="0.25"/><g class="fon"><rect class="tw" style="--t:0.24s" x="-7" y="-2" width="14" height="10" fill="#ffe14a" fill-opacity="0.4"/></g></g>
        <path d="M-1.3 7 l0.3 2 M1.3 7 l-0.3 2 M0 7 v2" stroke="#3a2412" stroke-width="0.18"/><rect x="-1.1" y="9" width="2.2" height="1.6" rx="0.3" fill="#8a5a2a"/><path d="M-1.1 9.6 h2.2" stroke="#6a3f1a" stroke-width="0.2"/><circle cx="-0.4" cy="8.8" r="0.35" fill="#3a2412"/><circle cx="0.5" cy="8.8" r="0.35" fill="#3a2412"/>
        <path class="tw" style="--t:${(0.3 + (n % 4) * 0.1).toFixed(1)}s;--dl:${-n * 0.2}s" d="M-0.35 8.2 q0.35 -1.4 0.35 -1.8 q0 0.4 0.35 1.8z" fill="#ffb02e"/><g class="fon"><path d="M-0.9 8.4 q0.9 -4.4 0.9 -5.4 q0 1 0.9 5.4z" fill="#ffe14a"/></g>`;
        return `<g class="${at ? 'at' : ''}" style="--at:${at}"><g class="mv" style="--dy:${dy}px"><g transform="translate(${x} ${y}) scale(${s})"><g class="bo${lift ? ' fgo' : ''}" style="--t:${t}s;--dl:${-n * 0.6}s;--by:-0.7px;--fa:vjump 0.36s ease-in-out infinite alternate;--j:-1.4px">${fall ? `<g class="sfall" style="${fall}">${inner}</g>` : inner}</g></g></g></g>`; };
      const butte = (x, w, h, c, c2) => `<path d="M${x - w * 0.9} 34 l${w * 0.34} -${h * 0.4} l${w * 0.1} -${h * 0.1} v-${h * 0.5} h${w * 0.92} v${h * 0.5} l${w * 0.1} ${h * 0.1} l${w * 0.34} ${h * 0.4}z" fill="${c}"/><path d="M${x - w * 0.46} ${34 - h} h${w * 0.3} v${h * 0.5} l-${w * 0.1} ${h * 0.1} l-${w * 0.3} ${h * 0.4} h-${w * 0.2} l${w * 0.3} -${h * 0.4} l${w * 0.1} -${h * 0.1}z" fill="${c2}"/>${[0.2, 0.5, 0.8].map((t) => `<line x1="${f1(x - w * 0.46 + w * 0.92 * t)}" y1="${f1(34 - h + 0.4)}" x2="${f1(x - w * 0.46 + w * 0.92 * t)}" y2="${f1(34 - h * 0.52)}" stroke="#000" stroke-width="0.2" opacity="0.15"/>`).join('')}`;
      const cactus = (x, y, s, k) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-0.8" y="-8" width="1.6" height="8" rx="0.8" fill="#2f6a3a"/><path d="M-0.8 -3.4 h-1.8 v-2.6 M0.8 -4.6 h${k ? 2.2 : 1.6} v-${k ? 2 : 3}" stroke="#2f6a3a" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M0 -8 v8" stroke="#1f4a28" stroke-width="0.2"/>${k ? '<circle cx="0" cy="-8.2" r="0.5" fill="#ff8fb8"/>' : ''}</g>`;
      const truck = `<g transform="translate(40 37)"><path d="M-7 0 v-2.6 h5 l1 -2 h4 l1 2 h3 v2.6z" fill="#e8742c"/><path d="M-0.6 -2.8 l0.8 -1.5 h2.8 l0.8 1.5z" fill="#bfe6ff"/><circle cx="-4.4" cy="0.2" r="1.2" fill="#15151c"/><circle cx="4.4" cy="0.2" r="1.2" fill="#15151c"/><rect x="-7" y="-3.6" width="4.6" height="1" fill="#8a5a2a"/><circle class="tw" cx="6.8" cy="-1.6" r="0.4" fill="#fff6c4"/></g>`;
      const crew = (x, c) => `<circle cx="${x}" cy="35.4" r="0.7" fill="#e8b48e"/><path d="M${x - 0.8} 38.4 v-1.6 q0 -0.9 0.8 -0.9 q0.8 0 0.8 0.9 v1.6z" fill="${c}"/><path class="sw" style="--o:0 100%;--t:0.6s;--a0:-20deg;--a1:30deg" d="M${x + 0.6} 36.6 l1 -1.6" stroke="${c}" stroke-width="0.4" stroke-linecap="round"/>`;
      // One more balloon, still on the ground: it stands up a little more each round.
      const inflating = `<g transform="translate(122 36)"><g class="rt" style="--o:50% 50%;--dr:15deg"><rect x="-15" y="-15" width="30" height="30" fill="none"/><g transform="rotate(-75)"><g transform="translate(0 -9) scale(0.84)"><clipPath id="blinf"><path d="${ENV}"/></clipPath><g clip-path="url(#blinf)">${P.stripes(['#06d6a0', '#f4efe6', '#118ab2'])}<path d="M-6.4 -7 h3.6 q-2 7 0.6 15 h-4.2z" fill="#000" fill-opacity="0.12"/></g><path d="M-1.3 7 l0.3 2 M1.3 7 l-0.3 2" stroke="#3a2412" stroke-width="0.18"/><rect x="-1.1" y="9" width="2.2" height="1.6" rx="0.3" fill="#8a5a2a"/><path class="tw" style="--t:0.3s" d="M-0.5 8.2 q0.5 -2.4 0.5 -2.8 q0 0.4 0.5 2.8z" fill="#ffb02e"/></g></g></g></g>`;
      const sign = `<rect x="23" y="27" width="13" height="6.4" rx="0.5" fill="#f4efe2" stroke="#8a5a2a" stroke-width="0.4"/><rect x="25" y="33.4" width="0.7" height="4" fill="#8a5a2a"/><rect x="33.4" y="33.4" width="0.7" height="4" fill="#8a5a2a"/>${tx(29.5, 29.4, 'DAWN PATROL', 1.3, '#8a3a1e')}${tx(27.2, 32.2, 'ALOFT:', 1.5, '#3a2412')}${perRound(33, 32.4, ['6', '7', '8', '9', '10', '11'], 2, '#c8102e', F)}`;
      const runner = `<g class="zm" style="--t:9s;--dl:-3s;--x0:-10px;--y0:35.4px;--x1:170px;--y1:35.4px"><g class="bo" style="--t:0.12s;--by:-0.3px"><ellipse cx="0" cy="-1.2" rx="1.6" ry="0.7" fill="#5a4a3a"/><path d="M1.4 -1.4 l1.6 -0.9 l1.4 0.3" stroke="#5a4a3a" stroke-width="0.5" fill="none"/><path d="M-1.4 -1.4 l-2.4 -0.8" stroke="#5a4a3a" stroke-width="0.5"/><path d="M-0.2 -0.6 l-0.8 1 M0.4 -0.6 l0.8 1" stroke="#5a4a3a" stroke-width="0.3"/><path d="M2.4 -2.4 l0.6 -0.8" stroke="#5a4a3a" stroke-width="0.4"/></g><path d="M-9 -0.4 h5 M-12 -1.4 h4" stroke="#e8c88a" stroke-width="0.3" opacity="0.7"/></g>`;
      let tracks = '';
      for (let i = 0; i < 16; i += 1) tracks += `<ellipse cx="${f1(r() * 160)}" cy="${f1(46 + r() * 52)}" rx="${f1(0.6 + r() * 1.2)}" ry="0.4" fill="#a86a34" opacity="0.6"/>`;
      return `<defs>${grad('bvsky', [[0, '#2a3a8a'], [0.45, '#c86aa8'], [0.78, '#ff9f5a'], [1, '#ffe08a']])}</defs><rect width="160" height="42" fill="url(#bvsky)"/><rect class="up" style="--k:0.2" width="160" height="42" fill="#141a4a" fill-opacity="0.62"/><g class="up" style="--k:0.25">${nstars(r, 30, 16)}</g>
        <g class="mv" style="--dy:-2.2px"><circle cx="104" cy="33" r="8" fill="#fff0b8" fill-opacity="0.25"/><circle cx="104" cy="33" r="4.6" fill="#fff6d8"/></g>
        ${balloon(50, 6, 0.42, P.bands(['#ffd166', '#ef476f', '#ffd166', '#118ab2']), { dy: -0.4, t: 4 })}${balloon(96, 4.6, 0.36, P.check(['#f4efe6', '#7d5ba6']), { dy: -0.3, t: 4.4 })}${balloon(130, 8, 0.46, P.halves(['#06d6a0', '#ffd166', '#f4efe6']), { dy: -0.5, t: 3.6 })}
        <path d="M0 34 q20 -5 40 -3 q30 -4 50 0 q30 -4 70 1 V36 H0z" fill="#9a4a6a" opacity="0.7"/>${butte(34, 13, 12, '#8a3a4a', '#a84a54')}${butte(132, 11, 15, '#8a3a4a', '#a84a54')}${butte(86, 6, 9, '#7a3448', '#96424e')}
        ${balloon(72, 12, 0.62, P.sun(['#ef476f', '#ffd166', '#f4efe6']), { dy: -1, t: 3.4 })}${balloon(112, 14, 0.7, P.harl(['#118ab2', '#f4efe6', '#ffd166']), { dy: -1.4, t: 3 })}${balloon(26, 13, 0.6, P.heart(['#ff6fa8', '#f4efe6']), { dy: -1.2, t: 3.2 })}
        ${balloon(88, 22, 0.56, P.diag(['#ff9f1c', '#f4efe6', '#2ec4b6']), { dy: -2.6, at: 1, t: 2.8 })}${balloon(138, 26, 0.7, P.zig(['#7d5ba6', '#ffd166', '#06d6a0']), { dy: -2.8, at: 2, t: 3 })}${balloon(64, 27, 0.6, P.star(['#1d3b9a', '#f4efe6']), { dy: -3, at: 3, t: 2.6 })}
        <path d="M0 36 q30 -4 60 -2.4 q40 -3 100 1.4 V42 H0z" fill="#c8643a"/>${butte(14, 12, 9, '#a84a34', '#c05a3c')}${butte(152, 12, 8, '#a84a34', '#c05a3c')}
        ${cactus(58, 36, 0.8, 0)}${cactus(106, 36.4, 0.9, 1)}${cactus(22.6, 40, 1.1, 1)}${cactus(137, 40, 1.2, 0)}
        ${balloon(41, 17, 1.25, P.stripes(['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#7d5ba6', '#ff9f1c', '#f4efe6']), { dy: -1.6, t: 3.6, fall: '--o:50% 100%;--fx:6px;--fy:13px;--fr:74deg;--fd:0.5s' })}${balloon(118, 16, 1.1, P.record(), { dy: -1.8, t: 3.2 })}
        ${sign}${truck}${crew(49, '#f4efe6')}${crew(52, '#ffd166')}${inflating}${crew(112, '#06d6a0')}${runner}
        <g class="son">${tx(52, 30, 'pfffft', 2, '#fff', F, 'transform="rotate(-12 52 30)"')}</g>
        ${ground('#c88a4a', '#e2aa62', `${tracks}<path d="M30 42 q16 26 8 58 M38 42 q16 26 8 58" stroke="#a86a34" stroke-width="0.5" fill="none" opacity="0.5"/>${[...Array(8)].map(() => `<path d="M${f1(r() * 160)} ${f1(50 + r() * 46)} q0.6 -1.6 0.2 -2.8 m1 2.8 q0.8 -1.2 1 -2.2" stroke="#7a8a4a" stroke-width="0.35" fill="none"/>`).join('')}`)}`;
    },
    vip: { name: 'Sky Captain Juniper', line: 'Up at 4 a.m. for this. Take me higher.', skin: '#a86b43', hair: '#151515', clothes: '#118ab2' },
    enter(api, p, { end, T }) {
      api.place(p, 34, -22);
      ride(api, p, '<svg viewBox="0 0 40 62"><path d="M20 2 C34 2 39 12 39 20 C39 30 28 37 24 44 h-8 C12 37 1 30 1 20 C1 12 6 2 20 2z" fill="#ffd166"/><path d="M20 2 C26 2 30 12 30 20 C30 30 24 37 22 44 h-4 C16 37 10 30 10 20 C10 12 14 2 20 2z" fill="#ef476f"/><path d="M20 2 C22 2 23 12 23 20 C23 30 21 37 20.6 44 h-1.2 C19 37 17 30 17 20 C17 12 18 2 20 2z" fill="#118ab2"/><path d="M16 44 l-2 8 M24 44 l2 8" stroke="#3a2412" stroke-width="0.8"/><rect x="12" y="52" width="16" height="9" rx="1.4" fill="#8a5a2a"/><path d="M12 55 h16 M12 58 h16 M16 52 v9 M20 52 v9 M24 52 v9" stroke="#6a3f1a" stroke-width="0.5"/></svg>', T + 3000, { w: '8.4cqw', under: false });
      api.later(() => { api.move(p, 50, 56, { speed: 15, then: 'idle' }); api.burst('🔥', 34, 4); }, T);
      api.later(() => api.burst('💨', 50, 60), T + 2600);
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2900);
      return T + 3500;
    },
    kit(api) {
      return {
        yells: ['POP IT!', 'HOT AIR!', 'BOOO!', 'COMING DOWN FAST!'],
        cheers: ['HIGHER!', '🎈', 'WHAT A VIEW!', 'UP UP UP!'],
        filler() { rise(api, 'balp', 26, 3000); api.later(() => api.callout('🔥 MASS ASCENSION! EVERY BURNER ON 🔥', 50, 9, 2600), 400); },
        wreck() { api.later(() => api.callout('🌵 PFFFFT. ONE BALLOON, MEET ONE CACTUS 🌵', 50, 25, 2800), 500); api.later(() => { api.burst('💨', 28, 28); api.burst('💥', 34, 34); }, 900); },
      };
    },
  };

  // ---- Grand prix night race: cars scream past behind the booth, the lap count climbs, and you move up the order. ----
  V.grandprix = {
    scene: { name: 'Grand prix night race', clothes: ['#c8102e', '#ff8a1e', '#00a19a', '#1d2b53', '#c0c6d0', '#0a6a3a', '#f4efe6', '#111'], beams: ['#fff', '#ff3b3b'], hello: 'Lights out, DJ! 🏁' },
    art(r, { ground }) {
      const car = (c, c2) => `<path d="M-5 -0.9 l1.2 -1.1 h2.8 l1 -1 h1.8 l0.9 1 l3.4 0.5 l0.9 0.6 v0.4 h-12z" fill="${c}"/><rect x="-6" y="-3.3" width="1.8" height="0.5" fill="${c2}"/><rect x="-5.4" y="-3" width="0.45" height="2.2" fill="${c2}"/><rect x="5.2" y="-0.9" width="1.9" height="0.45" fill="${c2}"/><path d="M-0.2 -2.9 q1 -1 2 0" stroke="#111" stroke-width="0.3" fill="none"/><circle cx="0.7" cy="-2.5" r="0.55" fill="#ffd23f"/><circle cx="-3.2" cy="-0.5" r="1.15" fill="#111"/><circle cx="-3.2" cy="-0.5" r="0.4" fill="${c2}"/><circle cx="3.7" cy="-0.5" r="1.15" fill="#111"/><circle cx="3.7" cy="-0.5" r="0.4" fill="${c2}"/>`;
      const streak = '<rect x="-13" y="-2" width="7" height="0.3" fill="#fff" opacity="0.4"/><rect x="-11" y="-1" width="5" height="0.25" fill="#fff" opacity="0.3"/>';
      const livery = [['#c8102e', '#ffd23f'], ['#ff8a1e', '#1d2b53'], ['#00a19a', '#c0c6d0'], ['#1d3b9a', '#c8102e'], ['#0a6a3a', '#ffd23f'], ['#f4f4f5', '#c8102e'], ['#ff6fa8', '#1d6bd8'], ['#ffd23f', '#111'], ['#7a4ad8', '#f4f4f5'], ['#111', '#00a19a']];
      const field = livery.map(([c, c2], i) => `<g class="zm ffast" style="--t:${(2.7 + (i % 4) * 0.35).toFixed(2)}s;--ft:1s;--dl:${(-i * 0.61).toFixed(2)}s;--x0:-26px;--y0:${i % 2 ? 29.3 : 24.6}px;--x1:190px;--y1:${i % 2 ? 29.3 : 24.6}px"><g transform="scale(${i % 2 ? 1.7 : 1.45})">${streak}${car(c, c2)}</g></g>`).join('');
      let stand = '';
      const sc = ['#c8102e', '#ff8a1e', '#00a19a', '#f4efe6', '#1d3b9a', '#ffd23f', '#0a6a3a', '#e8b48e'];
      for (let j = 0; j < 3; j += 1) for (let i = 0; i < 58; i += 1) stand += `<rect x="${22 + i * 2}" y="${12.5 + j * 1.5}" width="1.4" height="1.1" rx="0.5" fill="${sc[Math.floor(r() * 8)]}"/>`;
      for (let i = 0; i < 9; i += 1) stand += `<circle class="bk" style="--t:${(1.7 + r() * 3).toFixed(1)}s;--dl:${(-r() * 3).toFixed(1)}s" cx="${f1(24 + r() * 112)}" cy="${f1(13 + r() * 3.6)}" r="0.5" fill="#fff"/>`;
      const flags = [30, 48, 112, 130].map((x, i) => `<line x1="${x}" y1="12" x2="${x}" y2="7.6" stroke="#8a94a2" stroke-width="0.25"/><path class="sw ffast" style="--o:0 50%;--t:${0.7 + i * 0.1}s;--ft:0.2s;--a0:-10deg;--a1:12deg" d="M${x} 7.6 h3.6 l-0.8 1 l0.8 1 h-3.6z" fill="${['#c8102e', '#ff8a1e', '#00a19a', '#1d3b9a'][i]}"/>`).join('');
      let city = '';
      for (let i = 0; i < 20; i += 1) { const x = 16 + i * 6.6, h = 4 + ((i * 7) % 6); city += `<rect x="${f1(x)}" y="${11 - h}" width="5.8" height="${h + 1}" fill="${i % 2 ? '#161c3a' : '#1c2448'}"/>${[0, 1].map((k) => `<rect class="${(i + k) % 4 ? '' : 'tw'}" x="${f1(x + 1 + k * 2.4)}" y="${12 - h + 0.6}" width="1" height="0.7" fill="#ffe9a8" opacity="0.8"/>`).join('')}`; }
      const wheel = `<g class="sp" style="--t:44s"><circle cx="36" cy="6" r="6.4" fill="none" stroke="#5a6aa8" stroke-width="0.4"/>${[0, 45, 90, 135].map((a) => `<line x1="29.6" y1="6" x2="42.4" y2="6" stroke="#5a6aa8" stroke-width="0.2" transform="rotate(${a} 36 6)"/>`).join('')}${[...Array(8)].map((_, i) => `<circle class="tw" style="--dl:${-i * 0.2}s" cx="${f1(36 + Math.cos((i / 8) * 6.283) * 6.4)}" cy="${f1(6 + Math.sin((i / 8) * 6.283) * 6.4)}" r="0.7" fill="${['#ff3b5c', '#ffd23f', '#2ee6ff', '#a3e635'][i % 4]}"/>`).join('')}</g><path d="M36 6 l-3 6.4 M36 6 l3 6.4" stroke="#5a6aa8" stroke-width="0.4"/>`;
      const flood = (x) => `<rect x="${x - 0.3}" y="1" width="0.6" height="11" fill="#5a6470"/><rect x="${x - 2.4}" y="0.4" width="4.8" height="2" rx="0.3" fill="#2a2a30"/>${[0, 1, 2].map((i) => `<circle class="${i === 1 ? 'tw' : ''}" cx="${x - 1.5 + i * 1.5}" cy="1.4" r="0.6" fill="#fff"/>`).join('')}<polygon points="${x - 2},2.4 ${x + 2},2.4 ${x + 14},30 ${x - 14},30" fill="#fff" fill-opacity="0.05"/>`;
      // The big screen behind the booth: the lap count, and who's leading.
      const screen = `<rect x="60" y="1" width="40" height="11.4" rx="0.8" fill="#0a0c14" stroke="#5a6470" stroke-width="0.5"/><g class="foff poff">${perRound(80, 5, ['LAP 1 / 58', 'LAP 12 / 58', 'LAP 24 / 58', 'LAP 36 / 58', 'LAP 47 / 58', 'FINAL LAP'], 3, '#fff', F)}${tx(70, 9, 'DJ', 2.4, '#ffd23f')}${perRound(81, 9, ['P6', 'P5', 'P4', 'P3', 'P2', 'P1'], 2.6, '#7dff9a', F)}${perRound(92, 9, ['+9.4', '+6.1', '+3.8', '+1.2', '+0.3', 'LEADS'], 1.8, '#c0c6d0')}</g>
        <g class="fon"><rect x="60.6" y="1.6" width="38.8" height="10.2" fill="#8a2be2"/>${tx(80, 6, 'FASTEST LAP', 3.2, '#fff', F, 'class="bk" style="--t:0.3s"')}${tx(80, 10, '1:18.887', 2.6, '#ffd23f', M)}</g><g class="pon"><rect x="60.6" y="1.6" width="38.8" height="10.2" fill="#c8102e"/>${tx(80, 8.6, 'RED FLAG', 5, '#fff', F, 'class="bk" style="--t:0.5s"')}</g>`;
      const gantry = `<rect x="62" y="16" width="0.8" height="11" fill="#5a6470"/><rect x="97.2" y="16" width="0.8" height="11" fill="#5a6470"/><rect x="62" y="14.6" width="36" height="2.8" rx="0.5" fill="#15151c"/>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${70 + i * 5}" cy="16" r="1" fill="#3a0a0a"/><circle class="gpl gpl${i + 1}" cx="${70 + i * 5}" cy="16" r="1" fill="#ff2a2a"/>`).join('')}`;
      const kerb = (y) => [...Array(40)].map((_, i) => `<rect x="${i * 4}" y="${y}" width="4" height="0.8" fill="${i % 2 ? '#f4f4f5' : '#c8102e'}"/>`).join('');
      const boards = ['DEEP CUT', 'VINYL OIL', 'BASS FUEL', 'NEEDLE TYRES', 'DEEP CUT', 'SUBWOOFER'].map((t, i) => `<rect x="${20 + i * 20.6}" y="30.4" width="20" height="2.6" fill="${['#c8102e', '#f4f4f5', '#1d3b9a', '#ffd23f', '#111', '#00a19a'][i]}"/>${tx(30 + i * 20.6, 32.5, t, 1.7, ['#fff', '#111', '#fff', '#111', '#ffd23f', '#fff'][i])}`).join('');
      const marshal = `<g transform="translate(26 30.4)"><rect x="-2" y="-0.2" width="4" height="0.5" fill="#ff8a1e"/><circle cx="0" cy="-3.6" r="0.9" fill="#e8b48e"/><path d="M-1 -0.2 v-1.8 q0 -1 1 -1 q1 0 1 1 v1.8z" fill="#ff8a1e"/>
        <g class="poff"><g class="rng" style="--a:0;--b:4"><g class="sw ffast" style="--o:0 100%;--t:0.6s;--ft:0.18s;--a0:-30deg;--a1:24deg"><line x1="0.8" y1="-2.4" x2="2.6" y2="-6" stroke="#8a94a2" stroke-width="0.25"/><path d="M2.6 -6 h3.4 v2.2 h-3.4z" fill="#2fbf4a"/></g></g><g class="at" style="--at:5"><g class="sw ffast" style="--o:0 100%;--t:0.4s;--ft:0.14s;--a0:-34deg;--a1:28deg"><line x1="0.8" y1="-2.4" x2="2.6" y2="-6" stroke="#8a94a2" stroke-width="0.25"/><rect x="2.6" y="-6" width="3.6" height="2.4" fill="#fff"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${2.6 + (i % 3) * 1.2 + (i > 2 ? 0 : 0)}" y="${-6 + Math.floor(i / 3) * 1.2}" width="0.6" height="0.6" fill="#111"/><rect x="${3.2 + (i % 3) * 1.2}" y="${-5.4 + Math.floor(i / 3) * 1.2}" width="0.6" height="0.6" fill="#111"/>`).join('')}</g></g></g>
        <g class="pon"><g class="sw" style="--o:0 100%;--t:0.3s;--a0:-34deg;--a1:28deg"><line x1="0.8" y1="-2.4" x2="2.6" y2="-6" stroke="#8a94a2" stroke-width="0.25"/><path d="M2.6 -6 h3.6 v2.4 h-3.6z" fill="#ff2a2a"/></g></g></g>`;
      const pitwall = `<rect x="36" y="33.4" width="17" height="0.8" fill="#3a3d48"/><rect x="36.6" y="34.2" width="0.6" height="7.8" fill="#3a3d48"/><rect x="51.8" y="34.2" width="0.6" height="7.8" fill="#3a3d48"/><rect x="36" y="33.4" width="17" height="0.5" fill="#c8102e"/>${[0, 1, 2].map((i) => `<rect x="${37.6 + i * 5}" y="35" width="4" height="2.6" rx="0.3" fill="#0a0c14"/><path class="bk" style="--t:${0.5 + i * 0.3}s" d="M${38 + i * 5} 37 l1 -1 l1 0.6 l1.2 -1.2" stroke="${['#7dff9a', '#ffd23f', '#ff5a4a'][i]}" stroke-width="0.25" fill="none"/><g class="bo" style="--t:${0.9 + i * 0.2}s;--by:-0.3px"><circle cx="${39.6 + i * 5}" cy="39.4" r="1.1" fill="#e8b48e"/><path d="M${38.4 + i * 5} 39.2 a1.2 1.2 0 0 1 2.4 0" stroke="#111" stroke-width="0.4" fill="none"/><path d="M${38 + i * 5} 42 q0 -1.6 1.6 -1.6 q1.6 0 1.6 1.6z" fill="#c8102e"/></g>`).join('')}
        <line x1="55" y1="42" x2="55" y2="33" stroke="#8a94a2" stroke-width="0.4"/><rect x="53" y="29.6" width="6.4" height="4.6" rx="0.4" fill="#111" stroke="#ffd23f" stroke-width="0.3" transform="rotate(-6 56 32)"/><g transform="rotate(-6 56 32)">${perRound(56.2, 32.2, ['P6', 'P5', 'P4', 'P3', 'P2', 'P1'], 2.4, '#ffd23f', F)}${tx(56.2, 33.8, 'PUSH', 1, '#fff')}</g>`;
      const tyre = (x, y, c) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="1" fill="#15151c"/><rect x="${x - 2.6}" y="${y}" width="5.2" height="1.6" fill="#15151c"/><ellipse cx="${x}" cy="${y + 1.6}" rx="2.6" ry="1" fill="#15151c"/><ellipse cx="${x}" cy="${y}" rx="1.5" ry="0.55" fill="none" stroke="${c}" stroke-width="0.35"/>`;
      const tyres = `${[0, 1, 2].map((s) => [2, 1, 0].map((k) => tyre(108 + s * 5.8, 35 + k * 2.2, ['#ff3b3b', '#ffd23f', '#f4f4f5'][s])).join('')).join('')}<path d="M127 42 l1.4 -5 h1.2 l1.4 5z" fill="#ff8a1e"/><rect x="127.6" y="38.6" width="2.8" height="0.8" fill="#fff"/>
        <g class="at" style="--at:5"><rect x="131" y="37.4" width="6" height="4.6" fill="#f4f4f5"/>${tx(134, 41, '1', 3, '#111')}<path d="M133 37.4 l0.4 -3 h1.2 l0.4 3z" fill="#2f6a3a"/><circle class="bo" style="--t:0.4s;--by:-1px" cx="134" cy="33" r="0.5" fill="#fff"/><circle class="bo" style="--t:0.5s;--by:-1.4px" cx="135" cy="32.6" r="0.4" fill="#fff"/></g>`;
      const heli = `<g class="dr" style="--t:24s;--x0:175px;--y0:5px;--x1:-20px;--y1:3px"><ellipse rx="2.6" ry="1.1" fill="#2a3a5a"/><path d="M2.4 0 h4 l0.6 -1" stroke="#2a3a5a" stroke-width="0.5" fill="none"/><rect class="bk" style="--t:0.1s" x="-4" y="-1.7" width="8" height="0.25" fill="#c0c6d0"/><circle class="bk" style="--t:0.8s" cx="0" cy="1.2" r="0.35" fill="#ff2a2a"/><polygon points="-1,1 1,1 6,20 -6,20" fill="#fff" fill-opacity="0.07"/></g>`;
      const spun = `<g class="pon"><g transform="translate(42 27.6) rotate(152) scale(1.6)">${car('#ff6fa8', '#1d6bd8')}</g>${[0, 1, 2, 3].map((i) => `<circle class="bo" style="--t:${0.5 + i * 0.15}s;--by:-1.6px;--bx:1px" cx="${38 + i * 3}" cy="${22.6 - (i % 2) * 1.6}" r="${1.4 + (i % 2) * 0.5}" fill="#dfe6ee" opacity="0.6"/>`).join('')}
        <g class="dr" style="--t:7s;--x0:60px;--y0:24.4px;--x1:190px;--y1:24.4px"><g transform="scale(1.5)"><path d="M-5 -0.6 v-1.6 h3 l1 -1.4 h4 l1 1.4 h2 v1.6z" fill="#c0c6d0"/><circle cx="-3" cy="-0.4" r="0.9" fill="#111"/><circle cx="3.6" cy="-0.4" r="0.9" fill="#111"/><rect class="bk" style="--t:0.3s" x="-1" y="-4.2" width="1.6" height="0.6" fill="#ffb02e"/><rect class="bk" style="--t:0.3s;--dl:-0.15s" x="0.8" y="-4.2" width="1.6" height="0.6" fill="#ffb02e"/></g></g></g>
        <g class="son"><path d="M30 27 q8 -2 13 1.6 M32 28.6 q8 -2 12 1" stroke="#111" stroke-width="0.5" fill="none" opacity="0.7"/></g>`;
      let lane = '';
      [0.2, 0.5, 0.8].forEach((t) => { lane += `<line x1="${f1(22 + 116 * t)}" y1="42" x2="${f1(160 * t)}" y2="100" stroke="#f4f4f5" stroke-width="0.5" opacity="0.5"/>`; });
      for (let i = 0; i < 7; i += 1) { const y = 47 + i * 8; lane += `<path d="M${f1(8 - i * 2.4)} ${y} l6 -3 M${f1(152 + i * 2.4)} ${y} l-6 -3" stroke="#ffd23f" stroke-width="0.8" opacity="0.7"/>`; }
      return `<defs>${grad('gpsky', [[0, '#060818'], [1, '#1a2248']])}</defs><rect width="160" height="42" fill="url(#gpsky)"/>${nstars(r, 16, 8)}${city}${wheel}${heli}
        <rect x="18" y="11.6" width="124" height="6.8" fill="#2a2e3c"/><rect x="18" y="10.8" width="124" height="1.2" fill="#c8102e"/>${stand}${flags}${flood(24)}${flood(136)}${screen}
        <rect y="18.2" width="160" height="12.4" fill="#2e3038"/>${kerb(18.2)}${kerb(29.8)}<line x1="0" y1="25.4" x2="160" y2="25.4" stroke="#f4f4f5" stroke-width="0.25" stroke-dasharray="3 3" opacity="0.6"/>
        ${[0, 1, 2, 3, 4].map((i) => `<path class="at" style="--at:${i + 1}" d="M${30 + i * 22} ${23 + (i % 2) * 4} q6 -0.6 12 0.2" stroke="#111" stroke-width="0.35" fill="none" opacity="0.6"/>`).join('')}
        ${gantry}<g class="poff">${field}</g>${spun}
        <rect y="30.4" width="160" height="11.6" fill="#3a3d48"/>${boards}${[...Array(30)].map((_, i) => `<line x1="${i * 5.6}" y1="26.6" x2="${i * 5.6}" y2="30.4" stroke="#8a94a2" stroke-width="0.15" opacity="0.5"/>`).join('')}<line x1="0" y1="26.6" x2="160" y2="26.6" stroke="#8a94a2" stroke-width="0.2" opacity="0.5"/>
        ${marshal}${pitwall}${tyres}
        ${ground('#24262c', '#34373f', lane)}`;
    },
    vip: { name: 'Rocket Rosa', line: 'I do 200 miles an hour for a living. Keep up.', skin: '#e8b48e', hair: '#3a2412', clothes: '#c8102e' },
    enter(api, p, { end, T }) {
      api.place(p, -14, 72);
      ride(api, p, '<svg viewBox="0 0 70 22"><path d="M4 16 l8 -7 h18 l6 -6 h10 l5 6 l16 3 l3 4z" fill="#c8102e"/><rect x="0" y="2" width="10" height="3" fill="#ffd23f"/><rect x="3" y="4" width="2.4" height="12" fill="#ffd23f"/><rect x="60" y="14" width="10" height="2.4" fill="#ffd23f"/><path d="M34 6 q5 -5 10 0" stroke="#111" stroke-width="1.6" fill="none"/><circle cx="14" cy="16" r="6" fill="#111"/><circle cx="14" cy="16" r="2.2" fill="#ffd23f"/><circle cx="52" cy="16" r="6" fill="#111"/><circle cx="52" cy="16" r="2.2" fill="#ffd23f"/></svg>', T + 2500, { w: '14cqw', under: false });
      api.later(() => { api.move(p, 50, 56, { speed: 40, then: 'idle' }); api.burst('💨', 6, 74); }, T);
      api.later(() => { api.burst('💨', 40, 58); api.burst('🏁', 56, 46); }, T + 1300);
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2400);
      return T + 3000;
    },
    kit(api) {
      const loose = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#15151c"/><circle cx="12" cy="12" r="7.4" fill="none" stroke="#ff3b3b" stroke-width="1.6"/><circle cx="12" cy="12" r="4" fill="#8a94a2"/><path d="M12 8 v8 M8 12 h8" stroke="#3a3d48" stroke-width="1.4"/></svg>';
      return {
        yells: ['BOX BOX!', 'BLACK FLAG!', 'RETIRE THE CAR!', 'BOOO!'],
        cheers: ['FASTEST LAP!', '🏁', 'PURPLE SECTORS!', 'P1! P1!'],
        filler() { api.rain('chk', 40); api.fireworks(4); api.later(() => api.callout('🏁 FASTEST LAP! PURPLE IN EVERY SECTOR 🏁', 50, 9, 2600), 400); [30, 70].forEach((x, k) => api.later(() => api.burst('🍾', x, 44), 500 + k * 250)); },
        wreck() {
          api.later(() => api.callout('🚩 RED FLAG! SPUN IT AT TURN ONE 🚩', 50, 25, 2800), 500);
          api.across('wheelr', loose, 68, 2400, { delay: 500 });
          api.later(() => { api.burst('💥', 26, 26); api.burst('💨', 30, 22); }, 300);
        },
      };
    },
  };

  // ---- Mountaintop observatory: a new constellation every round, a telescope that tracks the sky, and something up there listening. ----
  V.observatory = {
    scene: { name: 'Mountaintop observatory', clothes: ['#1d2b53', '#3f5f8a', '#c8102e', '#f4efe6', '#2f5a3a', '#ff9f1c', '#6a3d8f', '#3b3b3b'], beams: ['#9fd8ff', '#b07dff'], hello: 'Look up, DJ! 🔭' },
    art(r, { ground, rays }) {
      const con = (a, pts, lines, label, lx, ly) => `<g class="at" style="--at:${a}">${lines.map(([i, j]) => `<line x1="${pts[i][0]}" y1="${pts[i][1]}" x2="${pts[j][0]}" y2="${pts[j][1]}" stroke="#bfd8ff" stroke-width="0.18" opacity="0.7"/>`).join('')}${pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 0.4 : 0.55}" fill="#fff"/>`).join('')}${tx(lx, ly, label, 1.2, '#9fb8e8', F, 'opacity="0.8"')}</g>`;
      const consts = `${con(1, [[27, 12], [27, 5], [30, 6.4], [25.6, 12.6], [26, 13.6]], [[0, 1], [1, 2], [0, 3], [3, 4], [4, 0]], 'THE NOTE', 28, 16)}
        ${con(2, [[58, 9], [58.6, 5.6], [61, 3.4], [64, 3.4], [66.4, 5.6], [67, 9], [57.4, 10.6], [67.6, 10.6]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [0, 6], [5, 7]], 'THE HEADPHONES', 62.2, 13.4)}
        ${con(3, [[134, 8], [131.2, 10.8], [128.4, 8], [131.2, 5.2], [131.2, 8]], [[0, 1], [1, 2], [2, 3], [3, 0]], 'THE RECORD', 131.2, 13.4)}
        ${con(4, [[44, 4], [45.4, 7.4], [43, 7.2], [44.6, 10.4]], [[0, 1], [1, 2], [2, 3]], 'THE DROP', 44.2, 13)}
        ${con(5, [[84, 3], [84, 8], [86, 7.2], [86.8, 5.4], [86, 3.8], [91, 3], [91, 7], [90, 8], [88.6, 7.6]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [5, 6], [6, 7], [7, 8]], 'THE DJ', 87.6, 10.8)}`;
      let dust = '';
      for (let i = 0; i < 70; i += 1) { const t = r(), x = 10 + t * 150, y = 26 - t * 26 + (r() - 0.5) * 8; dust += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${(0.12 + r() * 0.22).toFixed(2)}" fill="${['#fff', '#ffd8f0', '#bfd8ff'][i % 3]}" opacity="${(0.3 + r() * 0.5).toFixed(2)}"/>`; }
      const milky = `<g transform="rotate(-10 80 14)"><ellipse cx="84" cy="14" rx="90" ry="6" fill="#8a7ad8" fill-opacity="0.13"/><ellipse cx="84" cy="14" rx="80" ry="3" fill="#ffd8f0" fill-opacity="0.1"/></g>${dust}`;
      const saturn = `<g transform="translate(112 7)"><g class="bo" style="--t:5s;--by:-0.4px"><ellipse rx="5" ry="1.1" fill="none" stroke="#e8c88a" stroke-width="0.5" transform="rotate(-18)"/><circle r="2.6" fill="#e8b46a"/><path d="M-2.5 -0.6 h5 M-2.3 0.8 h4.6" stroke="#c8944a" stroke-width="0.4"/><path d="M-4.7 1.5 A5 1.1 -18 0 0 4.7 -1.5" stroke="#e8c88a" stroke-width="0.5" fill="none"/></g></g>`;
      const comet = `<g class="mv" style="--dx:-3px;--dy:1.2px"><g transform="translate(100 3)"><g class="gr" style="--o:0 100%;--s0:0.5;--ds:0.2"><path d="M0 0 l9 -3.4 l-7.4 1.6 l8.4 -0.4 l-8.4 1.6z" fill="#bfe6ff" opacity="0.7"/><circle class="tw" style="--t:0.6s" r="0.9" fill="#fff"/></g></g></g>`;
      // Something has heard the music. It shows up in round four and leaves if the set goes wrong.
      const ufo = `<g class="at" style="--at:4"><g class="pgo" style="--pa:vflyby 0.9s 0.5s ease-in both;--x0:0px;--y0:0px;--x1:120px;--y1:-40px"><g transform="translate(98 17)"><g class="bo" style="--t:1.6s;--by:-1px;--bx:1.6px"><g class="fon"><polygon class="bk" style="--t:0.2s" points="-2.4,1 2.4,1 6,12 -6,12" fill="#7dffc8" fill-opacity="0.35"/></g><ellipse cx="0" cy="0" rx="5" ry="1.5" fill="#8a94a2"/><path d="M-2.4 -0.8 a2.4 2.2 0 0 1 4.8 0z" fill="#9fe8d8"/><circle cx="0" cy="-1.6" r="0.6" fill="#3a8a3a"/>${[-3.4, -1.2, 1.2, 3.4].map((x, i) => `<circle class="bk ffast" style="--t:0.6s;--ft:0.12s;--dl:${-i * 0.15}s" cx="${x}" cy="0.4" r="0.4" fill="${['#ff3b5c', '#ffd23f', '#7dff9a', '#2ee6ff'][i]}"/>`).join('')}</g></g></g></g>`;
      const dish = (x, y, s, k) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-1 0 l1 -3.4 l1 3.4z" fill="#8a94a2"/><g class="sw" style="--o:50% 100%;--t:9s;--a0:-28deg;--a1:22deg;--dl:${-k * 0.2}s"><path d="M-3 -4.4 a3.2 2.6 0 0 0 6 0z" fill="#e8eef4"/><line x1="0" y1="-4.4" x2="0" y2="-6.6" stroke="#8a94a2" stroke-width="0.3"/><circle cx="0" cy="-6.8" r="0.35" fill="#ff3b3b"/></g></g>`;
      const dome = `<rect x="32" y="29" width="24" height="13" fill="#d8dee6"/><rect x="32" y="29" width="24" height="1" fill="#aab4c2"/><path d="M32.6 29 a11.4 11.4 0 0 1 22.8 0z" fill="#f0f3f7"/><path d="M36 22 q8 -6 16 0 M33.4 26 q10.6 -5 21.2 0" stroke="#c0c8d4" stroke-width="0.3" fill="none"/>
        <path d="M41.6 29 V18.4 a11.4 11.4 0 0 1 4.8 -0.8 V29z" fill="#0a0c18"/><g class="pon"><path d="M41.6 29 V18.4 a11.4 11.4 0 0 1 4.8 -0.8 V29z" fill="#c8ced8"/></g>
        <g class="poff"><g transform="translate(44 26)"><g class="rt" style="--o:50% 50%;--dr:9deg"><rect x="-12" y="-12" width="24" height="24" fill="none"/><g transform="rotate(-24)"><rect x="-1.5" y="-11" width="3" height="11" rx="0.4" fill="#5a6470"/><rect x="-1.9" y="-11.6" width="3.8" height="1.4" fill="#3a4250"/><rect x="-1.5" y="-4" width="3" height="0.6" fill="#c8102e"/><line class="tw" style="--t:0.5s" x1="0" y1="-11.6" x2="0" y2="-60" stroke="#ffe14a" stroke-width="0.25" opacity="0.7"/></g></g></g></g>
        <rect x="35" y="33" width="4" height="9" fill="#2a0a0a"/><rect class="tw" style="--t:2.4s" x="35.4" y="33.4" width="3.2" height="8.6" fill="#ff3b3b" opacity="0.7"/>${[46, 50].map((x) => `<rect x="${x}" y="33.6" width="2.6" height="2" fill="#ff3b3b" opacity="0.5"/>`).join('')}
        <rect x="22.6" y="30.6" width="8.4" height="5" rx="0.4" fill="#0a0c14" stroke="#5a6470" stroke-width="0.3"/>${tx(26.8, 32.4, 'TRACKING', 1, '#7dff9a', M)}<g class="soff">${perRound(26.8, 34.6, ['M31', 'M42', 'M45', 'M13', '???', 'HI :)'], 1.8, '#ff9a2e', F)}</g><g class="son">${tx(26.8, 34.6, 'CLOUD', 1.5, '#ff5a4a')}</g>`;
      const dome2 = `<rect x="110" y="33" width="14" height="9" fill="#c8ced8"/><path d="M110.4 33 a6.6 6.6 0 0 1 13.2 0z" fill="#e6eaf0"/><path d="M116 33 v-6.4 a6.6 6.6 0 0 1 2.4 0.2 V33z" fill="#0a0c18"/><rect x="112" y="36" width="2" height="2" fill="#ff3b3b" opacity="0.5"/>`;
      const meteors = [...Array(7)].map((_, i) => `<g class="zm" style="--t:${(1.1 + (i % 3) * 0.3).toFixed(1)}s;--dl:${(-i * 0.17).toFixed(2)}s;--x0:${30 + i * 17}px;--y0:-2px;--x1:${4 + i * 17}px;--y1:26px"><path d="M0 0 l2.4 -2.6" stroke="#fff" stroke-width="0.35" stroke-linecap="round"/></g>`).join('');
      const overcast = `<g class="pon">${[[30, 6, 4], [62, 4, 4.6], [96, 7, 4.2], [128, 5, 4.4], [46, 14, 3.4], [80, 15, 3.8], [114, 14, 3.4]].map(([x, y, s], i) => `<g class="pgo" style="--pa:vdrop 0.9s ${(i * 0.08).toFixed(2)}s ease-out both;--from:-20px">${cloud(x, y, s, i % 2 ? '#3a3e4e' : '#2c303e')}</g>`).join('')}</g>`;
      return `<defs>${grad('obsky', [[0, '#04061a'], [0.7, '#101a40'], [1, '#243060']])}</defs><rect width="160" height="42" fill="url(#obsky)"/>${milky}${nstars(r, 70, 30)}${saturn}${comet}${consts}
        <g class="zm" style="--t:6.3s;--x0:150px;--y0:2px;--x1:118px;--y1:16px"><path d="M0 0 l3 -1.3" stroke="#fff" stroke-width="0.3" stroke-linecap="round"/></g><g class="zm" style="--t:9.1s;--dl:-4s;--x0:60px;--y0:1px;--x1:34px;--y1:14px"><path d="M0 0 l2.6 -1.3" stroke="#fff" stroke-width="0.3" stroke-linecap="round"/></g>
        <g class="fon">${meteors}<g transform="translate(74 17)"><g class="pu" style="--t:0.3s;--p0:0.5;--p1:1.4;--q0:0.5"><path d="M0 -4 l0.8 3.2 l3.2 0.8 l-3.2 0.8 l-0.8 3.2 l-0.8 -3.2 l-3.2 -0.8 l3.2 -0.8z" fill="#fff"/></g></g></g>${ufo}
        <path d="M0 34 l10 -6 l8 3 l12 -8 l10 6 l12 -4 l14 7 l14 -6 l12 4 l12 -7 l14 6 l12 -4 l10 5 l10 -3 V42 H0z" fill="#1a1e34"/><path d="M30 23 l-5 3.4 l5 -1 l3 2 l3 -1z M104 24 l-5 3 l5 -0.8 l3 1.6 l3 -1.2z" fill="#dfe6f4" opacity="0.8"/>
        <path d="M0 38 q30 -4 60 -2 q40 -3 100 2 V42 H0z" fill="#12152a"/>${dish(100, 36, 0.7, 0)}${dish(128, 38, 1, 1)}${dish(136.6, 39, 1.1, 2)}${dome}${dome2}${overcast}
        ${ground('#161826', '#242838', `${rays(10, '#12141e', 0.4)}${[...Array(10)].map((_, i) => `<circle class="tw" style="--t:2s;--dl:${-i * 0.3}s" cx="${f1(22 - i * 2.2)}" cy="${f1(44 + i * 5.8)}" r="0.5" fill="#ff3b3b"/><circle class="tw" style="--t:2s;--dl:${-i * 0.3}s" cx="${f1(138 + i * 2.2)}" cy="${f1(44 + i * 5.8)}" r="0.5" fill="#ff3b3b"/>`).join('')}`)}`;
    },
    vip: { name: 'Zorp', line: 'We received your signal. We have requests.', skin: '#7ed957', hair: '#3a8a3a', clothes: '#c0c6d0' },
    enter(api, p, { end, T }) {
      api.place(p, 50, 58);
      p.el.classList.add('hidden-in');
      stageFx(api, '<i class="v-ufobeam"></i>');
      api.later(() => api.burst('🛸', 50, 6), 100);
      api.later(() => { p.el.classList.remove('hidden-in'); api.rain('starp', 22); api.say(p, 'TAKE ME TO YOUR DJ', 1500); }, T + 500);
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2100);
      return T + 3100;
    },
    kit(api) {
      return {
        yells: ['CLOUDY!', 'LIGHT POLLUTION!', 'BOOO!', 'CLOSE THE DOME!'],
        cheers: ['STELLAR!', '🔭', 'OUT OF THIS WORLD!', 'A NEW STAR!'],
        filler() { api.rain('starp', 46); api.later(() => api.callout('🌠 METEOR SHOWER! A STAR IS BORN 🌠', 50, 9, 2600), 400); },
        wreck() { api.later(() => api.callout('👽 CLOUDS ROLLED IN. EVEN THE ALIENS LEFT 👽', 50, 25, 2800), 500); api.later(() => api.burst('🛸', 86, 8), 700); },
      };
    },
  };
})();
