import Goal from '../models/Goal.js';
import Badge from '../models/Badge.js';
import StudySession from '../models/StudySession.js';

// @desc    Get user goals
// @route   GET /api/gamification/goals
// @access  Private
export const getGoals = async (req, res) => {
    try {
        const goals = await Goal.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(goals);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new goal
// @route   POST /api/gamification/goals
// @access  Private
export const createGoal = async (req, res) => {
    const { title, type, targetValue, deadline } = req.body;
    try {
        const goal = new Goal({
            user: req.user._id,
            title,
            type,
            targetValue,
            deadline: new Date(deadline)
        });
        const createdGoal = await goal.save();
        res.status(201).json(createdGoal);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user badges
// @route   GET /api/gamification/badges
// @access  Private
export const getBadges = async (req, res) => {
    try {
        const badges = await Badge.find({ user: req.user._id }).sort({ earnedAt: -1 });
        res.json(badges);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Check and Award Badges (Internal logic, could be triggered after a study session logs)
// @route   POST /api/gamification/check-badges
// @access  Private
export const checkAndAwardBadges = async (req, res) => {
    try {
        const userId = req.user._id;
        const sessions = await StudySession.find({ user: userId });
        const existingBadges = await Badge.find({ user: userId }).select('name');
        const badgeNames = existingBadges.map(b => b.name);

        const newBadges = [];

        // Rule 1: First Goal Met (Mock logic: if they have > 0 sessions)
        if (sessions.length > 0 && !badgeNames.includes('First Goal Met')) {
            newBadges.push({ name: 'First Goal Met', description: 'Logged your first study session!', icon: 'Target', user: userId });
        }

        // Rule 2: Deep Focus Master
        const highFocusSessions = sessions.filter(s => s.focusLevel >= 4);
        if (highFocusSessions.length >= 5 && !badgeNames.includes('Deep Focus Master')) {
            newBadges.push({ name: 'Deep Focus Master', description: 'Logged 5 sessions with Excellent focus.', icon: 'BrainCircuit', user: userId });
        }

        // Rule 3: Night Owl
        const nightSessions = sessions.filter(s => {
            const hour = new Date(s.startTime).getHours();
            return hour >= 22 || hour <= 3; // 10 PM to 3 AM
        });
        if (nightSessions.length >= 3 && !badgeNames.includes('Night Owl')) {
            newBadges.push({ name: 'Night Owl', description: 'Logged 3 late-night study sessions.', icon: 'Moon', user: userId });
        }

        if (newBadges.length > 0) {
            await Badge.insertMany(newBadges);
            return res.status(200).json({ message: 'New badges awarded!', awarded: newBadges });
        }

        res.status(200).json({ message: 'No new badges unlocked at this time.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
