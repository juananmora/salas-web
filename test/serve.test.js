import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createWeb } from '../src/serve.js';

const listen = (server) =>
  new Promise((resolve) => server.listen(0, () => resolve(`http://localhost:${server.address().port}`)));

test('serves the site and does not proxy the API', async () => {
  const web = createWeb({ root: 'public' });
  const base = await listen(web);
  assert.match(await (await fetch(base)).text(), /data-component="salas-web"/);
  assert.equal((await fetch(`${base}/nope`)).status, 404);
  assert.equal((await fetch(base, { method: 'POST' })).status, 405);
  assert.equal((await fetch(`${base}/api/rooms`)).status, 404);
  web.closeAllConnections();
  web.close();
});
