// Previews: with the admin key, the site owner can play an upcoming night before it goes live.
// /?practice&preview=YYYY-MM-DD&key=ADMIN_SECRET loads that night in practice mode. Nothing is counted.
import { addDays, isDateString } from './dates.js';
import { safeEqual } from './http.js';

const MAX_DAYS_AHEAD = 14;

// True when the key is right and the date is from today up to two weeks ahead.
export function canPreview(cfg, today, date, key) {
  if (!cfg.adminSecret || !key || !isDateString(date)) return false;
  if (!safeEqual(String(key), cfg.adminSecret)) return false;
  return date >= today && date <= addDays(today, MAX_DAYS_AHEAD);
}
