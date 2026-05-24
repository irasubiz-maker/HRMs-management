const express = require('express');
const router = express.Router();
const multer = require('multer');
const { query, get } = require('../config/database');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.post('/employees', upload.single('file'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const csv = req.file.buffer.toString('utf-8');
    const lines = csv.split('\n').filter((l) => l.trim());
    if (lines.length < 2) return res.status(400).json({ error: 'CSV must have header + data rows' });

    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
    const results = { imported: 0, errors: [] };

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map((v) => v.trim().replace(/^"|"$/g, ''));
      const row = {};
      headers.forEach((h, idx) => { row[h] = values[idx] || ''; });

      const code = row.code || row.employee_code || `EMP${Date.now()}${i}`;
      const first = row.first_name || row.firstname;
      const last = row.last_name || row.lastname;
      const email = row.email || `${code}@company.com`;

      if (!first || !last) {
        results.errors.push({ row: i, reason: 'Missing first_name or last_name' });
        continue;
      }

      try {
        query(
          `INSERT INTO employees (employee_code, first_name, last_name, email, phone, gender, hire_date, salary, address)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [code, first, last, email, row.phone || '', row.gender || '', row.hire_date || new Date().toISOString().split('T')[0],
           parseFloat(row.salary) || 0, row.address || '']
        );
        results.imported++;
      } catch (e) {
        results.errors.push({ row: i, reason: e.message });
      }
    }

    res.json(results);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.post('/stock', upload.single('file'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const csv = req.file.buffer.toString('utf-8');
    const lines = csv.split('\n').filter((l) => l.trim());
    if (lines.length < 2) return res.status(400).json({ error: 'CSV must have header + data rows' });

    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
    const results = { imported: 0, errors: [] };

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map((v) => v.trim().replace(/^"|"$/g, ''));
      const row = {};
      headers.forEach((h, idx) => { row[h] = values[idx] || ''; });

      const code = row.code || `STK${Date.now()}${i}`;
      const name = row.name;

      if (!name) {
        results.errors.push({ row: i, reason: 'Missing name' });
        continue;
      }

      try {
        query(
          `INSERT INTO stock_items (code, name, description, quantity, unit, min_stock, unit_price, location)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [code, name, row.description || '', parseInt(row.quantity) || 0, row.unit || 'pcs',
           parseInt(row.min_stock) || 0, parseFloat(row.unit_price) || 0, row.location || '']
        );
        results.imported++;
      } catch (e) {
        results.errors.push({ row: i, reason: e.message });
      }
    }

    res.json(results);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

module.exports = router;
