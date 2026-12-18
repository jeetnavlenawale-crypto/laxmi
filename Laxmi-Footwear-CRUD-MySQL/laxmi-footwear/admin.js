const form = document.getElementById('product-form');
const rows = document.getElementById('product-rows');
const listStatus = document.getElementById('list-status');
const message = document.getElementById('form-message');
const fields = ['name','category','price','stock','size','description'];
const byId = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
let products = [];

async function api(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = result.details ? Object.values(result.details).join(' ') : result.error;
    throw new Error(detail || 'Request failed.');
  }
  return result;
}
async function loadProducts() {
  listStatus.textContent = 'Loading products…';
  try {
    const result = await api('/api/products'); products = result.data || [];
    rows.innerHTML = products.map(p => `<tr><td>${esc(p.name)}<small>${esc(p.size)}</small></td><td>${esc(p.category)}</td><td>₹${Number(p.price).toLocaleString('en-IN')}</td><td>${p.stock}</td><td class="actions"><button class="text-btn" data-edit="${p.id}" type="button">Edit</button><button class="text-btn danger" data-delete="${p.id}" type="button">Delete</button></td></tr>`).join('');
    listStatus.textContent = `${products.length} product(s) in database.`;
  } catch (error) { listStatus.textContent = error.message; }
}
function resetForm() {
  form.reset(); byId('product-id').value = ''; byId('form-title').textContent = 'Add a product';
  byId('save-button').textContent = 'Save product'; byId('cancel-button').hidden = true; message.textContent = '';
}
function editProduct(id) {
  const p = products.find(item => item.id === id); if (!p) return;
  byId('product-id').value = p.id;
  fields.forEach(field => byId(field).value = p[field] ?? '');
  byId('form-title').textContent = `Edit product #${p.id}`;
  byId('save-button').textContent = 'Update product'; byId('cancel-button').hidden = false;
  message.textContent = 'Editing selected product.';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
form.addEventListener('submit', async event => {
  event.preventDefault(); message.textContent = '';
  const data = Object.fromEntries(fields.map(field => [field, byId(field).value.trim()]));
  data.price = Number(data.price); data.stock = Number(data.stock);
  if (data.name.length < 2 || !data.category || !Number.isFinite(data.price) || data.price <= 0 || !Number.isInteger(data.stock) || data.stock < 0) {
    message.textContent = 'Check the product name, category, positive price and whole-number stock.'; return;
  }
  const id = byId('product-id').value;
  try {
    await api(id ? `/api/products/${id}` : '/api/products', { method: id ? 'PUT' : 'POST', body: JSON.stringify(data) });
    message.textContent = id ? 'Product updated successfully.' : 'Product added successfully.';
    resetForm(); await loadProducts();
  } catch (error) { message.textContent = error.message; }
});
rows.addEventListener('click', async event => {
  const edit = event.target.closest('[data-edit]'); const del = event.target.closest('[data-delete]');
  if (edit) editProduct(Number(edit.dataset.edit));
  if (del) {
    const id = Number(del.dataset.delete); const p = products.find(item => item.id === id);
    if (!window.confirm(`Delete “${p?.name || 'this product'}”? This cannot be undone.`)) return;
    try { await api(`/api/products/${id}`, { method: 'DELETE' }); if (byId('product-id').value === String(id)) resetForm(); await loadProducts(); }
    catch (error) { listStatus.textContent = error.message; }
  }
});
byId('cancel-button').addEventListener('click', resetForm);
byId('refresh-button').addEventListener('click', loadProducts);
loadProducts();
