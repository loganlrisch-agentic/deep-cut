import fs from 'node:fs';
import { allSongs, tKey, artistsMatch, firstArtist } from './lib.mjs';
import { loadEvidence, evidenceFor } from './ev.mjs';
const charts = JSON.parse(fs.readFileSync((process.env.SONG_DATA || new URL('./data/', import.meta.url).pathname) + 'charts.json', 'utf8')); const ev = loadEvidence();
console.log('titles', ev.byTitle.size, 'artists with genres', ev.artistGenres.size);
const by = new Map(); for (const e of charts) { if (!by.has(e.key)) by.set(e.key, []); by.get(e.key).push(e); }
const rows = []; const st = { n: 0, same: 0, pm1: 0, dec: 0 }; const bad = [];
for (const s of allSongs()) {
  const hits = (by.get(tKey(s.title)) || []).filter((e) => e.artists.some((a) => artistsMatch(firstArtist(s.artist), firstArtist(a))));
  const e = hits.length === 1 ? hits[0] : null;
  const x = evidenceFor(ev, s.title, e ? [s.artist, ...e.artists] : [s.artist]);
  const f = e ? Object.values(e.charts).map((c) => c.first).sort()[0] : null;
  rows.push({ title: s.title, artist: s.artist, year: s.year, genres: s.genres, energy: s.energy, tags: s.tags, explicit: s.explicit, fav: s.fav, charts: e ? Object.keys(e.charts) : [], first: f, ev: x });
  if (f && x.minYear) { const y = Number(f.slice(0, 4)), m = Number(f.slice(5, 7)); if (x.minYear === y && m >= 3) { st.n += 1; if (y === s.year) st.same += 1; if (Math.abs(y - s.year) <= 1) st.pm1 += 1; if (Math.floor(y / 10) === Math.floor(s.year / 10)) st.dec += 1; else bad.push(`${s.title} - ${s.artist}: db ${s.year}, chart ${f}, spotify ${x.years.join('/')}`); } }
}
fs.writeFileSync((process.env.SONG_DATA || new URL('./data/', import.meta.url).pathname) + 'dbrows.json', JSON.stringify(rows));
console.log('T1 with all sources', st, (st.same / st.n).toFixed(4), (st.pm1 / st.n).toFixed(4), (st.dec / st.n).toFixed(4));
console.log(bad.slice(0, 50).join('\n'));
console.log('db songs with features', rows.filter((r) => r.ev.energy != null).length, 'with artist genres', rows.filter((r) => r.ev.genres.length).length);
