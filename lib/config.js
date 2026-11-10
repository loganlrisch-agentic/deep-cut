// Reads settings from environment variables each time, so tests and redeploys pick up changes.

function positiveInt(value, fallback) {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function getConfig() {
  const env = process.env;
  return {
    // raia
    raiaBase: (env.RAIA_API_BASE || 'https://api.raia2.com').replace(/\/+$/, ''),
    raiaKey: env.RAIA_AGENT_KEY || '', // the judge agent (and everything else when no writer key is set)
    raiaWriterKey: env.RAIA_WRITER_KEY || '', // optional second agent that writes the daily prompts and example answers

    // Upstash Redis. The Vercel integration sets KV_REST_API_*; a direct Upstash setup uses UPSTASH_REDIS_REST_*.
    redisUrl: (env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL || '').replace(/\/+$/, ''),
    redisToken: env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN || '',

    // Shared secrets
    adminSecret: env.ADMIN_SECRET || '', // lets you download the email list
    cronSecret: env.CRON_SECRET || '',

    // Game
    timeZone: env.GAME_TIMEZONE || 'America/New_York',
    launchDate: /^\d{4}-\d{2}-\d{2}$/.test(env.GAME_LAUNCH_DATE || '') ? env.GAME_LAUNCH_DATE : '2026-11-10',

    // Cost protection
    // A whole classroom on campus Wi-Fi shares one connection, so these allow for a room full of players.
    judgePerIpLimit: positiveInt(env.JUDGE_PER_IP_LIMIT, 60), // judge calls per connection per 10 minutes
    scoresPerIpLimit: positiveInt(env.SCORES_PER_IP_LIMIT, 300), // finished games counted per connection per day
    // 1,000,000 tokens a month is about 110 judge calls a day, so one busy (or scripted) day can't use up the month.
    // Past the cap, picks the judge would have scored get a flat "the crowd doesn't know it" verdict instead.
    judgeDailyCap: positiveInt(env.JUDGE_DAILY_CAP, 150), // raia judge calls per game day
    // Which Crowd Control picks reach the judge: "real" = only real songs (confirmed by MusicBrainz) the song list
    // can't describe; "all" = also picks MusicBrainz has never heard of; "off" = none, ever.
    judgeMode: ['all', 'real', 'off'].includes(env.JUDGE_MODE) ? env.JUDGE_MODE : 'real',
    // The judge stops for the month once it has used this many tokens (raia caps the agent at 1,000,000 a month). 0 turns this off.
    judgeMonthlyTokens: env.JUDGE_MONTHLY_TOKENS === '0' ? 0 : positiveInt(env.JUDGE_MONTHLY_TOKENS, 900000),

    // Which games the nightly cron makes. Crowd Control is the only game on the site, so the
    // default skips the rest and saves writer tokens. "deepcut" means The Original Deep Cut.
    cronGames: (env.CRON_GAMES || 'crowd').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean),

    // When today's game is missing, the first visitor's request asks raia to make it.
    autoGenerate: env.AUTO_GENERATE !== '0',

    onVercel: Boolean(env.VERCEL),
    allowMemoryStore: env.ALLOW_MEMORY_STORE === '1' || !env.VERCEL,
  };
}
