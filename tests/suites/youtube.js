// One set of YouTube lookups for both apps: what one device searched, the other doesn't search again. Two phones when there is no Mac app to test.
const { chromium, world, phone, mac, ok } = require('./harness.js'), { G, gh } = require('./github.js');
const M2 = !!process.env.APP_MAC, one = M2 ? mac : phone, first = M2 ? 'Mac' : 'phone 2';
(async () => { const b = await chromium.launch(); const E = (p, s) => p.evaluate(s => E(s), s);
  const mk = async (f, extra) => { const w = world({}), a = w.api; w.n = 0; w.sq = []; Object.assign(w.store, extra);
    w.api = (m, u, x) => { if (/spotify-genres-mix\/(git|contents\/yt)\//.test(u)) return gh(m, u, x); if (/youtube\/v3\/search/.test(u)) { w.n++; w.sq.push(decodeURIComponent(u.split('?')[1]).slice(0, 160)); if (w.none) return { status: 200, text: '{"items":[]}' }; } return a(m, u, x); };
    return [w, await f(b, w, { wait: 7000 })]; };
  const key = p => E(p, `sySong(cur.name, cur.artist)`), sync = p => E(p, 'sySync({force:true}).then(r => [r, LS.get("syErr","")])');
  // 1. the Mac searches, the phone doesn't have to
  const old = { 'old song|old artist': { cands: [{ id: 'oldvideo001', t: 'Old Song Official Video', ch: 'Old Artist', d: 200, cm: 5, v: 9, no: 1 }], pick: 'oldvideo001', src: 'search', wide: true, stats: 5, dur: 1, mvAt: 5 }, 'free song|x': { cands: [{ id: 'freevideo01', t: 'Free', ch: 'x', cm: 1 }], src: 'odesli', stats: 5, dur: 1 } };
  const [wm, m] = await mk(one, { cache: old }); ok(first + ': one search for a new song', wm.n === 1, JSON.stringify(wm.sq)); const k = await key(m);
  let r = await sync(m); ok(first + ' saves it', r[0], JSON.stringify([r, G.log.slice(-9)]));
  const files = Object.keys(G.o[G.o[G.ref].tree]).filter(f => f.startsWith('yt/')).map(f => JSON.parse(G.o[G.o[G.o[G.ref].tree][f]])); ok('one file per searched song, free finds left out', files.length === 2 && files.some(f => f.k === k) && files.some(f => f.k === 'old song|old artist'), JSON.stringify(files));
  const [wp, p] = await mk(phone, {}); ok('phone: same song, no search, comments there', wp.n === 0 && await E(p, `!!cacheOf(cur)?.wide && st.items.length > 0`), JSON.stringify([wp.sq, await E(p, 'JSON.stringify([cacheOf(cur), document.getElementById("msg").textContent])')]));
  // 2. a wrong video stays out
  await sync(p); ok('marked wrong on the other device stays out on the phone', await E(p, `ytNew('old song|old artist', {}).then(c => !!c && !isMV(c.cands[0], { name: 'Old Song', artist: 'Old Artist' }) && isMV({ ...c.cands[0] , id: 'othervideo1' }, { name: 'Old Song', artist: 'Old Artist' }))`));
  ok('today’s searches add up', await E(p, 'ytUsed() === 1 && searchesToday() === 0'), await E(p, 'JSON.stringify([ytUsed(), LS.get("syQn", {})])'));
  // 3. "no video" carries over, and Refresh still asks YouTube again
  wm.none = 1; wm.cur = 'b'; wm.t0 = Date.now(); await m.waitForTimeout(5000); ok(first + ': nothing found', wm.n === 2 && /No YouTube video/.test(await E(m, 'document.getElementById("msg").textContent')), JSON.stringify([wm.sq])); await sync(m);
  wp.cur = 'b'; wp.t0 = Date.now(); await p.waitForTimeout(7000); ok('phone: knows there’s none, no search', wp.n === 0 && /No YouTube video/.test(await E(p, 'document.getElementById("msg").textContent')), JSON.stringify([wp.sq, await E(p, 'document.getElementById("msg").textContent')]));
  await E(p, 'document.getElementById("reload").click()'); await p.waitForTimeout(6000); ok('phone: Refresh searches again', wp.n === 1, wp.n);
  // 4. GitHub slow or down: the search goes on by itself
  ok('GitHub doesn’t answer: goes on after 2.5 s', await E(p, `(async () => { const f = window.fetch; window.fetch = () => new Promise(() => {}); const t = Date.now(), r = await ytRead('x|y'); window.fetch = f; return r === null && Date.now() - t < 3000; })()`));
  const n0 = G.log.length; await sync(m); await sync(p); await sync(m); const n = G.log.length; await sync(m); await sync(p); ok('nothing new: nothing saved', !G.log.slice(n).some(x => !x.startsWith('GET')), JSON.stringify(G.log.slice(n)));
  ok('no errors', !p.errs.length && !m.errs.filter(e => e !== 'no').length, p.errs.concat(m.errs).join()); await b.close(); })();
