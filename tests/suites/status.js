// The Spotify and YouTube icons, and a playlist change that is kept while Spotify refuses.
const { chromium, world, ok, kind: k, open: f } = require('./harness.js');
(async()=>{const b=await chromium.launch();{
 const w=world({pls:['GM · Alternative']}); let log='2026-01-01 00:00,ok,ok', deny=''; const a0=w.api; let asks=0;
 w.api=(m,u,bd)=>{ if(/quota_log/.test(u)){asks++;return {status:200,text:log};} if(deny&&new RegExp(deny).test(m+' '+u)) return {status:deny.includes('youtube')?403:429,text:JSON.stringify({error:{reason:'QUOTA_EXCEEDED',message:'quota exceeded',errors:[{reason:'quotaExceeded'}]}})}; return a0(m,u,bd); };
 const p=await f(b,w,{wait:6500}); const st=()=>p.evaluate(()=>[E('svDraw(),svDraw.k'),E('svSpotify().t'),E('svYouTube().t')].join(' | '));
 const H=()=>p.evaluate(()=>dock.offsetHeight);
 const h1=await H(); await p.evaluate(()=>{svc.style.display='none'}); const h0=await H(); await p.evaluate(()=>{svc.style.display=''}); ok(k+' bar height same',h1===h0,h0+' '+h1);
 await p.evaluate(()=>{dGen.textContent='Alternative Rock'}); const g1=await H(); await p.evaluate(()=>{svc.style.display='none'}); const g0=await H(); await p.evaluate(()=>{svc.style.display=''}); ok(k+' with genre',g1===g0,g0+' '+g1);
 let s=await st(); ok(k+' both lit',s.startsWith('11'),s); ok('log read once',asks===1,asks); await p.screenshot({path:k+'-lit.png'});
 deny='(POST|DELETE).*playlists/'; await p.evaluate(()=>E("plChange({id:'pl0',name:'GM · Alternative'},'spotify:track:zz','+')")); s=await st(); ok(k+' refused: grey',s.startsWith('01'),s);
 await p.click('#svc'); await p.waitForTimeout(500); await p.screenshot({path:k+'-pop.png'});
 deny=''; log=new Date(Date.now()+120000).toISOString().slice(0,16).replace('T',' ')+',ok,ok'; await p.evaluate(()=>{E("LS.set('qlAt',0)");return E('qlFetch()')}); await p.waitForTimeout(1500); s=await st(); ok(k+' log frees it and sends kept change',s.startsWith('11')&&w.calls.some(c=>/POST playlists\/pl0/.test(c))&&await p.evaluate(()=>E('plQ().length'))===0,s);
 await p.waitForTimeout(100); await p.evaluate(()=>E("LS.set('qLog',{at:Date.now()+3e5,pl:'out'})")); s=await st(); ok(k+' log out: grey',s.startsWith('01'),s);
 await p.evaluate(()=>E("LS.set('qLog',null)"));
 deny='youtube'; await p.evaluate(()=>E("yt('search',{}).catch(e=>{if(isQuota(e))markQuota()})")); s=await st(); ok(k+' yt grey',s.startsWith('10'),s);
 await p.evaluate(()=>E("(rlState.plw.until=Date.now()+5e6,rlState.plw.quota=true,rlState.plw.last=Date.now(),saveRl())")); await p.evaluate(()=>E('(svOpen(false),svDraw())')); await p.waitForTimeout(600); await p.screenshot({path:k+'-grey.png'});
 await p.click('#svc');await p.waitForTimeout(200);await p.click('#dMenu');await p.waitForTimeout(400);ok(k+' menu closes it',await p.evaluate(()=>!svp.classList.contains('on')&&document.body.classList.contains('mnu')));
 ok(k+' no errors',!p.errs.length,p.errs.join());await p.context().close();}
await b.close()})()
