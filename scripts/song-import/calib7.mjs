// Two looser year rules, measured on the hand-checked list.
import fs from 'node:fs';
import { allSongs, tKey, artistsMatch, firstArtist } from './lib.mjs';
import { loadEvidence, evidenceFor } from './ev.mjs';
const DATA = process.env.SONG_DATA || new URL('./data/', import.meta.url).pathname;
const charts = JSON.parse(fs.readFileSync(DATA + 'charts.json', 'utf8'));
const ev = loadEvidence(new Set([...charts.map((e) => e.key), ...allSongs().flatMap((x) => [x.title, ...x.aliases].map(tKey))]));
const by = new Map(); for (const e of charts) { if (!by.has(e.key)) by.set(e.key, []); by.get(e.key).push(e); }
const st = {}; const add = (k, s, y) => { const t = st[k] || (st[k] = { n: 0, exact: 0, dec: 0 }); t.n += 1; if (y === s.year) t.exact += 1; if (Math.floor(y / 10) === Math.floor(s.year / 10)) t.dec += 1; };
for (const s of allSongs()) {
  const hits = (by.get(tKey(s.title)) || []).filter((e) => e.artists.some((a) => artistsMatch(firstArtist(s.artist), firstArtist(a))));
  if (hits.length !== 1) continue; const e = hits[0];
  const f = Object.values(e.charts).map((c) => c.first).sort()[0]; const y = Number(f.slice(0, 4)), m = Number(f.slice(5, 7)), d = Number(f.slice(8, 10));
  const x = evidenceFor(ev, s.title, [s.artist, ...e.artists]); if (!x.minYear) continue;
  const cnt = new Map(); x.years.forEach((v) => cnt.set(v, (cnt.get(v) || 0) + 1)); const mode = [...cnt.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0];
  const allSame = x.years.every((v) => v === y);
  if (x.minYear === y && m < 3) { add('Jan/Feb, min==chart', s, y); if (allSame && x.years.length >= 2) add('Jan/Feb, every source==chart (2+)', s, y); if (m === 2 && d >= 15) add('late Feb, min==chart', s, y); if (allSame && x.years.length >= 3) add('Jan/Feb, every source==chart (3+)', s, y); }
  if (x.minYear !== y && m >= 3) { add('Mar-Dec, min!=chart (all)', s, y); if (mode === y && x.minYear >= y - 2) add('Mar-Dec, mode==chart, min within 2', s, y); if (mode === y && cnt.get(y) >= 3 && x.minYear >= y - 2) add('Mar-Dec, mode==chart (3+), min within 2', s, y); }
}
for (const [k, t] of Object.entries(st)) console.log(k.padEnd(42), String(t.n).padStart(5), 'exact', (t.exact / t.n * 100).toFixed(1), 'decade', (t.dec / t.n * 100).toFixed(2));
