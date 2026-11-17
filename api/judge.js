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
import { findSong, looksLikeJunk, profileSong, songKey, songsByArtist, songsMatching, artistKey } from '../lib/songs/index.js';
import { findRecording, findRecordingLoose, findRecordingNear, recordingsTitled, useMbCache } from '../lib/musicbrainz.js';
import { logJudged } from '../lib/songs/judged.js';
import { monthTokens, recordTokens, recordWhy } from '../lib/usage.js';
import { buildCrowdJudgePrompt, crowdVerdict, judgedReaction, unknownReaction, localCrowdVerdict, parseCrowdVerdict, tierInText, unlistedTitleVerdict, REQUESTS_PER_NIGHT, ENCORE } from '../lib/puzzles/crowd.js';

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

// The better of two local verdicts: higher tier first, then the famous song.
const fitScore = (v) => RANK[v.verdict.tier] * 2 + (v.song?.fav ? 1 : 0);
const bestFit = (list) => list.reduce((best, v) => (!best || fitScore(v) > fitScore(best) ? v : best), null);

// One saved verdict for every way of typing the same pick: "Levitating by Dua Lipa", "levitating - dua lipa"
// and "Levitating Dua Lipa ft. DaBaby" all share a key, so only the first one can reach the judge.
export const pickKey = (answer) => normalizeAnswer(String(answer).replace(/\s+(?:by|[-–—:|])\s+/gi, ' ').replace(/[([]?\b(?:feat\.?|ft\.?|featuring)\b.*$/i, ' ')) || normalizeAnswer(answer);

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
    const score = fitScore({ ...v, song: s });
    if (!best || score > best.score) best = { ...v, score };
  }
  return best && { verdict: best.verdict, song: best.song, why: `only the artist was typed; ${best.why}` };
}

// A pick the list doesn't have. MusicBrainz says whether it's a real recording, and that decides who scores it:
//   - a real song by an artist the list knows ("Body Heat by Prospa"): scored here from the artist's usual
//     sound and the song's real year. Never famous, so it tops out at CROWD_PLEASER.
//   - a real song by an artist the list doesn't know: the only kind of pick the judge is asked about.
//   - nothing in MusicBrainz ("asdf by Taylor Swift"): not a song, scored here.
// A small typo in the title is forgiven, and so is leaving out "by" ("body heat prospa").
const MB_WAIT_MS = 4500;

// Words at the end (or start) of a pick typed with no "by" that name an artist the list knows.
function artistSplit(answer) {
  const w = songKey(answer).split(' ').filter(Boolean);
  for (let n = Math.min(5, w.length - 1); n >= 1; n -= 1) {
    if (songsByArtist(w.slice(-n).join(' ')).length >= 2) return [w.slice(0, -n).join(' '), w.slice(-n).join(' ')];
    if (songsByArtist(w.slice(0, n).join(' ')).length >= 2) return [w.slice(n).join(' '), w.slice(0, n).join(' ')];
  }
  return null;
}

