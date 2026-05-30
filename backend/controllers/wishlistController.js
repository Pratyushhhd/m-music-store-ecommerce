import { query } from '../config/db.js';

export const getWishlist = async (req, res) => {
  const result = await query(`
    SELECT wi.*, p.name, p.price, p.slug,
    (SELECT image_url FROM product_images WHERE product_id = p.id AND is_primary = true LIMIT 1) as image
    FROM wishlist_items wi
    JOIN products p ON wi.product_id = p.id
    WHERE wi.user_id = $1
    ORDER BY wi.created_at DESC
  `, [req.user.id]);
  res.json(result.rows);
};

export const addToWishlist = async (req, res) => {
  const { productId } = req.body;
  try {
    await query(
      'INSERT INTO wishlist_items (user_id, product_id) VALUES ($1, $2)',
      [req.user.id, productId]
    );
    res.status(201).json({ message: 'Added to wishlist' });
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ message: 'Already in wishlist' });
    throw err;
  }
};

export const removeFromWishlist = async (req, res) => {
  const { id } = req.params;
  await query('DELETE FROM wishlist_items WHERE id = $1 AND user_id = $2', [id, req.user.id]);
  res.json({ message: 'Removed from wishlist' });
};
