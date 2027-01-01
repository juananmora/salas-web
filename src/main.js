import { createWeb } from './serve.js';

const port = Number(process.env.PORT ?? 8080);
createWeb().listen(port, () => console.log(`salas-web on :${port}`));
