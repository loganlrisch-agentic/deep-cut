// GET /api/zapier/next   (Zapier step 2)
// Header: X-DeepCut-Secret: <ZAPIER_SECRET>
// Returns the date that needs a game and the exact prompt to send raia.
import { getConfig } from '../../lib/config.js';
import { AppError } from '../../lib/errors.js';
import { getStore } from '../../lib/store.js';
import { missingTargetDate, recentPrompts } from '../../lib/games.js';
import { buildGeneratePrompt } from '../../lib/game-rules.js';
import { fail, json, requireZapier } from '../../lib/http.js';
import { taskRules } from '../../lib/task-rules.js';

export async function GET(request) {
  try {
    const cfg = getConfig();
    requireZapier(request, cfg);
    const store = getStore();
    const date = await missingTargetDate(store, cfg.timeZone);
    if (!date) {
      throw new AppError('nothing_to_do', 409, 'Games for today and tomorrow already exist, so there is nothing to make.');
    }
    const recent = await recentPrompts(store, date);
    return json({ date, prompt: buildGeneratePrompt(date, recent, taskRules('generate')) });
  } catch (e) {
    return fail(e);
  }
}
