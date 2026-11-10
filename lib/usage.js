// Token use per day, from the count raia reports with every reply.
// Kept 120 days in hash cd:tokens:{date}: judge / judgeCalls / writer / writerCalls.
const key = (date) => `cd:tokens:${date}`;
const monthKey = (date, agent) => `cd:tokens:month:${String(date).slice(0, 7)}:${agent}`;

// Tokens an agent has used so far in the month of this date.
export async function monthTokens(store, date, agent) {
  return Number(await store.cmd('GET', monthKey(date, agent))) || 0;
}

export async function recordTokens(store, date, agent, tokens) {
  const n = Number(tokens);
  const cmds = [['HINCRBY', key(date), `${agent}Calls`, 1], ['EXPIRE', key(date), 120 * 24 * 60 * 60]];
  if (Number.isFinite(n) && n > 0) cmds.push(['HINCRBY', key(date), agent, Math.round(n)]);
  // A running total for the month, so the judge can be stopped before raia's monthly token cap.
  if (Number.isFinite(n) && n > 0) cmds.push(['INCRBY', monthKey(date, agent), Math.round(n)], ['EXPIRE', monthKey(date, agent), 70 * 24 * 60 * 60]);
  await store.pipeline(cmds);
}

export async function readTokens(store, dates) {
  const out = [];
  for (const date of dates) {
    const flat = (await store.cmd('HGETALL', key(date))) || [];
    const h = {};
    for (let i = 0; i + 1 < flat.length; i += 2) h[flat[i]] = Number(flat[i + 1]) || 0;
    const judge = h.judge || 0, judgeCalls = h.judgeCalls || 0, writer = h.writer || 0, writerCalls = h.writerCalls || 0;
    out.push({ date, judgeCalls, judgeTokens: judge, perJudgeCall: judgeCalls ? Math.round(judge / judgeCalls) : 0, writerCalls, writerTokens: writer, total: judge + writer });
  }
  return out;
}

// Why the judge was or wasn't asked, counted per day ("judge: real song, artist not in the list": 12).
const whyKey = (date) => `cd:judgewhy:${date}`;
export async function recordWhy(store, date, reason) {
  await store.pipeline([['HINCRBY', whyKey(date), String(reason).slice(0, 80), 1], ['EXPIRE', whyKey(date), 120 * 24 * 60 * 60]]);
}
export async function readWhy(store, date) {
  const flat = (await store.cmd('HGETALL', whyKey(date))) || [];
  const out = {};
  for (let i = 0; i + 1 < flat.length; i += 2) out[flat[i]] = Number(flat[i + 1]) || 0;
  return out;
}
