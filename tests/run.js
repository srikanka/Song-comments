// Every test before a merge:   node tests/run.js [--phone index.html] [--mac path/to/mac/index.html] [--only undo,sync]
// Without --mac only the phone app is tested. Ends with "ALL PASSED" and exit code 0, or lists what failed (exit code 1).
// A suite that fails is run once more by itself, in case the computer was just slow; a second failure counts.
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const arg = n => { const i = process.argv.indexOf('--' + n); return i < 0 ? '' : process.argv[i + 1] || ''; };
const known = ['phone', 'mac', 'only']; for (const a of process.argv.slice(2)) if (a.startsWith('--') && !known.includes(a.slice(2))) { console.error('Unknown option ' + a); process.exit(2); }
const need = f => { f = path.resolve(f); if (!fs.existsSync(f)) { console.error('Not found: ' + f); process.exit(2); } return f; };
if (process.argv.includes('--mac') && !arg('mac')) { console.error('--mac needs the path of the Mac app’s index.html'); process.exit(2); }
const phone = need(arg('phone') || path.join(__dirname, '..', 'index.html')), mac = arg('mac') ? need(arg('mac')) : '';
const out = process.env.TEST_OUT ? path.resolve(process.env.TEST_OUT) : fs.mkdtempSync(path.join(os.tmpdir(), 'song-comments-tests-'));
// name, least number of checks that must have run (so a suite that stops halfway never looks fine). Longest first.
const SUITES = [['count', 19], ['playlists', 107], ['youtube', 12], ['undo', 13], ['mix', 15], ['controls', 19], ['sync', 17], ['status', 27], ['lost', 21], ['translate', 16]];
const only = arg('only') && arg('only').split(','); if (only) for (const o of only) if (!SUITES.some(s => s[0] === o)) { console.error('No suite called ' + o + '. There are: ' + SUITES.map(s => s[0]).join(', ')); process.exit(2); }
const jobs = SUITES.filter(([n]) => !only || only.includes(n)).flatMap(([n, min]) => (['sync', 'youtube'].includes(n) ? ['phone'] : mac ? ['phone', 'mac'] : ['phone']).map(k => ({ n, k, min })));
const run = (j, again) => new Promise(done => { const t = Date.now(), dir = path.join(out, j.n + '-' + j.k + (again ? '-again' : '')); fs.mkdirSync(dir, { recursive: true });
  const p = spawn(process.execPath, [path.join(__dirname, 'suites', j.n + '.js'), j.k], { cwd: dir, env: { ...process.env, APP_PHONE: phone, APP_MAC: mac } }); let s = ''; p.stdout.on('data', d => s += d); p.stderr.on('data', d => s += d);
  const kill = setTimeout(() => { s += '\nFAIL took longer than 3 minutes\n'; p.kill('SIGKILL'); }, 180000);
  p.on('close', code => { clearTimeout(kill); fs.writeFileSync(path.join(dir, 'log.txt'), s); const pass = (s.match(/^PASS /gm) || []).length, bad = s.match(/^FAIL .*$/gm) || [];
    if (!bad.length && code) bad.push('FAIL stopped with an error: ' + s.trim().split('\n').slice(-6).join(' ').slice(0, 600)); if (!bad.length && pass < j.min) bad.push(`FAIL only ${pass} of at least ${j.min} checks ran`);
    console.log(`${bad.length ? '✗' : '✓'} ${j.n} (${j.k})${again ? ', second try' : ''}: ${pass} passed${bad.length ? ', ' + bad.length + ' failed' : ''}, ${Math.round((Date.now() - t) / 1000)} s`); for (const x of bad) console.log('    ' + x.slice(0, 500)); done({ j, pass, bad }); }); });
(async () => { const t = Date.now(), q = jobs.slice(), res = []; console.log(`Testing ${phone}${mac ? ' and ' + mac : ' (phone app only)'}`);
  const width = Math.max(1, Math.min(4, os.cpus().length)); await Promise.all(Array.from({ length: width }, async () => { while (q.length) res.push(await run(q.shift())); }));
  const left = []; for (const r of res.filter(r => r.bad.length)) { const r2 = await run(r.j, true); if (r2.bad.length) left.push(r2); else console.log(`    ${r.j.n} (${r.j.k}) passed on the second try. If this keeps happening, fix the test.`); }
  const secs = Math.round((Date.now() - t) / 1000); console.log(left.length ? `\n${left.length} OF ${jobs.length} SUITES FAILED: ${left.map(r => `${r.j.n} (${r.j.k})`).join(', ')}. Don't merge or publish. Pictures and logs: ${out}` : `\nALL PASSED: ${res.reduce((a, r) => a + r.pass, 0)} checks in ${secs} s`); process.exit(left.length ? 1 : 0); })();
