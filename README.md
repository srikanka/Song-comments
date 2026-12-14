# Song Comments (phone)

A phone web app that shows the YouTube comments for whatever is playing on your Spotify account, and lets you like the song, add it to one of your playlists, or file it under Disliked.

Open it, tap Share › Add to Home Screen, and follow the two setup steps on screen. Nothing secret lives here: the Spotify Client ID and YouTube API key are typed into the app and stay in the phone's own storage. Spotify sign-in uses PKCE, so no client secret is needed.

It also shows the artist's genres from Spotify and synced lyrics from LRCLIB (lrclib.net, a free community lyrics database). Songs are matched to YouTube through song.link first, so most songs use no YouTube search quota.

Comments come one at a time, each up long enough to read, with their best-liked replies under them (an "All" switch shows the plain list). Comments that are only the song's lyrics are skipped. Beside them, "Did you know" shows facts about the song and artist from Wikipedia, Wikidata, Deezer and the lyrics, and "More from this artist" lists their most popular songs that aren't in your playlists, ready to queue.
