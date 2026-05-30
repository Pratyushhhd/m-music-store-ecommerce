import { query } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

export const createOrder = async (req, res) => {
  const { shippingAddressId, billingAddressId, notes } = req.body;
  const client = await (await import('../config/db.js')).default.connect();

  try {
    await client.query('BEGIN');

    const cartResult = await client.query(`
      SELECT ci.*, p.price, p.stock_quantity, p.name, p.sku, 
      (SELECT image_url FROM product_images WHERE product_id = p.id AND is_primary = true LIMIT 1) as image
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.user_id = $1
    `, [req.user.id]);

    if (cartResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Cart is empty' });
    }

    const cartItems = cartResult.rows;
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shippingCost = subtotal > 5000 ? 0 : 250;
    const taxAmount = subtotal * 0.13;
    const totalAmount = subtotal + taxAmount + shippingCost;

    for (const item of cartItems) {
      if (item.stock_quantity < item.quantity) {
        await client.query('ROLLBACK');
        return res.status(400).json({ message: 'Insufficient stock for ' + item.name });
      }
    }

    const addressResult = await client.query('SELECT * FROM addresses WHERE id = $1', [shippingAddressId]);
    const shippingAddress = addressResult.rows[0];

    const orderNumber = 'ORD-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    const orderResult = await client.query(`
      INSERT INTO orders (
        order_number, user_id, status, payment_status, shipping_address, billing_address,
        subtotal, tax_amount, shipping_cost, total_amount, notes
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *
    `, [
      orderNumber, req.user.id, 'pending', 'pending',
      JSON.stringify(shippingAddress),
      billingAddressId ? JSON.stringify((await client.query('SELECT * FROM addresses WHERE id = $1', [billingAddressId])).rows[0]) : JSON.stringify(shippingAddress),
      subtotal, taxAmount, shippingCost, totalAmount, notes
    ]);

    const order = orderResult.rows[0];

    for (const item of cartItems) {
      await client.query(`
        INSERT INTO order_items (order_id, product_id, product_name, product_sku, product_image, price, quantity, total)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `, [order.id, item.product_id, item.name, item.sku, item.image, item.price, item.quantity, item.price * item.quantity]);

      await client.query(
        'UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2',
        [item.quantity, item.product_id]
      );

      await client.query(`
        INSERT INTO inventory_logs (product_id, adjustment, reason, reference_type, reference_id, notes, created_by)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [item.product_id, -item.quantity, 'sale', 'order', order.id, 'Order ' + orderNumber, req.user.id]);
    }

    await client.query('DELETE FROM cart_items WHERE user_id = $1', [req.user.id]);

    await client.query('COMMIT');
    res.status(201).json({ order, items: cartItems });
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const getOrders = async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const result = await query(`
    SELECT o.*, 
    (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count
    FROM orders o
    WHERE o.user_id = $1
    ORDER BY o.created_at DESC
    LIMIT $2 OFFSET $3
  `, [req.user.id, limit, (page - 1) * limit]);
  res.json(result.rows);
};

export const getOrderById = async (req, res) => {
  const { id } = req.params;
  const orderResult = await query('SELECT * FROM orders WHERE id = $1 AND user_id = $2', [id, req.user.id]);
  if (orderResult.rows.length === 0) return res.status(404).json({ message: 'Order not found' });

  const itemsResult = await query('SELECT * FROM order_items WHERE order_id = $1', [id]);
  res.json({ ...orderResult.rows[0], items: itemsResult.rows });
};
