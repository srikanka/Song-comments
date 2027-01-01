// The card that says the morning mix failed or songs are waiting.
const { chromium, world, ok, kind: k, open: f } = require('./harness.js');
(async()=>{const b=await chromium.launch();{
 const S=()=>Math.floor(Date.now()/1000), w=world({pls:['GM · Alternative']}); const a0=w.api; let code=200, d;
 const good=()=>({v:1,at:S()-600,built:S()-20000,songs:141,missed:0,why:'',add:0,trim:{ok:S()-600,fail:0,why:''},played:[]}); d=good();
 w.api=(m,u,bd)=>/quota_log/.test(u)?{status:200,text:'2026-01-01 00:00,ok,ok'}:/mix_status/.test(u)?{status:code,text:code===200?JSON.stringify(d):'{}'}:a0(m,u,bd);
 const p=await f(b,w,{wait:6500});
 const read=async()=>{await p.evaluate(()=>{E("LS.set('mxAt',0)");return E('mxFetch()')});await p.waitForTimeout(300);return p.evaluate(()=>({on:!mxNote.hidden,h:mxNote.children[0].textContent,t:mxNote.children[1].textContent,w:svc.classList.contains('warn'),s:E('mxState().t')}))};
 let r=await read(); ok(k+' fine: no card',!r.on&&!r.w,r.s);
 d={...good(),missed:S()-5000,why:'starting',at:S()-60}; r=await read(); ok(k+' starting: quiet',!r.on&&!r.w,r.s);
 d={...good(),missed:S()-5000,why:'quota',built:S()-90000,trim:{ok:S()-9000,fail:S()-5000,why:'quota'}}; r=await read(); ok(k+' missed',r.on&&r.w,r.h+' | '+r.t); await p.screenshot({path:k+'-miss.png'});
 await p.click('#mxNote button'); r=await read(); ok(k+' got it: hidden, dot stays',!r.on&&r.w);
 d=good(); r=await read(); ok(k+' fixed by a late build says so',!r.on&&!r.w&&/Your new Genres Mix is ready/.test(await p.evaluate(()=>qToast.textContent??document.getElementById('qToast').textContent)));
 // refused, with a dislike made in the app and two played
 await p.evaluate(()=>{E("mxDis(cur.uri,'Night Drive')");E("(async()=>{const l=await playlists(1);const q=l.find(x=>x.name==='Disliked');await itemsOf(q);idx[q.id].uris.push(cur.uri)})()")}); await p.waitForTimeout(500);
 d={...good(),built:S()-20000,trim:{ok:S()-7000,fail:S()-3000,why:'quota'},played:['aaaaaaaaaaaaaaaaaaaaaa','y','z']}; r=await read(); ok(k+' refused',r.on&&/^3 songs are/.test(r.h)&&/Night Drive/.test(r.t)&&/2 songs you/.test(r.t),r.h+' | '+r.t); await p.waitForTimeout(4200);await p.screenshot({path:k+'-trim.png'});
 await p.click('#svc');await p.waitForTimeout(400);await p.screenshot({path:k+'-pop.png'}); await p.evaluate(()=>E('svOpen(false)'));
 await p.evaluate(()=>E("(idx[Object.keys(idx).find(i=>idx[i].uris.includes(cur.uri)&&(plMem.list.find(x=>x.id===i)||{}).name==='Disliked')].uris=[])")); d.played=[]; r=await read(); ok(k+' undone dislike, nothing waiting: quiet',!r.on&&!r.w,r.s);
 d={...good(),at:S()-15000}; r=await read(); ok(k+' job stopped',r.on,r.h+' | '+r.t);
 await p.evaluate(()=>E("LS.set('mxSt',{...LS.get('mxSt'),got:Date.now()-2*36e5})")); await p.evaluate(()=>E('svDraw()')); ok(k+' old copy: no card',await p.evaluate(()=>mxNote.hidden));
 d={...good(),pc:{at:S()-9000,k:'',h:'',t:'Play counts checked at 3:17 AM: all 84 plays in the day before are counted.'}}; r=await read(); ok(k+' plays fine: quiet, in the details',!r.on&&!r.w&&/all 84 plays/.test(r.s)&&/Built/.test(r.s),r.s); await p.click('#svc');await p.waitForTimeout(400);await p.screenshot({path:k+'-pcok.png'});await p.evaluate(()=>E('svOpen(false)'));
 d.pc={at:S()-9000,k:'list',h:'Some plays may be missing',t:'Spotify left 6 of 9 songs you played to the end out of its list. The apps heard those, so they count. Songs you played with both apps closed may be missing.'}; r=await read(); ok(k+' plays missing',r.on&&r.w&&/missing/.test(r.h),r.h); await p.waitForTimeout(4200);await p.screenshot({path:k+'-pc.png'});
 d.pc={...d.pc,k:'',t:'fine'}; r=await read(); ok(k+' plays fixed says so',!r.on&&/Play counts are fine/.test(await p.evaluate(()=>document.getElementById('qToast').textContent)));
 code=401; r=await read(); ok(k+' token',r.on,r.h); code=404; await p.evaluate(()=>E("LS.set('mxSt',null)")); r=await read(); ok(k+' no file yet: quiet',!r.on&&!r.w,r.s);
 ok(k+' no errors',!p.errs.length,p.errs.join());await p.context().close();}
await b.close()})()
