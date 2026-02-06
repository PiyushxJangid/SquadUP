import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const Profile = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('about');

  useEffect(() => {
    if (currentUser?._id) {
      loadUser();
    }
  }, [id, currentUser?._id]);

  const loadUser = async () => {
    try {
      setLoading(true);
      const userId = id || currentUser._id;
      const response = await api.get(`/users/${userId}`);
      setUser(response.data);
    } catch (error) {
      console.error('Error loading user:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading-state">Loading profile...</div>;
  }

  if (!user) {
    return <div className="empty-state">User not found</div>;
  }

  const isOwnProfile = user._id === currentUser._id;

  return (
    <div className="profile-page">
      <section className="profile-header">
        <div className="container">
          <div className="profile-info">
            <div className="profile-avatar-container">
              <img
                src={user.avatar || `https://ui-avatars.com/api/?name=${user.name}`}
                alt={user.name}
                className="profile-avatar"
              />
            </div>
            <div className="profile-details">
              <h1 className="profile-name">{user.name}</h1>
              <p className="profile-title">{user.bio || 'No bio yet'}</p>
              <div className="profile-meta">
                {user.location && (
                  <div className="profile-meta-item">📍 {user.location}</div>
                )}
                {user.university && (
                  <div className="profile-meta-item">🎓 {user.university}</div>
                )}
              </div>
            </div>
            {isOwnProfile && (
              <div className="profile-actions">
                <button className="btn btn-primary">Edit Profile</button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="profile-tabs">
        <div className="container">
          <div className="tab-header">
            <button
              className={`tab-btn ${activeTab === 'about' ? 'active' : ''}`}
              onClick={() => setActiveTab('about')}
            >
              About
            </button>
            <button
              className={`tab-btn ${activeTab === 'projects' ? 'active' : ''}`}
              onClick={() => setActiveTab('projects')}
            >
              Projects
            </button>
            <button
              className={`tab-btn ${activeTab === 'network' ? 'active' : ''}`}
              onClick={() => setActiveTab('network')}
            >
              Network
            </button>
          </div>

          <div className="tab-content">
            {activeTab === 'about' && <AboutTab user={user} />}
            {activeTab === 'projects' && <ProjectsTab userId={user._id} />}
            {activeTab === 'network' && <NetworkTab userId={user._id} />}
          </div>
        </div>
      </section>
    </div>
  );
};

const AboutTab = ({ user }) => {
  return (
    <div className="profile-about">
      <div className="profile-card">
        <h3>About</h3>
        <p>{user.bio || 'No bio available'}</p>
      </div>

      {user.skills && user.skills.length > 0 && (
        <div className="profile-card">
          <h3>Skills</h3>
          <div className="skills-tags">
            {user.skills.map((skill, index) => (
              <span key={index} className="skill-tag">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {user.interests && user.interests.length > 0 && (
        <div className="profile-card">
          <h3>Interests</h3>
          <div className="skills-tags">
            {user.interests.map((interest, index) => (
              <span key={index} className="skill-tag">
                {interest}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const ProjectsTab = ({ userId }) => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, [userId]);

  const loadProjects = async () => {
    try {
      const response = await api.get('/projects');
      const userProjects = response.data.filter(
        (p) => p.createdBy._id === userId || p.currentMembers?.some((m) => m._id === userId)
      );
      setProjects(userProjects);
    } catch (error) {
      console.error('Error loading projects:', error);
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading projects...</div>;
  }

  return (
    <div>
      <h2>Projects</h2>
      {projects.length === 0 ? (
        <p>No projects yet.</p>
      ) : (
        <div className="projects-grid">
          {projects.map((project) => (
            <div key={project._id} className="project-card">
              <h3>{project.title}</h3>
              <p>{project.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const NetworkTab = ({ userId }) => {
  return (
    <div>
      <h2>Network</h2>
      <p>Network connections will be displayed here.</p>
    </div>
  );
};

export default Profile;
