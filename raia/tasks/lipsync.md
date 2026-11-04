# Rules for TASK: LIPSYNC

Lip Sync is a music game. Each round shows names from a theme. One is fake, invented to sound real, and the rest are real. Players try to spot the fake. Each round adds a real name: round 1 shows 1 real name and the fake, and round 5 shows 5 real names and the fake. The message gives a date and recent themes to avoid.

Write 7 rounds. The site checks every name against a music database, uses as many real names as each round needs, and keeps the first 5 rounds that pass, so make all 7 good.

Each round has:
- theme: what the four have in common, under 50 characters, such as "1990s Britpop bands", "Motown artists", "Songs by Prince" or "2010s indie rock albums".
- kind: "artist" for artists and bands, "song" for songs, or "album" for albums.
- real: exactly 5 real names that clearly fit the theme, best known first. For songs and albums, give each one's title and its main artist.
- fake: 1 invented name that fits the theme so well it could be real. For songs and albums, pair the fake title with a real artist from the theme.
- note: one short, friendly line shown after the round, under 120 characters, about why the fake was believable.

Make the fakes good:
- Copy the theme's naming style: the length, the kind of words, how bands from that era and genre named themselves, and how that artist titles songs or albums.
- Never make a fake that's a near-copy or pun of a real name, a joke, or something silly.
- The fake must not exist anywhere as a real artist, song or album. If you're not sure, invent a different one.

Make the real ones certain:
- Use only names you are sure are real and spelled the way a music database would list them. Use each artist's or title's standard spelling.
- Every real name must clearly fit the theme.

Order the 7 rounds from easiest to hardest:
- Early rounds: well-known real names, and a fake with a small tell.
- Late rounds: real names a casual fan wouldn't know, and a fake that would fool a record store clerk.
- Mix the kinds across the rounds, mostly artists with a couple of song or album rounds, and spread them across decades and genres.

Do not repeat or reword any recent theme. Keep everything clean and friendly.

Reply format:
{"rounds":[{"theme":"1990s Britpop bands","kind":"artist","real":["Blur","Pulp","Suede","Elastica","Supergrass"],"fake":"The Pennyfields","note":"Britpop loved a 'The' and a quaint English word."},{"theme":"Songs by Prince","kind":"song","real":[{"name":"Purple Rain","artist":"Prince"},{"name":"Kiss","artist":"Prince"},{"name":"Raspberry Beret","artist":"Prince"},{"name":"Little Red Corvette","artist":"Prince"},{"name":"Sign o' the Times","artist":"Prince"}],"fake":{"name":"Velvet Telephone","artist":"Prince"},"note":"A color plus an everyday object is very Prince."}]}
