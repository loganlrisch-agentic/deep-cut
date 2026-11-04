// GET /api/health: shows which settings are present (never their values) and whether games exist.
import { getConfig } from '../lib/config.js';
import { getStore } from '../lib/store.js';
import { KEYS } from '../lib/games.js';
import { addDays, todayIn } from '../lib/dates.js';
import { json } from '../lib/http.js';

export async function GET() {
  const cfg = getConfig();
  const checks = {
    raiaKey: Boolean(cfg.raiaKey),
    writerAgent: cfg.raiaWriterKey ? 'separate agent' : 'same as judge',
    raiaRegion: cfg.raiaBase.includes('api-eu.') ? 'EU' : cfg.raiaBase === 'https://api.raia2.com' ? 'US' : 'custom',
    zapierSecret: Boolean(cfg.zapierSecret),
    cronSecret: Boolean(cfg.cronSecret),
    database: 'missing',
    timeZone: cfg.timeZone,
    today: null,
    tomorrow: null,
  };
  try {
    const store = getStore();
    checks.database = store.kind === 'memory' ? 'memory (local only)' : 'connected';
    const today = todayIn(cfg.timeZone);
    const tomorrow = addDays(today, 1);
    const [a, b, ex] = await store.cmd('MGET', KEYS.game(today), KEYS.game(tomorrow), KEYS.examples(today));
    checks.today = { date: today, ready: Boolean(a), examples: Boolean(ex) };
    checks.tomorrow = { date: tomorrow, ready: Boolean(b) };
  } catch (e) {
    checks.database = `error: ${e.message}`;
  }
  const ok = checks.raiaKey && (checks.database === 'connected' || checks.database.startsWith('memory'));
  return json({ ok, checks }, ok ? 200 : 500);
}
