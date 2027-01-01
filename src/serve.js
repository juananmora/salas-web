import { createReadStream, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

const text = (res, status, body) => res.writeHead(status, { 'Content-Type': 'text/plain' }).end(body);

/** Serves the built static site. The browser calls the API directly (see CLAUDE.md). */
export const createWeb = ({ root = 'dist' } = {}) =>
  createServer((req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');
    if (req.method !== 'GET') return text(res, 405, 'method not allowed');
    const file = join(root, normalize(pathname === '/' ? '/index.html' : pathname));
    if (!file.startsWith(`${normalize(root)}/`) || !existsSync(file)) return text(res, 404, 'not found');
    res.writeHead(200, { 'Content-Type': `${types[extname(file)] ?? 'text/plain'}; charset=utf-8` });
    return createReadStream(file).pipe(res);
  });
