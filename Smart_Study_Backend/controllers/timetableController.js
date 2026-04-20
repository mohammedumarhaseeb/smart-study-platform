import Timetable from '../models/Timetable.js';

// @desc    Create a timetable entry
// @route   POST /api/timetable/create
// @access  Private/Student
export const createTimetableEntry = async (req, res) => {
    try {
        const { subject, day, startTime, endTime } = req.body;

        if (!subject || !day || !startTime || !endTime) {
            return res.status(400).json({ message: 'Please provide subject, day, startTime, and endTime' });
        }

        // Potential logic to prevent time conflicts can be added here
        // For simplicity now, we just create the entry

        const entry = await Timetable.create({
            studentId: req.user._id,
            subject,
            day,
            startTime,
            endTime
        });

        res.status(201).json(entry);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get timetable for a student
// @route   GET /api/timetable/:studentId
// @access  Private/Student
export const getTimetable = async (req, res) => {
    try {
        const { studentId } = req.params;

        if (req.user.role === 'student' && req.user._id.toString() !== studentId) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const entries = await Timetable.find({ studentId }).sort({ startTime: 1 });
        res.status(200).json(entries);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a timetable entry
// @route   PUT /api/timetable/update/:id
// @access  Private/Student
export const updateTimetableEntry = async (req, res) => {
    try {
        const { id } = req.params;
        const { subject, day, startTime, endTime } = req.body;

        const entry = await Timetable.findById(id);

        if (!entry) {
            return res.status(404).json({ message: 'Entry not found' });
        }

        if (entry.studentId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        entry.subject = subject || entry.subject;
        entry.day = day || entry.day;
        entry.startTime = startTime || entry.startTime;
        entry.endTime = endTime || entry.endTime;

        const updatedEntry = await entry.save();
        res.status(200).json(updatedEntry);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a timetable entry
// @route   DELETE /api/timetable/delete/:id
// @access  Private/Student
export const deleteTimetableEntry = async (req, res) => {
    try {
        const { id } = req.params;

        const entry = await Timetable.findById(id);

        if (!entry) {
            return res.status(404).json({ message: 'Entry not found' });
        }

        if (entry.studentId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await entry.deleteOne();
        res.status(200).json({ message: 'Entry removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
