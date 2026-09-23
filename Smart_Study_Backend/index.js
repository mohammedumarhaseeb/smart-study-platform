import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import connectDB from './config/db.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import uploadRoutes from './routes/uploadRoutes.js';

dotenv.config();

// Connect to database
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

// Security Middleware
app.use(helmet());

// CORS config for production could be more strict, but keeping it open for development right now
app.use(cors());
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Rate Limiting
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 500, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
    message: 'Too many requests from this IP, please try again after 15 minutes'
});
app.use('/api', apiLimiter);

import historyRoutes from './routes/historyRoutes.js';
import correlationRoutes from './routes/correlationRoutes.js';
import placementRoutes from './routes/placementRoutes.js';
import studyRoutes from './routes/studyRoutes.js';
import marksRoutes from './routes/marksRoutes.js';
import managementRoutes from './routes/managementRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import gamificationRoutes from './routes/gamificationRoutes.js';
import materialRoutes from './routes/materialRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import moduleRoutes from './routes/moduleRoutes.js';
import quizRoutes from './routes/quizRoutes.js';
import goalRoutes from './routes/goalRoutes.js';
import notesRoutes from './routes/notesRoutes.js';
import progressRoutes from './routes/progressRoutes.js';
import timetableRoutes from './routes/timetableRoutes.js';
import assignmentRoutes from './routes/assignmentRoutes.js';
import facultyMonitoringRoutes from './routes/facultyMonitoringRoutes.js';
import facultyNotesRoutes from './routes/facultyNotesRoutes.js';
import classroomRoutes from './routes/classroomRoutes.js';
import activityRoutes from './routes/activityRoutes.js';

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/study', studyRoutes);
app.use('/api/marks', marksRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/correlation', correlationRoutes);
app.use('/api/placement', placementRoutes);
app.use('/api/management', managementRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/gamification', gamificationRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/modules', moduleRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/timetable', timetableRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/faculty', facultyMonitoringRoutes);
app.use('/api/faculty-notes', facultyNotesRoutes);
app.use('/api/classroom', classroomRoutes);
app.use('/api/student/activity', activityRoutes);

// Basic route
app.get('/api/health', (req, res) => {
    res.json({ status: 'API is running...' });
});

// Default Error handling middleware
app.use(notFound);
app.use(errorHandler);

if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

export default app;

