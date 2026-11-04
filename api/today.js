// GET /api/today: today's 5 prompts (Eastern time), the tiers, and when the next game starts.
import { getConfig } from '../lib/config.js';
import { getStore } from '../lib/store.js';
import { generateWithRaia, getGame, KEYS, saveGame } from '../lib/games.js';
import { AppError } from '../lib/errors.js';
import { gameNumber, nextResetIso, todayIn } from '../lib/dates.js';
import { MAX_SCORE, SECONDS_PER_PROMPT, TIERS, TRACK_CODES } from '../lib/game-rules.js';
import { fail, json } from '../lib/http.js';

export async function GET() {
  try {
    const cfg = getConfig();
    const store = getStore();
    const date = todayIn(cfg.timeZone);
    let game = await getGame(store, date);
    if (!game && cfg.autoGenerate) game = await makeTodaysGame(store, date);
    const base = {
      date,
      timeZone: cfg.timeZone,
      nextResetAt: nextResetIso(cfg.timeZone),
      serverNow: new Date().toISOString(),
      tiers: TIERS.map(({ id, name, points, emoji, blurb }) => ({ id, name, points, emoji, blurb })),
    };
    if (!game) {
      return json({ ...base, error: 'not_ready', message: "Today's game is being made. This page checks again on its own." }, 404);
    }
    return json(
      {
        ...base,
        number: gameNumber(date, cfg.launchDate),
        secondsPerPrompt: SECONDS_PER_PROMPT,
        maxScore: MAX_SCORE,
        prompts: game.prompts.map((p, i) => ({ code: TRACK_CODES[i], text: p.text })),
      },
      200,
      { 'Cache-Control': 'public, max-age=0, s-maxage=30' },
    );
  } catch (e) {
    return fail(e);
  }
}

// Only one request makes the game; others are told to check back in a few seconds.
async function makeTodaysGame(store, date) {
  const locked = await store.cmd('SET', KEYS.lock(date), '1', 'NX', 'EX', 180);
  if (locked !== 'OK') return null;
  try {
    const parsed = await generateWithRaia(store, date);
    const game = await saveGame(store, date, parsed, 'first-visit');
    await store.cmd('DEL', KEYS.lock(date)).catch(() => {});
    return game;
  } catch (e) {
    if (e instanceof AppError && e.code === 'game_exists') return getGame(store, date);
    // Leave the lock for a minute so a broken setup doesn't call raia on every page load.
    await store.cmd('SET', KEYS.lock(date), '1', 'EX', 60).catch(() => {});
    throw e;
  }
}
