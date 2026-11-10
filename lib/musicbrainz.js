// Small MusicBrainz client (a free, open music database) used to fact-check puzzles before they're saved.
// MusicBrainz asks for at most one request a second and a User-Agent with contact details.
import { createHash } from 'node:crypto';
import { normalizeAnswer } from './game-rules.js';

const BASE = () => (process.env.MUSICBRAINZ_BASE || 'https://musicbrainz.org').replace(/\/+$/, '');
// MusicBrainz allows one request a second. (The tests talk to a stand-in and don't wait.)
const GAP_MS = () => (process.env.MUSICBRAINZ_BASE && process.env.MUSICBRAINZ_GAP_MS ? Number(process.env.MUSICBRAINZ_GAP_MS) : 1100);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// One shared queue, so every game's checks together stay at one request a second.
let chain = Promise.resolve();
let last = 0;

export const mbNorm = (s) => normalizeAnswer(String(s || '').replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/\bfeat\.?.*$/i, ''));
const q = (s) => String(s).replace(/["\\]/g, '');

// Song lookups made while a player waits are saved for a month (a miss for three days), so the same pick
// never costs a second MusicBrainz request, on any night. Only the fields the site reads are kept.
let cache = null;
export function useMbCache(store) { cache = store || null; }
const slim = (data) => (Array.isArray(data?.recordings)
  ? { recordings: data.recordings.map((r) => ({ title: r.title, 'first-release-date': r['first-release-date'] || '', 'artist-credit': (r['artist-credit'] || []).map((x) => ({ name: x.name || x.artist?.name || '' })) })) }
  : data);

export function mbGet(path) {
  const key = cache && path.includes('/recording/') ? `cd:mb:${createHash('sha1').update(path).digest('hex')}` : '';
  const store = cache;
  const run = (async () => {
    if (key) {
      const saved = await store.cmd('GET', key).catch(() => null);
      if (saved) return JSON.parse(saved);
    }
    const data = await fetchQueued(path);
    if (key) {
      const kept = slim(data);
      await store.cmd('SET', key, JSON.stringify(kept), 'EX', (kept.recordings.length ? 30 : 3) * 24 * 60 * 60).catch(() => null);
      return kept;
    }
    return data;
  })();
  return run;
}

function fetchQueued(path) {
  const run = chain.then(async () => {
    const wait = last + GAP_MS() - Date.now();
    if (wait > 0) await sleep(wait);
    last = Date.now();
    const res = await fetch(`${BASE()}${path}`, {
      headers: { Accept: 'application/json', 'User-Agent': 'DeepCutDaily/1.0 ( https://deepcutdaily.com )' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`MusicBrainz answered ${res.status}`);
    return res.json();
  });
  chain = run.catch(() => {});
  return run;
}
const get = mbGet;

const creditMatches = (credit, artist) => {
  const c = mbNorm((credit || []).map((x) => x.name || x.artist?.name || '').join(' '));
  const a = mbNorm(artist);
  return Boolean(a) && (c.includes(a) || a.includes(c));
};

// True when MusicBrainz has an artist or band with exactly this name (or alias).
export async function artistExists(name) {
  const data = await get(`/ws/2/artist/?fmt=json&limit=15&query=${encodeURIComponent(`artist:"${q(name)}"`)}`);
  const n = mbNorm(name);
  return (data.artists || []).some((a) => mbNorm(a.name) === n || (a.aliases || []).some((al) => mbNorm(al.name) === n));
}

// True when MusicBrainz has a recording with this title by this artist.
export async function songExists(title, artist) {
  const data = await get(`/ws/2/recording/?fmt=json&limit=25&query=${encodeURIComponent(`recording:"${q(title)}" AND artist:"${q(artist)}"`)}`);
  const t = mbNorm(title);
  return (data.recordings || []).some((r) => mbNorm(r.title) === t && creditMatches(r['artist-credit'], artist));
}

// True when MusicBrainz has an album (release group) with this title by this artist.
export async function albumExists(title, artist) {
  const data = await get(`/ws/2/release-group/?fmt=json&limit=25&query=${encodeURIComponent(`releasegroup:"${q(title)}" AND artist:"${q(artist)}"`)}`);
  const t = mbNorm(title);
  return (data['release-groups'] || []).some((r) => mbNorm(r.title) === t && creditMatches(r['artist-credit'], artist));
}

export function existsFor(kind, item) {
  if (kind === 'song') return songExists(item.name, item.artist);
  if (kind === 'album') return albumExists(item.name, item.artist);
  return artistExists(item.name);
}

// The earliest release of a recording with this title by this artist: { title, artist, year }, or null if
// MusicBrainz has no such recording. Used to confirm a real song the song list doesn't have yet.
const credit = (r) => (r['artist-credit'] || []).map((x) => x.name || x.artist?.name || '').filter(Boolean).join(' & ');
const firstYear = (hits) => { const years = hits.map((r) => Number(String(r['first-release-date'] || '').slice(0, 4))).filter((y) => y >= 1900); return years.length ? Math.min(...years) : null; };
export async function findRecording(title, artist) {
  const data = await get(`/ws/2/recording/?fmt=json&limit=25&query=${encodeURIComponent(`recording:"${q(title)}" AND artist:"${q(artist)}"`)}`);
  const t = mbNorm(title);
  const hits = (data.recordings || []).filter((r) => mbNorm(r.title) === t && creditMatches(r['artist-credit'], artist));
  if (!hits.length) return null;
  return { title: hits[0].title, artist: credit(hits[0]), year: firstYear(hits) };
}

function near(a, b) {
  const max = a.length >= 14 ? 2 : a.length >= 6 ? 1 : 0;
  if (!max || Math.abs(a.length - b.length) > max) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const cur = [i];
    for (let j = 1; j <= b.length; j += 1) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length] <= max;
}
const words = (s) => mbNorm(s).split(' ').filter(Boolean).join(' ');

// The same, forgiving a small typo in the title ("Midnite Test Song"), when only one of the artist's
// titles is that close.
export async function findRecordingNear(title, artist) {
  if (!words(title)) return null;
  const data = await get(`/ws/2/recording/?fmt=json&limit=50&query=${encodeURIComponent(`recording:(${words(title)}) AND artist:"${q(artist)}"`)}`);
  const t = mbNorm(title);
  const hits = (data.recordings || []).filter((r) => creditMatches(r['artist-credit'], artist) && near(t, mbNorm(r.title)));
  const titles = new Set(hits.map((r) => mbNorm(r.title)));
  if (titles.size !== 1) return null;
  return { title: hits[0].title, artist: credit(hits[0]), year: firstYear(hits) };
}

// A pick typed with no "by" or dash ("body heat prospa"): a recording whose title and artist together are
// exactly the words typed, in either order.
export async function findRecordingLoose(text) {
  const typed = words(text);
  if (typed.split(' ').length < 2) return null;
  const data = await get(`/ws/2/recording/?fmt=json&limit=25&query=${encodeURIComponent(typed)}`);
  const hits = (data.recordings || []).filter((r) => {
    const t = mbNorm(r.title);
    return (r['artist-credit'] || []).some((x) => { const a = mbNorm(x.name || x.artist?.name || ''); return a && (`${t} ${a}` === typed || `${a} ${t}` === typed); });
  });
  if (!hits.length) return null;
  const same = hits.filter((r) => credit(r) === credit(hits[0]));
  return { title: hits[0].title, artist: credit(hits[0]), year: firstYear(same) };
}

// Recordings with exactly this title: [{ title, year, artists: [names] }].
export async function recordingsTitled(title) {
  const data = await get(`/ws/2/recording/?fmt=json&limit=50&query=${encodeURIComponent(`recording:"${q(title)}"`)}`);
  const t = mbNorm(title);
  return (data.recordings || []).filter((r) => mbNorm(r.title) === t).map((r) => ({
    title: r.title,
    year: Number(String(r['first-release-date'] || '').slice(0, 4)) || null,
    artists: (r['artist-credit'] || []).map((x) => x.name || x.artist?.name || '').filter(Boolean),
  }));
}
