import express from 'express';
import Application from '../models/Application.js';
import Project from '../models/Project.js';
import Notification from '../models/Notification.js';
import { protect } from '../middleware/auth.js';
import { getIO } from '../server.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// @route   GET /api/applications
// @desc    Get all applications (for project owners)
// @access  Private
router.get('/', async (req, res) => {
  try {
    const { projectId } = req.query;
    const query = {};

    if (projectId) {
      // Get applications for a specific project
      const project = await Project.findById(projectId);
      if (!project) {
        return res.status(404).json({ message: 'Project not found' });
      }

      // Check if user is project owner
      if (project.createdBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized' });
      }

      query.project = projectId;
    } else {
      // Get user's own applications
      query.applicant = req.user._id;
    }

    const applications = await Application.find(query)
      .populate('project', 'title description category teamSize currentMembers')
      .populate('applicant', 'name avatar email')
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/applications/:id
// @desc    Get application by ID
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('project', 'title description category teamSize currentMembers createdBy')
      .populate('applicant', 'name avatar email');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Check if user is applicant or project owner
    const project = await Project.findById(application.project._id);
    const isApplicant = application.applicant._id.toString() === req.user._id.toString();
    const isOwner = project.createdBy.toString() === req.user._id.toString();

    if (!isApplicant && !isOwner) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/applications/:id/accept
// @desc    Accept an application
// @access  Private
router.post('/:id/accept', async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('project')
      .populate('applicant', 'name');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const project = await Project.findById(application.project._id);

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
    const applicantId = application.applicant._id || application.applicant;
    if (!project.currentMembers.includes(applicantId)) {
      project.currentMembers.push(applicantId);
      await project.save();
    }

    // Create notification for applicant
    const notification = await Notification.create({
      user: applicantId,
      type: 'application_accepted',
      title: 'Application Accepted',
      message: `Your application to join "${project.title}" has been accepted!`,
      relatedProject: project._id
    });

    // Emit socket event to applicant
    const io = getIO();
    if (io) {
      const applicantIdStr = applicantId.toString();
      io.to(`user_${applicantIdStr}`).emit('application-status-changed', {
        applicationId: application._id,
        status: 'accepted',
        project: {
          _id: project._id,
          title: project.title
        }
      });

      io.to(`user_${applicantIdStr}`).emit('new-notification', {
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

// @route   POST /api/applications/:id/reject
// @desc    Reject an application
// @access  Private
router.post('/:id/reject', async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('project')
      .populate('applicant', 'name');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const projectId = application.project._id || application.project;
    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is project creator
    if (project.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Update application status
    application.status = 'rejected';
    await application.save();

    // Create notification for applicant
    const applicantId = application.applicant._id || application.applicant;
    const notification = await Notification.create({
      user: applicantId,
      type: 'application_rejected',
      title: 'Application Rejected',
      message: `Your application to join "${project.title}" was not accepted.`,
      relatedProject: project._id
    });

    // Emit socket event to applicant
    const io = getIO();
    if (io) {
      const applicantIdStr = applicantId.toString();
      io.to(`user_${applicantIdStr}`).emit('application-status-changed', {
        applicationId: application._id,
        status: 'rejected',
        project: {
          _id: project._id,
          title: project.title
        }
      });

      io.to(`user_${applicantIdStr}`).emit('new-notification', {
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

