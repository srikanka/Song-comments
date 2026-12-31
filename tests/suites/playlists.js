// The GM playlists page: covers, sorting, search, play in the order shown, queue. All from GitHub's copy, so browsing asks Spotify for nothing.
const { chromium, world, ok, kind: k, open, songs } = require('./harness.js'), P = k === 'phone', W8 = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, ms = 8000) => { const t = Date.now(); for (;;) { const v = await f(); if (v || Date.now() - t > ms) return v; await W8(120); } };
const id = c => c.repeat(22), DAY = 86400, now = Math.floor(Date.now() / 1000), art = c => c.repeat(24);
const S = { a: [songs.a.id, songs.a.name, songs.a.artist, now - 9 * DAY, art('a')], c: [id('c'), 'Coral', 'Mira Vale', now - 2 * DAY, art('b')], d: [id('d'), 'Disliked One', 'Somebody', now - DAY, art('c')], e: [id('e'), 'Énergie', 'Lune, Ravi Lane', now - 30 * DAY, art('d'), id('f')], g: [id('g'), 'Brisk', 'Zed', now - 5 * DAY, ''] };
const many = Array.from({ length: 150 }, (_, i) => [('m' + String(i).padStart(3, '0')).padEnd(22, 'x'), 'Tune ' + (i + 1), 'Band', now - 40 * DAY, art('a')]);
const lists = { v: 1, p: [{ id: 'p1', n: 'GM · Rock', at: now - 3600, s: [S.a, S.c, S.d, S.e, S.g] }, { id: 'p2', n: 'GM · Long', at: now - 3600, s: many }] };
(async () => { const b = await chromium.launch();
 const app = async (o = {}) => { const w = world(); w.bodies = []; const real = w.api, t = w.store.psLog.t;
  t[S.c[0]] = [5, now - 90 * DAY, now - 40 * DAY, 0]; t[id('f')] = [9, now - 90 * DAY, now - 3 * DAY, 0]; // Énergie was played under its other id
  w.store.plList = [{ id: 'dis', name: 'Disliked', snap: 's' }]; w.store.plAt = Date.now(); w.store.idx = { dis: { snap: 's', uris: ['spotify:track:' + S.d[0]], at: Date.now() } };
  w.api = (m, u, x) => { if (/gm_songs\.json/.test(u)) { w.gh = (w.gh || 0) + 1; return { status: 200, text: JSON.stringify(lists) }; }
   if (/api\.spotify\.com/.test(u)) { w.sp = (w.sp || 0) + 1; if (/me\/player\/play/.test(u)) { w.bodies.push(x); if (o.idle && !/device_id/.test(u)) { w.calls.push('refused'); return { status: 404, text: '{}' }; } } } return real(m, u, x); };
  const p = await open(b, w, { h: P ? 956 : 820, wait: 4500 }), E = s => p.evaluate(s => E(s), s); await W8(1500); w.calls.length = 0; return { w, p, E, names: () => E(`[...$('gmL').querySelectorAll('.gmt b')].map(x => x.textContent)`) }; };
 const sort = (E, v) => E(`$('gmSort').value = '${v}', $('gmSort').onchange()`), shot = async (p, n) => p.screenshot({ path: k + '-' + n + '.png' });
 const jobs = {
  browse: async () => { const { w, p, E, names } = await app(); const sp0 = w.sp; await E(`$('gmBtn').click()`);
   ok(k + ' lists the playlists, counts without the disliked song', await until(async () => (await names()).join() === 'Rock,Long') && /^4 songs · 1 never played$/.test(await E(`$('gmL').querySelector('small').textContent`)), JSON.stringify([await names(), await E(`$('gmL').textContent`)]));
   await W8(900); await shot(p, 'list'); await E(`$('gmL').querySelector('button').click()`);
   ok(k + ' opens least recently played first: never played on top, the one playing last', (await names()).join() === ['Brisk', 'Coral', 'Énergie', songs.a.name].join(), await names());
   ok(k + ' shows plays, also for a song played under its other id', /9 plays · 3d ago/.test(await E(`$('gmL').children[2].textContent`)) && /Never played/.test(await E(`$('gmL').firstChild.textContent`)), await E(`$('gmL').textContent`));
   ok(k + ' the playing song is marked', await E(`$('gmL').querySelectorAll('li.on').length === 1 && $('gmL').querySelector('li.on').textContent.startsWith('Night Drive')`));
   ok(k + ' covers show', await until(() => E(`$('gmL').querySelectorAll('.gmcov img[src]').length === 3 && $('gmL').querySelector('.gmcov img[src]').naturalWidth > 0`)), await E(`$('gmL').innerHTML.slice(0, 900)`)); await shot(p, 'songs');
   for (const [v, want] of [['added', ['Coral', 'Brisk', songs.a.name, 'Énergie']], ['added0', ['Énergie', songs.a.name, 'Brisk', 'Coral']], ['most', [songs.a.name, 'Énergie', 'Coral', 'Brisk']], ['title', ['Brisk', 'Coral', 'Énergie', songs.a.name]], ['list', [songs.a.name, 'Coral', 'Énergie', 'Brisk']]]) { await sort(E, v); ok(k + ' sort: ' + v, (await names()).join() === want.join(), await names()); }
   await E(`$('gmFind').value = 'energie lane', $('gmFind').oninput()`); ok(k + ' search ignores accents, finds by artist too', await until(async () => (await names()).join() === 'Énergie'), await names());
   await E(`$('gmBack').click()`); ok(k + ' back to the playlists', (await names()).join() === 'Rock,Long', await names());
   ok(k + ' browsing asks Spotify for nothing but what is playing', w.gh === 1 && !w.calls.length && w.sp - sp0 <= (P ? 8 : 3), JSON.stringify([w.gh, w.sp - sp0, w.calls])); ok(k + ' browse: no errors', !p.errs.length, p.errs.join()); },
  play: async () => { const { w, p, E, names } = await app(); await E(`$('gmBtn').click()`); await until(async () => (await names()).length === 2); await E(`$('gmL').querySelectorAll('button')[1].click()`);
   ok(k + ' a long playlist starts with part of it', (await names()).length >= 60 && (await names()).length < 150, (await names()).length); await until(async () => { await E(`$('gmSheet').scrollTop = 1e6`); return (await names()).length === 150; }); ok(k + ' and the rest comes with scrolling', (await names()).length === 150, (await names()).length);
   await E(`$('gmL').children[69].querySelector('.gmr').click()`); await until(() => w.bodies.length); const u = JSON.parse(w.bodies[0]).uris;
   ok(k + ' tapping a song plays it, then the ones under it', w.bodies.length === 1 && u.length === 81 && u[0] === 'spotify:track:' + many[69][0] && u[80] === 'spotify:track:' + many[149][0], w.bodies);
   await W8(300); await E(`$('gmPlay').click()`); await until(() => w.bodies.length > 1); ok(k + ' the play button starts from the top, 100 songs at most', JSON.parse(w.bodies[1]).uris.length === 100 && JSON.parse(w.bodies[1]).uris[0] === 'spotify:track:' + many[0][0]);
   w.calls.length = 0; await E(`$('gmL').querySelector('.t3q').click()`); ok(k + ' + adds one song to the queue, once', await until(() => E(`$('gmL').querySelector('.t3q').classList.contains('done')`)) && w.calls.filter(c => /POST me\/player\/queue/.test(c)).length === 1, w.calls); ok(k + ' play: no errors', !p.errs.length, p.errs.join()); },
  idle: async () => { const { w, p, E, names } = await app({ idle: true }); await E(`$('gmBtn').click()`); await until(async () => (await names()).length === 2); await E(`$('gmL').querySelector('button').click()`); await E(`$('gmL').querySelector('.gmr').click()`); await W8(2600);
   ok(k + ' nothing active: ' + (P ? 'starts on the one device that is open' : 'starts Spotify, then sends the list again'), P ? w.calls.some(c => /PUT me\/player\/play\?device_id=tv/.test(c)) : w.bodies.length === 2, JSON.stringify([w.calls, w.bodies])); ok(k + ' idle: no errors', !p.errs.length, p.errs.join()); } };
 const pick = process.argv[3]; await Promise.all(Object.entries(jobs).filter(([n]) => !pick || n === pick).map(([n, j]) => j().catch(e => ok(k + ' ' + n, false, e.stack)))); await b.close(); })();
