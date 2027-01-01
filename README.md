# Song Comments (phone)

A phone web app that shows the YouTube comments for whatever is playing on your Spotify account, and lets you like the song, add it to one of your playlists, or file it under Disliked.

Open it, tap Share › Add to Home Screen, and follow the two setup steps on screen. Nothing secret lives here: the Spotify Client ID and YouTube API key are typed into the app and stay in the phone's own storage. Spotify sign-in uses PKCE, so no client secret is needed.

It also shows the artist's genres from Spotify and synced lyrics from LRCLIB (lrclib.net, a free community lyrics database). Songs are matched to YouTube through song.link first, so most songs use no YouTube search quota.

Comments come one at a time, each up long enough to read, with their best-liked replies under them (an "All" switch shows the plain list). Comments that are only the song's lyrics are skipped. Beside them, "Did you know" shows facts about the song and artist from Wikipedia, Wikidata, Deezer and the lyrics, and "More from this artist" lists their most popular songs that aren't in your playlists, ready to queue.

Spotify's limits are shared by everything that uses the same developer account (this app, the Mac app and the Genres Mix jobs), so the app keeps its requests few: "More from this artist" asks Spotify's search for the artist's songs (10 per request) and looks up single titles only when needed, the artist list shows the next 5 songs you haven't liked, disliked or put in a playlist and looks up only those (Show the next 5 carries on), and ranks songs by Deezer, Last.fm or YouTube views, artist lookups are refused separately from now playing, likes and playlists, and the extras rest for 30 minutes whenever Spotify asks the app to slow down.

When Spotify won't take a playlist change (it answers "too many requests", or its last refusal hasn't run out yet), the change is kept on the phone and sent by itself once Spotify allows it again. This covers + Playlist, Dislike and taking a disliked song out of other playlists. If no answer came at all, the playlist is read again before the change is resent, so a song is never added twice. Other refusals, like a deleted playlist, show their error.

There are two looks, switched in Settings › Look: Classic, which a new phone starts with, and Aurora. Aurora takes up to three real colours from the album cover for each song (`coverCols` and `artGlow`) and never changes the cover itself. The choice is kept in the app's storage and in a cookie, so a full storage doesn't lose it. The fonts in `fonts/` are Outfit and, for Tamil, Catamaran, both under the [SIL Open Font License](https://openfontlicense.org).
