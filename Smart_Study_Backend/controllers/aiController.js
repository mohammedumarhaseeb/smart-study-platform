import StudySession from '../models/StudySession.js';
import AcademicMark from '../models/AcademicMarks.js';

// Helper function to extract insights
const analyzeFocus = (sessions) => {
    if (!sessions || sessions.length === 0) return "You haven't logged any study sessions yet. Start logging your time so I can analyze your focus patterns!";

    let totalFocus = 0;
    let totalDuration = 0;

    sessions.forEach(s => {
        totalFocus += s.focusLevel * s.duration; // weighted focus
        totalDuration += s.duration;
    });

    const avgFocus = (totalFocus / totalDuration).toFixed(1);

    if (avgFocus > 3.5) {
        return `Your weighted average focus level is excellent at ${avgFocus}/5. Keep up the deep work! To maintain this, ensure you take 5-minute breaks every 25 minutes (Pomodoro technique).`;
    } else {
        return `Your weighted average focus level is currently ${avgFocus}/5. I notice you might be experiencing some distractions. Try removing your phone from the room and breaking your study into smaller 20-minute chunks.`;
    }
};

const analyzeMarks = (marks) => {
    if (!marks || marks.length === 0) return "I don't have enough academic data to run a prediction yet. Please log your recent test scores in your dashboard.";

    const latest = marks[marks.length - 1];

    if (latest.predictedScore) {
        return `Based on your recent performance in ${latest.subject}, your predicted score is ${latest.predictedScore}. ${latest.predictedScore >= 80 ? 'You are on track for an excellent grade! Keep studying.' : 'You might want to allocate more time to this subject to boost your score.'}`;
    } else {
        return `You recently scored ${latest.marksObtained} in ${latest.subject}. Log more data for me to run the ML predictor!`;
    }
};

const analyzePlacement = (sessions) => {
    const codingSessions = sessions.filter(s => s.category?.toLowerCase() === 'coding' || s.subject.toLowerCase().includes('data structure') || s.subject.toLowerCase().includes('algorithm'));
    const totalCodingHrs = codingSessions.reduce((acc, curr) => acc + curr.duration, 0) / 60;

    if (totalCodingHrs > 50) {
        return `You've logged ${totalCodingHrs.toFixed(1)} hours of placement prep! You're building a strong foundation. Next step: start doing timed mock interviews.`;
    } else if (totalCodingHrs > 0) {
        return `You've logged ${totalCodingHrs.toFixed(1)} hours of placement prep so far. Top companies look for consistent problem-solving skills. I recommend dedicating at least 2 hours daily specifically to Data Structures and Algorithms.`;
    } else {
        return `It looks like you haven't logged any specific 'Coding' sessions yet. Placement readiness requires consistent practice. Start logging your coding time today!`;
    }
};


// @desc    Get AI Chat Response
// @route   POST /api/ai/chat
// @access  Private
export const getAiResponse = async (req, res) => {
    const { message } = req.body;
    const userId = req.user._id;

    try {
        const lowerMessage = message.toLowerCase();
        let responseText = "I'm your AI Study Assistant. I can help you analyze your study patterns, predict your marks, or give you personalized recommendations. What would you like to know?";

        const [sessions, marks] = await Promise.all([
            StudySession.find({ user: userId }),
            AcademicMark.find({ user: userId }).sort({ createdAt: 1 })
        ]);

        if (lowerMessage.match(/(focus|distract|attention)/)) {
            responseText = analyzeFocus(sessions);
        } else if (lowerMessage.match(/(mark|grade|predict|score)/)) {
            responseText = analyzeMarks(marks);
        } else if (lowerMessage.match(/(place|job|interview|coding|dsa)/)) {
            responseText = analyzePlacement(sessions);
        } else if (lowerMessage.match(/(hello|hi|hey)/)) {
            responseText = `Hello ${req.user.name.split(' ')[0]}! I am your AI academic advisor. I'm actively monitoring your behavior. Ask me about your focus trends, marks predictions, or placement readiness!`;
        } else if (lowerMessage.match(/(recommend|advice|help|improve)/)) {
            responseText = `To improve, you should check your Student Dashboard. Look at your 'Risk Profile'. If any subjects are in the red, dedicate an extra 45 minutes to them today. Also, aim for a consistency streak of 5 days!`;
        }

        res.json({ reply: responseText });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
