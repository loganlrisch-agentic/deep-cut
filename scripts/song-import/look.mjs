import fs from 'node:fs';
const c = JSON.parse(fs.readFileSync('data/candidates.json', 'utf8'));
let seed = 4242; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const line = (x) => `${x.title}|${x.artist}|${x.year}|${x.genres.join(',')}|${x.energy}|${[...x.tags, ...(x.explicit ? ['explicit'] : [])].join(',')}   [${x.tier} ${x.gsrc} ${x.charts.join('+')} hit${x.hit}${x.shared ? ' shared' : ''}]`;
for (const g of ['profile', 'spotify', 'chart', 'rb chart']) { const s = c.filter((x) => x.gsrc === g); console.log(`\n== ${g} (${s.length})`); for (let i = 0; i < 16; i += 1) console.log(line(s[Math.floor(rnd() * s.length)])); }
console.log('\n== top hits'); console.log(c.slice().sort((a, b) => b.hit - a.hit).slice(0, 30).map(line).join('\n'));
const d = {}; c.forEach((x) => { const k = Math.floor(x.year / 10) * 10; d[k] = (d[k] || 0) + 1; }); console.log(d);
const g = {}; c.forEach((x) => x.genres.forEach((y) => { g[y] = (g[y] || 0) + 1; })); console.log(g);
console.log('energy', [1, 2, 3].map((e) => c.filter((x) => x.energy === e).length), 'with tags', c.filter((x) => x.tags.length).length, 'explicit', c.filter((x) => x.explicit).length, 'artist new to list', c.filter((x) => !x.known).length);
