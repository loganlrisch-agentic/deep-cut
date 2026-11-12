// Charted songs from 2021 on that the list still lacks, biggest hits first (for checking by hand).
import fs from 'node:fs';
import { allSongs, tKey, songKey, artistsMatch, firstArtist } from './lib.mjs';
const DATA = process.env.SONG_DATA || new URL('./data/', import.meta.url).pathname;
const charts = JSON.parse(fs.readFileSync(DATA + 'charts.json', 'utf8'));
const dbT = new Map(); for (const s of allSongs()) for (const t of [s.title, ...s.aliases]) { for (const k of new Set([tKey(t), songKey(t)])) { if (!dbT.has(k)) dbT.set(k, []); dbT.get(k).push(s); } }
const XMAS = /christmas|xmas|santa|sleigh|jingle|noel|mistletoe|snowman|reindeer|rudolph|navidad|holiday|winter wonderland|silent night|let it snow|feliz/i;
const SIZE = { hot100: 100, uk: 100, country: 50, hiphop: 50, latin: 50, pop: 40, adult_pop: 40, adult_contemporary: 30, rock: 50, dance_electronic: 50, gospel: 25, jazz: 30, alternative: 40, country_airplay: 60 };
const out = [];
for (const e of charts) {
  const f = Object.values(e.charts).map((c) => c.first).sort()[0]; if (f < '2021-01-01') continue;
  if ((dbT.get(e.key) || []).some((s) => e.artists.some((a) => artistsMatch(firstArtist(s.artist), firstArtist(a))))) continue;
  const lead = ['hot100', 'country', 'hiphop', 'latin', 'pop', 'rock', 'dance_electronic', 'adult_pop', 'country_airplay', 'uk'].find((c) => e.charts[c]) || Object.keys(e.charts)[0];
  const t = e.charts[lead].title; if (XMAS.test(t) || /\//.test(t)) continue;
  let hit = 0; for (const [c, ch] of Object.entries(e.charts)) hit += ((SIZE[c] + 1 - Math.min(ch.peak, SIZE[c] || 100)) / (SIZE[c] || 100)) * 50 * (c === 'hot100' ? 1 : c === 'uk' ? 0.6 : 0.7) + Math.min(ch.weeks, 40) * (c === 'hot100' ? 1 : 0.5);
  out.push({ title: t, artist: e.charts[lead].artist, first: f, charts: Object.keys(e.charts), hot100peak: e.charts.hot100?.peak || null, weeks: e.charts.hot100?.weeks || 0, hit: Math.round(hit) });
}
out.sort((a, b) => b.hit - a.hit);
fs.writeFileSync(DATA + 'missing-recent.json', JSON.stringify(out, null, 1));
console.log('missing 2021+', out.length, 'on Hot 100', out.filter((x) => x.hot100peak).length, 'top 40', out.filter((x) => x.hot100peak && x.hot100peak <= 40).length);
console.log(out.slice(0, 40).map((x) => `${x.title} | ${x.artist} | ${x.first} | ${x.charts.join('+')} | peak ${x.hot100peak}`).join('\n'));
