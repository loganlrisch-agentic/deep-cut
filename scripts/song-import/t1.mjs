import fs from 'node:fs';
import { artistKey, firstArtist } from './lib.mjs';
const rows = JSON.parse(fs.readFileSync((process.env.SONG_DATA || new URL('./data/', import.meta.url).pathname) + 'dbrows.json', 'utf8'));
const OPP = { happy: ['sad', 'dark', 'spooky', 'angry'], party: ['sad', 'slowdance'], hype: ['slowdance', 'chill', 'sad'], slowdance: ['hype', 'angry', 'party'], romantic: ['angry', 'spooky', 'funny'], chill: ['hype', 'angry', 'party'], sad: ['party', 'happy', 'hype'], dark: ['happy'] };
const byArtist = new Map(); for (const r of rows) { const k = artistKey(firstArtist(r.artist)); if (!byArtist.has(k)) byArtist.set(k, []); byArtist.get(k).push(r); }
const rep = (name, tag, pred) => { const s = rows.filter(pred); const has = s.filter((r) => r.tags.includes(tag)).length; const contra = s.filter((r) => (OPP[tag] || []).some((o) => r.tags.includes(o))).length; console.log(name.padEnd(52), String(s.length).padStart(5), 'has tag', (has / s.length * 100).toFixed(0) + '%', 'contradicted', (contra / s.length * 100).toFixed(1) + '%'); };
const E = (r) => r.ev;
const ok = (r) => r.ev.energy != null && r.ev.valence != null;
rep('party: dance>=.7 energy>=.7 val>=.6', 'party', (r) => ok(r) && E(r).dance >= 0.7 && E(r).energy >= 0.7 && E(r).valence >= 0.6);
rep('party: dance>=.75 energy>=.75 val>=.7', 'party', (r) => ok(r) && E(r).dance >= 0.75 && E(r).energy >= 0.75 && E(r).valence >= 0.7);
rep('happy: valence>=.85', 'happy', (r) => ok(r) && E(r).valence >= 0.85);
rep('happy: valence>=.9 energy>=.6', 'happy', (r) => ok(r) && E(r).valence >= 0.9 && E(r).energy >= 0.6);
rep('sad: val<=.25 energy<=.45', 'sad', (r) => ok(r) && E(r).valence <= 0.25 && E(r).energy <= 0.45);
rep('sad: val<=.2 energy<=.4 acoustic>=.5', 'sad', (r) => ok(r) && E(r).valence <= 0.2 && E(r).energy <= 0.4 && E(r).acoustic >= 0.5);
rep('chill: energy<=.4 acoustic>=.5', 'chill', (r) => ok(r) && E(r).energy <= 0.4 && E(r).acoustic >= 0.5);
rep('hype: energy>=.92', 'hype', (r) => ok(r) && E(r).energy >= 0.92);
rep('slowdance: energy<=.4 tempo<=90 val<=.4', 'slowdance', (r) => ok(r) && E(r).energy <= 0.4 && E(r).tempo <= 90 && E(r).valence <= 0.4);
const prof = (r, t, share) => { const o = (byArtist.get(artistKey(firstArtist(r.artist))) || []).filter((x) => x !== r); return o.length >= 4 && o.filter((x) => x.tags.includes(t)).length / o.length >= share; };
for (const t of ['party', 'romantic', 'sad', 'hype', 'chill', 'singalong', 'happy', 'dark', 'angry', 'nostalgic', 'sexy', 'night', 'money', 'cowboy', 'summer', 'epic', 'funny']) rep(`profile ${t} (>=60% of artist's other songs)`, t, (r) => prof(r, t, 0.6));
const kw = { summer: /\bsummer|sunshine|beach\b/i, winter: /\bwinter|snow\b/i, fire: /\bfire|flame|burn(ing|in)?\b/i, water: /\brain|ocean|river|sea\b|water|wave/i, space: /\bmoon|stars?\b|space|rocket|galaxy|planet/i, night: /\bnight|midnight|tonight/i, money: /\bmoney|cash|rich|dollar|millionaire/i, cowboy: /cowboy|rodeo|cowgirl/i, city: /\bcity\b|new york|l\.a\.|chicago|hollywood|vegas/i, tropical: /island|tropical|aloha|margarita|coconut/i, romantic: /\blove\b/i, sad: /\bcry(ing|in)?\b|tears|heartbreak|lonely|goodbye/i, party: /\bparty\b|dance|dancing/i };
for (const [t, re] of Object.entries(kw)) rep(`title keyword → ${t}`, t, (r) => re.test(r.title));
// explicit
const ex = rows.filter((r) => r.ev.explicit != null); const tp = ex.filter((r) => r.ev.explicit && r.explicit).length;
console.log('explicit: spotify says explicit', ex.filter((r) => r.ev.explicit).length, 'of which db explicit', tp, '| db explicit', ex.filter((r) => r.explicit).length, '| spotify clean but db explicit', ex.filter((r) => !r.ev.explicit && r.explicit).length);
