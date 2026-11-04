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
    return JSON.stringify({ fits: 'no', canonical: answer, reason: 'Mock judge: that does not look like a real answer.' });
  }
  // Same reply format as the real judge: a popularity estimate the site turns into points.
  const pct = FAMOUS.has(n) ? 30 : [0.2, 1, 2.5, 6, 12, 0.3, 3, 0.8][hash(n) % 8];
  return JSON.stringify({ fits: 'yes', popularity: pct, canonical: titleCase(answer), reason: 'Mock judge: accepted so you can test the site.' });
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

// Seven Lip Sync rounds. Round 2 lists a "real" band the mock database doesn't know, and round 3's
// fake turns out to be real, so the site should skip both and keep rounds 1, 4, 5, 6 and 7.
function lipsync(prompt) {
  const date = (prompt.match(/Date: (\S+)/) || [])[1] || '';
  const t = date.slice(5);
  return JSON.stringify({ rounds: [
    { theme: `1990s Britpop bands ${t}`, kind: 'artist', real: ['Blur', 'Pulp', 'Suede'], fake: 'The Pennyfields', note: 'Britpop loved a quaint English word.' },
    { theme: `Grunge bands ${t}`, kind: 'artist', real: ['Nirvana', 'Soundgarden', 'Totally Made Up Band'], fake: 'Velvet Drain', note: 'x' },
    { theme: `Krautrock bands ${t}`, kind: 'artist', real: ['Can', 'Neu!', 'Faust'], fake: 'Kraftwerk', note: 'x' },
    { theme: `Songs by Prince ${t}`, kind: 'song', real: [{ name: 'Purple Rain', artist: 'Prince' }, { name: 'Kiss', artist: 'Prince' }, { name: 'Raspberry Beret', artist: 'Prince' }], fake: { name: 'Velvet Telephone', artist: 'Prince' }, note: 'A color plus an object is very Prince.' },
    { theme: `Radiohead albums ${t}`, kind: 'album', real: [{ name: 'OK Computer', artist: 'Radiohead' }, { name: 'Kid A', artist: 'Radiohead' }, { name: 'Amnesiac', artist: 'Radiohead' }], fake: { name: 'Glass Weather', artist: 'Radiohead' }, note: 'Two cool nouns, very Radiohead.' },
    { theme: `Motown artists ${t}`, kind: 'artist', real: ['The Supremes', 'The Temptations', 'Marvin Gaye'], fake: 'The Velvelettes Five', note: 'Motown groups loved a plural.' },
    { theme: `Shoegaze bands ${t}`, kind: 'artist', real: ['Slowdive', 'Ride', 'Lush'], fake: 'Halo Drift', note: 'Dreamy two-word names fit right in.' },
  ] });
}

const MB_ARTISTS = new Set(['blur', 'pulp', 'suede', 'nirvana', 'soundgarden', 'can', 'neu', 'faust', 'kraftwerk', 'supremes', 'temptations', 'marvin gaye', 'slowdive', 'ride', 'lush', 'prince', 'radiohead']);
const MB_SONGS = new Set(['purple rain|prince', 'kiss|prince', 'raspberry beret|prince', 'billie jean|michael jackson']);
const MB_ALBUMS = new Set(['ok computer|radiohead', 'kid a|radiohead', 'amnesiac|radiohead']);
const quoted = (q, field) => ((q.match(new RegExp(`${field}:"([^"]*)"`)) || [])[1] || '');

// A tiny MusicBrainz stand-in. Billie Jean is listed as 1983 to test Rewind's year correction.
function musicbrainz(url) {
  const q = decodeURIComponent(url.searchParams.get('query') || '');
  if (url.pathname.includes('/artist')) {
    const name = quoted(q, 'artist');
    return { artists: MB_ARTISTS.has(norm(name)) ? [{ name, aliases: [] }] : [] };
  }
  if (url.pathname.includes('/release-group')) {
    const title = quoted(q, 'releasegroup');
    const artist = quoted(q, 'artist');
    return { 'release-groups': MB_ALBUMS.has(`${norm(title)}|${norm(artist)}`) ? [{ title, 'artist-credit': [{ name: artist }] }] : [] };
  }
  if (!/recording:"Billie Jean"/.test(q)) {
    const title = quoted(q, 'recording');
    const artist = quoted(q, 'artist');
    return { recordings: MB_SONGS.has(`${norm(title)}|${norm(artist)}`) ? [{ title, 'first-release-date': '1984-06-25', 'artist-credit': [{ name: artist }] }] : [] };
  }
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
  else if (/^TASK: LIPSYNC$/m.test(text)) response = lipsync(text);
  else if (/^TASK: REVIEW$/m.test(text)) response = /REJECT/.test(text) ? '{"ok":false,"problems":["mock problem"]}' : '{"ok":true}';
  else if (/^TASK: EXAMPLES$/m.test(text)) response = examples(text);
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
      if (req.url.startsWith('/ws/2/')) return send(200, musicbrainz(new URL(req.url, 'http://mock')));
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
