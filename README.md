# Deep Cut

A daily music game. Five prompts, 25 seconds each, and the rarer your right answer, the more it scores.

- **raia** writes each day's prompts and judges new answers.
- **Zapier** runs the nightly Zap that makes tomorrow's game.
- **Vercel** hosts the site and runs the `api/` functions, plus a once-a-day backup scheduler.
- **Upstash Redis** stores each game and every verdict, so a repeated answer never costs a second raia call.

The full step-by-step setup is in the Deep Cut roadmap doc. This file is the quick reference.

## Run it locally

Needs Node.js 20 or newer. There are no packages to install.

```bash
npm test      # 32 checks against a mock raia and an in-memory database
npm run dev   # http://localhost:3000 with the mock raia and in-memory data
npm run raia-check   # sends the real judge and generate messages to your agent, reports seconds and tokens
```

To use your real agent locally, copy `.env.example` to `.env.local` and fill in `RAIA_AGENT_KEY`. Local data resets when the dev server stops.

## Files

| Path | What it does |
| --- | --- |
| `public/index.html` | The game page (HTML, CSS and JavaScript in one file, no build step) |
| `public/about.html` | Scoring and privacy page |
| `api/today.js` | `GET` today's prompts and the scoring tiers |
| `api/judge.js` | `POST {date, index, answer}`: saved verdict first, raia second |
| `api/results.js` | `POST {date, score, playerId, practice?}` after a finished game: records the score once, returns today's score spread and raia's example answers |
| `api/zapier/next.js` | `GET` for Zapier step 2: the date that needs a game and the prompt for raia |
| `api/zapier/ingest.js` | `POST {date, game}` for Zapier step 4: checks and saves raia's game |
| `api/cron/generate.js` | `GET` for the Vercel Cron backup |
| `api/health.js` | `GET` setup check (shows which settings exist, never their values) |
| `lib/` | Shared code: game rules, task-file loader, raia client, database, dates |
| `raia/core-instructions.md` | Paste into the raia agent's Instructions (short, always loaded) |
| `raia/tasks/judge.md` | Judge rules, sent only with judge calls |
| `raia/tasks/generate.md` | Game-writing rules, sent only with generate calls |
| `raia/tasks/examples.md` | Rules for the end-of-game example answers, sent only with examples calls |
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
| `ZAPIER_SECRET` | For Zapier | Sent by Zapier in the `X-DeepCut-Secret` header |
| `CRON_SECRET` | Yes on Vercel | Vercel sends it to the cron job as `Authorization: Bearer ...` |
| `GAME_LAUNCH_DATE` | No | The date of game No. 1 (`YYYY-MM-DD`) |
| `GAME_TIMEZONE` | No | Defaults to `America/New_York` |
| `JUDGE_PER_IP_LIMIT` | No | New answers per connection per 10 minutes (default 60) |
| `JUDGE_DAILY_CAP` | No | raia judge calls per game day (default 2500) |

## raia API calls the site makes

- Judging: `POST https://api.raia2.com/external/prompts` with header `Agent-Secret-Key` and body `{"prompt": "<judge.md>\n\n---\n\nTASK: JUDGE ..."}`. The reply text is in `response`.
- Each call carries only its own task file, so a judge call never pays for the game-writing rules. Edit a task file and redeploy to change the agent's behavior; nothing needs re-pasting into raia.
- Backup game writing: `POST /external/prompts/async`, then `GET /external/prompts/{promptId}/response-on` until `status` is `completed`.
