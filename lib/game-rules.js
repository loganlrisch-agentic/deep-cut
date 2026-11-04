// Shared game rules for Deep Cut.
// This file has no imports so the preview build can inline it into a web page.

export const GAME_NAME = 'Deep Cut';
export const PROMPTS_PER_DAY = 5;
export const SECONDS_PER_PROMPT = 25;
export const MAX_ANSWER_LENGTH = 60;
export const TRACK_CODES = ['A1', 'A2', 'A3', 'B1', 'B2'];

// Rarity tiers, highest first. Each tier is a vinyl pressing on the site.
export const TIERS = [
  { id: 'HOLY_GRAIL', name: 'Holy Grail', points: 100, emoji: '🟡', pressing: 'Gold splatter', blurb: 'Very rare. Fewer than 1 in 200 players would say it.' },
  { id: 'DEEP_CUT', name: 'Crate Find', points: 85, emoji: '🟢', pressing: 'Green marble', blurb: 'Rare. Around 1 in 100 players.' },
  { id: 'B_SIDE', name: 'B-Side', points: 60, emoji: '🔵', pressing: 'Blue', blurb: 'Uncommon. A few players in 100.' },
  { id: 'FAN_FAVORITE', name: 'Fan Favorite', points: 30, emoji: '🔴', pressing: 'Red', blurb: 'Known, but not a first thought. Around 1 in 15 players.' },
  { id: 'OPEN_SECRET', name: 'Open Secret', points: 15, emoji: '⚪', pressing: 'Clear', blurb: 'A common pick. Around 1 in 7 players.' },
  { id: 'RADIO_HIT', name: 'Radio Hit', points: 10, emoji: '⚫', pressing: 'Black', blurb: 'One of the first answers people say, or a close-enough try.' },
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
  const brace = body.indexOf('{');
  const bracket = body.indexOf('[');
  // A reply that is a bare list starts with "[" before any "{".
  const isList = bracket !== -1 && (brace === -1 || bracket < brace);
  if (isList) {
    try {
      return JSON.parse(body.slice(bracket, body.lastIndexOf(']') + 1));
    } catch {
      // Not a list after all (say, "[note]" before the object), so look for the object instead.
    }
  }
  const end = body.lastIndexOf('}');
  if (brace === -1 || end <= brace) throw new Error('No JSON object found in the reply');
  return JSON.parse(body.slice(brace, end + 1));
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

// The judge estimates how many players out of 100 would give an answer; this turns that into a tier.
// Rarer answers score more. Points always come from TIERS, never from the AI.
export const RARITY_BANDS = [
  { under: 0.5, tier: 'HOLY_GRAIL' },
  { under: 1.5, tier: 'DEEP_CUT' },
  { under: 4, tier: 'B_SIDE' },
  { under: 10, tier: 'FAN_FAVORITE' },
  { under: 20, tier: 'OPEN_SECRET' },
  { under: Infinity, tier: 'RADIO_HIT' },
];
export function tierForPopularity(pct) {
  return RARITY_BANDS.find((b) => pct < b.under).tier;
}

function readPercent(v) {
  const n = Number.parseFloat(String(v ?? '').replace('%', '').trim());
  return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : NaN;
}

// Reads the judge's JSON reply.
// Current format: {"fits":"yes"|"close"|"no","popularity":0.3,"canonical":"...","reason":"..."}
// The older tier format ({"valid":true,"tier":"B_SIDE",...}) still works.
export function parseVerdict(text, answer = '') {
  const o = extractJson(text);
  if (o.fits !== undefined) {
    const fits = String(o.fits).trim().toLowerCase();
    const canonical = clip(o.canonical, 80) || clip(answer, 80);
    let reason = clip(o.reason, 160);
    if (fits === 'yes' || fits === 'true') {
      const pct = readPercent(o.popularity);
      if (Number.isNaN(pct)) throw new Error('The verdict is missing "popularity"');
      return { ...makeVerdict(tierForPopularity(pct), canonical, reason), popularity: pct };
    }
    if (fits === 'close') {
      if (!/^close enough/i.test(reason)) reason = clip(`Close enough: ${reason}`, 160);
      return makeVerdict('RADIO_HIT', canonical, reason);
    }
    if (fits === 'no' || fits === 'false') return makeVerdict('NEEDLE_SCRATCH', canonical, reason);
    throw new Error(`Unknown "fits" value "${o.fits}"`);
  }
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

// Prompts must use decades ("the 1980s"), not a year, a span of years or "early 80s".
export function findYearPrompts(prompts) {
  const year = /\b(1[89]|20)\d{2}\b(?!s)/;
  const short = /'\d{2}\b(?!s)/;
  const part = /\b(early|mid|late)[\s-]+'?(\d{2}|(1[89]|20)\d{2})s\b/i;
  return prompts.map((p) => p.text).filter((t) => year.test(t) || short.test(t) || part.test(t));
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

// Turns "Holy Grail", "holy_grail", "Crate Find" or "deep-cut" into a tier id.
function tierIdFrom(label) {
  const key = String(label ?? '').trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (key === 'BSIDE') return 'B_SIDE';
  if (TIER_BY_ID[key]) return key;
  const byName = TIERS.find((t) => t.name.toUpperCase().replace(/[\s-]+/g, '_') === key);
  return byName ? byName.id : null;
}

// Reads raia's example answers. Accepts the requested shape plus the near-misses models tend to send:
// {"examples":[{"HOLY_GRAIL":"x",...}]}, a bare list, {"prompts":[...]}, or rows like [{"tier":"...","answer":"..."}].
export function parseExamples(text) {
  const o = extractJson(text);
  const list = Array.isArray(o) ? o : o.examples || o.prompts || o.answers || o.results;
  if (!Array.isArray(list) || !list.length) throw new Error('The reply has no "examples" list');
  const out = Array.from({ length: PROMPTS_PER_DAY }, (_, i) => {
    let e = list[i];
    if (e && !Array.isArray(e) && typeof e === 'object') e = e.examples || e.answers || e;
    const byTier = {};
    if (Array.isArray(e)) {
      for (const item of e) {
        const id = tierIdFrom(item?.tier);
        if (id && !byTier[id]) byTier[id] = item?.answer ?? item?.name ?? item?.text;
      }
    } else if (e && typeof e === 'object') {
      for (const [k, v] of Object.entries(e)) {
        const id = tierIdFrom(k);
        if (id && !byTier[id]) byTier[id] = typeof v === 'object' && v ? v.answer ?? v.name : v;
      }
    }
    const row = [];
    const seen = new Set();
    for (const tier of EXAMPLE_TIERS) {
      const answer = clip(byTier[tier], MAX_ANSWER_LENGTH);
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
