import StudyMaterial from '../models/StudyMaterial.js';

// @desc    Get all study materials
// @route   GET /api/materials
// @access  Private
export const getMaterials = async (req, res) => {
    try {
        const { category, subject } = req.query;
        let query = {};

        if (category) query.category = category;
        if (subject) query.subject = { $regex: new RegExp(subject, 'i') };

        const materials = await StudyMaterial.find(query).sort({ createdAt: -1 });
        res.json(materials);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add a new study material
// @route   POST /api/materials
// @access  Private (Faculty/Admin only in production, skipping strict check for testing)
export const addMaterial = async (req, res) => {
    const { title, description, category, subject, url, type } = req.body;
    try {
        const material = new StudyMaterial({
            title,
            description,
            category,
            subject,
            url,
            type,
            uploadedBy: req.user._id
        });
        const createdMaterial = await material.save();
        res.status(201).json(createdMaterial);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
