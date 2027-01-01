import assert from 'node:assert/strict';
import { test } from 'node:test';
import { itemCard, loadItems } from '../src/list.js';

test('escapes what comes from the API', () => {
  assert.ok(itemCard({ name: `<a b="c">'&` }).includes('&lt;a b=&quot;c&quot;&gt;&#39;&amp;'));
});

test('reads them from the API', async () => {
  const fetchImpl = async (url) => {
    assert.equal(url, 'http://api/api/things');
    return { ok: true, json: async () => ({ things: [1] }) };
  };
  assert.deepEqual(await loadItems('http://api', 'things', fetchImpl), [1]);
  await assert.rejects(loadItems('http://api', 'things', async () => ({ ok: false, status: 500 })), /500/);
});
