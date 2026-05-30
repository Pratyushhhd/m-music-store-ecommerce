import { query } from '../config/db.js';

export const getProducts = async (req, res) => {
  const { 
    page = 1, 
    limit = 12, 
    category, 
    minPrice, 
    maxPrice, 
    search, 
    sort = 'created_at_desc',
    instrumentType,
    condition
  } = req.query;

  let sql = `
    SELECT p.*, c.name as category_name,
    (SELECT image_url FROM product_images WHERE product_id = p.id AND is_primary = true LIMIT 1) as primary_image,
    (SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE product_id = p.id AND is_approved = true) as avg_rating,
    (SELECT COUNT(*) FROM reviews WHERE product_id = p.id AND is_approved = true) as review_count
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = true
  `;

  const params = [];
  let paramIndex = 1;

  if (category) {
    sql += ' AND p.category_id = $' + paramIndex++;
    params.push(category);
  }
  if (instrumentType) {
    sql += ' AND p.instrument_type = $' + paramIndex++;
    params.push(instrumentType);
  }
  if (condition) {
    sql += ' AND p.condition = $' + paramIndex++;
    params.push(condition);
  }
  if (minPrice) {
    sql += ' AND p.price >= $' + paramIndex++;
    params.push(minPrice);
  }
  if (maxPrice) {
    sql += ' AND p.price <= $' + paramIndex++;
    params.push(maxPrice);
  }
  if (search) {
    sql += ' AND (p.name ILIKE $' + paramIndex + ' OR p.description ILIKE $' + paramIndex + ')';
    params.push('%' + search + '%');
    paramIndex++;
  }

  const countResult = await query('SELECT COUNT(*) FROM (' + sql + ') as count_query', params);
  const total = parseInt(countResult.rows[0].count);

  const sortMap = {
    'price_asc': 'p.price ASC',
    'price_desc': 'p.price DESC',
    'name_asc': 'p.name ASC',
    'created_at_desc': 'p.created_at DESC',
    'rating_desc': 'avg_rating DESC'
  };
  sql += ' ORDER BY ' + (sortMap[sort] || sortMap.created_at_desc);
  sql += ' LIMIT $' + paramIndex++ + ' OFFSET $' + paramIndex++;
  params.push(limit, (page - 1) * limit);

  const result = await query(sql, params);

  res.json({
    products: result.rows,
    pagination: {
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      total,
      limit: parseInt(limit),
    },
  });
};

export const getProductBySlug = async (req, res) => {
  const { slug } = req.params;

  const productResult = await query(`
    SELECT p.*, c.name as category_name,
    (SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE product_id = p.id AND is_approved = true) as avg_rating,
    (SELECT COUNT(*) FROM reviews WHERE product_id = p.id AND is_approved = true) as review_count
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.slug = $1 AND p.is_active = true
  `, [slug]);

  if (productResult.rows.length === 0) {
    return res.status(404).json({ message: 'Product not found' });
  }

  const product = productResult.rows[0];

  const imagesResult = await query(
    'SELECT * FROM product_images WHERE product_id = $1 ORDER BY sort_order',
    [product.id]
  );

  const reviewsResult = await query(`
    SELECT r.*, u.first_name, u.last_name, u.avatar_url
    FROM reviews r
    JOIN users u ON r.user_id = u.id
    WHERE r.product_id = $1 AND r.is_approved = true
    ORDER BY r.created_at DESC
    LIMIT 10
  `, [product.id]);

  res.json({
    ...product,
    images: imagesResult.rows,
    reviews: reviewsResult.rows,
  });
};

export const createProduct = async (req, res) => {
  const {
    name, slug, description, price, comparePrice, sku, categoryId,
    brand, instrumentType, condition, weightKg, stockQuantity,
    lowStockThreshold, isFeatured, metaTitle, metaDescription
  } = req.body;

  const result = await query(`
    INSERT INTO products (
      name, slug, description, price, compare_price, sku, category_id,
      brand, instrument_type, condition, weight_kg, stock_quantity,
      low_stock_threshold, is_featured, meta_title, meta_description
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
    RETURNING *
  `, [name, slug, description, price, comparePrice, sku, categoryId,
      brand, instrumentType, condition, weightKg, stockQuantity,
      lowStockThreshold, isFeatured, metaTitle, metaDescription]);

  res.status(201).json(result.rows[0]);
};

export const updateProduct = async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  const fields = [];
  const values = [];
  let idx = 1;

  Object.keys(updates).forEach(key => {
    if (updates[key] !== undefined) {
      fields.push(key + ' = $' + idx);
      values.push(updates[key]);
      idx++;
    }
  });

  if (fields.length === 0) return res.status(400).json({ message: 'No fields to update' });

  values.push(id);
  const sql = 'UPDATE products SET ' + fields.join(', ') + ', updated_at = CURRENT_TIMESTAMP WHERE id = $' + idx + ' RETURNING *';

  const result = await query(sql, values);
  res.json(result.rows[0]);
};

export const deleteProduct = async (req, res) => {
  const { id } = req.params;
  await query('DELETE FROM products WHERE id = $1', [id]);
  res.json({ message: 'Product deleted' });
};
