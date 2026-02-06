import express from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/users
// @desc    Get all users (with filtering)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { search, skills } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { university: { $regex: search, $options: 'i' } }
      ];
    }

    if (skills) {
      const skillsArray = skills.split(',');
      query.skills = { $in: skillsArray };
    }

    const users = await User.find(query)
      .select('-password')
      .limit(50);
    
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('connections', 'name avatar');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/users/:id
// @desc    Update user profile
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    if (req.user._id.toString() !== req.params.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/users/:id/match
// @desc    Get skill-matched users for a project
// @access  Private
router.get('/:id/match', protect, async (req, res) => {
  try {
    const { skills } = req.query;
    if (!skills) {
      return res.status(400).json({ message: 'Skills parameter is required' });
    }

    const skillsArray = skills.split(',');
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Find users with matching skills
    const matchedUsers = await User.find({
      _id: { $ne: req.params.id },
      skills: { $in: skillsArray }
    })
      .select('-password')
      .limit(10);

    // Calculate match score
    const usersWithScore = matchedUsers.map(matchedUser => {
      const commonSkills = matchedUser.skills.filter(skill => 
        skillsArray.includes(skill)
      );
      const matchScore = (commonSkills.length / skillsArray.length) * 100;
      
      return {
        ...matchedUser.toObject(),
        matchScore: Math.round(matchScore)
      };
    }).sort((a, b) => b.matchScore - a.matchScore);

    res.json(usersWithScore);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

