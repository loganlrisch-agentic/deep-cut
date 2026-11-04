// Rewind: build a timeline of five songs one at a time. The first song is placed for you; each new song
// goes before, between or after the ones already down. Each placed song shows its year.
// Release years are checked against MusicBrainz (a free, open music database) before a puzzle is saved.
import { normalizeAnswer } from '../game-rules.js';
import { mbGet, mbNorm } from '../musicbrainz.js';

const clip = (v, n) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '');
export const SONGS_PER_DAY = 5;

const norm = mbNorm;

// Finds the earliest release year MusicBrainz knows for this title by this artist.
// Returns { year } when found, { year: null } when MusicBrainz has no match, or throws when it can't be reached.
export async function musicbrainzYear(title, artist) {
  const q = `recording:"${title.replace(/"/g, '')}" AND artist:"${artist.replace(/"/g, '')}"`;
  const data = await mbGet(`/ws/2/recording/?fmt=json&limit=25&query=${encodeURIComponent(q)}`);
  const t = norm(title);
  const a = norm(artist);
  let best = null;
  for (const rec of data.recordings || []) {
    if (norm(rec.title) !== t) continue;
    const credit = norm((rec['artist-credit'] || []).map((c) => c.name || c.artist?.name || '').join(' '));
    if (!credit.includes(a) && !a.includes(credit)) continue;
    const y = Number(String(rec['first-release-date'] || '').slice(0, 4));
    if (y >= 1900 && (!best || y < best)) best = y;
  }
  return { year: best };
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

  // Checks every year against MusicBrainz, fixes ones that are off, and rejects ties.
  async verify(puzzle) {
    let reachable = true;
    for (const s of puzzle.songs) {
      if (!reachable) break;
      try {
        const { year } = await musicbrainzYear(s.title, s.artist);
        if (year) {
          if (year !== s.year) s.writerYear = s.year;
          s.year = year;
          s.checked = true;
        }
      } catch {
        reachable = false; // If MusicBrainz is down, keep the writer's years rather than block the game.
      }
    }
    const years = puzzle.songs.map((s) => s.year);
    if (new Set(years).size !== years.length) {
      const clash = puzzle.songs.filter((s) => years.filter((y) => y === s.year).length > 1).map((s) => `"${s.title}" (${s.year})`);
      throw new Error(`two songs came out the same year: ${clash.join(', ')}. Pick songs at least 3 years apart`);
    }
    return puzzle;
  },
};
