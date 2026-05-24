const express = require('express');
const router = express.Router();
const { query, get } = require('../config/database');

// Categories
router.get('/categories', (req, res) => {
  res.json(query('SELECT * FROM stock_categories ORDER BY name'));
});

router.post('/categories', (req, res) => {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });
  try {
    const result = query('INSERT INTO stock_categories (name, description) VALUES (?, ?)', [name, description]);
    res.status(201).json({ id: result.lastInsertRowid, name, description });
  } catch (e) {
    res.status(400).json({ error: 'Category already exists' });
  }
});

router.put('/categories/:id', (req, res) => {
  const { name, description } = req.body;
  const result = query('UPDATE stock_categories SET name = ?, description = ? WHERE id = ?', [name, description, req.params.id]);
  if (result.changes === 0) return res.status(404).json({ error: 'Category not found' });
  res.json({ message: 'Updated' });
});

router.delete('/categories/:id', (req, res) => {
  const result = query('DELETE FROM stock_categories WHERE id = ?', [req.params.id]);
  if (result.changes === 0) return res.status(404).json({ error: 'Category not found' });
  res.json({ message: 'Deleted' });
});

// Stock Items
router.get('/items', (req, res) => {
  const { low_stock } = req.query;
  let sql = `
    SELECT s.*, c.name as category_name
    FROM stock_items s
    LEFT JOIN stock_categories c ON s.category_id = c.id
    WHERE 1=1
  `;
  const params = [];
  if (low_stock === 'true') {
    sql += ' AND s.quantity <= s.min_stock';
  }
  sql += ' ORDER BY s.name';
  res.json(query(sql, params));
});

router.get('/items/:id', (req, res) => {
  const rows = query(`
    SELECT s.*, c.name as category_name
    FROM stock_items s
    LEFT JOIN stock_categories c ON s.category_id = c.id
    WHERE s.id = ?
  `, [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: 'Item not found' });
  res.json(rows[0]);
});

router.post('/items', (req, res) => {
  const { code, name, description, category_id, quantity, unit, min_stock, unit_price, location } = req.body;
  if (!code || !name) return res.status(400).json({ error: 'Code and name are required' });
  try {
    const result = query(`
      INSERT INTO stock_items (code, name, description, category_id, quantity, unit, min_stock, unit_price, location)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [code, name, description, category_id || null, quantity || 0, unit || 'pcs', min_stock || 0, unit_price || 0, location]);
    res.status(201).json({ id: result.lastInsertRowid });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.put('/items/:id', (req, res) => {
  const { code, name, description, category_id, quantity, unit, min_stock, unit_price, location } = req.body;
  const result = query(`
    UPDATE stock_items SET code=?, name=?, description=?, category_id=?, quantity=?, unit=?, min_stock=?, unit_price=?, location=?
    WHERE id=?
  `, [code, name, description, category_id || null, quantity || 0, unit || 'pcs', min_stock || 0, unit_price || 0, location, req.params.id]);
  if (result.changes === 0) return res.status(404).json({ error: 'Item not found' });
  res.json({ message: 'Updated' });
});

router.delete('/items/:id', (req, res) => {
  const result = query('DELETE FROM stock_items WHERE id = ?', [req.params.id]);
  if (result.changes === 0) return res.status(404).json({ error: 'Item not found' });
  res.json({ message: 'Deleted' });
});

// Stock Transactions
router.get('/transactions', (req, res) => {
  const { item_id } = req.query;
  let sql = `
    SELECT t.*, i.name as item_name, i.code as item_code
    FROM stock_transactions t
    JOIN stock_items i ON t.item_id = i.id
    WHERE 1=1
  `;
  const params = [];
  if (item_id) { sql += ' AND t.item_id = ?'; params.push(item_id); }
  sql += ' ORDER BY t.transaction_date DESC';
  res.json(query(sql, params));
});

router.post('/transactions', (req, res) => {
  const { item_id, type, quantity, reference, notes, employee_id } = req.body;
  if (!item_id || !type || !quantity) return res.status(400).json({ error: 'Item, type, and quantity required' });
  if (!['in', 'out'].includes(type)) return res.status(400).json({ error: 'Type must be "in" or "out"' });

  const items = query('SELECT * FROM stock_items WHERE id = ?', [item_id]);
  if (items.length === 0) return res.status(404).json({ error: 'Item not found' });
  const item = items[0];

  if (type === 'out' && item.quantity < quantity) {
    return res.status(400).json({ error: `Insufficient stock. Available: ${item.quantity}` });
  }

  const newQty = type === 'in' ? item.quantity + quantity : item.quantity - quantity;
  query('UPDATE stock_items SET quantity = ? WHERE id = ?', [newQty, item_id]);

  const result = query(`
    INSERT INTO stock_transactions (item_id, type, quantity, reference, notes, employee_id)
    VALUES (?, ?, ?, ?, ?, ?)
  `, [item_id, type, quantity, reference, notes, employee_id || null]);

  res.status(201).json({ id: result.lastInsertRowid, new_quantity: newQty });
});

module.exports = router;
