// Builds the candidate list: every charted song the list doesn't have, with what the data sources agree on.
import fs from 'node:fs';
import { allSongs, tKey, songKey, artistKey, artistsMatch, firstArtist } from './lib.mjs';
import { loadEvidence, evidenceFor } from './ev.mjs';
import { mapGenres, PARENT, NEW_GENRES } from './genres.mjs';
const charts = JSON.parse(fs.readFileSync((process.env.SONG_DATA || new URL('./data/', import.meta.url).pathname) + 'charts.json', 'utf8')); const ev = loadEvidence(); const db = allSongs();
const dbTitle = new Map(); for (const s of db) for (const t of [s.title, ...s.aliases]) { for (const k of new Set([tKey(t), songKey(t)])) { if (!dbTitle.has(k)) dbTitle.set(k, []); dbTitle.get(k).push(s); } }
const dbArtist = new Map(); for (const s of db) { const k = artistKey(firstArtist(s.artist)); if (!dbArtist.has(k)) dbArtist.set(k, []); dbArtist.get(k).push(s); }
const SMALL = new Set(['a', 'an', 'the', 'and', 'but', 'or', 'for', 'nor', 'of', 'on', 'in', 'to', 'at', 'by', 'with', 'from', 'as', 'vs', 'vs.', 'de', 'la', 'el', 'y', 'del', 'en', 'n']);
const fixTitle = (t) => { let s = String(t).replace(/\s*\((?:from|theme from|love theme|main theme|theme)[^)]*\)\s*$/i, '').replace(/\s*\[[^\]]*\]\s*$/, '').replace(/\|/g, '/').replace(/\s+/g, ' ').trim(); const w = s.split(' '); return w.map((x, i) => (i > 0 && i < w.length - 1 && SMALL.has(x.toLowerCase()) && !/^\(/.test(x) && !/[:\-–(]$/.test(w[i - 1]) ? x.toLowerCase() : x)).join(' '); };
const fixArtist = (a) => String(a).replace(/\s+Featuring\s+/g, ' ft. ').replace(/\s+Feat\.?\s+/gi, ' ft. ').replace(/\s+(?:Duet With|With)\s+/g, ' & ').replace(/\s+[xX]\s+/g, ' & ').replace(/\s+And\s+/g, ' & ').replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
const XMAS = /christmas|xmas|santa|sleigh|jingle|noel|mistletoe|snowman|reindeer|rudolph|navidad|holiday|winter wonderland|silent night|silver bells|deck the|let it snow|little drummer|auld lang|frosty|o holy night|away in a manger|new year/i;
const BADT = /\b(remix|medley|megamix|live|part (ii|2|two)|pt\.? ?2|reprise|re-?recorded|re-?issue|version\)|mix\)|edit\)|\d{4} (version|remaster))\b|\//i;
const CH_STRONG = { country: 'country', country_airplay: 'country', latin: 'latin', rock: 'rock', alternative: 'rock', dance_electronic: 'edm', jazz: 'jazz' };
const ORDER = ['hot100', 'pop', 'adult_pop', 'adult_contemporary', 'country', 'country_airplay', 'hiphop', 'rock', 'alternative', 'dance_electronic', 'latin', 'gospel', 'jazz', 'uk'];
const SIZE = { hot100: 100, uk: 100, country: 50, hiphop: 50, latin: 50, pop: 40, adult_pop: 40, adult_contemporary: 30, rock: 50, dance_electronic: 50, gospel: 25, jazz: 30, alternative: 40, country_airplay: 60 };
const cls = (v) => (v < 0.48 ? 1 : v >= 0.59 ? 3 : 2);
const THEMES = { summer: /\bsummer(time)?\b|\bbeach\b/i, winter: /\bwinter\b|\bsnow\b/i, fire: /\bfire\b|\bflames?\b|\bburn(ing|in'?)?\b/i, water: /\brain(y|ing)?\b|\bocean\b|\briver\b|\bsea\b|\bwaves?\b|\bwater\b/i, space: /\bmoon(light)?\b|\bspace\b|\brocket\b|\bgalaxy\b|\bplanet\b/i, night: /\bnight\b|\bmidnight\b|\btonight\b/i, money: /\bmoney\b|\bcash\b|\bdollars?\b|\bmillionaire\b/i, cowboy: /\bcowboys?\b|\brodeo\b|\bcowgirls?\b/i, city: /\bcity\b|new york|\bl\.a\.|chicago|hollywood|vegas/i };
const out = []; const why = {}; const bump = (k) => { why[k] = (why[k] || 0) + 1; };
for (const e of charts) {
  const names = Object.keys(e.charts);
  const lead = ORDER.find((c) => e.charts[c]);
  let title = e.charts[lead].title; let artist = e.charts[lead].artist;
  const sameT = [...(dbTitle.get(e.key) || []), ...(dbTitle.get(songKey(title)) || [])];
  if (sameT.some((s) => e.artists.some((a) => artistsMatch(firstArtist(s.artist), firstArtist(a)) || artistsMatch(s.artist, a)))) { bump('already in list'); continue; }
  const shared = sameT.length > 0;
  if (XMAS.test(title)) { bump('holiday song'); continue; }
  if (BADT.test(title)) { bump('remix/live/medley/double side'); continue; }
  const firsts = names.map((c) => e.charts[c].first).sort(); const f = firsts[0]; const y = Number(f.slice(0, 4)), m = Number(f.slice(5, 7));
  const x = evidenceFor(ev, title, e.artists);
  // Year: the first chart week and Spotify's earliest release have to name the same year.
  let tier = null;
  const spread = x.years.length ? Math.max(...x.years) - Math.min(...x.years) : 0;
  if (!x.minYear) { bump('year: no second source'); continue; }
  let year = y;
  if (x.minYear === y - 1 && m <= 3 && spread <= 1) { year = y - 1; tier = 'C'; }   // out late one year, on the chart early the next
  else if (x.minYear !== y) { bump('year: sources disagree'); continue; }
  else if (m < 3) { bump('year: charted in Jan/Feb (could be the year before)'); continue; }
  else tier = x.srcs.length >= 2 && spread <= 1 ? 'A' : 'B';
  if (lead === 'uk') {
    // UK-only songs: the chart prints titles in capitals, so take the spelling from Spotify.
    const hit = (ev.byTitle.get(e.key) || []).find((h) => e.artists.some((a) => artistsMatch(firstArtist(a), h.artists.join(' & '))));
    if (!hit) { bump('uk only, no spelling'); continue; }
    title = hit.name.replace(/\s+-\s+[^-]*\b(remaster(ed)?|version|edit|mono|stereo|mix|single|album|live|from|feat\.?|with|bonus|original|radio)\b[^-]*$/i, ''); artist = hit.artists.join(' & ');
    if (tKey(title) !== e.key || BADT.test(title)) { bump('uk only, spelling mismatch'); continue; }
  }
  title = fixTitle(title); artist = fixArtist(artist);
  if (!title || title.length > 70 || artist.length > 80 || !/[A-Za-z0-9]/.test(title)) { bump('odd title'); continue; }
  // Genre.
  const known = dbArtist.get(artistKey(firstArtist(artist))) || [];
  let profile = null;
  if (known.length >= 3) { const mm = new Map(); known.forEach((s) => s.genres.forEach((g) => mm.set(g, (mm.get(g) || 0) + 1))); profile = [...mm.entries()].filter(([, n]) => n / known.length >= 0.5).sort((a, b) => b[1] - a[1]).map(([g]) => g).filter((g) => !NEW_GENRES.includes(g)).slice(0, 2); if (!profile.length) profile = null; }
  const scored = mapGenres(x.genres); const tops = scored.filter(([g]) => !NEW_GENRES.includes(g)); const tot = tops.reduce((a, [, v]) => a + v, 0);
  const subs = scored.filter(([g, v]) => NEW_GENRES.includes(g) && v >= 1).map(([g]) => g);
  const chartG = [...new Set(names.map((c) => CH_STRONG[c]).filter(Boolean))];
  const rb = names.includes('hiphop');
  let genres = []; let gsrc = '';
  if (profile) { genres = [...profile]; gsrc = 'profile'; for (const g of chartG) if (!genres.includes(g) && genres.length < 3) genres.push(g); }
  else if (chartG.length && (!tops.length || tops.slice(0, 3).some(([g]) => chartG.includes(g)))) { genres = [...chartG]; gsrc = 'chart'; if (tops.length && !genres.includes(tops[0][0]) && tops[0][1] / tot >= 0.4) genres.push(tops[0][0]); }
  else if (rb && tops.length) { genres = tops.map(([g]) => g).filter((g) => ['rnb', 'hiphop', 'soul', 'funk', 'disco'].includes(g)).slice(0, 2); gsrc = 'rb chart'; }
  else if (tops.length && tops[0][1] / tot >= 0.5) { genres = [tops[0][0]]; if (tops[1] && tops[1][1] >= tops[0][1] * 0.6) genres.push(tops[1][0]); gsrc = 'spotify'; }
  if (names.includes('gospel') && !genres.includes('gospel')) genres.push('gospel');
  if (!genres.length) { bump('genre: sources unclear'); continue; }
  for (const sg of subs) { if (genres.length >= 4) break; const p = PARENT[sg]; if ((!p || genres.includes(p)) && !genres.includes(sg)) genres.push(sg); }
  if (genres.includes('gospel') && subs.includes('christian') && !genres.includes('christian')) genres.push('christian');
  // Energy (an estimate): the artist's usual level when Spotify's numbers agree with it, otherwise only a clear reading.
  const fe = x.energy != null && x.dance != null ? 0.5 * x.energy + 0.3 * x.dance + 0.2 * (x.valence ?? 0.5) : null;
  let med = null; if (known.length >= 3) { const es = known.map((s) => s.energy).sort(); med = es[Math.floor(es.length / 2)]; }
  let energy = 2;
  if (fe != null && med) energy = cls(fe) === med ? med : fe >= 0.7 ? 3 : fe < 0.33 ? 1 : 2;
  else if (fe != null) energy = fe >= 0.66 ? 3 : fe < 0.36 ? 1 : 2;
  else if (med) energy = med;
  // Tags: only what the title says outright, plus two moods Spotify's numbers show clearly.
  const tags = [];
  for (const [t, re] of Object.entries(THEMES)) if (re.test(title)) tags.push(t);
  if (x.energy != null && x.dance >= 0.75 && x.energy >= 0.75 && x.valence >= 0.7) tags.push('party');
  if (x.energy != null && x.valence <= 0.2 && x.energy <= 0.4 && x.acoustic >= 0.5) tags.push('sad');
  if (known.length >= 4) for (const t of ['party', 'hype', 'romantic', 'dark', 'angry', 'epic', 'funny', 'sexy']) { if (tags.includes(t)) continue; if (known.filter((s) => s.tags.includes(t)).length / known.length >= 0.6 && !(t === 'party' && fe != null && fe < 0.5) && !(t === 'hype' && fe != null && fe < 0.55)) tags.push(t); }
  let hit = 0; for (const c of names) { const ch = e.charts[c]; hit += ((SIZE[c] + 1 - Math.min(ch.peak, SIZE[c])) / SIZE[c]) * 50 * (c === 'hot100' ? 1 : c === 'uk' ? 0.6 : 0.7) + Math.min(ch.weeks, 40) * (c === 'hot100' ? 1 : 0.5); }
  // An artist's spelling as the list already has it.
  if (known.length && !/ ft\. | & |,/.test(artist)) { const c = new Map(); known.forEach((s) => { if (!/ ft\. | & |,/.test(s.artist)) c.set(s.artist, (c.get(s.artist) || 0) + 1); }); const best = [...c.entries()].sort((a, b) => b[1] - a[1])[0]; if (best && artistKey(best[0]) === artistKey(artist)) artist = best[0]; }
  out.push({ title, artist, year, shared, genres, energy, tags, explicit: x.explicit === true, tier, gsrc, charts: names, hit: Math.round(hit), known: known.length, key: e.key, first: f, pop: x.pop });
  bump(`kept (${gsrc})`);
}
fs.writeFileSync((process.env.SONG_DATA || new URL('./data/', import.meta.url).pathname) + 'candidates.json', JSON.stringify(out));
console.log(why); console.log('candidates', out.length, 'tiers', ['A','B','C'].map((t) => out.filter((c) => c.tier === t).length), 'shared title', out.filter((c) => c.shared).length);
const old = db.filter((s) => s.year <= 1963); console.log('db songs <=1963 with oldies', old.filter((s) => s.genres.includes('oldies')).length, 'of', old.length);
