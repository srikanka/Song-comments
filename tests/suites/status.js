// The Spotify and YouTube icons, and a playlist change that is kept while Spotify refuses.
const { chromium, world, ok, kind: k, open: f } = require('./harness.js');
(async()=>{const b=await chromium.launch();{
 const w=world({pls:['GM · Alternative']}); let log='2026-01-01 00:00,ok,ok', deny=''; const a0=w.api; let asks=0, qs=null;
 w.api=(m,u,bd)=>{ if(/quota_log/.test(u)){asks++;return {status:200,text:log};} if(/quota_status/.test(u)) return qs?{status:200,text:JSON.stringify(qs)}:{status:404,text:'{}'}; if(deny&&new RegExp(deny).test(m+' '+u)) return {status:deny.includes('youtube')?403:429,text:JSON.stringify({error:{reason:'QUOTA_EXCEEDED',message:'quota exceeded',errors:[{reason:'quotaExceeded'}]}})}; return a0(m,u,bd); };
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
 // requests left and time blocked: counted here, added to the other devices' counts from GitHub
 deny=''; await p.evaluate(()=>E("(['pl','plw'].forEach(x=>Object.assign(svB(x),{until:0,hits:0,quota:false,from:0,last:0,ok:0})),saveRl(),LS.set('qLog',null),LS.set('rq',null),LS.set('ytOut',''),cfg.sq={day:today(),n:38})"));
 const S=Math.floor(Date.now()/1000), get=async q=>{qs=q;await p.evaluate(()=>{E("LS.set('qSt',null)");return E('qsFetch()')});return p.evaluate(()=>['svSpotify()','svYouTube()'].map(x=>{const r=E(x);return (r.h||'')+' | '+r.t;}));};
 await p.evaluate(()=>E("sp('me/playlists?limit=1').then(()=>sp('playlists/pl0/items','POST',{uris:['spotify:track:zy']}))")); await p.evaluate(()=>E("sp('me')"));
 const rq=()=>p.evaluate(()=>E("Object.values(LS.get('rq',{h:{}}).h).reduce((a,c)=>a.map((x,i)=>x+c[i]),[0,0,0]).join()"));
 const r0=await rq(), [n0]=r0.split(',').map(Number), mine=r0.split(',').slice(0,2).reduce((a,c)=>a+ +c,0); ok(k+' counts playlist reads and changes, nothing else',n0>=1&&/^\d+,1,0$/.test(r0),r0);
 let t=await get({v:1,at:S,since:0,until:0,last:[S-90000,S-79200],used:{jobs:100},from:S-60,ns:[],est:0}); ok(k+' no number left until a block was counted',new RegExp(mine+100+' playlist requests counted since').test(t[0])&&/doesn’t say how many/.test(t[0])&&/for 3 h\./.test(t[0])&&/^ \| /.test(t[0]),t[0]);
 ok(k+' YouTube searches left',/^about 62 left/.test(t[1]),t[1]);
 const dev=await p.evaluate(()=>E('syDev()')); t=await get({v:1,at:S,since:0,until:0,last:[S-90000,S-79200],used:{jobs:100,[dev]:50},from:S-90000,ns:[300,280],est:290}); ok(k+' about how many are left',t[0].startsWith('about '+(190-mine)+' left'),t[0]);
 await p.evaluate(()=>E("(dMenu(false),svOpen(true))")); await p.waitForTimeout(3500); await p.screenshot({path:k+'-left.png'});
 deny='GET.*me/playlists'; await p.evaluate(()=>E("sp('me/playlists?limit=1').catch(()=>{})")); ok(k+' a refused request is counted apart',/,1$/.test(await rq()),await rq());
 await p.evaluate(()=>E("(['pl','plw'].forEach(x=>svB(x).ok=0),LS.set('qLog',null))")); t=await get({v:1,at:S,since:S-31200,until:S+7200,last:[S-90000,S-79200],used:{jobs:100},from:S-90000,ns:[300],est:300}); ok(k+' how long it has been blocked',/^blocked for 8 h 40 min \| .*changes since/.test(t[0])&&/came after 300/.test(t[0])&&/Spotify says to try again at/.test(t[0]),t[0]);
 await p.evaluate(()=>E("markQuota(),LS.set('ytOutAt',Date.now()-11100000),svDraw()")); ok(k+' YouTube used up for',(await p.evaluate(()=>E('svYouTube().h')))==='blocked for 3 h 5 min'); await p.waitForTimeout(500); await p.screenshot({path:k+'-blocked.png'}); ok(k+' the card stays on the screen',await p.evaluate(()=>{const r=svp.getBoundingClientRect();return r.height>150&&r.top>=40;}));
 const mk=await p.evaluate(()=>E("(LS.set('ytOut',''),LS.set('ytB',[]),markQuota(),markQuota(),JSON.parse(Object.entries(syFiles()).find(([f])=>/marks/.test(f))[1]))"));
 ok(k+' shares what the requests were for, and the searches counted when YouTube refused',Object.values(mk.r.k)[0].change===1&&Object.values(mk.r.k)[0].list>=1&&mk.y.length===1&&mk.y[0].n>=38,JSON.stringify([mk.r.k,mk.y]));
 ok(k+' shares which part asked for which playlist, and the songs it put in',Object.keys(Object.values(mk.r.p||{})[0]||{}).some(x=>/ change pl0$/.test(x))&&(mk.pj||[]).some(x=>x[1]==='pl0'&&x[2]==='+'&&x[3]==='spotify:track:zz'),JSON.stringify([mk.r.p,mk.pj]));
 // Jan 2: a changed playlist is read only from its end, after what the other app took out is dropped; read whole when something else moved
 const tl=await p.evaluate(()=>E(`(async()=>{const U=n=>'spotify:track:'+String(n).padStart(22,'0'); let pl=Array.from({length:120},(_,i)=>U(i)); const calls=[], sp0=sp;
  sp=async path=>{calls.push(path);const off=+/offset=(\\d+)/.exec(path)[1];return {items:pl.slice(off,off+50).map(u=>({item:{uri:u}})),next:off+50<pl.length?'n':null};};
  const P={id:'plT',name:'T',snap:'a'}, go=async s=>{calls.length=0;P.snap=s;const r=await readItems(P);return calls.length+(r.join()===pl.join()?'':'!');};
  try{ delete idx.plT; const o=[await go('a')]; pl.push(U(900)); o.push(await go('b'));
   LS.set('pjO',{'mac-x':[[Date.now(),'plT','-',U(5)]]}); pl=pl.filter(u=>u!==U(5)); pl.push(U(901)); o.push(await go('c'));
   pl.splice(10,1); o.push(await go('d')); return o.join();
  }finally{sp=sp0;LS.set('pjO',{});delete idx.plT;}})()`));
 ok(k+' reads only the end of a changed playlist',tl==='3,1,1,4',tl);
 // notifications: turning on saves where to send them for the hourly job, off takes it back; the new mix is announced once
 const a1=w.api; w.api=(m,u,bd)=>/data\/push\.json/.test(u)?{status:200,text:JSON.stringify({key:'BKEY',gone:[],hi:{}})}:a1(m,u,bd);
 await p.evaluate(()=>E("(LS.set('ytOut',''),svOpen(true),pnFetch().then(()=>pnDraw()))")); ok(k+' notifications start off',await p.evaluate(()=>pnBtn.textContent==='Turn on'&&/even with the app closed/.test(pnTxt.textContent)));
 if(k==='phone') await p.evaluate(()=>{ let sub=null; window.PushManager=window.PushManager||function(){}; window.Notification=class{static permission='granted';static async requestPermission(){return 'granted'}};
  const reg={pushManager:{getSubscription:async()=>sub,subscribe:async o=>sub={endpoint:'https://push.test/'+o.applicationServerKey+'-0123456789abcdef',unsubscribe:async()=>{sub=null},toJSON(){return {endpoint:this.endpoint,keys:{p256dh:'p',auth:'a'}}}}}};
  Object.defineProperty(navigator,'serviceWorker',{configurable:true,value:{register:async()=>reg,ready:Promise.resolve(reg),getRegistration:async()=>reg}}); });
 else await p.evaluate(()=>E("(D.childProcess.spawn=(c,a)=>{const L=[];window.__say=x=>L.forEach(f=>f(x));window.__py=a[1];const x0=D.childProcess.exec;D.childProcess.exec=(c,o)=>{if(/^open /.test(c))window.__url=c;return x0(c,o)};return {on(){},kill(){},stdout:{on:(e,f)=>L.push(f)}}},0)"));
 await p.screenshot({path:k+'-ask.png'}); await p.click('#pnBtn'); await p.waitForTimeout(1500);
 if(k==='mac'){ const st=await p.evaluate(()=>E('pnTxt.textContent')); ok(k+' sends you to the browser',/page that opened in your browser/.test(st),st);
  await p.evaluate(()=>__say('Q code=x&state=wrong\n')); ok(k+' ignores a wrong code',await p.evaluate(()=>E("!LS.get('pn',null)"))); 
  await p.click('#pnBtn'); await p.waitForTimeout(1200); const pn=await p.evaluate(()=>{const u=new URL(/'(https[^']+)'/.exec(__url)[1]),h=new URLSearchParams(u.hash.slice(1));__say('Q '+new URLSearchParams({code:JSON.stringify({endpoint:'https://push.test/abc',keys:{p256dh:'p',auth:'a'}}),state:h.get('state')})+'\n');return [u.origin+u.pathname,h.get('k'),E("JSON.stringify(JSON.parse(syFiles()[syDev()+'.push.json']))")]});
  ok(k+' the right code is saved for the job',pn[0]==='https://srikanka.github.io/Song-comments/notify.html'&&pn[1]==='BKEY'&&/push\.test\/abc/.test(pn[2])&&/Notifications are on/.test(await p.evaluate(()=>__py)),pn.join(' ')); await p.evaluate(()=>E('pnDraw()')); await p.waitForTimeout(600); await p.screenshot({path:k+'-notify.png'}); }
 else { const push=()=>p.evaluate(()=>E("JSON.parse(syFiles()[syDev()+'.push.json']||'{}')")); let x=await push(); ok(k+' on: address saved for the job',x.s?.endpoint==='https://push.test/BKEY-0123456789abcdef'&&x.k==='BKEY'&&x.s.keys.auth==='a',JSON.stringify(x));
  ok(k+' says it is on',await p.evaluate(()=>pnBtn.textContent==='Turn off')); await p.screenshot({path:k+'-notify.png'});
  await p.evaluate(()=>E("(LS.set('syUp',{[syDev()+'.push.json']:'x'}),0)")); ok(k+' only real days count as play files',await p.evaluate(()=>E("JSON.parse(syFiles()[syDev()+'.push.json']).s!==undefined")));
  await p.evaluate(()=>E("(LS.set('pnSt',{d:{key:'NEW',gone:[]}}),pnCheck())")); x=await push(); ok(k+' a new key signs up again by itself',x.k==='NEW',JSON.stringify(x));
  await p.evaluate(()=>E("pnDraw()")); await p.click('#pnBtn'); await p.waitForTimeout(800); x=await push(); ok(k+' off',x.off===1&&!x.s,JSON.stringify(x)); }
 if(k==='phone') { // a full phone: the oldest YouTube lookups make room, and everything else can be saved again
  const f=await p.evaluate(()=>{ const real=Storage.prototype.setItem,tot=()=>Object.keys(localStorage).reduce((n,x)=>n+x.length+localStorage.getItem(x).length,0); window.__real=real;
   const v=(i,j)=>({id:('v'+i+'x'+j+'xxxxxxxxxxx').slice(0,11),t:'Made-up video title number '+j+' for song '+i+' '+'q'.repeat(60),ch:'Channel'});
   window.__v=v; E("LS.set('ytSeed',1)"); E("LS.set('syQ',{'song 3|x':1})"); E("for(let i=0;i<1200;i++)cache['song '+i+'|x']={cands:Array.from({length:20},(_,j)=>__v(i,j)),pick:__v(i,7).id,src:'search',wide:true,...(i===1?{manual:1}:i===2?{noV:['a']}:{})}");
   real.call(localStorage,'sc.cache',E('JSON.stringify(cache)')); E("LS.set('gmS',{z:1})"); const max=tot()+10; window.__max=max;
   Storage.prototype.setItem=function(x,y){ if(tot()-(localStorage.getItem(x)||'').length+String(y).length>max) throw new DOMException('full','QuotaExceededError'); return real.call(this,x,y); };
   E("LS.set('pnSt',{d:{key:'BKEY',gone:[]},tag:'"+'t'.repeat(300)+"'})");
   return {key:E("JSON.parse(localStorage.getItem('sc.pnSt')).d.key"),size:localStorage.getItem('sc.cache').length,gm:!!localStorage.getItem('sc.gmS'),kept:E("[1,2,3,1199].map(i=>cache['song '+i+'|x']?.cands.length||0).join()"),pick:E("cache['song 1|x'].cands.some(x=>x.id===cache['song 1|x'].pick)"),gone:!E("cache['song 9|x']")}; });
  ok('phone full: room is made and the key is saved',f.key==='BKEY'&&f.size<7e5&&f.gm,JSON.stringify(f)); ok('phone full: picks, unshared and recent lookups stay',f.kept==='4,4,20,20'&&f.pick&&f.gone,JSON.stringify(f));
  ok('phone full: what still doesn’t fit counts until the app closes',await p.evaluate(()=>{ Storage.prototype.setItem=()=>{throw Error('full')}; E("LS.set('pnSt',{d:{key:'K2',gone:[]}})"); const r=E('pnSt().key'); Storage.prototype.setItem=window.__real; E("LS.set('pnSt',{d:{key:'K3',gone:[]}})"); return r==='K2'&&E('pnSt().key')==='K3'&&E("lsNo.pnSt===undefined"); }));
 }
 await p.evaluate(()=>E("(LS.set('pnSt',null),LS.set('pn',null),0)")); const a2=w.api; w.api=(m,u,bd)=>/data\/push\.json/.test(u)?{status:500,text:'{}'}:a2(m,u,bd);
 await p.evaluate(()=>E("(pnMsg='',svOpen(true))")); await p.click('#pnBtn'); await p.waitForTimeout(1200); const wy=await p.evaluate(()=>pnTxt.textContent); ok(k+' says why it failed',/sign-up key from GitHub \(it answered 500\)/.test(wy),wy); await p.evaluate(()=>E('svOpen(false)'));
 const mix=(b,n)=>p.evaluate(([b,n])=>{E("LS.set('mxSt',{got:Date.now(),d:{v:1,at:"+Math.floor(Date.now()/1000)+",built:"+b+",songs:"+n+",missed:0,why:'',add:0,trim:{ok:"+b+",fail:0,why:''},played:[]}})");E('svDraw()');const t=window.qToast?.textContent||document.getElementById('qToast')?.textContent||'';return t;},[b,n]);
 const S2=Math.floor(Date.now()/1000); await p.evaluate(()=>E("(LS.set('mxSeen',0),qToast('-'))")); ok(k+' first time: silent',!/new Genres Mix/.test(await mix(S2-9000,140)));
 ok(k+' new mix announced',/Your new Genres Mix is ready: 141 songs/.test(await mix(S2-60,141))); await p.evaluate(()=>E("qToast('-')")); ok(k+' only once',!/new Genres Mix/.test(await mix(S2-60,141)));
 await p.evaluate(()=>E("mxHere=Date.now()-120000")); ok(k+' waits until you are there',!/new Genres Mix/.test(await mix(S2-30,142))); await p.keyboard.press('Shift'); ok(k+' then says it',/142 songs/.test(await mix(S2-30,142)));
 ok(k+' no errors',!p.errs.length,p.errs.join());await p.context().close();}
await b.close()})()
