// Crowd Control: you're the DJ. Five people make requests, you name a song for each, and the judge agent
// scores how well it fits and writes the crowd's reaction.
const clip = (v, n) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '');

export const REQUESTS_PER_NIGHT = 5;
export const SECONDS_PER_REQUEST = 25;

// Crowd reactions, best first. Points always come from here, never from the AI.
export const CROWD_TIERS = [
  { id: 'FLOOR_FILLER', name: 'Floor filler', points: 100, emoji: '🔥', energy: 20 },
  { id: 'CROWD_PLEASER', name: 'Crowd pleaser', points: 75, emoji: '🙌', energy: 12 },
  { id: 'SOLID_PICK', name: 'Solid pick', points: 50, emoji: '👍', energy: 4 },
  { id: 'MIXED_REACTION', name: 'Mixed reaction', points: 25, emoji: '😐', energy: -8 },
  { id: 'CLEARED_THE_FLOOR', name: 'Cleared the floor', points: 0, emoji: '🚪', energy: -20 },
];
export const CROWD_TIER_BY_ID = Object.fromEntries(CROWD_TIERS.map((t) => [t.id, t]));

export function crowdVerdict(tierId, canonical = '', reaction = '') {
  const t = CROWD_TIER_BY_ID[tierId] || CROWD_TIER_BY_ID.CLEARED_THE_FLOOR;
  return { valid: t.id !== 'CLEARED_THE_FLOOR', tier: t.id, tierName: t.name, points: t.points, canonical: clip(canonical, 100), reaction: clip(reaction, 160) };
}

// Reads the judge's reply for one pick.
export function parseCrowdVerdict(o, answer = '') {
  let tier = String(o.tier ?? '').trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (!CROWD_TIER_BY_ID[tier]) {
    const byName = CROWD_TIERS.find((t) => t.name.toUpperCase().replace(/[\s-]+/g, '_') === tier);
    if (!byName) throw new Error(`Unknown tier "${o.tier}"`);
    tier = byName.id;
  }
  if (o.valid === false || o.valid === 'false') tier = 'CLEARED_THE_FLOOR';
  return crowdVerdict(tier, clip(o.canonical, 100) || clip(answer, 100), clip(o.reaction, 160));
}

export function buildCrowdJudgePrompt(event, request, answer, rules = '') {
  return [
    ...(rules ? [rules, '', '---', ''] : []),
    'TASK: JUDGE',
    `Event: ${JSON.stringify(String(event))}`,
    `Request from ${JSON.stringify(`${request.name}, ${request.who}`)}: ${JSON.stringify(String(request.text))}`,
    `Player's song: ${JSON.stringify(String(answer))}`,
  ].join('\n');
}

export default {
  id: 'crowd',
  name: 'Crowd Control',
  task: 'crowd',
  launch: '2026-11-04',
  recentDays: 30,
  scores: Array.from({ length: 21 }, (_, i) => i * 25),

  recentOf: (record) => [record.puzzle.event, ...record.puzzle.requests.map((r) => r.text)],

  buildPrompt(date, recent, rules) {
    return [
      ...(rules ? [rules, '', '---', ''] : []),
      'TASK: CROWD',
      `Date: ${date}`,
      recent.length ? 'Recent events and requests (do not repeat or reword these):' : 'Recent events and requests: none yet.',
      ...recent.slice(0, 120).map((r) => `- ${r}`),
    ].join('\n');
  },

  parse(o) {
    const event = clip(o.event, 90);
    if (event.length < 6) throw new Error('"event" is missing');
    if (!Array.isArray(o.requests)) throw new Error('"requests" is missing');
    const requests = [];
    const seen = new Set();
    for (const r of o.requests) {
      const text = clip(r?.text, 120);
      const name = clip(r?.name, 24);
      const who = clip(r?.who, 40);
      if (text.length < 8 || !name) continue;
      const k = text.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      requests.push({ name, who: who || 'In the crowd', text });
    }
    if (requests.length < REQUESTS_PER_NIGHT) throw new Error(`Needed ${REQUESTS_PER_NIGHT} usable requests but got ${requests.length}`);
    return { event, requests: requests.slice(0, REQUESTS_PER_NIGHT), seconds: SECONDS_PER_REQUEST };
  },
};
