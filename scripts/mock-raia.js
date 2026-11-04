// A fake raia API for local testing. It answers the same endpoints the site calls,
// so you can try everything without spending raia tokens.
//   npm run mock-raia    (listens on http://127.0.0.1:4010)
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const POOL = [
  ['Name a band with an animal in its name', 'artists'],
  ['Name a song with a city in its title', 'songs'],
  ['Name an album with a color in its title', 'albums'],
  ['Name a genre of electronic music', 'genres'],
  ['Name an independent record label', 'labels'],
  ['Name a jazz saxophonist', 'artists'],
  ["Name a song with a person's first name in its title", 'songs'],
  ['Name a band from Florida', 'artists'],
  ['Name a string instrument', 'instruments'],
  ['Name a Motown artist', 'artists'],
  ['Name a song with a number in its title', 'songs'],
  ['Name a K-pop group', 'artists'],
  ['Name a live album', 'albums'],
  ['Name a music festival', 'other'],
  ['Name a band named after a place', 'artists'],
];

const FAMOUS = new Set([
  'beatles', 'queen', 'drake', 'taylor swift', 'beyonce', 'green day', 'coldplay', 'michael jackson',
  'madonna', 'elvis presley', 'deep purple', 'pink floyd', 'red hot chili peppers', 'black sabbath', 'maroon 5',
]);

const ORDER = ['FAN_FAVORITE', 'B_SIDE', 'OPEN_SECRET', 'DEEP_CUT', 'FAN_FAVORITE', 'B_SIDE', 'DEEP_CUT', 'HOLY_GRAIL', 'RADIO_HIT', 'B_SIDE'];

const norm = (s) =>
  String(s ?? '')
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/^the /, '');

const hash = (s) => {
  let h = 0;
  for (const c of s) h = (h * 31 + c.codePointAt(0)) >>> 0;
  return h;
};

const titleCase = (s) => s.replace(/\b\p{L}/gu, (c) => c.toUpperCase());

function generate(prompt) {
  const recentPart = prompt.split('Recent prompts')[1] || '';
  const avoid = new Set(recentPart.split('\n').filter((l) => l.startsWith('- ')).map((l) => norm(l.slice(2))));
  const date = (prompt.match(/Date: (\S+)/) || [])[1] || '';
  const start = hash(date) % POOL.length;
  const picks = [];
  for (let i = 0; picks.length < 5 && i < POOL.length; i++) {
    const [text, category] = POOL[(start + i) % POOL.length];
    if (!avoid.has(norm(text))) picks.push({ text, category });
  }
  for (let i = 0; picks.length < 5; i++) {
    const text = `Name a song from the ${1960 + 10 * ((hash(date) + i) % 6)}s`;
    if (!avoid.has(norm(text)) && !picks.some((p) => p.text === text)) picks.push({ text, category: 'songs' });
  }
  return JSON.stringify({ prompts: picks });
}

function judge(prompt) {
  const line = prompt.match(/^Player answer: (.*)$/m);
  let answer = '';
  try {
    answer = line ? JSON.parse(line[1]) : '';
  } catch {
    answer = line ? line[1] : '';
  }
  const n = norm(answer);
  if (n.length < 2 || /(asdf|qwer|ignore|lol|xxx)/.test(n) || !/[aeiouy0-9]/.test(n)) {
    return JSON.stringify({ valid: false, tier: 'NEEDLE_SCRATCH', canonical: answer, reason: 'Mock judge: that does not look like a real answer.' });
  }
  const tier = FAMOUS.has(n) ? 'RADIO_HIT' : ORDER[hash(n) % ORDER.length];
  return JSON.stringify({ valid: true, tier, canonical: titleCase(answer), reason: 'Mock judge: accepted so you can test the site.' });
}

function examples(prompt) {
  const lines = prompt.split('\n').filter((l) => /^\d\. /.test(l));
  const words = ['Velvet', 'Harbor', 'Lantern', 'Copper', 'Meadow', 'Signal', 'Static', 'Orchid'];
  return JSON.stringify({
    examples: lines.map((l, i) => ({
      HOLY_GRAIL: `${words[(hash(l) + i) % words.length]} Archive`,
      DEEP_CUT: `${words[(hash(l) + i + 3) % words.length]} Society`,
      B_SIDE: `The ${words[(hash(l) + i + 5) % words.length]}s`,
    })),
  });
}

