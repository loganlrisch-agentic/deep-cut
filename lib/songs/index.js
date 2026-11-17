// The song list: about 24,000 songs (12,000 checked by hand, the rest imported from chart data; see scripts/song-import) with facts that don't change from night to night
// (genre, year, energy, mood). Crowd Control uses it to score clear-cut picks without calling the
// judge agent. Anything borderline, unknown or ambiguous still goes to the judge.
//
// Each line in lib/songs/data/*.js is:  Title|Artist|Year|genres|energy|tags|aliases
//   genres  comma list from GENRES
//   energy  1 slow, 2 mid, 3 high
//   tags    comma list from TAGS (moods, themes and the flags fav, explicit, joke)
//   aliases optional comma list of other names people type for the song
import pop from './data/pop.js';
import eighties from './data/eighties.js';
import seventies from './data/seventies.js';
import oldies from './data/oldies.js';
import nineties from './data/nineties.js';
import hiphop from './data/hiphop.js';
import rnb from './data/rnb.js';
import rock from './data/rock.js';
import country from './data/country.js';
import dance from './data/dance.js';
import world from './data/world.js';
import heavy from './data/heavy.js';
import themed from './data/themed.js';
import x01_pop_catalogs from './data/x01_pop_catalogs.js';
import x02_hiphop_catalogs from './data/x02_hiphop_catalogs.js';
import x03_player_picks from './data/x03_player_picks.js';
import x04_rnb_deep from './data/x04_rnb_deep.js';
import x05_classic_rock from './data/x05_classic_rock.js';
import x06_eighties_deep from './data/x06_eighties_deep.js';
import x07_seventies_deep from './data/x07_seventies_deep.js';
import x08_fifties_sixties_deep from './data/x08_fifties_sixties_deep.js';
import x09_country_deep from './data/x09_country_deep.js';
import x10_alt_indie_emo from './data/x10_alt_indie_emo.js';
import x11_nineties_deep from './data/x11_nineties_deep.js';
import x12_edm_deep from './data/x12_edm_deep.js';
import x13_latin_deep from './data/x13_latin_deep.js';
import x14_pop_modern from './data/x14_pop_modern.js';
import x16_rock_metal_deep from './data/x16_rock_metal_deep.js';
import x17_world_deep from './data/x17_world_deep.js';
import x18_occasions_deep from './data/x18_occasions_deep.js';
import x19_hiphop_uk_new from './data/x19_hiphop_uk_new.js';
import x20_gaps from './data/x20_gaps.js';
import x21_since2000 from './data/x21_since2000.js';
import x22_dj_picks from './data/x22_dj_picks.js';
import x23_dj_library from './data/x23_dj_library.js';
import x24_house from './data/x24_house.js';
import x25_recent from './data/x25_recent.js';
import x26_charts_1950s_1970s from './data/x26_charts_1950s_1970s.js';
import x27_charts_1980s_1990s from './data/x27_charts_1980s_1990s.js';
import x28_charts_2000s from './data/x28_charts_2000s.js';
import x29_charts_2010s_2020s from './data/x29_charts_2010s_2020s.js';

// Subgenres each belong to a main genre: a house song is also edm, so a request for edm still finds it.
export const SUBGENRE_OF = {
  house: 'edm', techno: 'edm', trance: 'edm', dnb: 'edm', dubstep: 'edm', trap: 'hiphop', drill: 'hiphop',
  reggaeton: 'latin', salsa: 'latin', bachata: 'latin', regionalmexican: 'latin', motown: 'soul', doowop: 'oldies',
  swing: 'jazz', dancehall: 'reggae', bluegrass: 'country', alternative: 'rock', grunge: 'rock',
};
export const GENRES = ['pop', 'rock', 'hiphop', 'rnb', 'country', 'edm', 'disco', 'funk', 'soul', 'latin', 'metal', 'punk', 'indie',
  'emo', 'folk', 'jazz', 'blues', 'classical', 'kpop', 'afrobeats', 'reggae', 'oldies', 'musical', 'kids', 'christmas',
  'gospel', 'christian', 'ska', ...Object.keys(SUBGENRE_OF)];
