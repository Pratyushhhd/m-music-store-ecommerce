import express from 'express';
import { initiateEsewa, verifyEsewa, initiateKhalti, verifyKhalti } from '../controllers/paymentController.js';
import { protect } from '../middleware/auth.js';
const router = express.Router();

router.post('/esewa/initiate', protect, initiateEsewa);
router.get('/esewa/verify', verifyEsewa);
router.post('/khalti/initiate', protect, initiateKhalti);
router.get('/khalti/verify', verifyKhalti);

export default router;
