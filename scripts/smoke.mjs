import assert from 'node:assert/strict';
const base = new URL(process.argv[2] || 'https://jomcampus-utm.netlify.app');
const read = path => fetch(new URL(path,base), {signal:AbortSignal.timeout(12000)});
const home=await read('/?place=meranti');
assert.equal(home.status,200,'Home page must be publicly accessible');
assert.match(await home.text(),/id="modehint"/,'Expected the campus guide redesign');
for(const file of ['app.mjs','account.mjs','identity-client.mjs','map.mjs','catalog.mjs','discovery.mjs','style.css','account.css','mark.svg','campus-print.webp']){
  const asset=await read('/campus/'+file);
  assert.equal(asset.status,200,file);
  assert.doesNotMatch(asset.headers.get('content-type')||'',/text\/html/,file);
}
const response=await read('/api/board');
assert.equal(response.status,200,'Live board must be reachable');
assert.match(response.headers.get('cache-control')||'',/no-store/);
const board=await response.json();
assert.ok(board.live && Array.isArray(board.recent),'Expected shared campus board');
assert.equal(board.me?.xp,0,'Fresh visitor must start with a private blank journal');
assert.equal(board.account,null,'A guest must see a guest journal');
assert.match(response.headers.get('set-cookie')||'',/jom_scout=/);
const rejected=await fetch(new URL('/api/report',base),{
  method:'POST',headers:{'Content-Type':'application/json'},body:'{}',signal:AbortSignal.timeout(12000)
});
assert.equal(rejected.status,403,'Report endpoint must reject an unidentified visitor before saving');
const claim=await fetch(new URL('/api/account/claim',base),{
  method:'POST', headers:{Origin:base.origin}, signal:AbortSignal.timeout(12000)
});
assert.equal(claim.status,401,'Claiming guest progress requires a signed-in account');
console.log('PASS '+base.origin+' · public map, guide assets, live board and new visitor journal.');
