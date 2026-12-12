# Deep Cut Daily

**Play it at [deepcutdaily.com](https://deepcutdaily.com).**

Crowd Control is a free daily music game. You're the DJ at a different gig every night, and the crowd sends requests that you answer with real songs. Good picks pull people onto the floor, and bad ones (or a troll pick) clear it.

The site launched with five games (Deep Cut, Crowd Control, Rewind, Lip Sync and Throwback). It now runs Crowd Control only. The code for the other puzzle games is still in `lib/puzzles/` and `raia/tasks/`.

Built as the final project for a raia AI-agents course: two raia agents write each day's gig and judge song picks that aren't in the site's own list of about 25,000 songs. As of November 2026, the judge used about 2,000 tokens per judged answer (down from about 22,000), stopped every cheat attempt in testing, and the email list passed 100 sign-ups.

- **raia** runs two agents: the writer makes every game's daily puzzle, and the judge scores Deep Cut answers and Crowd Control song picks.
- **Vercel** hosts the site and runs the `api/` functions, plus a nightly job (about 9 PM Eastern) that makes tomorrow's puzzles. If it ever misses, the first visitor of the day triggers that game's puzzle.
- **Upstash Redis** stores each puzzle, every verdict, the score spreads and the email list, so a repeated answer never costs a second raia call.
- **MusicBrainz** double-checks the release years in Rewind and Throwback and every name in Lip Sync.

## Run it locally

Needs Node.js 20 or newer. There are no packages to install.

```bash
npm test      # 83 checks against a mock raia, a mock MusicBrainz and an in-memory database
npm run dev   # http://localhost:3000 with the mock raia and in-memory data
npm run raia-check   # sends the real judge and generate messages to your agent, reports seconds and tokens
```

To use your real agent locally, copy `.env.example` to `.env.local` and fill in `RAIA_AGENT_KEY`. Local data resets when the dev server stops.

## Files

| Path | What it does |
| --- | --- |
| `public/index.html` | Crowd Control (HTML, CSS and JavaScript, no build step) |
| `public/crowd-control/` | The game's stage, venues (a different one each night) and sound |
| `public/shared.css`, `public/shared.js` | Look, email sign-up, practice mode, share and score bars used by every game |
| `public/about.html` | Scoring and privacy page |
| `api/today.js` | `GET` today's prompts and the scoring tiers |
| `api/judge.js` | `POST {date, index, answer}`: saved verdict first, raia second |
| `api/results.js` | `POST {date, score, playerId, practice?}` after a finished game: records the score once, returns today's score spread and raia's example answers |
| `api/puzzle.js` | `GET ?game=` today's puzzle for Crowd Control, Rewind, Lip Sync or Throwback; `POST` records a finished game |
| `api/subscribe.js` | `POST` adds an email; `GET ?key=ADMIN_SECRET` downloads the list as CSV |
| `lib/puzzles/` | One file per puzzle game, plus the shared engine that makes, checks and stores them |
| `api/cron/generate.js` | `GET` for the Vercel Cron backup |
| `api/health.js` | `GET` setup check (shows which settings exist, never their values) |
| `lib/` | Shared code: game rules, task-file loader, raia client, database, dates |
| `raia/core-instructions.md` | Paste into the raia agent's Instructions (short, always loaded) |
| `raia/tasks/judge.md` | Judge rules, sent only with judge calls |
| `raia/tasks/generate.md` | Game-writing rules, sent only with generate calls |
| `raia/tasks/examples.md` | Rules for the end-of-game example answers, sent only with examples calls |
| `raia/tasks/crowd.md`, `crowd-judge.md` | Crowd Control: writing the gig, judging song picks |
| `raia/tasks/lipsync.md` | Lip Sync: themed rounds of three real names and one fake (all checked against MusicBrainz) |
| `raia/tasks/throwback.md` | Throwback: eight songs from smash hit to deep cut (years checked against MusicBrainz) |
| `raia/tasks/rewind.md` | Rewind: picking five songs and years (checked against MusicBrainz) |
| `raia/writer-instructions.md`, `raia/judge-instructions.md` | Paste into the writer and judge agents' Instructions |
| `raia/test-messages.md` | How to test the agent in Copilot and with `npm run raia-check` |
| `scripts/` | Local dev server, mock raia, tests |
| `vercel.json` | Output folder, function time limits, nightly cron, security headers |

## Settings

| Variable | Required | Notes |
| --- | --- | --- |
| `RAIA_AGENT_KEY` | Yes | Agent Secret Key of the judge agent (from its API Skill) |
| `RAIA_WRITER_KEY` | No | Agent Secret Key of a second agent that writes the daily prompts and example answers. Without it, the judge agent does that too |
| `RAIA_API_BASE` | No | `https://api.raia2.com` (default) or `https://api-eu.raia2.com` |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Yes on Vercel | Added by the Upstash integration. `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` also work |
| `ADMIN_SECRET` | For the email list | Your key for downloading sign-ups at `/api/subscribe?key=...` |
| `CRON_SECRET` | Yes on Vercel | Vercel sends it to the cron job as `Authorization: Bearer ...` |
| `GAME_LAUNCH_DATE` | No | The date of game No. 1 (`YYYY-MM-DD`) |
| `GAME_TIMEZONE` | No | Defaults to `America/New_York` |
| `JUDGE_PER_IP_LIMIT` | No | New answers per connection per 10 minutes (default 60) |
| `JUDGE_DAILY_CAP` | No | raia judge calls per game day (default 150). Past it, picks still score, as songs the crowd doesn't know |
| `JUDGE_MODE` | No | Which Crowd Control picks reach the judge. `real` (default): only real songs, confirmed by MusicBrainz, that the song list can't describe. `all`: also picks MusicBrainz has never heard of. `off`: never |

## raia API calls the site makes

- Judging: `POST https://api.raia2.com/external/prompts` with header `Agent-Secret-Key` and body `{"prompt": "<judge.md>\n\n---\n\nTASK: JUDGE ..."}`. The reply text is in `response`.
- Each call carries only its own task file, so a judge call never pays for the game-writing rules. Edit a task file and redeploy to change the agent's behavior; nothing needs re-pasting into raia.
- Backup game writing: `POST /external/prompts/async`, then `GET /external/prompts/{promptId}/response-on` until `status` is `completed`.
