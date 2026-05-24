const express = require('express');
const router = express.Router();
const { query, get } = require('../config/database');

router.get('/', (req, res) => {
  const { employee_id, period } = req.query;
  let sql = `
    SELECT p.*, e.first_name, e.last_name, e.employee_code
    FROM payroll p
    JOIN employees e ON p.employee_id = e.id
    WHERE 1=1
  `;
  const params = [];
  if (employee_id) { sql += ' AND p.employee_id = ?'; params.push(employee_id); }
  if (period) { sql += ' AND p.period = ?'; params.push(period); }
  sql += ' ORDER BY p.period DESC, e.last_name';
  res.json(query(sql, params));
});

router.post('/', (req, res) => {
  const { employee_id, period, basic_salary, allowances, deductions, payment_date } = req.body;
  if (!employee_id || !period) return res.status(400).json({ error: 'Employee and period required' });
  const net = (basic_salary || 0) + (allowances || 0) - (deductions || 0);
  const result = query(`
    INSERT INTO payroll (employee_id, period, basic_salary, allowances, deductions, net_salary, payment_date)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [employee_id, period, basic_salary || 0, allowances || 0, deductions || 0, net, payment_date || null]);
  res.status(201).json({ id: result.lastInsertRowid });
});

router.put('/:id', (req, res) => {
  const { basic_salary, allowances, deductions, payment_date, status } = req.body;
  const net = (basic_salary || 0) + (allowances || 0) - (deductions || 0);
  const result = query(`
    UPDATE payroll SET basic_salary=?, allowances=?, deductions=?, net_salary=?, payment_date=?, status=?
    WHERE id=?
  `, [basic_salary || 0, allowances || 0, deductions || 0, net, payment_date, status, req.params.id]);
  if (result.changes === 0) return res.status(404).json({ error: 'Payroll not found' });
  res.json({ message: 'Updated' });
});

router.delete('/:id', (req, res) => {
  const result = query('DELETE FROM payroll WHERE id = ?', [req.params.id]);
  if (result.changes === 0) return res.status(404).json({ error: 'Payroll not found' });
  res.json({ message: 'Deleted' });
});

module.exports = router;
