// POST /api/subscribe  { email, consent: true, playerId?, source? }  adds an email to the list.
// GET  /api/subscribe?key=ADMIN_SECRET  downloads the list as a CSV file (only for you).
import { getConfig } from '../lib/config.js';
import { AppError } from '../lib/errors.js';
import { getStore } from '../lib/store.js';
import { KEYS } from '../lib/games.js';
import { todayIn } from '../lib/dates.js';
import { clientIp, fail, json, readJson, safeEqual } from '../lib/http.js';

const EMAIL = /^[^\s@<>()[\],;:"]+@[^\s@<>()[\],;:"]+\.[^\s@<>()[\],;:"]{2,}$/;

export async function POST(request) {
  try {
    const cfg = getConfig();
    const store = getStore();
    const body = await readJson(request, 2000);
    const email = String(body.email || '').trim().toLowerCase();
    if (email.length > 254 || !EMAIL.test(email)) throw new AppError('bad_email', 400, 'Enter a full email address, like you@example.com.');
    // The form shows the notice next to the button, so pressing Sign up is the agreement.
    if (body.consent !== true) throw new AppError('no_consent', 400, 'Sign-up needs agreement to receive emails.');

    // Stops one connection from flooding the list. A classroom on one Wi-Fi still fits.
    const ipKey = KEYS.signupIp(todayIn(cfg.timeZone), clientIp(request));
    const [n] = await store.pipeline([['INCR', ipKey], ['EXPIRE', ipKey, 172800]]);
    if (n > 200) throw new AppError('rate_limited', 429, 'Too many sign-ups from this connection today. Try again tomorrow.');

    const record = {
      at: new Date().toISOString(),
      source: String(body.source || 'site').replace(/[^a-z0-9-]/gi, '').slice(0, 30),
      // The exact wording the person agreed to, so the list shows what each sign-up covers.
      consent: 'By signing up, you agree to receive emails from Deep Cut Daily and raia. Unsubscribe anytime.',
    };
    const added = await store.cmd('HSETNX', KEYS.emails(), email, JSON.stringify(record));
    return json({ ok: true, alreadySubscribed: added === 0 });
  } catch (e) {
    return fail(e);
  }
}

const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

export async function GET(request) {
  try {
    const cfg = getConfig();
    if (!cfg.adminSecret) throw new AppError('admin_secret_missing', 500, 'Set ADMIN_SECRET in Vercel to download the email list.');
    const key = new URL(request.url).searchParams.get('key') || '';
    if (!safeEqual(key, cfg.adminSecret)) throw new AppError('unauthorized', 401, 'Wrong or missing key.');
    const flat = (await getStore().cmd('HGETALL', KEYS.emails())) || [];
    const rows = [['email', 'signed_up_at', 'source', 'consent']];
    for (let i = 0; i + 1 < flat.length; i += 2) {
      let r = {};
      try { r = JSON.parse(flat[i + 1]); } catch { /* keep the email even if its details are damaged */ }
      rows.push([flat[i], r.at, r.source, r.consent]);
    }
    const csv = rows.map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
    return new Response(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="deep-cut-emails-${todayIn(cfg.timeZone)}.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (e) {
    return fail(e);
  }
}
