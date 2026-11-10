// Small MusicBrainz client (a free, open music database) used to fact-check puzzles before they're saved.
// MusicBrainz asks for at most one request a second and a User-Agent with contact details.
import { normalizeAnswer } from './game-rules.js';

const BASE = () => (process.env.MUSICBRAINZ_BASE || 'https://musicbrainz.org').replace(/\/+$/, '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// One shared queue, so every game's checks together stay at one request a second.
let chain = Promise.resolve();
let last = 0;

export const mbNorm = (s) => normalizeAnswer(String(s || '').replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/\bfeat\.?.*$/i, ''));
const q = (s) => String(s).replace(/["\\]/g, '');

export function mbGet(path) {
  const run = chain.then(async () => {
    const wait = last + 1100 - Date.now();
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

// The earliest release of a recording with this title by this artist: { title, year }, or null if MusicBrainz
// has no such recording. Used to confirm a real song the song list doesn't have yet.
export async function findRecording(title, artist) {
  const data = await get(`/ws/2/recording/?fmt=json&limit=25&query=${encodeURIComponent(`recording:"${q(title)}" AND artist:"${q(artist)}"`)}`);
  const t = mbNorm(title);
  const hits = (data.recordings || []).filter((r) => mbNorm(r.title) === t && creditMatches(r['artist-credit'], artist));
  if (!hits.length) return null;
  const years = hits.map((r) => Number(String(r['first-release-date'] || '').slice(0, 4))).filter((y) => y >= 1900);
  return { title: hits[0].title, year: years.length ? Math.min(...years) : null };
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
