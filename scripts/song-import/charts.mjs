// Builds one table of every song on the Billboard charts and the UK singles chart, with its first chart week on each.
import fs from 'node:fs';
import { readCsv, tKey, artistsMatch, firstArtist } from './lib.mjs';
const DATA = process.env.SONG_DATA || new URL('./data/', import.meta.url).pathname; const R = DATA + 'billboard-genre/';
const by = new Map();
const find = (title, artist) => {
  const k = tKey(title); if (!k) return null;
  let list = by.get(k); if (!list) { list = []; by.set(k, list); }
  let e = list.find((x) => x.artists.some((a) => artistsMatch(firstArtist(a), firstArtist(artist)) || artistsMatch(a, artist)));
  if (!e) { e = { key: k, title, artists: [artist], charts: {} }; list.push(e); }
  else if (!e.artists.includes(artist)) e.artists.push(artist);
  return e;
};
const note = (e, chart, date, pos, title, artist) => {
  if (!e) return;
  const c = e.charts[chart] || (e.charts[chart] = { first: date, peak: pos, weeks: 0, title, artist });
  if (date < c.first) { c.first = date; }
  c.peak = Math.min(c.peak, pos); c.weeks += 1;
};
const all = JSON.parse(fs.readFileSync(DATA + 'hot100-all.json', 'utf8'));
for (const wk of all) for (const x of wk.data) note(find(x.song, x.artist), 'hot100', wk.date, x.this_week, x.song, x.artist);
for (const ch of ['country', 'hiphop', 'latin', 'pop', 'rock', 'dance_electronic', 'gospel', 'jazz', 'adult_contemporary', 'adult_pop', 'alternative', 'country_airplay']) {
  for (const r of readCsv(`${R}${ch}.csv`)) note(find(r.title, r.artist), ch, r.chart_date, Number(r.ranking), r.title, r.artist);
}
for (const r of readCsv(DATA + 'uk.csv')) {
  const d = `${r.week.slice(0, 4)}-${r.week.slice(4, 6)}-${r.week.slice(6, 8)}`;
  const pos = Number(r.Position); if (!pos || !r.Song) continue;
  note(find(r.Song, String(r.Artist).replace(/\//g, ' & ')), 'uk', d, pos, r.Song, r.Artist);
}
const out = [...by.values()].flat();
fs.writeFileSync(DATA + 'charts.json', JSON.stringify(out));
const n = {}; for (const e of out) for (const c of Object.keys(e.charts)) n[c] = (n[c] || 0) + 1;
console.log('songs', out.length, n);