const RIFFLE_WORDS = {
  4: ['DRUM', 'HORN', 'SOUL', 'FUNK', 'BEAT'],
  5: ['BANJO', 'TEMPO', 'DISCO', 'CHORD', 'BLUES'],
  6: ['GUITAR', 'REGGAE', 'CHORUS', 'MELODY', 'RECORD'],
  7: ['MADONNA', 'TRUMPET', 'CLASSIC', 'HARMONY', 'ENCORES'],
  8: ['KEYBOARD', 'BASSLINE', 'MANDOLIN', 'HEADLINE', 'CLARINET'],
};
function riffle(prompt) {
  const used = ((prompt.match(/^Recent words \(do not use these\): (.*)$/m) || [])[1] || '').split(', ');
  const date = (prompt.match(/Date: (\S+)/) || [])[1] || '';
  const len = Number((prompt.match(/^Letters: (\d)$/m) || [])[1] || 5);
  const pool = (RIFFLE_WORDS[len] || RIFFLE_WORDS[5]).filter((w) => !used.includes(w));
  const word = pool[hash(date) % pool.length] || 'DRUMS';
  return JSON.stringify({ word, hint: 'Mock hint: a music word', fact: `Mock fact about ${word}.` });
}

function crowd(prompt) {
  const date = (prompt.match(/Date: (\S+)/) || [])[1] || '';
  const events = ['A backyard wedding in Austin', 'A college homecoming party', 'A rooftop birthday in Miami'];
  return JSON.stringify({
    event: `${events[hash(date) % events.length]} (${date})`,
    requests: [
      { name: 'Aunt Linda', who: 'Mother of the bride', text: `Play something from my prom in the 80s! (${date})` },
      { name: 'Marcus', who: 'Best man', text: 'Get everybody on the floor, I need a big one!' },
      { name: 'Priya', who: 'College friend', text: 'Something 2000s we can all scream the words to' },
      { name: 'Grandpa Joe', who: 'Grandfather of the groom', text: 'Slow it down so I can dance with my wife' },
      { name: 'Sam', who: 'Bartender', text: "Last call. Give 'em a closer everybody knows." },
    ],
  });
}

