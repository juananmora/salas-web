import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ApiError, createApi } from '../src/api.js';
import { confirmationMessage, submitBooking, validateBooking } from '../src/booking.js';

const form = {
  roomId: 'r1',
  date: '2027-03-10',
  startTime: '09:00',
  endTime: '10:00',
  reservedBy: 'Ana',
};

test('RF-03 the booking form has the five fields and the status regions', () => {
  const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  for (const name of ['roomId', 'date', 'startTime', 'endTime', 'reservedBy']) {
    assert.match(html, new RegExp(`<(select|input) id="${name}" name="${name}"`), `falta el campo ${name}`);
  }
  assert.match(html, /<div id="form-alert" class="message error" role="alert">/);
  assert.match(html, /<p id="booking-status" class="message success" role="status">/);
  assert.doesNotMatch(html, /<option value="r\d+"/, 'las salas no se escriben a mano');
});

test('AC-14 a missing field is reported in Spanish and no request is sent', async () => {
  let called = false;
  const result = await submitBooking(async () => (called = true), { ...form, reservedBy: '' });
  assert.equal(result.kind, 'validation');
  assert.equal(result.errors.reservedBy, 'Indica quién reserva.');
  assert.equal(called, false);
});

test('AC-14 a malformed date, a malformed time and an end not after the start are rejected', () => {
  assert.match(validateBooking({ ...form, date: '10/03/2027' }).errors.date, /AAAA-MM-DD/);
  assert.match(validateBooking({ ...form, date: '2027-02-31' }).errors.date, /AAAA-MM-DD/);
  assert.match(validateBooking({ ...form, startTime: '9:00' }).errors.startTime, /HH:MM/);
  assert.match(validateBooking({ ...form, endTime: '09:00' }).errors.endTime, /posterior/);
  assert.match(validateBooking({ ...form, endTime: '08:30' }).errors.endTime, /posterior/);
  assert.deepEqual(validateBooking(form), { valid: true, errors: {} });
});

test('AC-11 and AC-12 a 201 sends the exact body and confirms with the reservation', async () => {
  let sent;
  const created = { id: 'b9', ...form };
  const result = await submitBooking(async (body) => {
    sent = body;
    return created;
  }, { ...form, reservedBy: '  Ana  ' });
  assert.deepEqual(sent, form);
  assert.deepEqual(result, { ok: true, reservation: created });
});

test('AC-11 the confirmation names the room and the slot, or says "la sala" if the room is unknown', () => {
  assert.equal(
    confirmationMessage([{ id: 'r1', name: 'Atlas', capacity: 8 }], form),
    'Reserva confirmada: Atlas, 2027-03-10 de 09:00 a 10:00.',
  );
  assert.equal(confirmationMessage([], form), 'Reserva confirmada: la sala, 2027-03-10 de 09:00 a 10:00.');
});

test('AC-12 createReservation sends a JSON POST with the booking as body', async () => {
  const calls = [];
  const api = createApi('http://api', async (url, init) => {
    calls.push({ url, init });
    return json(201, { id: 'b9', ...form });
  });
  const created = await api.createReservation(form);
  assert.equal(calls[0].url, 'http://api/reservations');
  assert.equal(calls[0].init.method, 'POST');
  assert.equal(calls[0].init.headers['Content-Type'], 'application/json');
  assert.deepEqual(JSON.parse(calls[0].init.body), form);
  assert.equal(created.id, 'b9');
});

test('AC-12 a 201 whose body is not a reservation, or is not JSON, is invalid', async () => {
  const wrongBody = createApi('http://api', async () => json(201, { id: 'x' }));
  await assert.rejects(wrongBody.createReservation(form), (error) => error.kind === 'invalid');
  const notJson = createApi('http://api', async () => ({
    ok: true,
    status: 201,
    json: async () => {
      throw new SyntaxError('Unexpected end of JSON input');
    },
  }));
  await assert.rejects(notJson.createReservation(form), (error) => error.kind === 'invalid');
});

test('AC-13 a 409 says the slot is taken', async () => {
  const result = await submitBooking(async () => {
    throw new ApiError('http', 409);
  }, form);
  assert.equal(result.kind, 'conflict');
  assert.match(result.message, /ocupada/);
});

test('AC-15 a 400 says the data is not valid', async () => {
  const result = await submitBooking(async () => {
    throw new ApiError('http', 400);
  }, form);
  assert.equal(result.kind, 'badRequest');
  assert.match(result.message, /no son válidos/);
});

test('AC-16 a 404 says the room no longer exists and suggests reloading', async () => {
  const result = await submitBooking(async () => {
    throw new ApiError('http', 404);
  }, form);
  assert.equal(result.kind, 'missingRoom');
  assert.match(result.message, /Recarga/);
});

test('a network failure or a 5xx says there is no connection', async () => {
  const network = await submitBooking(async () => {
    throw new ApiError('network');
  }, form);
  const server = await submitBooking(async () => {
    throw new ApiError('http', 503);
  }, form);
  assert.equal(network.kind, 'connection');
  assert.equal(server.kind, 'connection');
  assert.match(network.message, /No hay conexión/);
});

test('an unexpected error is reported without leaking its text', async () => {
  const result = await submitBooking(async () => {
    throw new Error('stack secreto');
  }, form);
  assert.equal(result.kind, 'unknown');
  assert.doesNotMatch(result.message, /stack/);
});

function json(status, body) {
  return { ok: status < 400, status, json: async () => body };
}
