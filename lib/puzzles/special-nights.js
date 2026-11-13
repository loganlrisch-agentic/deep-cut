// Hand-written Crowd Control nights. On these dates the site uses this gig as written and never asks
// the writer agent, so it costs no writer tokens. A request can name one exact song ("exact"): that
// song is a floor filler without calling the judge, and anything else goes to the judge. A request can
// also name one artist ("artist"): any of their songs is a floor filler.
// "want" uses the same words as the writer (see lib/songs/index.js) and lets known songs skip the judge.
import { DECADES } from '../songs/index.js';

const ANY_DECADE = [...DECADES];

export const SPECIAL_NIGHTS = {

  // The time-travel dance floor, for the class presentation: the dinosaurs, a medieval tournament, an Old
  // West ghost town, a Billionaires' Row penthouse in 2015, then a garden megacity in 3015. Every request names a style, so
  // well-known songs skip the judge; New York also names its decade and caps other decades at mixed.
  '2026-11-17': {
    event: 'One night, five eras: a party inside a time machine',
    scene: 'timewarp',
    seconds: 25,
    vip: 4,
    requests: [
      {
        name: 'Ugg',
        who: 'Caveman. First request in history.',
        text: 'UGG! 65 million years ago! Play big loud ROCK that shake the ground!',
        want: { genres: ['rock'], decades: [], energy: 3, tags: ['hype', 'party', 'epic', 'angry'], avoid: ['sad', 'slowdance', 'chill'] },
        lines: { great: 'Ugg is pounding his club on the ground and even the T. rex is headbanging.', bad: 'Ugg drops his club. That not rock. Ugg sad.' },
      },
      {
        name: 'Sir Reginald',
        who: 'Knight of the Round Table, year 1250',
        text: 'Hear ye! Play an epic anthem for the feast, one the whole castle can sing!',
        want: { genres: [], decades: [], energy: null, tags: ['epic', 'singalong', 'party', 'hype'], avoid: ['sad', 'slowdance'] },
        lines: { great: 'Sir Reginald raises his goblet and the whole castle is singing along.', bad: "Sir Reginald lowers his sword. 'That was no anthem, peasant.'" },
      },
      {
        name: 'Dusty Pete',
        who: 'The ghost of an 1880 cowboy',
        text: "Howdy, partner. This ghost town needs some country music. Make the spirits two-step!",
        want: { genres: ['country'], decades: [], energy: null, tags: ['cowboy', 'party', 'linedance', 'singalong'], avoid: [] },
        lines: { great: 'Dusty Pete and every ghost in town are two-stepping down Main Street.', bad: "Dusty Pete floats away through a wall. That weren't country." },
      },
      {
        name: 'Sloane',
        who: "Hosting a penthouse party on Billionaires' Row",
        text: "It's 2015 and this view of Central Park is unreal! Play a 2010s hit for the penthouse!",
        era: true,
        want: { genres: [], decades: ['2010s'], energy: null, tags: ['party', 'singalong', 'city', 'hype'], avoid: ['sad'] },
        lines: { great: 'Sloane pops the champagne and the whole penthouse is singing over the skyline.', bad: "Sloane lowers her glass. 'That is not the 2010s, darling.'" },
      },
      {
        name: 'Doc Tempo',
        who: 'Time traveler. Heard it all.',
        text: "Good heavens, it's the year 3015! Play me the future: an electronic banger!",
        want: { genres: ['edm'], decades: [], energy: 3, tags: ['party', 'hype', 'space', 'night'], avoid: ['sad', 'slowdance'] },
        lines: { great: 'Doc Tempo is dancing in five centuries at once. The future approves.', bad: "Doc Tempo checks his watch. 'That is not the sound of the future!'" },
      },
    ],
    encore: {
      name: 'The whole crowd',
      who: 'Lost in the time stream',
      text: "ONE MORE! We're stuck in a time warp with every era floating at once. Play the biggest singalong of all time to get us out!",
    },
  },
  // Rooftop night for showing the game to Adam: jazz, yacht rock, the '80s, house, then the VIP wants
  // pop from the 2020s.
  '2026-11-10': {
    event: 'Sunset to midnight on a downtown rooftop',
    scene: 'rooftop',
    seconds: 25,
    requests: [
      {
        name: 'Celeste',
        who: 'Runs the wine bar downstairs',
        text: "The sun's going down. Start us off smooth with some jazz.",
        want: { genres: ['jazz'], decades: [], energy: null, tags: [], avoid: ['angry'] },
        lines: { great: 'Celeste raises her glass. The whole roof just got classier.', bad: "Celeste winces into her wine. That wasn't jazz." },
      },
      {
        name: 'Captain Dave',
        who: 'Boat shoes, no socks',
        text: "Time for some yacht rock! Smooth '70s and '80s soft rock, please.",
        style: 'yacht rock',
        artists: ['Michael McDonald', 'Christopher Cross', 'Steely Dan', 'Toto', 'Oates', 'Boz Scaggs', 'Ambrosia', 'Robbie Dupree', 'Little River Band', 'Player', 'Orleans', 'Seals and Crofts', 'Gerry Rafferty', 'Bobby Caldwell', 'Pablo Cruise', 'Atlanta Rhythm Section', 'Exile', 'England Dan', 'Rupert Holmes', 'Looking Glass', 'Al Stewart'],
        songs: [
          { title: 'Sailing', artist: 'Christopher Cross' }, { title: 'What a Fool Believes', artist: 'The Doobie Brothers' },
          { title: 'Minute by Minute', artist: 'The Doobie Brothers' }, { title: "Takin' It to the Streets", artist: 'The Doobie Brothers' },
          { title: 'Real Love', artist: 'The Doobie Brothers' }, { title: 'This Is It', artist: 'Kenny Loggins' },
          { title: 'Heart to Heart', artist: 'Kenny Loggins' }, { title: 'Human Nature', artist: 'Michael Jackson' },
          { title: 'How Long', artist: 'Ace' }, { title: 'So into You', artist: 'Atlanta Rhythm Section' },
          { title: 'Africa', artist: 'Toto' }, { title: 'Baby Come Back', artist: 'Player' }, { title: 'Steal Away', artist: 'Robbie Dupree' },
          { title: 'Escape (The Piña Colada Song)', artist: 'Rupert Holmes' }, { title: 'Escape', artist: 'Rupert Holmes' },
          { title: 'The Piña Colada Song', artist: 'Rupert Holmes' }, { title: 'Year of the Cat', artist: 'Al Stewart' },
        ],
        want: { genres: ['rock', 'pop', 'soul'], decades: ['1970s', '1980s'], energy: 2, tags: ['chill', 'summer'], avoid: ['angry', 'dark'] },
        lines: { great: 'Captain Dave is steering an imaginary yacht across the roof.', bad: 'Captain Dave lowers his sunglasses. That was not yacht rock.' },
      },
      {
        name: 'Tina',
        who: "Wearing her mom's old leg warmers",
        text: "Give me an '80s song I can sing at the top of my lungs!",
        want: { genres: [], decades: ['1980s'], energy: null, tags: ['singalong', 'party', 'nostalgic'], avoid: ['sad'] },
        lines: { great: 'Tina is belting every word into a breadstick microphone.', bad: "Tina stops dancing. That wasn't the '80s." },
      },
      {
        name: 'Marco',
        who: 'Sunglasses on, after dark',
        text: 'Turn it up! I want a house track that makes the whole roof bounce.',
        want: { genres: ['edm'], decades: [], energy: 3, tags: ['party', 'night'], avoid: ['sad', 'slowdance'] },
        lines: { great: 'Marco has his hands up and the whole roof is bouncing with him.', bad: 'Marco takes off his sunglasses. That was not house.' },
      },
      {
        name: 'Valentina Vane',
        who: 'Influencer with 9 million followers',
        text: "Hi besties! I need a pop hit from the 2020s for my followers. Make it go viral!",
        want: { genres: ['pop'], decades: ['2020s'], energy: null, tags: [], avoid: [] },
        lines: { great: 'Valentina is filming the whole roof singing along. 9 million followers are watching.', bad: "Valentina stops the livestream. 'That is SO not viral.'" },
      },
    ],
    encore: {
      name: 'The whole rooftop',
      who: 'Chanting for one more song',
      text: "ONE MORE SONG! Close out the night with a song the whole roof can scream along to!",
    },
  },
  // Gameday in Gainesville, for the first email. Upbeat, easy requests and a VIP who wants one song.
  '2026-11-07': {
    event: 'Gameday under the lights in Gainesville',
    scene: 'stadium',
    seconds: 25,
    vip: 4,
    requests: [
      {
        name: 'Madison',
        who: 'Freshman at her first gameday',
        text: "It's my first gameday EVER! Play something the whole stadium knows the words to!",
        want: { genres: [], decades: ANY_DECADE, energy: null, tags: ['singalong', 'party', 'hype'], avoid: ['sad', 'slowdance'] },
        lines: { great: 'Madison is screaming every word with 90,000 new best friends.', bad: 'Madison looks lost. So does the whole student section.' },
      },
      {
        name: 'Big Mike',
        who: 'Season tickets since 1996',
        text: 'Gimme a 2000s party anthem to get the student section jumping!',
        want: { genres: [], decades: ['2000s'], energy: null, tags: ['party', 'hype', 'singalong'], avoid: ['sad', 'slowdance'] },
        lines: { great: 'Big Mike is jumping so hard the bleachers are shaking.', bad: 'Big Mike sat down. Big Mike never sits down.' },
      },
      {
        name: 'Jaylen',
        who: 'Front row of the student section',
        text: 'The student section wants some Kodak! Play any Kodak Black song!',
        artist: 'Kodak Black',
        want: { genres: ['hiphop'], decades: ['2010s', '2020s'], energy: null, tags: ['hype', 'party'], avoid: ['sad', 'slowdance'] },
        lines: { great: 'The whole student section is rapping every word with Jaylen.', bad: 'Jaylen shakes his head. That was not Kodak.' },
      },
      {
        name: 'Grandma Jo',
        who: 'Tailgating since sunrise',
        text: "Play an oldie I can dance to! Something happy from the '60s, '70s or '80s!",
        want: { genres: [], decades: ['1960s', '1970s', '1980s'], energy: null, tags: ['happy', 'party', 'singalong'], avoid: ['sad'] },
        lines: { great: 'Grandma Jo is dancing in the aisle and the whole row joined in.', bad: 'Grandma Jo went back to the tailgate.' },
      },
      {
        name: 'The Head Coach',
        who: 'Just ran out of the tunnel',
        text: 'End of the third quarter. You know the song. Play ‘I Won’t Back Down’!',
        exact: { title: "I Won't Back Down", artist: 'Tom Petty' },
        maxPoints: 200, // the right song is worth 200, VIP and streak bonuses included
        want: { genres: ['rock'], decades: ['1980s'], energy: null, tags: ['epic', 'singalong'], avoid: [] },
        lines: { great: 'The whole stadium locks arms and sings every word. Coach is fired up.', bad: 'Coach threw his headset. That was not the song.' },
      },
    ],
    encore: {
      name: 'The whole crowd',
      who: 'Chanting for one more song',
      text: "ONE MORE SONG! Send everybody home happy with the biggest singalong you've got!",
    },
  },
};
