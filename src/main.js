import { createWeb } from './serve.js';

const port = Number(process.env.PORT ?? 8080);
createWeb({ apiUpstream: process.env.API_UPSTREAM }).listen(port, () => console.log(`salas-web on :${port}`));
