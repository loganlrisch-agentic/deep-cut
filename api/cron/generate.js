// GET /api/cron/generate   (Vercel Cron, once a day at about 9 PM Eastern)
// Vercel sends "Authorization: Bearer <CRON_SECRET>". For each game in CRON_GAMES (default: just
// Crowd Control, the only game on the site), makes whichever of today and tomorrow is missing.
import { getConfig } from '../../lib/config.js';
import { AppError } from '../../lib/errors.js';
import { getStore } from '../../lib/store.js';
import { generateWithRaia, KEYS, makeExamples, missingTargetDate, saveGame } from '../../lib/games.js';
import { addDays, todayIn } from '../../lib/dates.js';
import { fail, json, safeEqual } from '../../lib/http.js';
import { GAMES } from '../../lib/puzzles/index.js';
import { makePuzzleOnce, PKEYS } from '../../lib/puzzles/engine.js';

async function deepCut(store, cfg) {
  const date = await missingTargetDate(store, cfg.timeZone);
  if (!date) return { generated: null, message: 'Games for today and tomorrow already exist.' };

  // Vercel can deliver the same cron run twice, so only one run may write a date.
  const locked = await store.cmd('SET', KEYS.lock(date), '1', 'NX', 'EX', 300);
  if (locked !== 'OK') return { generated: null, message: `Another run is already making ${date}.` };
  try {
    const parsed = await generateWithRaia(store, date);
    const game = await saveGame(store, date, parsed, 'cron');
    // Make the end-of-game examples now too. If this fails, the first player to finish triggers it instead.
    const examples = await makeExamples(store, date, game).then(() => true, () => false);
    return { generated: date, prompts: game.prompts.map((p) => p.text), examples };
  } catch (e) {
    if (e instanceof AppError && e.code === 'game_exists') return { generated: null, message: `Another request finished ${date} first.` };
    throw e;
  } finally {
    await store.cmd('DEL', KEYS.lock(date)).catch(() => {});
  }
}


async function puzzleGame(store, cfg, id) {
  const today = todayIn(cfg.timeZone);
  const tomorrow = addDays(today, 1);
  const [a, b] = await store.cmd('MGET', PKEYS.puzzle(id, today), PKEYS.puzzle(id, tomorrow));
  const date = !a ? today : !b ? tomorrow : null;
  if (!date) return { generated: null };
  const record = await makePuzzleOnce(store, id, date);
  return record ? { generated: date } : { generated: null, message: `Another run is already making ${date}.` };
}

export async function GET(request) {
  try {
    const cfg = getConfig();
    if (cfg.cronSecret) {
      if (!safeEqual(request.headers.get('authorization'), `Bearer ${cfg.cronSecret}`)) {
        throw new AppError('unauthorized', 401, 'Missing or wrong CRON_SECRET.');
      }
    } else if (cfg.onVercel) {
      throw new AppError('cron_secret_missing', 500, 'Set CRON_SECRET in Vercel so only Vercel Cron can run this.');
    }
    const store = getStore();
    const ids = Object.keys(GAMES).filter((id) => cfg.cronGames.includes(id));
    const withDeepCut = cfg.cronGames.includes('deepcut');
    const [dc, ...rest] = await Promise.allSettled([withDeepCut ? deepCut(store, cfg) : Promise.resolve({}), ...ids.map((id) => puzzleGame(store, cfg, id))]);
    const puzzles = Object.fromEntries(ids.map((id, i) => {
      const r = rest[i];
      return [id, r.status === 'fulfilled' ? r.value : { generated: null, error: r.reason?.message || String(r.reason) }];
    }));
    if (dc.status === 'rejected') throw dc.reason;
    return json({ ok: true, ...dc.value, puzzles });
  } catch (e) {
    return fail(e);
  }
}
