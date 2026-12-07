import assert from 'node:assert/strict';
import test from 'node:test';
import campus from '../netlify/functions/campus.mjs';

test('the deployed function verifies the visitor cookie independently of the platform credential', async t => {
  const site = 'https://campus.example.test';
  const blob = 'https://blobs.example.test';
  const cookies = new Map();
  const context = {cookies, site: {url: site}, deploy: {context: 'production', published: true}};
  const profile = {id: 'student', email: 'student@example.test', confirmed_at: '2026-12-01T00:00:00Z'};
  const seen = [];
  let providerStatus = 200;
  globalThis.netlifyIdentityContext = {url: site+'/.netlify/identity', token: 'platform-credential'};
  globalThis.netlifyBlobsContext = Buffer.from(JSON.stringify({
    siteID: 'test-site', token: 'test-store', edgeURL: blob, uncachedEdgeURL: blob
  })).toString('base64');
  t.after(() => {
    delete globalThis.netlifyIdentityContext;
    delete globalThis.netlifyBlobsContext;
  });
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (new URL(url).origin === blob) return new Response(null, {status: 404});
    assert.equal(String(url), site+'/.netlify/identity/user');
    seen.push(new Headers(init.headers).get('Authorization'));
    return Response.json(profile, {status: providerStatus});
  });
  function board() {
    const jwt = cookies.get('nf_jwt');
    const headers = jwt ? {Cookie: 'nf_jwt='+jwt, 'X-JomCampus-Account': 'required'} : {};
    return campus(new Request(site+'/api/board', {headers}), context);
  }
  const guest = await board();
  assert.equal(guest.status, 200);
  assert.equal((await guest.json()).account, null);
  assert.deepEqual(seen, []);

  cookies.set('nf_jwt', 'student-session');
  for (const status of [200, 503, 200, 401]) {
    providerStatus = status;
    const response = await board();
    assert.equal(response.status, status);
    if (status === 200) assert.deepEqual((await response.json()).account,
      {email: profile.email, verified: true, canClaimGuest: false});
  }
  providerStatus = 200;
  delete profile.confirmed_at;
  assert.equal((await board()).status, 401);
  assert.deepEqual(seen, Array(5).fill('Bearer student-session'));
});
