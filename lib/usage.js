// Token use per day, from the count raia reports with every reply.
// Kept 120 days in hash cd:tokens:{date}: judge / judgeCalls / writer / writerCalls.
const key = (date) => `cd:tokens:${date}`;

export async function recordTokens(store, date, agent, tokens) {
  const n = Number(tokens);
  const cmds = [['HINCRBY', key(date), `${agent}Calls`, 1], ['EXPIRE', key(date), 120 * 24 * 60 * 60]];
  if (Number.isFinite(n) && n > 0) cmds.push(['HINCRBY', key(date), agent, Math.round(n)]);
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
