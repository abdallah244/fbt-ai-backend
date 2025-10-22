const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');
const router = express.Router();

// Get user profile
router.get('/profile', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        
        res.json({
            status: 'success',
            data: {
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    personalityTraits: user.personalityTraits,
                    preferences: user.preferences,
                    createdAt: user.createdAt
                }
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
});

// Update user profile
router.patch('/profile', auth, async (req, res) => {
    try {
        const allowedUpdates = ['username', 'preferences'];
        const updates = Object.keys(req.body);
        const isValidOperation = updates.every(update => allowedUpdates.includes(update));

        if (!isValidOperation) {
            return res.status(400).json({
                status: 'fail',
                message: 'Invalid updates'
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.json({
            status: 'success',
            data: {
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    preferences: user.preferences
                }
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
});

// Update personality traits
router.patch('/personality', auth, async (req, res) => {
    try {
        const { traits } = req.body;
        
        const user = await User.findByIdAndUpdate(
            req.user.id,
            { personalityTraits: traits },
            { new: true }
        );

        res.json({
            status: 'success',
            data: {
                personalityTraits: user.personalityTraits
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
});

module.exports = router;