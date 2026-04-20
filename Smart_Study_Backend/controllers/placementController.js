import StudySession from '../models/StudySession.js';
import AcademicMarks from '../models/AcademicMarks.js';

// @desc    Calculate placement readiness score and provide suggestions
// @route   GET /api/placement/readiness
// @access  Private (Student)
export const getPlacementReadiness = async (req, res) => {
    try {
        const studentId = req.user._id;

        // 1. Calculate Skill & Interview prep hours vs Core study
        const sessionCategories = await StudySession.aggregate([
            { $match: { student: studentId } },
            {
                $group: {
                    _id: "$category",
                    totalTime: { $sum: { $subtract: ["$studyDuration", "$breakDuration"] } }
                }
            }
        ]);

        let coreTime = 0;
        let skillTime = 0;
        let interviewTime = 0;

        sessionCategories.forEach(cat => {
            if (cat._id === 'Core') coreTime = cat.totalTime;
            if (cat._id === 'Skill') skillTime = cat.totalTime;
            if (cat._id === 'Interview') interviewTime = cat.totalTime;
        });

        const totalPrepTime = coreTime + skillTime + interviewTime;

        // 2. Get latest academic performance
        const marks = await AcademicMarks.find({ student: studentId }).sort({ semester: -1 }).limit(5); // Get latest few
        const averageMarks = marks.length > 0 ? marks.reduce((acc, m) => acc + (m.marksObtained / m.totalMarks) * 100, 0) / marks.length : 0;

        // 3. Simple Readiness Calculation Formula
        // Weights: 40% Academics, 30% Skill, 30% Interview Prep
        // Normalize times (just illustrative, assuming 100 hours is 'max' for the period)
        const normalizedSkill = Math.min((skillTime / 6000) * 100, 100); // e.g. 100 hrs max
        const normalizedInterview = Math.min((interviewTime / 6000) * 100, 100);

        const readinessScore = (averageMarks * 0.4) + (normalizedSkill * 0.3) + (normalizedInterview * 0.3);

        // 4. Identify Skill Gaps
        const suggestions = [];
        if (normalizedSkill < 50) suggestions.push("Increase time spent on Skill development.");
        if (normalizedInterview < 50) suggestions.push("Allocate more hours for Interview Preparation.");
        if (averageMarks < 60) suggestions.push("Focus more on Core subjects to improve academic baseline.");

        res.json({
            readinessScore: readinessScore.toFixed(2),
            metrics: {
                academicAverage: averageMarks.toFixed(2),
                skillPrepPercentage: (skillTime / (totalPrepTime || 1) * 100).toFixed(2),
                interviewPrepPercentage: (interviewTime / (totalPrepTime || 1) * 100).toFixed(2)
            },
            suggestions
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
