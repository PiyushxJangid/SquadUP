import express from 'express';
import { body, validationResult } from 'express-validator';
import Project from '../models/Project.js';
import Application from '../models/Application.js';
import Notification from '../models/Notification.js';
import { protect } from '../middleware/auth.js';
import { getIO } from '../server.js';

const router = express.Router();

// @route   GET /api/projects
// @desc    Get all projects
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { search, category, status } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { skills: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    if (category && category !== 'all') {
      query.category = category;
    }

    if (status) {
      query.status = status;
    }

    const projects = await Project.find(query)
      .populate('createdBy', 'name avatar')
      .populate('currentMembers', 'name avatar')
      .sort({ createdAt: -1 });
    
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/projects/:id
// @desc    Get project by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('createdBy', 'name avatar email')
      .populate('currentMembers', 'name avatar email')
      .populate({
        path: 'applications',
        populate: {
          path: 'applicant',
          select: 'name avatar email _id'
        }
      });
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/projects
// @desc    Create a new project
// @access  Private
router.post('/', protect, [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('teamSize').isInt({ min: 1 }).withMessage('Team size must be at least 1'),
  body('deadline').isISO8601().withMessage('Valid deadline is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const project = await Project.create({
      ...req.body,
      createdBy: req.user._id,
      currentMembers: [req.user._id]
    });

    const populatedProject = await Project.findById(project._id)
      .populate('createdBy', 'name avatar');

    res.status(201).json(populatedProject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/projects/:id
// @desc    Update project
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is creator or admin
    if (project.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name avatar');

    res.json(updatedProject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/projects/:id
// @desc    Delete project
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is creator or admin
    if (project.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Project.findByIdAndDelete(req.params.id);
    await Application.deleteMany({ project: req.params.id });

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/projects/:id/apply
// @desc    Apply to join a project
// @access  Private
router.post('/:id/apply', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is already a member
    if (project.currentMembers.includes(req.user._id)) {
      return res.status(400).json({ message: 'You are already a member of this project' });
    }

    // Check if application already exists
    const existingApplication = await Application.findOne({
      project: req.params.id,
      applicant: req.user._id
    });

    if (existingApplication) {
      return res.status(400).json({ message: 'You have already applied to this project' });
    }

    // Create application
    const application = await Application.create({
      project: req.params.id,
      applicant: req.user._id,
      message: req.body.message || ''
    });

    // Add to project applications
    project.applications.push(application._id);
    await project.save();

    // Create notification for project creator
    const notification = await Notification.create({
      user: project.createdBy,
      type: 'team_invitation',
      title: 'New Project Application',
      message: `${req.user.name} has applied to join your project "${project.title}"`,
      relatedProject: project._id,
      relatedUser: req.user._id
    });

    // Emit socket event to project creator
    const io = getIO();
    if (io) {
      const creatorId = project.createdBy.toString();
      io.to(`user_${creatorId}`).emit('new-notification', {
        _id: notification._id,
        type: 'team_invitation',
        title: notification.title,
        message: notification.message,
        relatedProject: project._id,
        relatedUser: req.user._id
      });
    }

    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/projects/:id/accept/:applicationId
// @desc    Accept an application
// @access  Private
router.put('/:id/accept/:applicationId', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    const application = await Application.findById(req.params.applicationId);

    if (!project || !application) {
      return res.status(404).json({ message: 'Project or application not found' });
    }

    // Check if user is project creator
    if (project.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Check if team is full
    if (project.currentMembers.length >= project.teamSize) {
      return res.status(400).json({ message: 'Team is full' });
    }

    // Update application status
    application.status = 'accepted';
    await application.save();

    // Add user to project members
    if (!project.currentMembers.includes(application.applicant)) {
      project.currentMembers.push(application.applicant);
      await project.save();
    }

    // Create notification for applicant
    const notification = await Notification.create({
      user: application.applicant,
      type: 'application_accepted',
      title: 'Application Accepted',
      message: `Your application to join "${project.title}" has been accepted!`,
      relatedProject: project._id
    });

    // Emit socket event to applicant
    const io = getIO();
    if (io) {
      const applicantId = application.applicant.toString();
      io.to(`user_${applicantId}`).emit('application-status-changed', {
        applicationId: application._id,
        status: 'accepted',
        project: {
          _id: project._id,
          title: project.title
        }
      });

      // Emit new notification
      io.to(`user_${applicantId}`).emit('new-notification', {
        _id: notification._id,
        type: 'application_accepted',
        title: notification.title,
        message: notification.message,
        relatedProject: project._id
      });
    }

    res.json({ message: 'Application accepted successfully', application });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/projects/:id/reject/:applicationId
// @desc    Reject an application
// @access  Private
router.put('/:id/reject/:applicationId', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    const application = await Application.findById(req.params.applicationId);

    if (!project || !application) {
      return res.status(404).json({ message: 'Project or application not found' });
    }

    // Check if user is project creator
    if (project.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Update application status
    application.status = 'rejected';
    await application.save();

    // Create notification for applicant
    const notification = await Notification.create({
      user: application.applicant,
      type: 'application_rejected',
      title: 'Application Rejected',
      message: `Your application to join "${project.title}" was not accepted.`,
      relatedProject: project._id
    });

    // Emit socket event to applicant
    const io = getIO();
    if (io) {
      const applicantId = application.applicant.toString();
      io.to(`user_${applicantId}`).emit('application-status-changed', {
        applicationId: application._id,
        status: 'rejected',
        project: {
          _id: project._id,
          title: project.title
        }
      });

      // Emit new notification
      io.to(`user_${applicantId}`).emit('new-notification', {
        _id: notification._id,
        type: 'application_rejected',
        title: notification.title,
        message: notification.message,
        relatedProject: project._id
      });
    }

    res.json({ message: 'Application rejected', application });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

