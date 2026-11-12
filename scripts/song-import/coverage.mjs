// How many charted songs the site can now score without the judge, before and after the import.
import fs from 'node:fs';
import { allSongs, tKey, artistKey, artistsMatch, firstArtist } from './lib.mjs';
const DATA = process.env.SONG_DATA || new URL('./data/', import.meta.url).pathname;
const charts = JSON.parse(fs.readFileSync(DATA + 'charts.json', 'utf8'));
const res = {};
for (const label of ['before', 'after']) {
  const songs = allSongs().filter((s) => label === 'after' || !s.imported);
  const byT = new Map(); for (const s of songs) { const k = tKey(s.title); if (!byT.has(k)) byT.set(k, []); byT.get(k).push(s); }
  const art = new Map(); for (const s of songs) { const k = artistKey(firstArtist(s.artist)); art.set(k, (art.get(k) || 0) + 1); }
  const st = { songs: 0, inList: 0, artistKnown: 0, judge: 0 };
  for (const e of charts) {
    if (!e.charts.hot100) continue; const y = Number(e.charts.hot100.first.slice(0, 4)); if (y < 1958 || y > 2020) continue;
    st.songs += 1;
    if ((byT.get(e.key) || []).some((s) => e.artists.some((a) => artistsMatch(firstArtist(s.artist), firstArtist(a))))) st.inList += 1;
    else if ((art.get(artistKey(firstArtist(e.artists[0]))) || 0) >= 2) st.artistKnown += 1;
    else st.judge += 1;
  }
  res[label] = st;
}
for (const [k, v] of Object.entries(res)) console.log(k, `Hot 100 songs 1958-2020: ${v.songs}; in the list ${(v.inList / v.songs * 100).toFixed(1)}%; artist known (scored from MusicBrainz) ${(v.artistKnown / v.songs * 100).toFixed(1)}%; would reach the judge ${(v.judge / v.songs * 100).toFixed(1)}%`);