const withParents = (g) => [...new Set([...g, ...g.map((x) => SUBGENRE_OF[x]).filter(Boolean)])];
// Does a song have a genre the request asks for? A request for a subgenre (house) also takes a song that only
// has the main genre (edm) and no subgenre under it: most of the list was tagged before subgenres existed.
// A song with a different subgenre under the same main genre (techno) doesn't count.
export function genreFits(song, wanted) {
  if (song.genres.some((g) => wanted.includes(g))) return true;
  return wanted.some((w) => SUBGENRE_OF[w] && song.genres.includes(SUBGENRE_OF[w]) && !song.genres.some((g) => SUBGENRE_OF[g] === SUBGENRE_OF[w]));
}
export const TAGS = ['party', 'singalong', 'happy', 'sad', 'romantic', 'slowdance', 'chill', 'dark', 'spooky', 'funny', 'epic',
  'nostalgic', 'angry', 'sexy', 'hype', 'wedding', 'closer', 'linedance', 'summer', 'winter', 'fire', 'water', 'space', 'night',
  'money', 'cowboy', 'tropical', 'city'];
// anthem: a hype song that fills the floor whenever the crowd wants high energy, whatever else they asked for.
const FLAGS = ['fav', 'explicit', 'joke', 'anthem'];
export const DECADES = ['1950s', '1960s', '1970s', '1980s', '1990s', '2000s', '2010s', '2020s'];

// Moods that rule each other out. A pick that matches nothing asked for and carries one of these is a clear miss.
const OPPOSITES = {
  happy: ['sad', 'dark', 'spooky', 'angry'], party: ['sad', 'slowdance'], hype: ['slowdance', 'chill', 'sad'],
  slowdance: ['hype', 'angry'], romantic: ['angry', 'spooky', 'funny'], chill: ['hype', 'angry'], sad: ['party', 'happy'],
  dark: ['happy'], spooky: ['happy', 'romantic', 'summer'], winter: ['summer', 'tropical'], summer: ['winter', 'christmas'],
  wedding: ['angry', 'spooky', 'dark'], epic: [], singalong: [], closer: [],
};

// Genres that split a room. A song from only these never gets a top score unless the request asks for the genre.
const NICHE = ['metal', 'punk', 'emo', 'classical', 'kids', 'musical', 'christmas', 'jazz', 'blues', 'folk', 'kpop', 'reggae', 'afrobeats', 'gospel', 'christian', 'ska', 'swing', 'dancehall'];

// Sources from here on were imported from chart data (scripts/song-import), not checked by hand.
const IMPORTED_FROM = 37;
const SOURCES = [pop, eighties, seventies, oldies, nineties, hiphop, rnb, rock, country, dance, world, heavy, themed, x01_pop_catalogs, x02_hiphop_catalogs, x03_player_picks, x04_rnb_deep, x05_classic_rock, x06_eighties_deep, x07_seventies_deep, x08_fifties_sixties_deep, x09_country_deep, x10_alt_indie_emo, x11_nineties_deep, x12_edm_deep, x13_latin_deep, x14_pop_modern, x16_rock_metal_deep, x17_world_deep, x18_occasions_deep, x19_hiphop_uk_new, x20_gaps, x21_since2000, x22_dj_picks, x23_dj_library, x24_house, x25_recent, x26_charts_1950s_1970s, x27_charts_1980s_1990s, x28_charts_2000s, x29_charts_2010s_2020s];

