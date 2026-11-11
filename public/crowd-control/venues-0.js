// Shared drawing helpers for the venues in venues-*.js. Loaded before them, and before stage.js.
// A venue registers itself as window.CCVenues[id] = { scene, art(r, tools), vip, enter(api, p, at), kit(api) }.
// The backdrop is the top 42 of a 160 x 100 drawing. Phones show x from about 22 to 138, so anything that
// matters stays inside that; wide screens show all of x but cut off the top 19.
(function () {
  'use strict';
  const V = (window.CCVenues = window.CCVenues || {});
  const F = 'font-family="Arial Black, Arial, sans-serif" font-weight="900"';
  const M = 'font-family="Courier New, monospace" font-weight="700"';
  const S = 'font-family="Georgia, serif" font-weight="700"';
  const tx = (x, y, t, size, fill, font = F, more = '') => `<text x="${x}" y="${y}" text-anchor="middle" ${font} font-size="${size}" fill="${fill}" ${more}>${t}</text>`;
  const grad = (id, stops, dir = 'v') => `<linearGradient id="${id}" x1="0" y1="0" x2="${dir === 'h' ? 1 : 0}" y2="${dir === 'h' ? 0 : 1}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`;
  const f1 = (n) => Number(n).toFixed(1);
  const rnd = (r, a, b) => a + r() * (b - a);
  // Stars. With from > 0 they come out a few at a time, starting that round.
  const nstars = (r, n, maxY, from = 0, x0 = 0, x1 = 160) => {
    let s = '';
    for (let i = 0; i < n; i += 1) s += `<circle class="star${from ? ' at' : ''}" style="${from ? `--at:${Math.min(5, from + (i % (6 - from)))};` : ''}animation-delay:${(-r() * 3).toFixed(1)}s" cx="${f1(rnd(r, x0, x1))}" cy="${f1(r() * maxY)}" r="${(0.2 + r() * 0.4).toFixed(2)}" fill="#fff"/>`;
    return s;
  };
  // A row of chasing bulbs.
  const bulbs = (x0, x1, y, n, colors = ['#ffd23f'], cls = 'tw', t = '0.8s') => {
    let s = '';
    for (let i = 0; i < n; i += 1) s += `<circle class="${cls}" style="--t:${t};--dl:${(-(i % 3) * 0.27).toFixed(2)}s" cx="${f1(x0 + ((x1 - x0) * i) / (n - 1))}" cy="${y}" r="0.6" fill="${colors[i % colors.length]}"/>`;
    return s;
  };
  // Text that changes with the round: one line per round, only the current one showing.
  const perRound = (x, y, list, size, fill, font = M) => list.map((t, i) => `<g class="rng" style="--a:${i};--b:${i === list.length - 1 ? 5 : i}">${tx(x, y, t, size, fill, font)}</g>`).join('');
  // Puts the VIP in (or on) something for the ride in; it's taken away when they arrive.
  const ride = (api, p, svg, ms, { w = '11cqw', under = false } = {}) => {
    const el = document.createElement('span');
    el.className = `vx${under ? ' under' : ''}`;
    el.style.setProperty('--w', w);
    el.innerHTML = svg;
    p.el.querySelector('.pb').appendChild(el);
    api.later(() => el.remove(), ms);
    return el;
  };
  // A full-venue layer for a one-off effect during an entrance (removed with the other VIP effects).
  const stageFx = (api, html) => api.overlay('vipfx vfx-full', html);
  // A checkerboard floor, drawn in the same perspective as the dance floor.
  const checker = (fill, cols = 12, rows = 6, op = 1) => {
    const yAt = (j) => 42 + 58 * (j / rows) ** 1.35;
    const xAt = (t, y) => 22 - (22 * (y - 42)) / 58 + t * (116 + (44 * (y - 42)) / 58);
    let s = '';
    for (let j = 0; j < rows; j += 1) for (let i = 0; i < cols; i += 1) {
      if ((i + j) % 2) continue;
      const y0 = yAt(j), y1 = yAt(j + 1);
      s += `<polygon points="${f1(xAt(i / cols, y0))},${f1(y0)} ${f1(xAt((i + 1) / cols, y0))},${f1(y0)} ${f1(xAt((i + 1) / cols, y1))},${f1(y1)} ${f1(xAt(i / cols, y1))},${f1(y1)}" fill="${fill}" opacity="${op}"/>`;
    }
    return s;
  };
  // A puffy cloud around 0,0 (wrap it in a moving group, or give x and y).
  const cloud = (x, y, s, fill = '#fff', op = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}" opacity="${op}"><ellipse rx="6" ry="2.2"/><ellipse cx="-3" cy="-1.4" rx="3" ry="2"/><ellipse cx="2" cy="-2" rx="3.6" ry="2.6"/></g>`;
  // Things that float up from the floor (bubbles, sky lanterns), the opposite of rain().
  const rise = (api, cls, n, ms = 2800) => {
    if (api.calm()) return;
    for (let k = 0; k < n; k += 1) {
      const c = document.createElement('i');
      c.className = cls;
      c.style.left = `${api.r() * 100}%`;
      api.fx.appendChild(c);
      c.animate([{ top: '104%', transform: 'translateX(0)' }, { top: '-12%', transform: `translateX(${(api.r() - 0.5) * 70}px)` }], { duration: ms + api.r() * 1600, delay: api.r() * 900, easing: 'ease-out', fill: 'both' }).onfinish = () => c.remove();
    }
  };
  window.CCV = { V, F, M, S, tx, grad, f1, rnd, nstars, bulbs, perRound, ride, stageFx, checker, cloud, rise };
})();
