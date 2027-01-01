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
