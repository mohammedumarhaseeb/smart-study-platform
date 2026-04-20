import express from 'express';
import { getMaterials, addMaterial } from '../controllers/materialController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .get(protect, getMaterials)
    .post(protect, addMaterial);

export default router;
