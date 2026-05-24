const express = require('express');
const router = express.Router();
const { query, get } = require('../config/database');

router.get('/employees', (req, res) => {
  const rows = query(`
    SELECT e.employee_code, e.first_name, e.last_name, e.email, e.phone, e.gender,
           e.date_of_birth, e.hire_date, e.salary, e.status, e.address,
           d.name as department, p.title as position
    FROM employees e
    LEFT JOIN departments d ON e.department_id = d.id
    LEFT JOIN positions p ON e.position_id = p.id
    ORDER BY e.last_name
  `);
  res.json(rows);
});

router.get('/stock', (req, res) => {
  const rows = query(`
    SELECT s.code, s.name, s.description, c.name as category, s.quantity, s.unit,
           s.min_stock, s.unit_price, (s.quantity * s.unit_price) as total_value, s.location
    FROM stock_items s
    LEFT JOIN stock_categories c ON s.category_id = c.id
    ORDER BY s.name
  `);
  res.json(rows);
});

router.get('/payroll', (req, res) => {
  const { period } = req.query;
  let sql = `
    SELECT p.period, e.employee_code, e.first_name, e.last_name,
           p.basic_salary, p.allowances, p.deductions, p.net_salary, p.payment_date, p.status
    FROM payroll p
    JOIN employees e ON p.employee_id = e.id
  `;
  const params = [];
  if (period) { sql += ' WHERE p.period = ?'; params.push(period); }
  sql += ' ORDER BY p.period DESC, e.last_name';
  res.json(query(sql, params));
});

router.get('/attendance', (req, res) => {
  const { start_date, end_date } = req.query;
  let sql = `
    SELECT a.date, e.employee_code, e.first_name, e.last_name,
           a.clock_in, a.clock_out, a.status, a.notes
    FROM attendance a
    JOIN employees e ON a.employee_id = e.id
    WHERE 1=1
  `;
  const params = [];
  if (start_date) { sql += ' AND a.date >= ?'; params.push(start_date); }
  if (end_date) { sql += ' AND a.date <= ?'; params.push(end_date); }
  sql += ' ORDER BY a.date DESC, e.last_name';
  res.json(query(sql, params));
});

module.exports = router;
