// Throwback: guess the year each song came out. Five songs, from a smash hit to a deep cut.
// 100 points for the exact year, 5 fewer for every year off. Every year is checked against MusicBrainz.
import { normalizeAnswer } from '../game-rules.js';
import { bankYear, correctedSongs, musicbrainzYear, settleYear } from './rewind.js';

const clip = (v, n) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '');
export const SONGS = 5;
export const FIRST_YEAR = 1950;
export const pointsFor = (guess, year) => Math.max(0, 100 - 5 * Math.abs(guess - year));

export default {
  id: 'throwback',
  name: 'Throwback',
  task: 'throwback',
  launch: '2026-11-04',
  recentDays: 120,
  // Total points across five songs, in steps of 5.
  scores: Array.from({ length: 101 }, (_, i) => i * 5),

  recentOf: (record) => record.puzzle.songs.map((s) => `${s.title} - ${s.artist}`),

  present: (puzzle) => ({ ...puzzle, songs: correctedSongs(puzzle.songs) }),

  buildPrompt(date, recent, rules) {
    return [
      ...(rules ? [rules, '', '---', ''] : []),
      'TASK: THROWBACK',
      `Date: ${date}`,
      recent.length ? 'Recent songs (do not use these):' : 'Recent songs: none yet.',
      ...recent.slice(0, 600).map((r) => `- ${r}`),
    ].join('\n');
  },

  parse(o, { recent = [] } = {}) {
    if (!Array.isArray(o.songs) || o.songs.length < SONGS) throw new Error(`"songs" must list at least ${SONGS} songs`);
    const used = new Set(recent.map((r) => normalizeAnswer(r)));
    const seen = new Set();
    const thisYear = new Date().getUTCFullYear();
    const songs = [];
    for (const [i, s] of o.songs.entries()) {
      const title = clip(s?.title, 70);
      const artist = clip(s?.artist, 60);
      const year = Number(s?.year);
      if (!title || !artist) throw new Error(`song ${i + 1} needs a title and an artist`);
      if (!Number.isInteger(year) || year < FIRST_YEAR || year > thisYear) throw new Error(`"${title}" needs a year from ${FIRST_YEAR} to ${thisYear}`);
      const k = normalizeAnswer(`${title} - ${artist}`);
      if (seen.has(k) || used.has(k)) continue;
      seen.add(k);
      songs.push({ title, artist, year, checked: false });
    }
    if (songs.length < SONGS) throw new Error(`needed ${SONGS} new songs but only ${songs.length} weren't repeats`);
    return { songs };
  },

  // Keeps the first five songs, in order, whose year MusicBrainz confirms (correcting it if needed).
  async verify(puzzle) {
    const kept = [];
    const missing = [];
    let reachable = true;
    for (const s of puzzle.songs) {
      if (kept.length === SONGS) break;
      if (!reachable) { kept.push(s); continue; }
      const bank = bankYear(s.title, s.artist);
      try {
        const { year: mb } = await musicbrainzYear(s.title, s.artist);
        // Only a year two witnesses agree on (the writer, MusicBrainz, the song bank) makes the game.
        const year = settleYear({ writer: s.year, mb, bank });
        if (year) kept.push({ ...s, ...(year !== s.year ? { writerYear: s.year } : {}), year, checked: true });
        else missing.push(`"${s.title}" by ${s.artist}`);
      } catch {
        reachable = false; // If MusicBrainz is down, use the song bank's year, or the writer's.
        kept.push(bank && bank !== s.year ? { ...s, writerYear: s.year, year: bank } : s);
      }
    }
    if (kept.length < SONGS) throw new Error(`only ${kept.length} songs had a year that could be confirmed (not confirmed: ${missing.join(', ')}). Use the songs' standard titles, main artists and original release years`);
    return { songs: kept, firstYear: FIRST_YEAR, lastYear: new Date().getUTCFullYear() };
  },
};
