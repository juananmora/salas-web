import { itemCard, loadItems } from './list.js';

const config = window.APP_CONFIG;
const status = document.getElementById('status');
document.getElementById('version').textContent = `salas-web ${config.version} · ${config.environment}`;

try {
  const items = await loadItems(config.apiUrl, 'rooms');
  document.getElementById('items').innerHTML = items.map(itemCard).join('');
  status.textContent = `${items.length} en total`;
} catch {
  status.textContent = 'No se ha podido cargar. Vuelve a intentarlo en unos minutos.';
}
