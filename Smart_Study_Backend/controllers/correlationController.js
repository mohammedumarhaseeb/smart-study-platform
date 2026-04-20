import StudySession from '../models/StudySession.js';
import AcademicMarks from '../models/AcademicMarks.js';

// @desc    Get correlation between study time/focus and academic marks
// @route   GET /api/correlation/study-vs-marks
// @access  Private (Student/Assigned Faculty)
export const getStudyVsMarksCorrelation = async (req, res) => {
    try {
        const studentId = req.query.studentId || req.user._id;

        // 1. Get all study sessions for the student, grouped by subject
        const studyStats = await StudySession.aggregate([
            { $match: { student: studentId } },
            {
                $group: {
                    _id: "$subject",
                    totalEffectiveStudyTime: { $sum: { $subtract: ["$studyDuration", "$breakDuration"] } },
                    averageFocusLevel: { $avg: "$focusLevel" },
                    sessionCount: { $sum: 1 }
                }
            }
        ]);

        // 2. Get all academic marks for the student
        const subjectMarks = await AcademicMarks.find({ student: studentId });

        // 3. Combine the datasets to find correlations
        const correlationData = studyStats.map(stat => {
            const subjectName = stat._id;
            // Find matching marks for this subject
            // In a real scenario, matching might be more complex (e.g., by semester or standardized naming)
            const markRecord = subjectMarks.find(m => m.subject.toLowerCase() === subjectName.toLowerCase());

            return {
                subject: subjectName,
                totalStudyMinutes: stat.totalEffectiveStudyTime,
                averageFocus: stat.averageFocusLevel,
                marksObtained: markRecord ? markRecord.marksObtained : null,
                totalMarks: markRecord ? markRecord.totalMarks : null,
                // Simple correlation score: just an illustrative metric combining focus and time vs marks
                // This will be enhanced by the Python ML engine later
                productivityScore: stat.totalEffectiveStudyTime * stat.averageFocusLevel
            };
        });

        res.json(correlationData);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
