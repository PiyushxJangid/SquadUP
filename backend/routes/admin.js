import express from 'express';
import User from '../models/User.js';
import Project from '../models/Project.js';
import Message from '../models/Message.js';
import Notification from '../models/Notification.js';
import Application from '../models/Application.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// All routes require admin access
router.use(protect);
router.use(admin);

// @route   GET /api/admin/stats
// @desc    Get admin dashboard statistics
// @access  Private/Admin
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalProjects = await Project.countDocuments();
    const totalMessages = await Message.countDocuments();
    const activeProjects = await Project.countDocuments({ status: 'in-progress' });
    const totalApplications = await Application.countDocuments();

    res.json({
      totalUsers,
      totalProjects,
      activeProjects,
      totalMessages,
      totalApplications
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users (admin view)
// @access  Private/Admin
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/admin/projects
// @desc    Get all projects (admin view)
// @access  Private/Admin
router.get('/projects', async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('createdBy', 'name email')
      .populate('currentMembers', 'name')
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete a user
// @access  Private/Admin
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Delete user's projects, messages, and applications
    await Project.deleteMany({ createdBy: user._id });
    await Message.deleteMany({ $or: [{ sender: user._id }, { receiver: user._id }] });
    await Application.deleteMany({ applicant: user._id });
    await Notification.deleteMany({ user: user._id });

    await User.findByIdAndDelete(req.params.id);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/admin/projects/:id
// @desc    Delete a project
// @access  Private/Admin
router.delete('/projects/:id', async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    await Application.deleteMany({ project: req.params.id });
    await Message.deleteMany({ project: req.params.id });

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

