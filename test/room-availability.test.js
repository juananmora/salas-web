import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { availabilityUnavailableMessage, freeRoomsText } from '../src/occupancy.js';

const rooms = [
  { id: 'r1', name: 'Atlas', capacity: 8 },
  { id: 'r2', name: 'Bruselas', capacity: 4 },
  { id: 'r3', name: 'Coral', capacity: 6 },
];
const reservation = (roomId) => ({
  id: `b-${roomId}`,
  roomId,
  date: '2027-03-10',
  startTime: '09:00',
  endTime: '10:00',
  reservedBy: 'Ana',
});

test('AC-01 one reserved room of three leaves two free', () => {
  assert.equal(freeRoomsText(rooms, [reservation('r1')]), '2 de 3 salas libres');
});

test('AC-02 no reservations leaves every room free', () => {
  assert.equal(freeRoomsText(rooms, []), '3 de 3 salas libres');
});

test('AC-09 a reservation of an unknown room does not reduce the free rooms', () => {
  assert.equal(freeRoomsText(rooms, [reservation('ghost')]), '3 de 3 salas libres');
});

test('AC-07 an empty room list gives an empty text, never 0 de 0', () => {
  assert.equal(freeRoomsText([], [reservation('r1')]), '');
});

test('AC-06 the unavailable text names no number', () => {
  assert.equal(availabilityUnavailableMessage, 'No se puede calcular la disponibilidad ahora');
  assert.doesNotMatch(availabilityUnavailableMessage, /\d/);
});

test('AC-11 the counter is written with textContent and sits inside the header', () => {
  const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  const header = html.match(/<header[\s\S]*?<\/header>/)[0];
  assert.match(header, /<p id="availability"/);
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.doesNotMatch(app, /availability[^\n]*innerHTML/);
});
