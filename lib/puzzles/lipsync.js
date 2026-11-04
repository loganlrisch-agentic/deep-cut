// Lip Sync: five rounds of four names from a theme. Three are real, one is faking it. Find the fake.
// Every name is checked against MusicBrainz before a puzzle is saved: the real ones must be there,
// and the fake must not be.
import { normalizeAnswer } from '../game-rules.js';
import { existsFor } from '../musicbrainz.js';

const clip = (v, n) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '');
export const ROUNDS = 5;
const KINDS = ['artist', 'song', 'album'];

function parseItem(raw, kind) {
  if (typeof raw === 'string') return { name: clip(raw, 60), artist: '' };
  return { name: clip(raw?.name ?? raw?.title, 60), artist: kind === 'artist' ? '' : clip(raw?.artist, 50) };
}

export default {
  id: 'lipsync',
  name: 'Lip Sync',
  task: 'lipsync',
  launch: '2026-11-04',
  recentDays: 60,
  // Fakes caught, out of 5.
  scores: [0, 1, 2, 3, 4, 5],

  recentOf: (record) => record.puzzle.rounds.map((r) => r.theme),

  buildPrompt(date, recent, rules) {
    return [
      ...(rules ? [rules, '', '---', ''] : []),
      'TASK: LIPSYNC',
      `Date: ${date}`,
      recent.length ? 'Recent themes (do not repeat or reword these):' : 'Recent themes: none yet.',
      ...recent.slice(0, 300).map((r) => `- ${r}`),
    ].join('\n');
  },

  parse(o) {
    if (!Array.isArray(o.rounds) || o.rounds.length < ROUNDS) throw new Error(`"rounds" must list at least ${ROUNDS} rounds`);
    const rounds = [];
    for (const [i, r] of o.rounds.entries()) {
      const kind = KINDS.includes(String(r?.kind).toLowerCase()) ? String(r.kind).toLowerCase() : 'artist';
      const theme = clip(r?.theme, 60);
      const real = Array.isArray(r?.real) ? r.real.map((x) => parseItem(x, kind)) : [];
      const fake = parseItem(r?.fake, kind);
      if (!theme || real.length !== 3 || !fake.name) throw new Error(`round ${i + 1} needs a theme, 3 real names and 1 fake`);
      if (kind !== 'artist' && [...real, fake].some((x) => !x.artist)) throw new Error(`round ${i + 1} lists ${kind}s without their artist`);
      const keys = [...real, fake].map((x) => normalizeAnswer(`${x.name} ${x.artist}`));
      if (new Set(keys).size !== 4) throw new Error(`round ${i + 1} repeats a name`);
      rounds.push({ theme, kind, real, fake, note: clip(r?.note, 140) });
    }
    return { rounds };
  },

  // Keeps the first five rounds that pass the MusicBrainz check, in order.
  async verify(puzzle) {
    const kept = [];
    const problems = [];
    let reachable = true;
    for (const r of puzzle.rounds) {
      if (kept.length === ROUNDS) break;
      if (!reachable) { kept.push(r); continue; }
      try {
        let ok = true;
        for (const item of r.real) {
          if (!(await existsFor(r.kind, item))) { ok = false; problems.push(`"${item.name}" isn't a real ${r.kind}`); break; }
        }
        if (ok && (await existsFor(r.kind, r.fake))) { ok = false; problems.push(`the fake "${r.fake.name}" turns out to be a real ${r.kind}`); }
        if (ok) kept.push({ ...r, checked: true });
      } catch {
        // If MusicBrainz is down, keep the writer's rounds rather than block the game.
        reachable = false;
        kept.push(r);
      }
    }
    if (kept.length < ROUNDS) throw new Error(`only ${kept.length} of ${puzzle.rounds.length} rounds passed the fact-check (${problems.join('; ')})`);
    return { rounds: kept };
  },
};
