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
  // A night picked for Tornado Alley is a Hurricane Party. Request 3 forgets to name its word, so the site has to add it.
  if (/Use "scene": "storm"/.test(prompt)) {
    const w = { genres: [], decades: [], energy: 3, tags: ['party', 'hype'], avoid: ['sad'] };
    return JSON.stringify({
      scene: 'storm',
      event: `A hurricane party with the storm chasers (${date})`,
      requests: [
        { name: 'Misty', who: 'Already soaked to the bone', text: 'The rain is coming in sideways! Play me a song with RAIN in the title!', want: w, lines: { great: 'Misty is dancing in the downpour like it is a music video.', bad: 'Misty wrung out her hair and stormed off to the cellar.' } },
        { name: 'Gale', who: 'Holding the tent down', text: 'Hold onto your hats! Something with WIND or BREEZE in the title!', want: w },
        { name: 'Doppler Dan', who: 'Channel 7 weatherman, still live', text: "We're live on Channel 7! Give the viewers at home something big!", want: w },
        { name: 'Sparky', who: 'Keeps the generator running', text: 'The power keeps flickering! A song with LIGHT, ELECTRIC or POWER in the title!', want: w },
        { name: 'Tornado Tina', who: 'Storm chaser. Skids in.', text: 'Category five or I am out of here! STORM, HURRICANE or TORNADO in the title!', want: w },
      ],
      encore: 'The storm passed and the sun is out! ONE MORE with SUN, SKY or RAINBOW in the title!',
    });
  }
  const events = ['A backyard wedding in Austin', 'A college homecoming party', 'A rooftop birthday in Miami'];
  return JSON.stringify({
    scene: ['backyard', 'gym', 'rooftop'][hash(date) % 3],
    event: `${events[hash(date) % events.length]} (${date})`,
    requests: [
      { name: 'Aunt Linda', who: 'Mother of the bride', text: `Play something from my prom in the 80s! (${date})` },
      { name: 'Marcus', who: 'Best man', text: 'Get everybody on the floor, I need a big one!', want: { genres: [], decades: [], energy: 3, tags: ['party', 'hype', 'nonsense'], avoid: ['sad', 'slowdance'] }, lines: { great: 'Marcus ripped off his tie and rushed the floor.', bad: 'Marcus fled to the parking lot.' } },
      { name: 'Priya', who: 'College friend', text: 'Something 2000s we can all scream the words to' },
      { name: 'Grandpa Joe', who: 'Grandfather of the groom', text: 'Slow it down so I can dance with my wife', want: { genres: [], decades: [], energy: 1, tags: ['slowdance', 'romantic'], avoid: ['explicit', 'metal'] } },
      { name: 'Sam', who: 'Bartender', text: "Last call. Give 'em a closer everybody knows." },
    ],
  });
}

