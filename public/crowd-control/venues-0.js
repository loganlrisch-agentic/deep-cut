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
  window.CCV = { V, F, M, S, tx, grad, f1, rnd, nstars, bulbs, perRound, ride, stageFx };
})();
