import StudySession from '../models/StudySession.js';
import AcademicMark from '../models/AcademicMarks.js';

// @desc    Get Advanced Analytics (YoY, Weak/Strong Subjects, Risk)
// @route   GET /api/analytics/advanced
// @access  Private/Student
export const getAdvancedAnalytics = async (req, res) => {
    try {
        const userId = req.user._id;

        const [sessions, marks] = await Promise.all([
            StudySession.find({ student: userId }),
            AcademicMark.find({ student: userId }).sort({ createdAt: 1 })
        ]);

        // 1. YoY Comparison & Growth Trends
        // Assuming marks are entered chronologically. We'll group them into hypothetical 'years' or periods
        const yoyGrowth = [];
        if (marks.length > 0) {
            let baseScore = marks[0].marksObtained || 60; // Mock base if missing
            // Simulate progression
            for (let i = 1; i <= 4; i++) {
                yoyGrowth.push({
                    year: `Year ${i}`,
                    actualScore: marks.length >= i ? marks[i - 1].marksObtained : null,
                    projectedScore: Math.min(100, baseScore + (i * 5))
                });
            }
        }

        // 2. Weak/Strong Subject Identification
        const subjectStats = {};
        marks.forEach(m => {
            if (!subjectStats[m.subject]) {
                subjectStats[m.subject] = { totalMarks: 0, count: 0 };
            }
            subjectStats[m.subject].totalMarks += m.marksObtained;
            subjectStats[m.subject].count += 1;
        });

        const subjectAverages = Object.keys(subjectStats).map(subject => ({
            subject,
            average: subjectStats[subject].totalMarks / subjectStats[subject].count
        })).sort((a, b) => b.average - a.average);

        const strongSubjects = subjectAverages.slice(0, 2);
        const weakSubjects = subjectAverages.slice(-2).reverse(); // lowest first

        // 3. Risk Prediction System (Early Failure Detection based on Low Focus)
        let riskScore = 0; // 0-100 (Higher is riskier)
        let riskReasons = [];

        if (sessions.length > 0) {
            const avgFocus = sessions.reduce((acc, curr) => acc + curr.focusLevel, 0) / sessions.length;
            if (avgFocus < 2.5) {
                riskScore += 40;
                riskReasons.push("Consistently low focus levels detected.");
            }
            // Check consistency (mock logic: less than 10 sessions logged = high risk)
            if (sessions.length < 10) {
                riskScore += 30;
                riskReasons.push("Irregular study patterns. Not enough sessions logged.");
            }
        } else {
            riskScore = 80;
            riskReasons.push("No study data available. High risk of falling behind.");
        }

        if (weakSubjects.length > 0 && weakSubjects[0].average < 50) {
            riskScore += 30;
            riskReasons.push(`Critically low performance in ${weakSubjects[0].subject}.`);
        }

        const riskStatus = riskScore > 70 ? 'High' : riskScore > 40 ? 'Medium' : 'Low';

        res.json({
            yoyGrowth,
            strongSubjects,
            weakSubjects,
            riskAssessment: {
                score: Math.min(100, riskScore),
                status: riskStatus,
                reasons: riskReasons
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
