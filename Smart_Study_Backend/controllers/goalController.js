import Goal from '../models/Goal.js';

// @desc    Get user goals
// @route   GET /api/goals
// @access  Private
export const getGoals = async (req, res, next) => {
    try {
        const goals = await Goal.find({ user: req.user._id }).sort({ deadline: 1 });
        res.json(goals);
    } catch (error) {
        res.status(500).json({ message: error.message });
        next?.(error);
    }
};

// @desc    Create new goal
// @route   POST /api/goals
// @access  Private
export const createGoal = async (req, res, next) => {
    const { title, type, targetValue, deadline } = req.body;

    try {
        const goal = new Goal({
            user: req.user._id,
            title,
            type,
            targetValue,
            currentValue: 0,
            status: 'active',
            deadline
        });

        const createdGoal = await goal.save();
        res.status(201).json(createdGoal);
    } catch (error) {
        res.status(400).json({ message: error.message });
        next?.(error);
    }
};

// @desc    Update a goal
// @route   PUT /api/goals/:id
// @access  Private
export const updateGoal = async (req, res, next) => {
    try {
        const goal = await Goal.findById(req.params.id);

        if (!goal) {
            return res.status(404).json({ message: 'Goal not found' });
        }

        // Make sure user owns goal
        if (goal.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'User not authorized to update this goal' });
        }

        const updatedGoal = await Goal.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.json(updatedGoal);
    } catch (error) {
        res.status(400).json({ message: error.message });
        next?.(error);
    }
};

// @desc    Delete a goal
// @route   DELETE /api/goals/:id
// @access  Private
export const deleteGoal = async (req, res, next) => {
    try {
        const goal = await Goal.findById(req.params.id);

        if (!goal) {
            return res.status(404).json({ message: 'Goal not found' });
        }

        // Make sure user owns goal
        if (goal.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'User not authorized to delete this goal' });
        }

        await goal.deleteOne();
        res.json({ message: 'Goal removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
        next?.(error);
    }
};
