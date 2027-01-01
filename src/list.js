const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (char) => escapes[char]);

export const itemCard = (item) => `<li class="card"><h2>${escapeHtml(item.name)}</h2></li>`;

export const loadItems = async (apiUrl, resource, fetchImpl = fetch) => {
  const response = await fetchImpl(`${apiUrl}/api/${resource}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.json())[resource];
};
