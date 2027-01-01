import { createApi } from './api.js';
import { confirmationMessage, submitBooking } from './booking.js';
import { availabilityUnavailableMessage, freeRoomsText, groupByRoom, requestGate } from './occupancy.js';
import { dayStatus, escapeHtml, loadErrorMessage, roomCard } from './list.js';

const config = window.APP_CONFIG;
const api = createApi(config.apiUrl);
const $ = (id) => document.getElementById(id);
const fields = ['roomId', 'date', 'startTime', 'endTime', 'reservedBy'];

let rooms = [];
const gate = requestGate();

/** The header counter: an empty text hides it, so it never shows a false number. */
const showAvailability = (text) => {
  $('availability').textContent = text;
  $('availability').hidden = text === '';
};

const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

const fillRoomSelect = (list) => {
  const select = $('roomId');
  const current = select.value;
  select.innerHTML = '<option value="">Elige una sala</option>' + list
    .map((room) => `<option value="${escapeHtml(room.id)}">${escapeHtml(room.name)} (${escapeHtml(room.capacity)} personas)</option>`)
    .join('');
  select.value = list.some((room) => room.id === current) ? current : '';
};

/** Shows the rooms and the occupancy of one day. A newer request discards the answer of an older one. */
const showDay = async (date) => {
  const request = gate.next();
  $('status').textContent = 'Cargando…';
  $('items').innerHTML = '';
  showAvailability('');
  try {
    const [roomList, reservations] = await Promise.all([api.rooms(), api.reservations(date)]);
    if (!gate.isLatest(request)) return;
    rooms = roomList.items;
    fillRoomSelect(rooms);
    $('items').innerHTML = groupByRoom(rooms, reservations.items).map(roomCard).join('');
    showAvailability(freeRoomsText(rooms, reservations.items));
    $('status').textContent = dayStatus(rooms.length, date, roomList.skipped + reservations.skipped);
  } catch (error) {
    if (!gate.isLatest(request)) return;
    $('status').textContent = loadErrorMessage(error, config.apiUrl);
    showAvailability(availabilityUnavailableMessage);
  }
};

const clearErrors = () => {
  $('form-alert').textContent = '';
  $('booking-status').textContent = '';
  for (const name of fields) {
    $(`error-${name}`).textContent = '';
    $(name).removeAttribute('aria-invalid');
  }
};

const showValidationErrors = (errors) => {
  for (const [name, message] of Object.entries(errors)) {
    $(`error-${name}`).textContent = message;
    $(name).setAttribute('aria-invalid', 'true');
  }
  $('form-alert').textContent = 'Revisa los campos marcados.';
  $(Object.keys(errors)[0]).focus();
};

$('version').textContent = `salas-web ${config.version} · ${config.environment}`;
$('day').value = today();
$('date').value = $('day').value;

$('day').addEventListener('change', async () => {
  if (!$('day').value) return;
  $('date').value = $('day').value;
  await showDay($('day').value);
});
$('reload').addEventListener('click', () => showDay($('day').value));

$('booking-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  clearErrors();
  submit.disabled = true;
  try {
    const result = await submitBooking((body) => api.createReservation(body), Object.fromEntries(new FormData(form)));
    if (result.kind === 'validation') return showValidationErrors(result.errors);
    if (!result.ok) {
      $('form-alert').textContent = result.message;
      return;
    }
    $('booking-status').textContent = confirmationMessage(rooms, result.reservation);
    $('day').value = result.reservation.date;
    $('date').value = result.reservation.date;
    await showDay(result.reservation.date);
  } finally {
    submit.disabled = false;
  }
});

for (const name of fields) {
  $(name).addEventListener('input', () => {
    $(`error-${name}`).textContent = '';
    $(name).removeAttribute('aria-invalid');
  });
}

await showDay($('day').value);
