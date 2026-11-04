// GET /api/cron/generate   (Vercel Cron backup, once a day)
// Vercel sends "Authorization: Bearer <CRON_SECRET>". Makes whichever of today and tomorrow is missing.
import { getConfig } from '../../lib/config.js';
import { AppError } from '../../lib/errors.js';
import { getStore } from '../../lib/store.js';
import { generateWithRaia, KEYS, makeExamples, missingTargetDate, saveGame } from '../../lib/games.js';
import { fail, json, safeEqual } from '../../lib/http.js';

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
    const date = await missingTargetDate(store, cfg.timeZone);
    if (!date) return json({ ok: true, generated: null, message: 'Games for today and tomorrow already exist.' });

    // Vercel can deliver the same cron run twice, so only one run may write a date.
    const locked = await store.cmd('SET', KEYS.lock(date), '1', 'NX', 'EX', 300);
    if (locked !== 'OK') return json({ ok: true, generated: null, message: `Another run is already making ${date}.` });

    try {
      const parsed = await generateWithRaia(store, date);
      const game = await saveGame(store, date, parsed, 'cron');
      // Make the end-of-game examples now too. If this fails, the first player to finish triggers it instead.
      const examples = await makeExamples(store, date, game).then(() => true, () => false);
      return json({ ok: true, generated: date, prompts: game.prompts.map((p) => p.text), examples });
    } catch (e) {
      if (e instanceof AppError && e.code === 'game_exists') {
        return json({ ok: true, generated: null, message: `Another request finished ${date} first.` });
      }
      throw e;
    } finally {
      await store.cmd('DEL', KEYS.lock(date)).catch(() => {});
    }
  } catch (e) {
    return fail(e);
  }
}
