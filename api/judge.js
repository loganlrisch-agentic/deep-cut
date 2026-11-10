// POST /api/judge  { date, index, answer, practice? }            Deep Cut answers
// POST /api/judge  { game: 'crowd', date, index, answer }        Crowd Control song picks
// Checks the verdict cache first. Only a new answer is sent to raia.
import { createHash } from 'node:crypto';
import { getConfig } from '../lib/config.js';
import { AppError } from '../lib/errors.js';
import { getStore } from '../lib/store.js';
import { getGame, KEYS, VERDICT_TTL_SECONDS } from '../lib/games.js';
import { addDays, todayIn } from '../lib/dates.js';
import { canPreview } from '../lib/preview.js';
import { askRaia } from '../lib/raia.js';
import {
  PROMPTS_PER_DAY,
  buildJudgePrompt,
  makeVerdict,
  normalizeAnswer,
  parseVerdict,
  sanitizeAnswer,
} from '../lib/game-rules.js';
import { clientIp, fail, json, readJson } from '../lib/http.js';
import { taskRules } from '../lib/task-rules.js';
import { extractJson } from '../lib/game-rules.js';
import { getPuzzle } from '../lib/puzzles/engine.js';
import { findSong, looksLikeJunk, profileSong, songKey, songsByArtist, songsTitled, artistKey } from '../lib/songs/index.js';
import { findRecording, recordingsTitled } from '../lib/musicbrainz.js';
import { logJudged } from '../lib/songs/judged.js';
import { recordTokens } from '../lib/usage.js';
import { buildCrowdJudgePrompt, crowdVerdict, judgedReaction, localCrowdVerdict, parseCrowdVerdict, REQUESTS_PER_NIGHT, ENCORE } from '../lib/puzzles/crowd.js';

async function judgeWithRaia(promptText, answer) {
  const prompt = buildJudgePrompt(promptText, answer, taskRules('judge'));
  const first = await askRaia(prompt);
  try {
    return parseVerdict(first.text, answer);
  } catch {
    // One retry with a reminder when the reply wasn't clean JSON.
    const second = await askRaia(`${prompt}\nReply with the JSON object only.`);
    try {
      return parseVerdict(second.text, answer);
    } catch {
      throw new AppError('judge_unreadable', 502, "The judge's reply couldn't be read. Try again.");
    }
  }
}

// Saves a value only if nothing is there yet; otherwise returns what is already saved.
async function setOnce(store, key, verdict) {
  const ok = await store.cmd('SET', key, JSON.stringify(verdict), 'NX', 'EX', VERDICT_TTL_SECONDS);
  if (ok === 'OK') return verdict;
  const existing = await store.cmd('GET', key);
  return existing ? JSON.parse(existing) : verdict;
}

// Cost protection shared by both games: new answers per connection, and raia calls per day.
async function spendJudgeCall(store, cfg, request, date) {
  const windowId = Math.floor(Date.now() / 600000);
  const [hits] = await store.pipeline([
    ['INCR', KEYS.rate(clientIp(request), windowId)],
    ['EXPIRE', KEYS.rate(clientIp(request), windowId), 660],
  ]);
  if (hits > cfg.judgePerIpLimit) {
    throw new AppError('rate_limited', 429, 'Too many new answers from this connection. Wait a few minutes and try again.');
  }
  const [used] = await store.pipeline([['INCR', KEYS.cap(date)], ['EXPIRE', KEYS.cap(date), 172800]]);
  if (used > cfg.judgeDailyCap) throw new AppError('judge_busy', 503, 'The judge has reached its limit for today. Try again tomorrow.');
}

// Bump this to drop saved verdicts on hand-written nights after a scoring change (v2: FE!N became an anthem; v3: newer songs the judge doesn't know).
const SPECIAL_SCORING = 'v4';

