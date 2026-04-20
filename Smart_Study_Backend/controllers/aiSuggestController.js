import StudySession from '../models/StudySession.js';
import AcademicMark from '../models/AcademicMarks.js';

// @desc    Get AI Generated Actionable Suggestions based on user history
// @route   GET /api/ai/suggestions
// @access  Private
export const getAiSuggestions = async (req, res) => {
    try {
        const userId = req.user._id;

        const [sessions, marks] = await Promise.all([
            StudySession.find({ student: userId }).sort({ createdAt: -1 }),
            AcademicMark.find({ student: userId }).sort({ createdAt: -1 })
        ]);

        const tips = [];

        // Analysis: Focus Levels
        if (sessions.length > 0) {
            const recentSessions = sessions.slice(0, 5); // last 5 sessions
            const avgFocus = recentSessions.reduce((acc, curr) => acc + curr.focusLevel, 0) / recentSessions.length;

            if (avgFocus < 3) {
                tips.push("Your focus tends to drop recently. Try the Pomodoro Technique: 25 minutes of deep study followed by a 5-minute break.");
            } else if (avgFocus >= 4) {
                tips.push("Excellent focus track record! You are in the top 10% of productive learners. Keep your distractions minimized to maintain this streak.");
            }
            
            // Time Analysis
            const nightSessions = sessions.filter(s => {
                const hour = new Date(s.createdAt).getHours();
                return hour >= 22 || hour <= 4;
            });
            if (nightSessions.length > 5) {
                tips.push("You log many sessions late at night. Ensure you are getting at least 7 hours of sleep to improve long-term memory retention!");
            }
        } else {
            tips.push("Start logging your daily study hours so I can analyze your focus patterns!");
            tips.push("Consistency is key. Try to dedicate at least 45 minutes every day.");
        }

        // Analysis: Academic Performance
        if (marks.length > 0) {
            const recentMarks = marks.slice(0, 3);
            const weakMark = recentMarks.find(m => m.marksObtained < (m.totalMarks * 0.6)); // less than 60%
            
            if (weakMark) {
                tips.push(`Your performance in ${weakMark.subject} needs a small boost. Focus more time on core concepts there!`);
            } else {
                tips.push("Your recent academic grades are looking fantastic! Maintain your current revision schedule.");
            }
        } else {
            tips.push("Enter your recent test scores in the 'Marks' section so I can trace your academic trajectory.");
        }

        // Analysis: Placement / Technical Skills
        const codingSessions = sessions.filter(s => s.category?.toLowerCase() === 'coding' || (s.subject && s.subject.toLowerCase().includes('data structure')));
        if (codingSessions.length > 0) {
            tips.push("Consistent coding practice detected. Make sure to solve 2 leetcode problems every day to master placement interviews.");
        } else if (req.user.role === 'student') {
            tips.push("Don't forget to allocate time for Interview Preparation or technical skill-building outside of academics.");
        }

        // Return a max of 3 unique, high-value tips
        res.json({ suggestions: tips.slice(0, 3) });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
