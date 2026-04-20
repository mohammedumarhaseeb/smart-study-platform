import User from '../models/User.js';
import StudySession from '../models/StudySession.js';

// @desc    Get Student Activity Summary
// @route   GET /api/student/activity/:studentId
// @access  Private (Student & Faculty)
export const getActivitySummary = async (req, res) => {
    try {
        const studentId = req.params.studentId;

        // Verify requestor has access (student themselves or faculty)
        if (req.user.role === 'student' && req.user._id.toString() !== studentId) {
            return res.status(403).json({ message: 'Not authorized to view other students activity' });
        }

        const user = await User.findById(studentId);
        if (!user) {
            return res.status(404).json({ message: 'Student not found' });
        }

        const sessions = await StudySession.find({ student: studentId }).sort({ date: -1 });

        let totalStudyTime = 0;
        let activityCounts = {};
        let activeDates = new Set();

        const recentSessions = sessions.slice(0, 5).map(s => ({
            subject: s.subject,
            duration: s.studyDuration,
            activityType: s.activityType,
            date: s.date
        }));

        sessions.forEach(s => {
            totalStudyTime += s.studyDuration;
            
            // Count activity types for identifying 'most used'
            if (!activityCounts[s.activityType]) {
                activityCounts[s.activityType] = 0;
            }
            activityCounts[s.activityType]++;

            // For calculating streaks/daily averages (unique days)
            const dateStr = s.date.toISOString().split('T')[0];
            activeDates.add(dateStr);
        });

        const activeDaysCount = activeDates.size;
        const averageStudyTimePerDay = activeDaysCount > 0 ? (totalStudyTime / activeDaysCount).toFixed(1) : 0;

        let mostUsedActivityType = 'None';
        let maxCount = 0;
        for (const [type, count] of Object.entries(activityCounts)) {
            if (count > maxCount) {
                maxCount = count;
                mostUsedActivityType = type;
            }
        }

        // Streak Calculation
        let currentStreak = 0;
        let checkDate = new Date(); // Start from today
        checkDate.setHours(0, 0, 0, 0);

        // Sort unique active dates descending
        const sortedActiveDates = Array.from(activeDates).sort((a, b) => new Date(b) - new Date(a));

        // If today is not in active dates, streak might be broken unless they studied yesterday
        if (sortedActiveDates.length > 0) {
            const latestStudyDate = new Date(sortedActiveDates[0]);
            latestStudyDate.setHours(0,0,0,0);
            
            const diffTime = Math.abs(checkDate - latestStudyDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 

            if (diffDays <= 1) {
                // Streak is alive (studied today or yesterday)
                let tempDate = latestStudyDate;
                for (let i = 0; i < sortedActiveDates.length; i++) {
                    const sd = new Date(sortedActiveDates[i]);
                    sd.setHours(0,0,0,0);
                    
                    const dt = Math.abs(tempDate - sd);
                    const dd = Math.ceil(dt / (1000 * 60 * 60 * 24));
                    if (dd === 0 || dd === 1) { // Same day or consecutive
                        if (dd === 1) {
                           currentStreak++;
                        } else if (i === 0) {
                           currentStreak = 1; // start of counting
                        }
                        tempDate = sd;
                    } else {
                        break;
                    }
                }
            }
        }

        // Consistency Score Calculation (0-100)
        // A simple metric based on recent activity frequency and streak
        let consistencyScore = Math.min(100, (activeDaysCount * 2) + (currentStreak * 5));

        // Also factor in recent login frequency if it exists
        const lastLogin = user.lastLogin || user.updatedAt;

        res.json({
            lastLogin,
            totalStudyTime,
            averageStudyTimePerDay,
            mostUsedActivityType,
            recentSessions,
            currentStreak,
            consistencyScore
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
