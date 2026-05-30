import { query } from '../config/db.js';

export const getSalesAnalytics = async (req, res) => {
  const { period = '30days' } = req.query;
  let interval;

  switch(period) {
    case '7days': interval = '7 days'; break;
    case '30days': interval = '30 days'; break;
    case '90days': interval = '90 days'; break;
    case '1year': interval = '1 year'; break;
    default: interval = '30 days';
  }

  const salesData = await query(`
    SELECT DATE(created_at) as date, COUNT(*) as orders, COALESCE(SUM(total_amount), 0) as revenue
    FROM orders
    WHERE created_at >= NOW() - INTERVAL '${interval}'
    GROUP BY DATE(created_at)
    ORDER BY date ASC
  `);

  const topProducts = await query(`
    SELECT p.name, p.sku, SUM(oi.quantity) as total_sold, SUM(oi.total) as revenue
    FROM order_items oi
    JOIN products p ON oi.product_id = p.id
    JOIN orders o ON oi.order_id = o.id
    WHERE o.created_at >= NOW() - INTERVAL '${interval}' AND o.payment_status = 'paid'
    GROUP BY p.id, p.name, p.sku
    ORDER BY total_sold DESC
    LIMIT 10
  `);

  const categoryBreakdown = await query(`
    SELECT c.name, COUNT(DISTINCT o.id) as orders, SUM(oi.total) as revenue
    FROM order_items oi
    JOIN products p ON oi.product_id = p.id
    JOIN categories c ON p.category_id = c.id
    JOIN orders o ON oi.order_id = o.id
    WHERE o.created_at >= NOW() - INTERVAL '${interval}' AND o.payment_status = 'paid'
    GROUP BY c.id, c.name
    ORDER BY revenue DESC
  `);

  res.json({
    salesData: salesData.rows,
    topProducts: topProducts.rows,
    categoryBreakdown: categoryBreakdown.rows,
  });
};