const RANK = { FLOOR_FILLER: 6, CROWD_PLEASER: 5, SOLID_PICK: 4, MIXED_REACTION: 3, CLEARED_THE_FLOOR: 2, TRAINWRECK: 1, RIOT: 0 };

// The player typed only an artist ("Prospa"): score their song that fits the request best, famous songs
// first on a tie. This is what the judge was told to do, without the call.
function artistOnly(req, answer, encore) {
  if (/\s+(?:by|-|–|—)\s+/i.test(answer)) return null;
  const list = songsByArtist(answer);
  if (!list.length) return null;
  let best = null;
  for (const s of list.slice(0, 120)) {
    const v = localCrowdVerdict(req, answer, { encore, song: s });
    if (!v) continue;
    const score = RANK[v.verdict.tier] * 2 + (s.fav ? 1 : 0);
    if (!best || score > best.score) best = { ...v, score };
  }
  return best && { verdict: best.verdict, song: best.song, why: `only the artist was typed; ${best.why}` };
}

// A song the list doesn't have, by an artist it knows ("Body Heat by Prospa"). MusicBrainz must confirm the
// recording exists (so "asdf by Taylor Swift" still goes to the judge), and it's scored from the artist's
// usual sound and the song's real year. With no artist typed, it's used only when exactly one artist the
// list knows has a recording with that title. It's never famous, so a want-based request tops out at CROWD_PLEASER.
const MB_WAIT_MS = 3500;
const inTime = (p) => Promise.race([p, new Promise((r) => setTimeout(() => r(undefined), MB_WAIT_MS))]);
async function profiledSong(req, answer, encore) {
  const scored = (s) => {
    const v = localCrowdVerdict(req, answer, { encore, song: s });
    if (!v) return null;
    return { ...v, why: `not in the list; scored from ${s.artist}'s usual sound (MusicBrainz year ${s.year})` };
  };
  const by = String(answer).split(/\s+by\s+/i);
  const dash = String(answer).split(/\s+[-–—]\s+/);
  const pairs = by.length === 2 ? [by] : dash.length === 2 ? [dash, [dash[1], dash[0]]] : [];
  try {
    for (const [title, artist] of pairs) {
      if (songsByArtist(artist).length < 2 || songKey(title).length < 2 || songsTitled(title).length) continue;
      const rec = await inTime(findRecording(title.trim(), artist.trim()));
      if (rec === undefined) return null;
      const s = rec && profileSong(rec.title, artist, rec.year);
      if (s) return scored(s);
    }
    if (!pairs.length && songKey(answer).length >= 2 && songKey(answer).split(' ').length <= 8) {
      const recs = await inTime(recordingsTitled(answer.trim()));
      if (!recs) return null;
      const known = new Map();
      for (const r of recs) {
        for (const a of r.artists) {
          if (songsByArtist(a).length < 2) continue;
          const k = artistKey(a);
          const prev = known.get(k);
          if (!prev || (r.year && (!prev.year || r.year < prev.year))) known.set(k, { name: a, year: r.year, title: r.title });
        }
      }
      if (known.size === 1) {
        const [{ name, year, title }] = known.values();
        const s = profileSong(title, name, year);
        if (s) return scored(s);
      }
    }
  } catch {
    return null; // MusicBrainz unreachable: the judge decides
  }
  return null;
}

