// Client of salas-api. Every answer is checked before the page uses it.
export class ApiError extends Error {
  constructor(kind, status) {
    super(status ? `API ${kind} ${status}` : `API ${kind}`);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
  }
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const isRoom = (room) =>
  typeof room?.id === 'string' &&
  typeof room.name === 'string' &&
  room.name.trim() !== '' &&
  typeof room.capacity === 'number' &&
  Number.isFinite(room.capacity);

const isReservation = (reservation) =>
  typeof reservation?.roomId === 'string' &&
  DATE.test(reservation.date) &&
  TIME.test(reservation.startTime) &&
  TIME.test(reservation.endTime) &&
  typeof reservation.reservedBy === 'string' &&
  reservation.reservedBy.trim() !== '';

const keepValid = (data, isValid) => {
  if (!Array.isArray(data)) throw new ApiError('invalid');
  const items = data.filter((item) => isValid(item));
  return { items, skipped: data.length - items.length };
};

/** Time a request may wait for the API before it counts as «no responde». */
export const REQUEST_TIMEOUT_MS = 8000;

/** `fetchImpl` is injectable so the tests need no server. */
export const createApi = (baseUrl, fetchImpl = fetch) => {
  const request = async (path, init) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      let response;
      try {
        response = await fetchImpl(`${baseUrl}${path}`, { ...init, signal: controller.signal });
      } catch {
        throw new ApiError('network');
      }
      if (!response.ok) throw new ApiError('http', response.status);
      try {
        return await response.json();
      } catch {
        if (controller.signal.aborted) throw new ApiError('network');
        throw new ApiError('invalid', response.status);
      }
    } finally {
      clearTimeout(timer);
    }
  };

  return {
    /** @returns {Promise<{items: object[], skipped: number}>} */
    rooms: async () => keepValid(await request('/rooms'), isRoom),
    /** @returns {Promise<{items: object[], skipped: number}>} */
    reservations: async (date) =>
      keepValid(await request(`/reservations?date=${encodeURIComponent(date)}`), isReservation),
    createReservation: async (body) => {
      const reservation = await request('/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!isReservation(reservation)) throw new ApiError('invalid');
      return reservation;
    },
  };
};
