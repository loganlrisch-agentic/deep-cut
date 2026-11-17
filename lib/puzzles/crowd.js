import { cleanWant, findSong, scoreSong, reactionFor, songKey, titleHas, GENRES, TAGS, DECADES } from '../songs/index.js';
import { SPECIAL_NIGHTS } from './special-nights.js';

// Crowd Control: you're the DJ. Five people make requests, you name a song for each, and the judge agent
// scores how well it fits and writes the crowd's reaction.
const clip = (v, n) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '');

export const REQUESTS_PER_NIGHT = 5;
export const SECONDS_PER_REQUEST = 25;

// Crowd reactions, best first. Points always come from here, never from the AI.
export const CROWD_TIERS = [
  { id: 'FLOOR_FILLER', name: 'Floor filler', points: 100, emoji: '🔥', energy: 20 },
  { id: 'CROWD_PLEASER', name: 'Crowd pleaser', points: 75, emoji: '🙌', energy: 12 },
  { id: 'SOLID_PICK', name: 'Solid pick', points: 50, emoji: '👍', energy: 4 },
  { id: 'MIXED_REACTION', name: 'Mixed reaction', points: 25, emoji: '😐', energy: -8 },
  { id: 'CLEARED_THE_FLOOR', name: 'Cleared the floor', points: 0, emoji: '🚪', energy: -20 },
  // A song so bad the whole room runs for the exits, and some come back to throw things at the booth.
  { id: 'TRAINWRECK', name: 'Trainwreck', points: -50, emoji: '😱', energy: -100 },
  // Something truly offensive: the crowd storms the booth, wrecks the gear, and the night ends right there.
  { id: 'RIOT', name: 'Riot', points: -100, emoji: '🚨', energy: -100 },
];
// Picks that end the night. No more requests are played after one of these.
export const NIGHT_ENDERS = ['RIOT'];
export const CROWD_TIER_BY_ID = Object.fromEntries(CROWD_TIERS.map((t) => [t.id, t]));

export function crowdVerdict(tierId, canonical = '', reaction = '') {
  const t = CROWD_TIER_BY_ID[tierId] || CROWD_TIER_BY_ID.CLEARED_THE_FLOOR;
  const bad = ['CLEARED_THE_FLOOR', 'TRAINWRECK', 'RIOT'].includes(t.id);
  // A riot never shows the song or the typed text again.
  return { valid: !bad, tier: t.id, tierName: t.name, points: t.points, canonical: t.id === 'RIOT' ? '' : clip(canonical, 100), reaction: clip(reaction, 160), ...(NIGHT_ENDERS.includes(t.id) ? { endsNight: true } : {}) };
}

// Reads the judge's reply for one pick.
export function parseCrowdVerdict(o, answer = '') {
  // The judge replies {"t": tier, "s": "Title - Artist"}; older replies used "tier" and "canonical".
  if (o && o.t !== undefined && o.tier === undefined) o = { ...o, tier: o.t, canonical: o.s };
  let tier = String(o.tier ?? '').trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (!CROWD_TIER_BY_ID[tier]) {
    const byName = CROWD_TIERS.find((t) => t.name.toUpperCase().replace(/[\s-]+/g, '_') === tier);
    if (!byName) throw new Error(`Unknown tier "${o.tier}"`);
    tier = byName.id;
  }
  if ((o.valid === false || o.valid === 'false') && tier !== 'TRAINWRECK' && tier !== 'RIOT') tier = 'CLEARED_THE_FLOOR';
  return crowdVerdict(tier, tier === 'RIOT' ? '' : clip(o.canonical, 100) || clip(answer, 100), clip(o.reaction || '', 160));
}

// The one tier named in a judge reply that wasn't clean JSON, or '' if it names none or more than one.
export function tierInText(text) {
  const found = new Set(String(text || '').toUpperCase().replace(/[\s-]+/g, '_').match(/FLOOR_FILLER|CROWD_PLEASER|SOLID_PICK|MIXED_REACTION|CLEARED_THE_FLOOR|TRAINWRECK|RIOT/g) || []);
  return found.size === 1 ? [...found][0] : '';
}

