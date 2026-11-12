import fs from 'node:fs';
import { loadSpotify, spotifyFor, allSongs, tKey, artistsMatch, firstArtist } from './lib.mjs';
const charts = JSON.parse(fs.readFileSync((process.env.SONG_DATA || new URL('./data/', import.meta.url).pathname) + 'charts.json', 'utf8')); const sp = loadSpotify();
const by = new Map(); for (const e of charts) { if (!by.has(e.key)) by.set(e.key, []); by.get(e.key).push(e); }
const rules = {
  'earliest': (c) => c.y,
  'earliest MarDec': (c) => (c.m >= 3 ? c.y : null),
  'earliest AprDec': (c) => (c.m >= 4 ? c.y : null),
  'earliest MayDec': (c) => (c.m >= 5 ? c.y : null),
  '2+ charts agree yr, AprDec': (c) => (c.m >= 4 && c.n2 ? c.y : null),
  'sp==earliest': (c) => (c.sy === c.y ? c.y : null),
  'sp==earliest MarDec': (c) => (c.sy === c.y && c.m >= 3 ? c.y : null),
  'sp==earliest-1, JanMar': (c) => (c.sy === c.y - 1 && c.m <= 3 ? c.sy : null),
  'no sp, AprDec': (c) => (!c.sy && c.m >= 4 ? c.y : null),
  'no sp, AprDec, <2012': (c) => (!c.sy && c.m >= 4 && c.y < 2012 ? c.y : null),
  'no sp, AprDec, <2012, not xxx0': (c) => (!c.sy && c.m >= 4 && c.y < 2012 && c.y % 10 !== 0 ? c.y : null),
  'earliest AprDec <2012 not xxx0': (c) => (c.m >= 4 && c.y < 2012 && c.y % 10 !== 0 ? c.y : null),
  'earliest AprDec <2012': (c) => (c.m >= 4 && c.y < 2012 ? c.y : null),
  'earliest AprDec >=2012': (c) => (c.m >= 4 && c.y >= 2012 ? c.y : null),
  'earliest AprDec >=2012 sp==': (c) => (c.m >= 4 && c.y >= 2012 && c.sy === c.y ? c.y : null),
};
const stat = Object.fromEntries(Object.keys(rules).map((k) => [k, { n: 0, same: 0, dec: 0, pm1: 0, late: 0 }]));
const bad = [];
let matched = 0;
for (const s of allSongs()) {
  const hits = (by.get(tKey(s.title)) || []).filter((e) => e.artists.some((a) => artistsMatch(firstArtist(s.artist), firstArtist(a))));
  if (hits.length !== 1) continue; matched += 1;
  const e = hits[0]; const firsts = Object.values(e.charts).map((c) => c.first).sort(); const f = firsts[0];
  const sps = spotifyFor(sp, s.title, s.artist).map((x) => x.year).filter((y) => y > 1900);
  const c = { y: Number(f.slice(0, 4)), m: Number(f.slice(5, 7)), sy: sps.length ? Math.min(...sps) : 0, n2: firsts.length >= 2 && firsts[1].slice(0, 4) === f.slice(0, 4) };
  for (const [k, fn] of Object.entries(rules)) { const y = fn(c); if (y == null) continue; const st = stat[k]; st.n += 1; if (y === s.year) st.same += 1; if (Math.abs(y - s.year) <= 1) st.pm1 += 1; if (Math.floor(y / 10) === Math.floor(s.year / 10)) st.dec += 1; if (y < s.year) st.late += 1; }
  if (c.m >= 4 && c.y < 2012 && c.y % 10 !== 0 && Math.floor(c.y / 10) !== Math.floor(s.year / 10)) bad.push(`${s.title} - ${s.artist}: db ${s.year}, first chart ${f} [${Object.keys(e.charts).join(',')}]`);
}
console.log('matched', matched);
for (const [k, st] of Object.entries(stat)) console.log(k.padEnd(34), String(st.n).padStart(5), 'exact', (st.same / st.n * 100).toFixed(1), '±1', (st.pm1 / st.n * 100).toFixed(1), 'decade', (st.dec / st.n * 100).toFixed(2), 'db later than chart', st.late);
console.log(bad.length); console.log(bad.slice(0, 45).join('\n'));
