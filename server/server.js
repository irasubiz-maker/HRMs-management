const express = require('express');
const cors = require('cors');
const path = require('path');
const { initialize } = require('./config/database');
const { authenticate } = require('./middleware/auth');
const { activityMiddleware } = require('./middleware/activityLogger');

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

initialize();

// Public routes
app.use('/api/auth', require('./routes/auth'));

// Protected routes
app.use('/api/departments', authenticate, activityMiddleware, require('./routes/departments'));
app.use('/api/positions', authenticate, activityMiddleware, require('./routes/positions'));
app.use('/api/employees', authenticate, activityMiddleware, require('./routes/employees'));
app.use('/api/attendance', authenticate, activityMiddleware, require('./routes/attendance'));
app.use('/api/leaves', authenticate, activityMiddleware, require('./routes/leaves'));
app.use('/api/payroll', authenticate, activityMiddleware, require('./routes/payroll'));
app.use('/api/stock', authenticate, activityMiddleware, require('./routes/stock'));
app.use('/api/users', authenticate, activityMiddleware, require('./routes/users'));
app.use('/api/reports', authenticate, require('./routes/reports'));
app.use('/api/dashboard', authenticate, require('./routes/dashboard'));
app.use('/api/activity', authenticate, require('./routes/activity'));
app.use('/api/leave-balances', authenticate, activityMiddleware, require('./routes/leaveBalances'));
app.use('/api/import', authenticate, require('./routes/import'));
app.use('/api/documents', authenticate, require('./routes/documents'));
app.use('/api/notifications', authenticate, require('./routes/notifications').router);
app.use('/api/shifts', authenticate, activityMiddleware, require('./routes/shifts'));
app.use('/api/payroll-calc', authenticate, require('./routes/payrollCalc'));

// Serve uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve static files
app.use(express.static(path.join(__dirname, '..', 'client', 'dist')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'client', 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`HRMS Server running on port ${PORT}`);
});
