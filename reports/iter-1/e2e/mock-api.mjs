// Simulated salas API for QA end-to-end checks. Synthetic data only; lives outside the repository.
import { createServer } from 'node:http';

const port = Number(process.env.PORT ?? 3000);
let mode = 'normal';
let seq = 100;
const rooms = [
  { id: 'sala-atlas', name: 'Atlas', capacity: 8 },
  { id: 'sala-bit', name: 'Bit', capacity: 4 },
];
const reservations = [
  { id: 'r1', roomId: 'sala-atlas', date: '2027-03-10', startTime: '09:00', endTime: '10:00', reservedBy: 'Ana <b>x</b>' },
];

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};
const send = (res, status, body) => {
  res.writeHead(status, { ...cors, 'Content-Type': 'application/json; charset=utf-8' });
  res.end(body === undefined ? '' : JSON.stringify(body));
};
const err = (res, status, error) => send(res, status, { error });
const overlaps = (a, b) => a.startTime < b.endTime && b.startTime < a.endTime;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const readBody = (req) => new Promise((resolve) => {
  let data = '';
  req.on('data', (c) => { data += c; });
  req.on('end', () => {
    try { resolve(JSON.parse(data || 'null')); } catch { resolve(undefined); }
  });
});

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  if (req.method === 'OPTIONS') return send(res, 204);
  if (url.pathname === '/__mode' && req.method === 'POST') {
    mode = (await readBody(req))?.mode ?? 'normal';
    return send(res, 200, { mode });
  }
  if (url.pathname === '/rooms' && req.method === 'GET') {
    if (mode === 'empty') return send(res, 200, []);
    if (mode === 'rooms500') return err(res, 500, 'fallo');
    return send(res, 200, rooms);
  }
  if (url.pathname === '/reservations' && req.method === 'GET') {
    const date = url.searchParams.get('date');
    if (!date || !DATE.test(date)) return err(res, 400, 'La fecha es obligatoria (AAAA-MM-DD).');
    if (mode === 'day500') return err(res, 500, 'fallo');
    return send(res, 200, reservations.filter((r) => r.date === date));
  }
  if (url.pathname === '/reservations' && req.method === 'POST') {
    const b = await readBody(req);
    const fields = ['roomId', 'date', 'startTime', 'endTime', 'reservedBy'];
    if (!b || fields.some((f) => typeof b[f] !== 'string' || !b[f].trim())) return err(res, 400, 'Datos ausentes o no válidos.');
    if (!DATE.test(b.date) || !TIME.test(b.startTime) || !TIME.test(b.endTime)) return err(res, 400, 'Formato de fecha u hora no válido.');
    if (b.endTime <= b.startTime) return err(res, 400, 'La hora de fin debe ser posterior a la de inicio.');
    if (!rooms.some((r) => r.id === b.roomId)) return err(res, 404, 'La sala no existe.');
    if (reservations.some((r) => r.roomId === b.roomId && r.date === b.date && overlaps(r, b))) {
      return err(res, 409, 'La sala ya está reservada en ese horario.');
    }
    const created = { id: `r${++seq}`, ...b };
    reservations.push(created);
    return send(res, 201, created);
  }
  return err(res, 404, 'No encontrado.');
}).listen(port, () => console.log(`mock salas-api on :${port}`));
