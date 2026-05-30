import { query } from '../config/db.js';

export const getCart = async (req, res) => {
  const result = await query(`
    SELECT ci.*, p.name, p.price, p.stock_quantity,
    (SELECT image_url FROM product_images WHERE product_id = p.id AND is_primary = true LIMIT 1) as image
    FROM cart_items ci
    JOIN products p ON ci.product_id = p.id
    WHERE ci.user_id = $1
  `, [req.user.id]);

  const total = result.rows.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  res.json({ items: result.rows, total: parseFloat(total.toFixed(2)) });
};

export const addToCart = async (req, res) => {
  const { productId, quantity = 1 } = req.body;

  const stockCheck = await query('SELECT stock_quantity FROM products WHERE id = $1', [productId]);
  if (stockCheck.rows.length === 0) return res.status(404).json({ message: 'Product not found' });
  if (stockCheck.rows[0].stock_quantity < quantity) {
    return res.status(400).json({ message: 'Insufficient stock' });
  }

  const existing = await query(
    'SELECT id, quantity FROM cart_items WHERE user_id = $1 AND product_id = $2',
    [req.user.id, productId]
  );

  if (existing.rows.length > 0) {
    const newQty = existing.rows[0].quantity + quantity;
    await query('UPDATE cart_items SET quantity = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [
      newQty, existing.rows[0].id
    ]);
  } else {
    await query(
      'INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3)',
      [req.user.id, productId, quantity]
    );
  }

  res.json({ message: 'Added to cart' });
};

export const updateCartItem = async (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body;

  if (quantity < 1) {
    await query('DELETE FROM cart_items WHERE id = $1 AND user_id = $2', [id, req.user.id]);
    return res.json({ message: 'Item removed' });
  }

  const result = await query(
    'UPDATE cart_items SET quantity = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 AND user_id = $3 RETURNING *',
    [quantity, id, req.user.id]
  );

  if (result.rows.length === 0) return res.status(404).json({ message: 'Cart item not found' });
  res.json(result.rows[0]);
};

export const removeFromCart = async (req, res) => {
  const { id } = req.params;
  await query('DELETE FROM cart_items WHERE id = $1 AND user_id = $2', [id, req.user.id]);
  res.json({ message: 'Removed from cart' });
};

export const clearCart = async (req, res) => {
  await query('DELETE FROM cart_items WHERE user_id = $1', [req.user.id]);
  res.json({ message: 'Cart cleared' });
};
