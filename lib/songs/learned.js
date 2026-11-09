// Songs the judge has tagged. When a player names a song that isn't in the built-in list, the judge also
// describes the song (genre, year, energy, moods). The site keeps that description so the next player who
// names the song can be scored without a judge call.
//
// To save judge calls, a song goes live the first time the judge describes it, unless the judge says it isn't
// sure which song it is (then nothing is saved). Older entries saved as "pending" count as live too.
// The owner can list and remove learned songs at /api/admin/songs?key=...&learned=1.
import { builtInHasTitle, cleanTaggedSong, inBuiltInList, matchSong, titleKeysFor } from './index.js';

const HASH = 'cd:songs:learned';
// After this many disagreeing descriptions the site stops asking the judge to tag the song.
const MAX_DISAGREEMENTS = 3;

const parse = (raw) => { try { return JSON.parse(raw) || []; } catch { return []; } };

// Looks up an answer among learned songs. Returns { song } when an active learned song matches,
// and says whether the judge should still be asked to tag it.
export async function findLearned(store, answer) {
  const keys = titleKeysFor(answer);
  if (!keys.length) return { song: null, askToTag: true };
  // A title the built-in list knows (two songs share it, or the artist didn't match): the judge decides,
  // and nothing is learned for it.
  if (builtInHasTitle(answer)) return { song: null, askToTag: false };
  const rows = (await store.cmd('HMGET', HASH, ...keys)) || [];
  const byTitle = new Map();
  let unsure = false;
  rows.forEach((raw, i) => {
    if (!raw) return;
    const list = parse(raw);
    const active = list.filter((s) => s.status === 'active' || s.status === 'pending');
    if (list.some((s) => s.status === 'unsure')) unsure = true;
    if (active.length) byTitle.set(keys[i], active);
  });
  const song = byTitle.size ? matchSong(answer, byTitle) : null;
  return { song, askToTag: !song && !unsure };
}

function agrees(a, b) {
  return a.decade === b.decade
    && a.energy === b.energy
    && a.joke === b.joke
    && a.genres.some((g) => b.genres.includes(g))
    && (!a.tags.length || !b.tags.length || a.tags.some((t) => b.tags.includes(t)));
}

// Saves the judge's description of a song. It's live from the first description.
export async function recordLearned(store, raw) {
  const song = cleanTaggedSong(raw);
  if (!song || inBuiltInList(song)) return null;
  const list = parse(await store.cmd('HGET', HASH, song.titleKey));
  const at = list.findIndex((s) => s.artistKey === song.artistKey);
  const now = new Date().toISOString().slice(0, 10);
  let entry;
  if (at < 0) {
    entry = { ...song, status: 'active', seen: 1, disagreements: 0, first: now, activated: now };
    list.push(entry);
  } else {
    const old = list[at];
    if (old.status === 'active' || old.status === 'unsure') return old;
    if (agrees(old, song)) {
      entry = {
        ...old,
        year: Math.min(old.year, song.year),
        genres: old.genres.filter((g) => song.genres.includes(g)),
        tags: old.tags.filter((t) => song.tags.includes(t)),
        fav: old.fav && song.fav,
        explicit: old.explicit || song.explicit,
        status: 'active',
        seen: old.seen + 1,
        activated: now,
      };
    } else {
      const disagreements = (old.disagreements || 0) + 1;
      entry = { ...song, status: disagreements >= MAX_DISAGREEMENTS ? 'unsure' : 'pending', seen: old.seen + 1, disagreements, first: old.first };
    }
    list[at] = entry;
  }
  await store.cmd('HSET', HASH, song.titleKey, JSON.stringify(list.slice(-8)));
  return entry;
}

// Newest first. With since (YYYY-MM-DD), only songs first learned on or after that day.
export async function listLearned(store, since = '') {
  const flat = ((await store.cmd('HGETALL', HASH)) || []);
  const songs = [];
  for (let i = 0; i + 1 < flat.length; i += 2) {
    for (const s of parse(flat[i + 1])) {
      songs.push({
        id: `${s.titleKey}|${s.artistKey}`, status: s.status, song: `${s.title} - ${s.artist}`, year: s.year,
        genres: s.genres, energy: s.energy, tags: s.tags, famous: s.fav, explicit: s.explicit, joke: s.joke, seen: s.seen,
        learned: s.first || '',
      });
    }
  }
  const shown = since ? songs.filter((s) => s.learned >= since) : songs;
  shown.sort((a, b) => b.learned.localeCompare(a.learned) || a.song.localeCompare(b.song));
  return { total: songs.length, shown: shown.length, active: songs.filter((s) => s.status === 'active').length, pending: songs.filter((s) => s.status === 'pending').length, songs: shown };
}

export async function forgetLearned(store, id) {
  const [titleKey, artistKey] = String(id).split('|');
  if (!titleKey) return 0;
  const list = parse(await store.cmd('HGET', HASH, titleKey));
  const kept = list.filter((s) => s.artistKey !== artistKey);
  if (kept.length === list.length) return 0;
  if (kept.length) await store.cmd('HSET', HASH, titleKey, JSON.stringify(kept));
  else await store.cmd('HDEL', HASH, titleKey);
  return list.length - kept.length;
}