// Returns { local } (scored here), { real } (a real song the site can't describe), { reached: true }
// (MusicBrainz has no such song) or { reached: false } (MusicBrainz didn't answer in time).
async function lookUp(req, answer, encore) {
  const scored = (s) => {
    const v = localCrowdVerdict(req, answer, { encore, song: s });
    if (!v) return null;
    return { ...v, why: `not in the list; scored from ${s.artist}'s usual sound (MusicBrainz year ${s.year})` };
  };
  const deadline = Date.now() + MB_WAIT_MS;
  const inTime = (p) => Promise.race([p, new Promise((r) => setTimeout(() => r(undefined), Math.max(0, deadline - Date.now())))]);
  const by = String(answer).split(/\s+by\s+/i);
  const dash = String(answer).split(/\s+[-–—]\s+/);
  const typedPairs = by.length === 2 ? [by] : dash.length === 2 ? [dash, [dash[1], dash[0]]] : [];
  const split = typedPairs.length ? null : artistSplit(answer);
  const pairs = split ? [split] : typedPairs;
  let real = null;
  try {
    for (let i = 0; i < pairs.length; i += 1) {
      const [title, artist] = pairs[i].map((x) => x.trim());
      if (songKey(title).length < 2 || !artistKey(artist) || songsMatching(`${title} by ${artist}`).length) continue;
      let rec = await inTime(findRecording(title, artist));
      if (rec === null && i === 0) rec = await inTime(findRecordingNear(title, artist));
      if (rec === undefined) return { reached: false };
      if (!rec) continue;
      const s = songsByArtist(artist).length >= 2 ? profileSong(rec.title, artist, rec.year) : null;
      const v = s && scored(s);
      if (v) return { local: v };
      real = real || { title: rec.title, artist: rec.artist || artist, year: rec.year };
    }
    if (real) return { real };
    if (typedPairs.length) return { reached: true };
    if (songKey(answer).length >= 2 && songKey(answer).split(' ').length <= 8) {
      const recs = await inTime(recordingsTitled(answer.trim()));
      if (recs === undefined) return { reached: false };
      const known = new Map();
      for (const r of recs) {
        for (const a of r.artists) {
          if (songsByArtist(a).length < 2) continue;
          const k = artistKey(a);
          const prev = known.get(k);
          if (!prev || (r.year && (!prev.year || r.year < prev.year))) known.set(k, { name: a, year: r.year, title: r.title });
        }
      }
      // Several artists the list knows have a song with this title: the one that fits the request best.
      const fits = [...known.values()].slice(0, 12).map(({ name, year, title }) => profileSong(title, name, year)).filter(Boolean).map(scored).filter(Boolean);
      if (fits.length) return { local: bestFit(fits) };
      if (recs.length) return { real: { title: recs[0].title, artist: recs[0].artists.join(' & '), year: recs[0].year } };
      const loose = split ? null : await inTime(findRecordingLoose(answer));
      if (loose === undefined) return { reached: false };
      if (loose) {
        const s = songsByArtist(loose.artist).length >= 2 ? profileSong(loose.title, loose.artist, loose.year) : null;
        const v = s && scored(s);
        return v ? { local: v } : { real: loose };
      }
    }
    return { reached: true };
  } catch {
    return { reached: false }; // MusicBrainz unreachable
  }
}

