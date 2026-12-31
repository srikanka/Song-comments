// Stand-ins for Spotify, YouTube, GitHub, AppleScript and the Mac's files. All songs, comments and counts are made up.
// APP_PHONE / APP_MAC = the index.html to test. p.errs = errors on the page.
const { chromium } = require('playwright'); const fs = require('fs');
// Lets a test read the app's own variables: E('cur.name'). Only in the copy the test opens.
const page_ = kind => { let s = fs.readFileSync(kind === 'phone' ? process.env.APP_PHONE : process.env.APP_MAC, 'utf8'); if (kind === 'phone') s = s.replace('env(safe-area-inset-bottom)', '34px').replace('env(safe-area-inset-top)', '59px');
  const k = kind === 'phone' ? s.lastIndexOf('\n}\n</script>') : s.indexOf("const desktop = await claude.use('desktop');"); if (k < 0) throw Error('The app file changed shape: see page_() in tests/suites/harness.js'); return s.slice(0, k) + '\n;Object.assign(window,{E:x=>eval(x)});\n' + s.slice(k); };
const ok = (n, c, x = '') => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : x); if (!c) process.exitCode = 1; };
const DAY = 86400, now = Math.floor(Date.now() / 1000);
const T = 't', songs = {
  a: { id: 'aaaaaaaaaaaaaaaaaaaaaa', name: 'Night Drive (From "Midnight City Lights")', artist: 'Ravi Lane', img: 'a' },
  b: { id: 'bbbbbbbbbbbbbbbbbbbbbb', name: 'Afterglow', artist: 'Mira Vale', img: 'b' } };
