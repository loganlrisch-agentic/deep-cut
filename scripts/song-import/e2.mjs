import fs from 'node:fs';
import { artistKey, firstArtist } from './lib.mjs';
const rows = JSON.parse(fs.readFileSync((process.env.SONG_DATA || new URL('./data/', import.meta.url).pathname) + 'dbrows.json', 'utf8'));
const byArtist = new Map(); for (const r of rows) { const k = artistKey(firstArtist(r.artist)); if (!byArtist.has(k)) byArtist.set(k, []); byArtist.get(k).push(r); }
const others = (r) => (byArtist.get(artistKey(firstArtist(r.artist))) || []).filter((x) => x !== r);
const med = (r) => { const o = others(r); if (o.length < 3) return null; const e = o.map((x) => x.energy).sort(); return { m: e[Math.floor(e.length / 2)], share: Math.max(...[1, 2, 3].map((v) => e.filter((x) => x === v).length)) / e.length }; };
const feat = (r) => { const e = r.ev; if (e.energy == null || e.dance == null) return null; return 0.5 * e.energy + 0.3 * e.dance + 0.2 * (e.valence ?? 0.5); };
const cls = (v) => (v < 0.48 ? 1 : v >= 0.59 ? 3 : 2);
const report = (name, fn) => { let n = 0, ok = 0, far = 0; const cm = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (const r of rows) { const p = fn(r); if (!p) continue; n += 1; cm[r.energy - 1][p - 1] += 1; if (p === r.energy) ok += 1; if (Math.abs(p - r.energy) === 2) far += 1; } console.log(name.padEnd(44), String(n).padStart(6), 'acc', (ok / n).toFixed(3), 'off by 2', (far / n).toFixed(4), JSON.stringify(cm)); };
report('artist median (3+ others)', (r) => med(r)?.m);
report('artist median, share>=.7', (r) => { const m = med(r); return m && m.share >= 0.7 ? m.m : null; });
report('features', (r) => { const f = feat(r); return f == null ? null : cls(f); });
report('median==features', (r) => { const m = med(r); const f = feat(r); return m && f != null && cls(f) === m.m ? m.m : null; });
report('median==features else 2', (r) => { const m = med(r); const f = feat(r); if (!m || f == null) return null; return cls(f) === m.m ? m.m : 2; });
report('median; no features', (r) => { const m = med(r); const f = feat(r); return m && f == null ? m.m : null; });
report('features strong (>=.7 →3, <.33 →1) else 2', (r) => { const f = feat(r); if (f == null) return null; return f >= 0.7 ? 3 : f < 0.33 ? 1 : 2; });
report('always 3', () => 3); report('always 2', () => 2);
// by genre: how often is db energy 3?
const g = {}; for (const r of rows) for (const x of r.genres) { g[x] = g[x] || [0, 0, 0]; g[x][r.energy - 1] += 1; }
console.log(Object.entries(g).map(([k, v]) => `${k}:${v.map((x) => Math.round(x / (v[0] + v[1] + v[2]) * 100)).join('/')}`).join('  '));
