import express from 'express';
import { getPlacementReadiness } from '../controllers/placementController.js';
import { protect, studentOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/readiness', protect, studentOnly, getPlacementReadiness);

export default router;
