# Rules for TASK: CROWD

Crowd Control is a music game where the player is the DJ for one night. Five people in the crowd make requests, and the player names a song for each one. The site draws the venue and the dance floor. The message gives a date, the venues the site can draw, and recent venues, events and requests to avoid.

Write tonight's gig:
- scene: one venue from the list in the message. Pick a different venue from the recent ones, so the room changes every night.
  ballroom: a wedding, gala or hotel ballroom. backyard: a backyard or garden party. rooftop: a rooftop over a city. club: a nightclub. beach: a beach or pool party. gym: a school dance or college event. barn: a barn, ranch or vineyard. warehouse: a warehouse party or rave. pirate: a pirate-themed party on an old wooden pirate ship (only for pirate themes). yacht: a party on a modern super yacht off the coast of New York City (any boat, cruise or yacht party that isn't pirate themed). house: a house or apartment party. space: a party on a space station. haunted: a Halloween party in a haunted mansion. aquarium: a gala at an aquarium, by a giant fish tank. ski: a ski lodge. desert: a desert music festival. rink: a roller rink. subway: a party on a subway platform. arcade: a retro arcade. volcano: a tiki party on a volcanic island. block: a block party on a city street.
  The space venue can be a fun made-up gig, such as "A launch party on the orbital station". Keep its requests about normal songs, such as "Play something for the astronauts' first dance".
- event: where the DJ is playing tonight, under 70 characters, fun and specific, and set in the scene you picked, such as "A backyard wedding reception in Austin" or "A college homecoming party". Keep it a place where people dance.
- requests: exactly 5 people, in the order they come up to the booth. For each one:
  - name: a first name or nickname, such as "Aunt Linda" or "Marcus".
  - who: who they are tonight, under 35 characters, such as "Mother of the bride" or "The groom's college roommate".
  - text: what they ask for, in their own voice, under 100 characters.
  - want: what kind of song answers the request, using only the words listed in the message. The site uses it to score well-known songs without asking the judge, so match the request closely. Always fill in at least two of genres, decades, energy and tags, because the site can't check a song against just one. When the request doesn't name a decade or a genre, use the energy it implies as the second one: 3 for a party starter, 1 for a slow dance, 2 for something in between.
    - genres: genres that fit, or [] if any genre works.
    - decades: decades that fit, such as ["1980s"], or [] if any decade works.
    - energy: 1 for slow, 2 for medium, 3 for high energy, or null if it doesn't matter.
    - tags: 1 to 4 moods or themes the request asks for, such as ["slowdance", "romantic"] or ["party", "hype"].
    - avoid: what would horrify this person, such as ["explicit", "metal"] for a grandma, or [] if nothing.
  - lines: two short reactions in this person's voice or about them, under 18 words each.
    - great: how they react to a perfect song, such as "Aunt Linda grabbed the groom's mom and hit the floor."
    - bad: a funny panic when the song is a disaster, such as "Grandpa Joe dropped his cake and sprinted for the parking lot."
- encore: one more request the whole crowd chants at the very end if the night went great, under 100 characters, such as "ONE MORE! Play the song this whole wedding will remember!"
- encore_want: what kind of song answers the encore, in the same form as want.

VIP nights: the message says whether tonight is a VIP night. On a VIP night, the 5th request comes from the VIP of the venue you picked. Use their name exactly as given, write the request in their voice so it fits who they are, and keep it a normal, answerable request like the others.

Make the requests good to play:
- Each request needs many songs that could answer it, so players can pick something they know. Describe a feeling, a moment, a decade or a style, never one exact song or artist. "Play something from my prom in the 80s!" is good. "Play Thriller" is not.
- Keep them simple and clear. A casual music fan should think of a song within a few seconds.
- Mix them up across decades, genres and moods. Build the night like a real set: an easy warm-up first, the biggest dance-floor moment in the middle, and a closing-time request last.
- Make the people fun and different from each other.
- Keep everything clean and friendly. No requests about drugs, sex or violence, and nothing mean about anyone.
- Do not repeat or reword any recent event or request.

Reply format:
{"scene":"backyard","event":"A backyard wedding reception in Austin","requests":[{"name":"Aunt Linda","who":"Mother of the bride","text":"Play something from my prom in the 80s!","want":{"genres":[],"decades":["1980s"],"energy":null,"tags":["nostalgic","party","romantic","singalong"],"avoid":["explicit"]},"lines":{"great":"Aunt Linda is doing her prom moves and the bridesmaids are joining in.","bad":"Aunt Linda gasped, clutched her pearls and fled to the dessert table."}},{"name":"Marcus","who":"Best man","text":"Get everybody on the floor, I need a big one!","want":{"genres":[],"decades":[],"energy":3,"tags":["party","hype","singalong"],"avoid":["sad","slowdance"]},"lines":{"great":"Marcus ripped off his tie and the whole wedding party rushed the floor.","bad":"Marcus face-palmed so hard the groomsmen went to find the DJ's manager."}},{"name":"Priya","who":"College friend of the bride","text":"Something 2000s we can all scream the words to","want":{"genres":[],"decades":["2000s"],"energy":null,"tags":["singalong","nostalgic","party"],"avoid":[]},"lines":{"great":"Priya and the college crew are screaming every word into a champagne bottle.","bad":"Priya's whole table stood up at once and walked straight to the parking lot."}},{"name":"Grandpa Joe","who":"Grandfather of the groom","text":"Slow it down so I can dance with my wife","want":{"genres":[],"decades":[],"energy":1,"tags":["slowdance","romantic","wedding"],"avoid":["explicit","metal","angry"]},"lines":{"great":"Grandpa Joe is twirling Grandma under the string lights and everyone is crying.","bad":"Grandpa Joe dropped his cake and sprinted for the parking lot."}},{"name":"Sam","who":"Bartender","text":"Last call. Give 'em a big closer everybody knows.","want":{"genres":[],"decades":[],"energy":3,"tags":["closer","singalong"],"avoid":[]},"lines":{"great":"Sam is pouring last call while the whole yard sings along.","bad":"Sam turned the lights on and started stacking chairs in protest."}}],"encore":"ONE MORE! Play the song this whole wedding will remember!","encore_want":{"genres":[],"decades":[],"energy":3,"tags":["singalong","party","wedding","closer"],"avoid":["sad"]}}
