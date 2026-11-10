// Private song tools for the owner.
//   GET /api/admin/songs?key=ADMIN_SECRET             every song players have named (from the verdict cache, which
//                                                      keeps about 8 days) and every song the daily games have used
//   GET /api/admin/songs?key=ADMIN_SECRET&judged=1    every song the judge has scored (kept for good), newest first:
//                                                      what the player typed, what the judge took it to be, how often.
//       add &days=N for only the last N days (&days=1 is today and yesterday)
//   GET /api/admin/songs?key=ADMIN_SECRET&tokens=1    raia tokens per day (judge and writer), last 14 days;
//                                                      add &days=N for more
//   GET /api/admin/songs?key=ADMIN_SECRET&learned=1   songs the judge tagged before tagging was turned off (Nov 9).
//                                                      They're no longer used for scoring; add &days=N as above
//   GET /api/admin/songs?key=ADMIN_SECRET&forget=ID   removes one learned song (IDs are in the learned list)
import { getConfig } from '../../lib/config.js';
import { AppError } from '../../lib/errors.js';
import { getStore } from '../../lib/store.js';
import { addDays, todayIn } from '../../lib/dates.js';
import { fail, json, safeEqual } from '../../lib/http.js';
import { PKEYS } from '../../lib/puzzles/engine.js';
import { forgetLearned, listLearned } from '../../lib/songs/learned.js';
import { listJudged } from '../../lib/songs/judged.js';
import { readTokens, readWhy } from '../../lib/usage.js';

const FIRST_DAY = '2026-11-01';

async function scanKeys(store, pattern) {
  const keys = [];
  let cursor = '0';
  for (let i = 0; i < 200; i += 1) {
    const [next, batch] = await store.cmd('SCAN', cursor, 'MATCH', pattern, 'COUNT', 1000);
    keys.push(...batch);
    cursor = String(next);
    if (cursor === '0') break;
  }
  return keys;
}

async function values(store, keys) {
  const out = [];
  for (let i = 0; i < keys.length; i += 200) out.push(...((await store.cmd('MGET', ...keys.slice(i, i + 200))) || []));
  return out;
}

export async function GET(request) {
  try {
    const cfg = getConfig();
    if (!cfg.adminSecret) throw new AppError('admin_secret_missing', 500, 'Set ADMIN_SECRET in Vercel to use this.');
    const url = new URL(request.url);
    if (!safeEqual(url.searchParams.get('key') || '', cfg.adminSecret)) throw new AppError('unauthorized', 401, 'Wrong or missing key.');
    const store = getStore();

    const forget = url.searchParams.get('forget');
    if (forget) return json({ ok: true, removed: await forgetLearned(store, forget) });
    if (url.searchParams.get('tokens')) {
      const days = Math.max(1, Math.min(120, Number(url.searchParams.get('days')) || 14));
      const today = todayIn(cfg.timeZone);
      const list = await readTokens(store, Array.from({ length: days }, (_, i) => addDays(today, -i)));
      // Why the judge was asked each day, and how many picks were scored without it when it would have been.
      for (const d of list) d.judgeReasons = await readWhy(store, d.date);
      const sum = (k) => list.reduce((a, d) => a + d[k], 0);
      return json({ ok: true, days, totals: { judgeCalls: sum('judgeCalls'), judgeTokens: sum('judgeTokens'), writerCalls: sum('writerCalls'), writerTokens: sum('writerTokens'), total: sum('total') }, byDay: list });
    }
    if (url.searchParams.get('judged')) {
      const days = Math.max(0, Math.min(365, Number(url.searchParams.get('days')) || 0));
      const since = days ? addDays(todayIn(cfg.timeZone), -days) : '';
      return json({ ok: true, ...(since ? { since } : {}), ...(await listJudged(store, since)) });
    }
    if (url.searchParams.get('learned')) {
      const days = Math.max(0, Math.min(365, Number(url.searchParams.get('days')) || 0));
      const since = days ? addDays(todayIn(cfg.timeZone), -days) : '';
      return json({ ok: true, ...(since ? { since } : {}), ...(await listLearned(store, since)) });
    }

    // Songs players named in Crowd Control, with how often and how it went.
    const picks = new Map();
    const crowdKeys = await scanKeys(store, 'cd:ccv3:*');
    (await values(store, crowdKeys)).forEach((raw, i) => {
      if (!raw) return;
      let v;
      try { v = JSON.parse(raw); } catch { return; }
      if (!v.canonical) return;
      const p = picks.get(v.canonical) || { song: v.canonical, picks: 0, typed: [], tiers: {} };
      p.picks += 1;
      p.tiers[v.tier] = (p.tiers[v.tier] || 0) + 1;
      const typed = crowdKeys[i].split(':').slice(4).join(':');
      if (p.typed.length < 5 && !p.typed.includes(typed)) p.typed.push(typed);
      picks.set(v.canonical, p);
    });

    // Answers in The Original Deep Cut (songs and artists, depending on the prompt).
    const deepCut = new Map();
    const dcKeys = await scanKeys(store, 'cd:v3:*');
    (await values(store, dcKeys)).forEach((raw) => {
      if (!raw) return;
      let v;
      try { v = JSON.parse(raw); } catch { return; }
      const name = v.canonical || v.answer;
      if (!name || v.valid === false) return;
      deepCut.set(name, (deepCut.get(name) || 0) + 1);
    });

    // Songs the daily games used. Rewind and Throwback years are checked against MusicBrainz.
    const used = [];
    const today = todayIn(cfg.timeZone);
    const dates = [];
    for (let d = FIRST_DAY; d <= addDays(today, 1); d = addDays(d, 1)) dates.push(d);
    for (const game of ['rewind', 'throwback', 'lipsync']) {
      const records = await values(store, dates.map((d) => PKEYS.puzzle(game, d)));
      records.forEach((raw, i) => {
        if (!raw) return;
        const { puzzle } = JSON.parse(raw);
        if (game === 'lipsync') {
          for (const r of puzzle.rounds || []) {
            if (r.kind !== 'song') continue;
            for (const s of r.real || []) used.push({ game, date: dates[i], title: s.name, artist: s.artist });
          }
        } else {
          for (const s of puzzle.songs || []) used.push({ game, date: dates[i], title: s.title, artist: s.artist, year: s.year, checked: Boolean(s.checked) });
        }
      });
    }

    return json({
      ok: true,
      note: 'Crowd Control picks come from cached verdicts, which expire after about 8 days.',
      crowdPicks: [...picks.values()].sort((a, b) => b.picks - a.picks),
      deepCutAnswers: [...deepCut.entries()].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n),
      gameSongs: used,
    });
  } catch (e) {
    return fail(e);
  }
}
