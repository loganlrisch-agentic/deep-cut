// Venues: 24-hour laundromat, inside a dream, courtroom, time machine, toga party on Mount Olympus.
(function () {
  'use strict';
  const { V, F, M, S, tx, grad, f1, rnd, nstars, bulbs, perRound, ride, checker, cloud, rise } = window.CCV;

  // ---- 24-hour laundromat: sixteen machines tumbling, Big Bertha in the middle, and a wash cycle that moves on each round. ----
  V.laundromat = {
    scene: { name: '24-hour laundromat', clothes: ['#ff9fc0', '#9fd8ff', '#fff2a8', '#b8f0c8', '#f4efe6', '#c9b6ff', '#ffb38a', '#7ad0c8'], beams: ['#9fe8ff', '#ff9fd0'], hello: 'Hey DJ! 🧺' },
    art(r, { ground }) {
      const cols = ['#ff6f91', '#ffd23f', '#5ab4ff', '#7ed957', '#c9b6ff', '#ff9f1c'];
      const load = (cx, cy, rr, k, t, rev) => `<g class="sp ffast" style="--t:${t}s;--ft:0.22s${rev ? ';animation-direction:reverse' : ''}"><circle cx="${cx}" cy="${cy}" r="${rr}" fill="none"/>${[0, 1, 2].map((i) => { const a = (i * 2.1) + k; return `<ellipse cx="${f1(cx + Math.cos(a) * rr * 0.5)}" cy="${f1(cy + Math.sin(a) * rr * 0.5)}" rx="${f1(rr * 0.42)}" ry="${f1(rr * 0.28)}" fill="${cols[(k + i * 2) % 6]}" transform="rotate(${i * 50} ${f1(cx + Math.cos(a) * rr * 0.5)} ${f1(cy + Math.sin(a) * rr * 0.5)})"/>`; }).join('')}</g>`;
      const tag = (x, y) => `<g class="son"><rect x="${x + 1}" y="${y + 5.6}" width="6" height="2.6" fill="#fff8c4" stroke="#c8102e" stroke-width="0.3" transform="rotate(-8 ${x + 4} ${y + 7})"/>${tx(x + 4, y + 7.5, 'BROKE', 1.3, '#c8102e', F, `transform="rotate(-8 ${x + 4} ${y + 7})"`)}</g>`;
      const washer = (x, y, k) => `<rect x="${x}" y="${y}" width="8" height="13.6" rx="0.6" fill="#f4f6f8" stroke="#b9c4cc" stroke-width="0.25"/><rect x="${x + 0.6}" y="${y + 0.6}" width="6.8" height="2.2" rx="0.3" fill="#cfd8de"/><circle class="tw" style="--t:0.9s;--dl:${-k * 0.3}s" cx="${x + 1.6}" cy="${y + 1.7}" r="0.45" fill="#3ddc84"/><rect x="${x + 3}" y="${y + 1.1}" width="3.6" height="1.2" rx="0.2" fill="#0d1a24"/>
        <circle cx="${x + 4}" cy="${y + 8}" r="3.4" fill="#aeb9c2"/><circle cx="${x + 4}" cy="${y + 8}" r="2.7" fill="#17324a"/>${load(x + 4, y + 8, 2.5, k, 1.2 + (k % 3) * 0.4)}<path class="bo" style="--t:0.7s;--by:-0.5px" d="M${x + 1.5} ${y + 9} q1.2 -0.8 2.5 0 t2.5 0 a2.7 2.7 0 0 1 -5 0z" fill="#9fd8ff" opacity="0.55"/><path d="M${x + 2.2} ${y + 6.6} a2.4 2.4 0 0 1 2 -1" stroke="#fff" stroke-width="0.3" fill="none" opacity="0.6"/>
        ${k % 3 === 1 ? `<g class="at" style="--at:${2 + (k % 4)}"><path d="M${x + 1.4} ${y + 11} q-0.6 1.4 0.4 2.6 h4.6 q0.8 -1 0 -2.2 q-1 0.8 -2.4 -0.2 q-1.2 0.9 -2.6 -0.2z" fill="#fff"/><circle class="bo" style="--t:1.1s" cx="${x + 2.6}" cy="${y + 10.4}" r="0.6" fill="#fff" opacity="0.8"/></g>` : ''}${k % 4 === 2 ? tag(x, y) : ''}`;
      const dryer = (x, y, k) => `<rect x="${x}" y="${y}" width="8" height="13.6" rx="0.6" fill="#e6ebef" stroke="#b9c4cc" stroke-width="0.25"/><rect x="${x + 0.6}" y="${y + 0.6}" width="6.8" height="1.8" rx="0.3" fill="#cfd8de"/>${tx(x + 4, y + 2, ['HOT', 'WARM', 'FLUFF', 'HOT'][k % 4], 1.1, '#c46b3f')}
        <rect x="${x + 1}" y="${y + 4}" width="6" height="7.6" rx="1.4" fill="#aeb9c2"/><rect x="${x + 1.5}" y="${y + 4.5}" width="5" height="6.6" rx="1.1" fill="#3a2418"/><rect class="pu" style="--t:1.6s;--p0:1;--p1:1;--q0:0.3" x="${x + 1.5}" y="${y + 4.5}" width="5" height="6.6" rx="1.1" fill="#ff9a2e" opacity="0.5"/>${load(x + 4, y + 7.8, 2.2, k + 3, 2.2 + (k % 2) * 0.6, true)}`;
      let machines = '';
      for (let i = 0; i < 4; i += 1) { machines += dryer(22.4 + i * 8.4, 14.4, i) + washer(22.4 + i * 8.4, 28.4, i) + dryer(104 + i * 8.4, 14.4, i + 4) + washer(104 + i * 8.4, 28.4, i + 4); }
      const sock = (x, y, c, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0 h1.6 v2.8 l1.3 0.9 q0.6 0.9 -0.4 1.1 h-1.7 q-0.9 -0.2 -0.8 -1.1z" fill="${c}"/><rect x="0" y="0" width="1.6" height="0.7" fill="#fff" opacity="0.7"/></g>`;
      const board = `<rect x="24" y="2.6" width="30" height="10.4" fill="#c9a06a" stroke="#7a5230" stroke-width="0.6"/>${tx(39, 5.4, 'LOST SOCKS', 2.2, '#5a3a1a')}${sock(27, 6.6, '#ff6f91', -8)}${[['#5ab4ff', 6], ['#ffd23f', -12], ['#7ed957', 10], ['#c9b6ff', -4], ['#ff9f1c', 14]].map(([c, a], i) => `<g class="at" style="--at:${i + 1}">${sock(31.6 + i * 4.4, 6.8, c, a)}<circle cx="${32.4 + i * 4.4}" cy="6.6" r="0.35" fill="#c8102e"/></g>`).join('')}`;
      // Big Bertha: the giant washer behind the booth.
      const bertha = `<rect x="64" y="4.6" width="32" height="24" rx="1.4" fill="#dfe6ea" stroke="#9aa8b2" stroke-width="0.4"/><rect x="65.4" y="5.6" width="13" height="3.2" rx="0.4" fill="#0d1a24"/>${perRound(71.9, 8, ['FILL', 'WASH', 'RINSE', 'SPIN', 'DRY', 'FLUFF!'], 2, '#7dff9a')}
        <circle cx="91" cy="7.2" r="1.8" fill="#aeb9c2"/><g class="rt" style="--o:50% 50%;--dr:60deg"><circle cx="91" cy="7.2" r="1.8" fill="none"/><rect x="90.7" y="5.5" width="0.6" height="1.8" fill="#c8102e"/></g>${[0, 1, 2].map((i) => `<circle class="bk" style="--t:${0.5 + i * 0.2}s" cx="${81 + i * 2.2}" cy="7.2" r="0.5" fill="${['#ff3b5c', '#ffd23f', '#3ddc84'][i]}"/>`).join('')}
        <circle cx="80" cy="18" r="9" fill="#8f9ba5"/><circle cx="80" cy="18" r="8.2" fill="#c7d0d6"/><circle cx="80" cy="18" r="7.2" fill="#123048"/><clipPath id="lmb"><circle cx="80" cy="18" r="7.2"/></clipPath>
        <g clip-path="url(#lmb)"><g class="sp ffast" style="--t:3s;--ft:0.35s"><circle cx="80" cy="18" r="7" fill="none"/><path d="M76 14 h4 l1 1.4 l-1 1 v3 h-4 v-3 l-1 -1z" fill="#ff6f91"/><path d="M82 19 h3.6 v4 h-3.6z" fill="#ffd23f"/><ellipse cx="78" cy="22" rx="2.4" ry="1.3" fill="#5ab4ff"/>${sock(83, 12.4, '#7ed957', 30)}<ellipse cx="75" cy="18.6" rx="1.2" ry="2" fill="#c9b6ff"/></g>
        <g class="mv" style="--dy:-0.9px"><path class="bo" style="--t:0.8s;--by:-0.7px" d="M70 23 q2.5 -1.6 5 0 t5 0 t5 0 t5 0 v9 h-20z" fill="#9fd8ff" opacity="0.5"/></g>
        <g class="fon"><g class="sp" style="--t:0.5s"><circle cx="80" cy="18" r="7.2" fill="none"/>${cols.map((c, i) => { const a0 = (i / 6) * Math.PI * 2, a1 = ((i + 1) / 6) * Math.PI * 2; return `<path d="M80 18 L${f1(80 + Math.cos(a0) * 7.2)} ${f1(18 + Math.sin(a0) * 7.2)} A7.2 7.2 0 0 1 ${f1(80 + Math.cos(a1) * 7.2)} ${f1(18 + Math.sin(a1) * 7.2)}z" fill="${c}" opacity="0.75"/>`; }).join('')}</g></g>
        <g class="pon"><rect x="70" y="8" width="20" height="20" fill="#ff8fb8"/>${[0, 1, 2, 3, 4].map((i) => `<circle class="bo" style="--t:${0.5 + i * 0.1}s" cx="${73 + i * 3.4}" cy="${14 + (i % 2) * 5}" r="2.6" fill="#fff"/>`).join('')}</g></g>
        <path d="M74.4 13.4 a7 7 0 0 1 4 -2.2" stroke="#fff" stroke-width="0.5" fill="none" opacity="0.5"/><rect x="87.6" y="16.6" width="2.6" height="2.8" rx="0.4" fill="#8f9ba5"/>
        <g class="at" style="--at:4">${[0, 1, 2, 3].map((i) => `<circle class="bo" style="--t:${0.8 + i * 0.2}s;--by:-1px" cx="${72 + i * 5.2}" cy="${26.4 - (i % 2)}" r="${1.4 + (i % 2) * 0.5}" fill="#fff" opacity="0.9"/>`).join('')}</g>`;
      const cat = `<g transform="translate(125 14.4)"><ellipse class="bo" style="--t:1.8s;--by:-0.3px" cx="0" cy="-1.2" rx="3" ry="1.3" fill="#e8963c"/><circle cx="-2.6" cy="-1.6" r="1.1" fill="#e8963c"/><path d="M-3.4 -2.2 l0.2 -1 l0.7 0.6z M-2.2 -2.6 l0.5 -0.9 l0.4 0.9z" fill="#e8963c"/><path d="M2.8 -1 q1.8 0.2 1.4 -1.4" stroke="#e8963c" stroke-width="0.6" fill="none" stroke-linecap="round"/><path d="M-3 -1.5 h0.5" stroke="#3a2412" stroke-width="0.2"/>${tx(-4.6, -3.4, 'z', 1.4, '#7a8a96', F, 'class="bo" style="--t:1.4s;--by:-0.8px"')}</g>`;
      let tiles = '';
      for (let x = 0; x < 160; x += 6) tiles += `<line x1="${x}" y1="0" x2="${x}" y2="14" stroke="#a9d8c8" stroke-width="0.2"/>`;
      return `<rect width="160" height="42" fill="#c4ead9"/>${tiles}<line x1="0" y1="7" x2="160" y2="7" stroke="#a9d8c8" stroke-width="0.2"/><rect y="13.6" width="160" height="28.4" fill="#eef3f0"/><rect y="13.4" width="160" height="0.6" fill="#7ac0a8"/>
        <rect x="22" y="0.6" width="116" height="1.2" rx="0.6" fill="#fff"/><rect class="bk" style="--t:3.7s" x="100" y="0.6" width="38" height="1.2" rx="0.6" fill="#c9d8d0"/>
        ${board}<rect x="106" y="2.6" width="20" height="10.4" fill="#fff" stroke="#7ac0a8" stroke-width="0.5"/>${tx(116, 5.4, 'WASH $2', 1.8, '#1d6b5a')}${tx(116, 8, 'DRY $1', 1.8, '#1d6b5a')}${tx(116, 11.2, 'VIBES FREE', 1.7, '#ff4f9a', F, 'class="tw" style="--t:0.8s"')}
        <circle cx="132.6" cy="7.6" r="3.6" fill="#fff" stroke="#3a4a52" stroke-width="0.5"/><g class="rt" style="--o:50% 100%;--dr:30deg"><rect x="132.35" y="5.2" width="0.5" height="2.4" fill="#111"/></g><rect x="132.4" y="5" width="0.4" height="2.6" fill="#c8102e" transform="rotate(60 132.6 7.6)"/>
        ${machines}${cat}<rect x="57" y="18" width="6.4" height="24" rx="0.5" fill="#3a6ea5"/>${tx(60.2, 21.4, 'SOAP', 1.5, '#fff')}${[0, 1, 2].map((i) => `<rect x="58" y="${23 + i * 4}" width="4.4" height="3" fill="${['#ffd23f', '#ff6f91', '#7ed957'][i]}"/>`).join('')}
        <rect x="96.8" y="18" width="6.4" height="24" rx="0.5" fill="#8a8f98"/>${tx(100, 21.4, 'COINS', 1.3, '#fff')}<rect x="98" y="23" width="4" height="3" fill="#0d1a24"/><circle class="tw" style="--t:0.6s" cx="100" cy="29" r="0.7" fill="#ffd23f"/>
        ${bertha}<rect x="68" y="1" width="24" height="3.4" rx="0.5" fill="#12202c"/>${tx(80, 3.7, 'SPIN CYCLE · 24 HRS', 1.9, '#ff7ab8', F, 'class="tw" style="--t:1.3s"')}
        <rect class="son" width="160" height="42" fill="#ff5fa8" fill-opacity="0.16"/>
        ${ground('#b9c8c4', '#dfe8e4', checker('#9fb4ae', 12, 6, 0.75))}`;
    },
    vip: { name: 'Mama Suds', line: 'Separate your whites. Then drop the bass.', skin: '#c68a5a', hair: '#e9e4da', clothes: '#ff9fc0' },
    enter(api, p, { end, T }) {
      api.place(p, -12, 76);
      ride(api, p, '<svg viewBox="0 0 50 30"><path d="M4 6 h42 l-4 16 h-34z" fill="#e9eef2" stroke="#8f9ba5" stroke-width="1.4"/><path d="M8 6 v14 M16 6 v16 M25 6 v16 M34 6 v16 M42 6 v14" stroke="#b9c4cc" stroke-width="1"/><path d="M8 5 q6 -6 12 -1 q5 -5 11 0 q6 -4 11 1z" fill="#fff"/><circle cx="12" cy="26" r="3" fill="#333"/><circle cx="38" cy="26" r="3" fill="#333"/></svg>', T + 2600, { w: '10cqw', under: false });
      api.later(() => { api.move(p, 48, 56, { speed: 26, then: 'idle' }); rise(api, 'sud', 16, 1800); }, T);
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2600);
      return T + 3200;
    },
    kit(api) {
      return {
        yells: ['YOU SHRANK IT!', 'TUMBLE DRY LOW!', 'BOOO!', 'STATIC CLING!'],
        cheers: ['SO FRESH!', '🫧', 'SO CLEAN!', 'SPIN IT AGAIN!'],
        filler() { rise(api, 'sud', 46); api.later(() => api.callout('🫧 SPIN CYCLE! 🫧', 50, 9, 2600), 400); },
        wreck() {
          api.later(() => api.callout('🧦 YOU TURNED THE WHITES PINK 🧦', 50, 9, 2800), 500);
          api.sweep('v-foam', [{ transform: 'translateY(100%)' }, { transform: 'translateY(52%)', offset: 0.45 }, { transform: 'translateY(56%)', offset: 0.7 }, { transform: 'translateY(100%)' }], 5200);
          rise(api, 'sud', 30);
        },
      };
    },
  };

  // ---- Inside a dream: counting sheep, stairs to a door in the sky, and it gets stranger every round. ----
  V.dream = {
    scene: { name: 'Inside a dream', clothes: ['#c9b6ff', '#ff9fc0', '#9fd8ff', '#fff2a8', '#f4efe6', '#7bdff2', '#ffb38a', '#b8f0c8'], beams: ['#ffc8f0', '#a8e0ff'], hello: 'Am I dreaming, DJ? 💤' },
    art(r, { ground }) {
      const fall = (inner, fx, fy, fr, fd) => `<g class="sfall" style="--fx:${fx}px;--fy:${fy}px;--fr:${fr}deg;--fd:${fd}s">${inner}</g>`;
      const sheep = (k) => `<g class="dr ffast" style="--t:6s;--ft:1.6s;--dl:${-k * 2}s;--x0:56px;--y0:21px;--x1:106px;--y1:21px"><g class="bo" style="--t:1.5s;--dl:${-k * 2}s;--by:-7px"><ellipse cx="0" cy="0" rx="2.6" ry="1.8" fill="#fff"/><circle cx="-1.6" cy="-1" r="1.2" fill="#fff"/><circle cx="0.4" cy="-1.5" r="1.3" fill="#fff"/><circle cx="1.8" cy="-0.8" r="1.1" fill="#fff"/><ellipse cx="3" cy="-0.6" rx="1.1" ry="0.9" fill="#3a3046"/><circle cx="3.3" cy="-0.8" r="0.2" fill="#fff"/><path d="M-1.4 1.4 v1.6 M1.2 1.4 v1.6" stroke="#3a3046" stroke-width="0.5"/></g></g>`;
      const stairs = fall(`${[...Array(8)].map((_, i) => `<rect x="${24 + i * 2.6}" y="${33 - i * 2.8}" width="3.4" height="1" fill="#f4efe6"/><rect x="${24 + i * 2.6}" y="${34 - i * 2.8}" width="0.8" height="1.8" fill="#d9c2f5"/>`).join('')}`, -4, 10, -14, 0.5);
      const door = fall(`<rect x="44.4" y="3" width="7.2" height="11" fill="#fff8d0"/><g class="rng" style="--a:0;--b:1"><rect x="44.4" y="3" width="7.2" height="11" fill="#c8102e"/><circle cx="50.2" cy="8.8" r="0.5" fill="#ffd23f"/></g><g class="at" style="--at:2"><path d="M44.4 3 l-3.4 1.6 v10 l3.4 -0.6z" fill="#a50e26"/><polygon class="tw" style="--t:2s" points="44.4,14 51.6,14 58,24 40,24" fill="#fff8d0" opacity="0.25"/></g><rect x="43.8" y="2.4" width="8.4" height="12" fill="none" stroke="#f4efe6" stroke-width="0.7"/>`, 0, 24, 80, 0.3);
      const moon = `<g transform="translate(116 11)"><path d="M-0.11 -7.4 A7.4 7.4 0 1 0 6.56 3.43 A6.4 6.4 0 1 1 -0.11 -7.4z" fill="#fff6c8"/><g class="foff"><g class="rng" style="--a:0;--b:2"><path d="M-5.4 -0.6 q1 0.9 2 0" stroke="#8a6a2a" stroke-width="0.4" fill="none"/></g><g class="at" style="--at:3"><circle cx="-4.4" cy="-0.6" r="1.1" fill="#fff"/><circle class="bo" style="--t:2.4s;--bx:0.5px;--by:0px" cx="-4.6" cy="-0.6" r="0.5" fill="#111"/></g><path d="M-5 3 q0.9 0.5 1.6 0" stroke="#8a6a2a" stroke-width="0.4" fill="none"/></g><g class="fon"><path d="M-5.6 -1 q1 -1.2 2 0" stroke="#8a6a2a" stroke-width="0.4" fill="none"/><path d="M-5.6 2.4 q1.4 2 3 0.4" stroke="#8a6a2a" stroke-width="0.5" fill="none"/></g>
        <path d="M-5 -6 q-4 -5 2 -7 q-1 4 3 5z" fill="#ff8fb8"/><circle cx="-3" cy="-13" r="1" fill="#fff"/>${['Z', 'z', 'z'].map((z, i) => tx(-9 - i * 2.2, -5 - i * 2.4, z, 2.6 - i * 0.6, '#fff', F, `class="bo" style="--t:${1.6 + i * 0.3}s;--by:-1px" opacity="0.8"`)).join('')}</g>`;
      const bed = `<g transform="translate(120 31)"><g class="sw fgo" style="--o:50% 50%;--t:4s;--a0:-5deg;--a1:5deg;--fa:spin360 1.4s linear 2"><rect x="-8" y="-1" width="16" height="3" rx="0.6" fill="#7a4a2a"/><rect x="-8.6" y="-5" width="1.4" height="8" rx="0.5" fill="#5a3418"/><rect x="7.2" y="-3" width="1.4" height="6" rx="0.5" fill="#5a3418"/><rect x="-7" y="-2.8" width="4" height="2" rx="0.9" fill="#fff"/><path d="M-3.6 -1 q4 -4.4 10.8 -1.6 v1.6z" fill="#7bdff2"/><circle cx="-5" cy="-3.4" r="1.3" fill="#e8b48e"/><path d="M-6.2 -3.9 q1.2 -1.4 2.4 0" stroke="#3a2412" stroke-width="0.7" fill="none"/><g class="pon">${tx(-5, -6, '!', 3, '#c8102e')}</g></g></g>`;
      const fish = (k) => `<g class="at" style="--at:1"><g class="dr" style="--t:${16 + k * 5}s;--dl:${-k * 6}s;--x0:150px;--y0:${7 + k * 5}px;--x1:10px;--y1:${5 + k * 6}px"><g class="bo" style="--t:0.9s;--by:-0.8px"><ellipse rx="2.2" ry="1.2" fill="#ff9f1c"/><path class="sw" style="--o:0 50%;--t:0.3s;--a0:-20deg;--a1:20deg" d="M2 0 l2.2 -1.4 v2.8z" fill="#ff7a1e"/><circle cx="-1.2" cy="-0.3" r="0.3" fill="#111"/></g></g></g>`;
      const clock = `<g class="at" style="--at:2"><rect x="24" y="16.6" width="9" height="1" fill="#f4efe6"/><path d="M26 16.6 q-0.6 -3 2.6 -3 q3 0 2.6 3 q0.6 3 -0.6 6 q-1.4 1.4 -2 -1 q-0.2 -2 -1 -2 q-1.6 0 -1.6 -3z" fill="#ffd23f" stroke="#c9862a" stroke-width="0.3"/><path d="M28.6 15.2 v-1 M28.6 15.2 l0.8 0.5" stroke="#3a2412" stroke-width="0.3"/></g>`;
      const houses = `<g class="at" style="--at:4">${[...Array(9)].map((_, i) => `<g transform="translate(${28 + i * 12} 0)"><rect x="0" y="0" width="7" height="${3 + (i % 3)}" fill="#3a2a6a"/><path d="M-0.6 ${3 + (i % 3)} h8.2 l-4.1 3z" fill="#2a1c52"/><rect class="tw" style="--dl:${-i * 0.4}s" x="1.4" y="1" width="1.4" height="1.4" fill="#ffe98a"/><rect x="4.2" y="1" width="1.4" height="1.4" fill="#ffe98a" opacity="0.5"/></g>`).join('')}</g>`;
      const duck = `<g class="at" style="--at:5"><g class="bo" style="--t:2.6s;--by:-1px"><ellipse cx="34" cy="40" rx="9" ry="5" fill="#ffd23f"/><circle cx="40" cy="33.6" r="4" fill="#ffd23f"/><path d="M43.4 33.4 h3.4 l-3.2 1.8z" fill="#ff7a1e"/><circle cx="41" cy="32.6" r="0.6" fill="#111"/></g></g>`;
      const alarm = `<g class="pon"><g class="pgo" style="--o:50% 50%;--pa:vshake 0.08s linear infinite alternate"><circle cx="80" cy="14" r="8.6" fill="#c8102e"/><circle cx="80" cy="14" r="7" fill="#fff"/><path d="M80 14 v-4.6 M80 14 l3.4 1.6" stroke="#111" stroke-width="0.8" stroke-linecap="round"/><circle cx="73" cy="6.6" r="2.6" fill="#ffd23f"/><circle cx="87" cy="6.6" r="2.6" fill="#ffd23f"/><path d="M75 21 l-2 3 M85 21 l2 3" stroke="#c8102e" stroke-width="1.2" stroke-linecap="round"/></g>${tx(64, 9, 'BEEP', 2.6, '#fff', F, 'class="bk" style="--t:0.3s"')}${tx(97, 11, 'BEEP', 2.6, '#fff', F, 'class="bk" style="--t:0.3s;--dl:-0.15s"')}</g>`;
      let puffs = '';
      for (let i = 0; i < 18; i += 1) puffs += cloud(f1(r() * 160), f1(47 + r() * 50), f1(0.9 + r() * 1.4), '#fff', 0.35);
      return `<defs>${grad('drsky', [[0, '#3a2a7a'], [0.55, '#b86ac8'], [1, '#ffb8a8']])}</defs><rect width="160" height="42" fill="url(#drsky)"/><rect class="dn" style="--k:0.11" width="160" height="42" fill="#1fb8a8"/>${nstars(r, 36, 26)}
        ${houses}${moon}<path class="fon" d="M40 40 a40 34 0 0 1 80 0" fill="none" stroke="#ff6f91" stroke-width="1.4"/><path class="fon" d="M42.4 40 a37.6 32 0 0 1 75.2 0" fill="none" stroke="#ffd23f" stroke-width="1.4"/><path class="fon" d="M44.8 40 a35.2 30 0 0 1 70.4 0" fill="none" stroke="#7bdff2" stroke-width="1.4"/>
        ${cloud(34, 36.6, 1.6, '#fff', 0.9)}${stairs}${door}${clock}
        <path d="M70 24 h20 M72 21 v5 M78 21 v5 M84 21 v5 M88 21 v5 M70 22.4 h20" stroke="#f4efe6" stroke-width="0.6"/>${sheep(0)}${sheep(1)}${sheep(2)}
        <rect x="64" y="2" width="32" height="6" rx="3" fill="#fff" opacity="0.92"/><circle cx="70" cy="9.4" r="1" fill="#fff" opacity="0.9"/><circle cx="72.6" cy="11.4" r="0.6" fill="#fff" opacity="0.9"/>${tx(74.6, 6.1, 'SHEEP:', 2.2, '#5a3f9a')}${perRound(87, 6.1, ['12', '87', '344', '1,203', '9,999', '∞'], 2.6, '#ff4f9a', F)}
        ${fish(0)}${fish(1)}${fish(2)}${bed}${duck}
        <g class="dr" style="--t:70s;--x0:-20px;--y0:30px;--x1:170px;--y1:28px">${cloud(0, 0, 1.2, '#fff', 0.7)}</g><g class="dr" style="--t:95s;--dl:-40s;--x0:-20px;--y0:18px;--x1:170px;--y1:20px">${cloud(0, 0, 0.9, '#fff', 0.5)}</g>
        <g class="son"><path d="M58 0 l6 9 l-4 5 l7 8 M104 0 l-3 7 l5 4 l-4 9" stroke="#fff" stroke-width="0.4" fill="none" opacity="0.8"/></g>${alarm}
        <path d="M0 42 q10 -5 20 -1 q8 -5 18 0 q10 -4 20 0 q12 -5 24 0 q10 -4 20 0 q10 -5 20 0 q10 -4 18 0 q10 -4 20 1 V42z" fill="#e6d2fa"/>
        ${ground('#b79ae0', '#d9c2f5', puffs)}`;
    },
    vip: { name: 'The Sandman', line: 'Shhh. Play something to drift off to.', skin: '#d8c8f0', hair: '#f4f4f5', clothes: '#2a2a6a' },
    enter(api, p, { end, T }) {
      api.place(p, 30, -14);
      ride(api, p, '<svg viewBox="0 0 60 22"><ellipse cx="30" cy="14" rx="26" ry="7" fill="#fff"/><ellipse cx="16" cy="9" rx="11" ry="7" fill="#fff"/><ellipse cx="38" cy="7" rx="14" ry="8" fill="#fff"/></svg>', T + 3000, { w: '12cqw', under: true });
      api.later(() => { api.move(p, 50, 54, { speed: 14, then: 'idle' }); api.rain('starp', 30); }, T);
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2700);
      return T + 3300;
    },
    kit(api) {
      return {
        yells: ['WAKE UP!', 'NIGHTMARE!', 'PINCH ME!', 'BOOO!'],
        cheers: ['DREAMY!', '💤', 'DON\'T WAKE ME!', 'FIVE MORE MINUTES!'],
        filler() { api.rain('starp', 46); api.later(() => api.callout('✨ LUCID DREAM ✨', 50, 9, 2600), 400); },
        wreck() { api.later(() => api.callout('⏰ YOU WOKE EVERYONE UP ⏰', 50, 25, 2800), 600); api.sweep('v-white', [{ opacity: 0 }, { opacity: 0.9, offset: 0.08 }, { opacity: 0 }], 900); },
      };
    },
  };

  // ---- Courtroom: The People v. The DJ. The jury scores every pick and the evidence piles up. ----
  V.courtroom = {
    scene: { name: 'Courtroom', clothes: ['#1d2b53', '#3b3b3b', '#111', '#f4efe6', '#6b1a2a', '#5a6b8c', '#7a4a2a', '#c9a24a'], beams: ['#ffe9a8', '#fff'], hello: 'Order in the court, DJ! ⚖️' },
    art(r, { ground, rays }) {
      let panels = '';
      for (let x = 0; x < 160; x += 9) panels += `<rect x="${x + 0.6}" y="19" width="7.8" height="22" fill="#5a341c" stroke="#3e2210" stroke-width="0.3"/>`;
      const juror = (x, y, k) => `<g class="bo" style="--t:${1.4 + (k % 3) * 0.3}s;--dl:${-k * 0.2}s;--by:-0.4px"><path d="M${x - 2.2} ${y + 4} q0 -3 2.2 -3 q2.2 0 2.2 3z" fill="${['#1d2b53', '#6b1a2a', '#2f5a3a', '#5a6b8c', '#7a4a2a', '#3b3b3b', '#8a3f6a', '#c9a24a'][k]}"/><circle cx="${x}" cy="${y}" r="1.4" fill="${['#e8b48e', '#a86b43', '#f3d2b3', '#6b4423', '#c68a5a', '#f6dcc6', '#8d5a3a', '#e8b48e'][k]}"/><path d="M${x - 1.4} ${y - 0.4} q1.4 -1.8 2.8 0" stroke="${['#3a2412', '#111', '#c9a24a', '#111', '#5a3418', '#9a9a9a', '#111', '#b8452f'][k]}" stroke-width="0.8" fill="none"/>
        <g class="fon"><rect x="${x - 1.6}" y="${y - 5.4}" width="3.2" height="3.4" fill="#fff" stroke="#111" stroke-width="0.2"/>${tx(x, y - 2.8, '10', 2.2, '#1d6b3a')}</g><g class="pon"><rect x="${x - 1.6}" y="${y - 5.4}" width="3.2" height="3.4" fill="#fff" stroke="#111" stroke-width="0.2"/>${tx(x, y - 2.7, '0', 2.4, '#c8102e')}</g></g>`;
      let jury = '';
      for (let j = 0; j < 2; j += 1) for (let i = 0; i < 4; i += 1) jury += juror(27.4 + i * 6.6 + j * 2, 25 + j * 6, j * 4 + i);
      const jurybox = `<rect x="22" y="27.4" width="31" height="3" fill="#6b3f22"/>${jury.slice(0)}<rect x="22" y="34" width="33" height="8" fill="#7a4a2a"/><rect x="22" y="33.4" width="33" height="1" fill="#c9a24a"/>${[0, 1, 2, 3].map((i) => `<rect x="${23.4 + i * 8}" y="35.4" width="6.6" height="5.4" fill="#5a341c"/>`).join('')}<rect x="30" y="16" width="15" height="3.4" fill="#12202c"/>${tx(37.5, 18.7, 'JURY', 2.4, '#ffd23f')}`;
      // The judge, up behind the bench, banging away.
      const judge = `<circle cx="80" cy="9.4" r="8.6" fill="#c9a24a"/><circle cx="80" cy="9.4" r="7.6" fill="#1d2b53"/><circle cx="80" cy="9.4" r="5" fill="#111"/><circle cx="80" cy="9.4" r="1.8" fill="#c8102e"/><circle cx="80" cy="9.4" r="0.4" fill="#fff"/><path id="crarc" d="M73.6 9.4 a6.4 6.4 0 0 1 12.8 0" fill="none"/><text ${F} font-size="1.5" fill="#ffd23f" text-anchor="middle"><textPath href="#crarc" startOffset="50%">IN GROOVE WE TRUST</textPath></text>
        <path d="M71 26 q0 -9 9 -9 q9 0 9 9z" fill="#15151c"/><path d="M78 17.4 l2 3 l2 -3z" fill="#fff"/><circle cx="80" cy="13.6" r="2.8" fill="#e8b48e"/><path d="M76.6 14.4 q-1.2 -5.4 3.4 -5.4 q4.6 0 3.4 5.4 q-0.4 -3 -3.4 -3 q-3 0 -3.4 3z" fill="#f4f4f5"/>${[0, 1].map((i) => `<circle cx="${76.6 + i * 6.8}" cy="15" r="0.9" fill="#f4f4f5"/><circle cx="${76.4 + i * 7.2}" cy="16.4" r="0.8" fill="#f4f4f5"/>`).join('')}
        <g class="foff"><path d="M78.6 14.6 h1 M80.6 14.6 h1" stroke="#111" stroke-width="0.3"/><path d="M79 16 h2" stroke="#7a3a2a" stroke-width="0.3"/></g><g class="fon"><path d="M78.6 14.4 q0.5 -0.6 1 0 M80.6 14.4 q0.5 -0.6 1 0" stroke="#111" stroke-width="0.3" fill="none"/><path d="M78.8 15.6 q1.2 1.2 2.4 0" stroke="#7a3a2a" stroke-width="0.4" fill="none"/></g>
        <g class="sw ffast" style="--o:0 100%;--t:0.9s;--ft:0.18s;--a0:-34deg;--a1:6deg"><rect x="88" y="19.4" width="6" height="0.8" fill="#7a4a2a" transform="rotate(-30 88 19.8)"/><g class="sfall" style="--fx:22px;--fy:-6px;--fr:400deg;--fd:0.3s"><rect x="92" y="14.6" width="2.4" height="3.6" rx="0.4" fill="#5a341c" transform="rotate(-30 93 16.4)"/></g></g>
        <rect x="60" y="22.6" width="40" height="5" fill="#7a4a2a"/><rect x="59" y="21.8" width="42" height="1.2" fill="#c9a24a"/><rect x="92.6" y="20.8" width="4" height="1" rx="0.3" fill="#5a341c"/>`;
      const flag = (x, c1, c2) => `<line x1="${x}" y1="3" x2="${x}" y2="26" stroke="#c9a24a" stroke-width="0.5"/><circle cx="${x}" cy="2.8" r="0.7" fill="#c9a24a"/><path class="sw ffast" style="--o:0 0;--t:2.4s;--ft:0.4s;--a0:-3deg;--a1:5deg" d="M${x} 4 q3 1 4.6 0 v9 q-2 1.6 -4.6 3z" fill="${c1}"/><path d="M${x} 4 q1 0.6 1.6 0.4 v10.4 l-1.6 1z" fill="${c2}"/>`;
      const exhibit = (i, x, inner) => `<g class="at" style="--at:${i + 1}"><g transform="translate(${x} 33)">${inner}</g>${tx(x, 36.6, 'ABCDE'[i], 1.5, '#fff')}</g>`;
      const table = `<rect x="106" y="33.6" width="32" height="1.2" fill="#c9a24a"/><rect x="106" y="34.8" width="32" height="7.2" fill="#6b3f22"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${108.4 + i * 6}" y="35" width="3.2" height="2.2" fill="#c8102e" class="at" style="--at:${i + 1}"/>`).join('')}
        ${exhibit(0, 110, '<circle r="2.2" cy="-2.2" fill="#111"/><circle r="0.7" cy="-2.2" fill="#c8102e"/>')}${exhibit(1, 116, '<rect x="-2.2" y="-3" width="4.4" height="3" rx="0.3" fill="#3b3b3b"/><circle cx="-0.9" cy="-1.5" r="0.6" fill="#f4efe6"/><circle cx="0.9" cy="-1.5" r="0.6" fill="#f4efe6"/>')}${exhibit(2, 122, '<path d="M-1.8 0 v-2 a1.8 1.8 0 0 1 3.6 0 v2" stroke="#111" stroke-width="0.6" fill="none"/><rect x="-2.4" y="-1.6" width="1.2" height="1.8" rx="0.4" fill="#c8102e"/><rect x="1.2" y="-1.6" width="1.2" height="1.8" rx="0.4" fill="#c8102e"/>')}${exhibit(3, 128, '<path d="M-2.4 0 h4.4 q0.6 -1.6 -1.4 -1.8 l-1.4 -2.4 h-1.6z" fill="#ff4fb4"/><rect x="-2.4" y="-0.3" width="4.6" height="0.5" fill="#fff"/>')}${exhibit(4, 134, '<ellipse cx="0" cy="-1.4" rx="2.2" ry="1.3" fill="#ffd23f"/><circle cx="1.8" cy="-2.6" r="0.9" fill="#ffd23f"/><path d="M2.6 -2.6 l1 0.2 l-1 0.4z" fill="#ff7a1e"/><path d="M1.6 -3.4 l0.3 -0.8 l0.4 0.7" fill="#c8102e"/><path d="M-0.6 -0.2 v1 M0.6 -0.2 v1" stroke="#ff7a1e" stroke-width="0.3"/>')}`;
      const scales = `<g transform="translate(122 7)"><rect x="-0.4" y="0" width="0.8" height="11" fill="#c9a24a"/><rect x="-3" y="11" width="6" height="1" fill="#c9a24a"/><g class="sw fgo" style="--o:50% 0;--t:3.4s;--a0:-7deg;--a1:7deg;--fa:vsway 0.3s ease-in-out infinite alternate"><rect x="-8" y="0.4" width="16" height="0.7" fill="#c9a24a"/><path d="M-8 1 l-2.4 5 h4.8z M8 1 l-2.4 5 h4.8z" fill="none" stroke="#c9a24a" stroke-width="0.25"/><path d="M-10.6 6 a2.6 1.6 0 0 0 5.2 0z M5.4 6 a2.6 1.6 0 0 0 5.2 0z" fill="#c9a24a"/>${tx(-8, 5.6, '♪', 2.4, '#fff')}</g><circle r="1" fill="#e2c36a"/></g>`;
      const sketch = `<g class="at" style="--at:3"><path d="M107 33 l3.4 -13 M117 33 l-3.4 -13" stroke="#7a4a2a" stroke-width="0.5"/><rect x="107.4" y="19.6" width="9.2" height="9.6" fill="#f4efe2" stroke="#7a4a2a" stroke-width="0.3"/><circle cx="112" cy="22.6" r="1.3" fill="none" stroke="#3b3b3b" stroke-width="0.3"/><path d="M112 24 v3 M109.6 25 h4.8 M110 22.4 a2 2 0 0 1 4 0" stroke="#3b3b3b" stroke-width="0.3" fill="none"/><rect x="109" y="27.2" width="6" height="1.2" fill="none" stroke="#3b3b3b" stroke-width="0.25"/></g>`;
      const steno = `<g class="soff"><rect x="127" y="27" width="6" height="3" rx="0.4" fill="#3b3b3b"/><g class="gr" style="--o:50% 100%;--s0:1;--ds:0.22"><rect x="128.6" y="24" width="2.8" height="3" fill="#fff"/><path d="M129 25 h2 M129 26 h1.4" stroke="#9a9a9a" stroke-width="0.2"/></g>${[0, 1, 2].map((i) => `<rect class="bk" style="--t:${0.24 + i * 0.07}s" x="${127.8 + i * 1.6}" y="28" width="1" height="0.6" fill="#f4efe6"/>`).join('')}</g>`;
      return `<rect width="160" height="42" fill="#efe6d2"/><rect y="18.4" width="160" height="23.6" fill="#6b3f22"/>${panels}<rect y="18" width="160" height="1" fill="#c9a24a"/>${[26, 54, 106, 134].map((x) => `<rect x="${x - 1.6}" y="0" width="3.2" height="18" fill="#e2d6ba"/><rect x="${x - 2.2}" y="16.6" width="4.4" height="1.4" fill="#d2c4a2"/>`).join('')}
        <rect x="56" y="1" width="48" height="0" fill="none"/>${judge}${flag(63, '#1d2b53', '#c8102e')}${flag(97, '#6b1a2a', '#c9a24a')}
        <rect x="28" y="2.4" width="24" height="11" fill="#12202c" stroke="#c9a24a" stroke-width="0.4"/>${tx(40, 5.6, 'THE PEOPLE', 1.9, '#fff', S)}${tx(40, 7.9, 'v. THE DJ', 1.9, '#fff', S)}${perRound(40, 11.6, ['COUNT 1 OF 5', 'COUNT 2 OF 5', 'COUNT 3 OF 5', 'COUNT 4 OF 5', 'COUNT 5 OF 5', 'THE VERDICT'], 1.8, '#7dff9a')}
        ${jurybox}${scales}${sketch}${table}${steno}
        <g transform="translate(135 21)"><path d="M-2.4 12.6 v-7 q0 -2.4 2.4 -2.4 q2.4 0 2.4 2.4 v7z" fill="#2a3a5a"/><circle cy="1.2" r="1.7" fill="#a86b43"/><path d="M-1.9 0.6 q1.9 -2.6 3.8 0 l0.5 0.3 h-4.8z" fill="#1d2b53"/><rect x="-1.4" y="0.9" width="2.8" height="0.7" rx="0.3" fill="#111"/><path d="M-2.2 7 h4.4" stroke="#1a2440" stroke-width="1.1" stroke-linecap="round"/><path d="M0.6 4.6 l0.5 0.9 l-0.5 0.5 l-0.5 -0.5z" fill="#ffd23f"/></g><rect x="118.6" y="29.6" width="13" height="2.8" fill="#12202c"/>${tx(125.1, 31.8, 'EVIDENCE', 1.7, '#ffd23f')}
        <g class="son"><rect x="66" y="3.4" width="28" height="7" fill="none" stroke="#c8102e" stroke-width="0.8" transform="rotate(-12 80 7)"/>${tx(80, 9, 'GUILTY', 5, '#c8102e', F, 'transform="rotate(-12 80 7)"')}</g>
        ${ground('#5a341c', '#8a5a34', `${rays(10, '#6b3f22', 0.4)}${checker('#7a4a2a', 10, 5, 0.5)}`)}`;
    },
    vip: { name: 'Judge Rhonda Vinyl', line: 'Order! ORDER! …Fine. One more song.', skin: '#8d5a3a', hair: '#f4f4f5', clothes: '#15151c' },
    enter(api, p, { end, T }) {
      api.place(p, 110, 60);
      api.venue.classList.add('freeze');
      api.callout('ALL RISE!', 50, 14, 2000);
      api.later(() => { api.venue.classList.remove('freeze'); api.move(p, 70, 60, { speed: 16, then: 'idle' }); api.burst('🔨', 60, 40); }, T + 600);
      api.later(() => api.move(p, ...end, { speed: 13, then: 'idle' }), T + 2400);
      return T + 3300;
    },
    kit(api) {
      return {
        yells: ['OBJECTION!', 'GUILTY!', 'LOCK HIM UP!', 'MISTRIAL!'],
        cheers: ['NOT GUILTY!', '⚖️', 'SUSTAINED!', 'CASE CLOSED!'],
        filler() { api.rain('page', 40); api.later(() => api.callout('⚖️ NOT GUILTY! TENS ACROSS THE JURY ⚖️', 50, 9, 2600), 400); },
        wreck() { api.later(() => api.callout('🔨 GUILTY! CONTEMPT OF COURT 🔨', 50, 30, 2800), 500); api.rain('page', 24); api.later(() => api.burst('🔨', 62, 20), 900); },
      };
    },
  };

  // ---- Time machine: the big window shows a different era every round, from the dinosaurs to the year 3024. ----
  V.timemachine = {
    scene: { name: 'Time machine', clothes: ['#7a4a2a', '#c9a24a', '#2ee6ff', '#f4efe6', '#6a3d8f', '#ff6f91', '#1d3b6e', '#3b3b3b'], beams: ['#7dffe0', '#ffb347'], hello: 'When are we, DJ? ⏳' },
    art(r, { ground, rays }) {
      const era = (a, inner) => `<g class="rng" style="--a:${a};--b:${a}">${inner}</g>`;
      const palm = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 q-0.6 -5 0.4 -9" stroke="${c}" stroke-width="0.9" fill="none"/>${[-70, -30, 10, 50, 100, 140].map((a) => `<path d="M0.4 -9 q3 -1.6 5 1" stroke="${c}" stroke-width="0.8" fill="none" transform="rotate(${a} 0.4 -9)"/>`).join('')}</g>`;
      const dinoAge = `<rect x="46" y="6" width="68" height="21" fill="#ff9a5a"/><circle cx="100" cy="11" r="3.4" fill="#ffe98a"/><path d="M46 27 l12 -13 l3 0 l4 -3 l3 3 l12 13z" fill="#5a3a3a"/><path d="M61.4 14 l1 -2 l2.4 -1 l2 1.6 l0.4 1.4z" fill="#ff5a1e"/><g class="bo" style="--t:2s;--by:-1.6px"><circle cx="63.6" cy="9" r="1.8" fill="#6b5a5a" opacity="0.7"/><circle cx="65.6" cy="6.6" r="1.4" fill="#6b5a5a" opacity="0.5"/></g>
        <path d="M46 27 q14 -5 30 -2 q20 -4 38 0 V27z" fill="#3f6a34"/>${palm(52, 26, 0.8, '#24481e')}${palm(108, 26, 0.9, '#24481e')}
        <g class="bo" style="--t:1.8s;--by:-0.5px"><path d="M84 24.6 q0 -4 5 -4 q5 0 6 3.4 l4 1.6 h-13z" fill="#2c5a3a"/><path class="sw" style="--o:100% 100%;--t:2.6s;--a0:-5deg;--a1:7deg" d="M85.6 22 q-2 -5 -1 -9 l1.6 0.2 q-0.4 4 1.4 7.6z" fill="#2c5a3a"/><ellipse cx="84.4" cy="12.6" rx="1.6" ry="1" fill="#2c5a3a"/><path d="M87 24.4 v2.4 M92 24.4 v2.4" stroke="#2c5a3a" stroke-width="1.1"/></g>
        <g class="dr" style="--t:11s;--x0:44px;--y0:10px;--x1:118px;--y1:8px"><path class="sw" style="--o:100% 50%;--t:0.5s;--a0:-18deg;--a1:20deg" d="M0 0 l-4 -1 l1.6 1.8z" fill="#3a2a2a"/><path class="sw" style="--o:0 50%;--t:0.5s;--a0:18deg;--a1:-20deg" d="M0 0 l4 -1 l-1.6 1.8z" fill="#3a2a2a"/></g>`;
      const egypt = `<rect x="46" y="6" width="68" height="21" fill="#ffd98a"/><circle cx="62" cy="11" r="3.6" fill="#fff6c8"/><path d="M46 27 h68 v-4 q-30 -3 -68 0z" fill="#e2b25a"/><path d="M76 24 l13 -15 l13 15z" fill="#d9a04a"/><path d="M89 9 l13 15 h-6z" fill="#b8822e"/><path d="M96 24.6 l9 -10 l9 10z" fill="#e2b25a"/><path d="M105 14.6 l9 10 h-4z" fill="#c08a34"/><path d="M58 24.6 l7 -8 l7 8z" fill="#e8bc6a"/><path d="M58 24.6 l7 -8 l-1 8z" fill="#f2cc80" opacity="0.6"/>
        <path d="M48 26.4 h8 l-1 -2 h-3 l-0.6 -2.4 q-1.6 -0.4 -1.8 1.2 l0.2 1.2 h-1.4z" fill="#b8822e"/>${palm(112, 26.6, 0.6, '#3f6a34')}<path d="M46 26 q34 -1.4 68 0 v1 h-68z" fill="#3aa0c8"/>
        ${[0, 1, 2].map((i) => `<g class="dr" style="--t:${9 + i * 2}s;--dl:${-i * 3}s;--x0:${70 - i * 3}px;--y0:24px;--x1:${86 - i * 2}px;--y1:${12 + i * 3}px"><rect x="-0.8" y="-0.6" width="1.6" height="1.2" fill="#f2cc80"/><circle cx="-1.4" cy="-0.2" r="0.5" fill="#5a3418"/></g>`).join('')}`;
      const medieval = `<rect x="46" y="6" width="68" height="21" fill="#9ab8d0"/>${cloud(60, 10, 0.7, '#fff', 0.8)}${cloud(104, 12, 0.6, '#fff', 0.7)}<path d="M46 27 q16 -8 34 -5 q18 -5 34 2 V27z" fill="#4a7a3a"/>
        <rect x="74" y="13" width="12" height="10" fill="#8a8f98"/><rect x="71" y="10" width="4" height="13" fill="#9aa0aa"/><rect x="85" y="10" width="4" height="13" fill="#9aa0aa"/>${[71, 73, 85, 87].map((x) => `<rect x="${x}" y="9" width="1" height="1.2" fill="#9aa0aa"/>`).join('')}${[75, 77.2, 79.4, 81.6, 83.8].map((x) => `<rect x="${x}" y="12" width="1.2" height="1.2" fill="#8a8f98"/>`).join('')}<path d="M78.4 23 v-4 a1.6 1.6 0 0 1 3.2 0 v4z" fill="#3a2a1a"/>
        <line x1="73" y1="9" x2="73" y2="5.6" stroke="#3a2a1a" stroke-width="0.3"/><path class="sw" style="--o:0 50%;--t:1.2s;--a0:-8deg;--a1:8deg" d="M73 5.6 h3.4 l-1 1 l1 1 h-3.4z" fill="#c8102e"/><line x1="87" y1="9" x2="87" y2="5.6" stroke="#3a2a1a" stroke-width="0.3"/><path class="sw" style="--o:0 50%;--t:1.4s;--a0:-8deg;--a1:8deg" d="M87 5.6 h3.4 l-1 1 l1 1 h-3.4z" fill="#ffd23f"/>
        <g transform="translate(56 24)"><path d="M-3 0 h6 M-2 0 l2 -4 l2 4" stroke="#5a3418" stroke-width="0.6" fill="none"/><g class="sw" style="--o:40% 100%;--t:1.6s;--a0:-50deg;--a1:30deg"><path d="M0 -4 l5 -3" stroke="#5a3418" stroke-width="0.6"/><circle cx="5.2" cy="-7.2" r="0.8" fill="#3b3b3b"/></g></g>
        <g class="bo" style="--t:0.5s;--by:-0.5px"><ellipse cx="102" cy="23.4" rx="2.6" ry="1.3" fill="#5a3418"/><path d="M100.4 24 v2 M103.6 24 v2" stroke="#5a3418" stroke-width="0.6"/><circle cx="104.6" cy="21.8" r="1" fill="#5a3418"/><rect x="101.2" y="19.6" width="1.4" height="2.8" fill="#c0c6d0"/><circle cx="101.9" cy="19" r="0.8" fill="#c0c6d0"/><line x1="103" y1="21" x2="108" y2="18.6" stroke="#c0c6d0" stroke-width="0.3"/></g>`;
      const disco = `<rect x="46" y="6" width="68" height="21" fill="#3a1458"/>${[...Array(40)].map((_, i) => `<rect class="bk" style="--t:${(0.5 + (i % 5) * 0.2).toFixed(1)}s;--dl:${(-(i % 7) * 0.13).toFixed(2)}s" x="${46 + (i % 10) * 6.8}" y="${19 + Math.floor(i / 10) * 2}" width="6.6" height="1.9" fill="${['#ff2e88', '#2ee6ff', '#ffd23f', '#a855f7', '#ff9f1c'][i % 5]}" opacity="0.8"/>`).join('')}
        <line x1="80" y1="6" x2="80" y2="9" stroke="#c0c6d0" stroke-width="0.3"/><circle cx="80" cy="11.6" r="2.8" fill="#dfe6ee"/><path d="M77.4 11 h5.2 M77.6 12.6 h4.8 M79 9 v5.2 M81 9 v5.2" stroke="#8a94a2" stroke-width="0.25"/><g class="sp" style="--t:6s"><circle cx="80" cy="11.6" r="14" fill="none"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<polygon points="80,11.6 94,10.6 94,12.6" fill="#fff" opacity="0.16" transform="rotate(${a} 80 11.6)"/>`).join('')}</g>
        ${[56, 66, 94, 104].map((x, i) => `<g class="bo" style="--t:0.42s;--dl:${-i * 0.1}s;--by:-0.8px"><circle cx="${x}" cy="13.6" r="2" fill="#111"/><path d="M${x - 1.6} 19.4 l0.6 -4 h2 l0.6 4z" fill="#111"/><path d="M${x - 1} 16 l${i % 2 ? -3 : 3} -3" stroke="#111" stroke-width="0.7"/><path d="M${x - 0.8} 19 l-1 3.4 M${x + 0.8} 19 l1.4 3.4" stroke="#111" stroke-width="0.8"/></g>`).join('')}`;
      const synth = `<defs>${grad('tmsun', [[0, '#ffe14a'], [1, '#ff2e88']])}</defs><rect x="46" y="6" width="68" height="21" fill="#1a0a3a"/><circle cx="80" cy="18" r="7" fill="url(#tmsun)"/>${[14.4, 16.2, 17.8, 19.2].map((y, i) => `<rect x="72" y="${y}" width="16" height="${0.4 + i * 0.16}" fill="#1a0a3a"/>`).join('')}<rect x="46" y="20" width="68" height="7" fill="#12062a"/>
        <path d="M46 20 l7 -5 l5 3 l6 -6 l5 8 M114 20 l-6 -6 l-5 4 l-6 -5 l-5 7" stroke="#2ee6ff" stroke-width="0.3" fill="#12062a"/>${[...Array(11)].map((_, i) => `<line x1="80" y1="20" x2="${46 + i * 6.8}" y2="27" stroke="#ff2e88" stroke-width="0.25"/>`).join('')}${[21, 22.6, 24.6].map((y) => `<line x1="46" y1="${y}" x2="114" y2="${y}" stroke="#ff2e88" stroke-width="0.25"/>`).join('')}
        ${palm(52, 27, 0.8, '#000')}${palm(109, 27, 0.9, '#000')}<g class="dr" style="--t:3s;--x0:118px;--y0:25px;--x1:40px;--y1:25px"><path d="M0 0 h6 l-0.8 -1 h-1.2 l-0.8 -1 h-1.6 l-1 1z" fill="#ff2e88"/><rect x="5.4" y="-0.6" width="0.8" height="0.4" fill="#fff"/></g>`;
      const future = `<rect x="46" y="6" width="68" height="21" fill="#0a1a3a"/>${nstars(r, 14, 10, 0, 48, 112).replace(/cy="/g, 'transform="translate(0 6)" cy="')}<circle cx="100" cy="11" r="3" fill="#ffb38a"/><ellipse cx="100" cy="11" rx="5.4" ry="1.2" fill="none" stroke="#ffe98a" stroke-width="0.4" transform="rotate(-18 100 11)"/>
        ${[[50, 12], [56, 16], [62, 9], [69, 14], [77, 11], [84, 15], [90, 13], [97, 17], [104, 12], [109, 15]].map(([x, h], i) => `<path d="M${x} 27 v${-h} l${2 + (i % 2)} -${1 + (i % 3)} l${2 + (i % 2)} ${1 + (i % 3)} v${h}z" fill="${i % 2 ? '#1a3a6a' : '#12284e'}"/>${[0, 1, 2].map((k) => `<rect class="${(i + k) % 3 ? '' : 'tw'}" x="${x + 1}" y="${27 - h + 2 + k * 3}" width="${2 + (i % 2) * 2}" height="0.6" fill="#7dffe0"/>`).join('')}`).join('')}
        ${[0, 1, 2].map((i) => `<g class="dr" style="--t:${3 + i}s;--dl:${-i * 1.3}s;--x0:${i % 2 ? 118 : 40}px;--y0:${10 + i * 4}px;--x1:${i % 2 ? 40 : 118}px;--y1:${9 + i * 4}px"><ellipse rx="1.8" ry="0.6" fill="#ff6f91"/><rect x="-0.6" y="-0.9" width="1.2" height="0.6" rx="0.3" fill="#bfe6ff"/><rect x="${i % 2 ? 1.6 : -4.6}" y="-0.15" width="3" height="0.3" fill="#7dffe0" opacity="0.6"/></g>`).join('')}
        <rect x="72" y="7.4" width="16" height="4.4" fill="#ff2e88" opacity="0.5" class="tw"/>${tx(80, 10.8, 'DJ-9000', 2, '#fff')}`;
      const gear = (x, y, rr, t, rev) => `<g class="sp ffast" style="--t:${t}s;--ft:0.5s${rev ? ';animation-direction:reverse' : ''}"><circle cx="${x}" cy="${y}" r="${rr}" fill="#b8862e" stroke="#7a5a1e" stroke-width="0.4" stroke-dasharray="${f1(rr * 0.5)} ${f1(rr * 0.28)}"/><circle cx="${x}" cy="${y}" r="${f1(rr * 0.72)}" fill="#c9a24a"/><circle cx="${x}" cy="${y}" r="${f1(rr * 0.25)}" fill="#3a2a1a"/><path d="M${x - rr * 0.7} ${y} h${rr * 1.4} M${x} ${y - rr * 0.7} v${rr * 1.4}" stroke="#7a5a1e" stroke-width="0.4"/></g>`;
      const gauge = (x, y, rr, k) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="#c9a24a"/><circle cx="${x}" cy="${y}" r="${rr - 0.6}" fill="#f4efe2"/><path d="M${x - rr + 1.2} ${y + 0.6} a${rr - 1.2} ${rr - 1.2} 0 0 1 ${2 * rr - 2.4} 0" stroke="#c8102e" stroke-width="0.4" fill="none" stroke-dasharray="1 0.6"/><g class="sw pgo" style="--o:50% 100%;--t:${1.2 + k * 0.5}s;--a0:${-50 + k * 10}deg;--a1:${40 - k * 6}deg;--pa:spin360 0.3s linear infinite"><rect x="${x - 0.2}" y="${y - rr + 1}" width="0.4" height="${rr - 1}" fill="#111"/></g><circle cx="${x}" cy="${y}" r="0.5" fill="#111"/>`;
      const tube = (x, k) => `<rect x="${x - 1.2}" y="35.4" width="2.4" height="1.4" fill="#3a2a1a"/><g class="soff"><path d="M${x - 1} 35.4 v-4.4 a1 1 0 0 1 2 0 v4.4z" fill="#ffb347" opacity="0.5"/><rect class="pu" style="--t:${0.8 + k * 0.3}s;--p0:1;--p1:1;--q0:0.4" x="${x - 0.3}" y="31.6" width="0.6" height="3.4" fill="#ff7a1e"/></g><g class="son"><path d="M${x - 1} 35.4 v-4.4 a1 1 0 0 1 2 0 v4.4z" fill="#3b3b3b" opacity="0.7"/><path d="M${x - 0.8} 32 l1.6 2 M${x + 0.6} 31.6 l-1 1.6" stroke="#111" stroke-width="0.25"/></g>`;
      const left = `<rect x="22" y="4" width="22" height="38" rx="1" fill="#2a3a40" stroke="#b8862e" stroke-width="0.5"/>${[[23.4, 5.4], [42.6, 5.4], [23.4, 40.6], [42.6, 40.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.5" fill="#c9a24a"/>`).join('')}${gauge(33, 12, 5.4, 0)}${gauge(27.4, 22, 2.8, 1)}${gauge(38.6, 22, 2.8, 2)}
        <rect x="25" y="27" width="16" height="2.4" rx="1.2" fill="#12202c"/><rect class="mv" style="--dx:2.4px" x="25.4" y="27.3" width="3.6" height="1.8" rx="0.9" fill="#7dffe0"/>${tube(27, 0)}${tube(31, 1)}${tube(35, 2)}${tube(39, 3)}<rect x="24" y="36.8" width="18" height="1" fill="#b8862e"/>`;
      const right = `<rect x="116" y="4" width="22" height="38" rx="1" fill="#2a3a40" stroke="#b8862e" stroke-width="0.5"/>${gear(122, 10, 4, 5)}${gear(128.6, 13.6, 3, 3.75, true)}${gear(133.4, 9, 2.4, 3)}
        <rect x="125.6" y="34" width="3" height="8" fill="#5a4a3a"/>${[0, 1, 2, 3].map((i) => `<ellipse cx="127.1" cy="${33 - i * 1.6}" rx="${3.4 - i * 0.6}" ry="0.7" fill="none" stroke="#c9a24a" stroke-width="0.5"/>`).join('')}<circle cx="127.1" cy="24.6" r="1.8" fill="#c0c6d0"/>
        <path class="bk" style="--t:0.24s" d="M127.1 22.8 l-2 -2.4 l1.6 -0.6 l-2.4 -3" stroke="#bfe6ff" stroke-width="0.4" fill="none"/><path class="bk" style="--t:0.24s;--dl:-0.12s" d="M128.6 23.6 l3 -1.6 l-0.6 -1.6 l3.4 -1.4" stroke="#bfe6ff" stroke-width="0.4" fill="none"/><path class="fon bk" style="--t:0.12s" d="M125.4 24 l-6 -1 l1 -2 l-4 -1 M128.8 25.6 l5 3 l1 -1.4 l2.6 2" stroke="#fff" stroke-width="0.5" fill="none"/>
        <g transform="translate(120.4 36)"><rect x="-1.6" y="0" width="3.2" height="6" fill="#12202c"/><g class="rt" style="--o:50% 100%;--dr:14deg"><g transform="rotate(-35)"><rect x="-0.4" y="-7" width="0.8" height="7" fill="#c0c6d0"/><circle cy="-7.4" r="1.2" fill="#c8102e"/></g></g></g>
        <circle class="pon bk" style="--t:0.2s" cx="134" cy="30" r="2.2" fill="#ff2a2a"/><circle cx="134" cy="30" r="2.4" fill="none" stroke="#3a2a1a" stroke-width="0.5"/><rect x="131.4" y="34" width="5.2" height="8" fill="#12202c"/>${tx(134, 37.4, '⚡', 2.6, '#ffd23f')}`;
      return `<rect width="160" height="42" fill="#1c2a30"/>${[...Array(9)].map((_, i) => `<rect x="${i * 20 - 2}" y="0" width="1" height="42" fill="#24363c"/>`).join('')}<path d="M0 3 h160 M0 39 h160" stroke="#b8862e" stroke-width="1.2"/>
        ${gear(12, 30, 7, 9)}${gear(150, 30, 7, 9, true)}${left}${right}
        <rect x="44" y="4.6" width="72" height="24" rx="2.4" fill="#b8862e"/><clipPath id="tmwin"><rect x="46" y="6" width="68" height="21" rx="1.6"/></clipPath><g clip-path="url(#tmwin)">${era(0, dinoAge)}${era(1, egypt)}${era(2, medieval)}${era(3, disco)}${era(4, synth)}${era(5, future)}
        <g class="fon"><rect x="46" y="6" width="68" height="21" fill="#0a1a3a" opacity="0.6"/><g class="sp" style="--t:0.9s"><circle cx="80" cy="16.5" r="36" fill="none"/>${[0, 60, 120, 180, 240, 300].map((a, i) => `<path d="M80 16.5 q10 -8 30 -4 q-16 2 -30 4z" fill="${['#7dffe0', '#fff', '#ff6f91'][i % 3]}" opacity="0.8" transform="rotate(${a} 80 16.5)"/>`).join('')}</g></g>
        <g class="pon"><rect x="46" y="6" width="68" height="21" fill="#3b3b44"/>${[...Array(10)].map((_, i) => `<rect class="bk" style="--t:${0.1 + (i % 4) * 0.05}s" x="46" y="${6.6 + i * 2.1}" width="68" height="${0.5 + (i % 3) * 0.4}" fill="#fff" opacity="0.5"/>`).join('')}${tx(80, 15.6, 'PARADOX', 5, '#ff2a2a', M, 'class="bk" style="--t:0.4s"')}${tx(80, 21, 'ERR: YEAR NOT FOUND', 2, '#fff', M)}</g></g>
        <rect x="64" y="0.6" width="32" height="4.6" rx="0.8" fill="#0a0f12" stroke="#b8862e" stroke-width="0.5"/><g class="poff">${perRound(80, 4.2, ['65,000,000 BC', '2560 BC', '1347 AD', '1977 AD', '1985 AD', '3024 AD'], 2.8, '#ff9a2e')}</g><g class="pon">${tx(80, 4.2, '??:??:????', 2.8, '#ff2a2a', M, 'class="bk" style="--t:0.2s"')}</g>
        ${ground('#24363c', '#34484e', `${rays(12, '#b8862e', 0.3)}${[52, 66, 82].map((y) => `<line x1="${f1(22 - ((y - 42) * 22) / 58)}" y1="${y}" x2="${f1(138 + ((y - 42) * 22) / 58)}" y2="${y}" stroke="#b8862e" stroke-width="0.3" opacity="0.6"/>`).join('')}`)}`;
    },
    vip: { name: 'Professor Paradox', line: "I've heard tomorrow's hits. Yours had better be good.", skin: '#f3d2b3', hair: '#f4f4f5', clothes: '#7a4a2a' },
    enter(api, p, { end, T }) {
      api.place(p, 50, 62);
      p.el.classList.add('hidden-in');
      api.later(() => { api.sweep('v-white', [{ opacity: 0 }, { opacity: 0.85, offset: 0.2 }, { opacity: 0 }], 700); api.burst('⚡', 44, 56); api.burst('⚡', 56, 58); }, T + 300);
      api.later(() => { p.el.classList.remove('hidden-in'); api.burst('💨', 50, 60); api.say(p, 'WHAT YEAR IS IT?!', 1500); }, T + 600);
      api.later(() => api.move(p, ...end, { speed: 13, then: 'idle' }), T + 2000);
      return T + 3000;
    },
    kit(api) {
      const raptor = '<svg viewBox="0 0 40 26"><path d="M2 12 q8 -2 14 2 q4 -8 12 -8 l6 -4 l4 2 l-1 4 l-5 1 q-2 5 -8 7 l-2 8 h-3 l1 -7 l-5 0 l-2 7 h-3 l2 -8 q-6 0 -10 -4z" fill="#4a9a4a"/><circle cx="33" cy="5" r="1" fill="#111"/><path d="M22 14 l4 2" stroke="#2c5a3a" stroke-width="1.4"/></svg>';
      return {
        yells: ['PARADOX!', 'WRONG CENTURY!', 'GO BACK!', 'BOOO!'],
        cheers: ['TIMELESS!', '⏳', 'AHEAD OF ITS TIME!', 'PLAY IT YESTERDAY!'],
        filler() { api.rain('sprk', 44); api.later(() => api.callout('⏩ TIME WARP! A HIT IN EVERY ERA ⏩', 50, 9, 2600), 400); },
        wreck() {
          api.later(() => api.callout('⚠️ PARADOX: YOU ARE YOUR OWN GRANDPA ⚠️', 50, 30, 2800), 500);
          api.later(() => { api.burst('💥', 80, 30); api.burst('💨', 24, 30); }, 800);
          api.across('raptor', raptor, 72, 2400, { delay: 1200 });
          api.across('raptor flipx', raptor, 82, 2000, { delay: 1900, rtl: true });
        },
      };
    },
  };

  // ---- Toga party on Mount Olympus: a temple above the clouds, the sun chariot crossing behind it, and Zeus watching. ----
  V.olympus = {
    scene: { name: 'Mount Olympus', clothes: ['#f4efe6', '#fff', '#efe6cf', '#f4efe6', '#e6d2fa', '#fff2c8', '#f4efe6', '#d9eef5'], beams: ['#ffe9a8', '#fff'], hello: 'Hail, DJ! 🏛️' },
    art(r, { ground }) {
      const col = (x, k, fr) => `<g class="sfall" style="--o:50% 100%;--fx:${fr > 0 ? 1.4 : -1.4}px;--fy:0px;--fr:${fr}deg;--fd:${0.5 + k * 0.1}s"><rect x="${x - 2}" y="14" width="4" height="28" fill="#f4efe6"/>${[-1.2, 0, 1.2].map((d) => `<line x1="${x + d}" y1="15.4" x2="${x + d}" y2="42" stroke="#d2c8b2" stroke-width="0.3"/>`).join('')}<rect x="${x - 2.8}" y="13" width="5.6" height="1.4" fill="#e6dcc6"/><path d="M${x - 2.8} 13 q-1 -1.2 0.6 -1.4 M${x + 2.8} 13 q1 -1.2 -0.6 -1.4" stroke="#c9a24a" stroke-width="0.4" fill="none"/><g class="son"><path d="M${x - 1} 22 l1.4 3 l-1 2.4 l1.6 3" stroke="#8a8272" stroke-width="0.3" fill="none"/></g></g>`;
      const brazier = (x) => `<path d="M${x - 2.4} 34 h4.8 l-1.2 2.4 h-2.4z" fill="#b8862e"/><rect x="${x - 0.4}" y="36.4" width="0.8" height="5.6" fill="#b8862e"/><path class="pu ffast" style="--o:50% 100%;--t:0.4s;--ft:0.15s;--p0:0.8;--p1:1.2" d="M${x - 2} 34 q-0.6 -3 2 -5.4 q2.6 2.4 2 5.4z" fill="#ff9a2e"/><path class="pu" style="--o:50% 100%;--t:0.3s;--p0:0.7;--p1:1.1" d="M${x - 1} 34 q-0.2 -1.8 1 -3 q1.2 1.2 1 3z" fill="#ffe14a"/>`;
      const statue = (x, flip) => `<rect x="${x - 3.4}" y="36" width="6.8" height="6" fill="#e6dcc6"/><rect x="${x - 4}" y="35.2" width="8" height="1" fill="#f4efe6"/><g transform="translate(${x} 35.2) scale(${flip ? -1 : 1} 1)"><g class="fgo" style="--o:50% 100%;--fa:vdance 0.36s ease-in-out infinite alternate"><path d="M-1.6 0 l0.4 -5 h2.4 l0.4 5z" fill="#fbf8f0"/><path d="M-1.4 -5 q-0.6 -4 1.4 -4.4 q2 0.4 1.4 4.4z" fill="#fbf8f0"/><path d="M-1.4 -8 l2.8 3.4" stroke="#e6dcc6" stroke-width="0.4"/><path d="M1.2 -8.4 l2.6 -3.2" stroke="#fbf8f0" stroke-width="0.9" stroke-linecap="round"/><path d="M-1.2 -8.2 l-2 2.4" stroke="#fbf8f0" stroke-width="0.9" stroke-linecap="round"/>
        <g class="sfall" style="--fx:${flip ? 3 : -3}px;--fy:10px;--fr:200deg;--fd:0.7s"><circle cx="0" cy="-10.6" r="1.3" fill="#fbf8f0"/><path d="M-1.3 -11 a1.3 1.3 0 0 1 2.6 0" stroke="#7aa05a" stroke-width="0.4" fill="none"/></g>${flip ? '<path d="M3 -12.6 q1.4 0.6 1 2.6 h-1.6 q-0.6 -2 0.6 -2.6z" fill="none" stroke="#c9a24a" stroke-width="0.4"/>' : '<circle cx="4" cy="-12" r="1.1" fill="#c9a24a"/>'}</g></g>`;
      const chariot = `<g class="mv" style="--dx:6px;--dy:-0.6px"><g transform="translate(64 21)"><circle class="pu" style="--t:1.8s;--p0:0.95;--p1:1.08;--q0:0.8" r="4.4" fill="#ffe14a"/><circle r="3.2" fill="#fff6c8"/><path d="M-9 1.6 h4 l1 -1.6 h-2z" fill="#c9a24a"/><circle cx="-7" cy="2" r="1.1" fill="none" stroke="#b8862e" stroke-width="0.4"/><g class="bo" style="--t:0.4s;--by:-0.4px"><path d="M-3.4 1.4 q1.6 -1.6 3 -0.6 l1.2 -1.6 l0.6 1 l-0.6 1.4 l-0.4 1.6 h-0.6 l-0.2 -1.4 l-2 0.2 l-0.4 1.2 h-0.6z" fill="#fff"/></g></g></g>`;
      const pegasus = `<g class="dr" style="--t:26s;--x0:-10px;--y0:9px;--x1:170px;--y1:5px"><g class="bo" style="--t:0.7s;--by:-0.8px"><path d="M-3 0 q2 -1.6 5 -0.6 l1.4 -2 l1 1.4 l-0.8 1.6 l-0.2 2.4 h-0.6 l-0.4 -2 l-3 0.4 l-0.6 1.8 h-0.6 l0.2 -2z" fill="#fff"/><path class="sw" style="--o:50% 100%;--t:0.35s;--a0:-30deg;--a1:25deg" d="M0 -0.6 q-1 -4 -4.4 -5 q1.6 2.4 2.4 5z" fill="#f4efe6"/></g></g>`;
      const constel = (a, pts, lines) => `<g class="at" style="--at:${a}">${lines.map(([i, j]) => `<line x1="${pts[i][0]}" y1="${pts[i][1]}" x2="${pts[j][0]}" y2="${pts[j][1]}" stroke="#fff" stroke-width="0.15" opacity="0.6"/>`).join('')}${pts.map(([x, y]) => `<circle class="tw" cx="${x}" cy="${y}" r="0.45" fill="#fff"/>`).join('')}</g>`;
      const zeus = `<g class="pon"><g class="pgo" style="--pa:vdrop 0.5s cubic-bezier(.3,1.5,.6,1) both;--from:-16px">${cloud(80, 8, 2.6, '#3a3a4a')}${cloud(70, 9, 1.6, '#4a4a5a')}${cloud(91, 9.4, 1.7, '#4a4a5a')}<path d="M74.6 6.4 l3 1 M85.4 6.4 l-3 1" stroke="#fff" stroke-width="0.7" stroke-linecap="round"/><circle cx="76.6" cy="8" r="0.7" fill="#ffe14a"/><circle cx="83.4" cy="8" r="0.7" fill="#ffe14a"/></g><path class="bk" style="--t:0.22s" d="M80 10 l-3 7 h2.6 l-2.6 9 l6 -10.4 h-2.6 l2.4 -5.6z" fill="#ffe14a" stroke="#fff" stroke-width="0.3"/></g>`;
      let clouds = '';
      for (let i = 0; i < 9; i += 1) clouds += cloud(8 + i * 18, 41 + (i % 2), 1.5 + (i % 3) * 0.3, i % 2 ? '#fff' : '#ffe9d2');
      let floorPuffs = '';
      for (let i = 0; i < 10; i += 1) floorPuffs += cloud(f1(r() * 160), f1(50 + r() * 46), f1(1 + r()), '#fff', 0.25);
      return `<defs>${grad('olsky', [[0, '#5a8ad8'], [0.6, '#ffc890'], [1, '#ffe9c0']])}</defs><rect width="160" height="42" fill="url(#olsky)"/><rect class="dn" style="--k:0.17" width="160" height="42" fill="#0e1240"/>${nstars(r, 30, 22, 2)}
        ${constel(3, [[26, 4], [29, 8], [33, 6], [31, 11], [27, 12]], [[0, 1], [1, 2], [1, 3], [3, 4], [4, 0]])}${constel(4, [[126, 5], [130, 3.4], [134, 6], [131, 9], [128, 8.4]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]])}${constel(5, [[112, 3], [116, 5], [120, 2.6]], [[0, 1], [1, 2]])}
        <path d="M0 34 l14 -12 l8 6 l10 -10 l12 12 l-4 12 H0z" fill="#b8a8d8" opacity="0.6"/><path d="M160 36 l-12 -14 l-9 8 l-8 -6 l-10 14 l4 4 h35z" fill="#b8a8d8" opacity="0.6"/>${pegasus}
        <g class="dr" style="--t:80s;--x0:-20px;--y0:17px;--x1:170px;--y1:15px">${cloud(0, 0, 1.3, '#fff', 0.8)}</g><g class="dr" style="--t:110s;--dl:-50s;--x0:-20px;--y0:26px;--x1:170px;--y1:28px">${cloud(0, 0, 1, '#fff', 0.7)}</g>
        <path class="fon" d="M26 40 a54 40 0 0 1 108 0" fill="none" stroke="#ff6f91" stroke-width="1.2" opacity="0.8"/><path class="fon" d="M28 40 a52 38 0 0 1 104 0" fill="none" stroke="#ffe14a" stroke-width="1.2" opacity="0.8"/><path class="fon" d="M30 40 a50 36 0 0 1 100 0" fill="none" stroke="#7bdff2" stroke-width="1.2" opacity="0.8"/>
        <clipPath id="olgap"><rect x="58" y="14" width="44" height="28"/></clipPath><g clip-path="url(#olgap)">${chariot}</g>
        <path d="M38 10 L80 0.6 L122 10z" fill="#f4efe6"/><path d="M46 9 L80 2 L114 9z" fill="#e6dcc6"/><path d="M80 3.4 l-1.6 2.6 h1.4 l-1 2.4 l2.8 -3.2 h-1.4 l1 -1.8z" fill="#c9a24a"/><path d="M68 8.4 q2 -2.4 4 0 M88 8.4 q2 -2.4 4 0" stroke="#c9a24a" stroke-width="0.4" fill="none"/>
        <rect x="38" y="10" width="84" height="3" fill="#fbf8f0"/>${[...Array(14)].map((_, i) => `<rect x="${40 + i * 6}" y="10.6" width="2.4" height="1.8" fill="#c9a24a" opacity="0.7"/>`).join('')}
        ${col(44, 0, -7)}${col(55, 1, 0)}${col(105, 2, 0)}${col(116, 3, 9)}<path d="M57 14 q11.5 6 23 0 q11.5 6 23 0" stroke="#5f9a3a" stroke-width="0.9" fill="none"/>${[62, 68, 74, 86, 92, 98].map((x, i) => `<circle cx="${x}" cy="${16 + (i % 3 === 1 ? 0.8 : 0.3)}" r="0.7" fill="#8a3f9a"/>`).join('')}
        ${statue(30, false)}${statue(130, true)}${brazier(37.4)}${brazier(122.6)}
        <g class="fon">${[24, 136].map((x) => `<path class="bk" style="--t:0.2s" d="M${x} 2 l-2 6 h2 l-2.4 8 l5 -9.6 h-2 l1.6 -4.4z" fill="#ffe14a"/>`).join('')}</g>${zeus}${clouds}
        ${ground('#e2d6c2', '#f6f0e2', `${checker('#e0cfa8', 12, 6, 0.6)}${floorPuffs}`)}`;
    },
    vip: { name: 'Dionysus', line: 'I invented the afterparty. Impress me.', skin: '#c68a5a', hair: '#3a2412', clothes: '#6a3d8f' },
    enter(api, p, { end, T }) {
      api.place(p, 68, -14);
      ride(api, p, '<svg viewBox="0 0 60 22"><ellipse cx="30" cy="14" rx="26" ry="7" fill="#fff"/><ellipse cx="16" cy="9" rx="11" ry="7" fill="#fff"/><ellipse cx="38" cy="7" rx="14" ry="8" fill="#ffe9d2"/></svg>', T + 3000, { w: '12cqw', under: true });
      api.later(() => { api.move(p, 52, 54, { speed: 14, then: 'idle' }); api.rain('petal', 26); }, T);
      [0, 1, 2].forEach((k) => api.later(() => api.burst('🍇', 60 - k * 5, 30 + k * 8), T + 600 + k * 500));
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2700);
      return T + 3300;
    },
    kit(api) {
      return {
        yells: ['SMITE HIM!', 'TO HADES!', 'A TRAGEDY!', 'BOOO!'],
        cheers: ['OPA!', '🏛️', 'NECTAR!', 'LEGENDARY!'],
        filler() { api.rain('petal', 46); api.later(() => api.callout('⚡ OPA! THE GODS APPROVE ⚡', 50, 9, 2600), 400); },
        wreck() { api.later(() => api.callout('⚡ ZEUS IS NOT AMUSED ⚡', 50, 30, 2800), 500); api.later(() => api.sweep('v-white', [{ opacity: 0 }, { opacity: 0.8, offset: 0.15 }, { opacity: 0 }, { opacity: 0.6, offset: 0.5 }, { opacity: 0 }], 900), 600); },
      };
    },
  };
})();