// Lowercase, no accents or punctuation, "&" as "and", and "lovin'" spelled like "loving",
// so the same song typed different ways ends up as the same key.
export function songKey(raw) {
  return String(raw ?? '')
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/\s*[([].*?(feat|ft|with|remix|version|edit|live|remaster)[^)\]]*[)\]]/g, ' ')
    .replace(/\b(feat|ft|featuring)\b.*$/g, ' ')
    .replace(/&/g, ' and ')
    .replace(/(\w+)in['’`](?=\s|$)/g, '$1ing')
    .replace(/['’`]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\b(\w+[^aeiou\s\d])in\b/g, '$1ing')
    .trim()
    .replace(/^the /, '')
    .replace(/\s+/g, ' ');
}

// Artists keep their featured names, so "uptown funk bruno mars" still finds Mark Ronson ft. Bruno Mars.
export function artistKey(raw) {
  return songKey(String(raw ?? '').replace(/\b(feat\.?|ft\.?|featuring)\s/gi, ' and ').replace(/[(),]/g, ' '));
}

// Does a title have one of the words? "rain*" is any word that starts with rain, "*light" any word that ends
// with light, "wind" only that word, and "!rainbow*" rules a word out. Titles are read the way songKey reads
// them, so "Lightnin'" counts as "lightning" and a "(feat. ...)" part is left out.
export function titleHas(title, patterns = []) {
  const fits = (p, w) => (p.startsWith('*') ? w.endsWith(p.slice(1)) : p.endsWith('*') ? w.startsWith(p.slice(0, -1)) : w === p);
  const yes = patterns.filter((p) => !p.startsWith('!'));
  const no = patterns.filter((p) => p.startsWith('!')).map((p) => p.slice(1));
  return songKey(title).split(' ').some((w) => w && yes.some((p) => fits(p, w)) && !no.some((p) => fits(p, w)));
}

function parseLine(line, file) {
  const [title, artist, year, genres, energy, tags, aliases] = line.split('|').map((s) => (s || '').trim());
  const y = Number(year);
  const e = Number(energy);
  if (!title || !artist || !(y >= 1600 && y <= 2030) || ![1, 2, 3].includes(e)) throw new Error(`Bad song line in ${file}: ${line}`);
  const g = genres ? genres.split(',').map((s) => s.trim()).filter(Boolean) : [];
  const t = tags ? tags.split(',').map((s) => s.trim()).filter(Boolean) : [];
  for (const x of g) if (!GENRES.includes(x)) throw new Error(`Unknown genre "${x}" in ${file}: ${line}`);
  for (const x of t) if (!TAGS.includes(x) && !FLAGS.includes(x)) throw new Error(`Unknown tag "${x}" in ${file}: ${line}`);
  return {
    title, artist, year: y, decade: `${Math.floor(y / 10) * 10}s`, genres: withParents(g), energy: e,
    tags: t.filter((x) => TAGS.includes(x)), fav: t.includes('fav'), explicit: t.includes('explicit'), joke: t.includes('joke'), anthem: t.includes('anthem'),
    aliases: aliases ? aliases.split(',').map((s) => s.trim()).filter(Boolean) : [],
  };
}

let db;
function load() {
  if (db) return db;
  const songs = [];
  const seen = new Set();
  SOURCES.forEach((text, i) => {
    for (const raw of text.split('\n')) {
      const line = raw.trim();
      if (!line || line.startsWith('#')) continue;
      const s = parseLine(line, `source ${i}`);
      if (i >= IMPORTED_FROM) s.imported = true;
      const id = `${songKey(s.title)}|${artistKey(s.artist)}`;
      if (seen.has(id)) continue;
      seen.add(id);
      songs.push(s);
    }
  });
  const byTitle = new Map();
  const add = (k, s) => { if (!k) return; if (!byTitle.has(k)) byTitle.set(k, []); if (!byTitle.get(k).includes(s)) byTitle.get(k).push(s); };
  for (const s of songs) {
    s.titleKey = songKey(s.title);
    s.artistKey = artistKey(s.artist);
    add(s.titleKey, s);
    for (const a of s.aliases) add(songKey(a), s);
  }
  // Every credited name ("John Summit & Hayla" counts for John Summit and for Hayla), plus the full credit.
  const byArtist = new Map();
  const addA = (k, s) => { if (!k || k.length < 2) return; if (!byArtist.has(k)) byArtist.set(k, []); const l = byArtist.get(k); if (!l.includes(s)) l.push(s); };
  for (const s of songs) {
    addA(s.artistKey, s);
    for (const part of String(s.artist).split(/\s*(?:,|&|\+|\bft\.?|\bfeat\.?|\bfeaturing\b|\bvs\.?|\bwith\b|\sx\s)\s*/i)) addA(artistKey(part), s);
  }
  // The same index with only the hand-checked songs: lookups try it first, so an imported song never
  // takes a title, alias or typo match away from a song the list always knew.
  const handByTitle = new Map();
  for (const [k, list] of byTitle) { const hand = list.filter((s) => !s.imported); if (hand.length) handByTitle.set(k, hand); }
  db = { songs, byTitle, byArtist, titles: [...byTitle.keys()], handByTitle, handTitles: [...handByTitle.keys()] };
  return db;
}

// Songs in the list by an artist (any credited name), or [] when the list doesn't know them.
export function songsByArtist(name) {
  const k = artistKey(name);
  return (k && load().byArtist.get(k)) || [];
}

// A stand-in record for a real song the list doesn't have yet, built from what the list knows about the
// artist: their usual genres, energy and moods, and the song's own year when known. Never famous.
export function profileSong(title, artistName, year = null) {
  const list = songsByArtist(artistName);
  if (list.length < 2) return null;
  const share = (pred) => list.filter(pred).length / list.length;
  const count = (field) => { const m = new Map(); list.forEach((x) => x[field].forEach((v) => m.set(v, (m.get(v) || 0) + 1))); return [...m.entries()].sort((a, b) => b[1] - a[1]); };
  const genres = count('genres').filter(([, n], i) => i === 0 || n / list.length >= 0.4).map(([g]) => g);
  const tags = count('tags').filter(([, n]) => n / list.length >= 0.4).map(([t]) => t);
  const energies = list.map((x) => x.energy).sort((a, b) => a - b);
  const years = list.map((x) => x.year).sort((a, b) => a - b);
  const y = Number.isInteger(year) && year >= 1900 ? year : years[Math.floor(years.length / 2)];
  const lead = list.find((x) => artistKey(x.artist) === artistKey(artistName)) || list[0];
  const shown = artistKey(lead.artist) === artistKey(artistName) ? lead.artist : String(artistName).trim();
  return {
    title: String(title).trim(), artist: shown, year: y, decade: `${Math.floor(y / 10) * 10}s`, genres, energy: energies[Math.floor(energies.length / 2)],
    tags, fav: false, explicit: share((x) => x.explicit) > 0.5, joke: false, anthem: false, aliases: [], profiled: true,
  };
}

// Answers that can't be a song: keyboard mashes, one letter over and over, or no vowels at all.
export function looksLikeJunk(answer) {
  const k = songKey(answer).replace(/ /g, '');
  if (!k) return true;
  if (/^(.)\1{2,}$/.test(k)) return true;
  if (k.length >= 4 && !/[aeiouy0-9]/.test(k) && /^[a-z]+$/.test(k)) return true;
  return /^(asdf\w*|qwer\w*|zxcv\w*|hjkl\w*|jkl\w*|sdfg\w*|dfgh\w*|fdsa\w*|lkjh\w*|test|testing|idk|idc|nothing|none|na|pass|skip|dunno|no idea|lol|lmao)$/.test(k);
}

export function allSongs() { return load().songs; }

function editDistance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j += 1) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, cur[j]);
    }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

