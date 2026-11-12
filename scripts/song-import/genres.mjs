// Maps Spotify's artist genre names and Billboard chart membership to the game's genre list.
export const NEW_GENRES = ['house', 'techno', 'trance', 'dnb', 'dubstep', 'trap', 'drill', 'reggaeton', 'salsa', 'bachata', 'regionalmexican', 'gospel', 'christian', 'motown', 'doowop', 'swing', 'dancehall', 'ska', 'bluegrass', 'alternative', 'grunge'];
export const PARENT = { house: 'edm', techno: 'edm', trance: 'edm', dnb: 'edm', dubstep: 'edm', trap: 'hiphop', drill: 'hiphop', reggaeton: 'latin', salsa: 'latin', bachata: 'latin', regionalmexican: 'latin', motown: 'soul', doowop: 'oldies', swing: 'jazz', dancehall: 'reggae', bluegrass: 'country', alternative: 'rock', grunge: 'rock' };
const R = [
  // [test, genres...]  first match wins for each raw name
  [/^k-pop|^k-rap|korean pop|k-pop (girl|boy) group/, 'kpop', 'pop'],
  [/reggaeton|trap latino|latin trap|urbano latino|perreo|dembow/, 'latin', 'reggaeton'],
  [/^salsa|salsa (romantica|puertorriquena|colombiana)|timba/, 'latin', 'salsa'],
  [/bachata/, 'latin', 'bachata'],
  [/regional mexican|banda|norteno|ranchera|mariachi|corrido|grupera|sierreno|duranguense|tejano|musica mexicana/, 'latin', 'regionalmexican'],
  [/rock en espanol|latin rock|latin alternative/, 'latin', 'rock'],
  [/latin pop|mexican pop|puerto rican pop|colombian pop|spanish pop|latin arena pop|argentine pop|dominican pop/, 'latin', 'pop'],
  [/latin hip hop/, 'latin', 'hiphop'],
  [/^latin$|^tropical$|merengue|cumbia|vallenato|bolero|latin viral|latin talent|sertanejo|samba|bossa nova|^mpb$|flamenco|latin jazz|cha-cha|mambo/, 'latin'],
  [/afrobeats?$|afropop|afro dancehall|azonto|amapiano|afroswing|nigerian (pop|hip hop)|ghanaian|naija|afro r&b/, 'afrobeats'],
  [/dancehall|soca/, 'reggae', 'dancehall'],
  [/^ska\b|ska (punk|revival)|two tone|2 tone/, 'ska'],
  [/reggae|lovers rock|^dub$|rocksteady/, 'reggae'],
  [/^gospel$|contemporary gospel|traditional gospel|gospel r&b|black gospel|^praise$|gospel rap|gospel soul/, 'gospel'],
  [/\bccm\b|worship|christian (music|rock|pop|alternative rock|hip hop|indie|punk|metal|uplift)/, 'christian'],
  [/show tunes|broadway|west end/, 'musical'],
  [/children'?s? music|kids|nursery|lullab|cartoon/, 'kids'],
  [/classical|orchestra|opera$|romantic era|baroque$|symphon(y|ic)$|classical piano|impressionism/, 'classical'],
  [/drum and bass|^dnb|liquid funk|jungle$|neurofunk/, 'edm', 'dnb'],
  [/dubstep|brostep|riddim/, 'edm', 'dubstep'],
  [/trance/, 'edm', 'trance'],
  [/techno/, 'edm', 'techno'],
  [/tropical house|pop house|pop dance|dance pop|slap house/, 'pop'],
  [/house/, 'edm', 'house'],
  [/^edm$|pop edm|big room|electro$|^electronic$|electronica|eurodance|bubblegum dance|uk dance|^dance$|hi-nrg|big beat|complextro|moombahton|future bass|hardstyle|uk garage|breakbeat|^rave$|electronic trap|bass trap|melbourne bounce|italo dance|freestyle$|german dance|australian dance|belgian edm|dutch edm|swedish edm|canadian electronic|speed garage|bassline|future garage/, 'edm'],
  [/^drill|\bdrill$/, 'hiphop', 'drill'],
  [/trap soul/, 'rnb'],
  [/country rap|redneck/, 'country'],
  [/\btrap\b|trap music/, 'hiphop', 'trap'],
  [/rap rock|rap metal/, 'rock', 'hiphop'],
  [/pop rap|hip pop/, 'hiphop', 'pop'],
  [/hip hop|\brap\b|crunk|g funk|grime|hyphy|boom bap|horrorcore|bounce$|turntablism/, 'hiphop'],
  [/new jack swing|urban contemporary|quiet storm|r&b|rhythm and blues/, 'rnb'],
  [/neo soul/, 'rnb', 'soul'],
  [/^motown$/, 'soul', 'motown'],
  [/soul blues/, 'blues', 'soul'],
  [/\bsoul\b/, 'soul'],
  [/jazz funk/, 'funk', 'jazz'],
  [/funk metal/, 'rock', 'metal'],
  [/funk rock/, 'rock', 'funk'],
  [/funk carioca|baile funk/, 'latin'],
  [/\bfunk\b|^go-go$|minneapolis sound|boogie$/, 'funk'],
  [/disco house/, 'edm', 'house'],
  [/post-disco|disco/, 'disco'],
  [/bluegrass/, 'country', 'bluegrass'],
  [/country rock|southern rock/, 'rock', 'country'],
  [/country pop/, 'country', 'pop'],
  [/country|nashville sound|outlaw|cowboy western|honky tonk|western swing|red dirt/, 'country'],
  [/doo-wop/, 'oldies', 'doowop'],
  [/rockabilly|rock-and-roll|brill building|merseybeat|british invasion|classic girl group|surf music|easy listening|vaudeville|tin pan alley|^exotica/, 'oldies'],
  [/^swing$|big band|jump blues|swing revival|electro swing/, 'jazz', 'swing'],
  [/jazz blues/, 'jazz', 'blues'],
  [/jazz|bebop|^lounge$|torch song/, 'jazz'],
  [/blues[- ]rock|punk blues/, 'rock', 'blues'],
  [/\bblues\b/, 'blues'],
  [/pop emo|^emo$|emo punk|screamo|midwest emo/, 'emo'],
  [/pop punk|skate punk|^punk$|punk rock|hardcore punk|socal pop punk|neon pop punk|celtic punk|ska punk|riot grrrl|oi$|street punk|horror punk/, 'punk'],
  [/glam metal|hair metal/, 'rock'],
  [/metalcore|deathcore|djent|thrash|nwobhm|\bmetal\b/, 'metal', 'rock'],
  [/^grunge$/, 'rock', 'grunge', 'alternative'],
  [/alternative rock|post-grunge|^alt[- ]rock/, 'rock', 'alternative'],
  [/indie rock|garage rock revival/, 'indie', 'rock'],
  [/indie folk|stomp and holler/, 'indie', 'folk'],
  [/indie pop|indie poptimism|bedroom pop|alt z|indietronica|chillwave|dream pop|shoegaze|new rave|alternative dance|dance-punk|chamber pop|lo-fi|\bindie\b/, 'indie'],
  [/folk rock/, 'rock', 'folk'],
  [/folk-pop/, 'folk', 'pop'],
  [/\bfolk\b|americana/, 'folk'],
  [/soft rock|mellow gold|yacht rock|adult standards/, 'pop', 'rock'],
  [/pop rock/, 'rock', 'pop'],
  [/\brock\b|mellow gold|permanent wave|new wave$|zolo|heartland/, 'rock'],
  [/new wave pop|synthpop|new romantic|electropop|europop|bubblegum pop|sunshine pop|\bpop\b|boy band|girl group|talent show/, 'pop'],
];
export function mapRaw(raw) { const g = String(raw).toLowerCase(); for (const [re, ...out] of R) if (re.test(g)) return out; return []; }
// Scores every genre the raw names point at; the more of an artist's names agree, the higher.
export function mapGenres(rawList) {
  const score = new Map();
  for (const raw of rawList) { if (raw === 'NA') continue; mapRaw(raw).forEach((g, i) => score.set(g, (score.get(g) || 0) + (i === 0 ? 1 : 0.6))); }
  return [...score.entries()].sort((a, b) => b[1] - a[1]);
}

// Years a genre existed in. A genre from an artist's whole career that doesn't fit the song's year is dropped
// (Spotify calls the Supremes "disco", but not their 1965 songs).
export const ERA = { disco: [1973, 1986], hiphop: [1979, 2100], trap: [2003, 2100], drill: [2011, 2100], edm: [1980, 2100], house: [1984, 2100], techno: [1985, 2100], trance: [1990, 2100], dnb: [1993, 2100], dubstep: [2006, 2100], reggaeton: [1995, 2100], grunge: [1988, 1998], emo: [1990, 2100], kpop: [1992, 2100], afrobeats: [2008, 2100], dancehall: [1979, 2100], punk: [1974, 2100], metal: [1968, 2100], alternative: [1980, 2100], indie: [1980, 2100], motown: [1959, 1990], doowop: [1950, 1966], swing: [1930, 1960], oldies: [1940, 1972], funk: [1965, 2100], ska: [1960, 2100] };
export const inEra = (g, y) => !ERA[g] || (y >= ERA[g][0] && y <= ERA[g][1]);
