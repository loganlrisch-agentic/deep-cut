// Shared game rules for Deep Cut.
// This file has no imports so the preview build can inline it into a web page.

export const GAME_NAME = 'Deep Cut';
export const PROMPTS_PER_DAY = 5;
export const SECONDS_PER_PROMPT = 25;
export const MAX_ANSWER_LENGTH = 60;
export const TRACK_CODES = ['A1', 'A2', 'A3', 'B1', 'B2'];

// Rarity tiers, highest first. Each tier is a vinyl pressing on the site.
export const TIERS = [
  { id: 'HOLY_GRAIL', name: 'Holy Grail', points: 100, emoji: '🟡', pressing: 'Gold splatter', blurb: 'Very obscure and still clearly right.' },
  { id: 'DEEP_CUT', name: 'Crate Find', points: 85, emoji: '🟢', pressing: 'Green marble', blurb: 'Obscure but checkable. Few casual fans know it.' },
  { id: 'B_SIDE', name: 'B-Side', points: 60, emoji: '🔵', pressing: 'Blue', blurb: 'Known mostly to real fans of the genre.' },
  { id: 'FAN_FAVORITE', name: 'Fan Favorite', points: 30, emoji: '🔴', pressing: 'Red', blurb: 'Well known, but not a first thought.' },
  { id: 'OPEN_SECRET', name: 'Open Secret', points: 15, emoji: '⚪', pressing: 'Clear', blurb: 'The "obscure" pick that everyone thinks only they know.' },
  { id: 'RADIO_HIT', name: 'Radio Hit', points: 10, emoji: '⚫', pressing: 'Black', blurb: 'One of the first answers most people say.' },
  { id: 'NEEDLE_SCRATCH', name: 'Needle Scratch', points: 0, emoji: '❌', pressing: 'Scratched', blurb: "Doesn't fit, isn't real, or time ran out." },
];

export const TIER_BY_ID = Object.fromEntries(TIERS.map((t) => [t.id, t]));

export const MAX_SCORE = PROMPTS_PER_DAY * TIERS[0].points;

// Cleans what a player typed before it is judged or stored.
export function sanitizeAnswer(raw) {
  return String(raw ?? '')
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_ANSWER_LENGTH);
}

// Turns an answer into a cache key, so "The Beatles", "beatles" and "Beatles!" match.
export function normalizeAnswer(raw) {
  return String(raw ?? '')
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/^the /, '')
    .slice(0, 80);
}

function clip(value, max) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '';
}

// Pulls the first JSON object out of an AI reply, even if it is wrapped in a code fence or extra words.
export function extractJson(text) {
  if (text && typeof text === 'object') return text;
  const s = String(text ?? '').trim();
  const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fence ? fence[1] : s;
  const start = body.indexOf('{');
  const end = body.lastIndexOf('}');
  if (start === -1 || end <= start) throw new Error('No JSON object found in the reply');
  return JSON.parse(body.slice(start, end + 1));
}

export function makeVerdict(tierId, canonical = '', reason = '') {
  const tier = TIER_BY_ID[tierId] || TIER_BY_ID.NEEDLE_SCRATCH;
  return {
    valid: tier.id !== 'NEEDLE_SCRATCH',
    tier: tier.id,
    tierName: tier.name,
    points: tier.points,
    canonical: clip(canonical, 80),
    reason: clip(reason, 160),
  };
}

// Reads the judge's JSON reply. Points always come from TIERS, never from the AI.
export function parseVerdict(text, answer = '') {
  const o = extractJson(text);
  if (typeof o.valid !== 'boolean' && o.valid !== 'true' && o.valid !== 'false') {
    throw new Error('The verdict is missing "valid"');
  }
  const valid = o.valid === true || o.valid === 'true';
  let tierId = String(o.tier ?? '').trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (tierId === 'BSIDE') tierId = 'B_SIDE';
  if (valid) {
    if (!TIER_BY_ID[tierId] || tierId === 'NEEDLE_SCRATCH') throw new Error(`Unknown tier "${o.tier}"`);
  } else {
    tierId = 'NEEDLE_SCRATCH';
  }
  return makeVerdict(tierId, clip(o.canonical, 80) || clip(answer, 80), clip(o.reason, 160));
}