const item = s => ({ id: s.id, uri: 'spotify:track:' + s.id, name: s.name, type: 'track', duration_ms: 215000, artists: [{ id: 'art' + s.img, name: s.artist }], album: { id: 'alb', name: 'Album', release_date: '2022-01-01', album_type: 'album', images: [{ url: 'https://i.scdn.co/image/' + s.img, width: 640 }] }, external_ids: {} });
function world(o = {}) {
  const w = { cur: 'a', t0: Date.now() - 60000, playing: true, rep: 'off', shf: false, calls: [], liked: !!o.liked, cast: false };
  const names = o.pls || ['GM · Alternative'];
  const pls = [...names, 'Disliked'].map((n, i) => ({ id: 'pl' + i, name: n, snapshot_id: 's' + i, owner: { id: 'me' }, tracks: { total: 1 }, items: { total: 1 } }));
  w.api = (m, url, body) => {
    const u = new URL(url), p = u.pathname.replace('/v1/', '');
    if (u.host === 'api.spotify.com') {
      if (m !== 'GET') { w.calls.push(m + ' ' + p + u.search);
        if (p === 'me/player/seek') w.t0 = Date.now() - +u.searchParams.get('position_ms');
        if (w.noPrev && p === 'me/player/previous') return { status: 204, text: '' };
        if (p === 'me/player/next' || p === 'me/player/previous') { w.cur = w.cur === 'a' ? 'b' : 'a'; w.t0 = Date.now(); }
        if (p === 'me/player/repeat') w.rep = u.searchParams.get('state'); if (p === 'me/library') w.liked = m === 'PUT';
        return { status: 204, text: '' }; }
      if (p === 'me') return J({ id: 'me' });
      if (p === 'me/player') return J({ is_playing: w.playing, progress_ms: Date.now() - w.t0, item: item(songs[w.cur]), repeat_state: w.rep, shuffle_state: w.shf, device: w.cast ? { id: 'tv', name: 'Living Room TV', type: 'TV', volume_percent: 40 } : { id: 'ph', name: 'iPhone', type: 'Smartphone' }, context: null });
      if (p === 'me/player/queue') return J({ currently_playing: item(songs[w.cur]), queue: [item(songs[w.cur === 'a' ? 'b' : 'a'])] });
      if (p === 'me/player/devices') return J({ devices: [{ id: 'tv', name: 'Living Room TV', type: 'TV' }] });
      if (p === 'me/library/contains') return J([w.liked]);
      if (p === 'me/playlists') return J({ items: pls, next: null, total: pls.length });
      const k = /^playlists\/pl(\d+)/.exec(p); if (k) return J({ items: +k[1] < names.length ? Object.values(songs).map(s => ({ item: item(s), track: item(s) })) : [], next: null, total: 2 });
      return J({ items: [], tracks: { items: [] }, artists: { items: [] }, genres: [] });
    }
    if (/googleapis\.com\/youtube/.test(url)) {
      if (/commentThreads/.test(url)) return J({ items: ['This song takes me straight back to driving home at 2 am with the windows down. Nothing else sounds like it.', 'Who else is here after the concert?', 'The second verse is so underrated, I replay it every time.', 'My dad played this in the car every summer.', 'You are driving at night on an empty road next to the sea. The radio plays this song and for a moment nothing else matters. You are driving at night on an empty road next to the sea. The radio plays this song and for a moment nothing else matters. You are driving at night on an empty road next to the sea. The radio plays this song and for a moment nothing else matters. You are driving at night on an empty road next to the sea. The radio plays this song and for a moment nothing else matters. You are driving at night on an empty road next to the sea. The radio plays this song and for a moment nothing else matters. You are driving at night on an empty road next to the sea. The radio plays this song and for a moment nothing else matters. You are driving at night on an empty road next to the sea. The radio plays this song and for a moment nothing else matters. You are driving at night on an empty road next to the sea. The radio plays this song and for a moment nothing else matters. You are driving at night on an empty road next to the sea. The radio plays this song and for a moment nothing else matters. '].map((t, i) => ({ id: 'c' + i, snippet: { totalReplyCount: i === 0 || i === 4 ? 3 : 0, topLevelComment: { id: 'c' + i, snippet: { authorDisplayName: '@user' + i, authorProfileImageUrl: '', publishedAt: '2024-01-01T00:00:00Z', textDisplay: t, textOriginal: t, likeCount: 900 - i } } }, replies: { comments: i === 0 || i === 4 ? [1,2,3].map(k => ({ snippet: { authorDisplayName: '@re' + k, publishedAt: '2024-01-02T00:00:00Z', textDisplay: 'I agree with this so much, every single time I hear it', likeCount: 200 } })) : [] } })) });
      if (/videos/.test(url)) return J({ items: [{ id: 'vid00000001', snippet: { title: 'Night Drive Official Video', channelTitle: 'x' }, statistics: { commentCount: '50', viewCount: '100' }, contentDetails: { duration: 'PT3M35S' } }] });
      return J({ items: [{ id: { videoId: 'vid00000001' }, snippet: { title: songs[w.cur].name + ' Official Video ' + songs[w.cur].artist, channelTitle: songs[w.cur].artist } }] });
    }
    if (/lrclib/.test(url) && o.nolyr) return J([]); if (/lrclib/.test(url)) return J({ syncedLyrics: Array.from({ length: 40 }, (_, i) => `[0${Math.floor(i * 5 / 60)}:${String(i * 5 % 60).padStart(2, '0')}.00] City lights are calling me tonight ${i}`).join('\n') });
    return { status: 404, text: '{}' };
  };
  const cover = k => fs.readFileSync(__dirname + '/' + (k === 'b' ? 'b' : 'a') + '.png');
  const J = j => ({ status: 200, text: JSON.stringify(j) });
  const id = songs.a.id;
  w.store = { cfg: { apiKey: 'k', cid: 'c'.repeat(32), ghTok: 'x' }, auth: { at: 'x', rt: 'y', exp: Date.now() + 9e6, sc: 'user-modify-playback-state user-library-modify playlist-modify-private user-read-recently-played user-library-read' },
    psAt: Date.now(), psLog: { t: { [id]: [21, now - 200 * DAY, now - 12 * DAY, now - 20 * DAY, 0, 9, 2, 3] }, through: now - 3600, updated: now - 3600, dist: Array.from({ length: 500 }, (_, i) => 40 - Math.floor(i / 13)).sort((a, b) => b - a), gr: { at: now, g: ['Alternative'], d: [Array.from({ length: 300 }, (_, i) => i < 9 ? 30 - i : 5)], m: { [id]: [0] } }, mx: { at: now - 40000, s: { [id]: ['o', 'Alternative', 21, now - 12 * DAY, now - 300 * DAY, 0, 1, 300] } } } };
  w.cover = cover; return w;
}
async function phone(b, w, opt = {}) { const html = page_('phone');
  const c = await b.newContext({ viewport: { width: opt.w || 440, height: opt.h || 880 }, hasTouch: true, isMobile: true, deviceScaleFactor: opt.dsf || 1 }); const p = await c.newPage(); p.errs = []; p.on('pageerror', e => { if (e.message !== 'no') p.errs.push(e.message); }); // 'no' = the stand-in's own refusal
  await p.route('**/*', r => { const u = r.request().url();
    if (u.startsWith('http://app.test/')) return r.fulfill({ contentType: 'text/html', body: html });
    if (u.startsWith('https://i.scdn.co/')) return r.fulfill({ contentType: 'image/png', headers: { 'access-control-allow-origin': '*' }, body: w.cover(u.slice(-1)) });
    const x = w.api(r.request().method(), u, r.request().postData()); return r.fulfill({ status: x.status, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }, contentType: 'application/json', body: x.text }); });
  await p.addInitScript(s => { for (const k in s) if (!localStorage.getItem('sc.' + k)) localStorage.setItem('sc.' + k, JSON.stringify(s[k])); }, w.store);
  await p.goto('http://app.test/'); await p.waitForTimeout(opt.wait || 5000); return p;
}
async function mac(b, w, opt = {}) { const html = page_('mac');
  const c = await b.newContext({ viewport: { width: opt.w || 460, height: opt.h || 780 }, deviceScaleFactor: opt.dsf || 1 }); const p = await c.newPage(); p.errs = []; p.on('pageerror', e => { if (e.message !== 'no') p.errs.push(e.message); }); // 'no' = the stand-in's own refusal
  await p.exposeFunction('__exec', async (cmd, input) => {
    const all = cmd + '\n' + (input || '');
    if (/osascript/.test(cmd)) {
      if (/next track|previous track/.test(cmd)) { w.calls.push(/next/.test(cmd) ? 'AS next' : 'AS previous'); if (w.noPrev && /previous/.test(cmd)) return { code: 0, stdout: '', stderr: '' }; if (/previous/.test(cmd) && Date.now() - w.t0 > 3000) { w.t0 = Date.now(); return { code: 0, stdout: '', stderr: '' }; } w.cur = w.cur === 'a' ? 'b' : 'a'; w.t0 = Date.now(); return { code: 0, stdout: '', stderr: '' }; }
      if (/get id of current track/.test(cmd)) return { code: 0, stderr: '', stdout: 'spotify:track:' + songs[w.cur].id + '\n' };
      if (/set player position/.test(cmd)) { const t = +/position to ([\d.]+)/.exec(cmd)[1]; w.t0 = Date.now() - t * 1000; w.calls.push('AS seek ' + t); return { code: 0, stdout: '', stderr: '' }; }
      if (/player position/.test(all)) { const s = songs[w.cur]; return { code: 0, stderr: '', stdout: ['playing', 'spotify:track:' + s.id, s.name, s.artist, 'Album', 'https://i.scdn.co/image/' + s.img, (Date.now() - w.t0) / 1000, 215000].join('\n') }; }
      return { code: 0, stdout: '', stderr: '' };
    }
    if (/base64/.test(cmd) && /i\.scdn/.test(cmd)) return { code: 0, stderr: '', stdout: w.cover(/image\/(\w)/.exec(cmd)[1]).toString('base64') };
    if (/^curl/.test(cmd)) { const m = /-X (\w+)/.exec(cmd)?.[1] || 'GET', u = /'(https?:[^']+)'\s*$/.exec(cmd)?.[1]; if (!u) return { code: 1, stdout: '', stderr: '' }; const x = w.api(m, u, input); return { code: 0, stderr: '', stdout: (/-D -/.test(cmd) ? 'HTTP/2 ' + x.status + '\r\nx: y\r\n\r\n' : '') + x.text + '\n' + x.status }; }
    return { code: 1, stdout: '', stderr: '' };
  });
  const files = { 'config.json': JSON.stringify(w.store.cfg) }; for (const k in w.store) if (k !== 'cfg') files[k + '.json'] = JSON.stringify(w.store[k]);
  await p.addInitScript(files => {
    const n = f => f.split('/').pop(), rej = () => Promise.reject(new Error('no'));
    const D = { app: { dock: { setIcon: async () => {} } }, window: { setOptions: async () => {} }, os: { homedir: async () => '/Users/x' }, permissions: { state: async () => 'granted', request: async () => ({}), manage() {} },
      childProcess: { exec: (c, o) => window.__exec(c, /sync\.out/.test(c) ? files['sync.out'] : o?.input || ''), spawn: rej },
      fs: { mkdir: async () => {}, readdir: async () => Object.keys(files).map(name => ({ name, isFile: true })), readFile: async f => { if (files[n(f)] == null) throw new Error('no'); return files[n(f)]; }, writeFile: async (f, d) => { files[n(f)] = d; }, rename: async (a, b) => { files[n(b)] = files[n(a)]; }, exists: async f => n(f) in files, stat: rej, rm: async () => {}, copyFile: async () => {} } };
    window.claude = { use: async () => D };
  }, files);
  await p.route('**/*', r => r.request().url().startsWith('http://app.test/') ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort());
  await p.goto('http://app.test/'); await p.waitForTimeout(opt.wait || 6000); return p;
}
// Which app: node <suite>.js phone|mac
const kind = process.argv[2] === 'mac' ? 'mac' : 'phone';
module.exports = { chromium, world, phone, mac, ok, kind, open: kind === 'mac' ? mac : phone, songs, item };
