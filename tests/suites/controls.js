// The buttons and what they write down: like, skip, previous, a song played to its end, reopening, Spotify's own list.
const { chromium, world, ok, kind: k, open, songs, item } = require('./harness.js'), P = k === 'phone', W8 = ms => new Promise(r => setTimeout(r, ms));
const A = songs.a, B = songs.b, until = async (f, ms = 8000) => { const t = Date.now(); for (;;) { const v = await f(); if (v || Date.now() - t > ms) return v; await W8(120); } };
const wants = async (n, f, show) => ok(k + ' ' + n, await until(f), JSON.stringify(await show?.()));
(async () => { const b = await chromium.launch();
 const app = async (o = {}) => { const w = world(o); o.w?.(w); const p = await open(b, w, { h: P ? 956 : 820, wait: 4500 }), E = s => p.evaluate(s => E(s), s); w.calls.length = 0;
  return { w, p, E, on: s => until(() => E(`!cur.guess && cur.uri === ${JSON.stringify('spotify:track:' + s.id)}`)), log: s => E(`stOwn().filter(x => x.id === ${JSON.stringify(s.id)})`), pressed: () => E(`$('dLike').getAttribute('aria-pressed') === 'true'`), n: re => w.calls.filter(c => re.test(c)).length }; };
 const NEXT = P ? /POST me\/player\/next/ : /AS next/, PREV = P ? /POST me\/player\/previous/ : /AS previous/, LIB = /^PUT me\/library/, UNLIB = /^DELETE me\/library/;
 const jobs = {
  opens: async () => { const { p, E } = await app(); ok(k + ' opens with the song, its comments and its lyrics', await E(`dSong.textContent`).then(t => /Night Drive/.test(t)) && await E('st.items.length') > 0 && await until(() => E(`/City lights/.test($('dCur').textContent)`)), await E(`[dSong.textContent, st.items.length, $('dCur').textContent]`)); ok(k + ' opens without errors', !p.errs.length, p.errs.join()); },
  like: async () => { const { w, p, E, n, pressed } = await app(); const press = () => E(`$('dLike').click()`);
   await press(); await wants('like: saved in Liked Songs, heart lit', async () => w.liked && n(LIB) === 1 && await pressed(), () => w.calls);
   await until(() => E(`!$('plSheet').hidden`)); await E(`$('plClose').click()`); await press(); await wants('unlike: taken out, heart off', async () => !w.liked && n(UNLIB) === 1 && !await pressed(), () => w.calls);
   const real = w.api; w.api = (m, u, x) => m === 'PUT' && /me\/library/.test(u) ? { status: 403, text: '{"error":{"message":"no"}}' } : real(m, u, x); await W8(400); await press(); await W8(300);
   await wants('like refused by Spotify: heart goes off again', async () => !w.liked && !await pressed(), () => w.calls); ok(k + ' like: no errors', !p.errs.length, p.errs.join()); },
  skip: async () => { const { w, p, E, n, on, log } = await app(), cols = () => E(`['--q0', '--q1', '--q2', '--q3', '--ac'].map(k => document.documentElement.style.getPropertyValue(k)).join(' | ')`), c0 = await cols();
   await E('next.click()'); ok(k + ' skip: one skip, next song shows', await on(B) && n(NEXT) === 1, w.calls);
   await wants('the colours come from the cover and change with the song', async () => { const c = await cols(); return /^(rgb\([\d ]+\)( \| )?){5}$/.test(c0) && /^(rgb\([\d ]+\)( \| )?){5}$/.test(c) && c !== c0; }, async () => [c0, await cols()]);
   let l = await log(A); ok(k + ' skip at 1 minute of 3:35 is noted once, as a skip', l.length === 1 && l[0].sk === 1 && l[0].h > 55000 && l[0].h < 80000, JSON.stringify(l));
   await W8(3500); await E('next.click()'); await on(A); l = await log(B); ok(k + ' skip within seconds: a skip, not a play', l.length === 1 && l[0].sk === 1 && l[0].h < 20000 && !l[0].c, JSON.stringify(l));
   await W8(3500); w.t0 = Date.now() - 1000; w.calls.length = 0; if (P) await E('poll()'); await W8(1500); await E('prev.click()'); ok(k + ' previous: goes back', await on(B) && n(PREV) >= 1 && !n(NEXT), w.calls); ok(k + ' skip: no errors', !p.errs.length, p.errs.join()); },
  ends: async () => { const { w, p, E, on, log } = await app(); // near the end, then Spotify moves on by itself
   w.t0 = Date.now() - 209000; if (P) await E('poll()'); await W8(5000); w.cur = 'b'; w.t0 = Date.now(); if (P) await E('poll()'); await on(B); const l = await log(A); ok(k + ' song played to its end: noted once, not a skip', l.length === 1 && l[0].sk === 0 && l[0].h > 200000, JSON.stringify(l)); ok(k + ' end: no errors', !p.errs.length, p.errs.join()); },
  list: async () => { const at = Date.now() - 5 * 36e5, iso = t => new Date(t).toISOString(), D = 215000; // Spotify's recently played: one this device heard, one it didn't
   const { p, E, log } = await app({ w: w => { const real = w.api; w.store.lstat = [{ u: 'spotify:track:' + B.id, id: B.id, n: B.name, a: B.artist, an: [B.artist], ids: [], d: D, t: at - D, h: D, sk: 0, x: 0 }]; w.store.stFillAt = Date.now();
    w.api = (m, u, x) => /recently-played/.test(u) ? { status: 200, text: JSON.stringify({ items: [{ track: item(B), played_at: iso(at + 4000) }, { track: item(B), played_at: iso(at - 6 * 36e5) }] }) } : real(m, u, x); } });
   for (let i = 0; i < 2; i++) { await E(`LS.set('stFillAt', 0)`); await E('stFill(true)'); } const l = await log(B); ok(k + ' Spotify’s list: a missed play is added once, a known one isn’t doubled', l.length === 2 && l.filter(x => x.r).length === 1, JSON.stringify(l)); ok(k + ' list: no errors', !p.errs.length, p.errs.join()); },
  ...(P ? { reopen: async () => { const { p, E, log } = await app(); await E(`stSaveAt = 0`); await W8(2600); const t0 = await E('stNow.t'), n0 = await E('pcGet(cur).n'); await p.reload(); await W8(4500);
   ok('phone reopened in the same song: still one play', (await log(A)).length === 0 && Math.abs(await E('stNow.t') - t0) < 3000 && await E('pcGet(cur).n') === n0, JSON.stringify([await log(A), t0, await E('stNow.t'), n0, await E('pcGet(cur).n')])); ok('phone reopen: no errors', !p.errs.length, p.errs.join()); } } : {}) };
 const pick = process.argv[3]; await Promise.all(Object.entries(jobs).filter(([n]) => !pick || n === pick).map(([n, j]) => j().catch(e => ok(k + ' ' + n, false, e.message)))); await b.close(); })();
