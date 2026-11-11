// Venues: drive-in movie, Vegas casino, party plane, dinosaur museum, Santa's workshop.
(function () {
  'use strict';
  const { V, F, M, S, tx, grad, f1, rnd, nstars, bulbs, perRound, ride } = window.CCV;

  // ---- Drive-in movie: a monster movie plays on the big screen, one reel per round. ----
  V.drivein = {
    scene: { name: 'Drive-in movie', clothes: ['#c8102e', '#1d3b6e', '#f4efe6', '#f2c14e', '#2f5a3a', '#111', '#ff8fa3', '#7ab8d9'], beams: ['#ffe9a8', '#ff6f91'], hello: 'Hey DJ! 🍿' },
    art(r, { stars, ground, rays }) {
      const car = (x, c, side) => `<g class="pgo" style="--pa:vexit-${side} 1.8s ${(0.2 + r() * 0.6).toFixed(1)}s ease-in forwards"><path d="M${x - 5} 41.6 v-2.6 q0 -1.2 1.4 -1.4 l1 -2.2 q0.4 -0.8 1.4 -0.8 h2.4 q1 0 1.4 0.8 l1 2.2 q1.4 0.2 1.4 1.4 v2.6z" fill="${c}"/><path d="M${x - 2.4} 37.4 l0.8 -1.8 h3.2 l0.8 1.8z" fill="#9fd0ff" opacity="0.5"/><rect class="dv-tail" x="${x - 4.6}" y="38.6" width="1.6" height="0.9" rx="0.3" fill="#ff2a2a"/><rect class="dv-tail" x="${x + 3}" y="38.6" width="1.6" height="0.9" rx="0.3" fill="#ff2a2a"/><rect x="${x - 1.4}" y="39.9" width="2.8" height="0.9" fill="#e9e4da"/><path d="M${x - 5} 39.2 l-1.4 -0.8 v1.2z M${x + 5} 39.2 l1.4 -0.8 v1.2z" fill="${c}"/></g>`;
      const post = (x) => `<line x1="${x}" y1="42" x2="${x}" y2="37.4" stroke="#6b6b73" stroke-width="0.4"/><rect x="${x - 0.7}" y="36.4" width="1.4" height="1.4" rx="0.3" fill="#8f8f98"/>`;
      const city = [...Array(13)].map((_, i) => `<rect x="${46 + i * 5.2}" y="${21 - (i * 7) % 5}" width="4.4" height="${6 + (i * 7) % 5}" fill="#1b2440"/>`).join('');
      // The monster: one eye, a dome of a head and far too many arms.
      const monster = (x, y, s, cls = '') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="fgo ${cls}" style="--o:50% 100%;--fa:vdance 0.4s ease-in-out infinite alternate">
        ${[-1, 1].map((d) => [0, 1, 2].map((k) => `<path class="sw" style="--o:${d < 0 ? '100% 100%' : '0 100%'};--t:${1.6 + k * 0.4}s;--a0:${-10 * d}deg;--a1:${14 * d}deg" d="M${d * 3} ${-1 - k * 1.6} q${d * 5} ${-2 - k} ${d * (7 + k)} ${-6 - k * 1.4}" stroke="#7a3fb0" stroke-width="1.4" fill="none" stroke-linecap="round"/>`).join('')).join('')}
        <path d="M-5 0 q-1 -10 5 -10 q6 0 5 10z" fill="#8f4fd0"/><circle cx="0" cy="-6" r="2.4" fill="#fff"/><circle class="bo" style="--t:1.1s;--bx:0.8px;--by:0px" cx="-0.4" cy="-6" r="1.1" fill="#111"/><path d="M-2.4 -2 q2.4 1.8 4.8 0" stroke="#3a1a5a" stroke-width="0.6" fill="none"/>${[-1.6, 0, 1.6].map((dx) => `<path d="M${dx - 0.5} -2 l0.5 1.1 l0.5 -1.1z" fill="#fff"/>`).join('')}</g></g>`;
      const movie = `<clipPath id="dvscr"><rect x="46" y="5" width="68" height="21"/></clipPath><g clip-path="url(#dvscr)"><rect x="46" y="5" width="68" height="21" fill="#26335e"/>
        <g class="rng" style="--a:0;--b:1"><circle cx="100" cy="10" r="2.4" fill="#f4efe0" opacity="0.8"/><rect x="46" y="21" width="68" height="5" fill="#16203f"/>${city}${monster(96, 24.4, 0.55)}${tx(66, 12, 'IT CAME FROM', 2.6, '#ffe98a')}${tx(66, 15.6, 'THE DEEP CUT', 3.2, '#ff6f61')}</g>
        <g class="rng" style="--a:2;--b:3">${city}<rect x="46" y="23" width="68" height="3" fill="#16203f"/>${monster(80, 27, 1.5)}<g class="dr" style="--t:7s;--x0:44px;--y0:9px;--x1:118px;--y1:7px"><path d="M0 0 h3 l1 -0.5 v1z" fill="#111"/><line x1="0.4" y1="-0.7" x2="3" y2="-0.7" stroke="#111" stroke-width="0.25"/></g></g>
        <g class="rng" style="--a:4;--b:5"><rect x="46" y="5" width="68" height="21" fill="#8f4fd0"/><circle cx="80" cy="15.5" r="9" fill="#fff"/><circle class="bo" style="--t:0.9s;--bx:3px;--by:0px" cx="78.5" cy="15.5" r="4.4" fill="#111"/><circle cx="77" cy="14" r="1.2" fill="#fff"/>${tx(80, 24.4, 'THE END?', 3, '#ffe98a')}</g>
        ${[52, 71, 97, 109].map((x, i) => `<line class="bk" style="--t:${0.7 + i * 0.3}s;--dl:${-i * 0.2}s" x1="${x}" y1="5" x2="${x}" y2="26" stroke="#fff" stroke-width="0.15" opacity="0.5"/>`).join('')}
        <rect class="pon" x="46" y="5" width="68" height="21" fill="#fff8e0"/><circle class="pgo" style="--pa:vgrow 2.4s 0.2s ease-in forwards;--g:22" cx="80" cy="15.5" r="1" fill="#5a2a12" stroke="#ff9a2e" stroke-width="0.5" transform="scale(0)"/></g>`;
      const snack = `<rect x="24" y="23.6" width="19" height="10.4" fill="#22304f"/><path d="M23 23.6 h21 l-1 -3 h-19z" fill="#c8102e"/>${[0, 1, 2, 3].map((i) => `<path d="M${25 + i * 5} 23.6 h2.5 l-0.2 -3 h-2.2z" fill="#f4efe6"/>`).join('')}
        <rect x="26" y="25.4" width="15" height="4.4" rx="0.4" fill="#0c1020"/>${tx(33.5, 28.7, 'SNACKS', 2.8, '#ffe98a', F, 'class="neon"')}<rect x="27" y="30.6" width="3.4" height="3.4" fill="#f4efe6"/><path d="M27 30.6 h3.4 M27.9 30.6 v3.4 M29.6 30.6 v3.4" stroke="#c8102e" stroke-width="0.5"/><circle cx="28.7" cy="30.2" r="1.2" fill="#fff6d0"/><rect x="35" y="31.6" width="4.6" height="1.2" rx="0.6" fill="#d9a05a"/><rect x="35.6" y="31.3" width="3.4" height="0.7" rx="0.3" fill="#b8452f"/>`;
      const booth = `<rect x="120" y="24" width="14" height="10" fill="#22304f"/><path d="M119 24 h16 l-2 -2.4 h-12z" fill="#1a2440"/><rect class="tw" style="--t:0.3s" x="121.6" y="26" width="3.4" height="2.4" fill="#ffe9a8"/><polygon points="121.6,27 116,5 116,26" fill="#ffe9a8" opacity="0.12"/><rect x="127" y="27" width="5" height="7" fill="#141b30"/>`;
      return `<defs>${grad('dvsky', [[0, '#080c26'], [1, '#27214f']])}</defs><rect width="160" height="42" fill="url(#dvsky)"/>${stars(r, 44, 30)}
        <circle cx="33" cy="8" r="3.4" fill="#fdf3c8"/><circle cx="34.4" cy="7.2" r="3" fill="#0c1030"/>
        <path d="M0 34 q20 -6 44 -3 q30 -5 60 -1 q30 -5 56 0 V42 H0z" fill="#131a36"/>${[10, 18, 136, 146, 152].map((x) => `<path d="M${x} 34 l2 -7 l2 7z" fill="#0d1328"/>`).join('')}
        <rect x="43.4" y="2.4" width="73.2" height="26.2" fill="#15151c"/><rect x="46" y="5" width="68" height="21" fill="#dfe6ee"/>${movie}<path d="M52 28.6 v13.4 M108 28.6 v13.4 M52 28.6 l8 13 M108 28.6 l-8 13" stroke="#15151c" stroke-width="1"/>
        ${snack}${booth}${bulbs(24, 43, 20, 8, ['#ffd23f', '#ff6f61'])}
        <rect y="34" width="160" height="8" fill="#1a1a22"/>${post(31.6)}${post(44)}${post(115)}${post(127.4)}${car(26, '#ff8fa3', 'l')}${car(38, '#7ab8d9', 'l')}${car(50, '#f2c14e', 'l')}${car(109, '#2f8f6a', 'r')}${car(121, '#c8102e', 'r')}${car(133, '#e9e4da', 'r')}
        ${ground('#23232b', '#2e2e38', `${rays(12, '#3a3a46', 0.3)}${[...Array(9)].map((_, i) => `<path d="M${10 + i * 17} 96 h7" stroke="#f2c14e" stroke-width="0.5" opacity="0.5"/>`).join('')}`)}`;
    },
    vip: { name: 'Midnight Marge', line: 'Kill the headlights. Play it loud.', skin: '#f3d2b3', hair: '#c9c9d4', clothes: '#ff8fa3' },
    enter(api, p, { end, T }) {
      api.place(p, -12, 80);
      ride(api, p, '<svg viewBox="0 0 60 22"><path d="M2 16 q0 -5 6 -6 l6 -1 l5 -5 h14 l6 5 h12 q7 1 7 7 v2 h-56z" fill="#ff8fa3"/><path d="M21 5 h12 l4 4 h-19z" fill="#bfe6ff" opacity="0.7"/><path d="M52 9 l6 -4 v5z" fill="#ff8fa3"/><circle cx="14" cy="18" r="4" fill="#15151c"/><circle cx="14" cy="18" r="1.6" fill="#e9e4da"/><circle cx="46" cy="18" r="4" fill="#15151c"/><circle cx="46" cy="18" r="1.6" fill="#e9e4da"/><rect x="56" y="12" width="3" height="2" fill="#fff6c4"/></svg>', T + 2800, { w: '13cqw', under: true });
      api.later(() => api.move(p, 50, 52, { speed: 30, then: 'idle' }), T);
      api.later(() => { api.burst('📯', 26, 70); api.burst('💨', 12, 78); }, T + 500);
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2400);
      return T + 3000;
    },
    kit(api) {
      return {
        yells: ['REFUND!', 'BOOO!', 'WE WANT THE MOVIE!', 'ROLL THE CREDITS!'],
        cheers: ['HONK HONK!', '🍿', 'ENCORE!', 'TWO THUMBS UP!'],
        filler() {
          api.rain('popc', 44);
          api.venue.classList.add('gag');
          api.later(() => api.venue.classList.remove('gag'), 4400);
          api.later(() => api.callout('📯 EVERY HORN IN THE LOT 📯', 50, 9, 2400), 400);
          [24, 34, 68, 78].forEach((x, k) => api.later(() => api.burst('📯', x, 44), 200 + k * 180));
        },
        wreck() {
          api.later(() => api.callout('🎞️ THE FILM MELTED 🎞️', 50, 9, 2800), 500);
          api.later(() => { api.burst('🔥', 50, 16); api.burst('💨', 82, 30); }, 900);
        },
      };
    },
  };

  // ---- Vegas casino: slots on the left, a roulette wheel on the right, and a jackpot that keeps climbing. ----
  V.casino = {
    scene: { name: 'Vegas casino', clothes: ['#111', '#c8102e', '#d4af37', '#f4efe6', '#1d6b3a', '#6a3d8f', '#1d2b53', '#ff8fa3'], beams: ['#ffd23f', '#ff3b5c'], hello: 'Deal me in, DJ! 🎰' },
    art(r, { ground }) {
      // A slot machine. Its three reels roll all night, stop on 7 7 7 for a floor filler and on lemons for a trainwreck.
      const reel = (x, k) => `<clipPath id="csr${k}"><rect x="${x}" y="24.6" width="2.6" height="3.6"/></clipPath><rect x="${x}" y="24.6" width="2.6" height="3.6" fill="#fdfdf6"/><g clip-path="url(#csr${k})">
        <g class="foff poff"><g class="cs-roll" style="animation-delay:${(-k * 0.37).toFixed(2)}s">${['7', '♦', 'BAR', '♥', '7', '♣'].map((s2, i) => tx(x + 1.3, 27.6 + i * 3.6, s2, s2 === 'BAR' ? 1.1 : 2.6, ['#c8102e', '#1d6b3a', '#111', '#c8102e', '#c8102e', '#111'][i])).join('')}</g></g>
        <g class="fon">${tx(x + 1.3, 27.7, '7', 3, '#c8102e')}</g><g class="son"><circle cx="${x + 1.3}" cy="26.4" r="1.1" fill="#f2d21e"/><path d="M${x + 0.2} 26.4 l-0.3 -0.3 M${x + 2.4} 26.4 l0.3 0.3" stroke="#c9a80e" stroke-width="0.3"/></g></g>`;
      const slot = (x, c, k) => `<g><rect x="${x}" y="19" width="10.4" height="23" rx="1.2" fill="${c}"/><rect x="${x + 0.8}" y="20" width="8.8" height="3.4" rx="0.6" fill="#120a10"/>${tx(x + 5.2, 22.6, ['LUCKY 7', 'BIG WIN', 'HOT HOT'][k], 1.6, '#ffd23f', F, 'class="tw" style="--t:0.6s"')}
        <rect x="${x + 0.8}" y="24" width="8.8" height="4.8" rx="0.5" fill="#2a2a30"/>${reel(x + 1.2, k * 3)}${reel(x + 3.9, k * 3 + 1)}${reel(x + 6.6, k * 3 + 2)}
        <rect x="${x + 1.4}" y="30" width="7.6" height="1.6" rx="0.4" fill="#120a10"/>${[0, 1, 2].map((i) => `<circle class="tw" style="--t:0.5s;--dl:${-i * 0.15}s" cx="${x + 3 + i * 2.2}" cy="30.8" r="0.5" fill="${['#ff3b5c', '#ffd23f', '#2ee6ff'][i]}"/>`).join('')}
        <rect x="${x + 2.4}" y="33.4" width="5.6" height="2.2" rx="0.4" fill="#0c0c10"/><g class="fon">${[0, 1, 2, 3].map((i) => `<circle cx="${x + 3.2 + i * 1.3}" cy="${34.8 - (i % 2) * 0.5}" r="0.7" fill="#ffd23f" stroke="#c9a24a" stroke-width="0.2"/>`).join('')}</g>
        <path class="sw" style="--o:0 100%;--t:2.2s;--a0:0deg;--a1:38deg;--dl:${-k * 0.7}s" d="M${x + 10.4} 28 h1.6 v-5" stroke="#c9c9d4" stroke-width="0.6" fill="none"/><circle cx="${x + 12}" cy="22.6" r="0.9" fill="#c8102e"/></g>`;
      const pockets = [...Array(18)].map((_, i) => { const a0 = (i / 18) * Math.PI * 2, a1 = ((i + 1) / 18) * Math.PI * 2; return `<path d="M0 0 L${(Math.cos(a0) * 9).toFixed(2)} ${(Math.sin(a0) * 9).toFixed(2)} A9 9 0 0 1 ${(Math.cos(a1) * 9).toFixed(2)} ${(Math.sin(a1) * 9).toFixed(2)}z" fill="${i === 0 ? '#1d6b3a' : i % 2 ? '#c8102e' : '#15151c'}"/>`; }).join('');
      const wheel = `<g transform="translate(120 23)"><circle r="10.6" fill="#5a3a22"/><circle r="10" fill="#d4af37"/><g class="sp" style="--t:5s">${pockets}<circle r="5.4" fill="#5a3a22"/><circle r="4.8" fill="#7a5230"/>${[0, 90].map((a) => `<rect x="-4.4" y="-0.4" width="8.8" height="0.8" fill="#d4af37" transform="rotate(${a})"/>`).join('')}<circle r="1.2" fill="#d4af37"/></g>
        <g class="sp" style="--t:1.7s;animation-direction:reverse"><circle cx="7.2" cy="0" r="0.8" fill="#fff"/></g></g><rect x="108" y="34" width="24" height="8" fill="#1d6b3a"/><rect x="108" y="34" width="24" height="1" fill="#d4af37"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${110 + i * 4.2}" y="36" width="3.4" height="2" fill="${i % 2 ? '#c8102e' : '#15151c'}"/>`).join('')}`;
      let deco = '';
      for (let x = 0; x < 160; x += 10) deco += `<path d="M${x} 42 V8 M${x + 5} 42 V14" stroke="#7a1a2a" stroke-width="0.5"/><path d="M${x} 8 l5 6 l5 -6" stroke="#d4af37" stroke-width="0.25" fill="none" opacity="0.6"/>`;
      const suits = ['♠', '♥', '♦', '♣'].map((s2, i) => tx(60 + i * 13.4, 20.6, s2, 5, i % 2 ? '#ff3b5c' : '#fff', F, `class="tw" style="--t:1.1s;--dl:${-i * 0.3}s"`)).join('');
      const chand = (x) => `<line x1="${x}" y1="0" x2="${x}" y2="3" stroke="#d4af37" stroke-width="0.3"/><path d="M${x - 5} 3 h10 l-2 3 h-6z" fill="#d4af37"/>${[-4, -2, 0, 2, 4].map((dx, i) => `<circle class="tw" style="--dl:${-i * 0.3}s" cx="${x + dx}" cy="${6.6 + (Math.abs(dx) === 2 ? 0.8 : 0)}" r="0.6" fill="#fff6c4"/>`).join('')}`;
      let carpet = '';
      for (let i = 0; i < 40; i += 1) { const x = r() * 160, y = 46 + r() * 52; carpet += `<path d="M${f1(x)} ${f1(y)} l1.6 -1.6 l1.6 1.6 l-1.6 1.6z" fill="${['#d4af37', '#7a1a2a', '#1d2b53'][i % 3]}" opacity="0.55"/>`; }
      return `<rect width="160" height="42" fill="#4a0f1c"/>${deco}${chand(40)}${chand(120)}
        <rect x="52" y="2" width="56" height="13" rx="1.4" fill="#120a10" stroke="#d4af37" stroke-width="0.5"/>${bulbs(54, 106, 3.4, 18, ['#ffd23f', '#fff'], 'tw', '0.5s')}${bulbs(54, 106, 13.6, 18, ['#fff', '#ffd23f'], 'tw', '0.5s')}
        ${tx(80, 8, 'JACKPOT', 4, '#ffd23f', F, 'class="neon"')}${perRound(80, 12.4, ['$10,000', '$50,000', '$125,000', '$400,000', '$750,000', '$1,000,000'], 3.4, '#7dff9a')}
        ${suits}${slot(23, '#c8102e', 0)}${slot(35, '#6a3d8f', 1)}${slot(47, '#1d2b53', 2)}${wheel}
        <rect class="fon bk" style="--t:0.3s" x="23" y="16.6" width="34.4" height="1.6" fill="#ffd23f"/><g class="pon">${[28, 40, 52].map((x) => `<circle class="bk" style="--t:0.3s" cx="${x}" cy="17.4" r="1.2" fill="#ff2a2a"/>`).join('')}</g>
        ${ground('#5a1424', '#7a1a2a', carpet)}`;
    },
    vip: { name: 'Lucky Lou', line: "I'm on a heater. Don't cool me off.", skin: '#e8b48e', hair: '#e9e4da', clothes: '#d4af37' },
    enter(api, p, { end, T }) {
      api.place(p, 110, 78);
      api.later(() => { api.move(p, 52, 56, { speed: 22, then: 'idle' }); api.rain('chip', 26); }, T);
      [0, 1, 2].forEach((k) => api.later(() => api.burst('🎲', 84 - k * 14, 70 - k * 6), T + 500 + k * 500));
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2600);
      return T + 3200;
    },
    kit(api) {
      return {
        yells: ['BUST!', 'HOUSE WINS!', 'SNAKE EYES!', 'CUT HIM OFF!'],
        cheers: ['JACKPOT!', '🎰', 'LET IT RIDE!', 'WINNER WINNER!'],
        filler() { api.rain('chip', 46); api.rain('coin', 30); api.later(() => api.callout('🎰 JACKPOT! 7 7 7 🎰', 50, 9, 2600), 400); },
        wreck() { api.later(() => api.callout('🍋 BUST. THE HOUSE ALWAYS WINS 🍋', 50, 9, 2800), 500); [30, 36, 44].forEach((x, k) => api.later(() => api.burst('🍋', x, 30), 700 + k * 200)); },
      };
    },
  };

  // ---- Party plane: a cabin at 35,000 feet. The sky outside goes from day to night and the plane crosses the map. ----
  V.plane = {
    scene: { name: 'Party plane', clothes: ['#1d3b6e', '#f4efe6', '#c8102e', '#f2c14e', '#111', '#7ab8d9', '#ff8fa3', '#2f5a3a'], beams: ['#bfe6ff', '#ffd27a'], hello: 'Welcome aboard, DJ! ✈️' },
    art(r, { ground }) {
      const win = (x, k) => `<clipPath id="plw${k}"><rect x="${x - 3.4}" y="13" width="6.8" height="9.6" rx="3.2"/></clipPath><rect x="${x - 4.2}" y="12.2" width="8.4" height="11.2" rx="3.9" fill="#cfd6e2"/><g clip-path="url(#plw${k})"><rect x="${x - 3.4}" y="13" width="6.8" height="9.6" fill="url(#plsky)"/>
        <rect class="dn" style="--k:0.19" x="${x - 3.4}" y="13" width="6.8" height="9.6" fill="#070a24"/>${nstars(r, 3, 6, 3, x - 3, x + 3).replace(/cy="/g, 'transform="translate(0 13)" cy="')}
        <g class="dr" style="--t:${9 + (k % 3) * 3}s;--dl:${-k * 1.7}s;--x0:${x + 6}px;--y0:${16 + (k % 3) * 2}px;--x1:${x - 12}px;--y1:${16 + (k % 3) * 2}px"><ellipse rx="3" ry="1" fill="#fff" opacity="0.85"/><ellipse cx="1.6" cy="-0.7" rx="1.6" ry="0.8" fill="#fff" opacity="0.85"/></g>
        <rect class="pon bk" style="--t:0.25s" x="${x - 3.4}" y="13" width="6.8" height="9.6" fill="#fff" opacity="0.5"/></g>
        <rect class="pl-shade" x="${x - 3.4}" y="13" width="6.8" height="${k % 4 === 1 ? 4 : 1.2}" rx="1" fill="#e9edf4"/>`;
      // Oxygen masks behind a panel: they drop on a trainwreck.
      const mask = (x, k) => `<g class="pon"><g class="pgo" style="--pa:vdrop 0.5s ${(0.2 + k * 0.08).toFixed(2)}s cubic-bezier(.3,1.6,.6,1) both;--from:-9px"><line x1="${x}" y1="9" x2="${x}" y2="${15 + (k % 2)}" stroke="#e9e4da" stroke-width="0.2"/><path d="M${x - 1} ${15 + (k % 2)} h2 l-0.4 1.8 h-1.2z" fill="#ffd23f"/><rect x="${x - 0.7}" y="${16.8 + (k % 2)}" width="1.4" height="0.5" fill="#e9e4da"/></g></g>`;
      const bin = (x, k) => `<g class="sfall" style="--o:50% 0;--fx:0px;--fy:0px;--fr:${k % 3 === 1 ? 34 : 0}deg;--fd:${(0.3 + k * 0.1).toFixed(1)}s"><rect x="${x}" y="3.4" width="13.4" height="5.4" rx="1" fill="#e2e7ef" stroke="#b9c1cf" stroke-width="0.3"/><rect x="${x + 5.2}" y="7.4" width="3" height="0.7" rx="0.3" fill="#9aa3b2"/></g>`;
      const seat = (x, y, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)"><rect x="0" y="0" width="4.6" height="8" rx="1.2" fill="#2b4a8a"/><rect x="0.5" y="0.4" width="3.6" height="2.2" rx="0.8" fill="#e9edf4"/><rect x="-0.6" y="5.6" width="6" height="2.6" rx="0.8" fill="#243e74"/><rect x="0.9" y="3.2" width="2.8" height="1.8" rx="0.3" fill="#0d1a30"/><path class="tw" style="--t:2s" d="M1.3 4.4 q1 -0.9 2 0" stroke="#7dff9a" stroke-width="0.25" fill="none"/></g>`;
      let seats = '';
      for (let j = 0; j < 2; j += 1) for (let i = 0; i < 5; i += 1) { seats += seat(24 + i * 6.2 + j * 1.2, 27 + j * 6.4, false); seats += seat(136 - i * 6.2 - j * 1.2, 27 + j * 6.4, true); }
      const route = `<rect x="52" y="9.4" width="56" height="1.9" rx="0.9" fill="#0d1a30"/><line x1="56" y1="10.35" x2="104" y2="10.35" stroke="#7ab8d9" stroke-width="0.25" stroke-dasharray="0.8 0.8"/>${tx(54.4, 11, 'TPA', 1.3, '#7dff9a', M)}${tx(105.8, 11, 'IBZ', 1.3, '#7dff9a', M)}
        <g class="mv" style="--dx:9px"><path d="M57 10.35 l2.6 -0.2 l1 -1.1 h0.6 l-0.5 1.1 l1.3 0.1 l0.4 -0.5 h0.4 l-0.2 0.6 l0.2 0.6 h-0.4 l-0.4 -0.5 l-1.3 0.1 l0.5 1.1 h-0.6 l-1 -1.1z" fill="#fff"/></g>`;
      const sign = `<rect x="66" y="12.6" width="28" height="4.6" rx="0.6" fill="#0d1a30"/><g class="foff">${tx(76, 15.9, 'FASTEN', 1.9, '#ffb02e')}<path d="M86 14 h4 v1.9 h-4z M87.4 14.4 h1.2 v1.1 h-1.2z" stroke="#ffb02e" stroke-width="0.4" fill="none"/></g><g class="fon bk" style="--t:0.4s">${tx(80, 16.2, '♪ DANCE ♪', 2.6, '#7dff9a')}</g>`;
      let carpet = '';
      for (let i = 0; i < 9; i += 1) carpet += `<path d="M${72 + (i - 4) * 0.4} ${44 + i * 6.2} h${16 - (i - 4) * 0.8}" stroke="#ffd23f" stroke-width="0.4" opacity="0.5" stroke-dasharray="1.6 1.2"/>`;
      return `<defs>${grad('plsky', [[0, '#3f8fe0'], [0.6, '#9fd0ff'], [1, '#ffd9a0']])}</defs><rect width="160" height="42" fill="#eef1f6"/><path d="M0 0 H160 V9 Q80 0.6 0 9z" fill="#cfd6e2"/><rect y="24.6" width="160" height="17.4" fill="#dfe4ec"/><rect y="24.6" width="160" height="0.5" fill="#b9c1cf"/>
        ${[22, 36.6, 51.2, 94.2, 108.8, 123.4].map((x, k) => bin(x, k)).join('')}${[24, 38, 52, 66, 94, 108, 122, 136].map((x, k) => win(x, k)).join('')}
        ${route}${sign}${[30, 44, 58, 102, 116, 130].map((x, k) => mask(x, k)).join('')}${[0, 1, 2, 3, 4, 5].map((i) => `<circle class="${i % 2 ? 'tw' : ''}" cx="${28 + i * 21}" cy="9.6" r="0.5" fill="#fff6c4"/>`).join('')}
        <rect x="150.4" y="26" width="6" height="2.8" rx="0.4" fill="#0d1a30"/>${tx(153.4, 28, 'EXIT', 1.6, '#7dff9a')}${seats}
        ${ground('#3c4a66', '#4a5a7a', carpet)}`;
    },
    vip: { name: 'Captain Skye', line: "Relax. It's on autopilot.", skin: '#a86b43', hair: '#151515', clothes: '#1d2b53' },
    enter(api, p, { end, T }) {
      api.place(p, 50, 30);
      p.el.classList.add('hidden-in');
      api.later(() => { api.burst('🔔', 50, 20); api.callout('…WHO IS FLYING THE PLANE?', 50, 14, 2400); }, T);
      api.later(() => { p.el.classList.remove('hidden-in'); api.place(p, 96, 50); api.move(p, 70, 60, { speed: 16, then: 'idle' }); }, T + 700);
      api.later(() => api.move(p, ...end, { speed: 14, then: 'idle' }), T + 2400);
      return T + 3300;
    },
    kit(api) {
      return {
        yells: ['MAYDAY!', 'BRACE!', 'TURN THIS PLANE AROUND!', 'AIR MARSHAL!'],
        cheers: ['MILE HIGH!', '✈️', 'UPGRADE HIM!', 'FIRST CLASS!'],
        filler() {
          api.later(() => api.callout('🔔 THE CAPTAIN HAS TURNED ON THE DANCE SIGN', 50, 9, 2600), 300);
          api.across('cart', '<svg viewBox="0 0 30 26"><rect x="4" y="4" width="22" height="16" rx="1.6" fill="#b9c1cf"/><rect x="6" y="6" width="18" height="5" fill="#8f98a8"/><rect x="6" y="12.6" width="18" height="5" fill="#8f98a8"/><rect x="8" y="0" width="2.4" height="4" fill="#c8102e"/><rect x="12" y="1" width="2.4" height="3" fill="#2f7a3a"/><rect x="17" y="0.4" width="2.4" height="3.6" fill="#f2c14e"/><circle cx="8" cy="22.6" r="2.4" fill="#222"/><circle cx="22" cy="22.6" r="2.4" fill="#222"/></svg>', 66, 2800, { delay: 500 });
        },
        wreck() {
          api.later(() => api.callout('⚠️ BRACE FOR TURBULENCE ⚠️', 50, 9, 2800), 400);
          api.later(() => { api.burst('🧳', 36, 30); api.burst('🥤', 66, 50); api.burst('🥜', 58, 70); }, 1000);
        },
      };
    },
  };

  // ---- Dinosaur museum after hours: a T. rex skeleton over the booth, and exhibits that wake up one by one. ----
  V.dino = {
    scene: { name: 'Dinosaur museum', clothes: ['#2f5a3a', '#7a4a2a', '#f4efe6', '#c9a24a', '#1d3b6e', '#8b2f2f', '#111', '#d9c7a1'], beams: ['#bfe0ff', '#ffe9a8'], hello: 'Shh! DJ! 🦖' },
    art(r, { ground, rays }) {
      const bone = (d, w = 1.1) => `<path d="${d}" stroke="#efe6cf" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
      const fall = (inner, fx, fy, fr, fd) => `<g class="sfall" style="--fx:${fx}px;--fy:${fy}px;--fr:${fr}deg;--fd:${fd}s">${inner}</g>`;
      let ribs = '';
      for (let i = 0; i < 7; i += 1) ribs += fall(bone(`M${66 + i * 4.4} ${13.4 + i * 0.5} q-1.6 5 ${1 - i * 0.2} ${9 - i * 0.6}`, 0.7), (i - 3) * 1.4, 22 - i * 0.6, 60 + i * 20, 0.25 + i * 0.05);
      let verts = '';
      for (let i = 0; i < 16; i += 1) { const t = i / 15, x = 56 + t * 66, y = 15.4 - Math.sin(t * Math.PI) * 4 + t * 7; verts += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1.1 - t * 0.6)}" fill="#efe6cf"/>`; }
      const skull = `<g class="fgo" style="--o:100% 60%;--fa:vshake 0.2s ease-in-out infinite alternate"><path d="M36 9 q8 -5 18 -1 l3 4 q-4 4 -10 4 l-11 -1.6z" fill="#efe6cf"/><circle cx="50" cy="10.4" r="1.6" fill="#1a1626"/><circle class="at pu" style="--at:1;--t:0.9s" cx="50" cy="10.4" r="0.7" fill="#ff7a1e"/><ellipse cx="43" cy="10.6" rx="1.4" ry="0.9" fill="#1a1626"/>
        ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${37.6 + i * 2} 14.4 l0.6 1.5 l0.6 -1.5z" fill="#fff"/>`).join('')}
        <g class="sw" style="--o:100% 0;--t:1.7s;--a0:0deg;--a1:-13deg"><path d="M37 16.4 l12 1.4 q4 0 6 -2.6 l1 2.6 q-3 3.6 -8 3.6 l-11 -2z" fill="#e2d8be"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${39 + i * 2} 16.9 l0.6 -1.4 l0.6 1.5z" fill="#fff"/>`).join('')}</g></g>`;
      const rex = `${fall(skull, -6, 21, -24, 0.2)}<g class="fgo" style="--o:50% 100%;--fa:vjump 0.23s ease-in-out infinite alternate;--j:-1.2px">${fall(verts, 0, 20, 0, 0.5)}${ribs}
        ${fall(bone('M60 17 q-3 3 -5 2 M60 17 q-1 4 -4 5', 0.6), -4, 16, -70, 0.3)}${fall(bone('M94 21 q4 6 0 12 q-2 4 2 8', 1.6), 4, 6, 30, 0.6)}${fall(bone('M100 22 q5 6 2 12 q-1 4 3 7', 1.6), 8, 5, -28, 0.7)}
        <g class="fgo" style="--o:0 50%;--fa:vsway 0.3s ease-in-out infinite alternate;--a0:-8deg;--a1:10deg">${fall(bone('M122 22.4 q8 3 14 9', 0.8), 6, 10, 40, 0.4)}</g></g>
        <line x1="70" y1="0" x2="70" y2="11" stroke="#8a8a94" stroke-width="0.2"/><line x1="104" y1="0" x2="104" y2="16" stroke="#8a8a94" stroke-width="0.2"/>`;
      const arch = (x) => `<path d="M${x} 30 V10 a7 7 0 0 1 14 0 V30z" fill="#16203c"/><path d="M${x} 30 V10 a7 7 0 0 1 14 0 V30z" fill="none" stroke="#6b5a48" stroke-width="0.9"/><line x1="${x + 7}" y1="3" x2="${x + 7}" y2="30" stroke="#6b5a48" stroke-width="0.5"/><line x1="${x}" y1="14" x2="${x + 14}" y2="14" stroke="#6b5a48" stroke-width="0.5"/><polygon points="${x + 1},30 ${x + 13},30 ${x + 24},42 ${x - 6},42" fill="#bfe0ff" opacity="0.07"/>`;
      // Exhibits: something new wakes up every round.
      const trike = `<g transform="translate(24 28)"><rect x="0" y="6" width="14" height="6" fill="#4a3a30"/><rect x="-0.6" y="5.4" width="15.2" height="1" fill="#6b5a48"/><path d="M2 5.4 q0 -5 5 -5 q4 0 6 3 l-2.4 2z" fill="#efe6cf"/><path d="M3.4 1.6 l-2 -3 M6 0.6 l-0.6 -3.4" stroke="#efe6cf" stroke-width="0.8" stroke-linecap="round"/><path d="M12.6 3.2 l1.6 -1" stroke="#efe6cf" stroke-width="0.7" stroke-linecap="round"/><circle cx="8.6" cy="2.6" r="0.9" fill="#1a1626"/><circle class="at pu" style="--at:2;--t:1s" cx="8.6" cy="2.6" r="0.45" fill="#7dff9a"/></g>`;
      const ptero = `<g class="at" style="--at:3"><line x1="46" y1="0" x2="46" y2="5.4" stroke="#8a8a94" stroke-width="0.2"/><g transform="translate(46 6.4)"><path class="sw" style="--o:100% 50%;--t:0.6s;--a0:-16deg;--a1:22deg" d="M0 0 l-8 -2 l3 3.4z" fill="#d8ceb4"/><path class="sw" style="--o:0 50%;--t:0.6s;--a0:16deg;--a1:-22deg" d="M0 0 l8 -2 l-3 3.4z" fill="#d8ceb4"/><path d="M-1 0.6 l1 -2.2 l1 2.2 l2.6 0.4 l-2.6 0.6z" fill="#efe6cf"/></g></g>`;
      const egg = `<g transform="translate(118 28)"><rect x="0" y="6" width="14" height="6" fill="#4a3a30"/><rect x="-0.6" y="5.4" width="15.2" height="1" fill="#6b5a48"/><path d="M2.4 5.4 q1 -1.6 4.6 -1.6 q3.6 0 4.6 1.6z" fill="#b8894a"/>
        <g class="rng" style="--a:0;--b:3"><ellipse cx="7" cy="1.8" rx="2.6" ry="3.2" fill="#f4efe2"/><g class="at" style="--at:3"><path d="M5 1 l1.2 1 l0.8 -1.2 l1 1.4 l1 -0.8" stroke="#6b5a48" stroke-width="0.3" fill="none"/></g></g>
        <g class="at" style="--at:4"><path d="M4.4 2.4 q0 3 2.6 3 q2.6 0 2.6 -3 l-0.9 1 l-0.8 -1.2 l-0.9 1.2 l-0.9 -1.2 l-0.8 1.2z" fill="#f4efe2"/><g class="bo" style="--t:0.6s;--by:-0.8px"><ellipse cx="7" cy="0.6" rx="1.7" ry="1.5" fill="#5fae5a"/><circle cx="6.4" cy="0.2" r="0.3" fill="#111"/><circle cx="7.7" cy="0.2" r="0.3" fill="#111"/><path d="M6.4 1.1 q0.6 0.5 1.2 0" stroke="#2f5a2a" stroke-width="0.25" fill="none"/></g></g></g>`;
      const amber = `<g class="at" style="--at:5"><rect x="127.4" y="16" width="5.6" height="7" rx="0.4" fill="#16203c" stroke="#6b5a48" stroke-width="0.4"/><ellipse class="pu" style="--t:1.2s" cx="130.2" cy="19.6" rx="1.7" ry="2.3" fill="#ffb02e"/><path d="M129.6 19 l1.2 1.2 M130.8 19 l-1.2 1.2" stroke="#3a2412" stroke-width="0.25"/></g>`;
      const banner = `<path d="M26 3 h14 v12 l-7 -2.4 l-7 2.4z" fill="#7a2a2a"/>${tx(33, 7, 'DINOS', 2.2, '#f4d27a')}${tx(33, 10, 'AFTER', 1.8, '#fff')}${tx(33, 12.4, 'DARK', 1.8, '#fff')}`;
      return `<rect width="160" height="42" fill="#2a2636"/><rect y="30" width="160" height="12" fill="#231f2e"/><rect y="29.6" width="160" height="0.8" fill="#6b5a48"/>
        ${arch(2)}${arch(58)}${arch(88)}${arch(144)}<polygon class="sw" style="--o:100% 100%;--t:5s;--a0:-8deg;--a1:14deg" points="146,40 100,30 100,38" fill="#fff6c4" opacity="0.14"/>
        ${banner}${ptero}${rex}${trike}${egg}${amber}
        <rect x="106" y="3" width="26" height="3.6" fill="#16203c"/>${tx(119, 5.8, 'HALL OF GIANTS', 2, '#f4d27a', S)}<path d="M22 41 h32 M106 41 h32" stroke="#c8102e" stroke-width="0.5"/>${[22, 38, 54, 106, 122, 138].map((x) => `<rect x="${x - 0.4}" y="38" width="0.8" height="4" fill="#c9a24a"/>`).join('')}
        ${ground('#3a3446', '#4a4458', `${rays(10, '#5a5468', 0.3)}${[52, 66, 82].map((y) => `<line x1="${(22 - ((y - 42) * 22) / 58).toFixed(1)}" y1="${y}" x2="${(138 + ((y - 42) * 22) / 58).toFixed(1)}" y2="${y}" stroke="#5a5468" stroke-width="0.3"/>`).join('')}`)}`;
    },
    vip: { name: 'Night Guard Gus', line: "Nobody saw this. Especially not me.", skin: '#e8b48e', hair: '#9a9a9a', clothes: '#1d3b6e' },
    enter(api, p, { end, T }) {
      api.place(p, 108, 66);
      api.venue.classList.add('freeze');
      api.later(() => { api.say(p, 'FREEZE!', 1200); api.move(p, 70, 58, { speed: 14, then: 'idle' }); }, T);
      api.later(() => { api.venue.classList.remove('freeze'); api.burst('🔦', 62, 48); api.move(p, ...end, { speed: 13, then: 'idle' }); }, T + 2200);
      return T + 3400;
    },
    kit(api) {
      return {
        yells: ['FOSSIL!', 'EXTINCT!', 'BOOO!', 'THAT SONG IS JURASSIC!'],
        cheers: ['RAWR!', '🦖', 'ROAR!', 'NOT EXTINCT YET!'],
        filler() { api.later(() => api.callout('🦖 THE T. REX IS DANCING 🦖', 50, 9, 2600), 400); [30, 50, 70].forEach((x, k) => api.later(() => api.burst('🦴', x, 22), 300 + k * 200)); },
        wreck() { api.later(() => api.callout('🦴 66 MILLION YEARS, RUINED 🦴', 50, 9, 2800), 700); api.later(() => { api.burst('💨', 40, 40); api.burst('💨', 60, 42); api.burst('🦴', 50, 44); }, 1100); },
      };
    },
  };

  // ---- Santa's workshop: toys ride the belt, the sleigh fills up outside, and the elves are the crowd. ----
  V.santa = {
    scene: { name: "Santa's workshop", clothes: ['#1d6b3a', '#c8102e', '#2f8f4a', '#f4efe6', '#b8452f', '#d4af37', '#3f8a5a', '#8b1a1a'], beams: ['#ff5d5d', '#7dff9a'], hello: 'Merry mix, DJ! 🎁' },
    art(r, { ground, rays, stringLights }) {
      let planks = '';
      for (let x = 0; x < 160; x += 7) planks += `<rect x="${x}" width="6.6" height="42" fill="${(x / 7) % 2 ? '#7a4a2a' : '#6e4224'}"/>`;
      const toy = (k) => [
        `<rect x="-2" y="-3.4" width="4" height="3.4" fill="#c8102e"/><rect x="-0.3" y="-3.4" width="0.6" height="3.4" fill="#ffd23f"/><path d="M0 -3.4 l-1 -1 M0 -3.4 l1 -1" stroke="#ffd23f" stroke-width="0.4"/>`,
        `<circle cx="0" cy="-2" r="1.6" fill="#b8894a"/><circle cx="0" cy="-4.2" r="1.1" fill="#b8894a"/><circle cx="-0.9" cy="-5" r="0.4" fill="#b8894a"/><circle cx="0.9" cy="-5" r="0.4" fill="#b8894a"/><circle cx="-0.35" cy="-4.3" r="0.15" fill="#111"/><circle cx="0.35" cy="-4.3" r="0.15" fill="#111"/>`,
        `<rect x="-2.4" y="-2.6" width="3.4" height="2" fill="#1d3b6e"/><rect x="1" y="-3.4" width="1.4" height="2.8" fill="#1d3b6e"/><rect x="-1.8" y="-3.6" width="0.8" height="1" fill="#111"/><circle cx="-1.4" cy="-0.5" r="0.6" fill="#222"/><circle cx="1.2" cy="-0.5" r="0.6" fill="#222"/>`,
        `<circle cx="0" cy="-1.8" r="1.8" fill="#2ee6ff"/><path d="M-1.8 -1.8 h3.6 M0 -3.6 v3.6" stroke="#ffd23f" stroke-width="0.4"/>`,
        `<rect x="-1.4" y="-3" width="2.8" height="3" rx="0.4" fill="#9aa3b2"/><rect x="-1" y="-4.6" width="2" height="1.6" rx="0.3" fill="#b9c1cf"/><circle cx="-0.4" cy="-3.9" r="0.25" fill="#ff3b3b"/><circle cx="0.4" cy="-3.9" r="0.25" fill="#ff3b3b"/><line x1="0" y1="-4.6" x2="0" y2="-5.4" stroke="#9aa3b2" stroke-width="0.25"/>`,
      ][k % 5];
      const belt = `<rect x="20" y="33.4" width="120" height="2.4" rx="1.2" fill="#2a2a30"/><path class="st-belt" d="M20 34.6 h120" stroke="#55555e" stroke-width="1.2" stroke-dasharray="1.4 1.4"/>${[26, 54, 106, 134].map((x) => `<circle class="sp" style="--t:1.4s" cx="${x}" cy="34.6" r="1.1" fill="#8f8f98" stroke="#444" stroke-width="0.4" stroke-dasharray="1 0.7"/>`).join('')}
        ${[0, 1, 2, 3, 4, 5, 6].map((k) => `<g class="dr" style="--t:21s;--dl:${-k * 3}s;--x0:16px;--y0:33.4px;--x1:146px;--y1:33.4px"><g class="poff">${toy(k)}</g><g class="pon"><path d="M-1.8 0 q-0.6 -2.6 1.4 -3 q2.6 0.2 2.2 3z" fill="#1a1a1e"/><path d="M-0.8 -1.6 l1 -0.6" stroke="#44444c" stroke-width="0.3"/></g></g>`).join('')}`;
      // The round window: the North Pole at night, with the aurora and the sleigh being loaded.
      const gifts = [[0, 0, 4, 3, '#c8102e'], [4.4, 0, 3.4, 3.6, '#1d6b3a'], [0.6, -3.2, 3.2, 3, '#d4af37'], [4.2, -3.8, 3.2, 3, '#1d3b6e'], [2, -6.4, 3.4, 3, '#b8452f']].map(([x, y, w, h, c], i) => `<g class="at" style="--at:${i + 1}"><rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${c}"/><rect x="${x + w / 2 - 0.25}" y="${y - h}" width="0.5" height="${h}" fill="#fff"/></g>`).join('');
      const sleigh = `<g transform="translate(112 31)"><path d="M-2 0 q-3 0 -3 -3 q0 -2.6 2 -2.6 M-2 0 h16 q3 0 3 -3" stroke="#d4af37" stroke-width="0.6" fill="none"/><path d="M-1 -1 q-1 -5 3 -5 h9 l2 5z" fill="#8b1a1a"/><path d="M-1 -2.4 h14" stroke="#d4af37" stroke-width="0.4"/><g transform="translate(3 -6)">${gifts}</g></g>`;
      const deer = (x) => `<g transform="translate(${x} 30.4)"><ellipse cx="0" cy="-2" rx="2" ry="1.1" fill="#8a5a34"/><path d="M-1.2 -1.2 v2 M1.2 -1.2 v2" stroke="#8a5a34" stroke-width="0.5"/><circle cx="2.2" cy="-3.2" r="0.9" fill="#8a5a34"/><path d="M2 -4 l-0.6 -1.4 M2.4 -4 l0.6 -1.4 M1.4 -5 l-0.6 0.2 M3 -5 l0.6 0.2" stroke="#5a3a20" stroke-width="0.3"/><circle class="tw" style="--t:0.7s" cx="3.1" cy="-3" r="0.35" fill="#ff3b3b"/></g>`;
      const flight = `<g class="fgo" style="--o:0 0;--fa:vflyby 3.4s 0.3s linear both;--x0:16px;--y0:16px;--x1:150px;--y1:3px" opacity="0"><path d="M0 0 q-1.6 0 -1.6 -1.6 M0 0 h6 q1.4 0 1.4 -1.4" stroke="#d4af37" stroke-width="0.35" fill="none"/><path d="M0.4 -0.4 q-0.4 -2.4 1.4 -2.4 h3 l1 2.4z" fill="#c8102e"/><circle cx="2.4" cy="-3.2" r="0.8" fill="#f4efe6"/>${[0, 1, 2].map((k) => `<ellipse cx="${10 + k * 3.4}" cy="${-1.6 - k * 0.5}" rx="1.3" ry="0.6" fill="#8a5a34"/>`).join('')}<path d="M7 -1 l12 -2.4" stroke="#d4af37" stroke-width="0.15"/></g>`;
      const pole = `<clipPath id="stwin"><circle cx="80" cy="13" r="12"/></clipPath><circle cx="80" cy="13" r="13.2" fill="#4a2c18"/><g clip-path="url(#stwin)"><rect x="66" y="0" width="28" height="26" fill="#0c1438"/>
        <path class="tw" style="--t:3s" d="M66 8 q7 -6 14 0 t14 0 v4 q-7 -5 -14 0 t-14 0z" fill="#3dffb0" opacity="0.5"/><path class="tw" style="--t:4s;--dl:-1.5s" d="M66 4 q7 -5 14 0 t14 0 v3 q-7 -4 -14 0 t-14 0z" fill="#b07dff" opacity="0.4"/>
        ${nstars(r, 10, 12, 0, 68, 92)}<path d="M66 22 q8 -4 14 -1 q8 -4 14 0 V26 H66z" fill="#f4f8ff"/><rect x="85.4" y="14" width="1" height="8" fill="#fff"/>${[0, 1, 2, 3].map((i) => `<path d="M85.4 ${15 + i * 2} l1 -1 v1 l-1 1z" fill="#c8102e"/>`).join('')}<circle cx="85.9" cy="13.4" r="0.9" fill="#d4af37"/>
        ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle class="flake" style="animation-delay:${(-r() * 5).toFixed(1)}s;animation-duration:${(4 + r() * 3).toFixed(1)}s" cx="${f1(68 + r() * 24)}" cy="1" r="0.3" fill="#fff"/>`).join('')}${flight}</g>
        <path d="M67 13 h26 M80 0 v26" stroke="#4a2c18" stroke-width="0.7"/>`;
      const list = `<path d="M24 5 h17 v21 q-4 2 -8.5 0 q-4.5 -2 -8.5 0z" fill="#f4efe2"/><rect x="23.4" y="4" width="18.2" height="1.6" rx="0.8" fill="#c9a24a"/><g class="soff">${tx(32.5, 9, 'NICE', 2.4, '#1d6b3a', S)}${['Dasher ✓', 'Comet ✓', 'Mrs. C ✓', 'Elf #9 ✓', 'The DJ ✓'].map((t, i) => tx(32.5, 12.4 + i * 2.6, t, 1.7, '#3a2a20', S, i === 4 ? 'class="tw" style="--t:0.9s"' : '')).join('')}</g>
        <g class="son">${tx(32.5, 9.6, 'NAUGHTY', 2.4, '#c8102e', S)}${tx(32.5, 15, 'THE DJ', 3, '#111', S)}${tx(32.5, 19.6, '✗ ✗ ✗', 2.6, '#c8102e', S)}</g>`;
      const shelf = (y) => `<rect x="118" y="${y}" width="20" height="0.8" fill="#4a2c18"/>${[0, 1, 2, 3].map((k) => `<g transform="translate(${121 + k * 4.8} ${y})">${toy(k + (y > 12 ? 2 : 0))}</g>`).join('')}`;
      const cane = (x) => `<rect x="${x}" y="6" width="2" height="36" fill="#fff"/>${[...Array(9)].map((_, i) => `<path d="M${x} ${8 + i * 4} l2 -1.6 v1.6 l-2 1.6z" fill="#c8102e"/>`).join('')}`;
      return `${planks}<rect y="1" width="160" height="2.4" fill="#4a2c18"/>${pole}${list}${shelf(9)}${shelf(17)}
        <rect x="106" y="20.6" width="32" height="12" fill="#101a3e"/><rect x="106" y="29.6" width="32" height="3" fill="#f4f8ff"/>${sleigh}${deer(131)}<rect x="106" y="20.6" width="32" height="12" fill="none" stroke="#4a2c18" stroke-width="1"/>
        ${cane(46)}${cane(112)}${stringLights(3.6, 4, '#ff5d5d')}${bulbs(22, 138, 5.8, 20, ['#7dff9a', '#ffd23f', '#7ab8ff'], 'tw', '1.1s')}${belt}
        ${ground('#5a3a22', '#7a4f2c', `${rays(14, '#5a3a22', 0.4)}${[...Array(16)].map(() => `<circle cx="${f1(r() * 160)}" cy="${f1(46 + r() * 52)}" r="0.5" fill="#e2c36a" opacity="0.6"/>`).join('')}`)}`;
    },
    vip: { name: 'Santa Claus', line: 'HO HO HO! Play my jam!', skin: '#f6dcc6', hair: '#f4f4f5', clothes: '#c8102e' },
    enter(api, p, { end, T }) {
      api.place(p, 50, -14);
      api.later(() => { api.move(p, ...end, { speed: 13, then: 'idle' }); api.rain('snowp', 30); }, T);
      api.later(() => { api.burst('💨', 46, 44); api.burst('💨', 54, 46); api.burst('🎁', 50, 40); }, T + 3000);
      return T + 3300;
    },
    kit(api) {
      return {
        yells: ['NAUGHTY LIST!', 'BAH HUMBUG!', 'COAL!', 'BOOO!'],
        cheers: ['HO HO HO!', '🎁', 'NICE LIST!', 'JINGLE ALL THE WAY!'],
        filler() { api.rain('snowp', 50); api.later(() => api.callout('🎅 ON DASHER! ON DANCER! 🎅', 50, 9, 2600), 400); },
        wreck() { api.rain('coal', 30); api.later(() => api.callout('🪨 COAL FOR THE DJ 🪨', 50, 9, 2800), 500); },
      };
    },
  };
})();
