// Comments in other languages get an English line, also when they're typed in English letters; English ones don't cost a request. Made-up comments.
const { chromium, world, ok, kind: k, open } = require('./harness.js');
(async () => { const b = await chromium.launch(), w = world(), a0 = w.api, asked = []; let down = false;
  // The stand-in translator: like Google's, it hands Tamil in English letters back as it was, and reads Tamil script.
  w.api = (m, u, bd) => {
    if (/lingva|plausibility/.test(u)) return { status: 503, text: '{}' };
    if (!/translate\.googleapis/.test(u)) return a0(m, u, bd);
    const x = new URL(u), q = new URLSearchParams(bd || '').get('q') || x.searchParams.get('q'), sl = x.searchParams.get('sl'); asked.push(sl + ':' + q);
    if (down) return { status: 429, text: 'busy' };
    const r = (t, l, sure = 1) => ({ status: 200, text: JSON.stringify([[[t, q]], null, l, null, null, null, sure]) });
    if (sl !== 'auto') return r('ENGLISH ' + sl, sl);
    if (/mazhai nera/.test(q)) return r(q, 'ta'); if (/paata chala/.test(q)) return r(q, 'te'); if (/^Te amo/.test(q)) return r('I love you', 'es');
    if (/^Zorvex/.test(q)) return r('Fox', 'it', .3); if (/[\u0b80-\u0bff]/.test(q)) return r('Lovely song', 'ta'); if (/canci/.test(q)) return r('What a beautiful song', 'es'); return r(q, 'en');
  };
  const p = await open(b, w); ok(k + ' English comments on a song cost no request', !asked.filter(x => !/City lights/.test(x)).length, asked.join(' / '));
  const one = async t => { asked.length = 0; return p.evaluate(async t => { const li = document.createElement('div'), x = document.createElement('p'); li.append(x); document.body.append(li); window.__t = t; window.__li = li; window.__p = x; E('trComment(__li,__p,__t)'); for (let i = 0; i < 40 && !li.querySelector('.ctr'); i++) await new Promise(r => setTimeout(r, 25)); const s = li.querySelector('.ctr')?.textContent || ''; li.remove(); return s; }, t); };
  let s = await one('yaarellam 2026 la intha song kekureenga'); ok(k + ' Tamil in English letters', s === 'From TamilENGLISH ta' && asked.length === 1 && /^ta:யாரெல்லாம் 2026 ல இந்த song கேட்கிறீங்க$/.test(asked[0]), s + ' ' + asked);
  s = await one('intha song semmaaa super da, love this song'); ok(k + ' Tamil mixed with English', /ENGLISH ta/.test(s), s + ' ' + asked);
  s = await one('vera level'); ok(k + ' two words', /ENGLISH ta/.test(s), s + ' ' + asked);
  s = await one('mazhai nerathula kaathu'); ok(k + ' handed back untranslated: asked again in its own script', /ENGLISH ta/.test(s) && asked.length === 2, s + ' ' + asked);
  s = await one('Ee paata chala bagundi'); ok(k + ' Telugu in English letters', /From TeluguENGLISH te/.test(s) && /^te:ఈ పాట/.test(asked[1]), s + ' ' + asked);
  s = await one('Te amo'); ok(k + ' two Spanish words', /I love you/.test(s), s);
  s = await one('I love this song so much, que hermosa cancion'); ok(k + ' English with Spanish in it', /beautiful/.test(s), s);
  s = await one('இந்த பாட்டு அழகு. '.repeat(150)); ok(k + ' a long comment', /Lovely song/.test(s) && asked.length === 1, s);
  s = await one('Zorvex'); ok(k + ' a made-up word stays as it is', !s, s);
  s = await one('Te amo'); ok(k + ' not asked twice', /I love you/.test(s) && !asked.length, asked.join());
  const eng = ['Masterpiece', 'Who is listening in 2026?', 'goosebumps every time', 'This beat drop is insane, his voice is underrated', 'My dad used to play this in the car when I was a kid, miss him so much', 'Nobody talks about how good the second verse is', 'Anyone here after the movie?', '❤️❤️🔥', '2:31 gives me chills', 'Legend!'];
  const no = await p.evaluate(l => { window.__l = l; return E('__l.filter(t=>!looksEnglish(t))'); }, eng); ok(k + ' plain English is recognised', !no.length, no.join(' / '));
  // an old wrong answer is asked for again; no answer at all is tried again later
  s = await (async () => { await p.evaluate(() => E("ctrM()[ctrKey('que linda cancion amigos')]={t:'que linda cancion amigos',lang:'en'}")); return one('que linda cancion amigos'); })(); ok(k + ' an old untranslated answer is asked again', /beautiful/.test(s), s);
  down = true; s = await one('otra cancion para bailar'); ok(k + ' nobody answers: waits', !s && await p.evaluate(() => E('ctrStop>Date.now()&&ctrQ.length===1')), s);
  down = false; s = await p.evaluate(async () => { const li = document.createElement('div'), x = document.createElement('p'); li.append(x); document.body.append(li); window.__li = li; window.__p = x; E('(ctrQ[0].li=__li,ctrQ[0].p=__p,ctrStop=0,pumpCtr())'); await new Promise(r => setTimeout(r, 500)); return li.textContent; }); ok(k + ' then gets its English line', /beautiful/.test(s), s);
  ok(k + ' no errors', !p.errs.length, p.errs.join()); await b.close(); })();
