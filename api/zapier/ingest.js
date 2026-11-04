// POST /api/zapier/ingest   (Zapier step 4)
// Header: X-DeepCut-Secret: <ZAPIER_SECRET>
// Body (JSON): { "date": "<date from step 2>", "game": "<raia's reply from step 3>" }
import { getConfig } from '../../lib/config.js';
import { AppError } from '../../lib/errors.js';
import { getStore } from '../../lib/store.js';
import { findRepeats, recentPrompts, saveGame } from '../../lib/games.js';
import { addDays, gameNumber, isDateString, todayIn } from '../../lib/dates.js';
import { parseGame } from '../../lib/game-rules.js';
import { fail, json, readJson, requireZapier } from '../../lib/http.js';

export async function POST(request) {
  try {
    const cfg = getConfig();
    requireZapier(request, cfg);
    const store = getStore();
    const body = await readJson(request, 60000);

    const today = todayIn(cfg.timeZone);
    const tomorrow = addDays(today, 1);
    const date = isDateString(body.date) ? body.date : '';
    if (date !== today && date !== tomorrow) {
      throw new AppError('bad_date', 400, `date must be ${today} or ${tomorrow} (game time zone ${cfg.timeZone}).`);
    }

    let parsed;
    try {
      parsed = parseGame(body.game);
    } catch (e) {
      throw new AppError('bad_game', 422, `raia's reply was not a usable game: ${e.message}`);
    }

    const repeats = findRepeats(parsed.prompts, await recentPrompts(store, date));
    if (repeats.length) {
      throw new AppError('repeat_prompts', 422, `raia repeated recent prompts: ${repeats.join('; ')}`);
    }

    const overwrite = body.overwrite === true || body.overwrite === 'true';
    const game = await saveGame(store, date, parsed, 'zapier', { overwrite });
    return json({ ok: true, date, number: gameNumber(date, cfg.launchDate), prompts: game.prompts.map((p) => p.text) }, 201);
  } catch (e) {
    return fail(e);
  }
}
