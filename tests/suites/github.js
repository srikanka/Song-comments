// A stand-in for GitHub's file storage, where the two apps share what they remember. G.deny = read-only token, G.race = somebody saves first.
const crypto = require('crypto');
const G = { o: {}, ref: '', deny: false, n: 0, race: 0, log: [] };
const put = v => { const s = crypto.createHash('sha1').update(JSON.stringify(v)).digest('hex'); G.o[s] = v; return s; };
function gh(m, url, body) {
  G.log.push(m + ' ' + (url.split('/git/')[1] || url.split('/contents/')[1]));
  if (/\/contents\/yt\//.test(url)) { const f = url.split('/contents/')[1].split('?')[0], t = G.ref && G.o[G.o[G.ref].tree]; return t?.[f] ? { status: 200, text: G.o[t[f]] } : { status: 404, text: '{}' }; }
  const p = url.split('/git/')[1], j = (status, o) => ({ status, text: typeof o === 'string' ? o : JSON.stringify(o) });
  if (m !== 'GET' && G.deny) return j(403, {});
  const B = m !== 'GET' && body && JSON.parse(body);
  if (m === 'GET') { if (/^trees\/app-sync/.test(p)) return G.ref ? j(200, { tree: Object.entries(G.o[G.o[G.ref].tree]).filter(([x]) => /recursive/.test(p) || !x.includes('/')).map(([path, sha]) => ({ path, type: 'blob', sha })) }) : j(404, {});
    if (p.startsWith('ref/')) return G.ref ? j(200, { object: { sha: G.ref } }) : j(404, {});
    if (p.startsWith('commits/')) return j(200, { tree: { sha: G.o[p.slice(8)].tree } });
    if (p.startsWith('blobs/')) return j(200, G.o[p.slice(6)]); }
  if (p === 'trees') { const t = { ...(B.base_tree ? G.o[B.base_tree] : {}) }; for (const x of B.tree) if (x.sha === null) delete t[x.path]; else t[x.path] = put(x.content); return j(201, { sha: put(t) }); }
  if (p === 'commits') return j(201, { sha: put({ ...B, n: ++G.n }) });
  if (p === 'refs') { G.ref = B.sha; return j(201, {}); }
  if (p.startsWith('refs/')) { if (G.race) { G.race--; G.ref = put({ tree: G.o[G.ref].tree, parents: [G.ref], n: ++G.n }); } if (G.o[B.sha].parents[0] !== G.ref) return j(422, {}); G.ref = B.sha; return j(200, {}); }
}
module.exports = { G, gh };
