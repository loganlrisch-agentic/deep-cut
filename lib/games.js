import { AppError } from './errors.js';
import { addDays, todayIn } from './dates.js';
import { buildExamplesPrompt, buildGeneratePrompt, findYearPrompts, normalizeAnswer, parseExamples, parseGame } from './game-rules.js';
import { askRaiaAndWait } from './raia.js';
import { taskRules } from './task-rules.js';

// Every key lives under "cd:" so the database can be shared safely.
export const KEYS = {
  game: (date) => `cd:game:${date}`,
  // Bump the version when the judging rules change, so answers are judged again under the new rules.
  verdict: (date, i, norm) => `cd:v3:${date}:${i}:${norm}`,
  canon: (date, i, norm) => `cd:c3:${date}:${i}:${norm}`,
  count: (date, i, norm) => `cd:n:${date}:${i}:${norm}`,
  total: (date, i) => `cd:t:${date}:${i}`,
  rate: (ip, windowId) => `cd:rl:${ip}:${windowId}`,
  cap: (date) => `cd:cap:${date}`,
  lock: (date) => `cd:lock:${date}`,
  // Bumped with the rarity rules so today's examples are made again.
  examples: (date) => `cd:ex2:${date}`,
  examplesLock: (date) => `cd:exlock:${date}`,
  scores: (date) => `cd:scores:${date}`,
  player: (date, id) => `cd:p:${date}:${id}`,
  scoreIp: (date, ip) => `cd:sip:${date}:${ip}`,
  emails: () => 'cd:emails',
  signupIp: (date, ip) => `cd:su:${date}:${ip}`,
};

// Verdicts and answer counts are kept for 8 days, then expire on their own.
export const VERDICT_TTL_SECONDS = 8 * 24 * 60 * 60;

// A warm function reuses a game it read in the last minute, which saves database commands.
const memo = new Map();

export async function getGame(store, date) {
  const hit = memo.get(date);
  if (hit && Date.now() - hit.at < 60000) return hit.game;
  const raw = await store.cmd('GET', KEYS.game(date));
  const game = raw ? JSON.parse(raw) : null;
  if (game) memo.set(date, { game, at: Date.now() });
  return game;
}

export async function saveGame(store, date, parsed, source, { overwrite = false } = {}) {
  const game = { date, prompts: parsed.prompts, source, createdAt: new Date().toISOString() };
  const args = ['SET', KEYS.game(date), JSON.stringify(game)];
  if (!overwrite) args.push('NX');
  const ok = await store.cmd(...args);
  if (ok !== 'OK') throw new AppError('game_exists', 409, `A game for ${date} already exists.`, { date });
  memo.delete(date);
  return game;
}

// Prompt texts from the 45 days before a date, so raia can avoid repeats.
export async function recentPrompts(store, beforeDate, days = 45) {
  const dates = Array.from({ length: days }, (_, i) => addDays(beforeDate, -(i + 1)));
  const values = (await store.cmd('MGET', ...dates.map(KEYS.game))) || [];
  const out = [];
  for (const v of values) {
    if (!v) continue;
    try {
      for (const p of JSON.parse(v).prompts) out.push(p.text);
    } catch {
      // A damaged record is skipped rather than blocking the new game.
    }
  }
  return out;
}

export function findRepeats(prompts, recent) {
  const used = new Set(recent.map(normalizeAnswer));
  return prompts.filter((p) => used.has(normalizeAnswer(p.text))).map((p) => p.text);
}

// The next date that needs a game: today if it is missing, otherwise tomorrow, otherwise none.
export async function missingTargetDate(store, timeZone) {
  const today = todayIn(timeZone);
  const tomorrow = addDays(today, 1);
  const [a, b] = await store.cmd('MGET', KEYS.game(today), KEYS.game(tomorrow));
  if (!a) return today;
  if (!b) return tomorrow;
  return null;
}

// Used by the backup scheduler: the site asks raia for a game directly.
export async function generateWithRaia(store, date) {
  const recent = await recentPrompts(store, date);
  let lastError;
  for (let attempt = 0; attempt < 2; attempt++) {
    let prompt = buildGeneratePrompt(date, recent, taskRules('generate'));
    if (attempt > 0) prompt += `\nYour last reply could not be used (${lastError?.message}). Reply with the JSON object only.`;
    const { text } = await askRaiaAndWait(prompt, { agent: 'writer' });
    try {
      const parsed = parseGame(text);
      const repeats = findRepeats(parsed.prompts, recent);
      if (repeats.length) throw new Error(`it repeated recent prompts: ${repeats.join('; ')}`);
      const years = findYearPrompts(parsed.prompts);
      if (years.length) throw new Error(`use a decade instead of a year in: ${years.join('; ')}`);
      return parsed;
    } catch (e) {
      lastError = e;
    }
  }
  throw new AppError('bad_game', 422, `raia's reply was not a usable game: ${lastError?.message}`);
}

// Example answers for the results screen, made once per day and then reused.
export async function getExamples(store, date) {
  const raw = await store.cmd('GET', KEYS.examples(date));
  return raw ? JSON.parse(raw) : null;
}

export async function makeExamples(store, date, game) {
  let lastError;
  for (let attempt = 0; attempt < 2; attempt++) {
    let prompt = buildExamplesPrompt(game.prompts, taskRules('examples'));
    if (attempt > 0) prompt += `\nYour last reply could not be used (${lastError?.message}). Reply with the JSON object only.`;
    const { text } = await askRaiaAndWait(prompt, { maxWaitMs: 120000, agent: 'writer' });
    try {
      const examples = parseExamples(text);
      await store.cmd('SET', KEYS.examples(date), JSON.stringify(examples), 'EX', VERDICT_TTL_SECONDS);
      return examples;
    } catch (e) {
      lastError = e;
    }
  }
  throw new AppError('bad_examples', 422, `raia's examples could not be read: ${lastError?.message}`);
}
