// Rewind: build a timeline of five songs one at a time. The first song is placed for you; each new song
// goes before, between or after the ones already down. Each placed song shows its year.
// Release years are checked against MusicBrainz (a free, open music database) before a puzzle is saved.
import { normalizeAnswer } from '../game-rules.js';
import { mbGet, mbNorm } from '../musicbrainz.js';
import { findSong } from '../songs/index.js';

const clip = (v, n) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '');
export const SONGS_PER_DAY = 5;

const norm = mbNorm;

// Finds the earliest release year MusicBrainz knows for this title by this artist. Famous songs have hundreds
// of live and remastered recordings, so this looks at up to 100 recordings and also at singles and albums named
// after the song. Returns { year } when found, { year: null } when MusicBrainz has no match, or throws when it
// can't be reached.
export async function musicbrainzYear(title, artist) {
  const t = norm(title);
  const a = norm(artist);
  const credited = (ac) => { const c = norm((ac || []).map((x) => x.name || x.artist?.name || '').join(' ')); return c && (c.includes(a) || a.includes(c)); };
  const yearOf = (d) => { const y = Number(String(d || '').slice(0, 4)); return y >= 1900 ? y : null; };
  let best = null;
  const take = (y) => { if (y && (!best || y < best)) best = y; };
  const q = `"${title.replace(/"/g, '')}" AND artist:"${artist.replace(/"/g, '')}"`;
  const recs = await mbGet(`/ws/2/recording/?fmt=json&limit=100&query=${encodeURIComponent(`recording:${q}`)}`);
  for (const rec of recs.recordings || []) if (norm(rec.title) === t && credited(rec['artist-credit'])) take(yearOf(rec['first-release-date']));
  const groups = await mbGet(`/ws/2/release-group/?fmt=json&limit=25&query=${encodeURIComponent(`releasegroup:${q}`)}`);
  for (const rg of groups['release-groups'] || []) if (norm(rg.title) === t && credited(rg['artist-credit'])) take(yearOf(rg['first-release-date']));
  return { year: best };
}

// The song bank's year for a song, if the bank knows it.
export function bankYear(title, artist) {
  const s = findSong(`${title} by ${artist}`);
  return s ? s.year : null;
}

// Settles a song's year from three witnesses: the writer, MusicBrainz and the song bank. A year is only used
// when two of them agree (the writer and MusicBrainz may be one year apart, since singles and albums often
// straddle a new year). Returns null when they don't agree.
export function settleYear({ writer, mb, bank }) {
  if (bank && (bank === writer || bank === mb)) return bank;
  if (mb && writer && Math.abs(mb - writer) <= 1) return mb;
  return null;
}

// What players are shown. Puzzles saved before the three-witness check could carry a year MusicBrainz got wrong
// (a reissue instead of the original); when the writer and the song bank agree on another year, use theirs.
export function correctedSongs(songs) {
  return songs.map((s) => {
    if (!s.writerYear || s.writerYear === s.year) return s;
    const bank = bankYear(s.title, s.artist);
    return bank && bank === s.writerYear ? { ...s, year: bank } : s;
  });
}

export default {
  id: 'rewind',
  name: 'Rewind',
  task: 'rewind',
  launch: '2026-11-04',
  recentDays: 90,
  // Songs placed in the right spot, out of 4 (the first song is free).
  scores: [0, 1, 2, 3, 4],
  scoreKey: 'rewind2', // the old three-tries version scored differently

  recentOf: (record) => record.puzzle.songs.map((s) => `${s.title} - ${s.artist}`),

  present: (puzzle) => ({ ...puzzle, songs: correctedSongs(puzzle.songs) }),

  buildPrompt(date, recent, rules) {
    return [
      ...(rules ? [rules, '', '---', ''] : []),
      'TASK: REWIND',
      `Date: ${date}`,
      recent.length ? 'Recent songs (do not use these):' : 'Recent songs: none yet.',
      ...recent.slice(0, 450).map((r) => `- ${r}`),
    ].join('\n');
  },

  parse(o, { recent = [] } = {}) {
    if (!Array.isArray(o.songs) || o.songs.length < SONGS_PER_DAY) throw new Error(`"songs" must list ${SONGS_PER_DAY} songs`);
    const used = new Set(recent.map((r) => normalizeAnswer(r)));
    const seen = new Set();
    const songs = o.songs.slice(0, SONGS_PER_DAY).map((s, i) => {
      const title = clip(s?.title, 70);
      const artist = clip(s?.artist, 60);
      const year = Number(s?.year);
      if (!title || !artist) throw new Error(`song ${i + 1} needs a title and an artist`);
      if (!Number.isInteger(year) || year < 1900 || year > new Date().getUTCFullYear()) throw new Error(`"${title}" has a bad year: ${s?.year}`);
      const k = normalizeAnswer(`${title} - ${artist}`);
      if (seen.has(k)) throw new Error(`"${title}" appears twice`);
      if (used.has(k)) throw new Error(`"${title}" by ${artist} was used recently`);
      seen.add(k);
      return { title, artist, year, checked: false };
    });
    return { theme: clip(o.theme, 60), songs };
  },

  // Checks every year with the writer, MusicBrainz and the song bank, and rejects a puzzle with a year
  // nobody can confirm, or with ties.
  async verify(puzzle) {
    let reachable = true;
    for (const s of puzzle.songs) {
      const writer = s.year;
      const bank = bankYear(s.title, s.artist);
      let mb = null;
      if (reachable) {
        try { ({ year: mb } = await musicbrainzYear(s.title, s.artist)); } catch { reachable = false; }
      }
      if (!reachable) { if (bank) s.year = bank; continue; } // MusicBrainz is down: trust the bank, then the writer.
      if (!mb && !bank) continue; // Nobody else knows it: keep the writer's year, unchecked.
      const year = settleYear({ writer, mb, bank });
      if (!year) throw new Error(`couldn't confirm when "${s.title}" by ${s.artist} came out. Pick a different song`);
      if (year !== writer) s.writerYear = writer;
      s.year = year;
      s.checked = true;
    }
    const years = puzzle.songs.map((s) => s.year);
    if (new Set(years).size !== years.length) {
      const clash = puzzle.songs.filter((s) => years.filter((y) => y === s.year).length > 1).map((s) => `"${s.title}" (${s.year})`);
      throw new Error(`two songs came out the same year: ${clash.join(', ')}. Pick songs at least 3 years apart`);
    }
    return puzzle;
  },
};
