const { query } = require('../config/database');

function logActivity(userId, username, action, entity, entityId, details) {
  try {
    query(
      'INSERT INTO activity_logs (user_id, username, action, entity, entity_id, details) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, username, action, entity, entityId || null, details ? JSON.stringify(details) : null]
    );
  } catch (e) {
    console.error('Failed to log activity:', e.message);
  }
}

function activityMiddleware(req, res, next) {
  const originalJson = res.json.bind(res);
  res.json = function (body) {
    const userId = req.user?.id;
    const username = req.user?.username;
    const method = req.method;
    const path = req.originalUrl;

    const statusOk = res.statusCode >= 200 && res.statusCode < 300;

    if (statusOk && userId && method !== 'GET') {
      let action = '';
      let entity = '';
      let entityId = null;
      let details = null;

      if (method === 'POST') {
        action = 'create';
        entityId = body?.id || null;
        details = req.body;
      } else if (method === 'PUT') {
        action = 'update';
        entityId = parseInt(path.split('/').pop()) || null;
        details = req.body;
      } else if (method === 'DELETE') {
        action = 'delete';
        entityId = parseInt(path.split('/').pop()) || null;
      }

      if (path.includes('/departments')) entity = 'department';
      else if (path.includes('/positions')) entity = 'position';
      else if (path.includes('/employees')) entity = 'employee';
      else if (path.includes('/attendance')) entity = 'attendance';
      else if (path.includes('/leaves')) entity = 'leave';
      else if (path.includes('/payroll')) entity = 'payroll';
      else if (path.includes('/stock/items')) entity = 'stock_item';
      else if (path.includes('/stock/categories')) entity = 'stock_category';
      else if (path.includes('/stock/transactions')) entity = 'stock_transaction';
      else if (path.includes('/users')) entity = 'user';
      else if (path.includes('/leave-balances')) entity = 'leave_balance';
      else entity = path.split('/').pop() || 'unknown';

      if (action) logActivity(userId, username, action, entity, entityId, details);
    }

    return originalJson(body);
  };
  next();
}

module.exports = { logActivity, activityMiddleware };
