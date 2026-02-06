import Message from '../models/Message.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

export const setupSocketIO = (io) => {
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Join user's room
    socket.on('join', async (userId) => {
      socket.join(`user_${userId}`);
      
      // Update user online status
      await User.findByIdAndUpdate(userId, {
        isOnline: true,
        lastSeen: new Date()
      });

      // Notify others
      socket.broadcast.emit('user-online', { userId });
    });

    // Leave user's room
    socket.on('disconnect', async () => {
      // Note: We don't have userId in disconnect, so we'd need to track it
      // For now, we'll handle this differently
      console.log('User disconnected:', socket.id);
    });

    // Send message
    socket.on('send-message', async (data) => {
      try {
        const { sender, receiver, project, content, type } = data;

        const message = await Message.create({
          sender,
          receiver,
          project,
          content,
          type: type || 'direct'
        });

        const populatedMessage = await Message.findById(message._id)
          .populate('sender', 'name avatar')
          .populate('receiver', 'name avatar')
          .populate('project', 'title');

        // Emit to receiver (if different from sender)
        if (receiver && receiver.toString() !== sender.toString()) {
          io.to(`user_${receiver}`).emit('receive-message', populatedMessage);
        }

        // Also emit back to sender so they get the real message with ID (replaces optimistic message)
        io.to(`user_${sender}`).emit('receive-message', populatedMessage);

        // Emit to project room if project message
        if (project) {
          io.to(`project_${project}`).emit('receive-message', populatedMessage);
        }

        // Create notification
        if (receiver && receiver.toString() !== sender.toString()) {
          const senderUser = await User.findById(sender);
          await Notification.create({
            user: receiver,
            type: 'new_message',
            title: 'New Message',
            message: `${senderUser.name} sent you a message`,
            relatedUser: sender
          });

          io.to(`user_${receiver}`).emit('new-notification', {
            type: 'new_message',
            message: `${senderUser.name} sent you a message`
          });
        }
      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Join project room
    socket.on('join-project', (projectId) => {
      socket.join(`project_${projectId}`);
    });

    // Leave project room
    socket.on('leave-project', (projectId) => {
      socket.leave(`project_${projectId}`);
    });

    // Typing indicator
    socket.on('typing', (data) => {
      const { receiver, project, isTyping } = data;
      if (receiver) {
        socket.to(`user_${receiver}`).emit('typing', { isTyping });
      }
      if (project) {
        socket.to(`project_${project}`).emit('typing', { isTyping });
      }
    });
  });
};

