import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiError } from '../src/api.js';
import { outageNotice, roomCard } from '../src/list.js';

test('AC-09 names and reservations from the API are shown as text, not markup', () => {
  const html = roomCard({
    room: { id: 'r1', name: `<img src=x onerror="alert(1)">'&`, capacity: 8 },
    reservations: [{ startTime: '09:00', endTime: '10:00', reservedBy: '<b>Ana</b>' }],
  });
  assert.ok(html.includes('&lt;img src=x onerror=&quot;alert(1)&quot;&gt;&#39;&amp;'));
  assert.ok(html.includes('&lt;b&gt;Ana&lt;/b&gt;'));
  assert.doesNotMatch(html, /<img|<b>/);
});

test('AC-03 a room card shows name, capacity and each slot as HH:MM–HH:MM with who booked it', () => {
  const html = roomCard({
    room: { id: 'r1', name: 'Atlas', capacity: 8 },
    reservations: [{ startTime: '09:00', endTime: '10:00', reservedBy: 'Ana' }],
  });
  assert.match(html, /<h2>Atlas<\/h2>/);
  assert.match(html, /Aforo: 8 personas/);
  assert.match(html, /09:00–10:00 · Ana/);
});

test('AC-03 a room without reservations is shown as free all day', () => {
  assert.match(roomCard({ room: { id: 'r2', name: 'Bruselas', capacity: 4 }, reservations: [] }), /Libre todo el día/);
});

test('AVISO AC-01 a network failure shows the notice with the API base URL', () => {
  const html = outageNotice(new ApiError('network'), 'http://localhost:3000');
  assert.match(html, /class="outage-message"/);
  assert.match(html, /No se puede conectar con la API \(http:\/\/localhost:3000\)/);
});

test('AVISO AC-02 a 5xx answer shows the notice', () => {
  assert.notEqual(outageNotice(new ApiError('http', 503), 'http://api'), null);
});

test('AVISO AC-07 a 4xx answer, invalid data or another error does not show the notice', () => {
  assert.equal(outageNotice(new ApiError('http', 404), 'http://api'), null);
  assert.equal(outageNotice(new ApiError('invalid'), 'http://api'), null);
  assert.equal(outageNotice(new Error('boom'), 'http://api'), null);
});

test('AVISO AC-08 the API base URL is escaped in the notice', () => {
  const html = outageNotice(new ApiError('network'), 'http://<img src=x>');
  assert.match(html, /&lt;img src=x&gt;/);
  assert.doesNotMatch(html, /<img/);
});