async function judgeCrowd(store, cfg, request, body, date) {
  const index = Number(body.index);
  // Index REQUESTS_PER_NIGHT is the encore.
  if (!Number.isInteger(index) || index < 0 || index > REQUESTS_PER_NIGHT) {
    throw new AppError('bad_index', 400, `index must be a whole number from 0 to ${REQUESTS_PER_NIGHT}.`);
  }
  const answer = sanitizeAnswer(body.answer);
  const norm = normalizeAnswer(answer);
  if (!norm) return json({ ...crowdVerdict('CLEARED_THE_FLOOR', '', answer ? "That doesn't look like a song." : 'Dead air. The crowd wanders to the bar.'), cached: true });

  const record = await getPuzzle(store, 'crowd', date);
  const req = index === REQUESTS_PER_NIGHT ? record?.puzzle && (record.puzzle.encore || ENCORE) : record?.puzzle?.requests?.[index];
  if (!req) throw new AppError('not_ready', 404, "Tonight's requests aren't available.");
  // A hand-written night can be edited after people try it (in a preview, say), so its saved verdicts are
  // tied to the request as written: change the request and its old verdicts no longer apply.
  const version = record.source === 'special' ? `.${createHash('sha1').update(`${SPECIAL_SCORING}:${JSON.stringify(req)}`).digest('hex').slice(0, 8)}` : '';
  const key = `cd:ccv2:${date}:${index}${version}:${norm}`;
  const saved = await store.cmd('GET', key);
  if (saved) return json({ ...JSON.parse(saved), cached: true });

  // Picks the song list knows are scored here, with no judge call. Songs the judge sees are only logged
  // (see logJudged), never learned: the owner reviews the log and adds songs to the list by hand.
  const song = findSong(answer);
  let local = song || req?.songs ? localCrowdVerdict(req, answer, { encore: index === REQUESTS_PER_NIGHT, song }) : null;
  // A title shared by several songs ("Free Your Mind": En Vogue, or Prospa & Cloonee): if exactly one of
  // them clearly fits the request, that's the one the player meant, so no judge call is needed.
  if (!local && !song) {
    const tried = songsTitled(answer).map((s) => localCrowdVerdict(req, answer, { encore: index === REQUESTS_PER_NIGHT, song: s })).filter(Boolean);
    const good = tried.filter((t) => RANK[t.verdict.tier] >= 5);
    if (tried.length > 1 && good.length === 1 && tried.every((t) => t === good[0] || RANK[t.verdict.tier] <= 3)) local = { ...good[0], why: `${good[0].why}; the only song with that title that fits` };
  }
  const encore = index === REQUESTS_PER_NIGHT;
  const unknownTitle = !local && !song && !songsTitled(answer).length;
  // A keyboard mash or "idk" isn't a song.
  if (unknownTitle && looksLikeJunk(answer)) local = { verdict: crowdVerdict('CLEARED_THE_FLOOR', '', judgedReaction('CLEARED_THE_FLOOR', req, answer)), why: 'not a song' };
  // Only an artist's name: their song that fits the request best.
  if (!local && unknownTitle) local = artistOnly(req, answer, encore);
  // A real song the list doesn't have yet, by an artist it knows (MusicBrainz confirms it exists).
  if (!local && unknownTitle) local = await profiledSong(req, answer, encore);
  if (local) {
    if (local.song?.profiled) await logJudged(store, date, answer, local.verdict).catch(() => null);
    const logKey = `cd:cclocal:${date}`;
    await store.pipeline([
      ['SET', key, JSON.stringify(local.verdict), 'NX', 'EX', VERDICT_TTL_SECONDS],
      ['LPUSH', logKey, JSON.stringify({ i: index, answer: answer.slice(0, 80), song: local.verdict.canonical, tier: local.verdict.tier, why: local.why, })],
      ['LTRIM', logKey, 0, 999],
      ['EXPIRE', logKey, 60 * 24 * 60 * 60],
    ]);
    return json({ ...local.verdict, cached: false });
  }

  await spendJudgeCall(store, cfg, request, date);
  // When the list knows the song, the judge is told which one it is, so it can't mistake it for another.
  const prompt = buildCrowdJudgePrompt(record.puzzle.event, req, answer, taskRules('crowd-judge'), { known: song });
  let verdict;
  const ask = async (text) => {
    const res = await askRaia(text);
    await recordTokens(store, todayIn(cfg.timeZone), 'judge', res.tokens).catch(() => null);
    return extractJson(res.text);
  };
  try {
    verdict = parseCrowdVerdict(await ask(prompt), answer);
  } catch (e) {
    if (e instanceof AppError) throw e;
    try {
      verdict = parseCrowdVerdict(await ask(`${prompt}\nReply with the JSON object only.`), answer);
    } catch (e2) {
      if (e2 instanceof AppError) throw e2;
      throw new AppError('judge_unreadable', 502, "The judge's reply couldn't be read. Try again.");
    }
  }
  // The judge only picks the tier and names the song; the site writes the reaction.
  verdict.reaction = judgedReaction(verdict.tier, req, answer);
  if (song && verdict.tier !== 'RIOT' && verdict.tier !== 'CLEARED_THE_FLOOR') verdict.canonical = `${song.title} - ${song.artist}`;
  await logJudged(store, date, answer, verdict).catch(() => null);
  const ok = await store.cmd('SET', key, JSON.stringify(verdict), 'NX', 'EX', VERDICT_TTL_SECONDS);
  if (ok !== 'OK') verdict = JSON.parse((await store.cmd('GET', key)) || JSON.stringify(verdict));
  return json({ ...verdict, cached: false });
}