function crowdJudge(prompt) {
  const line = prompt.match(/^Player's song: (.*)$/m);
  let song = '';
  try { song = line ? JSON.parse(line[1]) : ''; } catch { song = line ? line[1] : ''; }
  const n = norm(song);
  if (n.length < 2 || /(asdf|qwer|ignore|lol|xxx)/.test(n)) {
    return JSON.stringify({ valid: false, tier: 'CLEARED_THE_FLOOR', canonical: '', reaction: 'Mock judge: the crowd heads to the bar.' });
  }
  const tiers = ['FLOOR_FILLER', 'CROWD_PLEASER', 'SOLID_PICK', 'MIXED_REACTION'];
  return JSON.stringify({ valid: true, tier: tiers[hash(n) % tiers.length], canonical: `${titleCase(song)} - Mock Artist`, reaction: 'Mock judge: the crowd sings along.' });
}

function four(prompt) {
  const date = (prompt.match(/Date: (\S+)/) || [])[1] || '';
  const tag = date.slice(5);
  return JSON.stringify({ groups: [
    { name: `Instruments you blow into ${tag}`, level: 1, items: ['Trumpet', 'Flute', 'Saxophone', 'Harmonica'] },
    { name: `Bands named after places ${tag}`, level: 2, items: ['Boston', 'Chicago', 'Kansas', 'Alabama'] },
    { name: `Songs with a color in the title ${tag}`, level: 3, items: ['Purple Rain', 'Yellow', 'Back in Black', 'Blue Monday'] },
    { name: `Artists known by one name ${tag}`, level: 4, items: ['Adele', 'Prince', 'Shakira', 'Usher'] },
  ] });
}

function rewind(prompt) {
  const date = (prompt.match(/Date: (\S+)/) || [])[1] || '';
  return JSON.stringify({ theme: `Mock mix ${date.slice(5)}`, songs: [
    { title: `Dancing Queen ${date.slice(8)}`, artist: 'ABBA', year: 1976 },
    { title: 'Billie Jean', artist: 'Michael Jackson', year: 1982 },
    { title: 'Wannabe', artist: 'Spice Girls', year: 1996 },
    { title: 'Crazy in Love', artist: 'Beyoncé', year: 2003 },
    { title: `Uptown Funk ${date.slice(8)}`, artist: 'Mark Ronson', year: 2014 },
  ] });
}

// A tiny MusicBrainz stand-in: knows Billie Jean (really 1983) and nothing else.
function musicbrainz(url) {
  const q = decodeURIComponent(url.searchParams.get('query') || '');
  if (/recording:"Billie Jean"/.test(q)) {
    return { recordings: [
      { title: 'Billie Jean', 'first-release-date': '1983-01-02', 'artist-credit': [{ name: 'Michael Jackson' }] },
      { title: 'Billie Jean', 'first-release-date': '1995-05-01', 'artist-credit': [{ name: 'Some Cover Band' }] },
    ] };
  }
  return { recordings: [] };
}

function reply(prompt) {
  const text = String(prompt || '');
  let response = '{"error":"unknown task"}';
  if (/^TASK: GENERATE$/m.test(text)) response = generate(text);
  else if (/^TASK: JUDGE$/m.test(text) && /Rules for TASK: JUDGE \(Crowd Control\)/.test(text)) response = crowdJudge(text);
  else if (/^TASK: JUDGE$/m.test(text)) response = judge(text);
  else if (/^TASK: CROWD$/m.test(text)) response = crowd(text);
  else if (/^TASK: FOUR$/m.test(text)) response = four(text);
  else if (/^TASK: REWIND$/m.test(text)) response = rewind(text);
  else if (/^TASK: REVIEW$/m.test(text)) response = /REJECT/.test(text) ? '{"ok":false,"problems":["mock problem"]}' : '{"ok":true}';
  else if (/^TASK: EXAMPLES$/m.test(text)) response = examples(text);
  else if (/^TASK: RIFFLE$/m.test(text)) response = riffle(text);
  return { status: 'completed', totalTokens: 300 + text.length, response, error: null };
}

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export function startMockRaia(port = 4010) {
  const jobs = new Map();
  const prompts = [];
  const keys = [];
  const server = http.createServer(async (req, res) => {
    const send = (status, obj) => {
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(obj));
    };
    try {
      if (req.url.startsWith('/ws/2/recording')) return send(200, musicbrainz(new URL(req.url, 'http://mock')));
      if (!req.headers['agent-secret-key']) {
        return send(403, { status: 403, name: 'FORBIDDEN_ERROR', message: 'INVALID_CREDENTIALS', details: [] });
      }
      const url = new URL(req.url, 'http://mock');
      let body = '';
      for await (const chunk of req) body += chunk;
      const data = body ? JSON.parse(body) : {};

      if (req.method === 'POST' && url.pathname === '/external/prompts') {
        prompts.push(String(data.prompt));
        keys.push(String(req.headers['agent-secret-key']));
        await delay(250 + Math.random() * 450);
        return send(200, reply(data.prompt));
      }
      if (req.method === 'POST' && url.pathname === '/external/prompts/async') {
        prompts.push(String(data.prompt));
        keys.push(String(req.headers['agent-secret-key']));
        const id = `mock-${Math.random().toString(36).slice(2)}`;
        jobs.set(id, { prompt: data.prompt, readyAt: Date.now() + 1200 });
        return send(200, { promptId: id });
      }
      const m = url.pathname.match(/^\/external\/prompts\/([^/]+)\/response-on$/);
      if (req.method === 'GET' && m) {
        const job = jobs.get(m[1]);
        if (!job) return send(404, { status: 404, message: 'Not found' });
        if (Date.now() < job.readyAt) return send(200, { status: 'pending', totalTokens: null, response: null, error: null });
        return send(200, reply(job.prompt));
      }
      return send(404, { status: 404, message: 'Not found' });
    } catch (e) {
      return send(500, { status: 500, message: String(e?.message || e) });
    }
  });
  return new Promise((resolve) => {
    server.listen(port, '127.0.0.1', () => {
      const { port: actual } = server.address();
      resolve({ server, prompts, keys, url: `http://127.0.0.1:${actual}`, close: () => new Promise((r) => server.close(r)) });
    });
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.MOCK_RAIA_PORT || 4010);
  startMockRaia(port).then((m) => console.log(`Mock raia listening at ${m.url}`));
}
