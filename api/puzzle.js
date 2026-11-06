// GET  /api/puzzle?game=lipsync  today's puzzle for one game (made on the first visit if the nightly job missed it)
//      add &date=YYYY-MM-DD&key=ADMIN_SECRET to preview an upcoming night (only for you)
// POST /api/puzzle  { game, date, score, playerId, practice? }   records a finished game once, returns tonight's spread
//                    and the all-time spread (every counted score from every night)
import { getConfig } from '../lib/config.js';
import { AppError } from '../lib/errors.js';
import { getStore } from '../lib/store.js';
import { addDays, nextResetIso, todayIn } from '../lib/dates.js';
import { clientIp, fail, json, readJson } from '../lib/http.js';
import { canPreview } from '../lib/preview.js';
import { gameFor, getPuzzle, makePuzzleOnce, puzzleNumber, readAllScores, readScores, recordScore } from '../lib/puzzles/engine.js';

export async function GET(request) {
  try {
    const cfg = getConfig();
    const store = getStore();
    const url = new URL(request.url);
    const game = gameFor(url.searchParams.get('game') || '');
    const today = todayIn(cfg.timeZone);
    const asked = url.searchParams.get('date') || '';
    const preview = Boolean(asked) && asked !== today;
    if (preview && !canPreview(cfg, today, asked, url.searchParams.get('key'))) {
      throw new AppError('no_preview', 403, 'Previews need the admin key and a date in the next two weeks.');
    }
    const date = preview ? asked : today;
    let record = await getPuzzle(store, game.id, date);
    if (!record && (cfg.autoGenerate || preview)) record = await makePuzzleOnce(store, game.id, date);
    const base = { game: game.id, date, nextResetAt: nextResetIso(cfg.timeZone), serverNow: new Date().toISOString() };
    if (!record) return json({ ...base, error: 'not_ready', message: "Today's puzzle is being made. This page checks again on its own." }, 404);
    return json(
      { ...base, number: puzzleNumber(game, date), puzzle: game.present ? game.present(record.puzzle, date) : record.puzzle },
      200,
      { 'Cache-Control': preview ? 'private, no-store' : 'public, max-age=0, s-maxage=30' },
    );
  } catch (e) {
    return fail(e);
  }
}

export async function POST(request) {
  try {
    const cfg = getConfig();
    const store = getStore();
    const body = await readJson(request, 2000);
    const game = gameFor(String(body.game || ''));
    const today = todayIn(cfg.timeZone);
    const date = String(body.date || '');
    const preview = body.practice === true && canPreview(cfg, today, date, body.key);
    if (date !== today && date !== addDays(today, -1) && !preview) {
      throw new AppError('wrong_date', 400, "That puzzle has closed. Reload the page for today's.");
    }
    if (body.practice !== true) {
      await recordScore(store, game, date, Number(body.score), String(body.playerId || ''), clientIp(request), cfg.scoresPerIpLimit);
    }
    const [scores, allTime] = await Promise.all([readScores(store, game.id, date), readAllScores(store, game.id, today)]);
    return json({ game: game.id, date, scores, allTime });
  } catch (e) {
    return fail(e);
  }
}
