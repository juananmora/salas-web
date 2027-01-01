import { ApiError } from './api.js';

/** Room card: name, capacity and the day's reservations, as groupByRoom returns them. */
const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (char) => escapes[char]);

export const noRoomsMessage = 'No hay salas dadas de alta en la API.';

const slots = (reservations) =>
  reservations.length === 0
    ? '<p class="free">Libre todo el día</p>'
    : `<ul class="slots">${reservations
        .map((r) => `<li>${escapeHtml(`${r.startTime}–${r.endTime}`)} · ${escapeHtml(r.reservedBy)}</li>`)
        .join('')}</ul>`;

export const roomCard = ({ room, reservations }) =>
  `<li class="card"><h2>${escapeHtml(room.name)}</h2><p class="capacity">Aforo: ${escapeHtml(room.capacity)} personas</p>${slots(reservations)}</li>`;

/** Status line shown above the rooms once the day is loaded. */
export const dayStatus = (roomCount, date, skipped) => {
  const count = roomCount ? `${roomCount} salas el ${date}.` : noRoomsMessage;
  return skipped ? `${count} Algunos datos de la API no se han podido leer y se han omitido.` : count;
};

/** What the page says when the API cannot be read. */
export const loadErrorMessage = (error, apiUrl) => {
  if (error instanceof ApiError && error.kind === 'http') return 'La API ha respondido con un error. Inténtalo de nuevo.';
  if (error instanceof ApiError && error.kind === 'invalid') return 'La API ha devuelto datos que no se pueden leer.';
  return `No se puede conectar con la API (${apiUrl}). Comprueba que está en marcha y vuelve a intentarlo.`;
};

/** Alert shown above the rooms when the API does not answer (network, timeout or 5xx). Null for any other failure. */
export const outageNotice = (error, apiUrl) => {
  const down = error instanceof ApiError && (error.kind === 'network' || (error.kind === 'http' && error.status >= 500));
  if (!down) return null;
  return `<p class="outage-message">No se puede conectar con la API (${escapeHtml(apiUrl)}). Comprueba que está en marcha y vuelve a intentarlo.</p>`;
};
