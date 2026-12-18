import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config';
import { pool } from './src/db.js';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3000;
app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));
app.use(express.urlencoded({ extended: false, limit: '20kb' }));

const categories = new Set(['men', 'women', 'kids', 'sports', 'sandals', 'formal', 'slippers', 'shoes']);
const clean = value => typeof value === 'string' ? value.trim() : value;
function validateProduct(body = {}) {
  const errors = {};
  const name = clean(body.name);
  const category = clean(body.category)?.toLowerCase();
  const size = clean(body.size ?? '');
  const description = clean(body.description ?? '');
  const price = Number(body.price);
  const stock = Number(body.stock);
  if (typeof name !== 'string' || name.length < 2 || name.length > 100) errors.name = 'Name must be 2–100 characters.';
  if (!categories.has(category)) errors.category = 'Choose a valid product category.';
  if (!Number.isFinite(price) || price <= 0 || price > 10000000) errors.price = 'Price must be greater than 0 and at most 10,000,000.';
  if (!Number.isInteger(stock) || stock < 0 || stock > 1000000) errors.stock = 'Stock must be a whole number from 0 to 1,000,000.';
  if (typeof size !== 'string' || size.length > 50) errors.size = 'Size must be at most 50 characters.';
  if (typeof description !== 'string' || description.length > 1000) errors.description = 'Description must be at most 1,000 characters.';
  if (Object.keys(errors).length) return { errors };
  return { value: { name, category, price: Number(price.toFixed(2)), size, stock, description } };
}

app.get('/api/health', async (_req, res) => {
  try { await pool.query('SELECT 1'); res.json({ ok: true, database: 'connected' }); }
  catch { res.status(503).json({ ok: false, database: 'unavailable' }); }
});

// READ all products; optional category and search filters.
app.get('/api/products', async (req, res, next) => {
  try {
    const conditions = []; const params = [];
    if (req.query.category && req.query.category !== 'all') { conditions.push('category = ?'); params.push(String(req.query.category).toLowerCase()); }
    if (req.query.search) { conditions.push('(name LIKE ? OR description LIKE ?)'); params.push(`%${String(req.query.search).slice(0, 80)}%`, `%${String(req.query.search).slice(0, 80)}%`); }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.execute(`SELECT id, name, category, price, size, stock, description, created_at, updated_at FROM products ${where} ORDER BY created_at DESC, id DESC`, params);
    res.json({ data: rows });
  } catch (err) { next(err); }
});

// READ one product.
app.get('/api/products/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid product ID.' });
    const [rows] = await pool.execute('SELECT * FROM products WHERE id = ?', [id]);
    if (!rows.length) return res.status(404).json({ error: 'Product not found.' });
    res.json({ data: rows[0] });
  } catch (err) { next(err); }
});

// CREATE product.
app.post('/api/products', async (req, res, next) => {
  const result = validateProduct(req.body);
  if (result.errors) return res.status(422).json({ error: 'Validation failed.', details: result.errors });
  try {
    const p = result.value;
    const [created] = await pool.execute('INSERT INTO products (name, category, price, size, stock, description) VALUES (?, ?, ?, ?, ?, ?)', [p.name, p.category, p.price, p.size, p.stock, p.description]);
    const [rows] = await pool.execute('SELECT * FROM products WHERE id = ?', [created.insertId]);
    res.status(201).json({ message: 'Product created.', data: rows[0] });
  } catch (err) { next(err); }
});

// UPDATE product.
app.put('/api/products/:id', async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid product ID.' });
  const result = validateProduct(req.body);
  if (result.errors) return res.status(422).json({ error: 'Validation failed.', details: result.errors });
  try {
    const p = result.value;
    const [updated] = await pool.execute('UPDATE products SET name=?, category=?, price=?, size=?, stock=?, description=? WHERE id=?', [p.name, p.category, p.price, p.size, p.stock, p.description, id]);
    if (!updated.affectedRows) return res.status(404).json({ error: 'Product not found.' });
    const [rows] = await pool.execute('SELECT * FROM products WHERE id=?', [id]);
    res.json({ message: 'Product updated.', data: rows[0] });
  } catch (err) { next(err); }
});

// DELETE product.
app.delete('/api/products/:id', async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid product ID.' });
  try {
    const [result] = await pool.execute('DELETE FROM products WHERE id=?', [id]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Product not found.' });
    res.json({ message: 'Product deleted.' });
  } catch (err) { next(err); }
});

// Store contact enquiries in MySQL too.
app.post('/api/contact', async (req, res, next) => {
  const name = clean(req.body?.name); const phone = clean(req.body?.phone); const message = clean(req.body?.message);
  const errors = {};
  if (typeof name !== 'string' || name.length < 2 || name.length > 100) errors.name = 'Enter a name between 2 and 100 characters.';
  if (typeof phone !== 'string' || !/^[+()\d\s-]{7,20}$/.test(phone)) errors.phone = 'Enter a valid phone number.';
  if (typeof message !== 'string' || message.length < 5 || message.length > 2000) errors.message = 'Message must be 5–2,000 characters.';
  if (Object.keys(errors).length) return res.status(422).json({ error: 'Validation failed.', details: errors });
  try {
    await pool.execute('INSERT INTO contact_messages (name, phone, message) VALUES (?, ?, ?)', [name, phone, message]);
    res.status(201).json({ ok: true, message: 'Enquiry saved.' });
  } catch (err) { next(err); }
});

app.use(express.static(__dirname, { extensions: ['html'] }));
app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error. Check the server log.' });
});
app.listen(PORT, '0.0.0.0', () => console.log(`Laxmi Footwear running at http://localhost:${PORT}`));
