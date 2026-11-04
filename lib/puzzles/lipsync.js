// Lip Sync: five rounds of names from a theme. One is faking it. Find the fake.
// Each round adds a real name: round 1 shows 1 real name and the fake, round 5 shows 5 real names and the fake.
// Every name shown is checked against MusicBrainz before a puzzle is saved: the real ones must be there,
// and the fake must not be.
import { normalizeAnswer } from '../game-rules.js';
import { existsFor } from '../musicbrainz.js';

const clip = (v, n) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '');
export const ROUNDS = 5;
// Real names shown in each round, by position (the fake is always added on top).
export const realsFor = (position) => position + 1;
const MAX_REALS = realsFor(ROUNDS - 1);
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
      const fake = parseItem(r?.fake, kind);
      // Drop blanks and repeats among the real names; the fake can't repeat a real one either.
      const seen = new Set([normalizeAnswer(`${fake.name} ${fake.artist}`)]);
      const real = [];
      for (const x of Array.isArray(r?.real) ? r.real : []) {
        const it = parseItem(x, kind);
        const k = normalizeAnswer(`${it.name} ${it.artist}`);
        if (!it.name || seen.has(k)) continue;
        seen.add(k);
        real.push(it);
      }
      if (!theme || !fake.name || real.length < 2) throw new Error(`round ${i + 1} needs a theme, ${MAX_REALS} real names and 1 fake`);
      if (kind !== 'artist' && [...real, fake].some((x) => !x.artist)) throw new Error(`round ${i + 1} lists ${kind}s without their artist`);
      rounds.push({ theme, kind, real, fake, note: clip(r?.note, 140) });
    }
    return { rounds };
  },

  // Keeps the first five rounds that pass the MusicBrainz check, in order. A round at position p needs
  // p + 1 confirmed real names; real names that can't be confirmed are skipped rather than shown.
  async verify(puzzle) {
    const kept = [];
    const problems = [];
    let reachable = true;
    for (const r of puzzle.rounds) {
      if (kept.length === ROUNDS) break;
      const need = realsFor(kept.length);
      if (r.real.length < need) { problems.push(`"${r.theme}" had too few real names`); continue; }
      if (!reachable) { kept.push({ ...r, real: r.real.slice(0, need) }); continue; }
      try {
        if (await existsFor(r.kind, r.fake)) { problems.push(`the fake "${r.fake.name}" turns out to be a real ${r.kind}`); continue; }
        const confirmed = [];
        for (const item of r.real) {
          if (confirmed.length === need) break;
          if (await existsFor(r.kind, item)) confirmed.push(item);
          else problems.push(`"${item.name}" isn't a real ${r.kind}`);
        }
        if (confirmed.length === need) kept.push({ ...r, real: confirmed, checked: true });
      } catch {
        // If MusicBrainz is down, keep the writer's rounds rather than block the game.
        reachable = false;
        kept.push({ ...r, real: r.real.slice(0, need) });
      }
    }
    if (kept.length < ROUNDS) throw new Error(`only ${kept.length} of ${puzzle.rounds.length} rounds passed the fact-check (${problems.join('; ')}). Give ${MAX_REALS} real names in every round`);
    return { rounds: kept };
  },
};