// Does what the player typed after the title name this song's artist?
// Initials typed with dots come out as single letters ("F.L.Y." is "f l y"); join them so "fly" matches.
const joinInitials = (s) => s.replace(/(?<!\S)\w(?: \w(?!\S))+/g, (m) => m.replace(/ /g, ''));

function artistFits(song, typed) {
  if (!typed) return true;
  if (artistFitsKey(song.artistKey, typed)) return true;
  const a = joinInitials(song.artistKey), t = joinInitials(typed);
  return (a !== song.artistKey || t !== typed) && artistFitsKey(a, t);
}
function artistFitsKey(a, typed) {
  if (a === typed || a.includes(typed) || typed.includes(a)) return true;
  const words = typed.split(' ').filter((w) => w.length > 2);
  return words.length > 0 && words.every((w) => a.includes(w));
}

// The title/artist splits worth trying for what a player typed: "X by Y", "X - Y", "Y - X", the whole thing,
// and "known title followed by its artist".
function splits(answer) {
  const full = songKey(answer);
  const tries = [];
  const by = String(answer).split(/\s+by\s+/i);
  if (by.length === 2) tries.push([songKey(by[0]), songKey(by[1])]);
  const dash = String(answer).split(/\s+[-–—:]\s+|\s*\|\s*/);
  if (dash.length === 2) tries.push([songKey(dash[0]), songKey(dash[1])], [songKey(dash[1]), songKey(dash[0])]);
  tries.push([full, '']);
  const words = full.split(' ');
  for (let i = words.length - 1; i > 0; i -= 1) tries.push([words.slice(0, i).join(' '), words.slice(i).join(' ')]);
  return { full, tries, namedArtist: by.length === 2 || dash.length === 2 };
}

