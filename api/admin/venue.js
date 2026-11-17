// GET /api/admin/venue?key=ADMIN_SECRET&date=YYYY-MM-DD&room=aquarium   (only for you)
// Picks the Crowd Control room for a night. If that night hasn't been written yet, the writer has to
// use the room. If it has been written for a future night, it's rewritten in the new room. Tonight's
// game can't be changed once it exists, because people may already be playing it.
// Leave out "room" to see which room a night has and the list of rooms. Add &log=1 to see which picks
// were scored from the song list without calling the judge.
import { getConfig } from '../../lib/config.js';
import { AppError } from '../../lib/errors.js';
import { getStore } from '../../lib/store.js';
import { addDays, isDateString, todayIn } from '../../lib/dates.js';
import { fail, json, safeEqual } from '../../lib/http.js';
import { gameFor, getPuzzle, makePuzzleOnce, PKEYS } from '../../lib/puzzles/engine.js';
import { SCENES, venueName } from '../../lib/puzzles/crowd.js';

const GAME = 'crowd';
const KEEP = 60 * 24 * 60 * 60;

export async function GET(request) {
  try {
    const cfg = getConfig();
    if (!cfg.adminSecret) throw new AppError('admin_secret_missing', 500, 'Set ADMIN_SECRET in Vercel to pick rooms.');
    const url = new URL(request.url);
    if (!safeEqual(url.searchParams.get('key') || '', cfg.adminSecret)) throw new AppError('unauthorized', 401, 'Wrong or missing key.');

    const today = todayIn(cfg.timeZone);
    const date = url.searchParams.get('date') || today;
    if (!isDateString(date)) throw new AppError('bad_date', 400, 'Use a date like 2026-11-05.');
    if (date < today && url.searchParams.get('room')) throw new AppError('past_date', 400, `${date} has already happened.`);

    const store = getStore();
    const existing = await getPuzzle(store, GAME, date);
    const rawRoom = url.searchParams.get('room');
    // ?log=1 shows the picks the site scored from the song list without the judge, newest first.
    if (url.searchParams.get('log')) {
      const rows = (await store.cmd('LRANGE', `cd:cclocal:${date}`, 0, 199)) || [];
      return json({ ok: true, date, scoredWithoutJudge: rows.length, picks: rows.map((r) => JSON.parse(r)) });
    }
    if (!rawRoom) {
      const picked = await store.cmd('GET', PKEYS.venue(GAME, date));
      return json({
        ok: true, date, room: existing?.puzzle?.scene || null, picked: picked || gameFor(GAME).rooms?.[date] || null, written: Boolean(existing),
        event: existing?.puzzle?.event || null,
        requests: existing ? existing.puzzle.requests.map((r) => `${r.name} (${r.who}): ${r.text}`) : [],
        vip: existing ? existing.puzzle.vip !== undefined : null,
        rooms: SCENES,
      });
    }
    if (gameFor(GAME).special?.[date]) throw new AppError('special_night', 409, `${date} is a hand-written night (see lib/puzzles/special-nights.js), so its room can't be changed here.`);
    const room = venueName(rawRoom);
    if (!room) throw new AppError('bad_room', 400, `There's no room called "${rawRoom}". Rooms: ${SCENES.join(', ')}.`);

    await store.cmd('SET', PKEYS.venue(GAME, date), room, 'EX', KEEP);
    if (existing && existing.puzzle.scene === room) {
      return json({ ok: true, date, room, status: 'already', event: existing.puzzle.event });
    }
    if (existing && date === today) {
      throw new AppError('already_live', 409, `Tonight's game is already up in the ${existing.puzzle.scene} room, so it can't be changed. Pick a future night instead.`);
    }
    if (existing) await store.cmd('DEL', PKEYS.puzzle(GAME, date));
    if (!existing && date > today && date !== addDays(today, 1)) {
      // Nights further out are written when their turn comes; the pick is saved for then.
      return json({ ok: true, date, room, status: 'saved' });
    }
    const record = await makePuzzleOnce(store, GAME, date);
    if (!record) throw new AppError('busy', 409, 'That night is being written right now. Try the link again in a minute.');
    return json({
      ok: true, date, room: record.puzzle.scene, status: existing ? 'rewritten' : 'written', event: record.puzzle.event,
      requests: record.puzzle.requests.map((r) => `${r.name}: ${r.text}`),
    });
  } catch (e) {
    return fail(e);
  }
}

