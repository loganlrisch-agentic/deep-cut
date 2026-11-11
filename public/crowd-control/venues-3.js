// Venues: Tokyo neon alley, Antarctic research station, Wild West saloon, Icelandic hot spring, lantern festival on the river.
(function () {
  'use strict';
  const { V, F, M, S, tx, grad, f1, rnd, nstars, bulbs, perRound, ride, checker, cloud, rise } = window.CCV;
  const J = 'font-family="Hiragino Sans, Yu Gothic, Noto Sans JP, Noto Sans CJK JP, Meiryo, sans-serif" font-weight="900"';

  // ---- Tokyo neon alley: rain, a ramen stall, a train overhead, and one more sign switching on every round. ----
  V.tokyo = {
    scene: { name: 'Tokyo neon alley', clothes: ['#111', '#ff2e88', '#2ee6ff', '#f4f4f5', '#a855f7', '#ffd23f', '#3b3b3b', '#ff6f61'], beams: ['#ff2e88', '#2ee6ff'], hello: 'Konbanwa, DJ! 🍜' },
    art(r, { ground }) {
      // A sign: dark when off, glowing when on. With at > 0 it switches on in that round.
      const lit = (inner, at, t) => `<g class="${at ? 'at' : ''}" style="${at ? `--at:${at}` : ''}"><g class="poff"><g class="tw ffast" style="--t:${t}s;--ft:0.14s">${inner}</g></g></g>`;
      const vsign = (x, y, chars, c, size, at, fall) => {
        const w = size + 1.6, h = chars.length * (size + 0.5) + 1.4;
        const body = (col, glow) => `${glow ? `<rect x="${x - 0.5}" y="${y - 0.5}" width="${w + 1}" height="${h + 1}" rx="0.8" fill="${c}" fill-opacity="0.22"/>` : ''}<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="0.5" fill="#120a1c" stroke="${col}" stroke-width="0.4"/>${[...chars].map((ch, i) => tx(x + w / 2, y + 0.6 + (i + 1) * (size + 0.5) - 0.7, ch, size, col, J)).join('')}`;
        const s = `${body('#3a3550', false)}${lit(body(c, true), at, 1.4 + (x % 5) * 0.2)}`;
        return fall ? `<g class="sfall" style="--o:0 0;--fx:1px;--fy:5px;--fr:${fall}deg;--fd:0.5s">${s}<g class="son"><path class="bk" style="--t:0.3s" d="M${x + w} ${y + h} l1.4 1 l-0.6 0.8 l1.4 1" stroke="#ffe98a" stroke-width="0.3" fill="none"/></g></g>` : s;
      };
      const hsign = (x, y, w, t, c, size, at, font = F) => { const body = (col, glow) => `${glow ? `<rect x="${x - 0.5}" y="${y - 0.5}" width="${w + 1}" height="${size + 2.4}" rx="0.8" fill="${c}" fill-opacity="0.22"/>` : ''}<rect x="${x}" y="${y}" width="${w}" height="${size + 1.4}" rx="0.5" fill="#120a1c" stroke="${col}" stroke-width="0.4"/>${tx(x + w / 2, y + size + 0.3, t, size, col, font)}`; return `${body('#3a3550', false)}${lit(body(c, true), at, 1.1 + (y % 4) * 0.3)}`; };
      const lantern = (x, y, k) => `<g class="sw" style="--o:50% 0;--t:${2.4 + k * 0.3}s;--a0:-6deg;--a1:6deg;--dl:${-k * 0.5}s"><line x1="${x}" y1="${y - 1.6}" x2="${x}" y2="${y}" stroke="#111" stroke-width="0.2"/><ellipse cx="${x}" cy="${y + 1.8}" rx="1.5" ry="1.8" fill="#5a1420"/><g class="poff"><ellipse class="tw" style="--dl:${-k * 0.4}s" cx="${x}" cy="${y + 1.8}" rx="1.5" ry="1.8" fill="#ff4a3a"/><ellipse cx="${x}" cy="${y + 1.8}" rx="0.7" ry="1.2" fill="#ffd27a" opacity="0.7"/></g><rect x="${x - 0.8}" y="${y - 0.2}" width="1.6" height="0.5" fill="#111"/><rect x="${x - 0.8}" y="${y + 3.4}" width="1.6" height="0.5" fill="#111"/></g>`;
      const winds = (x, y, w, h, k) => { let s = ''; for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) if ((i * 7 + j * 3 + k) % 4) s += `<rect class="poff" x="${x + i * 2.2}" y="${y + j * 2.6}" width="1.4" height="1.6" fill="${(i + j + k) % 3 ? '#ffe9a8' : '#9fd8ff'}" opacity="${(i + j) % 2 ? 0.8 : 0.45}"/>`; return s; };
      const far = `<path d="M56 30 V12 h6 v-4 h5 v7 h5 V6 h7 v9 h4 v-5 h6 v8 h5 V9 h6 v21z" fill="#1a1436"/>${winds(57, 13, 2, 5, 1)}${winds(73, 8, 3, 6, 2)}${winds(94, 11, 2, 6, 3)}
        <path d="M80 1 l-3.4 26 h6.8z" fill="none" stroke="#c8402e" stroke-width="0.5"/><path d="M78.4 13 h3.2 M77.8 18 h4.4 M77.2 23 h5.6 M78.6 12 l3 6 l-4.6 5 M81.4 12 l-3 6 l4.6 5" stroke="#c8402e" stroke-width="0.3" fill="none"/><rect x="78.8" y="9" width="2.4" height="1.2" fill="#f4efe6"/><circle class="bk" style="--t:1.4s" cx="80" cy="1" r="0.6" fill="#ff2a2a"/>`;
      const train = `<rect x="0" y="17.4" width="160" height="1.2" fill="#0c0818"/>${[10, 34, 58, 82, 106, 130, 154].map((x) => `<rect x="${x}" y="18.6" width="1.4" height="12" fill="#0c0818"/>`).join('')}<clipPath id="tkrail"><rect x="56" y="12" width="48" height="6"/></clipPath><g clip-path="url(#tkrail)"><g class="dr ppause" style="--t:7s;--x0:150px;--y0:17.4px;--x1:-90px;--y1:17.4px">${[0, 1, 2].map((c) => `<rect x="${c * 21}" y="-4" width="20" height="4" rx="0.6" fill="#dfe6ee"/><rect x="${c * 21}" y="-1.4" width="20" height="0.6" fill="#2f8f4a"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${c * 21 + 1.4 + i * 3.6}" y="-3.2" width="2.6" height="1.4" fill="#ffe9a8"/>`).join('')}`).join('')}</g></g>`;
      const leftB = `<rect x="14" y="0" width="42" height="42" fill="#221a3e"/><rect x="14" y="0" width="42" height="42" fill="none" stroke="#120a1c" stroke-width="0.6"/>${winds(36, 2, 4, 3, 5)}
        ${vsign(23, 2, 'カラオケ', '#ff2e88', 3.4, 0, 0)}${vsign(48.6, 3, '居酒屋', '#ffd23f', 3, 2, 0)}${hsign(30, 11.4, 16, 'BAR · 24H', '#2ee6ff', 2.2, 4)}
        <circle cx="38" cy="19.6" r="3.6" fill="#120a1c" stroke="#3a3550" stroke-width="0.4"/>${lit(`<circle cx="38" cy="19.6" r="4.1" fill="#ff3b3b" fill-opacity="0.25"/><circle cx="38" cy="19.6" r="3.6" fill="#c8102e"/>${tx(38, 21.4, '酒', 4.4, '#fff', J)}`, 0, 1.9)}
        <rect x="23" y="27" width="32" height="15" fill="#3a2418"/><rect class="poff" x="24" y="30.4" width="30" height="8" fill="#ffb347" opacity="0.75"/><path d="M22 27 h34 l-1.4 -2.6 h-31.2z" fill="#5a1420"/>
        ${['ラ', 'ー', 'メ', 'ン'].map((ch, i) => `<g class="sw" style="--o:50% 0;--t:${2.6 + i * 0.3}s;--a0:-3deg;--a1:3deg"><rect x="${24.6 + i * 7.4}" y="27" width="6.8" height="5.4" fill="#c8102e"/>${tx(28 + i * 7.4, 31.4, ch, 3.6, '#fff', J)}</g>`).join('')}
        <circle cx="33" cy="35.4" r="1.6" fill="#1a1020"/><path d="M30.6 41 q0 -4 2.4 -4 q2.4 0 2.4 4z" fill="#1a1020"/><rect x="31.4" y="33" width="3.2" height="0.9" fill="#f4efe6"/>
        ${[0, 1, 2].map((i) => `<path class="bo" style="--t:${1.3 + i * 0.4}s;--by:-1.4px" d="M${41 + i * 2.4} 36 q-1 -1.4 0 -2.6 q1 -1.2 0 -2.6" stroke="#fff" stroke-width="0.4" fill="none" opacity="0.5"/>`).join('')}
        <rect x="23" y="38.4" width="32" height="3.6" fill="#5a3a22"/>${[0, 1, 2, 3, 4, 5].map((i) => `<g class="${i ? 'at' : ''}" style="--at:${i}"><path d="M${46.6} ${38.4 - i * 1} h4.8 l-0.8 1 h-3.2z" fill="${i % 2 ? '#f4efe6' : '#bfe0ff'}" stroke="#c8102e" stroke-width="0.15"/></g>`).join('')}${lantern(55.4, 26, 0)}`;
      const neko = `<g transform="translate(110.6 41)"><ellipse cx="0" cy="-3" rx="2.6" ry="3" fill="#fff"/><circle cx="0" cy="-7" r="2.2" fill="#fff"/><path d="M-2 -8.4 l0.2 -1.8 l1.4 1z M2 -8.4 l-0.2 -1.8 l-1.4 1z" fill="#fff"/><path d="M-1.9 -8.6 l0.3 -1 l0.7 0.6z M1.9 -8.6 l-0.3 -1 l-0.7 0.6z" fill="#ff8fa3"/><path d="M-1 -7.2 q0.4 -0.5 0.8 0 M0.2 -7.2 q0.4 -0.5 0.8 0" stroke="#111" stroke-width="0.25" fill="none"/><path d="M-0.4 -6.4 h0.8" stroke="#ff6f91" stroke-width="0.3"/><rect x="-1.6" y="-5" width="3.2" height="0.7" fill="#c8102e"/><circle cx="0" cy="-4.2" r="0.6" fill="#ffd23f"/><ellipse cx="-0.6" cy="-1.8" rx="1.2" ry="1.5" fill="#ffd23f" stroke="#c9a24a" stroke-width="0.2"/>
        <g class="sw ffast" style="--o:0 100%;--t:0.7s;--ft:0.15s;--a0:-22deg;--a1:16deg"><rect x="1.6" y="-9.6" width="1.3" height="4" rx="0.6" fill="#fff"/></g><g class="pon">${tx(0, -11, '!', 3, '#ffd23f')}</g></g>`;
      const vend = (x, c, k) => `<rect x="${x}" y="27" width="8" height="15" rx="0.5" fill="${c}"/><rect x="${x + 0.7}" y="28" width="6.6" height="8" fill="#e8f4ff"/><rect class="tw" style="--t:${2 + k}s" x="${x + 0.7}" y="28" width="6.6" height="8" fill="#fff" opacity="0.5"/>${[0, 1, 2].map((j) => [0, 1, 2, 3].map((i) => `<rect x="${x + 1.2 + i * 1.5}" y="${28.6 + j * 2.5}" width="0.9" height="1.7" rx="0.3" fill="${['#c8102e', '#2f8f4a', '#ffd23f', '#1d6bd8', '#ff7a1e'][(i + j * 2 + k) % 5]}"/>`).join('')).join('')}<rect x="${x + 1}" y="37.4" width="4" height="1" fill="#111"/><circle class="bk" style="--t:1.2s" cx="${x + 6.4}" cy="37.9" r="0.4" fill="#7dff9a"/><rect x="${x + 1.4}" y="39.4" width="5.2" height="1.6" fill="#111"/>`;
      const rightB = `<rect x="104" y="0" width="42" height="42" fill="#1e1a3a"/><rect x="104" y="0" width="42" height="42" fill="none" stroke="#120a1c" stroke-width="0.6"/>${winds(118, 2, 4, 3, 2)}
        ${vsign(105.4, 2, '音楽', '#2ee6ff', 4, 1, 0)}${vsign(131.4, 3, 'ホテル', '#a855f7', 3.2, 3, -24)}${hsign(113.4, 11.4, 16, 'ゲーム', '#7dff9a', 2.6, 5, J)}${hsign(113.4, 17, 16, '寿司 SUSHI', '#ff9f1c', 2, 0, J)}
        <rect x="124" y="21.4" width="7" height="3.4" rx="0.4" fill="#8a8f98"/><g class="sp" style="--t:0.9s"><circle cx="126" cy="23.1" r="1.3" fill="none" stroke="#3b3b3b" stroke-width="0.3"/><path d="M124.8 23.1 h2.4 M126 21.9 v2.4" stroke="#3b3b3b" stroke-width="0.4"/></g><path d="M124 24.8 q-2 2 -1 5" stroke="#3b3b3b" stroke-width="0.3" fill="none"/>
        <rect x="105" y="27" width="11.4" height="15" fill="#2a2046"/><rect class="poff" x="106" y="28.4" width="9.4" height="12.6" fill="#ffd9a0" opacity="0.5"/>${neko}${vend(118, '#f4f4f5', 0)}${vend(127, '#c8102e', 1)}
        <path d="M137 14 q1.6 -2 3 0 l0.4 -1.4 l0.6 1.6 q0.6 1.4 -0.6 2.2 h-3.4z" fill="#0c0818"/><path class="sw" style="--o:0 100%;--t:1.8s;--a0:-12deg;--a1:14deg" d="M137 16 q-1.6 0.4 -1.8 -1.6" stroke="#0c0818" stroke-width="0.5" fill="none"/><rect x="134" y="16.4" width="8" height="0.8" fill="#3a3550"/>`;
      const gate = `<rect x="57.4" y="19.4" width="1.6" height="22.6" fill="#8a1a1a"/><rect x="101" y="19.4" width="1.6" height="22.6" fill="#8a1a1a"/><path d="M55 19.6 q25 -3 50 0 v2 q-25 -2.6 -50 0z" fill="#8a1a1a"/><rect x="66" y="21.4" width="28" height="5" rx="0.4" fill="#120a1c" stroke="#3a3550" stroke-width="0.4"/>${lit(`<rect x="65.5" y="20.9" width="29" height="6" rx="0.8" fill="#ff3b3b" fill-opacity="0.25"/><rect x="66" y="21.4" width="28" height="5" rx="0.4" fill="#120a1c" stroke="#ff5a4a" stroke-width="0.4"/>${tx(80, 25.3, '深 夜 横 丁', 3.4, '#ff5a4a', J)}`, 0, 2.3)}`;
      let rain = '';
      for (let i = 0; i < 14; i += 1) rain += `<line class="dr" style="--t:${(0.5 + r() * 0.4).toFixed(2)}s;--dl:${(-r()).toFixed(2)}s;--x0:${f1(r() * 170)}px;--y0:-6px;--x1:${f1(r() * 170 - 10)}px;--y1:44px" x1="0" y1="0" x2="-0.8" y2="4" stroke="#bfd8ff" stroke-width="0.2" opacity="0.5"/>`;
      let wires = '';
      for (let i = 0; i < 4; i += 1) wires += `<path d="M56 ${4 + i * 3.4} Q80 ${9 + i * 4} 104 ${3 + i * 4}" stroke="#0c0818" stroke-width="0.25" fill="none"/>`;
      let puddles = '';
      const pc = ['#ff2e88', '#2ee6ff', '#ffd23f', '#a855f7', '#ff5a4a', '#7dff9a'];
      for (let i = 0; i < 12; i += 1) { const x = 8 + i * 13 + r() * 5; puddles += `<rect class="poff" x="${f1(x)}" y="${f1(43 + r() * 8)}" width="${f1(1.6 + r() * 2.4)}" height="${f1(14 + r() * 30)}" rx="1" fill="${pc[i % 6]}" fill-opacity="${i % 2 ? 0.16 : 0.1}"/>`; }
      for (let i = 0; i < 6; i += 1) puddles += `<ellipse class="pu" style="--t:${1.4 + i * 0.3}s;--p0:0.4;--p1:1.3;--q0:0.1" cx="${f1(20 + r() * 120)}" cy="${f1(50 + r() * 44)}" rx="2.4" ry="0.7" fill="none" stroke="#bfd8ff" stroke-width="0.2"/>`;
      return `<rect width="160" height="42" fill="#0e0a24"/>${far}${train}${wires}${leftB}${rightB}${gate}${[64, 72, 80, 88, 96].map((x, k) => lantern(x, 28.6 + (k % 2) * 0.4, k + 1)).join('')}
        <g class="fon">${tx(80, 13, '最高', 9, '#fff', J, 'class="bk" style="--t:0.24s"')}${tx(80, 13, '最高', 9, '#ff2e88', J, 'class="bk" style="--t:0.24s;--dl:-0.12s"')}</g>
        <rect class="dn" style="--k:0.035" width="160" height="42" fill="#ff2e88"/>${rain}
        ${ground('#14102a', '#1e1838', puddles)}`;
    },
    vip: { name: 'Scooter Mika', line: 'Delivery for the DJ: one request, extra spicy.', skin: '#f3d2b3', hair: '#151515', clothes: '#ff2e88' },
    enter(api, p, { end, T }) {
      api.place(p, 112, 74);
      ride(api, p, '<svg viewBox="0 0 56 30"><circle cx="10" cy="24" r="5" fill="#15151c"/><circle cx="10" cy="24" r="2" fill="#c0c6d0"/><circle cx="46" cy="24" r="5" fill="#15151c"/><circle cx="46" cy="24" r="2" fill="#c0c6d0"/><path d="M8 22 l6 -14 h4 l-2 4 l6 10 h14 l2 -8 h8 l2 8 h-6 l-4 2 h-24z" fill="#9fe8d8"/><rect x="36" y="4" width="14" height="11" rx="1" fill="#f4f4f5" stroke="#c8102e" stroke-width="1"/><circle cx="43" cy="9.5" r="2.4" fill="#c8102e"/><rect x="2" y="12" width="4" height="2.4" rx="1" fill="#fff6c4"/></svg>', T + 2700, { w: '11cqw', under: false });
      api.later(() => { api.move(p, 54, 56, { speed: 28, then: 'idle' }); api.burst('💨', 104, 78); }, T);
      api.later(() => api.burst('🍜', 58, 50), T + 2000);
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2600);
      return T + 3200;
    },
    kit(api) {
      return {
        yells: ['DAME!', 'BOOO!', 'LAST TRAIN HOME!', 'WHO BLEW THE FUSE?'],
        cheers: ['KANPAI!', '🍜', 'SAIKO!', 'ONE MORE BOWL!'],
        filler() { api.rain('petal', 46); api.later(() => api.callout('🍜 KANPAI! THE WHOLE ALLEY IS LIT 🍜', 50, 9, 2600), 400); },
        wreck() { api.later(() => api.callout('⚡ BLACKOUT. YOU BLEW THE FUSE ⚡', 50, 25, 2800), 500); api.later(() => { api.burst('⚡', 88, 14); api.burst('💥', 86, 22); }, 300); },
      };
    },
  };

  // ---- Antarctic research station: the aurora overhead, the temperature dropping, and more penguins every round. ----
  V.antarctic = {
    scene: { name: 'Antarctic research station', clothes: ['#e8452c', '#ff9f1c', '#1d6bd8', '#f4d03f', '#2f8f6a', '#c8102e', '#7a4ad8', '#111'], beams: ['#7dffc8', '#b07dff'], hello: 'Hey DJ! 🐧' },
    art(r, { ground }) {
      const ribbon = (y, amp, c, op, t, cls = '') => `<path class="sw ffast ${cls}" style="--o:50% 0;--t:${t}s;--ft:0.5s;--a0:-2.4deg;--a1:2.4deg" d="M-10 ${y} q20 ${-amp} 40 0 t40 0 t40 0 t40 0 t40 0 v${amp * 1.6} q-20 ${amp} -40 0 t-40 0 t-40 0 t-40 0 t-40 0z" fill="${c}" fill-opacity="${op}"/>`;
      const penguin = (x, y, s, k, at) => `<g class="${at ? 'at' : ''}" style="--at:${at}"><g transform="translate(${x} ${y}) scale(${s})"><g class="sw fgo" style="--o:50% 100%;--t:${0.5 + (k % 3) * 0.12}s;--a0:-7deg;--a1:7deg;--dl:${-k * 0.13}s;--fa:vjump 0.2s ease-in-out infinite alternate;--j:-1.6px"><ellipse cx="0" cy="-2.6" rx="1.7" ry="2.6" fill="#15151c"/><ellipse cx="0" cy="-2.2" rx="1.1" ry="2" fill="#fff"/><circle cx="0" cy="-5.4" r="1.2" fill="#15151c"/><path d="M-0.5 -5.2 h1 l-0.5 0.9z" fill="#ff9f1c"/><circle cx="-0.45" cy="-5.6" r="0.18" fill="#fff"/><circle cx="0.45" cy="-5.6" r="0.18" fill="#fff"/><path d="M-1.6 -3.6 l-0.9 2 M1.6 -3.6 l0.9 2" stroke="#15151c" stroke-width="0.6" stroke-linecap="round"/><path d="M-1 0 h0.9 M0.1 0 h0.9" stroke="#ff9f1c" stroke-width="0.5"/></g></g></g>`;
      const win = (x, y, w = 2.6) => `<rect x="${x}" y="${y}" width="${w}" height="2" rx="0.3" fill="#1a1a2a"/><rect class="poff tw" style="--t:${2 + (x % 3)}s" x="${x}" y="${y}" width="${w}" height="2" rx="0.3" fill="#ffe9a8"/>`;
      const station = `${[46, 58, 100, 112].map((x) => `<path d="M${x} 24.6 l-1.4 6 M${x} 24.6 l1.4 6" stroke="#5a6470" stroke-width="0.6"/>`).join('')}
        <rect x="40" y="17" width="44" height="8" rx="1.6" fill="#c8302a"/><rect x="40" y="21.6" width="44" height="1" fill="#a52620"/>${[44, 49.4, 54.8, 60.2, 65.6, 71, 76.4].map((x) => win(x, 18.6)).join('')}
        <rect x="86" y="15" width="32" height="10" rx="1.6" fill="#2a6ac8"/><rect x="86" y="21.6" width="32" height="1" fill="#2258a8"/>${[89, 94.4, 99.8, 105.2, 110.6].map((x) => win(x, 17.4)).join('')}<rect x="83" y="19" width="4" height="4.4" fill="#8a94a2"/>
        <rect x="64" y="10.4" width="32" height="5" rx="0.5" fill="#0a1018" stroke="#5a6470" stroke-width="0.3"/>${tx(70.6, 14, 'TEMP', 2, '#7dffc8', M)}<g class="poff">${perRound(84, 14.1, ['-31°C', '-38°C', '-44°C', '-51°C', '-57°C', '-62°C'], 2.8, '#ff9a2e')}</g><g class="pon">${tx(84, 14.1, '--.-', 2.8, '#ff2a2a', M, 'class="bk" style="--t:0.3s"')}</g>
        <line x1="48" y1="17" x2="48" y2="2.6" stroke="#8a94a2" stroke-width="0.4"/><path d="M48 4 l-5 13 M48 4 l5 13 M46.6 7 h2.8 M45.6 10 h4.8 M44.6 13 h6.8" stroke="#8a94a2" stroke-width="0.2"/><circle class="bk" style="--t:1.3s" cx="48" cy="2.4" r="0.6" fill="#ff2a2a"/>
        <g transform="translate(108 15)"><rect x="-0.3" y="-3" width="0.6" height="3" fill="#8a94a2"/><g class="sw" style="--o:50% 100%;--t:6s;--a0:-30deg;--a1:30deg"><path d="M-3 -5 a3.2 3.2 0 0 0 6 0z" fill="#e8eef4"/><line x1="0" y1="-5" x2="0" y2="-7" stroke="#8a94a2" stroke-width="0.3"/></g></g>
        <g class="mv" style="--dy:-2.4px"><g class="bo" style="--t:2.2s;--bx:0.8px;--by:-0.4px"><line x1="98" y1="15" x2="98" y2="11" stroke="#c0c6d0" stroke-width="0.15"/><ellipse cx="98" cy="9.4" rx="1.5" ry="1.8" fill="#f4f4f5"/><rect x="97.5" y="11.2" width="1" height="0.8" fill="#ff9f1c"/></g></g>
        <g class="son">${[42, 47, 53, 60, 68, 75, 81, 90, 97, 104, 112].map((x, i) => `<path d="M${x} 25 l0.6 ${2 + (i % 3)} l0.6 -${2 + (i % 3)}z" fill="#dff2ff"/>`).join('')}<path d="M40 17.6 q10 -2.4 22 -0.6 q12 -2 22 0.4 v-0.8 h-44z M86 15.6 q16 -2.6 32 0 v-0.6 h-32z" fill="#fff"/></g>`;
      const dome = `<path d="M118 30 a9 9 0 0 1 18 0z" fill="#e8eef4"/><path d="M118 30 a9 9 0 0 1 18 0 M127 21 v9 M121 24 l6 -3 l6 3 M119 28 l4 -4 l4 2 l4 -2 l4 4 M123 24 v6 M131 24 v6" stroke="#9aa8b8" stroke-width="0.3" fill="none"/><rect x="125.6" y="26.4" width="2.8" height="3.6" fill="#c8302a"/>`;
      const post = `<rect x="106.4" y="30" width="0.8" height="12" fill="#7a5230"/>${[['S. POLE 1,300 km', '#c8302a', 30.6], ['HOME 14,000 km', '#2a6ac8', 33.8], ['DANCE FLOOR 0 m', '#2f8f6a', 37]].map(([t, c, y]) => `<path d="M107 ${y} h14 l1.4 1.3 l-1.4 1.3 h-14z" fill="${c}"/>${tx(114, y + 1.9, t, 1.35, '#fff')}`).join('')}`;
      const cat = `<g transform="translate(131.6 38.6) scale(0.8)"><rect x="-8" y="-5" width="13" height="5" rx="0.8" fill="#ff7a1e"/><rect x="-6" y="-8" width="7" height="3.4" rx="0.6" fill="#ff7a1e"/><rect x="-5.2" y="-7.4" width="5.4" height="2.2" fill="#bfe6ff"/><rect x="-9" y="0" width="15" height="2.4" rx="1.2" fill="#2a2a30"/>${[-7, -4, -1, 2, 4.6].map((x) => `<circle cx="${x}" cy="1.2" r="0.8" fill="#55555e"/>`).join('')}<circle class="tw" cx="5.2" cy="-3" r="0.6" fill="#fff6c4"/></g>`;
      const seal = `<ellipse cx="50" cy="40.6" rx="5" ry="1.3" fill="#12324a"/><clipPath id="anhole"><rect x="44" y="30" width="12" height="10.6"/></clipPath><g clip-path="url(#anhole)"><g class="bo" style="--t:2.8s;--by:6px"><ellipse cx="50" cy="38.6" rx="2.4" ry="3.6" fill="#7a8490"/><circle cx="49" cy="36.6" r="0.35" fill="#111"/><circle cx="51" cy="36.6" r="0.35" fill="#111"/><ellipse cx="50" cy="37.6" rx="0.7" ry="0.4" fill="#3b3b44"/><path d="M48.6 37.8 l-1.6 0.4 M51.4 37.8 l1.6 0.4" stroke="#e8eef4" stroke-width="0.12"/></g></g>`;
      let flags = '';
      [24, 28, 32, 36].forEach((x, i) => { flags += `<line x1="${x}" y1="36" x2="${x}" y2="29" stroke="#8a94a2" stroke-width="0.25"/><path class="sw" style="--o:0 50%;--t:${0.8 + i * 0.15}s;--a0:-10deg;--a1:10deg" d="M${x} 29 h3 l-0.8 0.9 l0.8 0.9 h-3z" fill="${['#c8302a', '#ffd23f', '#2a6ac8', '#2f8f6a'][i]}"/>`; });
      let cracks = '';
      for (let i = 0; i < 9; i += 1) { const x = r() * 150, y = 48 + r() * 46; cracks += `<path d="M${f1(x)} ${f1(y)} l${f1(4 + r() * 6)} ${f1(r() * 3 - 1)} l${f1(2 + r() * 4)} ${f1(2 + r() * 2)}" stroke="#9cc8e0" stroke-width="0.3" fill="none"/>`; }
      return `<defs>${grad('ansky', [[0, '#050a24'], [0.7, '#12305a'], [1, '#2a6a7a']])}</defs><rect width="160" height="42" fill="url(#ansky)"/>${nstars(r, 50, 24)}
        ${ribbon(7, 2.4, '#3dffb0', 0.3, 5)}${ribbon(12, 2, '#7dffe0', 0.22, 7)}<g class="dn" style="--k:0.2">${ribbon(4, 3, '#b07dff', 0.4, 6)}${ribbon(10, 3, '#3dffb0', 0.45, 4.4)}</g><g class="fon">${ribbon(6, 4, '#ff7ad8', 0.5, 1)}${ribbon(14, 4, '#7dff9a', 0.55, 1)}</g>
        <circle cx="130" cy="8" r="2.6" fill="#f4f8ff" opacity="0.9"/>
        <path d="M0 30 l10 -8 l8 5 l12 -11 l10 9 l10 -5 l14 8 l20 -9 l14 7 l12 -8 l16 9 l12 -6 l12 9 V42 H0z" fill="#a8cce6"/><path d="M30 16 l-4 3.6 l4 -1 l3 2.4 l1.6 -1.6z M84 19 l-6 2.6 l5 -0.4 l3 2 l3 -2.2z M122 18 l-4 2.6 l4 0 l2 1.6 l2.6 -1z" fill="#fff"/>
        <path d="M0 33 q30 -3.4 60 -1 q50 -3 100 0 V42 H0z" fill="#e4f2fb"/>${station}${dome}${flags}${seal}
        ${penguin(27, 41, 1, 0, 0)}${penguin(32, 40.4, 0.9, 1, 0)}${penguin(38, 41.4, 1.1, 2, 0)}${penguin(41.6, 39.6, 0.8, 3, 1)}${penguin(24, 39, 0.8, 4, 2)}${penguin(35, 38.6, 0.7, 5, 3)}${penguin(29.4, 37.6, 0.7, 6, 4)}${penguin(44, 41.6, 1, 7, 5)}${penguin(21.6, 41.6, 1, 8, 5)}
        ${post}${cat}${[...Array(10)].map(() => `<circle class="flake" style="animation-delay:${(-r() * 5).toFixed(1)}s;animation-duration:${(4 + r() * 3).toFixed(1)}s" cx="${f1(r() * 160)}" cy="1" r="0.3" fill="#fff"/>`).join('')}
        ${ground('#cfe6f5', '#e8f4fb', `${cracks}${[...Array(14)].map(() => `<circle class="tw" style="--dl:${(-r() * 2).toFixed(1)}s" cx="${f1(r() * 160)}" cy="${f1(46 + r() * 52)}" r="0.35" fill="#fff"/>`).join('')}`)}`;
    },
    vip: { name: 'Chief Astrid', line: 'Six months of night. Make it count.', skin: '#f3d2b3', hair: '#e2c36a', clothes: '#ff7a1e' },
    enter(api, p, { end, T }) {
      api.place(p, -12, 74);
      ride(api, p, '<svg viewBox="0 0 60 26"><path d="M6 18 q0 -8 10 -9 l10 -1 l6 -6 h8 l-2 7 h12 q8 2 6 9z" fill="#c8302a"/><path d="M33 3 h6 l-1.6 5 h-8z" fill="#bfe6ff"/><rect x="4" y="19" width="34" height="4.6" rx="2.3" fill="#2a2a30"/><path d="M40 22 h16 q2 0 2 -2" stroke="#8a94a2" stroke-width="1.6" fill="none"/><rect x="54" y="10" width="4" height="2.4" rx="1" fill="#fff6c4"/></svg>', T + 2700, { w: '11cqw', under: false });
      api.later(() => { api.move(p, 48, 56, { speed: 28, then: 'idle' }); api.rain('snowp', 24); api.burst('💨', 6, 76); }, T);
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2600);
      return T + 3200;
    },
    kit(api) {
      const slider = '<svg viewBox="0 0 40 16"><ellipse cx="18" cy="9" rx="14" ry="5.4" fill="#15151c"/><ellipse cx="18" cy="11" rx="11" ry="3.4" fill="#fff"/><circle cx="33" cy="7" r="4.4" fill="#15151c"/><path d="M36 7 l4 1 l-4 1.4z" fill="#ff9f1c"/><circle cx="34" cy="5.6" r="0.8" fill="#fff"/><path d="M4 8 l-4 -3 M5 11 l-5 2" stroke="#ff9f1c" stroke-width="1.4"/></svg>';
      const waddle = '<svg viewBox="0 0 16 26"><ellipse cx="8" cy="15" rx="6" ry="9" fill="#15151c"/><ellipse cx="6.6" cy="16" rx="3.6" ry="7" fill="#fff"/><circle cx="8" cy="5" r="4.2" fill="#15151c"/><path d="M4 5 l-4 1 l4 1.4z" fill="#ff9f1c"/><circle cx="6" cy="4" r="0.8" fill="#fff"/><path d="M5 25 h4 M9 25 h4" stroke="#ff9f1c" stroke-width="1.6"/></svg>';
      return {
        yells: ['COLD!', 'FROZEN SOLID!', 'BOOO!', 'SEND HIM TO THE POLE!'],
        cheers: ['ICE COLD!', '🐧', 'AURORA!', 'COOLEST DJ ON EARTH!'],
        filler() {
          api.rain('snowp', 40);
          api.later(() => api.callout('🐧 THE PENGUINS ARE SLIDING 🐧', 50, 9, 2600), 400);
          [58, 70, 84].forEach((y, k) => api.across('slider', slider, y, 1700 + k * 300, { delay: 300 + k * 450 }));
        },
        wreck() {
          api.later(() => api.callout('🥶 THE GENERATOR DIED 🥶', 50, 25, 2800), 500);
          api.rain('snowp', 60);
          api.sweep('v-white', [{ opacity: 0 }, { opacity: 0.7, offset: 0.3 }, { opacity: 0.6, offset: 0.7 }, { opacity: 0 }], 4200);
          [0, 1, 2, 3].forEach((k) => api.across('waddler', waddle, 80, 5200, { delay: 900 + k * 420, rtl: true }));
        },
      };
    },
  };

  // ---- Wild West saloon: swinging doors, a player piano, and a reward on the DJ's head that keeps going up. ----
  V.saloon = {
    scene: { name: 'Wild West saloon', clothes: ['#7a4a2a', '#8b1a1a', '#c9a24a', '#f4efe6', '#3f5f8a', '#2f2f2f', '#b8452f', '#d9c7a1'], beams: ['#ffcf7a', '#ff9f4a'], hello: 'Howdy, DJ! 🤠' },
    art(r, { ground, rays }) {
      let planks = '';
      for (let x = 0; x < 160; x += 6) planks += `<rect x="${x}" width="5.7" height="42" fill="${(x / 6) % 2 ? '#8a5a34' : '#7e5230'}"/>`;
      const bottle = (x, y, c, h, k) => `<g class="sfall" style="--fx:${(k % 3) - 1}px;--fy:${27 - y}px;--fr:${90 + k * 40}deg;--fd:${0.2 + (k % 4) * 0.12}s"><rect x="${x}" y="${y - h}" width="1.3" height="${h}" rx="0.3" fill="${c}"/><rect x="${x + 0.4}" y="${y - h - 1}" width="0.5" height="1.1" fill="${c}"/><rect x="${x}" y="${y - h * 0.6}" width="1.3" height="0.8" fill="#f4efe6" opacity="0.7"/></g>`;
      const bc = ['#5a8a3a', '#b8862e', '#8b1a1a', '#3f5f8a', '#c9a24a', '#2f5a3a'];
      let shelf = '';
      for (let i = 0; i < 6; i += 1) { shelf += bottle(58.6 + i * 1.9 - (i > 2 ? 0 : 0), 12, bc[i], 2.4 + (i % 3) * 0.5, i) + bottle(58.6 + i * 1.9, 19, bc[(i + 2) % 6], 2.6 + (i % 2) * 0.6, i + 1); }
      for (let i = 0; i < 6; i += 1) { shelf += bottle(91 + i * 1.9, 12, bc[(i + 3) % 6], 2.4 + (i % 2) * 0.7, i + 2) + bottle(91 + i * 1.9, 19, bc[(i + 5) % 6], 2.4 + (i % 3) * 0.5, i + 3); }
      for (let i = 0; i < 20; i += 1) shelf += bottle(60 + i * 2.05, 26, bc[(i * 5) % 6], 2.2 + (i % 4) * 0.4, i);
      const bar = `<rect x="56.6" y="3" width="46.8" height="24" fill="#4a2c18"/><rect x="57.6" y="12" width="12.4" height="0.6" fill="#2a180c"/><rect x="57.6" y="19" width="12.4" height="0.6" fill="#2a180c"/><rect x="90" y="12" width="12.4" height="0.6" fill="#2a180c"/><rect x="90" y="19" width="12.4" height="0.6" fill="#2a180c"/>
        <rect x="70.6" y="6" width="18.8" height="14" rx="1" fill="#c9a24a"/><rect x="71.8" y="7.2" width="16.4" height="11.6" fill="#9fb8c8"/><path d="M71.8 14 l8 -6.8 h3 l-11 9.4z M80 18.8 l8.2 -7 v2.6 l-5.2 4.4z" fill="#fff" opacity="0.35"/>${[74, 77, 83, 86].map((x, i) => `<circle class="tw" style="--dl:${-i * 0.4}s" cx="${x}" cy="${9 + (i % 2) * 1.4}" r="0.5" fill="#fff6c4"/>`).join('')}
        <g class="son"><path d="M80 7.2 l-2 4 l3 2 l-4 5.6 M78 11.2 l-5 1 M81 13.2 l6 2" stroke="#fff" stroke-width="0.3" fill="none"/></g>
        <path d="M77 5.4 q-5 -2.6 -7 -1.4 q3 0.2 5 2.2 M83 5.4 q5 -2.6 7 -1.4 q-3 0.2 -5 2.2" stroke="#efe6cf" stroke-width="0.8" fill="none" stroke-linecap="round"/><path d="M78 3.6 h4 l-0.6 3 l-1.4 1.2 l-1.4 -1.2z" fill="#efe6cf"/><circle cx="79.2" cy="4.8" r="0.4" fill="#2a180c"/><circle cx="80.8" cy="4.8" r="0.4" fill="#2a180c"/>
        ${shelf}<g class="ppause"><circle cx="80" cy="22.4" r="1.9" fill="#e8b48e"/><path d="M78 21.6 q2 -2.4 4 0" stroke="#3a2412" stroke-width="0.8" fill="none"/><path d="M78.6 23 q1.4 1 2.8 0" stroke="#3a2412" stroke-width="0.7" fill="none"/><path d="M76.4 27 q0 -3 3.6 -3 q3.6 0 3.6 3z" fill="#f4efe6"/><path d="M79 24 l1 1.4 l1 -1.4" fill="#111"/><g class="sw ffast" style="--o:0 100%;--t:0.7s;--ft:0.2s;--a0:-12deg;--a1:14deg"><path d="M83 26.4 l2 -2.4" stroke="#f4efe6" stroke-width="0.9" stroke-linecap="round"/><rect x="84.4" y="22" width="1.4" height="1.8" fill="#dff2ff" opacity="0.9"/></g></g>`;
      // The way in: batwing doors with the desert outside.
      const door = `<clipPath id="swdoor"><path d="M25 42 V17 q10 -4 20 0 V42z"/></clipPath><path d="M24 42 V16.4 q11 -4.6 22 0 V42z" fill="#3e2210"/><g clip-path="url(#swdoor)"><rect x="25" y="13" width="20" height="29" fill="url(#swsky)"/><rect class="dn" style="--k:0.18" x="25" y="13" width="20" height="29" fill="#0e1030"/>${nstars(r, 8, 12, 3, 26, 44).replace(/cy="/g, 'transform="translate(0 14)" cy="')}
        <circle class="up" style="--k:0.25" cx="35" cy="29" r="3" fill="#ffe14a"/><path d="M25 31 h4 v-5 h4 v5 h12 v11 h-20z" fill="#b8562e"/><path d="M38 34 v-6 M38 31 h-1.6 v-2 M38 32 h1.6 v-2.4" stroke="#2f5a3a" stroke-width="0.9" fill="none" stroke-linecap="round"/><rect x="25" y="34" width="20" height="8" fill="#d9a05a"/>
        <g class="dr" style="--t:8s;--x0:20px;--y0:37px;--x1:50px;--y1:37px"><g class="sp" style="--t:1.2s"><circle r="1.6" fill="none" stroke="#8a6a3a" stroke-width="0.4" stroke-dasharray="1 0.5"/><path d="M-1.2 0 h2.4 M0 -1.2 v2.4" stroke="#8a6a3a" stroke-width="0.25"/></g></g></g>
        ${[0, 1].map((d) => `<g class="sw ffast" style="--o:${d ? '100%' : '0'} 50%;--t:${2.6 + d * 0.5}s;--ft:0.25s;--a0:${d ? 3 : -3}deg;--a1:${d ? -3 : 3}deg"><path d="M${25 + d * 10.2} 27 h9.8 v10 h-9.8z" fill="#9a6a3a" stroke="#5a3418" stroke-width="0.3"/>${[0, 1, 2, 3].map((i) => `<line x1="${25.8 + d * 10.2}" y1="${28.6 + i * 2.2}" x2="${34 + d * 10.2}" y2="${28.6 + i * 2.2}" stroke="#5a3418" stroke-width="0.4"/>`).join('')}</g>`).join('')}`;
      const wanted = `<g transform="rotate(-3 51 24)"><rect x="46.6" y="14" width="9.4" height="15" fill="#efe2c0" stroke="#b89a5a" stroke-width="0.3"/>${tx(51.3, 17, 'WANTED', 1.9, '#3a2412', S)}<rect x="48.4" y="17.8" width="5.8" height="5.4" fill="#d9c7a1"/><circle cx="51.3" cy="20.6" r="1.5" fill="#3a2412"/><path d="M49.4 20.4 a1.9 1.9 0 0 1 3.8 0" stroke="#3a2412" stroke-width="0.5" fill="none"/><rect x="49" y="20" width="0.8" height="1.4" fill="#3a2412"/><rect x="52.8" y="20" width="0.8" height="1.4" fill="#3a2412"/>
        <g class="soff">${tx(51.3, 25, 'THE DJ', 1.5, '#3a2412', S)}${perRound(51.3, 27.8, ['$50', '$100', '$500', '$1,000', '$5,000', '$10,000'], 2, '#8b1a1a', S)}</g><g class="son">${tx(51.3, 25, 'DEAD OR', 1.4, '#c8102e', S)}${tx(51.3, 27.4, 'ALIVE', 1.9, '#c8102e', S)}</g></g>`;
      const wheel = (x, fall) => `<g class="${fall ? 'sfall' : ''}" style="--fx:2px;--fy:15px;--fr:14deg;--fd:0.3s"><g class="sw" style="--o:50% 0;--t:${3.4 + (x % 3) * 0.4}s;--a0:-3deg;--a1:3deg"><line x1="${x}" y1="0" x2="${x}" y2="5" stroke="#2a180c" stroke-width="0.4"/><ellipse cx="${x}" cy="6.6" rx="6" ry="1.6" fill="none" stroke="#5a3418" stroke-width="0.8"/><path d="M${x - 6} 6.6 h12 M${x - 4} 5.4 l8 2.4 M${x - 4} 7.8 l8 -2.4" stroke="#5a3418" stroke-width="0.3"/>${[-5.6, -2.8, 0, 2.8, 5.6].map((d, i) => `<rect x="${x + d - 0.3}" y="${5 - Math.abs(d) * 0.05}" width="0.6" height="1.4" fill="#f4efe6"/><ellipse class="pu" style="--t:${0.4 + i * 0.1}s;--p0:0.8;--p1:1.15" cx="${x + d}" cy="${4.3 - Math.abs(d) * 0.05}" rx="0.45" ry="0.8" fill="#ffb347"/>`).join('')}</g></g>`;
      const piano = `<rect x="107" y="24" width="20" height="18" fill="#3e2210"/><rect x="107" y="24" width="20" height="1.2" fill="#5a3418"/><rect x="108.4" y="26" width="17.2" height="6" fill="#2a180c"/>${[0, 1, 2].map((i) => `<g class="sp ffast ppause" style="--t:${1.6 + i * 0.3}s;--ft:0.3s"><circle cx="${112 + i * 5}" cy="29" r="1.9" fill="#c9a24a"/><path d="M${110.4 + i * 5} 29 h3.2 M${112 + i * 5} 27.4 v3.2" stroke="#7a5a1e" stroke-width="0.4"/></g>`).join('')}
        <rect x="106" y="33" width="22" height="2.6" fill="#f4efe6"/>${[...Array(14)].map((_, i) => `<rect x="${106.6 + i * 1.55}" y="33" width="0.25" height="2.6" fill="#888"/>${i % 7 !== 2 && i % 7 !== 6 ? `<rect x="${107.4 + i * 1.55}" y="33" width="0.8" height="1.5" fill="#111"/>` : ''}<rect class="bk ffast ppause" style="--t:${(0.3 + (i * 7 % 5) * 0.11).toFixed(2)}s;--ft:0.1s;--dl:${(-i * 0.09).toFixed(2)}s" x="${106.7 + i * 1.55}" y="34.6" width="1.3" height="1" fill="#c9a24a"/>`).join('')}
        ${['♪', '♫', '♪'].map((n, i) => tx(111 + i * 6, 22 - i * 1.6, n, 2.6, '#ffe9a8', F, `class="bo ppause" style="--t:${0.8 + i * 0.25}s;--by:-1.6px" opacity="0.8"`)).join('')}<rect x="123" y="20.6" width="2" height="3.4" rx="0.6" fill="#bfe0ff" opacity="0.6"/><ellipse class="pu" style="--t:0.5s" cx="124" cy="22" rx="0.5" ry="0.9" fill="#ffb347"/><rect x="122.6" y="23.4" width="2.8" height="0.7" fill="#c9a24a"/>`;
      const board = `<rect x="106" y="11.4" width="24" height="7.6" fill="#2a180c" stroke="#c9a24a" stroke-width="0.4"/>${tx(118, 14, 'SONGS SINCE', 1.6, '#efe2c0', S)}${tx(114.6, 17.6, 'LAST BRAWL:', 1.6, '#efe2c0', S)}<g class="soff">${perRound(126, 17.8, ['0', '1', '2', '3', '4', '5'], 3, '#ffd23f', S)}</g><g class="son">${tx(126, 17.8, '0', 3, '#ff2a2a', S)}</g>`;
      const stairs = `${[...Array(8)].map((_, i) => `<rect x="${129 + i * 1.4}" y="${40 - i * 2.4}" width="${12 - i * 1.4}" height="2.4" fill="${i % 2 ? '#6b3f22' : '#5a341c'}"/>`).join('')}<path d="M129 36 l11 -18" stroke="#c9a24a" stroke-width="0.5"/>`;
      return `<defs>${grad('swsky', [[0, '#ff9a4a'], [0.6, '#ffd27a'], [1, '#ffe9b0']])}</defs>${planks}<rect y="0" width="160" height="2" fill="#3e2210"/><rect y="9.4" width="160" height="0.8" fill="#5a3418" opacity="0.5"/>
        ${[22, 34, 46, 114, 126, 138].map((x) => `<rect x="${x - 0.3}" y="2" width="0.6" height="7.4" fill="#5a3418" opacity="0.5"/>`).join('')}
        ${bar}${door}${wanted}${board}${stairs}${piano}${wheel(48, false)}${wheel(114, true)}
        <path d="M133 30 h4 l-0.6 3 q-1.4 1 -2.8 0z" fill="#c9a24a"/><ellipse cx="135" cy="30" rx="2" ry="0.5" fill="#7a5a1e"/>
        ${ground('#6b4423', '#9a6a3a', `${rays(14, '#5a3418', 0.45)}${[...Array(12)].map(() => `<ellipse cx="${f1(r() * 160)}" cy="${f1(46 + r() * 52)}" rx="${f1(1 + r() * 2)}" ry="0.5" fill="#d9b98a" opacity="0.4"/>`).join('')}`)}`;
    },
    vip: { name: 'Sheriff Clementine', line: 'I rode three days for one song.', skin: '#c68a5a', hair: '#3a2412', clothes: '#7a4a2a' },
    enter(api, p, { end, T }) {
      api.place(p, 12, 50);
      api.venue.classList.add('freeze');
      api.later(() => { api.say(p, '…', 1300); api.burst('💨', 22, 46); }, T);
      api.later(() => { api.venue.classList.remove('freeze'); api.move(p, 40, 60, { speed: 14, then: 'idle' }); api.burst('⭐', 30, 50); }, T + 1300);
      api.later(() => api.move(p, ...end, { speed: 13, then: 'idle' }), T + 2600);
      return T + 3400;
    },
    kit(api) {
      const chair = '<svg viewBox="0 0 22 26"><path d="M4 2 v22 M18 12 v12 M4 12 h14 M4 4 h8 M4 8 h8 M12 2 v10" stroke="#7a4a2a" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>';
      return {
        yells: ['DRAW!', 'RUN HIM OUT OF TOWN!', 'TAR AND FEATHER!', 'BOOO!'],
        cheers: ['YEEHAW!', '🤠', 'DRINKS ON THE HOUSE!', 'ONE MORE, PARDNER!'],
        filler() { api.rain('hatp', 30); api.rain('coin', 20); api.later(() => api.callout('🤠 YEEHAW! DRINKS ON THE HOUSE 🤠', 50, 9, 2600), 400); },
        wreck() {
          api.later(() => api.callout('🪑 BAR BRAWL! 🪑', 50, 25, 2800), 500);
          api.across('chair', chair, 64, 1500, { delay: 600 });
          api.across('chair', chair, 78, 1300, { delay: 1500, rtl: true });
          api.later(() => { api.burst('💥', 72, 22); api.burst('🥊', 30, 60); api.burst('💥', 60, 34); }, 900);
        },
      };
    },
  };

  // ---- Icelandic hot spring: a milky blue lagoon under a basalt waterfall, with a geyser that builds all night. ----
  V.hotspring = {
    scene: { name: 'Icelandic hot spring', clothes: ['#ff6f61', '#1d6bd8', '#ffd23f', '#f4efe6', '#2f8f6a', '#ff9fc0', '#111', '#7a4ad8'], beams: ['#7dffc8', '#bfe6ff'], hello: 'Hæ, DJ! ♨️' },
    art(r, { ground }) {
      const ribbon = (y, amp, c, op, t) => `<path class="sw ffast" style="--o:50% 0;--t:${t}s;--ft:0.5s;--a0:-2deg;--a1:2deg" d="M-10 ${y} q20 ${-amp} 40 0 t40 0 t40 0 t40 0 t40 0 v${amp * 1.5} q-20 ${amp} -40 0 t-40 0 t-40 0 t-40 0 t-40 0z" fill="${c}" fill-opacity="${op}"/>`;
      let basalt = '';
      for (let i = 0; i < 24; i += 1) { const x = 58 + i * 1.84, h = 13 + ((i * 7) % 5) * 1.6 + (Math.abs(i - 11.5) < 2.5 ? -5 : 0); basalt += `<rect x="${f1(x)}" y="6" width="1.7" height="${f1(h)}" fill="${i % 2 ? '#2a2a34' : '#33333e'}"/><path d="M${f1(x)} ${f1(6 + h)} l0.85 0.9 l0.85 -0.9z" fill="${i % 2 ? '#2a2a34' : '#33333e'}"/>`; }
      const fall = `<rect x="77" y="5" width="6" height="23" fill="#e8f6ff"/>${[0, 1, 2, 3].map((i) => `<line class="wf poff" style="animation-delay:${-i * 0.2}s" x1="${78 + i * 1.3}" y1="5" x2="${78 + i * 1.3}" y2="28" stroke="#9fd8f0" stroke-width="0.5" stroke-dasharray="2.4 2"/>`).join('')}<g class="pon"><rect x="77" y="5" width="6" height="23" fill="#dff2ff"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${77.4 + i * 1.2} ${22 + (i % 2) * 3} l0.5 3 l0.5 -3z" fill="#fff"/>`).join('')}</g>
        <g class="poff">${[0, 1, 2].map((i) => `<ellipse class="pu" style="--t:${1.2 + i * 0.4}s;--p0:0.7;--p1:1.3;--q0:0.3" cx="${77 + i * 3}" cy="26.6" rx="3.4" ry="1.6" fill="#fff" opacity="0.7"/>`).join('')}</g>`;
      const cliff = `<path d="M54 30 V8 q4 -4 10 -3 h34 q6 0 8 4 V30z" fill="#3a3a46"/><path d="M54 8 q4 -4 10 -3 h34 q6 0 8 4 q-10 -2 -26 -1.6 q-16 -0.6 -26 1.6z" fill="#f4f8ff"/><path d="M58 6.4 q8 -1.6 16 0 M88 6 q8 -1.6 14 0.6" stroke="#5f8a4a" stroke-width="0.8" fill="none"/>${basalt}${fall}`;
      // The geyser: a little taller every round, and it goes off on a floor filler.
      const geyser = `<path d="M26 40 q4 -6 8 -6 q4 0 8 6z" fill="#8a7a6a"/><ellipse cx="34" cy="34.4" rx="2.4" ry="0.7" fill="#3a3a46"/><g class="poff foff"><g class="gr" style="--o:50% 100%;--s0:0.5;--ds:0.2"><path class="pu" style="--o:50% 100%;--t:0.9s;--p0:0.9;--p1:1.1" d="M32.6 34.4 q-1.4 -4 0.6 -7 q-2 -2 0.8 -4 q2.8 2 0.8 4 q2 3 0.6 7z" fill="#fff" opacity="0.8"/></g></g>
        <g class="fon"><path class="pu" style="--o:50% 100%;--t:0.2s;--p0:0.94;--p1:1.04" d="M32 34.4 q-2 -14 0 -26 q-4 -3 -1 -6 q3 2 3 0 q0 2 3 0 q3 3 -1 6 q2 12 0 26z" fill="#fff"/>${[0, 1, 2, 3].map((i) => `<circle class="bo" style="--t:${0.3 + i * 0.1}s;--by:-2px" cx="${28 + i * 4}" cy="${6 + (i % 2) * 4}" r="1.2" fill="#fff" opacity="0.8"/>`).join('')}</g>
        <rect x="22.4" y="24" width="9" height="6.4" fill="#f4efe2" stroke="#7a5230" stroke-width="0.4"/><rect x="26.5" y="30.4" width="0.8" height="6" fill="#7a5230"/>${tx(26.9, 26.4, 'GEYSER', 1.4, '#3a2412')}${tx(26.9, 28.2, 'BLOWS IN', 1.1, '#3a2412')}${perRound(26.9, 30, ['5 SONGS', '4 SONGS', '3 SONGS', '2 SONGS', '1 SONG', 'ANY SEC!'], 1.3, '#c8102e', F)}`;
      const hut = `<g transform="translate(118 34)"><rect x="-8" y="-6" width="16" height="6" fill="#5a3a22"/><path d="M-10.6 -5.6 q10.6 -11 21.2 0z" fill="#5f8a4a"/><path d="M-10.6 -5.6 q10.6 -11 21.2 0" stroke="#7aa85a" stroke-width="0.7" fill="none"/><path d="M-6.4 -5.8 l6.4 -5.6 l6.4 5.6z" fill="#7a4a2a"/><rect x="-1.4" y="-4.6" width="2.8" height="4.6" fill="#3a2412"/><rect class="poff tw" style="--t:2.2s" x="-6" y="-4.4" width="3" height="2.4" fill="#ffd27a"/><rect class="poff tw" style="--t:2.8s" x="3" y="-4.4" width="3" height="2.4" fill="#ffd27a"/><rect x="-0.6" y="-9" width="1.2" height="1.4" fill="#ffd27a" opacity="0.8"/>
        <rect x="5" y="-11.6" width="1.6" height="3.4" fill="#4a4a54"/>${[0, 1, 2].map((i) => `<circle class="bo poff" style="--t:${1.6 + i * 0.5}s;--by:-2px;--bx:1px" cx="${5.8 + i * 0.6}" cy="${-13 - i * 1.8}" r="${0.9 + i * 0.3}" fill="#dfe6ee" opacity="${0.6 - i * 0.15}"/>`).join('')}</g>`;
      const puffin = (x, y, k) => `<g transform="translate(${x} ${y})"><g class="bo" style="--t:${1.1 + k * 0.4}s;--by:-0.4px"><ellipse cx="0" cy="-1.6" rx="1.2" ry="1.7" fill="#15151c"/><ellipse cx="0.2" cy="-1.2" rx="0.7" ry="1.2" fill="#fff"/><circle cx="0.2" cy="-3.6" r="1" fill="#15151c"/><circle cx="0.5" cy="-3.6" r="0.6" fill="#fff"/><path d="M1 -3.8 h1.2 l-0.2 0.9 h-1z" fill="#ff7a1e"/><path d="M-0.3 0 v0.5 M0.5 0 v0.5" stroke="#ff7a1e" stroke-width="0.3"/></g></g>`;
      const horse = `<g transform="translate(47 33.6)"><ellipse cx="0" cy="-3" rx="3.2" ry="1.7" fill="#a86b43"/><path d="M-2.2 -2 v2.4 M-1 -2 v2.4 M1.2 -2 v2.4 M2.4 -2 v2.4" stroke="#a86b43" stroke-width="0.7"/><g class="sw" style="--o:0 0;--t:3s;--a0:0deg;--a1:38deg"><path d="M2.4 -4 l2.2 -1.8 l1.2 0.6 l-0.4 1.4 l-1.6 0.4z" fill="#a86b43"/><path d="M2.6 -4.4 q1 -2 2.6 -1.6" stroke="#f4e2b8" stroke-width="0.9" fill="none"/></g><path d="M-3 -3.4 q-1.6 0.6 -1.2 3" stroke="#f4e2b8" stroke-width="0.8" fill="none"/></g>`;
      let rocks = '';
      for (let i = 0; i < 16; i += 1) { const x = i * 10.6 + r() * 4, w = 5 + r() * 6, h = 1.6 + r() * 2.4; rocks += `<path d="M${f1(x)} 42 q${f1(w * 0.2)} ${f1(-h * 1.4)} ${f1(w * 0.5)} ${f1(-h)} q${f1(w * 0.3)} ${f1(-h * 0.4)} ${f1(w * 0.5)} ${f1(h)}z" fill="${i % 2 ? '#22222a' : '#2e2e38'}"/>${i % 3 === 0 ? `<path d="M${f1(x + w * 0.3)} ${f1(42 - h * 1.05)} q${f1(w * 0.2)} -0.6 ${f1(w * 0.4)} 0.2" stroke="#fff" stroke-width="0.5" fill="none"/>` : ''}`; }
      let steam = '';
      for (let i = 0; i < 7; i += 1) steam += `<g class="poff"><ellipse class="bo" style="--t:${3 + (i % 3)}s;--dl:${-i * 0.7}s;--by:-4px;--bx:${i % 2 ? 2 : -2}px" cx="${f1(26 + i * 18)}" cy="${f1(37 + (i % 2) * 2)}" rx="${f1(4 + (i % 3))}" ry="1.6" fill="#fff" opacity="0.3"/></g>`;
      let water = '';
      for (let i = 0; i < 10; i += 1) water += `<ellipse class="${i % 2 ? 'pu' : ''}" style="--t:${2 + (i % 4) * 0.5}s;--p0:0.6;--p1:1.2;--q0:0.2" cx="${f1(r() * 160)}" cy="${f1(48 + r() * 48)}" rx="${f1(3 + r() * 4)}" ry="${f1(0.7 + r() * 0.6)}" fill="none" stroke="#fff" stroke-width="0.3" opacity="0.7"/>`;
      for (let i = 0; i < 6; i += 1) water += `<g class="poff"><ellipse class="bo" style="--t:${3.4 + i * 0.4}s;--dl:${-i}s;--by:-3px" cx="${f1(14 + i * 26)}" cy="${f1(52 + (i % 3) * 14)}" rx="7" ry="1.6" fill="#fff" opacity="0.22"/></g>`;
      const ice = `<g class="son"><polygon points="0,42 160,42 160,100 0,100" fill="#e6f6ff" fill-opacity="0.82"/><path d="M10 50 l30 6 l14 -8 l26 12 l30 -10 l40 8 M30 70 l24 -14 M80 60 l10 24 l40 -6 M54 48 l-6 30 l-30 12" stroke="#9cc8e0" stroke-width="0.4" fill="none"/></g>`;
      return `<defs>${grad('hssky', [[0, '#0e1240'], [0.6, '#5a3f8a'], [1, '#ff9fa8']])}</defs><rect width="160" height="42" fill="url(#hssky)"/><rect class="dn" style="--k:0.14" width="160" height="42" fill="#080a2a"/>${nstars(r, 36, 20, 1)}
        ${ribbon(5, 2, '#3dffb0', 0.16, 6)}<g class="dn" style="--k:0.2">${ribbon(3, 3, '#3dffb0', 0.5, 5)}${ribbon(10, 2.6, '#7dffe0', 0.4, 7)}</g><g class="fon">${ribbon(7, 4, '#b07dff', 0.55, 1)}</g>
        <circle cx="128" cy="8" r="3" fill="#fdf3c8"/><circle cx="127" cy="7.4" r="0.6" fill="#e2d6a8"/><circle cx="129" cy="9" r="0.4" fill="#e2d6a8"/>
        <path d="M0 32 l12 -12 l8 6 l10 -9 l10 9 l8 -4 l10 10 V42 H0z M160 32 l-10 -13 l-9 7 l-9 -8 l-10 10 l-8 -3 l-10 8 V42 h56z" fill="#4a4a6a"/><path d="M12 20 l-4 4 l4 -1 l3 2 l1 -2z M30 17 l-4 3.6 l4 -0.6 l2 2 l2 -1.4z M150 19 l-4 5 l5 -2 l3 2z M132 18 l-4 3.6 l4 -0.6 l2 2 l2.4 -1.6z" fill="#fff"/>
        ${cliff}<path d="M0 36 q40 -3 80 -1 q40 -2 80 1 V42 H0z" fill="#3a3a46"/>${geyser}${horse}${hut}<path d="M126 36 q4 -3 9 -1 q3 1 3 3 h-13z" fill="#2e2e38"/>${puffin(130, 35, 0)}${puffin(133.6, 35.6, 1)}
        ${steam}${rocks}
        ${ground('#5fb8cc', '#8fdbe8', water)}${ice}`;
    },
    vip: { name: 'Sigrún the Viking', line: 'The water is 38 degrees. Your set should be hotter.', skin: '#f6dcc6', hair: '#e8963c', clothes: '#3f5f8a' },
    enter(api, p, { end, T }) {
      api.place(p, 112, 76);
      ride(api, p, '<svg viewBox="0 0 70 40"><path d="M34 22 V2" stroke="#5a3418" stroke-width="1.6"/><path d="M22 4 h24 q4 8 0 14 h-24 q-4 -6 0 -14z" fill="#f4efe6"/><path d="M28 4 q-3 7 0 14 M36 4 q-3 7 0 14 M44 4 q-3 7 0 14" stroke="#c8102e" stroke-width="2.6" fill="none"/><path d="M4 22 q30 12 62 0 q-4 12 -14 14 h-34 q-10 -2 -14 -14z" fill="#7a4a2a"/><path d="M4 22 q-4 -6 0 -12 q4 0 5 3 q-3 1 -2 4z" fill="#7a4a2a"/><circle cx="4.6" cy="13" r="0.9" fill="#ffd23f"/><circle cx="20" cy="28" r="3" fill="#c8102e"/><circle cx="34" cy="29" r="3" fill="#ffd23f"/><circle cx="48" cy="28" r="3" fill="#1d6bd8"/></svg>', T + 2800, { w: '13cqw', under: false });
      api.later(() => { api.move(p, 54, 58, { speed: 22, then: 'idle' }); api.burst('💦', 104, 80); }, T);
      api.later(() => api.burst('💦', 60, 64), T + 1800);
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2700);
      return T + 3300;
    },
    kit(api) {
      return {
        yells: ['TOO COLD!', 'BRRR!', 'BOOO!', 'BACK IN THE FJORD!'],
        cheers: ['SKÁL!', '♨️', 'SO WARM!', 'ERUPTION!'],
        filler() { rise(api, 'steamp', 40, 2400); api.later(() => api.callout('♨️ SKÁL! THE GEYSER BLEW ♨️', 50, 9, 2600), 400); api.later(() => { api.burst('💦', 16, 20); api.burst('💦', 24, 12); }, 300); },
        wreck() { api.later(() => api.callout('🥶 WHO TURNED OFF THE HOT WATER? 🥶', 50, 25, 2800), 500); api.rain('icep', 34); api.rain('snowp', 30); },
      };
    },
  };

  // ---- Lantern festival on the river: a bridge, a dragon boat, and more lanterns in the sky every round. ----
  V.lanterns = {
    scene: { name: 'Lantern festival', clothes: ['#c8102e', '#ffb347', '#f4efe6', '#1d6b5a', '#ff9fc0', '#6a3d8f', '#ffd23f', '#1d2b53'], beams: ['#ffb347', '#ffe9a8'], hello: 'Make a wish, DJ! 🏮' },
    art(r, { ground, rays }) {
      const sky = (x, y, s, k) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-1.2 -1.6 h2.4 l0.4 3 h-3.2z" fill="#5a2a12"/><g class="poff"><path class="${k % 2 ? 'tw' : ''}" style="--t:${1.4 + (k % 4) * 0.3}s;--dl:${-(k % 5) * 0.3}s" d="M-1.2 -1.6 h2.4 l0.4 3 h-3.2z" fill="${k % 3 ? '#ffb347' : '#ff8a3a'}"/><ellipse cx="0" cy="0.6" rx="0.7" ry="0.6" fill="#fff2b8"/></g></g>`;
      let base = '';
      for (let i = 0; i < 7; i += 1) base += `<g class="dr" style="--t:${34 + i * 5}s;--dl:${-i * 6}s;--x0:${24 + i * 17}px;--y0:30px;--x1:${34 + i * 15}px;--y1:-4px">${sky(0, 0, 0.8 + (i % 3) * 0.25, i)}</g>`;
      let waves = '';
      for (let a = 1; a <= 5; a += 1) { let g = ''; for (let i = 0; i < 4 + a; i += 1) g += sky(f1(24 + r() * 112), f1(2 + r() * 20), f1(0.5 + r() * 0.7), i + a); waves += `<g class="at" style="--at:${a}"><g class="bo" style="--t:${3 + a * 0.4}s;--by:-1.4px;--bx:${a % 2 ? 0.8 : -0.8}px">${g}</g></g>`; }
      const floaty = (k) => `<g class="dr" style="--t:${40 + k * 6}s;--dl:${-k * 7}s;--x0:-6px;--y0:${29.4 + (k % 4) * 1.5}px;--x1:166px;--y1:${29.4 + (k % 4) * 1.5}px"><rect x="-1" y="-1.4" width="2" height="1.6" fill="#5a2a12"/><g class="poff"><rect class="tw" style="--dl:${-k * 0.3}s" x="-1" y="-1.4" width="2" height="1.6" fill="#ffc86a"/><rect x="-0.8" y="0.4" width="1.6" height="2.4" fill="#ffb347" opacity="0.25"/></g><rect x="-1.4" y="0.1" width="2.8" height="0.4" fill="#3a2412"/></g>`;
      const pagoda = (x, y) => `<g transform="translate(${x} ${y})">${[0, 1, 2, 3, 4].map((i) => `<rect x="${-3 + i * 0.5}" y="${-3 - i * 3.2}" width="${6 - i}" height="2.4" fill="#1a1436"/><path d="M${-4.6 + i * 0.5} ${-3 - i * 3.2} q${4.6 - i * 0.5} -1.6 ${9.2 - i} 0 l-0.8 -0.9 h${-7.6 + i}z" fill="#120e2a"/><rect class="poff tw" style="--dl:${-i * 0.4}s" x="-0.5" y="${-2.6 - i * 3.2}" width="1" height="1.2" fill="#ffc86a"/>`).join('')}<path d="M0 -19 v-3" stroke="#120e2a" stroke-width="0.4"/></g>`;
      const bridge = `<path d="M46 27.4 q34 -13 68 0 v2.4 q-34 -12 -68 0z" fill="#6a2a2a"/><path d="M46 26 q34 -13 68 0" stroke="#8a1a1a" stroke-width="0.6" fill="none"/>${[...Array(13)].map((_, i) => { const t = (i + 0.5) / 13, x = 46 + t * 68, y = 27.4 - 4 * 6.5 * t * (1 - t); return `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x)}" y2="${f1(y - 1.6)}" stroke="#8a1a1a" stroke-width="0.4"/>${i % 2 ? `<g class="poff"><circle class="tw ffast" style="--t:1.2s;--ft:0.15s;--dl:${-i * 0.2}s" cx="${f1(x)}" cy="${f1(y - 2.2)}" r="0.6" fill="#ffc86a"/></g>` : `<path d="M${f1(x - 0.5)} ${f1(y - 1.4)} q0.5 -1.6 1 0 v1.4 h-1z" fill="#120e2a"/><circle cx="${f1(x)}" cy="${f1(y - 2.6)}" r="0.5" fill="#120e2a"/>`}`; }).join('')}
        <path d="M58 31 q0 -7 8 -7.6 M102 31 q0 -7 -8 -7.6" stroke="#5a2222" stroke-width="1.2" fill="none"/>`;
      // The dragon boat: a little further along the river every round.
      const boat = `<g class="mv" style="--dx:11px"><g transform="translate(34 35)"><g class="sfall" style="--o:50% 50%;--fx:0px;--fy:1.4px;--fr:176deg;--fd:0.6s"><g class="bo fgo" style="--t:1.4s;--by:-0.4px;--fa:vjump 0.2s ease-in-out infinite alternate;--j:-0.8px"><path d="M-9 0 q9 2.6 18 0 l-1.6 2 h-14.8z" fill="#c8102e"/><path d="M-9 0 q9 2.6 18 0" stroke="#ffd23f" stroke-width="0.4" fill="none"/><path d="M9 0 q1.6 -1 1.4 -3.4 q1.6 0.2 2.2 1.4 l-1.2 0.4 q0.4 1.6 -1 2.4z" fill="#2f8f4a"/><circle cx="11" cy="-2.2" r="0.3" fill="#ffd23f"/><path d="M-9 0 q-1.6 -1.6 -1.2 -3 l1.2 1.6z" fill="#2f8f4a"/>
        ${[-6, -3.4, -0.8, 1.8, 4.4].map((x, i) => `<circle cx="${x}" cy="-1.4" r="0.7" fill="#120e2a"/><path class="sw ffast" style="--o:0 0;--t:0.7s;--ft:0.2s;--a0:-24deg;--a1:20deg;--dl:${-i * 0.05}s" d="M${x} -0.6 l1.4 3" stroke="#d9c7a1" stroke-width="0.35"/>`).join('')}<rect x="6.4" y="-2.4" width="1.6" height="1.6" rx="0.4" fill="#8a5a34"/></g></g></g></g>`;
      const willow = `<path d="M22 42 q1 -18 6 -26" stroke="#2a1c14" stroke-width="1.6" fill="none"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path class="sw" style="--o:50% 0;--t:${3 + i * 0.4}s;--a0:-4deg;--a1:5deg;--dl:${-i * 0.5}s" d="M${28 - i * 0.6} ${16 + i * 0.4} q${4 + i * 1.6} ${2 + i} ${3 + i * 1.8} ${14 + i * 1.4}" stroke="#2f5a3a" stroke-width="0.6" fill="none"/>`).join('')}`;
      const stall = `<rect x="116" y="30" width="20" height="12" fill="#3a2418"/><path d="M114 30 h24 l-2 -3.4 h-20z" fill="#8a1a1a"/>${[0, 1, 2, 3].map((i) => `<path d="M${116 + i * 5.6} 30 h2.8 l-0.3 -3.4 h-2.3z" fill="#f4efe6" opacity="0.85"/>`).join('')}${[0, 1, 2, 3, 4].map((i) => `<g class="poff"><ellipse class="tw" style="--dl:${-i * 0.3}s" cx="${118.6 + i * 3.7}" cy="${33.4 + (i % 2) * 0.6}" rx="1.2" ry="1.5" fill="${['#ff4a3a', '#ffb347', '#ff9fc0', '#ffd23f', '#ff4a3a'][i]}"/></g><ellipse cx="${118.6 + i * 3.7}" cy="${33.4 + (i % 2) * 0.6}" rx="1.2" ry="1.5" fill="none" stroke="#3a1a10" stroke-width="0.2"/>`).join('')}<rect x="116" y="37" width="20" height="5" fill="#5a3a22"/>${tx(126, 40.6, 'WISHES 1¢', 1.8, '#ffe9a8')}`;
      return `<defs>${grad('lfsky', [[0, '#0a0a2e'], [0.7, '#1e2a5a'], [1, '#3a4a7a']])}${grad('lfriv', [[0, '#12224a'], [1, '#0a1230']])}</defs><rect width="160" height="42" fill="url(#lfsky)"/>${nstars(r, 40, 22)}
        <g class="poff"><circle cx="112" cy="9" r="6.4" fill="#fff6c8" opacity="0.14"/><circle cx="112" cy="9" r="4.6" fill="#fff6c8"/><circle cx="110.6" cy="8" r="0.9" fill="#ecdca0"/><circle cx="113.6" cy="10.4" r="0.6" fill="#ecdca0"/></g>
        <g class="pon"><circle cx="112" cy="9" r="4.6" fill="#2a305a"/><g class="pgo" style="--pa:vdrop 0.9s ease-out both;--from:-12px">${cloud(112, 10, 1.8, '#2a2a4a')}</g></g>
        <path d="M0 28 q14 -9 30 -6 q14 -8 30 -2 q20 -6 40 0 q16 -6 30 -1 q16 -5 30 4 V30 H0z" fill="#1a1436"/>${pagoda(40, 24)}<g transform="translate(124 24)"><rect x="-6" y="-4" width="12" height="4" fill="#1a1436"/><path d="M-8.6 -4 q8.6 -4 17.2 0 l-1.4 -1.6 h-14.4z" fill="#120e2a"/><rect class="poff tw" x="-1" y="-3" width="2" height="2.4" fill="#ffc86a"/></g>
        <rect y="27.4" width="160" height="14.6" fill="url(#lfriv)"/><g class="poff"><path class="tw" style="--t:2.4s" d="M108 28 h8 l2 8 h-12z" fill="#fff6c8" opacity="0.14"/></g>${[...Array(8)].map((_, i) => `<path d="M${f1(r() * 150)} ${f1(29 + r() * 7)} h${f1(3 + r() * 5)}" stroke="#4a6aa8" stroke-width="0.2" opacity="0.6"/>`).join('')}
        ${bridge}${[0, 1, 2, 3, 4, 5, 6].map((k) => floaty(k)).join('')}${boat}
        <path d="M0 38 q40 -2.4 80 -1 q40 -1.4 80 1 V42 H0z" fill="#1c1410"/>${willow}${stall}${base}${waves}
        ${[...Array(9)].map(() => `<circle class="tw" style="--t:${(0.8 + r()).toFixed(1)}s;--dl:${(-r() * 2).toFixed(1)}s" cx="${f1(22 + r() * 30)}" cy="${f1(30 + r() * 10)}" r="0.25" fill="#d8ff7a"/>`).join('')}
        ${ground('#2a1c14', '#4a3222', `${rays(16, '#2a1c14', 0.45)}${[58, 76].map((y) => `<line x1="0" y1="${y}" x2="160" y2="${y}" stroke="#2a1c14" stroke-width="0.4"/>`).join('')}${[...Array(6)].map((_, i) => `<ellipse class="poff" cx="${f1(14 + i * 26)}" cy="${f1(52 + (i % 3) * 14)}" rx="9" ry="2.4" fill="#ffb347" fill-opacity="0.1"/>`).join('')}`)}`;
    },
    vip: { name: 'Auntie Mei', line: 'Every lantern is a wish. Mine is a banger.', skin: '#f3d2b3', hair: '#9a9a9a', clothes: '#c8102e' },
    enter(api, p, { end, T }) {
      api.place(p, 34, -16);
      ride(api, p, '<svg viewBox="0 0 40 40"><ellipse cx="20" cy="20" rx="24" ry="22" fill="#ffb347" opacity="0.25"/><path d="M6 4 h28 l4 30 h-36z" fill="#ffb347"/><path d="M6 4 h28 l1.4 10 h-30.8z" fill="#ffd27a"/><ellipse cx="20" cy="28" rx="7" ry="4" fill="#fff2b8"/><path d="M20 4 v30 M12 4 l-3 30 M28 4 l3 30" stroke="#c9862a" stroke-width="0.8"/><rect x="5" y="2" width="30" height="3" rx="1" fill="#8a1a1a"/></svg>', T + 3000, { w: '9cqw', under: true });
      api.later(() => { api.move(p, 50, 54, { speed: 13, then: 'idle' }); rise(api, 'lant', 12, 2600); }, T);
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2800);
      return T + 3400;
    },
    kit(api) {
      return {
        yells: ['BAD LUCK!', 'WISH DENIED!', 'BOOO!', 'YOU BLEW THEM OUT!'],
        cheers: ['WISH GRANTED!', '🏮', 'BEAUTIFUL!', 'LIGHT ANOTHER!'],
        filler() { rise(api, 'lant', 44, 3200); api.fireworks(5); api.later(() => api.callout('🏮 EVERY LANTERN, ALL AT ONCE 🏮', 50, 9, 2600), 400); },
        wreck() { api.later(() => api.callout('💨 YOU BLEW OUT EVERY LANTERN 💨', 50, 25, 2800), 500); [20, 50, 80].forEach((x, k) => api.later(() => api.burst('💨', x, 16 + k * 6), 200 + k * 200)); },
      };
    },
  };
})();
