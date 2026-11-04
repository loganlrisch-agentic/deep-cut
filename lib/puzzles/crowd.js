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
  // A song so bad the whole room runs for the exits, and some come back to throw things at the booth.
  { id: 'TRAINWRECK', name: 'Trainwreck', points: -50, emoji: '😱', energy: -100 },
];
export const CROWD_TIER_BY_ID = Object.fromEntries(CROWD_TIERS.map((t) => [t.id, t]));

export function crowdVerdict(tierId, canonical = '', reaction = '') {
  const t = CROWD_TIER_BY_ID[tierId] || CROWD_TIER_BY_ID.CLEARED_THE_FLOOR;
  return { valid: t.id !== 'CLEARED_THE_FLOOR' && t.id !== 'TRAINWRECK', tier: t.id, tierName: t.name, points: t.points, canonical: clip(canonical, 100), reaction: clip(reaction, 160) };
}

// Reads the judge's reply for one pick.
export function parseCrowdVerdict(o, answer = '') {
  let tier = String(o.tier ?? '').trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (!CROWD_TIER_BY_ID[tier]) {
    const byName = CROWD_TIERS.find((t) => t.name.toUpperCase().replace(/[\s-]+/g, '_') === tier);
    if (!byName) throw new Error(`Unknown tier "${o.tier}"`);
    tier = byName.id;
  }
  if ((o.valid === false || o.valid === 'false') && tier !== 'TRAINWRECK') tier = 'CLEARED_THE_FLOOR';
  return crowdVerdict(tier, clip(o.canonical, 100) || clip(answer, 100), clip(o.reaction, 160));
}

// The venues the page knows how to draw. The writer picks one each night.
export const SCENES = ['ballroom', 'backyard', 'rooftop', 'club', 'beach', 'gym', 'barn', 'warehouse', 'boat', 'house'];
const SCENE_WORDS = [
  ['ballroom', /wedding|reception|ballroom|gala|anniversary|banquet|quincea|bar mitzvah|bat mitzvah|hotel/],
  ['boat', /boat|yacht|cruise|ship|ferry|riverboat/],
  ['beach', /beach|pool|luau|island|surf|lake|tiki/],
  ['rooftop', /rooftop|roof|skyline|penthouse|terrace/],
  ['barn', /barn|ranch|country|farm|rodeo|hoedown|vineyard|winery/],
  ['gym', /homecoming|prom|school|gym|graduation|dance marathon|reunion|campus/],
  ['warehouse', /warehouse|rave|loft|underground|factory|festival/],
  ['backyard', /backyard|bbq|barbecue|garden|block party|cookout|tailgate|park/],
  ['club', /club|lounge|bar\b|disco|casino|vegas|new year/],
  ['house', /house|apartment|living room|birthday|dorm|frat|sorority|basement/],
];
// Picks a venue: the writer's choice if it's one we can draw, otherwise one that matches the event's words.
export function sceneFor(event = '', chosen = '', date = '') {
  const c = String(chosen || '').trim().toLowerCase();
  if (SCENES.includes(c)) return c;
  const text = String(event).toLowerCase();
  for (const [scene, re] of SCENE_WORDS) if (re.test(text)) return scene;
  let h = 0;
  for (const ch of String(date)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return SCENES[h % SCENES.length];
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
  // Five trainwrecks is -250; five floor fillers is 500.
  scores: Array.from({ length: 31 }, (_, i) => i * 25 - 250),

  // Gigs made before venues existed still get a room to draw.
  present: (puzzle, date) => (SCENES.includes(puzzle.scene) ? puzzle : { ...puzzle, scene: sceneFor(puzzle.event, '', date) }),

  recentOf: (record) => [...(record.puzzle.scene ? [`Venue: ${record.puzzle.scene}`] : []), record.puzzle.event, ...record.puzzle.requests.map((r) => r.text)],

  buildPrompt(date, recent, rules) {
    return [
      ...(rules ? [rules, '', '---', ''] : []),
      'TASK: CROWD',
      `Date: ${date}`,
      `Venues to choose from: ${SCENES.join(', ')}`,
      recent.length ? 'Recent events and requests (do not repeat or reword these):' : 'Recent events and requests: none yet.',
      ...recent.slice(0, 120).map((r) => `- ${r}`),
    ].join('\n');
  },

  parse(o, { date = '' } = {}) {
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
    return { event, scene: sceneFor(event, o.scene, date), requests: requests.slice(0, REQUESTS_PER_NIGHT), seconds: SECONDS_PER_REQUEST };
  },
};
