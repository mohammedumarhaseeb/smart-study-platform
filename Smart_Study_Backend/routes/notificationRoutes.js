import express from 'express';
import { getNotifications, markNotificationAsRead, createNotification } from '../controllers/notificationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getNotifications);
router.put('/:id/read', protect, markNotificationAsRead);
router.post('/', protect, createNotification); // In a real app, this might be restricted to Admin/System processes

export default router;
