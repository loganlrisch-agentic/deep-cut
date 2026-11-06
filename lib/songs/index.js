// The song list: about 3,000 well-known songs with facts that don't change from night to night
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

export const GENRES = ['pop', 'rock', 'hiphop', 'rnb', 'country', 'edm', 'disco', 'funk', 'soul', 'latin', 'metal', 'punk', 'indie',
  'emo', 'folk', 'jazz', 'blues', 'classical', 'kpop', 'afrobeats', 'reggae', 'oldies', 'musical', 'kids', 'christmas'];
export const TAGS = ['party', 'singalong', 'happy', 'sad', 'romantic', 'slowdance', 'chill', 'dark', 'spooky', 'funny', 'epic',
  'nostalgic', 'angry', 'sexy', 'hype', 'wedding', 'closer', 'linedance', 'summer', 'winter', 'fire', 'water', 'space', 'night',
  'money', 'cowboy', 'tropical', 'city'];
const FLAGS = ['fav', 'explicit', 'joke'];
export const DECADES = ['1950s', '1960s', '1970s', '1980s', '1990s', '2000s', '2010s', '2020s'];

// Moods that rule each other out. A pick that matches nothing asked for and carries one of these is a clear miss.
const OPPOSITES = {
  happy: ['sad', 'dark', 'spooky', 'angry'], party: ['sad', 'slowdance'], hype: ['slowdance', 'chill', 'sad'],
  slowdance: ['hype', 'angry'], romantic: ['angry', 'spooky', 'funny'], chill: ['hype', 'angry'], sad: ['party', 'happy'],
  dark: ['happy'], spooky: ['happy', 'romantic', 'summer'], winter: ['summer', 'tropical'], summer: ['winter', 'christmas'],
  wedding: ['angry', 'spooky', 'dark'], epic: [], singalong: [], closer: [],
};

// Genres that split a room. A song from only these never gets a top score unless the request asks for the genre.
const NICHE = ['metal', 'punk', 'emo', 'classical', 'kids', 'musical', 'christmas', 'jazz', 'blues', 'folk', 'kpop', 'reggae', 'afrobeats'];

const SOURCES = [pop, eighties, seventies, oldies, nineties, hiphop, rnb, rock, country, dance, world, heavy, themed, x01_pop_catalogs, x02_hiphop_catalogs, x03_player_picks, x04_rnb_deep, x05_classic_rock, x06_eighties_deep, x07_seventies_deep, x08_fifties_sixties_deep, x09_country_deep, x10_alt_indie_emo, x11_nineties_deep, x12_edm_deep, x13_latin_deep, x14_pop_modern, x16_rock_metal_deep, x17_world_deep, x18_occasions_deep, x19_hiphop_uk_new, x20_gaps];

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
    title, artist, year: y, decade: `${Math.floor(y / 10) * 10}s`, genres: g, energy: e,
    tags: t.filter((x) => TAGS.includes(x)), fav: t.includes('fav'), explicit: t.includes('explicit'), joke: t.includes('joke'),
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
  db = { songs, byTitle, titles: [...byTitle.keys()] };
  return db;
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
function artistFits(song, typed) {
  if (!typed) return true;
  const a = song.artistKey;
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
      // Same title by several artists: only sure if exactly one is the famous version.
      const famous = hits.filter((s) => s.fav);
      return famous.length === 1 ? famous[0] : null;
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

// Finds the one song the player means in the built-in list.
export function findSong(answer) {
  const { byTitle, titles } = load();
  return matchSong(answer, byTitle, titles);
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
  const genres = list(o.genres, GENRES, 3);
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
  if (song.joke) return asksFun ? null : { tier: 'TRAINWRECK', why: 'joke song' };
  let specified = 0;
  let matched = 0;
  let clashes = 0;
  if (want.genres.length) { specified += 1; if (song.genres.some((g) => want.genres.includes(g))) matched += 1; }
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
  const niche = song.genres.length > 0 && song.genres.every((g) => NICHE.includes(g)) && !song.genres.some((g) => want.genres.includes(g));
  if (niche || avoided || clashes > 0) return null;
  if (specified >= 2 && matched === specified) {
    return song.fav ? { tier: 'FLOOR_FILLER', why: 'fits everything and everyone knows it' } : { tier: 'CROWD_PLEASER', why: 'fits everything' };
  }
  // One energy step off, with everything else matching (at least one other thing asked for): a crowd pleaser.
  const energyNear = want.energy && Math.abs(song.energy - want.energy) === 1;
  if (energyNear && specified >= 2 && matched === specified - 1) return { tier: 'CROWD_PLEASER', why: 'fits, one energy step off' };
  // The request only names a mood, and a very famous song has it: a crowd pleaser.
  if (specified === 1 && want.tags.length && tagHit && song.fav) return { tier: 'CROWD_PLEASER', why: 'famous song with the right mood' };
  return null;
}

// A reaction line for a local verdict: the writer's line for this request if there is one, otherwise a stock one.
const STOCK = {
  FLOOR_FILLER: ['{name} is losing it and the whole floor is jumping.', 'The floor just exploded. {name} owes you a drink.', '{name} screamed, grabbed a friend and hit the floor.'],
  CROWD_PLEASER: ['{name} is dancing and the floor is filling up.', 'Big cheer from {name}. The crowd is into it.', '{name} gave you a thumbs up and started dancing.'],
  TRAINWRECK: ['{name} covered their ears and the crowd sprinted for the exits.', 'Total panic. {name} is hiding behind the bar.', 'The room emptied in seconds. {name} is filing a complaint.'],
};
export function reactionFor(tier, req, seed = 0) {
  const lines = req.lines || {};
  const mine = tier === 'TRAINWRECK' ? lines.bad : tier === 'FLOOR_FILLER' || tier === 'CROWD_PLEASER' ? lines.great : '';
  if (mine) return mine;
  const pool = STOCK[tier] || STOCK.CROWD_PLEASER;
  return pool[Math.abs(seed) % pool.length].replace('{name}', req.name || 'The crowd');
}
