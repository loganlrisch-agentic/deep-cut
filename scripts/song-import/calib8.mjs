// The release-date rule for 2021 on, measured on hand-checked songs.
import fs from 'node:fs';
import { allSongs, tKey, artistsMatch, firstArtist } from './lib.mjs';
import { loadEvidence, evidenceFor } from './ev.mjs';
const DATA = process.env.SONG_DATA || new URL('./data/', import.meta.url).pathname;
const charts = JSON.parse(fs.readFileSync(DATA + 'charts.json', 'utf8'));
const hand = allSongs().filter((s) => !s.imported);
const ev = loadEvidence(new Set([...charts.map((e) => e.key), ...hand.flatMap((x) => [x.title, ...x.aliases].map(tKey))]));
const by = new Map(); for (const e of charts) { if (!by.has(e.key)) by.set(e.key, []); by.get(e.key).push(e); }
const day = (d) => Date.parse(`${d}T00:00:00Z`) / 864e5;
export const dateYear = (first, dates, maxGap = 120) => { const ok = dates.filter((d) => day(d) <= day(first) + 7 && day(first) - day(d) <= maxGap); if (!ok.length) return null; const ys = new Set(ok.map((d) => Number(d.slice(0, 4)))); return ys.size === 1 ? [...ys][0] : null; };
const st = {}; const bad = [];
const add = (k, s, y) => { const t = st[k] || (st[k] = { n: 0, exact: 0 }); t.n += 1; if (y === s.year) t.exact += 1; };
for (const s of hand) {
  if (s.year < 2018) continue;
  const hits = (by.get(tKey(s.title)) || []).filter((e) => e.artists.some((a) => artistsMatch(firstArtist(s.artist), firstArtist(a))));
  if (hits.length !== 1) continue; const e = hits[0];
  const first = Object.values(e.charts).map((c) => c.first).sort()[0];
  const x = evidenceFor(ev, s.title, [s.artist, ...e.artists]); if (!x.dates.length) continue;
  for (const g of [60, 120, 180]) { const y = dateYear(first, x.dates, g); if (y) { add(`gap<=${g}`, s, y); if (g === 120 && y !== s.year) bad.push(`${s.title} - ${s.artist}: list ${s.year}, chart ${first}, release ${x.dates.join('/')}`); } }
  add('any release date (no chart check)', s, Number(x.dates.slice().sort()[0].slice(0, 4)));
}
for (const [k, t] of Object.entries(st)) console.log(k.padEnd(36), String(t.n).padStart(5), 'exact', (t.exact / t.n * 100).toFixed(1));
console.log(bad.join('\n'));
