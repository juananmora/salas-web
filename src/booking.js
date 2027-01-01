import { ApiError } from './api.js';

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const required = {
  roomId: 'Elige una sala.',
  date: 'Indica la fecha.',
  startTime: 'Indica la hora de inicio.',
  endTime: 'Indica la hora de fin.',
  reservedBy: 'Indica quién reserva.',
};

// Rejects dates such as 2027-02-31, which Date would otherwise roll over.
const isRealDate = (text) => {
  if (!DATE.test(text)) return false;
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text;
};

export const validateBooking = (form) => {
  const value = (name) => String(form[name] ?? '').trim();
  const errors = {};
  for (const [name, message] of Object.entries(required)) if (!value(name)) errors[name] = message;
  if (!errors.date && !isRealDate(value('date'))) errors.date = 'La fecha no es válida. Usa el formato AAAA-MM-DD.';
  for (const name of ['startTime', 'endTime']) {
    if (!errors[name] && !TIME.test(value(name))) errors[name] = 'La hora no es válida. Usa el formato HH:MM.';
  }
  // Zero-padded HH:MM strings compare correctly as text.
  if (!errors.startTime && !errors.endTime && value('endTime') <= value('startTime')) {
    errors.endTime = 'La hora de fin debe ser posterior a la de inicio.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
};

const messages = {
  conflict: 'La hora está ocupada en esa sala. Elige otra hora u otra sala; los datos del formulario se conservan.',
  badRequest: 'Los datos no son válidos. Revisa el formulario; los datos se conservan.',
  missingRoom: 'La sala ya no existe. Recarga la lista de salas y vuelve a elegirla.',
  connection: 'No hay conexión con la API. Inténtalo de nuevo en unos minutos.',
  invalid: 'La API ha devuelto una respuesta no válida.',
  unknown: 'No se ha podido crear la reserva. Inténtalo de nuevo.',
};

const failureKind = (error) => {
  if (!(error instanceof ApiError)) return 'unknown';
  if (error.kind === 'network' || error.status >= 500) return 'connection';
  if (error.kind === 'invalid') return 'invalid';
  if (error.status === 409) return 'conflict';
  if (error.status === 400) return 'badRequest';
  if (error.status === 404) return 'missingRoom';
  return 'unknown';
};

/** Validates the form, then sends it. Returns `{ok, reservation}` or `{ok: false, kind, message}`. */
export const submitBooking = async (createReservation, form) => {
  const { valid, errors } = validateBooking(form);
  if (!valid) return { ok: false, kind: 'validation', errors };
  const body = {
    roomId: String(form.roomId).trim(),
    date: String(form.date).trim(),
    startTime: String(form.startTime).trim(),
    endTime: String(form.endTime).trim(),
    reservedBy: String(form.reservedBy).trim(),
  };
  try {
    return { ok: true, reservation: await createReservation(body) };
  } catch (error) {
    const kind = failureKind(error);
    return { ok: false, kind, message: messages[kind] };
  }
};

/** Confirmation after a 201; names the room when the page knows it. */
export const confirmationMessage = (rooms, { roomId, date, startTime, endTime }) => {
  const room = rooms.find((item) => item.id === roomId)?.name ?? 'la sala';
  return `Reserva confirmada: ${room}, ${date} de ${startTime} a ${endTime}.`;
};
