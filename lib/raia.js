import { getConfig } from './config.js';
import { AppError } from './errors.js';

// raia's external API: POST /external/prompts with an Agent-Secret-Key header.
// Response: { status: "pending" | "completed" | "failed", totalTokens, response, error }

// Two agents can share the work: "judge" (RAIA_AGENT_KEY) and "writer" (RAIA_WRITER_KEY).
// With no writer key set, the judge agent does the writing too.
function keyFor(agent) {
  const cfg = getConfig();
  if (agent === 'writer' && cfg.raiaWriterKey) return cfg.raiaWriterKey;
  return cfg.raiaKey;
}

async function raiaFetch(path, { method = 'POST', body, timeoutMs = 25000, allow404 = false, agent = 'judge' } = {}) {
  const cfg = getConfig();
  const key = keyFor(agent);
  if (!key) {
    throw new AppError('raia_not_configured', 500, 'RAIA_AGENT_KEY is not set. Add your Agent Secret Key in Vercel, then redeploy.');
  }
  let res;
  try {
    res = await fetch(cfg.raiaBase + path, {
      method,
      headers: { 'Content-Type': 'application/json', 'Agent-Secret-Key': key },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (e) {
    if (e?.name === 'TimeoutError') {
      throw new AppError('raia_timeout', 504, `raia did not answer within ${Math.round(timeoutMs / 1000)} seconds.`);
    }
    throw new AppError('raia_unreachable', 502, `Could not reach raia at ${cfg.raiaBase}.`);
  }
  if (allow404 && res.status === 404) return null;
  const data = await res.json().catch(() => null);
  if (res.status === 401 || res.status === 403) {
    const name = agent === 'writer' && cfg.raiaWriterKey ? 'RAIA_WRITER_KEY' : 'RAIA_AGENT_KEY';
    throw new AppError('raia_auth', 502, `raia rejected the Agent Secret Key. Check ${name} and the region in RAIA_API_BASE.`);
  }
  if (res.status === 429) throw new AppError('raia_rate_limited', 503, 'raia is limiting requests right now. Try again in a minute.');
  if (!res.ok || !data) throw new AppError('raia_error', 502, `raia answered HTTP ${res.status}.`);
  return data;
}

function readReply(data) {
  if (data?.status === 'completed' && typeof data.response === 'string' && data.response.trim()) {
    return { text: data.response, tokens: data.totalTokens ?? null };
  }
  if (data?.status === 'failed') {
    throw new AppError('raia_failed', 502, `raia could not answer: ${data.error || 'no reason given'}.`);
  }
  return null;
}

// One prompt, one answer. Used for judging, where speed matters.
export async function askRaia(prompt, { timeoutMs = 25000, agent = 'judge' } = {}) {
  const data = await raiaFetch('/external/prompts', { body: { prompt }, timeoutMs, agent });
  const reply = readReply(data);
  if (!reply) throw new AppError('raia_pending', 504, 'raia had not finished its answer.');
  return reply;
}

// Starts a prompt and polls for the answer. Used for writing a game, which can take longer.
export async function askRaiaAndWait(prompt, { maxWaitMs = 150000, pollMs = 2000, agent = 'judge' } = {}) {
  const started = await raiaFetch('/external/prompts/async', { body: { prompt }, agent });
  const id = started?.promptId;
  if (!id) throw new AppError('raia_error', 502, 'raia did not return a prompt ID.');
  const deadline = Date.now() + maxWaitMs;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, pollMs));
    const data = await raiaFetch(`/external/prompts/${encodeURIComponent(id)}/response-on`, {
      method: 'GET',
      timeoutMs: 20000,
      allow404: true,
      agent,
    });
    const reply = data && readReply(data);
    if (reply) return reply;
  }
  throw new AppError('raia_timeout', 504, 'raia took too long to write the game.');
}
