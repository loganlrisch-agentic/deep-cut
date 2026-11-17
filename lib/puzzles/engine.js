// Shared engine for the daily puzzle games (Crowd Control, Lip Sync, Four on the Floor, Rewind).
// Each game is a small module that says how to ask raia for a puzzle, how to read and check the reply,
// and which scores are possible. This file stores, makes and reuses puzzles for all of them.
import { AppError } from '../errors.js';
import { addDays, todayIn } from '../dates.js';
import { getConfig } from '../config.js';
import { recordTokens } from '../usage.js';
import { extractJson } from '../game-rules.js';
import { askRaiaAndWait } from '../raia.js';
import { taskRules } from '../task-rules.js';
import { GAMES } from './index.js';

export const PKEYS = {
  puzzle: (game, date) => `cd:pz:${game}:${date}`,
  lock: (game, date) => `cd:pzlock:${game}:${date}`,
  venue: (game, date) => `cd:pzvenue:${game}:${date}`, // a room the owner picked for that night
  scores: (game, date) => `cd:pzs:${game}:${date}`,
  allScores: (game) => `cd:pzs:${game}:all`, // every counted score from every night, kept for good
  allSeeded: (game) => `cd:pzs:${game}:all:seeded`,
  player: (game, date, id) => `cd:pzp:${game}:${date}:${id}`,
  scoreIp: (game, date, ip) => `cd:pzi:${game}:${date}:${ip}`,
};

const PUZZLE_TTL = 400 * 24 * 60 * 60; // kept long enough to avoid repeats for a year
const EIGHT_DAYS = 8 * 24 * 60 * 60;

export function gameFor(id) {
  const game = GAMES[id];
  if (!game) throw new AppError('unknown_game', 404, `There's no game called "${id}".`);
  return game;
}

export function puzzleNumber(game, date) {
  const days = Math.round((Date.parse(`${date}T12:00:00Z`) - Date.parse(`${game.launch}T12:00:00Z`)) / 86400000);
  return Math.max(1, days + 1);
}

export async function getPuzzle(store, gameId, date) {
  const raw = await store.cmd('GET', PKEYS.puzzle(gameId, date));
  if (!raw) return null;
  const record = JSON.parse(raw);
  // A hand-written night always plays as it's currently written, even if it was saved before an edit,
  // or the writer made that night before it was hand-written.
  const special = gameFor(gameId).special?.[date];
  if (special) {
    record.puzzle = JSON.parse(JSON.stringify(special));
    record.source = 'special';
  }
  return record;
}

// What each recent puzzle used (answers, songs, group names), so raia can avoid repeats.
export async function recentUsed(store, game, date) {
  const dates = Array.from({ length: game.recentDays }, (_, i) => addDays(date, -(i + 1)));
  const values = (await store.cmd('MGET', ...dates.map((d) => PKEYS.puzzle(game.id, d)))) || [];
  const out = [];
  for (const v of values) {
    if (!v) continue;
    try { out.push(...game.recentOf(JSON.parse(v))); } catch { /* skip a damaged record */ }
  }
  return out;
}

// Asks the writer agent for a puzzle, reads it, runs the game's own checks, and retries with feedback.
export async function makePuzzle(store, gameId, date, { attempts = 3 } = {}) {
  const game = gameFor(gameId);
  // A hand-written night is saved as written, with no writer call.
  const special = game.special && game.special[date];
  if (special) {
    const record = { game: gameId, date, puzzle: JSON.parse(JSON.stringify(special)), source: 'special', createdAt: new Date().toISOString() };
    const ok = await store.cmd('SET', PKEYS.puzzle(gameId, date), JSON.stringify(record), 'NX', 'EX', PUZZLE_TTL);
    return ok === 'OK' ? record : getPuzzle(store, gameId, date);
  }
  const recent = await recentUsed(store, game, date);
  // A room picked with /api/admin/venue first, then one picked in code (the game's "rooms").
  const venue = (await store.cmd('GET', PKEYS.venue(gameId, date))) || game.rooms?.[date] || '';
  let lastError;
  for (let i = 0; i < attempts; i++) {
    let prompt = game.buildPrompt(date, recent, taskRules(game.task), { venue });
    if (lastError) prompt += `\nYour last reply could not be used (${lastError.message}). Fix that and reply with the JSON object only.`;
    try {
      const { text, tokens } = await askRaiaAndWait(prompt, { agent: 'writer', maxWaitMs: 120000 });
      await recordTokens(store, todayIn(getConfig().timeZone), 'writer', tokens).catch(() => null);
      let puzzle = game.parse(extractJson(text), { recent, date, venue });
      if (game.verify) puzzle = await game.verify(puzzle, { date });
      const record = { game: gameId, date, puzzle, createdAt: new Date().toISOString() };
      const ok = await store.cmd('SET', PKEYS.puzzle(gameId, date), JSON.stringify(record), 'NX', 'EX', PUZZLE_TTL);
      if (ok !== 'OK') return getPuzzle(store, gameId, date);
      return record;
    } catch (e) {
      if (e instanceof AppError && e.code.startsWith('raia_')) throw e;
      lastError = e;
    }
  }
  throw new AppError('bad_puzzle', 422, `raia's ${game.name} puzzle didn't pass the checks: ${lastError?.message}`);
}