export async function POST(request) {
  try {
    const cfg = getConfig();
    const store = getStore();
    const body = await readJson(request, 4000);

    const today = todayIn(cfg.timeZone);
    const date = String(body.date || '');
    const preview = body.game === 'crowd' && canPreview(cfg, today, date, body.key);
    if (date !== today && date !== addDays(today, -1) && !preview) {
      throw new AppError('wrong_date', 400, "That game has closed. Reload the page for today's prompts.");
    }
    if (body.game === 'crowd') return await judgeCrowd(store, cfg, request, body, date);
    const index = Number(body.index);
    if (!Number.isInteger(index) || index < 0 || index >= PROMPTS_PER_DAY) {
      throw new AppError('bad_index', 400, `index must be a whole number from 0 to ${PROMPTS_PER_DAY - 1}.`);
    }

    const answer = sanitizeAnswer(body.answer);
    const norm = normalizeAnswer(answer);
    if (!norm) {
      const reason = answer ? 'That answer has no letters or numbers.' : 'No answer before time ran out.';
      return json({ ...makeVerdict('NEEDLE_SCRATCH', answer, reason), cached: true, seen: null });
    }

    const game = await getGame(store, date);
    const promptText = game?.prompts?.[index]?.text;
    if (!promptText) throw new AppError('not_ready', 404, "That day's prompts aren't available.");

    let cached = true;
    const saved = await store.cmd('GET', KEYS.verdict(date, index, norm));
    let verdict = saved ? JSON.parse(saved) : null;

    if (!verdict) {
      cached = false;

      await spendJudgeCall(store, cfg, request, date);

      verdict = await judgeWithRaia(promptText, answer);

      // Aliases ("Beatles" and "The Beatles") share one verdict through the canonical name.
      const canonNorm = normalizeAnswer(verdict.canonical) || norm;
      verdict = await setOnce(store, KEYS.canon(date, index, canonNorm), verdict);
      verdict = await setOnce(store, KEYS.verdict(date, index, norm), verdict);
    }

    // Practice rounds (?practice) don't count toward how many players gave each answer.
    if (body.practice === true) return json({ ...verdict, cached, seen: null });

    // How many players gave this answer, for the results screen.
    const countKey = normalizeAnswer(verdict.canonical) || norm;
    const [count, , total] = await store.pipeline([
      ['INCR', KEYS.count(date, index, countKey)],
      ['EXPIRE', KEYS.count(date, index, countKey), VERDICT_TTL_SECONDS],
      ['INCR', KEYS.total(date, index)],
      ['EXPIRE', KEYS.total(date, index), VERDICT_TTL_SECONDS],
    ]);

    return json({ ...verdict, cached, seen: { count, total } });
  } catch (e) {
    return fail(e);
  }
}
