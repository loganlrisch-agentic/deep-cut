# Song import from open chart data

These scripts add songs to `lib/songs/data/` from public chart and Spotify datasets. The rule is the same as for hand-added songs: a song goes in only when two independent sources agree on its year.

## Data (not committed: about 300 MB)

Put these in `scripts/song-import/data/`, or point `SONG_DATA` at a folder that has them:

| File | Source |
|---|---|
| `hot100-all.json` | Every Billboard Hot 100 week since 1958: github.com/mhollingshead/billboard-hot-100 (`all.json`) |
| `billboard-genre/*.csv` | Billboard genre charts (country, R&B/hip-hop, Latin, pop, rock, dance, gospel, jazz and more): github.com/abogatskiy/bibbloard (`raw/`) |
| `uk.csv` | Every UK singles chart week, 1952 to 2025: github.com/JackDanHollister/UkTop100Scrape, converted with `uk.py` |
| `spotify-160k.csv` | 160,000 Spotify tracks with release years and audio features, 1921 to 2020 (`data.csv` from the Kaggle "Spotify Dataset 1921-2020") |
| `spotify-artist-genres.csv` | Spotify genres per artist from the same dataset (`data_w_genres.csv`) |
| `spotify-30k.csv` | TidyTuesday 2020-01-21 `spotify_songs.csv` |
| `billboard-audio.csv` | TidyTuesday 2021-09-14 `audio_features.csv` (Spotify genres for Hot 100 artists) |
| `spotify-1m.tsv` | 1.2 million Spotify tracks with album release dates (Kaggle "Spotify 1.2M+ Songs", `tracks_features.csv`), cut down to name, artists, year, explicit and audio features |
| `spotify-recent.tsv` | Spotify release dates (to the day) from the daily top-50 charts in 73 countries, Oct 2023 to Jul 2024 (Kaggle "Top Spotify Songs in 73 Countries"), the most-streamed songs of 2023 and 2024, the 2020-21 global chart songs and the "Top 10000 songs 1950-now" playlist |
| `musicoset/` | MusicOSet metadata and song features: github.com/marianaossilva/DSW2019 |

## Steps

1. `python3 uk.py <UK workbook.xlsx> data/uk.csv`
2. `node charts.mjs`: merges every chart into `data/charts.json` (one row per song, first week on each chart).
3. `node build.mjs`: keeps the songs the list doesn't have and writes `data/candidates.json`.
4. `node write.mjs`: writes the song files in `lib/songs/data/` (`x26` to `x29`).
5. `node coverage.mjs`: how many Hot 100 songs the site can score without the judge, before and after.

`calib*.mjs`, `g3.mjs`, `e2.mjs` and `t1.mjs` measure each rule against the 12,000 hand-checked songs already in the list. Their numbers are summarized at the top of the files `write.mjs` produces.

## Rules

- **Year:** the first week on any chart and the earliest Spotify release must be the same year, and the first chart week must be from March onward. A song released late in a year often charts early the next, so a January or February chart week isn't trusted on its own. Measured on 4,684 hand-checked songs: 95.5% exact, 99.2% within a year, decade right 99.2%.
- **Genre:** the artist's other songs in the list from around the same time, checked against Billboard's genre charts and Spotify's artist genres. If the sources don't agree, the song is left out.
- **Energy:** Spotify's energy, danceability and mood numbers, checked against the artist's usual level. When they don't agree the song gets 2 (mid), so it is never more than one step off.
- **Tags:** only what is certain: the explicit flag from Spotify, and themes the title names outright ("Summer", "Midnight", "Money", "Cowboy"). No guessed moods.
- **Never famous:** imported songs never get `fav` or `anthem`, so they top out at CROWD_PLEASER.
- **Year, 2018 on:** a Spotify release date from on or before the song's first chart week and no more than 120 days earlier. 97.0% exact on 777 hand-checked songs (most misses are December singles the hand list dates to the next year's album).
- **Left out:** songs whose title is also the name of an artist the list knows ("The Prince" would take over "Prince"), holiday songs, remixes, live versions, medleys, double A-sides. Songs from 2021 on without a release date in these files are checked on Wikipedia by hand (`x30_recent_checked.js`).

## Lookups

Imported songs are marked `imported`. `findSong` and `songsMatching` try the hand-checked songs first, so an imported cover never takes a title, alias or typo match from a song the list already had.
