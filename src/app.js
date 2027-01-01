import { createApi, ApiError } from './api.js';
import { submitBooking } from './booking.js';
import { groupByRoom } from './occupancy.js';
import { escapeHtml, noRoomsMessage, roomCard } from './list.js';

const config = window.APP_CONFIG;
const api = createApi(config.apiUrl);
const $ = (id) => document.getElementById(id);
const fields = ['roomId', 'date', 'startTime', 'endTime', 'reservedBy'];

let rooms = [];
let latestRequest = 0;

const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

const loadErrorMessage = (error) => {
  if (error instanceof ApiError && error.kind === 'http') return 'La API ha respondido con un error. Inténtalo de nuevo.';
  if (error instanceof ApiError && error.kind === 'invalid') return 'La API ha devuelto datos que no se pueden leer.';
  return `No se puede conectar con la API (${config.apiUrl}). Comprueba que está en marcha y vuelve a intentarlo.`;
};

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
  const request = ++latestRequest;
  $('status').textContent = 'Cargando…';
  $('items').innerHTML = '';
  try {
    const [roomList, reservations] = await Promise.all([api.rooms(), api.reservations(date)]);
    if (request !== latestRequest) return;
    rooms = roomList.items;
    fillRoomSelect(rooms);
    $('items').innerHTML = groupByRoom(rooms, reservations.items).map(roomCard).join('');
    const skipped = roomList.skipped + reservations.skipped;
    const count = rooms.length ? `${rooms.length} salas el ${date}.` : noRoomsMessage;
    $('status').textContent = skipped ? `${count} Algunos datos de la API no se han podido leer y se han omitido.` : count;
  } catch (error) {
    if (request !== latestRequest) return;
    $('status').textContent = loadErrorMessage(error);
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

$('day').addEventListener('change', () => {
  if (!$('day').value) return;
  $('date').value = $('day').value;
  showDay($('day').value);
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
    const { roomId, date, startTime, endTime } = result.reservation;
    const room = rooms.find((item) => item.id === roomId)?.name ?? 'la sala';
    $('booking-status').textContent = `Reserva confirmada: ${room}, ${date} de ${startTime} a ${endTime}.`;
    $('day').value = date;
    $('date').value = date;
    showDay(date);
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

showDay($('day').value);
