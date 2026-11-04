// Date helpers. A game day runs from midnight to midnight in the game's time zone (Eastern by default).

function partsIn(timeZone, date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(date);
  const o = {};
  for (const p of parts) if (p.type !== 'literal') o[p.type] = Number(p.value);
  if (o.hour === 24) o.hour = 0;
  return o;
}

const pad = (n) => String(n).padStart(2, '0');

export function todayIn(timeZone, now = new Date()) {
  const p = partsIn(timeZone, now);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

export function isDateString(s) {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
}

export function addDays(dateStr, n) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

export function daysBetween(a, b) {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);
}

export function gameNumber(dateStr, launchDate) {
  return Math.max(1, daysBetween(launchDate, dateStr) + 1);
}

// Minutes the zone is ahead of UTC at a given instant (Eastern is -300 or -240).
function offsetMinutes(timeZone, at) {
  const p = partsIn(timeZone, at);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return Math.round((asUtc - at.getTime()) / 60000);
}

// The UTC instant when a date starts in the zone, correct across daylight-saving changes.
export function startOfDayUtcMs(dateStr, timeZone) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const guess = Date.UTC(y, m - 1, d);
  let t = guess - offsetMinutes(timeZone, new Date(guess)) * 60000;
  const second = guess - offsetMinutes(timeZone, new Date(t)) * 60000;
  if (second !== t) t = second;
  return t;
}

export function nextResetIso(timeZone, now = new Date()) {
  return new Date(startOfDayUtcMs(addDays(todayIn(timeZone, now), 1), timeZone)).toISOString();
}
