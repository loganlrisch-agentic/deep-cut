// Four on the Floor: sort 16 music tiles into four hidden groups of four. Four mistakes allowed.
import { extractJson, normalizeAnswer } from '../game-rules.js';
import { askRaiaAndWait } from '../raia.js';
import { taskRules } from '../task-rules.js';

const clip = (v, n) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '');

export function buildReviewPrompt(puzzle, rules = '') {
  return [
    ...(rules ? [rules, '', '---', ''] : []),
    'TASK: REVIEW',
    ...puzzle.groups.map((g, i) => `Group ${i + 1} (${['easiest', 'easy', 'harder', 'hardest'][g.level - 1]}): ${g.name} = ${g.items.join(' | ')}`),
  ].join('\n');
}

export default {
  id: 'four',
  name: 'Four on the Floor',
  task: 'four',
  launch: '2026-11-04',
  recentDays: 60,
  // Mistakes made before solving (0 to 3), or 4 for not solved.
  scores: [0, 1, 2, 3, 4],

  recentOf: (record) => record.puzzle.groups.map((g) => g.name),

  buildPrompt(date, recent, rules) {
    return [
      ...(rules ? [rules, '', '---', ''] : []),
      'TASK: FOUR',
      `Date: ${date}`,
      recent.length ? 'Recent group names (do not repeat or reword these):' : 'Recent group names: none yet.',
      ...recent.slice(0, 240).map((r) => `- ${r}`),
    ].join('\n');
  },

  parse(o) {
    if (!Array.isArray(o.groups) || o.groups.length !== 4) throw new Error('"groups" must be a list of exactly 4 groups');
    const seen = new Set();
    const groups = o.groups.map((g, i) => {
      const name = clip(g?.name, 60);
      if (!name) throw new Error(`group ${i + 1} has no name`);
      if (!Array.isArray(g.items) || g.items.length !== 4) throw new Error(`"${name}" must have exactly 4 items`);
      const items = g.items.map((it) => clip(String(it ?? ''), 32));
      for (const it of items) {
        const k = normalizeAnswer(it);
        if (!k) throw new Error(`"${name}" has an empty item`);
        if (seen.has(k)) throw new Error(`"${it}" appears more than once`);
        seen.add(k);
      }
      const level = Number(g.level) >= 1 && Number(g.level) <= 4 ? Number(g.level) : i + 1;
      return { name, items, level };
    });
    if (new Set(groups.map((g) => g.level)).size !== 4) groups.forEach((g, i) => { g.level = i + 1; });
    groups.sort((a, b) => a.level - b.level);
    return { groups };
  },

  // A second pass where the writer agent fact-checks the puzzle before anyone plays it.
  async verify(puzzle) {
    const { text } = await askRaiaAndWait(buildReviewPrompt(puzzle, taskRules('four-review')), { agent: 'writer', maxWaitMs: 90000 });
    const r = extractJson(text);
    if (r.ok === true || r.ok === 'true') return puzzle;
    const problems = Array.isArray(r.problems) ? r.problems.map((p) => clip(String(p), 160)).filter(Boolean) : [];
    throw new Error(`a fact-check found problems: ${problems.join('; ') || 'not given'}`);
  },
};
