import fs from 'node:fs';
import { songKey, artistKey, allSongs, GENRES, TAGS } from '../../lib/songs/index.js';
export { songKey, artistKey, allSongs, GENRES, TAGS };
export function parseCsv(text) {
  const rows = []; let row = []; let cur = ''; let q = false;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i += 1; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else if (c !== '\r') cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  const h = rows.shift();
  return rows.filter((r) => r.length === h.length).map((r) => Object.fromEntries(h.map((k, i) => [k, r[i]])));
}
export const readCsv = (p) => parseCsv(fs.readFileSync(p, 'utf8'));
// Title key that also drops Spotify's " - Remastered 2011" style suffixes.
export const tKey = (t) => songKey(String(t).replace(/\s+-\s+[^-]*\b(remaster(ed)?|version|edit|mono|stereo|mix|single|album|live|from|feat\.?|with|bonus|original|recorded|soundtrack|radio|explicit|clean|deluxe|acoustic|demo|\d{4})\b[^-]*$/i, '').replace(/\s*\((?:from|theme|love theme|original|single|album|radio|remaster)[^)]*\)/gi, ''));
const STOP = new Set(['and', 'featuring', 'feat', 'ft', 'with', 'the', 'x', 'duet', 'introducing', 'starring', 'his', 'her', 'orchestra', 'band', 'vs', 'presents', 'co', 'or', 'a', 'of']);
export const aTokens = (a) => artistKey(String(a).replace(/[\[\]'"]/g, ' ')).split(' ').filter((w) => w && !STOP.has(w));
export function artistsMatch(a, b) {
  const A = aTokens(a), B = aTokens(b);
  if (!A.length || !B.length) return false;
  const sa = new Set(A), sb = new Set(B);
  const inB = A.filter((w) => sb.has(w)).length, inA = B.filter((w) => sa.has(w)).length;
  return inB === A.length || inA === B.length;
}
export const firstArtist = (a) => String(a).split(/\s+(?:featuring|feat\.?|ft\.?|with|duet with|introducing|starring|x|vs\.?)\s+|\s*[,&+]\s*|\s+and\s+/i)[0].trim();
export const listOf = (s) => { try { return JSON.parse(String(s).replace(/^\[|\]$/g, (m) => m).replace(/'/g, '"')); } catch { return String(s).replace(/^\[|\]$/g, '').split(/',\s*'|",\s*"|',\s*"|",\s*'/).map((x) => x.replace(/^['"\s]+|['"\s]+$/g, '')).filter(Boolean); } };
const DATA = process.env.SONG_DATA || new URL('./data/', import.meta.url).pathname; const D = DATA, D2 = DATA;
export function loadBillboard() {
  const all = JSON.parse(fs.readFileSync(`${D}hot100-all.json`, 'utf8'));
  const m = new Map();
  for (const wk of all) for (const e of wk.data) {
    const id = `${e.song}\u0001${e.artist}`;
    let s = m.get(id);
    if (!s) { s = { title: e.song, artist: e.artist, first: wk.date, peak: e.this_week, weeks: 0, debutWoc: e.weeks_on_chart, last: wk.date }; m.set(id, s); }
    s.peak = Math.min(s.peak, e.this_week); s.weeks += 1; s.last = wk.date;
  }
  return [...m.values()];
}
export function loadSpotify() {
  const out = new Map();
  const add = (name, artists, year, o) => { const k = tKey(name); if (!k) return; if (!out.has(k)) out.set(k, []); out.get(k).push({ name, artists, year, ...o }); };
  for (const r of readCsv(`${D2}spotify-160k.csv`)) add(r.name, listOf(r.artists), Number(r.year), { pop: Number(r.popularity), explicit: r.explicit === '1', energy: Number(r.energy), valence: Number(r.valence), dance: Number(r.danceability), acoustic: Number(r.acousticness), tempo: Number(r.tempo), src: 'a' });
  for (const r of readCsv(`${D}spotify-30k.csv`)) add(r.track_name, [r.track_artist], Number(String(r.track_album_release_date).slice(0, 4)), { pop: Number(r.track_popularity), explicit: null, energy: Number(r.energy), valence: Number(r.valence), dance: Number(r.danceability), acoustic: Number(r.acousticness), tempo: Number(r.tempo), genre: r.playlist_genre, sub: r.playlist_subgenre, src: 'b' });
  return out;
}
export function spotifyFor(sp, title, artist) { return (sp.get(tKey(title)) || []).filter((x) => artistsMatch(firstArtist(artist), x.artists.join(' & ')) || artistsMatch(artist, x.artists.join(' & '))); }
