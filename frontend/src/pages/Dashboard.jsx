import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../utils/api';

const Dashboard = () => {
  const { user } = useAuth();
  const socket = useSocket();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    activeProjects: 0,
    connections: 0,
    unreadMessages: 0,
    upcomingEvents: 0
  });
  const [projects, setProjects] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?._id) {
      loadDashboardData();
    }
  }, [user?._id]);

  // Listen for real-time notifications
  useEffect(() => {
    if (socket) {
      const handleNewNotification = (notification) => {
        setNotifications((prev) => {
          // Check if notification already exists
          const exists = prev.find(n => n._id === notification._id);
          if (exists) return prev;
          return [notification, ...prev];
        });
        setStats((prev) => ({
          ...prev,
          unreadMessages: prev.unreadMessages + 1
        }));
      };

      const handleStatusChanged = (data) => {
        // Reload notifications to get updated status
        loadNotifications();
        loadDashboardData();
      };

      socket.on('new-notification', handleNewNotification);
      socket.on('application-status-changed', handleStatusChanged);

      return () => {
        socket.off('new-notification', handleNewNotification);
        socket.off('application-status-changed', handleStatusChanged);
      };
    }
  }, [socket]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load user projects
      try {
        const projectsRes = await api.get('/projects');
        const userProjects = projectsRes.data.filter(
          (p) => p.createdBy?._id === user._id || p.currentMembers?.some((m) => m._id === user._id)
        );
        setProjects(userProjects.slice(0, 6));
        setStats((prev) => ({ ...prev, activeProjects: userProjects.length }));
      } catch (error) {
        console.error('Error loading projects:', error);
        setProjects([]);
      }

      // Load notifications
      await loadNotifications();

      // Load user connections count
      try {
        const usersRes = await api.get('/users');
        setStats((prev) => ({ ...prev, connections: usersRes.data.length }));
      } catch (error) {
        console.error('Error loading users:', error);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadNotifications = async () => {
    try {
      const notificationsRes = await api.get('/notifications');
      setNotifications(notificationsRes.data.slice(0, 10));
      setStats((prev) => ({
        ...prev,
        unreadMessages: notificationsRes.data.filter((n) => !n.read).length
      }));
    } catch (error) {
      console.error('Error loading notifications:', error);
      setNotifications([]);
    }
  };

  const handleAcceptApplication = async (notification) => {
    try {
      if (!notification.relatedProject || !notification.relatedUser) {
        alert('Invalid notification data');
        return;
      }

      const projectId = notification.relatedProject._id || notification.relatedProject;
      const userId = notification.relatedUser._id || notification.relatedUser;

      // Get applications for this project
      const applicationsRes = await api.get(`/applications?projectId=${projectId}`);
      const applications = applicationsRes.data;
      
      const application = applications.find(
        (app) => (app.applicant._id === userId || app.applicant === userId) && app.status === 'pending'
      );

      if (!application) {
        alert('Application not found or already processed');
        return;
      }

      await api.post(`/applications/${application._id}/accept`);
      
      // Update notification
      setNotifications((prev) =>
        prev.map((n) =>
          n._id === notification._id
            ? { ...n, type: 'application_accepted', read: true }
            : n
        )
      );
      
      // Reload projects and notifications
      loadDashboardData();
    } catch (error) {
      console.error('Error accepting application:', error);
      alert(error.response?.data?.message || 'Failed to accept application');
    }
  };

  const handleRejectApplication = async (notification) => {
    try {
      if (!notification.relatedProject || !notification.relatedUser) {
        alert('Invalid notification data');
        return;
      }

      const projectId = notification.relatedProject._id || notification.relatedProject;
      const userId = notification.relatedUser._id || notification.relatedUser;

      // Get applications for this project
      const applicationsRes = await api.get(`/applications?projectId=${projectId}`);
      const applications = applicationsRes.data;
      
      const application = applications.find(
        (app) => (app.applicant._id === userId || app.applicant === userId) && app.status === 'pending'
      );

      if (!application) {
        alert('Application not found or already processed');
        return;
      }

      await api.post(`/applications/${application._id}/reject`);
      
      // Remove notification from list
      setNotifications((prev) =>
        prev.filter((n) => n._id !== notification._id)
      );
      
      // Update stats
      setStats((prev) => ({
        ...prev,
        unreadMessages: Math.max(0, prev.unreadMessages - 1)
      }));
    } catch (error) {
      console.error('Error rejecting application:', error);
      alert(error.response?.data?.message || 'Failed to reject application');
    }
  };

  const handleMessageUser = async (notification) => {
    try {
      if (!notification.relatedUser) {
        alert('User information not available');
        return;
      }

      const userId = notification.relatedUser._id || notification.relatedUser;
      
      // Navigate to messages page with userId as query param
      // The Messages component will handle creating the conversation if needed
      navigate(`/messages?userId=${userId}`);
    } catch (error) {
      console.error('Error navigating to messages:', error);
      alert('Failed to start conversation');
    }
  };

  if (!user) {
    return <div className="centered-content">Please log in to view your dashboard.</div>;
  }

  if (loading) {
    return <div className="loading-state">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard-page">
      <section className="dashboard-header">
        <div className="container">
          <h1>Welcome back, {user?.name}!</h1>
          <p>Here's what's happening with your projects and connections.</p>
        </div>
      </section>

      <section className="dashboard-content">
        <div className="container">
          <div className="dashboard-grid">
            <div className="dashboard-main">
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon">📁</div>
                  <div className="stat-content">
                    <div className="stat-value">{stats.activeProjects}</div>
                    <div className="stat-label">Active Projects</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">👥</div>
                  <div className="stat-content">
                    <div className="stat-value">{stats.connections}</div>
                    <div className="stat-label">Connections</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">💬</div>
                  <div className="stat-content">
                    <div className="stat-value">{stats.unreadMessages}</div>
                    <div className="stat-label">Unread Messages</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">📅</div>
                  <div className="stat-content">
                    <div className="stat-value">{stats.upcomingEvents}</div>
                    <div className="stat-label">Upcoming Events</div>
                  </div>
                </div>
              </div>

              <div className="dashboard-section">
                <h2>Your Projects</h2>
                {projects.length === 0 ? (
                  <p>No projects yet. <a href="/projects">Create one</a> to get started!</p>
                ) : (
                  <div className="projects-list">
                    {projects.map((project) => (
                      <div key={project._id} className="project-item">
                        <h3>{project.title}</h3>
                        <p>{project.description}</p>
                        <div className="project-meta">
                          <span>Status: {project.status}</span>
                          <span>Team: {project.currentMembers?.length || 0}/{project.teamSize}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="dashboard-sidebar">
              <div className="dashboard-widget">
                <h3>Notifications</h3>
                <div className="notifications-list">
                  {notifications.length === 0 ? (
                    <p>No notifications</p>
                  ) : (
                    notifications.map((notification) => (
                      <NotificationItem
                        key={notification._id}
                        notification={notification}
                        onAccept={handleAcceptApplication}
                        onReject={handleRejectApplication}
                        onMessage={handleMessageUser}
                        currentUser={user}
                        onMarkRead={async () => {
                          try {
                            await api.put(`/notifications/${notification._id}/read`);
                            setNotifications((prev) =>
                              prev.map((n) =>
                                n._id === notification._id ? { ...n, read: true } : n
                              )
                            );
                          } catch (error) {
                            console.error('Error marking notification as read:', error);
                          }
                        }}
                      />
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const NotificationItem = ({ notification, onAccept, onReject, onMessage, currentUser, onMarkRead }) => {
  const isApplicationNotification = notification.type === 'team_invitation';
  const projectCreatedBy = notification.relatedProject?.createdBy?._id || notification.relatedProject?.createdBy;
  const isProjectOwner = projectCreatedBy === currentUser._id || projectCreatedBy?.toString() === currentUser._id?.toString();
  const showActions = isApplicationNotification && isProjectOwner && notification.relatedUser;

  const handleClick = () => {
    if (!notification.read) {
      onMarkRead();
    }
  };

  return (
    <div
      className={`notification ${!notification.read ? 'unread' : ''}`}
      onClick={handleClick}
    >
      <div className="notification-content">
        <h4>{notification.title}</h4>
        <p>{notification.message}</p>
        {notification.relatedProject && (
          <p className="notification-project" style={{ fontSize: '0.75rem', color: '#666', marginTop: '0.25rem' }}>
            Project: {notification.relatedProject.title}
          </p>
        )}
      </div>
      {showActions && (
        <div className="notification-actions">
          <button
            className="btn btn-primary btn-sm"
            onClick={(e) => {
              e.stopPropagation();
              onAccept(notification);
            }}
            style={{ marginRight: '0.5rem' }}
          >
            Accept
          </button>
          <button
            className="btn btn-outline btn-sm"
            onClick={(e) => {
              e.stopPropagation();
              onReject(notification);
            }}
            style={{ marginRight: '0.5rem' }}
          >
            Reject
          </button>
          <button
            className="btn btn-outline btn-sm"
            onClick={(e) => {
              e.stopPropagation();
              onMessage(notification);
            }}
          >
            Message
          </button>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
