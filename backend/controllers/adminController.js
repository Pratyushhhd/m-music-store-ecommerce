import { query } from '../config/db.js';

export const getDashboardStats = async (req, res) => {
  const today = new Date().toISOString().split('T')[0];

  const stats = await query(`
    SELECT 
      (SELECT COUNT(*) FROM users WHERE role = 'customer') as total_customers,
      (SELECT COUNT(*) FROM orders) as total_orders,
      (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE payment_status = 'paid') as total_revenue,
      (SELECT COUNT(*) FROM products) as total_products,
      (SELECT COUNT(*) FROM orders WHERE DATE(created_at) = $1) as today_orders,
      (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE DATE(created_at) = $1 AND payment_status = 'paid') as today_revenue,
      (SELECT COUNT(*) FROM products WHERE stock_quantity <= low_stock_threshold) as low_stock_count
  `, [today]);

  res.json(stats.rows[0]);
};

export const getAllOrders = async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  let sql = `
    SELECT o.*, u.email, u.first_name, u.last_name
    FROM orders o
    JOIN users u ON o.user_id = u.id
    WHERE 1=1
  `;
  const params = [];
  let idx = 1;

  if (status) {
    sql += ' AND o.status = $' + idx++;
    params.push(status);
  }

  sql += ' ORDER BY o.created_at DESC LIMIT $' + idx++ + ' OFFSET $' + idx++;
  params.push(limit, (page - 1) * limit);

  const result = await query(sql, params);
  res.json(result.rows);
};

export const updateOrderStatus = async (req, res) => {
  const { id } = req.params;
  const { status, trackingNumber } = req.body;

  const updates = [];
  const values = [];
  let idx = 1;

  if (status) {
    updates.push('status = $' + idx++);
    values.push(status);
    if (status === 'shipped') updates.push('shipped_at = CURRENT_TIMESTAMP');
    if (status === 'delivered') updates.push('delivered_at = CURRENT_TIMESTAMP');
  }
  if (trackingNumber) {
    updates.push('tracking_number = $' + idx++);
    values.push(trackingNumber);
  }

  values.push(id);
  const sql = 'UPDATE orders SET ' + updates.join(', ') + ', updated_at = CURRENT_TIMESTAMP WHERE id = $' + idx + ' RETURNING *';

  const result = await query(sql, values);
  res.json(result.rows[0]);
};

export const getInventoryLogs = async (req, res) => {
  const { productId, page = 1, limit = 50 } = req.query;
  let sql = `
    SELECT il.*, p.name as product_name, u.first_name || ' ' || u.last_name as created_by_name
    FROM inventory_logs il
    JOIN products p ON il.product_id = p.id
    LEFT JOIN users u ON il.created_by = u.id
    WHERE 1=1
  `;
  const params = [];
  let idx = 1;

  if (productId) {
    sql += ' AND il.product_id = $' + idx++;
    params.push(productId);
  }

  sql += ' ORDER BY il.created_at DESC LIMIT $' + idx++ + ' OFFSET $' + idx++;
  params.push(limit, (page - 1) * limit);

  const result = await query(sql, params);
  res.json(result.rows);
};

export const adjustInventory = async (req, res) => {
  const { productId, adjustment, reason, notes } = req.body;

  await query('BEGIN');
  try {
    await query(
      'UPDATE products SET stock_quantity = stock_quantity + $1 WHERE id = $2',
      [adjustment, productId]
    );

    const result = await query(`
      INSERT INTO inventory_logs (product_id, adjustment, reason, notes, created_by)
      VALUES ($1, $2, $3, $4, $5) RETURNING *
    `, [productId, adjustment, reason, notes, req.user.id]);

    await query('COMMIT');
    res.status(201).json(result.rows[0]);
  } catch (error) {
    await query('ROLLBACK');
    throw error;
  }
};

export const getUsers = async (req, res) => {
  const { role, search, page = 1, limit = 20 } = req.query;
  let sql = 'SELECT id, email, first_name, last_name, role, is_active, created_at FROM users WHERE 1=1';
  const params = [];
  let idx = 1;

  if (role) {
    sql += ' AND role = $' + idx++;
    params.push(role);
  }
  if (search) {
    sql += ' AND (email ILIKE $' + idx + ' OR first_name ILIKE $' + idx + ' OR last_name ILIKE $' + idx + ')';
    params.push('%' + search + '%');
    idx++;
  }

  sql += ' ORDER BY created_at DESC LIMIT $' + idx++ + ' OFFSET $' + idx++;
  params.push(limit, (page - 1) * limit);

  const result = await query(sql, params);
  res.json(result.rows);
};

export const moderateReview = async (req, res) => {
  const { id } = req.params;
  const { isApproved } = req.body;
  const result = await query(
    'UPDATE reviews SET is_approved = $1 WHERE id = $2 RETURNING *',
    [isApproved, id]
  );
  res.json(result.rows[0]);
};
