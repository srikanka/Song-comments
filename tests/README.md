# Tests

Run before every merge, and before every Mac app update:

    node tests/run.js                                   # the phone app
    node tests/run.js --mac path/to/mac/index.html      # both apps (about a minute and a half)
    node tests/run.js --only undo,count                 # just some, while working

It ends with `ALL PASSED` (exit code 0) or lists what failed (exit code 1). Needs Node and Playwright with Chromium. The phone app is also tested on GitHub for every pull request.

| Suite | What it protects |
| --- | --- |
| `controls` | like and unlike, a refused like, skip, previous, a song played to its end, reopening the app, Spotify's recently played list, where a song usually gets skipped, the Aurora / Classic switch |
| `undo` | Dislike, Undo, and taking the song out of other playlists afterwards |
| `count` | a play counts after 30 seconds of listening, once |
| `lost` | plays Spotify's list leaves out still count, and none counts twice |
| `sync` | two devices share plays, skips, wrong videos and songs marked to play more often |
| `youtube` | a video one device looked up isn't searched again by the other |
| `playlists` | the GM playlists page: sorting, search, playing in the order shown, queueing, songs marked to play more often on top, heard and disliked songs leaving the Genres Mix at once (disliked ones on Spotify too), and that browsing costs no Spotify requests |
| `translate` | comments in other languages, also typed in English letters, get their English line, and English ones cost no request |
| `status`, `mix` | the Spotify and YouTube icons, requests left and time blocked, which part of the app asked for which playlist, reading only the new end of a changed playlist, playlist changes kept while Spotify refuses, the morning mix card, turning notifications on and off, the new mix message |

- When an app change alters what a suite checks, change the suite in the same pull request, and add a check for anything new that writes data. Raise the suite's number in `run.js` when you add checks.
- Don't skip or loosen a check to get a pass. If one fails without your change too, say so and fix it first.
- This repository is public: made-up songs and numbers only. No listening data, no keys, and not the Mac app's file.
- `suites/harness.js` holds the stand-ins for Spotify, YouTube, AppleScript and the Mac's files; `suites/github.js` the one for GitHub. An app that starts calling something new needs it answered there.
- Tested in Chromium, not on a real iPhone or Mac.