// Who scores a pick the song list couldn't: 'judge', 'not-a-song' (scored here, 0 points) or 'fallback'
// (scored here as a song the crowd doesn't know). JUDGE_MODE: "real" (default) asks the judge only about
// real songs; "all" also sends it picks MusicBrainz has never heard of; "off" never calls it.
export function routePick(mode, { real = false, reached = true, listed = false } = {}) {
  if (listed) return mode === 'off' ? 'fallback' : 'judge';
  if (real) return mode === 'off' ? 'fallback' : 'judge';
  if (!reached) return mode === 'off' ? 'fallback' : 'judge';
  return mode === 'all' ? 'judge' : 'not-a-song';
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
  const keyOf = (text) => `cd:ccv3:${date}:${index}${version}:${pickKey(text)}`;
  const key = keyOf(answer);
  const saved = await store.cmd('GET', key);
  if (saved) return json({ ...JSON.parse(saved), cached: true });

  // Picks the song list knows are scored here, with no judge call. Songs the judge sees are only logged
  // (see logJudged), never learned: the owner reviews the log and adds songs to the list by hand.
  const song = findSong(answer);
  let local = song || req?.songs ? localCrowdVerdict(req, answer, { encore: index === REQUESTS_PER_NIGHT, song }) : null;
  // A title shared by several songs ("Free Your Mind": En Vogue, or Prospa & Cloonee): if exactly one of
  // them clearly fits the request, that's the one the player meant, so no judge call is needed.
  // The player gets the one that fits the request best (the judge's own rule: if torn, the better tier),
  // so a shared title never needs a judge call.
  const sameTitle = song ? [] : songsMatching(answer);
  if (!local && sameTitle.length > 1) {
    const tried = sameTitle.map((s) => localCrowdVerdict(req, answer, { encore: index === REQUESTS_PER_NIGHT, song: s })).filter(Boolean);
    const best = bestFit(tried);
    if (best) local = { ...best, why: `${best.why}; the best fit of ${sameTitle.length} songs with that title` };
  }
  const encore = index === REQUESTS_PER_NIGHT;
  // Nothing in the list under that title, or nothing by the artist the player named.
  const unknownTitle = !local && !song && !sameTitle.length;
  const today = todayIn(cfg.timeZone);
  // A keyboard mash or "idk" isn't a song.
  if (unknownTitle && looksLikeJunk(answer)) local = { verdict: crowdVerdict('CLEARED_THE_FLOOR', '', judgedReaction('CLEARED_THE_FLOOR', req, answer)), why: 'not a song' };
  // Only an artist's name: their song that fits the request best. Not on a title-word request (the Hurricane
  // Party), where naming the song with the word in it is the whole game.
  if (!local && unknownTitle && !req.inTitle) local = artistOnly(req, answer, encore);
  // Everything else is looked up in MusicBrainz (see lookUp).
  let found = { listed: true };
  if (!local && unknownTitle) {
    useMbCache(store);
    found = await lookUp(req, answer, encore);
    if (found.local) local = found.local;
  }
  const route = local ? 'local' : routePick(cfg.judgeMode, { real: Boolean(found.real), reached: found.reached !== false, listed: Boolean(found.listed) });
  if (route === 'not-a-song') local = { verdict: crowdVerdict('CLEARED_THE_FLOOR', '', judgedReaction('CLEARED_THE_FLOOR', req, answer)), why: 'not a song: MusicBrainz has no recording with that title' };
  // A title-word request is scored from the title alone, so a real song the list doesn't know is scored here too.
  // MusicBrainz's full name can still be a song the list knows ("Mr. Blue Sky by ELO" is Electric Light Orchestra's).
  if (!local && req.inTitle && found.real) {
    const known = findSong(`${found.real.title} by ${found.real.artist}`);
    local = (known && localCrowdVerdict(req, answer, { encore, song: known })) || unlistedTitleVerdict(req, found.real, answer);
  }
  const logLocal = (v, why) => {
    const logKey = `cd:cclocal:${date}`;
    return [
      ['LPUSH', logKey, JSON.stringify({ i: index, answer: answer.slice(0, 80), song: v.canonical, tier: v.tier, why })],
      ['LTRIM', logKey, 0, 999],
      ['EXPIRE', logKey, 60 * 24 * 60 * 60],
    ];
  };
  if (local) {
    if (local.song?.profiled || local.unlisted) await logJudged(store, date, answer, local.verdict).catch(() => null);
    await store.pipeline([['SET', key, JSON.stringify(local.verdict), 'NX', 'EX', VERDICT_TTL_SECONDS], ...logLocal(local.verdict, local.why)]);
    if (route === 'not-a-song') await recordWhy(store, today, 'no judge: not a real song').catch(() => null);
    return json({ ...local.verdict, cached: false });
  }

  // What's left for the judge: a real song the site can't describe. The judge is told exactly which song
  // it is (MusicBrainz's title, artist and year, or the list's), so it only has to pick a tier.
  const named = found.real || (song ? { title: song.title, artist: song.artist, year: song.year } : null);
  const canonical = named ? `${named.title} - ${named.artist}` : '';
  const why = found.real ? 'real song, artist not in the list' : song ? 'request has no want' : found.reached === false ? 'MusicBrainz did not answer' : sameTitle.length ? 'shared title, request has no want' : 'not in MusicBrainz';
  // The judge can't be asked (turned off, over a limit, or raia failed): the pick still scores, as a song the
  // crowd doesn't know. A limit keeps that verdict for the night; a raia hiccup doesn't.
  const withoutJudge = async (reason, keep) => {
    const v = crowdVerdict('MIXED_REACTION', canonical || answer, unknownReaction(req, answer));
    await store.pipeline([...(keep ? [['SET', key, JSON.stringify(v), 'NX', 'EX', VERDICT_TTL_SECONDS]] : []), ...logLocal(v, `judge not asked (${reason})`)]);
    await recordWhy(store, today, `no judge: ${reason}`).catch(() => null);
    return json({ ...v, cached: false });
  };
  if (route === 'fallback') return withoutJudge('judge is off', true);
  // Title-word requests never use the judge. What's left is a pick MusicBrainz didn't answer about in time:
  // scored as a song the crowd doesn't know, and not saved, so trying again can look it up.
  if (req.inTitle) return withoutJudge('title-word request, MusicBrainz did not answer', false);
  if (cfg.judgeMonthlyTokens && (await monthTokens(store, today, 'judge').catch(() => 0)) >= cfg.judgeMonthlyTokens) return withoutJudge('monthly token limit', true);
  // Two players naming the same new song at once: the second waits for the first one's verdict.
  if ((await store.cmd('SET', `${key}:lock`, '1', 'NX', 'EX', 30).catch(() => 'OK')) !== 'OK') {
    for (let i = 0; i < 15; i += 1) {
      await new Promise((r) => setTimeout(r, 400));
      const done = await store.cmd('GET', key);
      if (done) return json({ ...JSON.parse(done), cached: true });
    }
  }
  try {
    await spendJudgeCall(store, cfg, request, date);
  } catch (e) {
    if (e instanceof AppError && e.code === 'judge_busy') return withoutJudge('daily call limit', true);
    if (e instanceof AppError && e.code === 'rate_limited') return withoutJudge('too many new songs from one connection', false);
    throw e;
  }
  const pickText = named ? `${canonical}${named.year ? ` (${named.year})` : ''}` : answer;
  const prompt = buildCrowdJudgePrompt(record.puzzle.event, req, pickText, taskRules('crowd-judge'));
  let verdict;
  let raw = '';
  try {
    // 15 seconds at most, so a slow MusicBrainz, a wait for another player and a slow raia still fit in the route's 30.
    const res = await askRaia(prompt, { timeoutMs: 15000 });
    await recordTokens(store, today, 'judge', res.tokens).catch(() => null);
    await recordWhy(store, today, `judge: ${why}`).catch(() => null);
    raw = res.text;
  } catch {
    return withoutJudge('raia did not answer', false);
  }
  try {
    const o = extractJson(raw);
    verdict = parseCrowdVerdict({ t: o.t ?? o.tier, valid: o.valid }, canonical || answer);
  } catch {
    // A reply that isn't clean JSON but names exactly one tier is still an answer. Anything else is scored
    // without the judge: asking again would double the tokens for one pick.
    const tier = tierInText(raw);
    if (!tier) return withoutJudge('reply could not be read', false);
    verdict = crowdVerdict(tier, canonical || answer);
  }
  // The judge only picks the tier; the site names the song and writes the reaction.
  verdict.reaction = judgedReaction(verdict.tier, req, answer);
  await logJudged(store, date, answer, verdict).catch(() => null);
  const ok = await store.cmd('SET', key, JSON.stringify(verdict), 'NX', 'EX', VERDICT_TTL_SECONDS);
  if (ok !== 'OK') verdict = JSON.parse((await store.cmd('GET', key)) || JSON.stringify(verdict));
  // The song's proper name is saved too, so a player who types it properly next is answered from here.
  const properKey = verdict.canonical && verdict.valid ? keyOf(verdict.canonical) : key;
  if (properKey !== key) await store.cmd('SET', properKey, JSON.stringify(verdict), 'NX', 'EX', VERDICT_TTL_SECONDS).catch(() => null);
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
    // The Original Deep Cut is retired unless CRON_GAMES lists it, so its (longer) judge prompt can't be spent on.
    if (!cfg.cronGames.includes('deepcut')) throw new AppError('game_retired', 404, 'That game is no longer running.');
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
