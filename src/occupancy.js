/** Groups the reservations of one day by room, each room's slots ordered by start time. */
export const groupByRoom = (rooms, reservations) =>
  rooms.map((room) => ({
    room,
    reservations: reservations
      .filter((reservation) => reservation.roomId === room.id)
      .sort((a, b) => a.startTime.localeCompare(b.startTime)),
  }));

/** Hands out request ids; only the newest one is still allowed to change the page. */
export const requestGate = () => {
  let latest = 0;
  return {
    next: () => ++latest,
    isLatest: (id) => id === latest,
  };
};

/** Shown instead of a count when the rooms or the reservations of the day cannot be read. */
export const availabilityUnavailableMessage = 'No se puede calcular la disponibilidad ahora';

/**
 * «N de M salas libres»: N rooms without any reservation that day, M rooms in total.
 * Reservations of rooms not in the list do not count. No rooms gives '' (never «0 de 0»).
 */
export const freeRoomsText = (rooms, reservations) => {
  if (rooms.length === 0) return '';
  const busy = new Set(reservations.map((reservation) => reservation.roomId));
  const free = rooms.filter((room) => !busy.has(room.id)).length;
  return `${free} de ${rooms.length} salas libres`;
};
