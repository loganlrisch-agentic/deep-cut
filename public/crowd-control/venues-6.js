// Venue: vaporwave plaza.
(function () {
  'use strict';
  const { V, F, M, S, tx, grad, f1, rnd, nstars, bulbs, perRound, ride, checker, cloud, rise } = window.CCV;
  const J = 'font-family="Hiragino Sans, Yu Gothic, Noto Sans JP, Noto Sans CJK JP, Meiryo, sans-serif" font-weight="900"';

  // ---- Vaporwave plaza: a striped sun over a neon grid, a marble bust, dolphins, and an old computer loading nostalgia one round at a time. ----
  V.vaporwave = {
    scene: { name: 'Vaporwave plaza', clothes: ['#ff71ce', '#01cdfe', '#b967ff', '#fffb96', '#05ffa1', '#f4efe6', '#ff9fc0', '#7ad7ff'], beams: ['#ff71ce', '#01cdfe'], hello: 'Ａｅｓｔｈｅｔｉｃ, DJ! 🐬' },
    art(r, { ground, rays }) {
      // Text with the colours pulled apart, like a worn-out tape.
      const glitch = (x, y, t, size, font = M, more = '') => `${tx(x - 0.3, y, t, size, '#01cdfe', font, more)}${tx(x + 0.3, y + 0.15, t, size, '#ff71ce', font, more)}${tx(x, y, t, size, '#fff', font, more)}`;
      // An old desktop window.
      const win = (x, y, w, h, title, body, bar = '#000080') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#c0c0c0"/><path d="M${x} ${y + h} V${y} H${x + w}" stroke="#fff" stroke-width="0.3" fill="none"/><path d="M${x} ${y + h} H${x + w} V${y}" stroke="#404040" stroke-width="0.3" fill="none"/><rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="2.2" fill="${bar}"/><text x="${x + 1}" y="${y + 2.2}" ${F} font-size="1.4" fill="#fff">${title}</text><rect x="${x + w - 2.5}" y="${y + 0.8}" width="1.7" height="1.6" fill="#c0c0c0"/><path d="M${x + w - 2.1} ${y + 1.1} l0.9 1 M${x + w - 1.2} ${y + 1.1} l-0.9 1" stroke="#111" stroke-width="0.25"/>${body}`;
      const sun = `<clipPath id="vwsunc"><circle cx="80" cy="22" r="12"/></clipPath><circle cx="80" cy="22" r="14.4" fill="#ff71ce" fill-opacity="0.16"/><circle cx="80" cy="22" r="12" fill="url(#vwsun)"/>
        <g clip-path="url(#vwsunc)"><clipPath id="vwlow"><rect x="66" y="20.6" width="28" height="16"/></clipPath><g clip-path="url(#vwlow)"><g class="vw-slits ppause">${[...Array(7)].map((_, i) => `<rect x="66" y="${17.2 + i * 3.4}" width="28" height="${f1(0.7 + i * 0.16)}" fill="#3a0a6a"/>`).join('')}</g></g></g>
        <g class="fon"><circle class="pu" style="--t:0.3s;--p0:0.96;--p1:1.1;--q0:0.4" cx="80" cy="22" r="13.4" fill="none" stroke="#fffb96" stroke-width="0.6"/></g>`;
      const peaks = (pts, k) => `<path d="M${pts.map(([x, y]) => `${x} ${y}`).join(' L')} L${pts[pts.length - 1][0]} 34 L${pts[0][0]} 34z" fill="#1a0a4a" stroke="#01cdfe" stroke-width="0.3"/>${pts.slice(1, -1).map(([x, y], i) => `<path d="M${x} ${y} L${x + (i % 2 ? 3 : -3) * k} 34 M${x} ${y} L${x + (i % 2 ? -5 : 5) * k} 34" stroke="#01cdfe" stroke-width="0.2" opacity="0.6"/>`).join('')}`;
      const palm = (x, y, s, lean) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 q${lean} -8 ${lean * 0.4} -15" stroke="#12062e" stroke-width="1.3" fill="none"/><path d="M0 0 q${lean} -8 ${lean * 0.4} -15" stroke="#ff71ce" stroke-width="0.25" fill="none" opacity="0.7"/><g class="sw" style="--o:50% 100%;--t:${3.4 + (x % 3) * 0.4}s;--a0:-4deg;--a1:5deg">${[-100, -60, -20, 20, 60, 110, 150].map((a) => `<path d="M${lean * 0.4} -15 q4 -2.4 7.4 1.4 q-4 -1.6 -7.4 -1.4" fill="#12062e" stroke="#01cdfe" stroke-width="0.15" transform="rotate(${a} ${lean * 0.4} -15)"/>`).join('')}</g></g>`;
      const column = (x, top, broken) => `<rect x="${x - 2}" y="${top}" width="4" height="${42 - top}" fill="#efe6f4"/><rect x="${x - 2}" y="${top}" width="1.4" height="${42 - top}" fill="#c9b6e8"/>${[-0.6, 0.6].map((d) => `<line x1="${x + d}" y1="${top + 1}" x2="${x + d}" y2="42" stroke="#b8a2dc" stroke-width="0.25"/>`).join('')}${broken ? `<path d="M${x - 2} ${top} l1 -1.4 l1.2 1 l0.8 -1.6 l1 2z" fill="#efe6f4"/>` : `<rect x="${x - 2.8}" y="${top - 1.4}" width="5.6" height="1.5" fill="#f6f0fa"/><circle cx="${x - 2.6}" cy="${top - 0.4}" r="0.8" fill="none" stroke="#c9b6e8" stroke-width="0.35"/><circle cx="${x + 2.6}" cy="${top - 0.4}" r="0.8" fill="none" stroke="#c9b6e8" stroke-width="0.35"/>`}`;
      // The bust. Shades on for a floor filler; it loses its head on a trainwreck.
      const bust = `<rect x="33.4" y="36" width="11.2" height="6" fill="#efe6f4"/><rect x="33.4" y="36" width="3.6" height="6" fill="#c9b6e8"/><rect x="32.6" y="35" width="12.8" height="1.2" fill="#f6f0fa"/>
        <path d="M33.6 35 q0.6 -4.4 4.2 -5 l0.6 -1.6 h1.4 l0.6 1.6 q3.6 0.6 4.2 5z" fill="#f6f0fa"/><path d="M33.6 35 q0.6 -4.4 4.2 -5 l0.6 -1.6 h0.6 v6.6z" fill="#d8c8ee"/><path d="M36 35 q1.6 -2.6 3.6 -2.4 q1.6 0.2 3 2.4" stroke="#c9b6e8" stroke-width="0.3" fill="none"/>
        <g class="sfall" style="--o:50% 100%;--fx:9px;--fy:12px;--fr:128deg;--fd:0.6s"><g class="fgo" style="--o:50% 100%;--fa:vdance 0.4s ease-in-out infinite alternate"><ellipse cx="39.1" cy="24.4" rx="3.2" ry="4" fill="#f6f0fa"/><path d="M35.9 24.4 a3.2 4 0 0 1 3.2 -4 v8 a3.2 4 0 0 1 -3.2 -4z" fill="#d8c8ee"/>
        ${[[36.4, 21.6], [37.8, 20.4], [39.4, 20], [41, 20.6], [42.2, 21.8], [36, 23.2], [42.4, 23.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.05" fill="#efe6f4" stroke="#c9b6e8" stroke-width="0.25"/>`).join('')}
        <g class="foff"><path d="M37.2 24.4 q0.7 -0.5 1.4 0 M39.8 24.4 q0.7 -0.5 1.4 0" stroke="#a892cc" stroke-width="0.3" fill="none"/><ellipse cx="37.9" cy="24.9" rx="0.5" ry="0.3" fill="#fff"/><ellipse cx="40.5" cy="24.9" rx="0.5" ry="0.3" fill="#fff"/></g>
        <path d="M39.2 24.6 l-0.5 1.9 h0.9" stroke="#a892cc" stroke-width="0.3" fill="none"/><path d="M38.2 27.4 q1 0.4 2 0" stroke="#a892cc" stroke-width="0.3" fill="none"/>
        <g class="fon"><g class="fgo" style="--fa:vdrop 0.5s cubic-bezier(.3,1.6,.6,1) both;--from:-9px"><path d="M36 23.8 h6.4 v0.6 h-0.6 v1 h-0.6 v0.6 h-1.4 v-0.6 h-0.5 v-1 h-0.4 v1 h-0.5 v0.6 h-1.4 v-0.6 h-0.5 v-1 h-0.5z" fill="#111"/><path d="M37 24.4 h0.6 M37.6 25 h0.6 M40.2 24.4 h0.6 M40.8 25 h0.6" stroke="#fff" stroke-width="0.3"/></g></g>
        <g class="at" style="--at:3"><path d="M35.6 24.6 q0 -5.4 3.5 -5.4 q3.5 0 3.5 5.4" stroke="#ff71ce" stroke-width="0.6" fill="none"/><rect x="35" y="23.6" width="1.3" height="2.4" rx="0.5" fill="#01cdfe"/><rect x="41.9" y="23.6" width="1.3" height="2.4" rx="0.5" fill="#01cdfe"/></g></g></g>
        <g class="son"><path d="M37.4 29 l1 -1 l0.8 0.8 l0.9 -1.2 l0.8 1.4" stroke="#a892cc" stroke-width="0.3" fill="none"/></g>`;
      const tv = (x, y, w, h, screen) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="0.8" fill="#d8ceb8"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="0.8" fill="none" stroke="#a89a80" stroke-width="0.3"/><rect x="${x + 1}" y="${y + 1}" width="${w - 4}" height="${h - 2.2}" rx="0.8" fill="#0a0a14"/><clipPath id="vwtv${x}${y}"><rect x="${x + 1}" y="${y + 1}" width="${w - 4}" height="${h - 2.2}" rx="0.8"/></clipPath><g clip-path="url(#vwtv${x}${y})"><g class="poff">${screen(x + 1, y + 1, w - 4, h - 2.2)}</g><g class="pon"><rect x="${x + 1}" y="${y + 1}" width="${w - 4}" height="${h - 2.2}" fill="#0000aa"/>${tx(x + 1 + (w - 4) / 2, y + h / 2 + 0.4, 'NO SIGNAL', 1.2, '#fff', M)}</g>
        <rect class="dr" style="--t:${2 + (x % 3)}s;--x0:0px;--y0:${y - 1}px;--x1:0px;--y1:${y + h}px" x="${x + 1}" y="0" width="${w - 4}" height="0.7" fill="#fff" opacity="0.25"/></g><circle cx="${x + w - 1.5}" cy="${y + 2.2}" r="0.6" fill="#8a7c64"/><circle cx="${x + w - 1.5}" cy="${y + 4.2}" r="0.6" fill="#8a7c64"/><circle class="bk" style="--t:1.6s" cx="${x + w - 1.5}" cy="${y + h - 1.6}" r="0.35" fill="#05ffa1"/>`;
      const bars = (x, y, w, h) => `${['#f4f4f5', '#fffb96', '#01cdfe', '#05ffa1', '#ff71ce', '#ff3b5c', '#1d3bd8'].map((c, i) => `<rect x="${f1(x + (i * w) / 7)}" y="${y}" width="${f1(w / 7 + 0.1)}" height="${h}" fill="${c}"/>`).join('')}<rect x="${x}" y="${y + h - 2.6}" width="${w}" height="2.6" fill="#0a0a14" opacity="0.8"/>${perRound(x + w / 2, y + h - 0.7, ['CH 03', 'CH 07', 'CH 12', 'CH 19', 'CH 33', 'CH 99'], 1.5, '#05ffa1')}`;
      const snow = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#4a4a5a"/>${[...Array(9)].map((_, i) => `<rect class="bk" style="--t:${(0.12 + (i % 4) * 0.05).toFixed(2)}s;--dl:${(-i * 0.03).toFixed(2)}s" x="${x}" y="${f1(y + (i * h) / 9)}" width="${w}" height="${f1(h / 18)}" fill="#fff" opacity="0.5"/>`).join('')}`;
      const heart = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#2a0a5a"/><g class="pu" style="--t:0.5s;--p0:0.7;--p1:1.15;--q0:0.8"><path d="M${x + w / 2} ${y + h * 0.8} q-4 -2.6 -3 -4.8 q1.2 -1.8 3 0.2 q1.8 -2 3 -0.2 q1 2.2 -3 4.8z" fill="#ff71ce"/></g>`;
      const tvs = `${tv(106, 31, 14, 11, snow)}${tv(121, 31, 14, 11, heart)}${tv(112, 19.4, 16, 11.6, bars)}<path d="M118 19.4 l-3 -4 M122 19.4 l4 -4.6" stroke="#8a7c64" stroke-width="0.3"/>`;
      const loader = win(104, 2.6, 33, 11.4, 'aesthetic.exe', `${tx(120.5, 8.2, 'LOADING NOSTALGIA', 1.6, '#111')}<rect x="106" y="9.4" width="22.6" height="2.8" fill="#fff" stroke="#404040" stroke-width="0.25"/>${[...Array(10)].map((_, i) => `<rect class="${i < 1 ? '' : 'at'}" style="--at:${Math.ceil(i / 2)}" x="${106.5 + i * 2.2}" y="9.8" width="1.8" height="2" fill="#000080"/>`).join('')}${perRound(132.6, 11.8, ['5%', '20%', '40%', '60%', '80%', '100%'], 1.7, '#111', F)}`);
      const pop = (a, x, y, title, icon) => `<g class="at" style="--at:${a}"><g class="bo" style="--t:${3 + a * 0.4}s;--by:-0.5px">${win(x, y, 13, 7.4, title, `<g transform="translate(${x + 6.5} ${y + 5})">${icon}</g>`, ['#000080', '#b967ff', '#008080', '#ff71ce', '#000080'][a - 1])}</g></g>`;
      const pops = `${pop(1, 53, 10.6, 'mix.wav', '<path d="M-1.4 1.2 v-3.2 l3 -0.8 v3.2" stroke="#111" stroke-width="0.4" fill="none"/><circle cx="-2" cy="1.2" r="0.8" fill="#111"/><circle cx="1" cy="0.4" r="0.8" fill="#111"/>')}${pop(2, 87.6, 14.4, 'trash', '<path d="M-1.6 -1.6 h3.2 l-0.4 3.6 h-2.4z" fill="#8a8a8a"/><rect x="-2" y="-2.2" width="4" height="0.6" fill="#555"/>')}
        ${pop(3, 22.6, 9, 'smile.bmp', '<circle r="1.9" fill="#fffb96" stroke="#111" stroke-width="0.25"/><circle cx="-0.7" cy="-0.5" r="0.25" fill="#111"/><circle cx="0.7" cy="-0.5" r="0.25" fill="#111"/><path d="M-0.9 0.5 q0.9 0.9 1.8 0" stroke="#111" stroke-width="0.25" fill="none"/>')}${pop(4, 39.6, 3, 'palm.gif', '<path d="M0 2 q-0.4 -2 0.2 -3.6" stroke="#2f6a3a" stroke-width="0.4" fill="none"/><path d="M0.2 -1.6 q1.6 -1 2.4 0.4 M0.2 -1.6 q-1.6 -1 -2.4 0.4 M0.2 -1.6 q0.4 -1.6 1.6 -1.4" stroke="#05a86a" stroke-width="0.4" fill="none"/>')}
        ${pop(5, 89.6, 5.6, 'dolphin', '<path d="M-2.4 0.6 q2 -2.6 4.8 -0.6 l0.9 -0.5 l-0.3 1.1 q-2.6 1.4 -5.4 0z" fill="#01cdfe"/><path d="M-0.2 -0.8 l0.5 -1 l0.5 1.1z" fill="#01cdfe"/>')}`;
      const errors = `<g class="pon">${[...Array(7)].map((_, i) => `<g class="pgo" style="--pa:vdrop 0.3s ${(0.1 + i * 0.12).toFixed(2)}s cubic-bezier(.3,1.5,.6,1) both;--from:-8px">${win(30 + i * 8.4, 3 + i * 3, 22, 8.6, 'Error', `<circle cx="${33.4 + i * 8.4}" cy="${8.4 + i * 3}" r="1.5" fill="#ff3b3b"/><path d="M${32.7 + i * 8.4} ${7.7 + i * 3} l1.4 1.4 M${34.1 + i * 8.4} ${7.7 + i * 3} l-1.4 1.4" stroke="#fff" stroke-width="0.4"/>${tx(43.4 + i * 8.4, 8 + i * 3, 'vibe.dll not found', 1.3, '#111')}<rect x="${38 + i * 8.4}" y="${9 + i * 3}" width="6" height="2" fill="#c0c0c0" stroke="#404040" stroke-width="0.25"/>${tx(41 + i * 8.4, 10.5 + i * 3, 'OK', 1.2, '#111')}`)}</g>`).join('')}</g>
        <g class="son">${win(24, 12, 19, 7, 'Error', `${tx(33.5, 17.4, 'vibe.dll not found', 1.3, '#111')}`)}</g>`;
      // Dolphins jumping in front of the sun.
      const dolphin = (k, c) => `<g class="dr ffast" style="--t:4.4s;--ft:1.4s;--dl:${-k * 2.2}s;--x0:${k ? 100 : 60}px;--y0:35px;--x1:${k ? 60 : 100}px;--y1:35px"><g class="bo" style="--t:1.1s;--dl:${-k * 2.2}s;--by:-12px"><g transform="scale(${k ? -1 : 1} 1)"><path d="M-4 0.6 q3 -4 7.6 -1.4 l1.6 -0.8 l-0.5 1.8 q-4 2.6 -8.7 0.4z" fill="${c}"/><path d="M-0.4 -1.6 l0.9 -1.8 l0.8 2z" fill="${c}"/><path d="M-4 0.6 l-1.8 -1.4 l0.4 2.2z" fill="${c}"/><circle cx="3.4" cy="-0.4" r="0.25" fill="#12062e"/></g></g></g>`;
      const shapes = `<g transform="translate(51 8)"><g class="sp" style="--t:14s"><path d="M0 -3 l2.8 4.8 h-5.6z" fill="none" stroke="#fffb96" stroke-width="0.4"/></g></g>
        <g class="bo" style="--t:3.6s;--by:-1px"><circle cx="97" cy="24" r="2.6" fill="#ff71ce"/><path d="M94.4 24 h5.2 M97 21.4 v5.2 M95 22.4 q2 1 4 0 M95 25.6 q2 -1 4 0" stroke="#fff" stroke-width="0.2" fill="none" opacity="0.7"/></g>
        <g class="sw" style="--o:50% 50%;--t:5s;--a0:-12deg;--a1:12deg"><path d="M24 4 l8 -1.6 l10 2.4 l-8 2z" fill="#fff"/>${[0, 1, 2, 3].map((i) => `<path d="M${24 + i * 2.5 + (i % 2) * 0} ${4 - i * 0.2} l2 -0.4 l2.5 0.6 l-2 0.5z" fill="#ff71ce" transform="translate(${i % 2 ? 2.5 : 0} ${i % 2 ? 0.6 : 0})"/>`).join('')}</g>`;
      let water = '';
      for (let i = 0; i < 16; i += 1) water += `<path class="${i % 3 ? '' : 'tw'}" style="--dl:${-i * 0.3}s" d="M${f1(r() * 156)} ${f1(35 + r() * 6)} h${f1(2 + r() * 4)}" stroke="#fff" stroke-width="0.25" opacity="0.6"/>`;
      let grid = '';
      [46, 51, 58, 68, 82].forEach((y) => { grid += `<line x1="0" y1="${y}" x2="160" y2="${y}" stroke="#ff71ce" stroke-width="0.3" opacity="0.5"/>`; });
      for (let i = 0; i < 5; i += 1) grid += `<line class="vw-run ppause" style="animation-delay:${(-i * 0.7).toFixed(1)}s" x1="0" y1="42" x2="160" y2="42" stroke="#01cdfe" stroke-width="0.4"/>`;
      return `<defs>${grad('vwsky', [[0, '#2a0a5a'], [0.5, '#a02a9a'], [0.85, '#ff7ab0'], [1, '#ffb38a']])}${grad('vwsun', [[0, '#fffb96'], [0.55, '#ff9a5a'], [1, '#ff3b9a']])}</defs><rect width="160" height="42" fill="url(#vwsky)"/><rect class="dn" style="--k:0.11" width="160" height="42" fill="#06224a"/>${nstars(r, 22, 14)}
        <g class="mv" style="--dy:0.9px">${sun}</g>${peaks([[0, 30], [8, 22], [16, 27], [26, 17], [36, 26], [46, 21], [56, 31]], 1)}${peaks([[104, 31], [112, 22], [122, 27], [132, 16], [142, 25], [152, 20], [160, 28]], 1)}
        <rect y="33.6" width="160" height="8.4" fill="#0a6a8a"/><rect y="33.6" width="160" height="8.4" fill="#ff71ce" fill-opacity="0.18"/><rect y="33.4" width="160" height="0.5" fill="#01cdfe"/>${[0, 1, 2].map((i) => `<rect class="tw" style="--t:${1.2 + i * 0.4}s" x="${72 + i * 2}" y="${35 + i * 2}" width="${16 - i * 4}" height="0.8" fill="#ff9a5a" opacity="0.6"/>`).join('')}${water}
        ${dolphin(0, '#01cdfe')}${dolphin(1, '#b967ff')}
        ${shapes}${palm(26, 42, 1.3, 3)}${palm(134, 42, 1.1, -3)}${column(30, 15, false)}${column(50, 31, true)}${bust}${tvs}${loader}${pops}
        ${glitch(64, 3.6, '▶ PLAY', 2.4)}<g class="poff">${perRound(92, 3.6, ['0:00:00', '0:12:07', '0:24:31', '0:36:55', '0:48:02', '0:59:59'], 2.2, '#fff')}</g><g class="pon">${tx(92, 3.6, '--:--:--', 2.2, '#ff3b3b', M, 'class="bk" style="--t:0.3s"')}</g>
        ${glitch(106.6, 18.4, '美', 3.2, J)}${glitch(106.6, 22.2, '学', 3.2, J)}${glitch(54.6, 27, '夢', 3, J)}
        <rect class="dr" style="--t:5s;--x0:0px;--y0:-3px;--x1:0px;--y1:44px" width="160" height="0.9" fill="#fff" opacity="0.12"/><rect class="dr" style="--t:8s;--dl:-3s;--x0:0px;--y0:-3px;--x1:0px;--y1:44px" width="160" height="0.5" fill="#01cdfe" opacity="0.2"/>
        <g class="fon">${glitch(80, 12, 'ＡＥＳＴＨＥＴＩＣ', 4.6, J, 'class="bk" style="--t:0.24s"')}</g>${errors}
        ${ground('#12062e', '#24104e', `${rays(14, '#ff71ce', 0.3)}${grid}`)}`;
    },
    vip: { name: 'APOLLO.EXE', line: 'I have been buffering since 1995. Play something timeless.', skin: '#ece6f2', hair: '#f4f4f5', clothes: '#f4f4f5' },
    enter(api, p, { end, T }) {
      api.place(p, 50, 58);
      p.el.classList.add('hidden-in');
      api.callout('DOWNLOADING VIP… 99%', 50, 14, 1900);
      [0, 1, 2].forEach((k) => { api.later(() => p.el.classList.remove('hidden-in'), T + 300 + k * 260); api.later(() => p.el.classList.add('hidden-in'), T + 400 + k * 260); });
      api.later(() => { p.el.classList.remove('hidden-in'); api.rain('sprk', 24); api.burst('💾', 50, 44); api.say(p, 'DOWNLOAD COMPLETE', 1400); }, T + 1150);
      api.later(() => api.move(p, ...end, { speed: 12, then: 'idle' }), T + 2300);
      return T + 3200;
    },
    kit(api) {
      const fin = '<svg viewBox="0 0 40 22"><path d="M2 14 q12 -16 30 -6 l6 -3 l-2 7 q-16 10 -34 2z" fill="#01cdfe"/><path d="M16 6 l3 -6 l3 7z" fill="#01cdfe"/><path d="M2 14 l-2 -6 l5 3z" fill="#01cdfe"/><circle cx="30" cy="9" r="1" fill="#12062e"/></svg>';
      return {
        yells: ['404!', 'CTRL ALT DEL!', 'BUFFERING…', 'BOOO!'],
        cheers: ['ＡＥＳＴＨＥＴＩＣ', '🐬', 'SO SMOOTH!', 'REWIND IT!'],
        filler() {
          api.rain('sprk', 44);
          api.later(() => api.callout('🐬 A E S T H E T I C 🐬', 50, 20, 2600), 400);
          [62, 76, 88].forEach((y, k) => api.across(`fin${k % 2 ? ' flipx' : ''}`, fin, y, 1900 + k * 200, { delay: 300 + k * 400, rtl: k % 2 === 1 }));
        },
        wreck() {
          api.later(() => api.callout('💾 VIBE.DLL NOT FOUND 💾', 50, 25, 1150), 300);
          api.later(() => api.overlay('v-bsod tmp', '<b>Deep Cut 95</b><p>A fatal exception 0xDJ has occurred at VIBE:0000. The current vibe will be terminated.</p><p>* Press any key to apologize.<br>* Press CTRL+ALT+DEL to restart the party.</p>'), 1500);
        },
      };
    },
  };
})();
