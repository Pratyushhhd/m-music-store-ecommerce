import { query } from '../config/db.js';

export const createReview = async (req, res) => {
  const { productId, orderId, rating, title, comment } = req.body;

  const orderCheck = await query(`
    SELECT o.id FROM orders o
    JOIN order_items oi ON o.id = oi.order_id
    WHERE o.user_id = $1 AND oi.product_id = $2 AND o.status = 'delivered'
    LIMIT 1
  `, [req.user.id, productId]);

  const isVerified = orderCheck.rows.length > 0;

  const result = await query(`
    INSERT INTO reviews (product_id, user_id, order_id, rating, title, comment, is_verified_purchase)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    ON CONFLICT (product_id, user_id, order_id) 
    DO UPDATE SET rating = $4, title = $5, comment = $6, updated_at = CURRENT_TIMESTAMP
    RETURNING *
  `, [productId, req.user.id, orderId || null, rating, title, comment, isVerified]);

  res.status(201).json(result.rows[0]);
};

export const getProductReviews = async (req, res) => {
  const { productId } = req.params;
  const result = await query(`
    SELECT r.*, u.first_name, u.last_name, u.avatar_url
    FROM reviews r
    JOIN users u ON r.user_id = u.id
    WHERE r.product_id = $1 AND r.is_approved = true
    ORDER BY r.created_at DESC
  `, [productId]);
  res.json(result.rows);
};
