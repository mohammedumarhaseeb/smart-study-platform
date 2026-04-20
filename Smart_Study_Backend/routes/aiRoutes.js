import express from 'express';
import { getAiResponse } from '../controllers/aiController.js';
import { getAiSuggestions } from '../controllers/aiSuggestController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/chat', protect, getAiResponse);
router.get('/suggestions', protect, getAiSuggestions);

export default router;
