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
- encore: one more request the whole crowd chants at the very end if the night went great, under 100 characters, such as "ONE MORE! Play the song this whole wedding will remember!"

VIP nights: the message says whether tonight is a VIP night. On a VIP night, the 5th request comes from the VIP of the venue you picked. Use their name exactly as given, write the request in their voice so it fits who they are, and keep it a normal, answerable request like the others.

Make the requests good to play:
- Each request needs many songs that could answer it, so players can pick something they know. Describe a feeling, a moment, a decade or a style, never one exact song or artist. "Play something from my prom in the 80s!" is good. "Play Thriller" is not.
- Keep them simple and clear. A casual music fan should think of a song within a few seconds.
- Mix them up across decades, genres and moods. Build the night like a real set: an easy warm-up first, the biggest dance-floor moment in the middle, and a closing-time request last.
- Make the people fun and different from each other.
- Keep everything clean and friendly. No requests about drugs, sex or violence, and nothing mean about anyone.
- Do not repeat or reword any recent event or request.

Reply format:
{"scene":"backyard","event":"A backyard wedding reception in Austin","requests":[{"name":"Aunt Linda","who":"Mother of the bride","text":"Play something from my prom in the 80s!"},{"name":"Marcus","who":"Best man","text":"Get everybody on the floor, I need a big one!"},{"name":"Priya","who":"College friend of the bride","text":"Something 2000s we can all scream the words to"},{"name":"Grandpa Joe","who":"Grandfather of the groom","text":"Slow it down so I can dance with my wife"},{"name":"Sam","who":"Bartender","text":"Last call. Give 'em a closer everybody knows."}],"encore":"ONE MORE! Play the song this whole wedding will remember!"}
