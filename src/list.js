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