// True when the built-in list has a song under the title the player clearly typed (the whole answer, or the
// title part of "title by artist" / "title - artist"). Learned songs never override or add to those titles,
// so a judge mistake can't hijack a song the list already knows.
export function builtInHasTitle(answer) {
  const { byTitle } = load();
  const { full, tries, namedArtist } = splits(answer);
  const strong = [full, ...(namedArtist ? tries.slice(0, 3).map(([t]) => t) : [])];
  return strong.some((k) => k && byTitle.has(k));
}

// Every title key a player's answer could be pointing at (used to look up songs the judge has tagged).
export function titleKeysFor(answer) {
  return [...new Set(splits(answer).tries.map(([t]) => t).filter(Boolean))].slice(0, 12);
}

// Finds the one song the player means in a title index, or null if it isn't there or could be more than one song.
export function matchSong(answer, byTitle, fuzzyTitles = null) {
  const { full, tries, namedArtist } = splits(answer);
  if (!full) return null;
  for (const [title, artist] of tries) {
    const hits = (byTitle.get(title) || []).filter((s) => artistFits(s, artist));
    if (hits.length === 1) return hits[0];
    if (hits.length > 1) {
      // Same title by several artists: only sure if exactly one is the famous version, or exactly one was
      // checked by hand (a song the list always knew keeps its title when an imported cover shares it).
      const famous = hits.filter((s) => s.fav);
      if (famous.length === 1) return famous[0];
      const hand = hits.filter((s) => !s.imported);
      return !famous.length && hand.length === 1 && hits.length > hand.length ? hand[0] : null;
    }
  }
  // The player named an artist that doesn't match: let the judge sort it out.
  if (namedArtist || !fuzzyTitles) return null;
  // Small typos in the title, when only one title is that close.
  if (full.length < 6) return null;
  const max = full.length >= 14 ? 2 : 1;
  let found = null;
  for (const t of fuzzyTitles) {
    if (Math.abs(t.length - full.length) > max) continue;
    if (editDistance(full, t, max) <= max) {
      const hits = byTitle.get(t);
      if (found || hits.length > 1) return null;
      [found] = hits;
    }
  }
  return found;
}

// Every song the answer could mean: the songs under the first title reading that has any, narrowed to the
// artist when one was typed. Empty when the list has no such title, or none by the artist named.
export function songsMatching(answer) {
  const { byTitle, handByTitle } = load();
  return matchingIn(handByTitle, answer) || matchingIn(byTitle, answer) || [];
}
function matchingIn(byTitle, answer) {
  const { full, tries } = splits(answer);
  if (!full) return null;
  for (const [title, artist] of tries) {
    const all = byTitle.get(title) || [];
    if (!all.length) continue;
    const fit = all.filter((s) => artistFits(s, artist));
    return fit.length ? fit : null;
  }
  return null;
}

