import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../utils/api';

const Messages = () => {
  const { user } = useAuth();
  const socket = useSocket();
  const [searchParams, setSearchParams] = useSearchParams();
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?._id) {
      loadConversations();
    }
  }, [user?._id]);

  const createConversationWithUser = async (userId) => {
    try {
      // Create an initial message to start the conversation
      await api.post('/messages', {
        receiver: userId,
        content: 'Hello! I\'d like to discuss the project with you.'
      });
      
      // Reload conversations to get the new one
      const response = await api.get('/messages/conversations');
      const conversationsData = response.data || [];
      setConversations(conversationsData);
      
      // Find and select the new conversation
      const conversation = conversationsData.find(
        (conv) => {
          const participantId = conv.participant?._id || conv.participant;
          return participantId === userId || participantId?.toString() === userId;
        }
      );
      
      if (conversation) {
        setSelectedConversation(conversation);
        setSearchParams({}); // Clear URL param
      }
    } catch (error) {
      console.error('Error creating conversation:', error);
      // Still try to load conversations in case it was created
      await loadConversations();
    }
  };

  // Handle userId from URL params (when navigating from notification)
  useEffect(() => {
    const userId = searchParams.get('userId');
    if (userId && conversations.length > 0 && !loading) {
      // Find conversation with this user
      const conversation = conversations.find(
        (conv) => {
          const participantId = conv.participant?._id || conv.participant;
          return participantId === userId || participantId?.toString() === userId;
        }
      );
      
      if (conversation) {
        setSelectedConversation(conversation);
        // Clear the URL param
        setSearchParams({});
      } else {
        // If conversation doesn't exist, create one by sending a message
        // This will create the conversation
        createConversationWithUser(userId);
      }
    } else if (userId && conversations.length === 0 && !loading) {
      // If no conversations exist yet, create one
      createConversationWithUser(userId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversations, searchParams, loading]);

  useEffect(() => {
    if (selectedConversation) {
      loadMessages();
    }
  }, [selectedConversation]);

  useEffect(() => {
    if (socket) {
      const handleReceiveMessage = (message) => {
        // Only add message if it's for the current conversation
        const receiverId = selectedConversation?.participant?._id || selectedConversation?.participant;
        const senderId = message.sender?._id || message.sender;
        const messageReceiverId = message.receiver?._id || message.receiver;
        
        // Check if this message belongs to the current conversation
        const isForCurrentConversation = 
          (senderId === receiverId || messageReceiverId === receiverId) &&
          (senderId === user._id || messageReceiverId === user._id);
        
        if (isForCurrentConversation) {
          setMessages((prev) => {
            // Check if message already exists to prevent duplicates
            const exists = prev.some(m => {
              // Check by ID if it's a real message
              if (m._id && message._id && m._id === message._id) return true;
              // Check by content and timestamp if it's an optimistic message
              if (m._id?.startsWith('temp-') && m.content === message.content) {
                // Replace optimistic message with real one
                return false; // Will be replaced below
              }
              return false;
            });
            
            if (exists) return prev;
            
            // If we have an optimistic message with same content, replace it
            const optimisticIndex = prev.findIndex(m => 
              m._id?.startsWith('temp-') && m.content === message.content
            );
            
            if (optimisticIndex !== -1) {
              // Replace optimistic message with real one
              const newMessages = [...prev];
              newMessages[optimisticIndex] = message;
              return newMessages;
            }
            
            return [...prev, message];
          });
        }
        
        // Reload conversations to update last message
        loadConversations();
      };

      socket.on('receive-message', handleReceiveMessage);

      socket.on('new-notification', () => {
        // Reload conversations when new message notification arrives
        loadConversations();
      });

      return () => {
        socket.off('receive-message', handleReceiveMessage);
        socket.off('new-notification');
      };
    }
  }, [socket, selectedConversation, user._id]);

  const loadConversations = async () => {
    try {
      setLoading(true);
      const response = await api.get('/messages/conversations');
      const conversationsData = response.data || [];
      setConversations(conversationsData);
      
      // Only auto-select first conversation if no userId param exists
      const userId = searchParams.get('userId');
      if (!userId && conversationsData.length > 0) {
        setSelectedConversation(conversationsData[0]);
      }
    } catch (error) {
      console.error('Error loading conversations:', error);
      setConversations([]);
    } finally {
      setLoading(false);
    }
  };


  const loadMessages = async () => {
    try {
      const receiverId = selectedConversation?.participant?._id;
      if (!receiverId) {
        setMessages([]);
        return;
      }

      const response = await api.get(`/messages?receiver=${receiverId}`);
      setMessages(response.data || []);
    } catch (error) {
      console.error('Error loading messages:', error);
      setMessages([]);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !selectedConversation) return;

    const receiverId = selectedConversation.participant?._id;
    if (!receiverId) return;

    const messageContent = messageInput.trim();
    setMessageInput(''); // Clear input immediately for better UX

    try {
      // Use Socket.IO for real-time messaging (creates message in DB and emits to receiver)
      if (socket) {
        socket.emit('send-message', {
          sender: user._id,
          receiver: receiverId,
          content: messageContent,
          type: 'direct'
        });
        
        // Optimistically add message to sender's UI
        // The actual message from DB will come via socket response or we'll add it optimistically
        const optimisticMessage = {
          _id: `temp-${Date.now()}`,
          sender: { _id: user._id, name: user.name, avatar: user.avatar },
          receiver: { _id: receiverId },
          content: messageContent,
          createdAt: new Date().toISOString(),
          type: 'direct'
        };
        
        setMessages((prev) => [...prev, optimisticMessage]);
      } else {
        // Fallback to API if Socket.IO is not available
        const response = await api.post('/messages', {
          receiver: receiverId,
          content: messageContent
        });
        setMessages((prev) => {
          // Check if message already exists
          const exists = prev.some(m => m._id === response.data._id);
          if (exists) return prev;
          return [...prev, response.data];
        });
      }
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
      // Restore input on error
      setMessageInput(messageContent);
    }
  };

  if (loading) {
    return <div className="loading-state">Loading messages...</div>;
  }

  return (
    <div className="messages-page">
      <div className="messages-container">
        <div className="conversations-sidebar">
          <div className="conversations-header">
            <h2>Messages</h2>
          </div>
          <div className="conversations-list">
            {conversations.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>
                No conversations yet. Start messaging with other users!
              </div>
            ) : (
              conversations.map((conversation) => (
                <div
                  key={conversation._id}
                  className={`conversation-item ${
                    selectedConversation?._id === conversation._id ? 'active' : ''
                  }`}
                  onClick={() => setSelectedConversation(conversation)}
                >
                  <div className="conversation-avatar">
                    <img
                      src={
                        conversation.participant?.avatar ||
                        `https://ui-avatars.com/api/?name=${conversation.participant?.name}`
                      }
                      alt={conversation.participant?.name}
                    />
                  </div>
                  <div className="conversation-content">
                    <div className="conversation-info">
                      <h4>{conversation.participant?.name}</h4>
                      <span className="conversation-time">
                        {new Date(conversation.lastMessage?.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="conversation-preview">
                      {conversation.lastMessage?.content}
                    </p>
                  </div>
                  {conversation.unreadCount > 0 && (
                    <div className="conversation-unread">{conversation.unreadCount}</div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="chat-area">
          {selectedConversation ? (
            <>
              <div className="chat-header">
                <div className="chat-contact-info">
                  <div className="conversation-avatar">
                    <img
                      src={
                        selectedConversation.participant?.avatar ||
                        `https://ui-avatars.com/api/?name=${selectedConversation.participant?.name}`
                      }
                      alt={selectedConversation.participant?.name}
                    />
                  </div>
                  <div>
                    <h3>{selectedConversation.participant?.name}</h3>
                    <span className="chat-status">Online</span>
                  </div>
                </div>
              </div>

              <div className="chat-messages">
                {messages.length === 0 ? (
                  <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>
                    No messages yet. Start the conversation!
                  </div>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message._id}
                      className={`message ${
                        message.sender._id === user._id ? 'sent' : 'received'
                      }`}
                    >
                      <div className="message-content">
                        <div className="message-bubble">
                          <p>{message.content}</p>
                        </div>
                        <div className="message-time">
                          {new Date(message.createdAt).toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="chat-input-container">
                <form onSubmit={sendMessage} className="chat-input">
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                  />
                  <button type="submit" className="btn btn-primary">
                    Send
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="no-conversation">
              <p>Select a conversation to start messaging</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages;