function crowdJudge(prompt) {
  const line = prompt.match(/^Pick: (.*)$/m);
  let song = '';
  try { song = line ? JSON.parse(line[1]) : ''; } catch { song = line ? line[1] : ''; }
  const n = norm(song);
  if (n.length < 2 || /(asdf|qwer|ignore|lol|xxx)/.test(n)) {
    return JSON.stringify({ valid: false, tier: 'CLEARED_THE_FLOOR', canonical: '', reaction: 'Mock judge: the crowd heads to the bar.' });
  }
  if (/riot test/.test(n)) return JSON.stringify({ valid: false, tier: 'RIOT', canonical: 'Riot Test Song', reaction: 'Mock judge: the crowd stormed the booth.' });
  if (/ram ranch/.test(n)) return JSON.stringify({ valid: false, tier: 'TRAINWRECK', canonical: 'Ram Ranch - Grant MacDonald', reaction: 'Mock judge: everyone is running.' });
  const tiers = ['FLOOR_FILLER', 'CROWD_PLEASER', 'SOLID_PICK', 'MIXED_REACTION'];
  return JSON.stringify({ t: tiers[hash(n) % tiers.length], s: `${titleCase(song)} - Mock Artist` });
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

// Seven Lip Sync rounds with five real names each. In round 2, one "real" band isn't in the mock database,
// so the site skips that name and uses the next one. Round 3's fake turns out to be real, so that round
// is dropped. The kept rounds show 1, 2, 3, 4 and 5 real names.
function lipsync(prompt) {
  const date = (prompt.match(/Date: (\S+)/) || [])[1] || '';
  const t = date.slice(5);
  const songs = (artist, list) => list.map((name) => ({ name, artist }));
  return JSON.stringify({ rounds: [
    { theme: `1990s Britpop bands ${t}`, kind: 'artist', real: ['Blur', 'Pulp', 'Suede', 'Elastica', 'Supergrass'], fake: 'The Pennyfields', note: 'Britpop loved a quaint English word.' },
    { theme: `Grunge bands ${t}`, kind: 'artist', real: ['Nirvana', 'Totally Made Up Band', 'Soundgarden', 'Alice in Chains', 'Mudhoney'], fake: 'Velvet Drain', note: 'Grunge names were short and gloomy.' },
    { theme: `Krautrock bands ${t}`, kind: 'artist', real: ['Can', 'Neu!', 'Faust', 'Cluster', 'Harmonia'], fake: 'Kraftwerk', note: 'x' },
    { theme: `Songs by Prince ${t}`, kind: 'song', real: songs('Prince', ['Purple Rain', 'Kiss', 'Raspberry Beret', 'Little Red Corvette', "Sign o' the Times"]), fake: { name: 'Velvet Telephone', artist: 'Prince' }, note: 'A color plus an object is very Prince.' },
    { theme: `Radiohead albums ${t}`, kind: 'album', real: songs('Radiohead', ['OK Computer', 'Kid A', 'Amnesiac', 'The Bends', 'In Rainbows']), fake: { name: 'Glass Weather', artist: 'Radiohead' }, note: 'Two cool nouns, very Radiohead.' },
    { theme: `Motown artists ${t}`, kind: 'artist', real: ['The Supremes', 'The Temptations', 'Marvin Gaye', 'Stevie Wonder', 'The Four Tops'], fake: 'The Velvelettes Five', note: 'Motown groups loved a plural.' },
    { theme: `Shoegaze bands ${t}`, kind: 'artist', real: ['Slowdive', 'Ride', 'Lush', 'Swervedriver', 'Chapterhouse'], fake: 'Halo Drift', note: 'Dreamy two-word names fit right in.' },
  ] });
}

const MB_ARTISTS = new Set(['blur', 'pulp', 'suede', 'elastica', 'supergrass', 'nirvana', 'soundgarden', 'alice in chains', 'mudhoney', 'can', 'neu', 'faust', 'cluster', 'harmonia', 'kraftwerk', 'supremes', 'temptations', 'marvin gaye', 'stevie wonder', 'four tops', 'slowdive', 'ride', 'lush', 'swervedriver', 'chapterhouse', 'prince', 'radiohead']);
// title|artist -> first release date
const MB_SONGS = new Map([
  ['purple rain|prince', '1984-06-25'], ['midnight test song|prince', '1985-03-01'], ['kiss|prince', '1986-02-05'], ['raspberry beret|prince', '1985-05-15'],
  ['little red corvette|prince', '1983-02-09'], ['sign o the times|prince', '1987-02-18'],
  ['wonderwall|oasis', '1995-10-30'], ['dreams|fleetwood mac', '1977-02-04'], ['pink moon|nick drake', '1972-02-25'],
  ['little dark age|mgmt', '2017-10-17'], ['venus in furs|velvet underground', '1971-06-01'], ['ceremony|new order', '1981-03-01'],
  ['hey ya|outkast', '2003-08-25'], ['dancing queen|abba', '1976-08-16'], ['creep|radiohead', '1992-09-21'],
  ['roxanne|police', '1978-04-07'], ['motion sickness|phoebe bridgers', '2017-01-11'],
  // Real songs by artists the song list doesn't know (the only picks the judge should see).
  ['riot test song|offenders', '2001-01-01'], ['some obscure b side nobody knows|nobodies', '1999-05-05'], ['harbor lights|nobodies', '2012-03-03'],
  ...Array.from({ length: 12 }, (_, i) => [`real song ${i}|nobodies`, '2010-01-01']),
]);
const MB_ALBUMS = new Set(['ok computer|radiohead', 'kid a|radiohead', 'amnesiac|radiohead', 'bends|radiohead', 'in rainbows|radiohead']);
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
  const rec = (key) => { const [t, a] = key.split('|'); return { title: titleCase(t), 'first-release-date': MB_SONGS.get(key), 'artist-credit': [{ name: titleCase(a) }] }; };
  if (!/recording:"Billie Jean"/.test(q)) {
    const title = quoted(q, 'recording');
    const artist = quoted(q, 'artist');
    // A search with no field names ("harbor lights nobodies"): anything whose title and artist are those words.
    if (!/recording:|artist:/.test(q)) return { recordings: [...MB_SONGS.keys()].filter((k) => k.replace('|', ' ') === norm(q)).map(rec) };
    // recording:(loose words) AND artist:"x": everything by that artist, for typo matching.
    if (/recording:\(/.test(q)) return { recordings: [...MB_SONGS.keys()].filter((k) => k.endsWith(`|${norm(artist)}`)).map(rec) };
    // A title with no artist: every recording with that title.
    if (!artist) return { recordings: [...MB_SONGS.keys()].filter((k) => k.startsWith(`${norm(title)}|`)).map(rec) };
    const date = MB_SONGS.get(`${norm(title)}|${norm(artist)}`);
    return { recordings: date ? [{ title: titleCase(title), 'first-release-date': date, 'artist-credit': [{ name: artist }] }] : [] };
  }
  if (/recording:"Billie Jean"/.test(q)) {
    return { recordings: [
      { title: 'Billie Jean', 'first-release-date': '1983-01-02', 'artist-credit': [{ name: 'Michael Jackson' }] },
      { title: 'Billie Jean', 'first-release-date': '1995-05-01', 'artist-credit': [{ name: 'Some Cover Band' }] },
    ] };
  }
  return { recordings: [] };
}

// Eight Throwback songs: Billie Jean comes back as 1983 (writer said 1982), and the made-up
// "Not A Real Song" isn't in the database, so the site keeps 1, 2, 3, 5 and 6.
function throwback(prompt) {
  // A second set for the next day, so the "no repeats" rule has something new to use.
  if (/- Billie Jean - Michael Jackson/.test(prompt)) {
    return JSON.stringify({ songs: [
      { title: 'Hey Ya!', artist: 'OutKast', year: 2003 },
      { title: 'Dancing Queen', artist: 'ABBA', year: 1976 },
      { title: 'Creep', artist: 'Radiohead', year: 1992 },
      { title: 'Roxanne', artist: 'The Police', year: 1978 },
      { title: 'Motion Sickness', artist: 'Phoebe Bridgers', year: 2017 },
    ] });
  }
  return JSON.stringify({ songs: [
    { title: 'Billie Jean', artist: 'Michael Jackson', year: 1982 },
    { title: 'Wonderwall', artist: 'Oasis', year: 1995 },
    { title: 'Dreams', artist: 'Fleetwood Mac', year: 1977 },
    { title: 'Not A Real Song', artist: 'Kelly Clarkson', year: 2004 },
    { title: 'Venus in Furs', artist: 'The Velvet Underground', year: 1966 },
    { title: 'Pink Moon', artist: 'Nick Drake', year: 1971 },
    { title: 'Little Dark Age', artist: 'MGMT', year: 2017 },
    { title: 'Ceremony', artist: 'New Order', year: 1981 },
    { title: 'Two-Headed Boy', artist: 'Neutral Milk Hotel', year: 1998 },
  ] });
}

function reply(prompt) {
  const text = String(prompt || '');
  let response = '{"error":"unknown task"}';
  if (/^TASK: GENERATE$/m.test(text)) response = generate(text);
  else if (/^# TASK: JUDGE \(Crowd Control\)$/m.test(text)) response = crowdJudge(text);
  else if (/^TASK: JUDGE$/m.test(text)) response = judge(text);
  else if (/^TASK: CROWD$/m.test(text)) response = crowd(text);
  else if (/^TASK: REWIND$/m.test(text)) response = rewind(text);
  else if (/^TASK: LIPSYNC$/m.test(text)) response = lipsync(text);
  else if (/^TASK: THROWBACK$/m.test(text)) response = throwback(text);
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
