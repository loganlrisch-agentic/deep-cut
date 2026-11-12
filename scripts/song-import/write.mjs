// Writes data/candidates.json into song files in lib/songs/data/, one per span of decades.
import fs from 'node:fs';
const DATA = process.env.SONG_DATA || new URL('./data/', import.meta.url).pathname;
const OUT = new URL('../../lib/songs/data/', import.meta.url).pathname;
import { songsByArtist } from '../../lib/songs/index.js';
// A title that is also the name of an artist the list knows ("The Prince" by Madness, when players type "Prince"
// to mean any Prince song) would take over artist-only picks, so those are left out.
const all = JSON.parse(fs.readFileSync(DATA + 'candidates.json', 'utf8'));
const c = all.filter((x) => songsByArtist(x.title).filter((s) => !s.imported).length < 2);
console.log('left out (title is a known artist):', all.length - c.length, all.filter((x) => !c.includes(x)).slice(0, 12).map((x) => x.title).join(', '));
const FILES = [['x26_charts_1950s_1970s', 1900, 1979], ['x27_charts_1980s_1990s', 1980, 1999], ['x28_charts_2000s', 2000, 2009], ['x29_charts_2010s_2020s', 2010, 2100]];
const clean = (s) => String(s).replace(/[|`\\]/g, (m) => (m === '|' ? '/' : '')).replace(/\$\{/g, '$ {').replace(/\s+/g, ' ').trim();
const HEAD = (from, to, n) => `// ${n} songs from the Billboard charts and the UK singles chart, ${from}-${to === 2100 ? 'now' : to}, added by scripts/song-import.
// A song is here only when its first chart week and its earliest Spotify release name the same year (first
// chart week from March on). Measured on the hand-checked list: 95.5% exact year, decade right 99.2%.
// Genres: the artist's other songs from around the same time, Billboard's genre charts and Spotify's artist
// genres, which had to agree. Energy from Spotify's numbers; 2 when unsure. Tags only when certain (explicit,
// or a theme the title names). Never fav, so these top out at CROWD_PLEASER. Title|Artist|Year|genres|energy|tags
export default \`
`;
for (const [name, from, to] of FILES) {
  const rows = c.filter((x) => x.year >= from && x.year <= to).sort((a, b) => a.artist.localeCompare(b.artist) || a.year - b.year || a.title.localeCompare(b.title));
  const lines = rows.map((x) => [clean(x.title), clean(x.artist), x.year, x.genres.join(','), x.energy, [...x.tags, ...(x.explicit ? ['explicit'] : [])].join(',')].join('|'));
  fs.writeFileSync(`${OUT}${name}.js`, `${HEAD(from, to, rows.length)}${lines.join('\n')}\n\`;\n`);
  console.log(name, rows.length);
}
