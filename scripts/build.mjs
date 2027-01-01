// Copies the site to dist/ and writes the settings of the release it is.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';

mkdirSync('dist', { recursive: true });
cpSync('public', 'dist', { recursive: true });
for (const file of ['api.js', 'app.js', 'booking.js', 'list.js', 'occupancy.js']) cpSync(`src/${file}`, `dist/${file}`);
const config = {
  apiUrl: (process.env.API_URL || 'http://localhost:3000').replace(/\/+$/, ''),
  // On purpose, to try the factory's way back: the release does not answer with its version.
  version: 'prueba-rollback',
  environment: process.env.APP_ENV ?? 'local',
};
writeFileSync('dist/config.js', `window.APP_CONFIG = ${JSON.stringify(config)};\n`);
console.log(`Built salas-web ${config.version} (${config.environment}) for API ${config.apiUrl}`);