// Finds the one song the player means in the built-in list: a hand-checked song first, an imported one only
// when no hand-checked song has that title.
export function findSong(answer) {
  const { byTitle, titles, handByTitle, handTitles } = load();
  const hand = matchSong(answer, handByTitle, handTitles);
  if (hand || matchingIn(handByTitle, answer)) return hand;
  return matchSong(answer, byTitle, titles);
}

// Every song in the list with exactly this title (ignoring any artist typed), for titles shared by
// more than one song.
export function songsTitled(answer) {
  const { byTitle } = load();
  const title = String(answer).split(/\s+(?:by|-|–)\s+/i)[0];
  return byTitle.get(songKey(title)) || [];
}

// Checks a song the judge tagged. Returns a clean song record, or null if anything is missing or unknown.
export function cleanTaggedSong(o) {
  if (!o || typeof o !== 'object') return null;
  const title = String(o.title ?? '').trim().slice(0, 100);
  const artist = String(o.artist ?? '').trim().slice(0, 100);
  const year = Number(o.year);
  const energy = Number(o.energy);
  if (!songKey(title) || !artistKey(artist) || !Number.isInteger(year) || year < 1600 || year > new Date().getUTCFullYear() || ![1, 2, 3].includes(energy)) return null;
  const list = (v, ok, max) => (Array.isArray(v) ? [...new Set(v.map((x) => String(x).trim().toLowerCase()))].filter((x) => ok.includes(x)).slice(0, max) : []);
  const genres = withParents(list(o.genres, GENRES, 3));
  if (!genres.length) return null;
  const yes = (v) => v === true || v === 'true';
  return {
    title, artist, year, decade: `${Math.floor(year / 10) * 10}s`, genres, energy, tags: list(o.tags, TAGS, 4),
    fav: yes(o.famous), explicit: yes(o.explicit), joke: yes(o.joke), aliases: [],
    titleKey: songKey(title), artistKey: artistKey(artist),
  };
}

// Is this song already in the built-in list?
export function inBuiltInList(song) {
  const { byTitle } = load();
  return (byTitle.get(song.titleKey) || []).some((s) => s.artistKey === song.artistKey || artistFits(s, song.artistKey));
}

// Cleans what the writer said a request wants. Unknown words are dropped.
export function cleanWant(w) {
  if (!w || typeof w !== 'object') return null;
  const list = (v, ok) => (Array.isArray(v) ? [...new Set(v.map((x) => String(x).trim().toLowerCase()).filter((x) => ok.includes(x)))] : []);
  const energy = [1, 2, 3].includes(Number(w.energy)) ? Number(w.energy) : null;
  const out = {
    genres: list(w.genres, GENRES),
    decades: list(w.decades, DECADES),
    energy,
    tags: list(w.tags, TAGS),
    avoid: list(w.avoid, [...GENRES, ...TAGS, 'explicit']),
  };
  return out.genres.length || out.decades.length || out.energy || out.tags.length ? out : null;
}