// Reads the generator's JSON reply and keeps the first 5 usable, distinct prompts.
export function parseGame(text) {
  const o = extractJson(text);
  if (!Array.isArray(o.prompts)) throw new Error('The reply has no "prompts" list');
  const prompts = [];
  const seen = new Set();
  for (const p of o.prompts) {
    const t = clip(typeof p === 'string' ? p : p?.text, 140);
    if (t.length < 8 || t.length > 110) continue;
    const key = normalizeAnswer(t);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    prompts.push({ text: t, category: (clip(p?.category, 20) || 'other').toLowerCase() });
  }
  if (prompts.length < PROMPTS_PER_DAY) {
    throw new Error(`Needed ${PROMPTS_PER_DAY} usable prompts but got ${prompts.length}`);
  }
  return { prompts: prompts.slice(0, PROMPTS_PER_DAY) };
}

// The message the site sends raia for each new answer: the judge rules, then the task.
export function buildJudgePrompt(promptText, answer, rules = '') {
  return [
    ...(rules ? [rules, '', '---', ''] : []),
    'TASK: JUDGE',
    `Prompt: ${JSON.stringify(String(promptText))}`,
    `Player answer: ${JSON.stringify(String(answer))}`,
  ].join('\n');
}

// The message that asks raia for a day's game: the generate rules, then the task.
export function buildGeneratePrompt(date, recentPrompts = [], rules = '') {
  const lines = [...(rules ? [rules, '', '---', ''] : []), 'TASK: GENERATE', `Date: ${date}`];
  if (recentPrompts.length) {
    lines.push('Recent prompts (do not repeat or reword these):');
    for (const p of recentPrompts.slice(0, 60)) lines.push(`- ${p}`);
  } else {
    lines.push('Recent prompts: none yet.');
  }
  return lines.join('\n');
}

// ---------- End-of-game extras ----------

// The tiers shown as "answers you could have given", rarest first.
export const EXAMPLE_TIERS = ['HOLY_GRAIL', 'DEEP_CUT', 'B_SIDE'];

// Every total a real game can produce: 5 answers, each worth one tier's points.
export const POSSIBLE_SCORES = (() => {
  const pts = [...new Set(TIERS.map((t) => t.points))];
  let sums = new Set([0]);
  for (let i = 0; i < PROMPTS_PER_DAY; i++) {
    const next = new Set();
    for (const s of sums) for (const p of pts) next.add(s + p);
    sums = next;
  }
  return sums;
})();

// The message that asks raia for example answers to a day's prompts.
export function buildExamplesPrompt(prompts, rules = '') {
  return [
    ...(rules ? [rules, '', '---', ''] : []),
    'TASK: EXAMPLES',
    ...prompts.map((p, i) => `${i + 1}. ${JSON.stringify(String(p.text ?? p))}`),
  ].join('\n');
}

// Reads raia's example answers. Each prompt gets up to one answer per tier; blanks are dropped.
export function parseExamples(text) {
  const o = extractJson(text);
  if (!Array.isArray(o.examples) || o.examples.length < PROMPTS_PER_DAY) {
    throw new Error(`Needed ${PROMPTS_PER_DAY} sets of examples`);
  }
  const out = o.examples.slice(0, PROMPTS_PER_DAY).map((e) => {
    const row = [];
    const seen = new Set();
    for (const tier of EXAMPLE_TIERS) {
      const answer = clip(e?.[tier], MAX_ANSWER_LENGTH);
      const key = normalizeAnswer(answer);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      row.push({ tier, answer });
    }
    return row;
  });
  if (out.filter((row) => row.length).length < 3) throw new Error('Too many prompts had no usable examples');
  return out;
}
