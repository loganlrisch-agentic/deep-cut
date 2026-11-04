import { createHash, timingSafeEqual } from 'node:crypto';
import { AppError } from './errors.js';

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
  });
}

export function fail(err) {
  if (err instanceof AppError) {
    return json({ error: err.code, message: err.message, ...(err.extra || {}) }, err.status);
  }
  console.error(err);
  return json({ error: 'server_error', message: 'Something went wrong on the server. Check the Vercel logs.' }, 500);
}

export async function readJson(request, maxBytes = 20000) {
  const text = await request.text();
  if (text.length > maxBytes) throw new AppError('too_large', 413, 'The request body is too large.');
  if (!text.trim()) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new AppError('bad_json', 400, 'The request body must be JSON.');
  }
}

export function clientIp(request) {
  const h = request.headers;
  const ip = h.get('x-real-ip') || (h.get('x-forwarded-for') || '').split(',')[0];
  return (ip || 'unknown').trim().slice(0, 64);
}

// Compares two secrets without leaking their length or content through timing.
export function safeEqual(a, b) {
  if (!a || !b) return false;
  const hash = (s) => createHash('sha256').update(String(s)).digest();
  return timingSafeEqual(hash(a), hash(b));
}

// Zapier sends the shared secret in this header on both Zapier endpoints.
export function requireZapier(request, cfg) {
  if (!cfg.zapierSecret) {
    throw new AppError('zapier_secret_missing', 500, 'ZAPIER_SECRET is not set. Add it in Vercel, then redeploy.');
  }
  if (!safeEqual(request.headers.get('x-deepcut-secret'), cfg.zapierSecret)) {
    throw new AppError('unauthorized', 401, 'Missing or wrong X-DeepCut-Secret header.');
  }
}