// Scores a known song against what a request wants. Returns a tier only for clear-cut cases;
// returns null when the judge should decide.
export function scoreSong(song, want) {
  if (!song || !want) return null;
  const asksFun = want.tags.includes('funny') || want.genres.includes('kids');
  // A joke song is a trainwreck unless the request asks for something funny; then it's scored like any other song.
  if (song.joke && !asksFun) return { tier: 'TRAINWRECK', why: 'joke song' };
  // Anthems (FE!N, say) fill the floor any time the crowd wants high energy.
  const wantsHype = want.energy === 3 || want.tags.some((t) => t === 'hype' || t === 'party');
  if (song.anthem && wantsHype) return { tier: 'FLOOR_FILLER', why: 'a high-energy anthem for a high-energy request' };
  let specified = 0;
  let matched = 0;
  let clashes = 0;
  if (want.genres.length) { specified += 1; if (genreFits(song, want.genres)) matched += 1; }
  if (want.decades.length) { specified += 1; if (want.decades.includes(song.decade)) matched += 1; }
  if (want.energy) {
    specified += 1;
    const gap = Math.abs(song.energy - want.energy);
    if (gap === 0) matched += 1;
    if (gap === 2) clashes += 1;
  }
  let tagHit = false;
  if (want.tags.length) {
    specified += 1;
    tagHit = song.tags.some((t) => want.tags.includes(t));
    if (tagHit) matched += 1;
    else if (want.tags.some((t) => (OPPOSITES[t] || []).some((o) => song.tags.includes(o) || song.genres.includes(o)))) clashes += 1;
  }
  const avoided = want.avoid.some((a) => song.genres.includes(a) || song.tags.includes(a) || (a === 'explicit' && song.explicit));
  if (avoided) clashes += 1;

  // Only a clear miss: nothing asked for fits, and it actively clashes at least twice.
  if (matched === 0 && clashes >= 2) return { tier: 'TRAINWRECK', why: 'nothing fits and it clashes' };
  // Niche genres only fill the floor when the request asks for them; otherwise the judge decides.
  const niche = song.genres.length > 0 && song.genres.every((g) => NICHE.includes(g)) && !genreFits(song, want.genres);
  if (!niche && !avoided && clashes === 0) {
    if (specified >= 2 && matched === specified) {
      return song.fav ? { tier: 'FLOOR_FILLER', why: 'fits everything and everyone knows it' } : { tier: 'CROWD_PLEASER', why: 'fits everything' };
    }
    // One energy step off, with everything else matching (at least one other thing asked for): a crowd pleaser.
    const energyNear = want.energy && Math.abs(song.energy - want.energy) === 1;
    if (energyNear && specified >= 2 && matched === specified - 1) return { tier: 'CROWD_PLEASER', why: 'fits, one energy step off' };
    // The request only names a mood, and a very famous song has it: a crowd pleaser.
    if (specified === 1 && want.tags.length && tagHit && song.fav) return { tier: 'CROWD_PLEASER', why: 'famous song with the right mood' };
  }
  // Sounding wrong (a genre or mood they wanted to avoid) costs a lot. Only having explicit lyrics costs a
  // little, since a song can still have the right feel (and DJs play clean edits).
  const avoidedSound = want.avoid.some((a) => song.genres.includes(a) || song.tags.includes(a));
  // An avoided genre (metal for a grandma) is worse than an avoided mood: a mood like "sad" can be in the
  // lyrics of a song that still sounds right on the floor (Waterfalls at a roller rink).
  const avoidedGenre = want.avoid.some((a) => song.genres.includes(a));
  const explicitOnly = !avoidedSound && want.avoid.includes('explicit') && song.explicit;
  return partialFit(song, want, { tagHit, niche, avoidedSound, avoidedGenre, explicitOnly });
}

