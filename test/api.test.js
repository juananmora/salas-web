import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiError, createApi, REQUEST_TIMEOUT_MS } from '../src/api.js';

const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });

test('AVISO AC-01 a network error on GET /rooms is reported as kind network', async () => {
  const api = createApi('http://api', async () => {
    throw new TypeError('fetch failed');
  });
  await assert.rejects(api.rooms(), (error) => error instanceof ApiError && error.kind === 'network');
});

test('AVISO AC-02 a 5xx answer keeps its status so the page can show the outage notice', async () => {
  const api = createApi('http://api', async () => json({}, 503));
  await assert.rejects(api.reservations('2027-01-01'), (error) => error.kind === 'http' && error.status === 503);
});

test('AVISO AC-07 a 4xx answer is reported as http with its status, not as network', async () => {
  const api = createApi('http://api', async () => json({}, 404));
  await assert.rejects(api.rooms(), (error) => error.kind === 'http' && error.status === 404);
});

test('AVISO AC-06 a request without answer is cancelled after 8 s and counts as network', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let calls = 0;
  const fetchImpl = (url, init) => {
    calls += 1;
    return new Promise((_, reject) =>
      init.signal.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError'))),
    );
  };
  const api = createApi('http://api', fetchImpl);
  let settled = false;
  const outcome = api.rooms().catch((error) => {
    settled = true;
    return error;
  });

  t.mock.timers.tick(REQUEST_TIMEOUT_MS - 1);
  await Promise.resolve();
  assert.equal(settled, false);

  t.mock.timers.tick(1);
  const error = await outcome;
  assert.ok(error instanceof ApiError);
  assert.equal(error.kind, 'network');
  assert.equal(calls, 1, 'the request is not retried');
});

test('AVISO AC-06 a body that stops arriving after the timeout is also reported as network', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const fetchImpl = async (url, init) => ({
    ok: true,
    status: 200,
    json: () =>
      new Promise((_, reject) =>
        init.signal.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError'))),
      ),
  });
  const api = createApi('http://api', fetchImpl);
  const outcome = api.rooms().catch((error) => error);
  await Promise.resolve();
  t.mock.timers.tick(REQUEST_TIMEOUT_MS);
  const error = await outcome;
  assert.equal(error.kind, 'network');
});

test('AVISO AC-06 an answer in time clears the timer, so the request is not cancelled later', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let signal;
  const api = createApi('http://api', async (url, init) => {
    signal = init.signal;
    return json([{ id: 'r1', name: 'Atlas', capacity: 8 }]);
  });
  const result = await api.rooms();
  assert.equal(result.items.length, 1);
  t.mock.timers.tick(REQUEST_TIMEOUT_MS);
  assert.equal(signal.aborted, false);
});
