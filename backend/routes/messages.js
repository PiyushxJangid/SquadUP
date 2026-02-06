import express from 'express';
import Message from '../models/Message.js';
import Notification from '../models/Notification.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/messages
// @desc    Get all messages for user
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { receiver, project } = req.query;
    let query = {
      $or: [
        { sender: req.user._id },
        { receiver: req.user._id }
      ]
    };

    if (receiver) {
      query = {
        $or: [
          { sender: req.user._id, receiver },
          { sender: receiver, receiver: req.user._id }
        ]
      };
    }

    if (project) {
      query.project = project;
      query.type = 'project';
    }

    const messages = await Message.find(query)
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar')
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/messages/conversations
// @desc    Get all conversations for user
// @access  Private
router.get('/conversations', protect, async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender: req.user._id },
        { receiver: req.user._id }
      ]
    })
      .populate('sender', 'name avatar isOnline')
      .populate('receiver', 'name avatar isOnline')
      .populate('project', 'title')
      .sort({ createdAt: -1 });

    // Group messages by conversation
    const conversations = {};
    messages.forEach(message => {
      let conversationKey;
      if (message.type === 'project') {
        conversationKey = `project_${message.project._id}`;
      } else {
        const otherUserId = message.sender._id.toString() === req.user._id.toString()
          ? message.receiver._id.toString()
          : message.sender._id.toString();
        conversationKey = `user_${otherUserId}`;
      }

      if (!conversations[conversationKey]) {
        conversations[conversationKey] = {
          _id: conversationKey,
          type: message.type,
          lastMessage: message,
          unreadCount: 0,
          participant: message.sender._id.toString() === req.user._id.toString()
            ? message.receiver
            : message.sender,
          project: message.project
        };
      }

      if (!message.read && message.receiver && message.receiver._id.toString() === req.user._id.toString()) {
        conversations[conversationKey].unreadCount++;
      }
    });

    res.json(Object.values(conversations));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/messages
// @desc    Create a new message
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { receiver, project, content, type } = req.body;

    if (!content) {
      return res.status(400).json({ message: 'Message content is required' });
    }

    const messageData = {
      sender: req.user._id,
      content,
      type: type || 'direct'
    };

    if (receiver) {
      messageData.receiver = receiver;
    }

    if (project) {
      messageData.project = project;
      messageData.type = 'project';
    }

    const message = await Message.create(messageData);

    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar')
      .populate('project', 'title');

    // Create notification if receiver is specified
    if (receiver && receiver !== req.user._id.toString()) {
      await Notification.create({
        user: receiver,
        type: 'new_message',
        title: 'New Message',
        message: `${req.user.name} sent you a message`,
        relatedUser: req.user._id
      });
    }

    res.status(201).json(populatedMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/messages/:id/read
// @desc    Mark message as read
// @access  Private
router.put('/:id/read', protect, async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    if (message.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    message.read = true;
    message.readAt = new Date();
    await message.save();

    res.json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/messages/chat
// @desc    Create or get chat between two users
// @access  Private
router.post('/chat', protect, async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    if (userId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot create chat with yourself' });
    }

    // Check if conversation already exists
    const existingMessages = await Message.find({
      $or: [
        { sender: req.user._id, receiver: userId },
        { sender: userId, receiver: req.user._id }
      ]
    })
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(1);

    // Return the other user's info for frontend to use
    const User = (await import('../models/User.js')).default;
    const otherUser = await User.findById(userId).select('name avatar email');

    if (!otherUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      userId: otherUser._id,
      userName: otherUser.name,
      userAvatar: otherUser.avatar,
      hasMessages: existingMessages.length > 0
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

