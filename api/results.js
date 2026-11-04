// POST /api/results  { date, score, playerId, practice? }
// Called when a player finishes. Records their score once (never for practice rounds),
// then returns how everyone scored today and raia's example answers for each prompt.
import { getConfig } from '../lib/config.js';
import { AppError } from '../lib/errors.js';
import { getStore } from '../lib/store.js';
import { getExamples, getGame, KEYS, makeExamples, VERDICT_TTL_SECONDS } from '../lib/games.js';
import { addDays, todayIn } from '../lib/dates.js';
import { POSSIBLE_SCORES } from '../lib/game-rules.js';
import { clientIp, fail, json, readJson } from '../lib/http.js';

const TWO_DAYS = 2 * 24 * 60 * 60;

async function recordScore(store, cfg, request, date, score, playerId) {
  if (!POSSIBLE_SCORES.has(score)) throw new AppError('bad_score', 400, 'That score is not possible in this game.');
  if (!/^[a-z0-9]{8,40}$/i.test(playerId)) throw new AppError('bad_player', 400, 'Missing or invalid playerId.');
  // One score per player per day. Reloading the results screen doesn't count twice.
  const first = await store.cmd('SET', KEYS.player(date, playerId), String(score), 'NX', 'EX', TWO_DAYS);
  if (first !== 'OK') return;
  const ipKey = KEYS.scoreIp(date, clientIp(request));
  const [fromIp] = await store.pipeline([['INCR', ipKey], ['EXPIRE', ipKey, TWO_DAYS]]);
  if (fromIp > cfg.scoresPerIpLimit) return;
  await store.pipeline([
    ['HINCRBY', KEYS.scores(date), String(score), 1],
    ['EXPIRE', KEYS.scores(date), VERDICT_TTL_SECONDS],
  ]);
}

async function readScores(store, date) {
  const flat = (await store.cmd('HGETALL', KEYS.scores(date))) || [];
  const counts = {};
  let total = 0;
  for (let i = 0; i + 1 < flat.length; i += 2) {
    const n = Number(flat[i + 1]) || 0;
    counts[flat[i]] = n;
    total += n;
  }
  return { counts, total };
}

// Returns the day's examples, making them on the first request. Other requests meanwhile get "pending".
async function examplesFor(store, date, game) {
  const saved = await getExamples(store, date);
  if (saved) return { examples: saved, examplesStatus: 'ready' };
  const locked = await store.cmd('SET', KEYS.examplesLock(date), '1', 'NX', 'EX', 150);
  if (locked !== 'OK') return { examples: null, examplesStatus: 'pending' };
  try {
    const examples = await makeExamples(store, date, game);
    await store.cmd('DEL', KEYS.examplesLock(date)).catch(() => {});
    return { examples, examplesStatus: 'ready' };
  } catch (e) {
    // Wait a minute before trying raia again, so a broken setup doesn't call it on every finish.
    await store.cmd('SET', KEYS.examplesLock(date), '1', 'EX', 60).catch(() => {});
    console.error('examples failed:', e?.message);
    return { examples: null, examplesStatus: 'unavailable', examplesError: String(e?.message || 'unknown error').slice(0, 200) };
  }
}

export async function POST(request) {
  try {
    const cfg = getConfig();
    const store = getStore();
    const body = await readJson(request, 2000);

    const today = todayIn(cfg.timeZone);
    const date = String(body.date || '');
    if (date !== today && date !== addDays(today, -1)) {
      throw new AppError('wrong_date', 400, "That game has closed. Reload the page for today's prompts.");
    }
    const game = await getGame(store, date);
    if (!game) throw new AppError('not_ready', 404, "That day's prompts aren't available.");

    const practice = body.practice === true;
    const score = Number(body.score);
    if (!practice) await recordScore(store, cfg, request, date, score, String(body.playerId || ''));

    const [scores, ex] = await Promise.all([readScores(store, date), examplesFor(store, date, game)]);
    return json({ date, scores, ...ex });
  } catch (e) {
    return fail(e);
  }
}
