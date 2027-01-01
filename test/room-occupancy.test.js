import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiError, createApi } from '../src/api.js';
import { dayStatus, loadErrorMessage, noRoomsMessage } from '../src/list.js';
import { groupByRoom, requestGate } from '../src/occupancy.js';

const json = (status, body) => ({ ok: status < 400, status, json: async () => body });
const rooms = [
  { id: 'r1', name: 'Atlas', capacity: 8 },
  { id: 'r2', name: 'Bruselas', capacity: 4 },
];
const reservation = (overrides) => ({
  id: 'b1',
  roomId: 'r1',
  date: '2027-03-10',
  startTime: '09:00',
  endTime: '10:00',
  reservedBy: 'Ana',
  ...overrides,
});

test('AC-08 requests go to the configured base URL', async () => {
  const urls = [];
  const api = createApi('http://api.test:3000', async (url) => {
    urls.push(url);
    return json(200, []);
  });
  await api.rooms();
  await api.reservations('2027-03-10');
  assert.deepEqual(urls, ['http://api.test:3000/rooms', 'http://api.test:3000/reservations?date=2027-03-10']);
});

test('AC-01 lists the rooms the API answers, in its order', async () => {
  const api = createApi('http://api', async () => json(200, rooms));
  assert.deepEqual(await api.rooms(), { items: rooms, skipped: 0 });
});

test('AC-05 a failed connection is a network error', async () => {
  const api = createApi('http://api', async () => {
    throw new TypeError('fetch failed');
  });
  await assert.rejects(api.rooms(), (error) => error instanceof ApiError && error.kind === 'network');
});

test('AC-06 an HTTP error keeps its status', async () => {
  const api = createApi('http://api', async () => json(500, { error: 'caído' }));
  await assert.rejects(api.reservations('2027-03-10'), (error) => error.kind === 'http' && error.status === 500);
});

test('AC-05 and AC-06 the page says what went wrong with the API', () => {
  assert.match(loadErrorMessage(new ApiError('network'), 'http://api'), /No se puede conectar con la API \(http:\/\/api\)/);
  assert.match(loadErrorMessage(new ApiError('http', 500), 'http://api'), /respondido con un error/);
  assert.match(loadErrorMessage(new ApiError('invalid', 200), 'http://api'), /no se pueden leer/);
});

test('AC-10 rooms without a name or with a non-numeric capacity are dropped and counted', async () => {
  const data = [rooms[0], { id: 'r3', name: '', capacity: 3 }, { id: 'r4', name: 'Coral', capacity: '6' }, null];
  const api = createApi('http://api', async () => json(200, data));
  assert.deepEqual(await api.rooms(), { items: [rooms[0]], skipped: 3 });
});

test('AC-10 malformed reservations are dropped and counted', async () => {
  const data = [reservation(), reservation({ startTime: '9:00' }), reservation({ reservedBy: ' ' })];
  const api = createApi('http://api', async () => json(200, data));
  assert.deepEqual(await api.reservations('2027-03-10'), { items: [data[0]], skipped: 2 });
});

test('AC-10 the day status says when API data was skipped', () => {
  assert.equal(dayStatus(2, '2027-03-10', 0), '2 salas el 2027-03-10.');
  assert.match(dayStatus(2, '2027-03-10', 3), /omitido/);
});

test('an answer that is not a JSON array is invalid', async () => {
  const api = createApi('http://api', async () => json(200, { rooms }));
  await assert.rejects(api.rooms(), (error) => error.kind === 'invalid');
});

test('the date of the query is encoded and the day is asked for', async () => {
  let asked;
  const api = createApi('http://api', async (url) => {
    asked = url;
    return json(200, []);
  });
  await api.reservations('2027-03-10');
  assert.equal(asked, 'http://api/reservations?date=2027-03-10');
});

test('AC-02 an empty room list shows the no-rooms message and no room cards', () => {
  assert.equal(dayStatus(0, '2027-03-10', 0), noRoomsMessage);
  assert.deepEqual(groupByRoom([], [reservation()]), []);
});

test('AC-03 groups the reservations of a day by room, ordered by start time', () => {
  const reservations = [
    reservation({ startTime: '11:00', endTime: '12:00', reservedBy: 'Luis' }),
    reservation({ roomId: 'r2' }),
    reservation({ startTime: '09:00' }),
  ];
  const grouped = groupByRoom(rooms, reservations);
  assert.deepEqual(
    grouped[0].reservations.map((r) => [r.startTime, r.reservedBy]),
    [['09:00', 'Ana'], ['11:00', 'Luis']],
  );
  assert.equal(grouped[1].reservations.length, 1);
});

test('AC-04 a room without reservations on the new day is free', () => {
  const grouped = groupByRoom(rooms, []);
  assert.deepEqual(grouped.map((g) => g.reservations), [[], []]);
});

test('AC-04 an answer to an older day request is discarded', () => {
  const gate = requestGate();
  const first = gate.next();
  const second = gate.next();
  assert.equal(gate.isLatest(first), false);
  assert.equal(gate.isLatest(second), true);
});
