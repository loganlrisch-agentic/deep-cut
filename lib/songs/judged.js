// A permanent log of every song the judge has scored, for the owner to review and add to the song list by hand.
// One entry per typed answer (case and spacing ignored), with the judge's reading of it and how often it came up.
const HASH = 'cd:songs:judged';

const keyFor = (answer) => String(answer).toLowerCase().replace(/\s+/g, ' ').trim().slice(0, 120);

export async function logJudged(store, date, answer, verdict) {
  const field = keyFor(answer);
  if (!field) return;
  const old = JSON.parse((await store.cmd('HGET', HASH, field)) || 'null');
  const entry = {
    answer: String(answer).trim().slice(0, 120),
    judge: verdict.canonical || '',
    tier: verdict.tier,
    first: old?.first || date,
    last: date,
    count: (old?.count || 0) + 1,
  };
  await store.cmd('HSET', HASH, field, JSON.stringify(entry));
}

// Newest first. With since (YYYY-MM-DD), only answers the judge saw on or after that day.
export async function listJudged(store, since = '') {
  const flat = (await store.cmd('HGETALL', HASH)) || [];
  const all = [];
  for (let i = 0; i + 1 < flat.length; i += 2) {
    try { all.push(JSON.parse(flat[i + 1])); } catch { /* skip a bad entry */ }
  }
  const shown = since ? all.filter((s) => s.last >= since) : all;
  shown.sort((a, b) => b.last.localeCompare(a.last) || b.count - a.count || a.answer.localeCompare(b.answer));
  return { total: all.length, shown: shown.length, songs: shown };
}