// The judge only picks the tier and names the song; the site writes the crowd's reaction (saves judge tokens).
const JUDGED_LINES = {
  RIOT: ['The crowd stormed the booth and the venue pulled the plug.', 'Security is dragging you out. The night is over.', 'The crowd rushed the booth and somebody cut the power.'],
  UNKNOWN: ['Nobody here knows that one. A few people nod along anyway.', '{name} shrugs. That one is new to this crowd.', 'A deep cut. Half the floor keeps dancing, the other half checks their phones.'],
  NOT_A_SONG: ['The crowd stares at the booth in silence. That one isn\'t a song.', '{name} squints at the booth. Was that even a song?', 'Dead air. The floor is confused.'],
};
export function judgedReaction(tier, req, answer) {
  const seed = [...String(answer)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
  const pool = tier === 'RIOT' ? JUDGED_LINES.RIOT : tier === 'CLEARED_THE_FLOOR' ? JUDGED_LINES.NOT_A_SONG : null;
  if (pool) return pool[Math.abs(seed) % pool.length].replace('{name}', req?.name || 'The crowd');
  return reactionFor(tier, req || {}, seed);
}

// The line for a real song scored without the judge (it was off, over a limit, or didn't answer).
export function unknownReaction(req, answer) {
  const seed = [...String(answer)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
  return JUDGED_LINES.UNKNOWN[Math.abs(seed) % JUDGED_LINES.UNKNOWN.length].replace('{name}', req?.name || 'The crowd');
}

// The venues the page knows how to draw. The writer picks one each night.
export const SCENES = ['ballroom', 'backyard', 'rooftop', 'club', 'beach', 'gym', 'barn', 'warehouse', 'pirate', 'house',
  'space', 'haunted', 'aquarium', 'ski', 'desert', 'rink', 'subway', 'arcade', 'volcano', 'block', 'yacht', 'stadium',
  'aero', 'castle', 'swamp',
  // Drawn in public/crowd-control/venues-*.js.
  'drivein', 'casino', 'plane', 'dino', 'santa',
  'laundromat', 'dream', 'courtroom', 'timemachine', 'olympus',
  'tokyo', 'antarctic', 'saloon', 'hotspring', 'lanterns',
  'lighthouse', 'train', 'storm', 'pub', 'marrakech',
  'balloons', 'grandprix', 'observatory', 'vaporwave',
  'moonbase', 'jungle', 'market', 'crystal', 'bangkok', 'bamboo', 'timewarp', 'throne', 'dragon'];
// What the newer venues are, for the writer (their names alone don't say much).
const SCENE_ABOUT = {
  aero: 'a glossy Frutiger Aero dreamworld: bright blue sky, shiny bubbles, green hills and a turquoise lagoon',
  castle: "medieval times, in front of the king's grand castle",
  swamp: 'a Louisiana bayou swamp with alligators all around',
  drivein: 'a 1950s drive-in movie lot at night, with a monster movie on the big screen',
  casino: 'a Las Vegas casino floor with slot machines and a roulette wheel',
  plane: 'the cabin of a party jet at 35,000 feet',
  dino: 'a natural history museum after hours, under a T. rex skeleton',
  santa: "Santa's toy workshop at the North Pole, where the elves are the crowd",
  laundromat: 'a 24-hour laundromat at 2 a.m., with every washer and dryer spinning',
  dream: 'inside a dream, with sheep to count, stairs to a door in the sky and a sleeping moon',
  courtroom: 'a courtroom where the DJ is on trial and the jury scores every song',
  timemachine: 'a brass time machine that lands in a different era every round, from the dinosaurs to the year 3024',
  olympus: 'a toga party at a marble temple on Mount Olympus, above the clouds',
  tokyo: 'a rainy neon back alley in Tokyo at night, with a ramen stall and vending machines',
  antarctic: 'a research station in Antarctica under the southern lights, with a penguin colony next door',
  saloon: 'an 1880s Wild West saloon with swinging doors and a player piano',
  hotspring: 'a steaming milky-blue hot spring in Iceland, under a waterfall and the northern lights',
  lanterns: 'a lantern festival on a river at night, with a dragon boat and sky lanterns',
  lighthouse: 'the rocks below a lighthouse in a wild sea storm, with a ship trying to make it home',
  train: 'the lounge car of a luxury night train crossing the snowy Alps from Zurich to Venice',
  storm: 'a prairie in Tornado Alley with storm chasers and a twister on the horizon. Every night here is a HURRICANE PARTY: the crowd rides out the storm, and every request asks for a song with a weather word in its title, in this order as the storm builds: request 1 RAIN, request 2 WIND or BREEZE, request 3 THUNDER or LIGHTNING, request 4 the power keeps flickering, so LIGHT, ELECTRIC or POWER, request 5 the big one, STORM, HURRICANE or TORNADO. Each request says its word and "in the title", like "The rain is coming in sideways! Play me a song with RAIN in the title!" The encore: the storm has passed and the sun is out, so it asks for a song with SUN, SKY or RAINBOW in the title',
  pub: 'an after-hours lock-in at an old Dublin pub, with a trad session by the fire',
  marrakech: 'a rooftop terrace in Marrakech at sunset, with lanterns, mint tea and storks over the medina',
  balloons: 'a red-rock desert valley at dawn with hot-air balloons lifting off all around',
  grandprix: 'the pit lane of a grand prix night race, with the cars flying past behind the booth',
  observatory: 'a mountaintop observatory under the Milky Way, with a giant telescope and radio dishes',
  timewarp: 'a dance floor inside a time machine that jumps to a new era with every request: request 1 is the age of the dinosaurs (ask for loud rock that shakes the ground), request 2 a medieval castle tournament (ask for an epic anthem the whole hall can sing), request 3 an Old West ghost town at night (ask for country), request 4 a penthouse party on Billionaires\' Row in New York in 2015, looking over Central Park (ask for a hit from the 2010s, with only 2010s in want.decades), request 5 a gleaming garden megacity in the year 3015 (ask for an electronic banger that sounds like the future); the encore is lost in limbo, a time warp where every era is floating at once, and asks for the biggest singalong of all time',
  throne: 'the ruined throne room of a cursed kingdom, dark fantasy style: an armored king asleep on his throne, knight statues, blue fire, ravens and an eclipse in the window',
  dragon: 'a dragon\'s cave on a mountaintop: a huge dragon asleep on a hoard of gold, eggs that hatch, and smaller dragons flying outside',
  moonbase: 'a base on the Moon: glass domes on grey dust, a lander, a rover, and the Earth rising over the horizon',
  jungle: 'the ruins of a stepped stone temple deep in the jungle, lit by torches, with a giant stone idol, vines, monkeys and a waterfall',
  market: 'a sunny Sunday farmers market: striped stalls of vegetables, flowers, bread and honey, bunting overhead and a cart piled with watermelons',
  crystal: 'a cave far underground full of giant glowing crystals, with an underground lake, a mine cart and bats on the ceiling',
  bangkok: 'a night market in Bangkok: street-food stalls with flaming woks, neon signs, hanging lanterns, a tuk-tuk and temple spires behind',
  bamboo: 'a village of lantern-lit treehouses joined by rope bridges, high in a misty bamboo forest, with a panda below',
  vaporwave: 'a vaporwave dreamscape: a striped pink sunset over a neon grid, with a marble bust, palm trees, dolphins and old computer windows',
};
const sceneLabel = (sc) => (SCENE_ABOUT[sc] ? `${sc} (${SCENE_ABOUT[sc]})` : sc);
// Rooms made for one hand-written night (see special-nights.js). The writer never picks these.
export const SPECIAL_SCENES = ['stadium'];
// Rooms picked ahead of time in code: the writer still writes the night, but in this room. A room picked with
// /api/admin/venue wins over these.
export const ROOM_PICKS = {
  '2026-11-18': 'storm', // the first Hurricane Party, in Tornado Alley
};
const WRITER_SCENES = SCENES.filter((s) => !SPECIAL_SCENES.includes(s));
// Old names for venues that were renamed. The boat became the pirate ship.
const RENAMED = { boat: 'pirate' };
const SCENE_WORDS = [
  ['dragon', /dragon|wyvern|\bhoard\b/],
  ['throne', /dark fantasy|cursed kingdom|hollow king|throne room|undead|gothic/],
  ['timewarp', /time[- ]?travel|time[- ]?warp|time machine dance|through the decades|decades party/],
  ['moonbase', /moon ?base|on the moon|lunar (base|surface|module|lander)|moon landing|apollo 11|sea of tranquility/],
  ['jungle', /jungle|temple ruins|lost temple|rainforest|amazon|ancient ruins|mayan|aztec/],
  ['bangkok', /bangkok|night market|thai|tuk-?tuk|street food|pad thai/],
  ['market', /farmers'? market|farm stand|harvest market|sunday market/],
  ['crystal', /crystal|cavern|\bcave\b|underground lake|geode|\bmine\b|stalactite/],
  ['bamboo', /bamboo|tree ?house|panda|rope bridge/],
  ['vaporwave', /vaporwave|synthwave|retrowave|outrun|dead mall|aesthetic|windows 95|dial-?up/],
  ['balloons', /balloon|albuquerque|cappadocia|fiesta at dawn/],
  ['grandprix', /grand prix|formula|\bf1\b|race day|racing|pit lane|motorsport|monaco/],
  ['observatory', /observatory|telescope|stargaz|astronom|meteor shower|eclipse/],
  ['lighthouse', /lighthouse|storm at sea|shipwreck|fisherm|harbor|harbour|sea shant/],
  ['train', /\btrain\b|railway|orient|sleeper car|alps|alpine express/],
  ['storm', /tornado|twister|storm chas|hurricane party|kansas|oklahoma|prairie/],
  ['pub', /\bpub\b|dublin|irish|ireland|st\.? patrick|lock-?in|trad session/],
  ['marrakech', /marrakech|morocc|medina|riad|souk|casablanca/],
  ['tokyo', /tokyo|japan|shibuya|shinjuku|ramen|izakaya|karaoke/],
  ['antarctic', /antarctic|south pole|penguin|research station|polar/],
  ['saloon', /saloon|wild west|cowboy|western|sheriff|outlaw|gold rush/],
  ['hotspring', /hot spring|iceland|geyser|lagoon|spa\b|sauna|reykjav/],
  ['lanterns', /lantern|lunar new year|mid-autumn|moon festival|dragon boat|river festival/],
  ['laundromat', /laundromat|laundry|laundrette|wash and fold|spin cycle/],
  ['dream', /\bdream|sleepover|slumber|pajama|lullab/],
  ['courtroom', /court|trial|jury|judge|lawyer|law school|verdict/],
  ['timemachine', /time machine|time travel|through the decades|decades party|back in time/],
  ['olympus', /olympus|toga|greek god|zeus|mythology/],
  ['drivein', /drive-?in|monster movie|double feature|movie night/],
  ['casino', /casino|vegas|jackpot|poker|blackjack|roulette|slot machine/],
  ['plane', /\bplane\b|flight|airline|mile.high|\bjet\b|airport|35,000/],
  ['dino', /dinosaur|museum|fossil|t\.? ?rex|jurassic/],
  ['santa', /santa|north pole|\belf\b|elves|christmas|toy workshop/],
  ['swamp', /swamp|bayou|louisiana|gator|alligator|cajun|marsh|crawfish/],
  ['castle', /castle|medieval|kingdom|\bking'?s\b|knight|royal feast|renaissance faire|jousting/],
  ['aero', /frutiger|\baero\b|y2k|bubble|lagoon|glossy/],
  ['pirate', /pirate|buccaneer|galleon|treasure|jolly roger|high seas|shipwreck|parrot/],
  ['yacht', /yacht|boat|cruise|ferry|harbor|marina|sailing|hamptons/],
  ['space', /space|orbit|astronaut|moon base|zero.?g|satellite|galaxy|rocket/],
  ['haunted', /haunted|halloween|ghost|spooky|monster|vampire|zombie|graveyard/],
  ['aquarium', /aquarium|under ?the ?sea|underwater|shark|mermaid/],
  ['ski', /\bski|lodge|chalet|snow|apr[eè]s|winter|cabin/],
  ['volcano', /volcano|lava|hawaii|tiki/],
  ['desert', /desert|festival|coachella|burning|mojave|ferris/],
  ['rink', /roller|\brink|skate|skating/],
  ['subway', /subway|metro|\btrain\b|platform|tunnel/],
  ['arcade', /arcade|pinball|game night|retro|pixel/],
  ['block', /block party|street|stoop|hydrant|neighborhood|brooklyn|bronx|harlem/],
  ['ballroom', /wedding|reception|ballroom|gala|anniversary|banquet|quincea|bar mitzvah|bat mitzvah|hotel/],
  ['beach', /beach|pool|luau|island|surf|lake|tiki/],
  ['rooftop', /rooftop|roof|skyline|penthouse|terrace/],
  ['barn', /barn|ranch|country|farm|rodeo|hoedown|vineyard|winery/],
  ['gym', /homecoming|prom|school|gym|graduation|dance marathon|reunion|campus/],
  ['warehouse', /warehouse|rave|loft|underground|factory/],
  ['backyard', /backyard|bbq|barbecue|garden|cookout|tailgate|park/],
  ['club', /club|lounge|bar\b|disco|casino|vegas|new year/],
  ['house', /house|apartment|living room|birthday|dorm|frat|sorority|basement/],
];
// The owner can pick a room for a night ahead of time; the old name "boat" still works.
export const venueName = (v) => { const c = String(v || '').trim().toLowerCase(); return SCENES.includes(RENAMED[c] || c) ? (RENAMED[c] || c) : ''; };
// Picks a venue: the writer's choice if it's one we can draw, otherwise one that matches the event's words.
export function sceneFor(event = '', chosen = '', date = '') {
  const raw = String(chosen || '').trim().toLowerCase();
  const c = RENAMED[raw] || raw;
  if (WRITER_SCENES.includes(c)) return c;
  const text = String(event).toLowerCase();
  for (const [scene, re] of SCENE_WORDS) if (re.test(text)) return scene;
  let h = 0;
  for (const ch of String(date)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return WRITER_SCENES[h % WRITER_SCENES.length];
}

// One VIP per venue. On a VIP night (30% of nights), the last request comes from the room's VIP and counts double.
export const VIPS = {
  throne: { name: 'The Pale Knight', who: 'Crossed nine cursed kingdoms', about: 'a grim, weary knight on a skeleton horse who has crossed nine cursed kingdoms and speaks in solemn, dramatic lines' },
  dragon: { name: 'Wyrmkeeper Isolde', who: 'Keeper of the dragon', about: 'the dragon\'s calm red-haired keeper, who flies in on a hatchling and warns that the dragon only wakes for bad songs' },
  timewarp: { name: 'Doc Tempo', who: 'Time traveler. Heard it all.', about: 'a scatterbrained time traveler who steps out of a glowing door in the year 3015 and wants something that sounds like the future' },
  moonbase: { name: 'Commander Luna', who: 'Base commander. Just landed.', about: 'the commander of the moon base, who sets her lander down beside the dance floor and wants a song worth the trip' },
  jungle: { name: 'Dakota Stone', who: 'Explorer. Dodged six traps.', about: 'a treasure-hunting explorer who swings in on a vine after dodging every trap in the temple' },
  market: { name: 'Granny Smith', who: 'Pie judge since 1974', about: 'the market\'s oldest stallholder and pie-contest judge, who rolls up on her tractor and judges songs as hard as pies' },
  crystal: { name: 'Old Man Quartz', who: 'Miner. Forty years down here.', about: 'an old miner who has dug in this cave for forty years and rolls up in his mine cart asking for a real gem' },
  bangkok: { name: 'Chef Nok', who: 'Runs the hottest wok in the market', about: 'the most famous street-food chef in the market, who pulls up in a tuk-tuk between orders' },
  bamboo: { name: 'Master Bao', who: 'Tea master of the treetops', about: 'the calm old tea master of the treehouse village, who floats down from the canopy under a paper umbrella' },
  vaporwave: { name: 'APOLLO.EXE', who: 'A marble statue. Still downloading.', about: 'a marble statue of a Greek god who has been downloading since 1995, finally finishes, and steps out wanting something timeless' },
  balloons: { name: 'Sky Captain Juniper', who: 'Balloon pilot. Lands at the booth.', about: 'a veteran balloon pilot who has been up since 4 a.m. and sets her basket down right in front of the booth' },
  grandprix: { name: 'Rocket Rosa', who: 'Three-time champion', about: 'a three-time world champion racing driver who screeches up to the booth in her car between stints' },
  observatory: { name: 'Zorp', who: 'Not from around here', about: 'a polite little green visitor from another star who picked up the music by radio telescope and beamed down with requests' },
  lighthouse: { name: 'Salty Sal', who: 'The keeper. Rows in.', about: 'the old lighthouse keeper, forty years on the job, who rows in out of the storm in a yellow raincoat' },
  train: { name: 'Countess Odette', who: 'First class. Obviously.', about: 'a glamorous countess from the first-class carriage who has ridden this line for fifty years and does not tolerate dull music' },
  storm: { name: 'Tornado Tina', who: 'Storm chaser. Skids in.', about: 'a fearless storm chaser who skids up in her dented chase truck and only gets excited about a category five' },
  pub: { name: 'Nuala the Landlady', who: 'Has the keys. Doors are locked.', about: 'the pub landlady, who has locked the doors and pocketed the keys and will not let anyone leave until she hears a proper tune' },
  marrakech: { name: 'Madame Zahra', who: 'Owns the riad. Pours the tea.', about: 'the elegant owner of the riad, who comes up to the roof with mint tea and wants one perfect song at sunset' },
  tokyo: { name: 'Scooter Mika', who: 'Ramen delivery. On a scooter.', about: 'the fastest ramen delivery rider in Tokyo, who zips in on her mint-green scooter between orders' },
  antarctic: { name: 'Chief Astrid', who: 'Station chief. By snowmobile.', about: 'the station chief, who roars in on a snowmobile after months of polar night and wants something to warm everyone up' },
  saloon: { name: 'Sheriff Clementine', who: 'The law in these parts', about: 'the town sheriff, who pushes through the swinging doors after riding three days and stops the whole room cold' },
  hotspring: { name: 'Sigrún the Viking', who: 'Sails in on a longboat', about: 'a cheerful red-haired Viking who sails across the lagoon in a little longboat and likes her songs hotter than the water' },
  lanterns: { name: 'Auntie Mei', who: 'Has lit the first lantern for 60 years', about: 'the beloved lantern maker who has lit the festival\'s first lantern for sixty years and floats down holding one' },
  laundromat: { name: 'Mama Suds', who: 'Owns the place. Rides the cart.', about: 'the laundromat\'s owner, who rolls in riding a laundry cart and has folded ten thousand fitted sheets' },
  dream: { name: 'The Sandman', who: 'Floats in on a cloud', about: 'the Sandman himself, who drifts in on a cloud scattering stardust and wants something to fall asleep to, in the best way' },
  courtroom: { name: 'Judge Rhonda Vinyl', who: 'The judge. All rise.', about: 'the judge hearing the case of The People v. The DJ, strict but secretly a music lover, who will rule on one last song' },
  timemachine: { name: 'Professor Paradox', who: 'Time traveler. Just appeared.', about: 'a wild-haired time traveler who pops in out of thin air and has already heard every hit that will ever be written' },
  olympus: { name: 'Dionysus', who: 'God of the party', about: 'Dionysus, Greek god of wine and parties, who floats down on a cloud and says he invented the afterparty' },
  drivein: { name: 'Midnight Marge', who: 'Owns the drive-in. Pink convertible.', about: 'the drive-in\'s owner since 1962, who cruises in in her pink convertible and has seen every monster movie ever made' },
  casino: { name: 'Lucky Lou', who: 'High roller on a 40-hour heater', about: 'a high roller in a gold jacket on a 40-hour hot streak who tips in chips and wants a song as lucky as he is' },
  plane: { name: 'Captain Skye', who: 'The pilot. Left the cockpit.', about: 'the pilot, who has left the plane on autopilot to come back and make a request' },
  dino: { name: 'Night Guard Gus', who: 'Has the keys. Saw nothing.', about: 'the museum night guard who caught the party on his rounds and decided he saw nothing, as long as the song is good' },
  santa: { name: 'Santa Claus', who: 'The big man. Down the chimney.', about: 'Santa himself, who drops down the chimney in the middle of his shift to ask for something jolly' },
  aero: { name: 'Aqua', who: 'Floats in inside a giant bubble', about: 'a sparkly, upbeat dreamer who floats in inside a giant glossy bubble and loves anything shiny' },
  castle: { name: 'King Reginald', who: 'The King, carried in on his throne', about: 'the jolly, demanding king, carried in on his throne by his knights, who expects a royal banger' },
  swamp: { name: 'Big Boudreaux', who: 'Gator wrangler, on his airboat', about: 'a loud, lovable Cajun gator wrangler who roars in on his airboat ready to pass a good time' },
  ballroom: { name: 'Great-Grandma Rosalind', who: '101 years young, carried in on a throne', about: 'the bride\'s great-grandmother, 101 years old, sharp as a tack and loves to boogie' },
  backyard: { name: 'Uncle Gary', who: 'Grill legend, on his riding mower', about: 'the family grill legend who arrives on his riding lawnmower waving a flaming spatula' },
  rooftop: { name: 'Valentina Vane', who: 'Influencer with 9 million followers', about: 'a glamorous influencer who arrives by helicopter and wants a moment for her followers' },
  club: { name: 'Mr. Midnight', who: 'Owns the club. Never smiles.', about: 'the mysterious club owner in a white suit who has never been seen smiling' },
  beach: { name: 'Captain Sandy', who: 'Surf legend, riding in on a wave', about: 'a laid-back surf legend who rides a wave right up to the party' },
  gym: { name: 'Principal Pemberton', who: 'Strict principal, secret dancer', about: 'the strict school principal who is secretly a great dancer' },
  barn: { name: 'Big Earl', who: 'Five-time rodeo champion', about: 'a five-time rodeo champion who gallops in on his horse' },
  warehouse: { name: 'VOLTA', who: 'Masked producer nobody has seen', about: 'a masked electronic producer in an LED helmet whose face nobody has ever seen' },
  pirate: { name: 'Captain Ironhook', who: 'Captain of this ship. Has a hook.', about: 'the pirate captain with a hook for a hand and a parrot on his shoulder, who swings down from the crow\'s nest on a rope' },
  house: { name: 'Dennis', who: 'The landlord. He has the lease.', about: 'the landlord who showed up unannounced and might shut the party down, unless the song is right' },
  space: { name: 'Commander Nova', who: 'Station commander, 400 days in orbit', about: 'the station commander who has been in orbit for 400 days and misses Earth music' },
  haunted: { name: 'Count Vlador', who: 'Owner of the mansion. Very old.', about: 'a centuries-old vampire who owns the mansion and rises from his coffin' },
  aquarium: { name: 'Coral', who: 'The resident mermaid', about: 'the aquarium\'s resident mermaid who splashes out of the giant tank' },
  ski: { name: 'Sven', who: 'Olympic ski jumper, mid-jump', about: 'an Olympic ski jumper who lands right through the lodge window' },
  desert: { name: 'Solstice', who: 'Tonight\'s festival headliner', about: 'the festival headliner who floats in on a hot air balloon' },
  rink: { name: 'Roller Queen Dolores', who: '1979 roller disco champion', about: 'the 1979 roller disco champion, still undefeated' },
  subway: { name: 'Conductor Lou', who: '40 years running the night train', about: 'a conductor who has run the night train for 40 years and pulls in on his own car' },
  arcade: { name: 'PIXEL', who: 'High score holder since 1986', about: 'a legendary gamer who has held the arcade\'s high score since 1986' },
  volcano: { name: 'Ember', who: 'Fire dancer, straight out of the lava', about: 'a fire dancer who rises out of the lava with flaming batons' },
  yacht: { name: 'Sterling Banks', who: 'Hedge fund king. Owns the yacht.', about: 'a flashy Wall Street billionaire who owns the yacht and jumps a jet ski onto the deck' },
  stadium: { name: 'The Head Coach', who: 'Just ran out of the tunnel', about: 'the head coach in a visor and headset who sprints out of the tunnel through the smoke' },
  block: { name: 'Mrs. Delgado', who: 'Has run this block for 50 years', about: 'the beloved neighbor who has run this block for 50 years and knows everyone' },
};
// Venues where each request belongs to a set decade. The writer is told this in the venue's description,
// and the site makes sure of it afterwards, so scoring never depends on the writer getting it right.
// A null slot leaves that request to the writer (the time-travel floor only pins New York, 2015).
export const SCENE_DECADES = { timewarp: { requests: [null, null, null, '2010s', null], encore: null } };
export function withSceneDecades(scene, requests, encore) {
  const plan = SCENE_DECADES[scene];
  if (!plan) return { requests, encore };
  const fix = (r, decades) => ({ ...r, era: true, want: { genres: [], energy: null, tags: [], avoid: [], ...(r.want || {}), decades } });
  const last = plan.encore ? fix({ ...encore, want: encore.want || ENCORE_WANT, ...(plan.encoreText && encore.text === ENCORE.text ? { text: plan.encoreText } : {}) }, plan.encore) : encore;
  return { requests: requests.map((r, i) => (plan.requests[i] ? fix(r, [plan.requests[i]]) : r)), encore: last };
}
// ---- The Hurricane Party: Tornado Alley's level ----
// Every request in Tornado Alley asks for a song with a weather word in its title, in a set order so the storm
// builds: rain, wind, thunder, the power going out, then the big one. The encore is the sun coming back out.
// The site pins the words to each request after the writer writes the night, so scoring never depends on the
// writer, and picks are scored from the title alone, with no judge call (see titleVerdict).
// "words" fill the floor; "close" words (a rainbow for rain) make a crowd pleaser. Patterns: see titleHas.
// "say" is what the request card shows: "In the title: RAIN".
const WX = {
  rain: { say: 'RAIN', words: ['rain*', '!rainbow*'], close: ['rainbow*', 'umbrella*', 'drizzl*', 'downpour*', 'puddle*', 'shower', 'showers'] },
  wind: { say: 'WIND or BREEZE', words: ['wind', 'winds', 'windy', 'windstorm', 'whirlwind*', 'breez*', '!breezeblock*', 'gust', 'gusts', 'gusty', 'gale', 'gales'], close: ['blowing', 'blown'] },
  thunder: { say: 'THUNDER or LIGHTNING', words: ['thunder*', 'lightning*', 'lightening'], close: ['bolt', 'bolts', 'rumble*'] },
  power: { say: 'LIGHT, ELECTRIC or POWER', words: ['light', 'lights', 'electric*', 'power', 'powers', 'powerful', 'powerless', 'blackout', 'generator', 'volt*'], close: ['*light', '*lights', '!delight*', '!slight*', '!plight*', 'spark*', 'candle*', 'neon', 'glow*', 'lightning*'] },
  storm: { say: 'STORM, HURRICANE or TORNADO', words: ['storm*', 'hurricane*', 'tornado*', 'twister*', 'cyclone*', 'typhoon*', 'monsoon*'], close: ['rain*', '!rainbow*', 'thunder*', 'lightning*', 'wind', 'winds', 'windy', 'whirlwind*', 'gale', 'gales', 'blown', 'weather*'] },
  sun: { say: 'SUN, SKY or RAINBOW', words: ['sun*', '!sunday*', 'sky', 'skies', 'rainbow*'], close: ['shine', 'shines', 'shining', 'shiny', 'bright*', 'daylight', 'dawn', 'summer*'] },
};
export const SCENE_TITLES = {
  storm: {
    level: { name: 'Hurricane Party', about: 'Every song needs a weather word in its title, and the power keeps cutting out.' },
    requests: [WX.rain, WX.wind, WX.thunder, WX.power, WX.storm],
    encore: WX.sun,
    encoreText: 'The storm passed and the sun is out! ONE MORE: a song with SUN, SKY or RAINBOW in the title!',
    // The power cuts out during the power request and one other (never the first): the stage goes dark and the
    // clock loses a few seconds. Seeded by the date, so every player gets the same storm.
    power: { always: 3, oneOf: [1, 2, 4], cut: 5, from: 5, to: 11 },
  },
};
// The words a request names, for checking that the writer said them: "WIND or BREEZE" is wind and breeze.
const sayWords = (t) => t.say.toLowerCase().split(/,\s*|\s+or\s+/).filter(Boolean);
const mentions = (text, t) => sayWords(t).some((w) => new RegExp(`\\b${w}`, 'i').test(String(text || '')));
export const missFor = (t) => `a song with ${t.say.toLowerCase()} in the title`;
const seedOf = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
// Pins each request's title words by its place in the night. A request that forgot to name its word gets it
// added, so the card and the setlist always say what counts.
export function withSceneTitles(scene, requests, encore) {
  const plan = SCENE_TITLES[scene];
  if (!plan) return { requests, encore };
  const pin = (r, t) => {
    const tag = `(${t.say} in the title)`;
    const text = mentions(r.text, t) ? r.text : `${clip(r.text, 119 - tag.length).replace(/[.!?]*$/, '!')} ${tag}`;
    return { ...r, text, inTitle: t };
  };
  const last = { ...encore, text: mentions(encore.text, plan.encore) ? encore.text : plan.encoreText, inTitle: plan.encore };
  return { requests: requests.map((r, i) => (plan.requests[i] ? pin(r, plan.requests[i]) : r)), encore: last };
}
// When the power flickers on a night at a level venue: [{ i: request, at: seconds in, cut: seconds lost }].
export function powerCuts(scene, date) {
  const p = SCENE_TITLES[scene]?.power;
  if (!p) return [];
  let h = 2166136261;
  for (const ch of `power:${date}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const other = p.oneOf[h % p.oneOf.length];
  const at = (k) => p.from + ((h >>> (8 + k * 4)) % (p.to - p.from + 1));
  return [p.always, other].sort((a, b) => a - b).map((i, k) => ({ i, at: at(k), cut: p.cut }));
}
// Scores a song on a title-word request: the word in the title fills the floor (a crowd pleaser for a song the
// list only knows by its artist, since the crowd won't know it), a close word is a crowd pleaser, and anything
// else is never better than a mixed reaction, however well it fits the rest of the request. Joke songs are
// still trainwrecks. Never needs the judge.
export function titleVerdict(req, answer, song, want = req?.want || null) {
  const t = req.inTitle;
  const seed = seedOf(answer);
  const canonical = `${song.title} - ${song.artist}`;
  const done = (tier, why, reaction = reactionFor(tier, req, seed, missFor(t))) => ({ verdict: crowdVerdict(tier, canonical, reaction), song, why });
  if (song.joke) return done('TRAINWRECK', 'joke song');
  if (titleHas(song.title, t.words)) return done(song.profiled ? 'CROWD_PLEASER' : 'FLOOR_FILLER', `${t.say.toLowerCase()} in the title${song.profiled ? ' (a song the crowd won\'t know)' : ''}`);
  if (t.close && titleHas(song.title, t.close)) return done('CROWD_PLEASER', `close to ${t.say.toLowerCase()} in the title`);
  const other = want ? scoreSong(song, want) : null;
  const tier = other && ['TRAINWRECK', 'CLEARED_THE_FLOOR'].includes(other.tier) ? other.tier : 'MIXED_REACTION';
  // The word is in the artist's name, not the song's (September by Earth, Wind & Fire for a wind request).
  const inName = titleHas(song.artist, t.words) && tier === 'MIXED_REACTION';
  const reaction = inName ? `Nice try. That's the artist's name. ${req.name || 'The crowd'} wanted ${missFor(t)}.` : undefined;
  return done(tier, `no ${t.say.toLowerCase()} in the title${other ? ` (${other.why})` : ''}`, reaction);
}
// A real song the list doesn't have (MusicBrainz knows it) on a title-word request, scored from its title alone.
// The crowd won't know it, so it tops out at a crowd pleaser.
export function unlistedTitleVerdict(req, named, answer) {
  const t = req.inTitle;
  const tier = titleHas(named.title, t.words) ? 'CROWD_PLEASER' : t.close && titleHas(named.title, t.close) ? 'SOLID_PICK' : 'MIXED_REACTION';
  const verdict = crowdVerdict(tier, `${named.title} - ${named.artist}`, reactionFor(tier, req, seedOf(answer), missFor(t)));
  // unlisted: logged with the judged songs, so the owner can add it to the list by hand.
  return { verdict, unlisted: true, why: `real song not in the list, scored from its title (${tier === 'MIXED_REACTION' ? 'no' : tier === 'SOLID_PICK' ? 'a close' : 'the'} word)` };
}

export const VIP_CHANCE = 0.3;
export function isVipNight(date) {
  let h = 2166136261;
  for (const ch of `vip:${date}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return (h % 1000) / 1000 < VIP_CHANCE;
}
// The encore: if the floor is full after the last request, the whole crowd chants for one more.
export const ENCORE = { name: 'The whole crowd', who: 'Chanting for one more song', text: 'ONE MORE SONG! Close the night with the biggest song you\'ve got!' };
// What any encore wants: a big song the whole room can scream along to.
const ENCORE_WANT = { genres: [], decades: [], energy: 3, tags: ['singalong', 'closer', 'party', 'epic', 'hype'], avoid: ['sad', 'slowdance'] };

// Scores a pick from the song list when the answer is clear-cut, so the judge agent isn't needed.
// Returns null when the judge should decide: the song isn't in the list, could be more than one song,
// or only partly fits.
export function localCrowdVerdict(req, answer, { encore = false, song: known = null } = {}) {
  const want = req?.want || (encore ? ENCORE_WANT : null);
  const song = known || findSong(answer);
  // A request for a word in the title (the Hurricane Party): the title decides. Songs the list doesn't know
  // are looked up in MusicBrainz and scored from their title too (see unlistedTitleVerdict), never by the judge.
  if (req?.inTitle) return song ? titleVerdict(req, answer, song, want) : null;
  // A request for a style given as a list (only hand-written nights do this, like yacht rock): any song
  // by a listed artist, or any listed song, fills the floor. A listed song counts even when only its
  // title is typed. Any other song is scored on the rest of the request, never above a mixed reaction;
  // songs the list doesn't know go to the judge, who reads the request.
  if (req?.artists || req?.songs) {
    const akey = (t) => ` ${String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\bthe\b/g, ' ').replace(/\s+/g, ' ').trim()} `;
    const seed = [...String(answer)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
    const [typedTitle, typedArtist = ''] = String(answer).split(/\s+(?:by|-|–)\s+/i);
    const typed = songKey(typedTitle);
    const artistOk = (x) => !typedArtist.trim() || akey(x.artist).includes(akey(typedArtist)) || akey(typedArtist).includes(akey(x.artist));
    const byArtist = song && (req.artists || []).some((a) => akey(song.artist).includes(akey(a)));
    const listed = (req.songs || []).find((x) => (songKey(x.title) === typed && artistOk(x)) || (song && songKey(x.title) === songKey(song.title) && akey(song.artist).includes(akey(x.artist))));
    if (byArtist || listed) {
      const sameSong = song && listed && songKey(song.title) === songKey(listed.title) && akey(song.artist).includes(akey(listed.artist));
      const canonical = byArtist || sameSong ? `${song.title} - ${song.artist}` : `${listed.title} - ${listed.artist}`;
      return { verdict: crowdVerdict('FLOOR_FILLER', canonical, reactionFor('FLOOR_FILLER', req, seed)), song: song || null, why: `fits the style asked for (${req.style || 'listed'})` };
    }
    if (!song) return null;
    const other = want ? scoreSong(song, want) : null;
    if (!other) return null;
    const ORDER = ['TRAINWRECK', 'CLEARED_THE_FLOOR', 'MIXED_REACTION'];
    const tier = ORDER.includes(other.tier) ? other.tier : 'MIXED_REACTION';
    return { verdict: crowdVerdict(tier, `${song.title} - ${song.artist}`, reactionFor(tier, req, seed, req.style || 'something else')), song, why: `not ${req.style || 'the style asked for'} (${other.why})` };
  }
  if (!song) return null;
  // A request that names one song (only hand-written nights do this): that song fills the floor.
  // Anything else goes to the judge, who reads the request.
  if (req?.exact) {
    const key = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/^(i|the) /, '').trim();
    const titleOk = key(song.title) === key(req.exact.title);
    const artistOk = !req.exact.artist || key(song.artist) === key(req.exact.artist);
    const seed = [...String(answer)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
    if (titleOk && artistOk) return { verdict: crowdVerdict('FLOOR_FILLER', `${song.title} - ${song.artist}`, reactionFor('FLOOR_FILLER', req, seed)), song, why: 'the exact song requested' };
    // Any other song: scored on how close it is to what they described, but never above a mixed reaction.
    const other = want ? scoreSong(song, want) : null;
    if (!other) return null;
    const ORDER = ['TRAINWRECK', 'CLEARED_THE_FLOOR', 'MIXED_REACTION'];
    const tier = ORDER.includes(other.tier) ? other.tier : 'MIXED_REACTION';
    const miss = `“${req.exact.title}”`;
    return { verdict: crowdVerdict(tier, `${song.title} - ${song.artist}`, reactionFor(tier, req, seed, miss)), song, why: `not the song asked for (${other.why})` };
  }
  // A request that names an artist (only hand-written nights do this): any of their songs fills the floor,
  // features included. Any other song is scored on the rest of the request, never above a mixed reaction.
  if (req?.artist) {
    const key = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const seed = [...String(answer)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
    if (` ${key(song.artist)} `.includes(` ${key(req.artist)} `)) return { verdict: crowdVerdict('FLOOR_FILLER', `${song.title} - ${song.artist}`, reactionFor('FLOOR_FILLER', req, seed)), song, why: `a ${req.artist} song` };
    const other = want ? scoreSong(song, want) : null;
    if (!other) return null;
    const ORDER = ['TRAINWRECK', 'CLEARED_THE_FLOOR', 'MIXED_REACTION'];
    const tier = ORDER.includes(other.tier) ? other.tier : 'MIXED_REACTION';
    return { verdict: crowdVerdict(tier, `${song.title} - ${song.artist}`, reactionFor(tier, req, seed, req.artist)), song, why: `not ${req.artist} (${other.why})` };
  }
  if (!want) return null;
  // A request tied to one era (the time-travel floor): a song from any other decade is never better than
  // a mixed reaction, however well it fits otherwise, and it never needs the judge.
  if (req?.era && want.decades?.length && Number(song.year)) {
    const decade = `${Math.floor(Number(song.year) / 10) * 10}s`;
    if (!want.decades.includes(decade)) {
      const other = scoreSong(song, want);
      const tier = other && ['TRAINWRECK', 'CLEARED_THE_FLOOR'].includes(other.tier) ? other.tier : 'MIXED_REACTION';
      const seed = [...String(answer)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
      const asked = want.decades.length > 1 ? `the ${want.decades[0]} or ${want.decades[1]}` : `the ${want.decades[0]}`;
      return { verdict: crowdVerdict(tier, `${song.title} - ${song.artist}`, reactionFor(tier, req, seed, asked)), song, why: `wrong era: a ${decade} song for ${asked}` };
    }
  }
  const hit = scoreSong(song, want);
  if (!hit) return null;
  const seed = [...String(answer)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
  return { verdict: crowdVerdict(hit.tier, `${song.title} - ${song.artist}`, reactionFor(hit.tier, req, seed, hit.miss)), song, why: hit.why };
}

// The judge's whole message: the rules, then three lines. The pick is the song's confirmed name when the
// site has one ("Title - Artist (year)"), otherwise what the player typed.
export function buildCrowdJudgePrompt(event, request, pick, rules = '') {
  return [
    ...(rules ? [rules, ''] : []),
    `Event: ${String(event)}`,
    `Request: ${String(request.text)} (${request.who})`,
    `Pick: ${JSON.stringify(String(pick))}`,
  ].join('\n');
}

export default {
  id: 'crowd',
  special: process.env.SPECIAL_NIGHTS === '0' ? {} : SPECIAL_NIGHTS, // hand-written nights that skip the writer (SPECIAL_NIGHTS=0 turns them off for tests)
  rooms: ROOM_PICKS, // rooms picked ahead of time for nights the writer writes
  name: 'Crowd Control',
  task: 'crowd',
  launch: '2026-11-04',
  recentDays: 30,
  // Hot streaks, a double-points VIP and the encore stretch scores both ways: -500 to 1500, in steps of 25.
  scores: Array.from({ length: 81 }, (_, i) => i * 25 - 500),

  // Gigs made before venues or encores existed still get a room to draw and an encore.
  present: (puzzle, date) => ({
    ...puzzle,
    // What each request wants and the writer's reaction lines stay on the server. A title-word request shows
    // only its word ("rule"), not the list of words that count.
    requests: puzzle.requests.map(({ want, lines, exact, artist, artists, songs, style, era, inTitle, ...r }) => ({ ...r, ...(inTitle ? { rule: inTitle.say } : {}) })),
    scene: SCENES.includes(RENAMED[puzzle.scene] || puzzle.scene) ? (RENAMED[puzzle.scene] || puzzle.scene) : sceneFor(puzzle.event, '', date),
    encore: (({ want, lines, era, inTitle, ...e }) => ({ ...e, ...(inTitle ? { rule: inTitle.say } : {}) }))(puzzle.encore || ENCORE),
  }),

  recentOf: (record) => [...(record.puzzle.scene ? [`Venue: ${record.puzzle.scene}`] : []), record.puzzle.event, ...record.puzzle.requests.map((r) => r.text)],

  buildPrompt(date, recent, rules, { venue = '' } = {}) {
    const picked = SCENES.includes(venue) ? venue : '';
    return [
      ...(rules ? [rules, ''] : []),
      'TASK: CROWD',
      `Date: ${date}`,
      picked
        ? `Venue: tonight's venue is already chosen: ${sceneLabel(picked)}. Use "scene": "${picked}" and write an event and requests that fit it, even if it was used recently.`
        : `Venues to choose from: ${WRITER_SCENES.map(sceneLabel).join(', ')}`,
      ...(isVipNight(date)
        ? ['VIP night: yes. The 5th request comes from the VIP of the venue you pick. Use their name exactly, and write the request in their voice. VIPs by venue:', ...(picked ? [picked] : WRITER_SCENES).map((sc) => `- ${sc}: ${VIPS[sc].name}, ${VIPS[sc].about}`)]
        : ['VIP night: no.']),
      `Words for "want" (use only these): genres: ${GENRES.join(', ')}. decades: ${DECADES.join(', ')}. tags: ${TAGS.join(', ')}. avoid can use any genre or tag, or "explicit".`,
      recent.length ? 'Recent events and requests (do not repeat or reword these):' : 'Recent events and requests: none yet.',
      ...recent.slice(0, 120).map((r) => `- ${r}`),
    ].join('\n');
  },

  parse(o, { date = '', venue = '' } = {}) {
    const event = clip(o.event, 90);
    if (event.length < 6) throw new Error('"event" is missing');
    if (!Array.isArray(o.requests)) throw new Error('"requests" is missing');
    const requests = [];
    const seen = new Set();
    for (const r of o.requests) {
      const text = clip(r?.text, 120);
      const name = clip(r?.name, 24);
      const who = clip(r?.who, 40);
      if (text.length < 8 || !name) continue;
      const k = text.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      const want = cleanWant(r?.want);
      const great = clip(r?.lines?.great, 120);
      const bad = clip(r?.lines?.bad, 120);
      requests.push({ name, who: who || 'In the crowd', text, ...(want ? { want } : {}), ...(great || bad ? { lines: { great, bad } } : {}) });
    }
    if (requests.length < REQUESTS_PER_NIGHT) throw new Error(`Needed ${REQUESTS_PER_NIGHT} usable requests but got ${requests.length}`);
    const scene = SCENES.includes(venue) ? venue : sceneFor(event, o.scene, date);
    const night = requests.slice(0, REQUESTS_PER_NIGHT);
    const out = { event, scene, requests: night, seconds: SECONDS_PER_REQUEST };
    // On a VIP night the last request always comes from the room's VIP, whatever name the writer used.
    if (isVipNight(date)) {
      const last = night.length - 1;
      night[last] = { ...night[last], name: VIPS[scene].name, who: VIPS[scene].who };
      out.vip = last;
    }
    const encoreText = clip(o.encore, 120);
    const encoreWant = cleanWant(o.encore_want);
    out.encore = { ...ENCORE, ...(encoreText.length >= 8 ? { text: encoreText } : {}), ...(encoreWant ? { want: encoreWant } : {}) };
    const set = withSceneDecades(scene, out.requests, out.encore);
    out.requests = set.requests;
    out.encore = set.encore;
    // A venue with its own level (Tornado Alley's Hurricane Party): words pinned to each request, and the power cuts.
    const level = SCENE_TITLES[scene];
    if (level) {
      const titled = withSceneTitles(scene, out.requests, out.encore);
      out.requests = titled.requests;
      out.encore = titled.encore;
      out.level = level.level;
      out.power = powerCuts(scene, date);
    }
    return out;
  },
};