// Everything else from the song list is scored here too, so the judge is only asked about songs the list
// doesn't know. Each thing the request asked for counts as a full, half or no match, and the average sets the
// tier. It lines up with how the judge scores near misses (a great song from the wrong decade is a solid pick).
const DECADE_SAY = (d) => `'${d.slice(2)}`;
const TAG_SAY = {
  party: 'a party song', hype: 'something more hyped up', singalong: 'a big singalong', romantic: 'something romantic',
  chill: 'something chill', slowdance: 'something to slow dance to', happy: 'something happy', sad: 'something sad',
  nostalgic: 'a throwback', spooky: 'something spooky', funny: 'something funny', closer: 'a big closer', wedding: 'a wedding song',
};
function partialFit(song, want, { tagHit, niche, avoidedSound, avoidedGenre = avoidedSound, explicitOnly }) {
  const parts = [];
  let exact = 0; // things asked for that the song matches exactly (genre, decade, energy)
  const misses = [];
  if (want.genres.length) {
    const ok = genreFits(song, want.genres);
    if (ok) exact += 1;
    parts.push(ok ? 1 : 0);
    if (!ok) misses.push({ w: 2, say: `some ${want.genres.slice(0, 2).join(' or ')}` });
  }
  if (want.decades.length) {
    const at = DECADES.indexOf(song.decade);
    const near = want.decades.some((d) => Math.abs(DECADES.indexOf(d) - at) === 1);
    const ok = want.decades.includes(song.decade);
    if (ok) exact += 1;
    parts.push(ok ? 1 : near ? 0.5 : 0);
    if (!ok) misses.push({ w: near ? 1 : 3, say: `a song from the ${want.decades.map(DECADE_SAY).join(' or ')}` });
  }
  if (want.energy) {
    const gap = song.energy - want.energy;
    if (gap === 0) exact += 1;
    parts.push(gap === 0 ? 1 : Math.abs(gap) === 1 ? 0.5 : 0);
    if (gap) misses.push({ w: Math.abs(gap) + 0.5, say: gap > 0 ? 'something slower' : 'something with more energy' });
  }
  if (want.tags.length) {
    parts.push(tagHit ? 1 : 0.25);
    if (!tagHit) misses.push({ w: 1.5, say: TAG_SAY[want.tags[0]] || `something more ${want.tags[0]}` });
  }
  if (!parts.length) return null;
  let score = parts.reduce((a, b) => a + b, 0) / parts.length;
  if (niche) score -= 0.15;
  if (avoidedSound) score -= avoidedGenre ? 0.5 : 0.3;
  if (explicitOnly) { score -= 0.15; misses.push({ w: 1, say: 'something a little cleaner' }); }
  if (song.fav) score += 0.1;
  const miss = (misses.sort((a, b) => b.w - a.w)[0] || {}).say || 'something else';
  const pct = Math.round(score * 100);
  // A trainwreck needs the avoided thing and almost nothing else right: a song that nails two of the
  // things asked for (the decade and the tempo, say) is never a trainwreck.
  if (avoidedSound && score < 0.3 && exact < 2) return { tier: 'TRAINWRECK', why: `has what they wanted to avoid (fit ${pct}%)`, miss };
  if (score >= 0.85) return { tier: 'CROWD_PLEASER', why: `close fit (${pct}%)`, miss };
  if (score >= 0.55) return { tier: 'SOLID_PICK', why: `partial fit (${pct}%)`, miss };
  if (score >= 0.3) return { tier: 'MIXED_REACTION', why: `weak fit (${pct}%)`, miss };
  return { tier: 'CLEARED_THE_FLOOR', why: `poor fit (${pct}%)`, miss };
}

// A reaction line for a local verdict: the writer's line for this request if there is one, otherwise a stock one.
const STOCK = {
  FLOOR_FILLER: ['{name} is losing it and the whole floor is jumping.', 'The floor just exploded. {name} owes you a drink.', '{name} screamed, grabbed a friend and hit the floor.'],
  CROWD_PLEASER: ['{name} is dancing and the floor is filling up.', 'Big cheer from {name}. The crowd is into it.', '{name} gave you a thumbs up and started dancing.'],
  SOLID_PICK: ['{name} nods along. Good song, but they were hoping for {miss}.', '{name} is into it, mostly. They asked for {miss}.', 'A few people dance. {name} wanted {miss}, but it works.'],
  MIXED_REACTION: ['Half the floor is into it. {name} wanted {miss}.', '{name} sways a little, then shrugs. They asked for {miss}.', 'Some cheers, some groans. {name} was hoping for {miss}.'],
  CLEARED_THE_FLOOR: ['{name} heads to the bar. They asked for {miss}.', 'The floor thins out fast. {name} wanted {miss}.', '{name} gives you a long look. That was not {miss}.'],
  TRAINWRECK: ['{name} covered their ears and the crowd sprinted for the exits.', 'Total panic. {name} is hiding behind the bar.', 'The room emptied in seconds. {name} is filing a complaint.'],
};
export function reactionFor(tier, req, seed = 0, miss = 'something else') {
  const lines = req.lines || {};
  const mine = tier === 'TRAINWRECK' ? lines.bad : tier === 'FLOOR_FILLER' || tier === 'CROWD_PLEASER' ? lines.great : '';
  if (mine) return mine;
  const pool = STOCK[tier] || STOCK.CROWD_PLEASER;
  return pool[Math.abs(seed) % pool.length].replace('{name}', req.name || 'The crowd').replace('{miss}', miss);
}
