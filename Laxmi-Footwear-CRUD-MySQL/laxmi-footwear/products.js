const grid = document.getElementById('grid');
const statusEl = document.getElementById('products-status');
const searchInput = document.getElementById('product-search');
const filterButtons = document.querySelectorAll('[data-f]');
let selectedCategory = 'all';
let searchTerm = '';
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

async function loadProducts() {
  statusEl.textContent = 'Loading products…';
  const params = new URLSearchParams();
  if (selectedCategory !== 'all') params.set('category', selectedCategory);
  if (searchTerm) params.set('search', searchTerm);
  try {
    const response = await fetch(`/api/products?${params}`);
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Could not load products.');
    const products = result.data || [];
    grid.innerHTML = products.map(p => `<article class="pc"><div class="ph" style="--c:#5b4636"><svg viewBox="0 0 64 40" aria-hidden="true"><path fill="currentColor" d="M2 30c0-3 1-5 3-6l9-4c3-1 5-4 6-8l3-3c2 4 6 7 11 8 6 1 10 3 14 6l12 3c2 1 3 3 3 5v3c0 1-1 2-2 2H4c-1 0-2-1-2-2z"/></svg></div><h3>${esc(p.name)}</h3><p class="mut">${esc(p.category)} · Sizes ${esc(p.size || 'Ask in store')}</p><p class="pr">₹${Number(p.price).toLocaleString('en-IN')}</p><p class="mut">${Number(p.stock)} in stock</p><p>${esc(p.description)}</p><a class="btn sm" href="/contact">Enquire</a></article>`).join('');
    statusEl.textContent = products.length ? `${products.length} product(s) found.` : 'No products found. Try another search or category.';
  } catch (error) {
    grid.innerHTML = '';
    statusEl.textContent = `${error.message} Please check that the API and database are running.`;
  }
}
filterButtons.forEach(button => button.addEventListener('click', () => {
  selectedCategory = button.dataset.f;
  filterButtons.forEach(b => b.classList.toggle('on', b === button));
  loadProducts();
}));
let searchTimer;
searchInput?.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => { searchTerm = searchInput.value.trim(); loadProducts(); }, 250);
});
loadProducts();
