// Two devices sharing one memory: the phone with the Mac app, or with a second phone when there is no Mac app to test.
const { chromium, world, phone, mac, ok } = require('./harness.js');
const M2 = !!process.env.APP_MAC, other = M2 ? mac : phone, two = M2 ? 'mac' : 'phone 2';
const { G, gh } = require('./github.js');
const D = 215000, H = 36e5, now = Date.now(), pl = (c, n, t, h, sk, r) => ({ u: 'spotify:track:' + c.repeat(22), id: c.repeat(22), n, a: 'Art ' + c, an: ['Art ' + c], ids: ['id' + c], d: D, t, h, sk, x: 0, ...(r ? { r: 1 } : {}) });
(async () => { const b = await chromium.launch(); const E = (p, s) => p.evaluate(s => E(s), s);
  const mk = async (f, own, extra) => { const w = world({}), a = w.api; w.store.lstat = own; Object.assign(w.store, extra);
    w.api = (m, u, x) => /spotify-genres-mix\/(git|contents\/yt)\//.test(u) ? gh(m, u, x) : a(m, u, x); w.playing = false; return [w, await f(b, w)]; };
  const VID = 'badvideo001', key = 'some song|art one art two', c = () => ({ [key]: { cands: [{ id: VID, t: 'Some Song Official Video', ch: 'Art One', d: 215 }], pick: VID, manual: true, stats: now } });
  const P = [pl('c', 'Both saw', now - 5 * H, D, 0), pl('d', 'Phone skip', now - 6 * H, 9000, 1), pl('e', 'Listed', now - 30 * H, D, null, 1), pl('f', 'Repeat', now - 10 * H, D, 0), pl('f', 'Repeat', now - 10 * H + D, D, 0)];
  const M = [pl('c', 'Both saw', now - 5 * H + 40000, 60000, null), pl('d', 'Phone skip', now - 26 * H, 9000, 1), pl('e', 'Listed', now - 30 * H + 50000, 20000, 1), pl('g', 'Mac only', now - 8 * H, D, 0)];
  G.deny = true;
  const [, p] = await mk(phone, P, { cache: c(), gens: { idc: { g: ['Tamil Pop'], at: now } } }); const [, m] = await mk(other, M, { cache: c(), gens: { idg: { g: ['Rock'], at: now }, idc: { g: ['Filmi'], at: now } }, stKeep: { 'spotify:track:zz': now } });
  const sync = x => E(x, 'sySync({force:true}).then(r => [r, LS.get("syErr","")])');
  { const r = await sync(p); ok('read-only token: says so, keeps going', /Read and write/.test(r[0][1] || r[1]), JSON.stringify(r)); G.deny = false; }
  let r = await sync(p); ok('phone saves (new branch)', r[0], JSON.stringify([r, G.log]));
  G.race = 1; r = await sync(m); ok(two + ' saves after a collision', r[0], JSON.stringify([r, G.log.slice(-14)]));
  await sync(p); const st = 'JSON.stringify([7,30].map(d => { const r = stCalc(d); return [r.plays, r.skips, r.ms, r.artists.map(a => a.name + a.n), r.genres, r.skipped.map(x => x.u + x.sk + "/" + x.known)]; }))';
  await E(p, 'stNow = null'); await E(m, 'stNow = null');
  const [a1, a2] = [await E(p, st), await E(m, st)]; ok('Your week is identical', a1 === a2, a1 + '\n' + a2); console.log('   ', a1);
  const l = await E(p, 'stLog().map(x => x.n + ":" + x.sk)'); ok('7 plays, shared ones once, repeat kept', l.length === 7 && l.filter(x => x === 'Repeat:0').length === 2 && l.filter(x => /Both/.test(x)).join() === 'Both saw:0' && l.filter(x => /Listed/).length && l.includes('Listed:1'), JSON.stringify(l));
  const cc = await E(p, 'JSON.stringify([syDec(syEnc({...stOwn()[0], c: 1})).c, "c" in syDec(syEnc(stOwn()[0])), syBest({sk:0,h:5,c:0},{sk:0,h:3,c:1}).c])'); ok('c passes through', cc === '[1,false,1]', cc);
  ok('Keep reached the phone', await E(p, '!!LS.get("stKeep",{})["spotify:track:zz"]'));
  await E(m, `syMark('${VID}', { name: 'Some Song', artist: 'Art One, Art Two' }, 1)`); await sync(m); await sync(p);
  const no = await E(p, `[isMV(cache['${key}'].cands[0], { name: 'Some Song', artist: 'Art One' }), cache['${key}'].manual, isMV(cache['${key}'].cands[0], { name: 'Some Song', artist: 'Other' })]`);
  ok('wrong video on the Mac is wrong on the phone', no[0] === false && no[1] === false, JSON.stringify(no));
  await E(p, `syMark('${VID}', { name: 'Some Song', artist: 'Art One' }, 0)`); await sync(p); await sync(m);
  ok('taken back on the phone, back on the Mac', await E(m, `isMV(cache['${key}'].cands[0], ${M2 ? "'Some Song', 'Art One, Art Two'" : "{ name: 'Some Song', artist: 'Art One' }"}) && !cache['${key}'].cands[0].no`));
  const X = "{ ids: ['" + 'h'.repeat(22) + "'], n: 'Rising', a: 'Art One' }", on = q => E(q, `bstFind(${X}).length`);
  await E(p, `bstSet(${X}, true, 1)`); await sync(p); await sync(m); ok('a song marked to play more often is marked on the other device', await on(m) === 1);
  ok('saved the way the Genres Mix job reads it', Object.entries(G.o[G.o[G.ref].tree]).some(([f, h]) => /^phone-\w+\.marks\.json$/.test(f) && /^1\|\d+\|Rising\|Art One\|1$/.test(JSON.parse(G.o[h]).b?.['h'.repeat(22)]?.join('|'))));
  await E(p, `localStorage.removeItem('sc.bst'), delete lsMem.bst, syMine = false`); await sync(p); ok('a mark the phone’s storage lost comes back from its own saved copy', await on(p) === 1 && Object.values(G.o[G.o[G.ref].tree]).some(h => JSON.parse(G.o[h]).b?.['h'.repeat(22)]?.[0] === 1));
  await E(m, `bstSet(${X}, false)`); await sync(m); await sync(p); ok('and taken off there, off here', await on(p) === 0);
  await sync(p); await sync(m); await sync(p); const n = G.log.length; await sync(m); await sync(p); ok('nothing new: only a check, no saving', !G.log.slice(n).some(x => !x.startsWith('GET')), JSON.stringify(G.log.slice(n)));
  await E(p, 'stStore(stOwn().filter(x => x.n !== "Phone skip"))'); await sync(p); await sync(m); ok('a play taken back goes away on the Mac too', await E(m, 'stLog().filter(x => x.n === "Phone skip").length === 1'));
  const perf = await E(p, `(() => { const L = Array.from({ length: 4000 }, (_, i) => ({ ...stOwn()[0], u: 'spotify:track:' + i % 900, t: Date.now() - i * 700000 })); const rows = L.map(syEnc), t0 = performance.now(); const r = syMerge({ 'mac-a': rows.map(syDec), 'phone-b': rows.map(syDec) }); return [r.length, Math.round(performance.now() - t0), Math.round(JSON.stringify(rows).length / 1000)]; })()`); ok('4,000 plays on both: merged fast', perf[0] === 4000 && perf[1] < 150, perf); console.log('   ', perf.join(' plays, '), 'KB');
  for (const [k, q] of [['phone', p], [two, m]]) { await E(q, "openSettings()"); await q.waitForTimeout(300); console.log('   ', k, await E(q, '$("syMsg").textContent')); await E(q, '$("syNow").scrollIntoView({block:"center"})'); await q.waitForTimeout(200); await q.screenshot({ path: `sync-${k}.png` });
    await E(q, 'openStats(), $("stFoot").textContent').then(x => console.log('   ', x.slice(0, 110))); ok(k + ' no errors', !q.errs.length, q.errs.join()); }
  if (process.env.V) console.log(G.log.join('\n')); await b.close(); })();