// Only one request makes a given puzzle; others are told to check back in a few seconds.
export async function makePuzzleOnce(store, gameId, date) {
  const locked = await store.cmd('SET', PKEYS.lock(gameId, date), '1', 'NX', 'EX', 240);
  if (locked !== 'OK') return null;
  try {
    const record = await makePuzzle(store, gameId, date);
    await store.cmd('DEL', PKEYS.lock(gameId, date)).catch(() => {});
    return record;
  } catch (e) {
    // Leave the lock for a minute so a broken setup doesn't call raia on every page load.
    await store.cmd('SET', PKEYS.lock(gameId, date), '1', 'EX', 60).catch(() => {});
    throw e;
  }
}

// A game can change how it scores; scoreKey keeps old and new score spreads apart.
const scoreId = (game) => game.scoreKey || game.id;

export async function recordScore(store, game, date, score, playerId, ip, ipLimit) {
  if (!game.scores.includes(score)) throw new AppError('bad_score', 400, 'That score is not possible in this game.');
  if (!/^[a-z0-9]{8,40}$/i.test(playerId)) throw new AppError('bad_player', 400, 'Missing or invalid playerId.');
  const first = await store.cmd('SET', PKEYS.player(scoreId(game), date, playerId), String(score), 'NX', 'EX', EIGHT_DAYS);
  if (first !== 'OK') return;
  const ipKey = PKEYS.scoreIp(scoreId(game), date, ip);
  const [n] = await store.pipeline([['INCR', ipKey], ['EXPIRE', ipKey, 172800]]);
  if (n > ipLimit) return;
  await seedAllScores(store, game, addDays(date, 1));
  await store.pipeline([
    ['HINCRBY', PKEYS.scores(scoreId(game), date), String(score), 1],
    ['EXPIRE', PKEYS.scores(scoreId(game), date), EIGHT_DAYS],
    ['HINCRBY', PKEYS.allScores(scoreId(game)), String(score), 1],
  ]);
}

// The all-time tally started after launch. The first time it's needed, it adds up the nightly
// tallies that still exist (they're kept 8 days), so plays from before it started still count.
async function seedAllScores(store, game, today) {
  const id = scoreId(game);
  const first = await store.cmd('SET', PKEYS.allSeeded(id), new Date().toISOString(), 'NX');
  if (first !== 'OK') return;
  const from = game.launch && game.launch > addDays(today, -8) ? game.launch : addDays(today, -8);
  const ops = [];
  for (let d = from; d <= today; d = addDays(d, 1)) {
    const flat = (await store.cmd('HGETALL', PKEYS.scores(id, d))) || [];
    for (let i = 0; i + 1 < flat.length; i += 2) {
      const n = Number(flat[i + 1]) || 0;
      if (n > 0) ops.push(['HINCRBY', PKEYS.allScores(id), flat[i], n]);
    }
  }
  if (ops.length) await store.pipeline(ops);
}

// Every counted score from every night: { counts: { "425": 12, ... }, total }.
export async function readAllScores(store, gameId, today) {
  const game = gameFor(gameId);
  await seedAllScores(store, game, today);
  const flat = (await store.cmd('HGETALL', PKEYS.allScores(scoreId(game)))) || [];
  const counts = {};
  let total = 0;
  for (let i = 0; i + 1 < flat.length; i += 2) {
    const n = Number(flat[i + 1]) || 0;
    if (n > 0) { counts[flat[i]] = n; total += n; }
  }
  return { counts, total };
}

export async function readScores(store, gameId, date) {
  const flat = (await store.cmd('HGETALL', PKEYS.scores(scoreId(gameFor(gameId)), date))) || [];
  const counts = {};
  let total = 0;
  for (let i = 0; i + 1 < flat.length; i += 2) {
    const n = Number(flat[i + 1]) || 0;
    counts[flat[i]] = n;
    total += n;
  }
  return { counts, total };
}
