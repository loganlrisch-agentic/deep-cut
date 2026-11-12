// Evidence about a song from every Spotify-derived dataset on hand: release years, audio features, explicit flag, artist genres.
import fs from 'node:fs';
import { readCsv, parseCsv, tKey, artistsMatch, firstArtist, listOf, artistKey } from './lib.mjs';
const DATA = process.env.SONG_DATA || new URL('./data/', import.meta.url).pathname; const D = DATA, D2 = DATA, M = DATA + 'musicoset/';
const tsv = (p) => { const [h, ...rows] = fs.readFileSync(p, 'utf8').split('\n').filter(Boolean).map((l) => l.split('\t')); return rows.map((r) => Object.fromEntries(h.map((k, i) => [k, r[i]]))); };
const num = (v) => { const n = Number(v); return Number.isFinite(n) && v !== '' && v !== 'NA' ? n : null; };
// keep: title keys worth loading from the 1.2-million-track catalog (the songs on the charts and in the list), to save memory.
export function loadEvidence(keep = null) {
  const byTitle = new Map(); const artistGenres = new Map();
  const add = (name, artists, o) => { const k = tKey(name); if (!k) return; if (!byTitle.has(k)) byTitle.set(k, []); byTitle.get(k).push({ name, artists, ...o }); };
  const addG = (artist, genres) => { const k = artistKey(artist); if (!k || !genres.length) return; if (!artistGenres.has(k)) artistGenres.set(k, new Set()); genres.forEach((g) => artistGenres.get(k).add(g)); };
  for (const r of readCsv(`${D2}spotify-160k.csv`)) add(r.name, listOf(r.artists), { year: num(r.year), pop: num(r.popularity), explicit: r.explicit === '1', energy: num(r.energy), valence: num(r.valence), dance: num(r.danceability), acoustic: num(r.acousticness), tempo: num(r.tempo), src: 'a' });
  for (const r of readCsv(`${D}spotify-30k.csv`)) add(r.track_name, [r.track_artist], { year: num(String(r.track_album_release_date).slice(0, 4)), pop: num(r.track_popularity), explicit: null, energy: num(r.energy), valence: num(r.valence), dance: num(r.danceability), acoustic: num(r.acousticness), tempo: num(r.tempo), playlist: r.playlist_genre, sub: r.playlist_subgenre, src: 'b' });
  const feats = new Map(tsv(`${M}songfeatures/acoustic_features.csv`).map((r) => [r.song_id, r]));
  const rel = new Map(tsv(`${M}metadata/tracks.csv`).map((r) => [r.song_id, r.release_date]));
  for (const r of tsv(`${M}metadata/songs.csv`)) {
    const m = /^\('?"?(.*?)'?"?, '?"?(.*?)'?"?\)$/.exec(r.billboard || ''); const f = feats.get(r.song_id) || {};
    const artists = [...String(r.artists).matchAll(/: ['"](.*?)['"][,}]/g)].map((x) => x[1]);
    const o = { year: num(String(rel.get(r.song_id) || '').slice(0, 4)), pop: num(r.popularity), explicit: r.explicit === 'True', energy: num(f.energy), valence: num(f.valence), dance: num(f.danceability), acoustic: num(f.acousticness), tempo: num(f.tempo), src: 'c' };
    add(r.song_name, artists, o); if (m && tKey(m[1]) !== tKey(r.song_name)) add(m[1], [m[2], ...artists], o);
  }
  for (const r of tsv(`${M}metadata/artists.csv`)) addG(r.name, listOf(r.genres));
  for (const r of readCsv(`${D}billboard-audio.csv`)) {
    const g = listOf(r.spotify_genre); addG(firstArtist(r.performer), g); addG(r.performer, g);
    if (r.spotify_track_id === 'NA') continue;
    add(r.song, [r.performer], { year: null, pop: num(r.spotify_track_popularity), explicit: r.spotify_track_explicit === 'TRUE' ? true : r.spotify_track_explicit === 'FALSE' ? false : null, energy: num(r.energy), valence: num(r.valence), dance: num(r.danceability), acoustic: num(r.acousticness), tempo: num(r.tempo), src: 'd' });
  }
  for (const r of readCsv(`${D2}spotify-artist-genres.csv`)) addG(r.artists, listOf(r.genres));
  // Spotify release dates (to the day) for songs on the daily top-50 charts in 73 countries, Oct 2023 to Jul 2024,
  // and the most-streamed songs of 2023 and 2024.
  if (fs.existsSync(`${D}spotify-recent.tsv`)) {
    const lines = fs.readFileSync(`${D}spotify-recent.tsv`, 'utf8').split('\n'); lines.shift();
    for (const l of lines) {
      if (!l) continue; const c = l.split('\t'); if (!/^\d{4}-\d{2}-\d{2}$/.test(c[2] || '')) continue;
      add(c[0], c[1].split(' & '), { year: Number(c[2].slice(0, 4)), date: c[2], pop: null, explicit: c[3] === '1' ? true : c[3] === '0' ? false : null, energy: num(c[4]), valence: num(c[5]), dance: num(c[6]), acoustic: num(c[7]), tempo: num(c[8]), src: 'f' });
    }
  }
  // The 1.2-million-track Spotify catalog (album release years, 1900s to 2020).
  if (fs.existsSync(`${D}spotify-1m.tsv`)) {
    const lines = fs.readFileSync(`${D}spotify-1m.tsv`, 'utf8').split('\n'); lines.shift();
    for (const l of lines) {
      if (!l) continue; const c = l.split('\t'); const k = tKey(c[0]);
      if (!k || (keep && !keep.has(k))) continue;
      add(c[0], c[1].split(' & '), { year: num(c[2]), pop: null, explicit: c[3] === '1', energy: num(c[4]), valence: num(c[5]), dance: num(c[6]), acoustic: num(c[7]), tempo: num(c[8]), src: 'e' });
    }
  }
  return { byTitle, artistGenres };
}
const avg = (xs) => { const v = xs.filter((x) => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
export function evidenceFor(ev, title, artists) {
  const list = Array.isArray(artists) ? artists : [artists];
  const hits = (ev.byTitle.get(tKey(title)) || []).filter((x) => list.some((a) => artistsMatch(firstArtist(a), x.artists.join(' & ')) || artistsMatch(a, x.artists.join(' & '))));
  const years = hits.map((x) => x.year).filter((y) => y && y > 1900);
  const genres = new Set();
  for (const a of list) for (const k of [artistKey(a), artistKey(firstArtist(a))]) (ev.artistGenres.get(k) || []).forEach((g) => genres.add(g));
  const ex = hits.map((x) => x.explicit).filter((x) => x != null);
  return { n: hits.length, dates: hits.map((x) => x.date).filter(Boolean), years, minYear: years.length ? Math.min(...years) : 0, srcs: [...new Set(hits.map((x) => x.src))], energy: avg(hits.map((x) => x.energy)), valence: avg(hits.map((x) => x.valence)), dance: avg(hits.map((x) => x.dance)), acoustic: avg(hits.map((x) => x.acoustic)), tempo: avg(hits.map((x) => x.tempo)), explicit: ex.length ? ex.some(Boolean) : null, pop: Math.max(0, ...hits.map((x) => x.pop || 0)), playlists: [...new Set(hits.map((x) => x.playlist).filter(Boolean))], subs: [...new Set(hits.map((x) => x.sub).filter(Boolean))], genres: [...genres] };
}
