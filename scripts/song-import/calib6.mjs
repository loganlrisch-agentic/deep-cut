// Year accuracy of each tier build.mjs uses, measured on the hand-checked list.
import fs from 'node:fs';
import { allSongs, tKey, artistsMatch, firstArtist } from './lib.mjs';
import { loadEvidence, evidenceFor } from './ev.mjs';
const DATA = process.env.SONG_DATA || new URL('./data/', import.meta.url).pathname;
const charts = JSON.parse(fs.readFileSync(DATA + 'charts.json', 'utf8')); const ev = loadEvidence(new Set([...charts.map((e) => e.key), ...allSongs().flatMap((x) => [x.title, ...x.aliases].map(tKey))]));
const by = new Map(); for (const e of charts) { if (!by.has(e.key)) by.set(e.key, []); by.get(e.key).push(e); }
const st = {}; const add = (k, s, y) => { const t = st[k] || (st[k] = { n: 0, exact: 0, dec: 0 }); t.n += 1; if (y === s.year) t.exact += 1; if (Math.floor(y / 10) === Math.floor(s.year / 10)) t.dec += 1; };
for (const s of allSongs()) {
  const hits = (by.get(tKey(s.title)) || []).filter((e) => e.artists.some((a) => artistsMatch(firstArtist(s.artist), firstArtist(a))));
  if (hits.length !== 1) continue; const e = hits[0];
  const f = Object.values(e.charts).map((c) => c.first).sort()[0]; const y = Number(f.slice(0, 4)), m = Number(f.slice(5, 7));
  const x = evidenceFor(ev, s.title, [s.artist, ...e.artists]); if (!x.minYear) continue;
  const spread = x.years.length ? Math.max(...x.years) - Math.min(...x.years) : 0;
  let tier = null, yr = y;
  if (x.minYear === y - 1 && m <= 3 && spread <= 1) { tier = 'C'; yr = y - 1; } else if (x.minYear !== y || m < 3) continue; else tier = x.srcs.length >= 2 && spread <= 1 ? 'A' : 'B';
  add(tier, s, yr); add(`${tier} ${x.srcs.join('')}`, s, yr);
}
for (const [k, t] of Object.entries(st).sort()) console.log(k.padEnd(22), String(t.n).padStart(5), 'exact', (t.exact / t.n * 100).toFixed(1), 'decade', (t.dec / t.n * 100).toFixed(2));
