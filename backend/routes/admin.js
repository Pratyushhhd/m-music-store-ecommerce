import express from 'express';
import { getDashboardStats, getAllOrders, updateOrderStatus, getInventoryLogs, adjustInventory, getUsers, moderateReview } from '../controllers/adminController.js';
import { getSalesAnalytics } from '../controllers/analyticsController.js';
import { protect } from '../middleware/auth.js';
import { adminOnly } from '../middleware/admin.js';
const router = express.Router();

router.use(protect, adminOnly);

router.get('/dashboard', getDashboardStats);
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.get('/inventory/logs', getInventoryLogs);
router.post('/inventory/adjust', adjustInventory);
router.get('/users', getUsers);
router.put('/reviews/:id/moderate', moderateReview);
router.get('/analytics/sales', getSalesAnalytics);

export default router;
