import fs from 'node:fs';
import { mapGenres, NEW_GENRES } from './genres.mjs';
import { artistKey, firstArtist } from './lib.mjs';
const rows = JSON.parse(fs.readFileSync((process.env.SONG_DATA || new URL('./data/', import.meta.url).pathname) + 'dbrows.json', 'utf8'));
const byArtist = new Map(); for (const r of rows) { const k = artistKey(firstArtist(r.artist)); if (!byArtist.has(k)) byArtist.set(k, []); byArtist.get(k).push(r); }
const CH = { country: ['country'], country_airplay: ['country'], latin: ['latin'], rock: ['rock'], alternative: ['rock'], dance_electronic: ['edm'], gospel: ['gospel'], jazz: ['jazz'], hiphop: ['rnb', 'hiphop', 'soul', 'funk', 'disco'] };
const profile = (r) => { const others = (byArtist.get(artistKey(firstArtist(r.artist))) || []).filter((x) => x !== r); if (others.length < 3) return null; const m = new Map(); others.forEach((x) => x.genres.forEach((g) => m.set(g, (m.get(g) || 0) + 1))); return [...m.entries()].filter(([, n]) => n / others.length >= 0.5).sort((a, b) => b[1] - a[1]).map(([g]) => g); };
const sp = (r) => { const s = mapGenres(r.ev.genres).filter(([g]) => !NEW_GENRES.includes(g)); if (!s.length) return null; const tot = s.reduce((a, [, v]) => a + v, 0); return { top: s[0][0], share: s[0][1] / tot, list: s.map(([g]) => g), s }; };
const chart = (r) => { const g = new Set(); let strong = []; for (const c of r.charts) { if (CH[c]) { CH[c].forEach((x) => g.add(x)); if (c !== 'hiphop') strong.push(CH[c][0]); } } return { any: [...g], strong: [...new Set(strong)], rb: r.charts.includes('hiphop') }; };
const rules = {
  'artist profile (3+ other songs)': (r) => profile(r),
  'chart genre (country/latin/rock/dance/jazz)': (r) => { const c = chart(r); return c.strong.length ? c.strong : null; },
  'spotify top, share>=.6': (r) => { const s = sp(r); return s && s.share >= 0.6 ? [s.top] : null; },
  'spotify top, share>=.45': (r) => { const s = sp(r); return s && s.share >= 0.45 ? [s.top] : null; },
  'spotify top (any)': (r) => { const s = sp(r); return s ? [s.top] : null; },
  'spotify top2': (r) => { const s = sp(r); return s ? s.list.slice(0, 2) : null; },
  'R&B chart ∩ spotify': (r) => { const c = chart(r); const s = sp(r); if (!c.rb || !s) return null; const g = s.list.filter((x) => ['rnb', 'hiphop', 'soul', 'funk', 'disco'].includes(x)).slice(0, 2); return g.length ? g : null; },
  'not on R&B chart, spotify top is rnb/hiphop': (r) => { const c = chart(r); const s = sp(r); return !c.rb && s && ['rnb', 'hiphop'].includes(s.top) && r.charts.includes('hot100') ? [s.top] : null; },
  'playlist genre (song-level)': (r) => { const m = { pop: 'pop', rap: 'hiphop', rock: 'rock', latin: 'latin', 'r&b': 'rnb', edm: 'edm' }; const g = r.ev.playlists.map((p) => m[p]).filter(Boolean); return g.length === 1 ? g : null; },
  'profile agrees w/ spotify top': (r) => { const p = profile(r); const s = sp(r); return p && s && p.includes(s.top) ? [s.top] : null; },
};
for (const [name, fn] of Object.entries(rules)) {
  let n = 0, any = 0, first = 0, all = 0, tot = 0;
  for (const r of rows) { const g = fn(r); if (!g || !g.length) continue; n += 1; if (g.some((x) => r.genres.includes(x))) any += 1; if (r.genres.includes(g[0])) first += 1; g.forEach((x) => { tot += 1; if (r.genres.includes(x)) all += 1; }); }
  console.log(name.padEnd(46), String(n).padStart(6), 'shares a genre', (any / n * 100).toFixed(1), 'first in db', (first / n * 100).toFixed(1), 'each label in db', (all / tot * 100).toFixed(1));
}
