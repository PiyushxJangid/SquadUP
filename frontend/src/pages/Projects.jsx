import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const Projects = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    loadProjects();
  }, [search, category, isAuthenticated]);

  const loadProjects = async () => {
    try {
      setLoading(true);
      setError('');
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (category !== 'all') params.append('category', category);
      
      const response = await api.get(`/projects?${params}`);
      setProjects(response.data || []);
    } catch (error) {
      console.error('Error loading projects:', error);
      setError('Failed to load projects. Please try again.');
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['all', 'web', 'mobile', 'design', 'data', 'ai', 'game', 'other'];

  return (
    <div className="projects-page">
      <section className="page-header">
        <div className="container">
          <h1>Explore Projects</h1>
          <p>Find the perfect project to join or create your own</p>
        </div>
      </section>

      <section className="projects-controls">
        <div className="container">
          <div className="controls-grid">
            <div className="search-filter-row">
              <div className="search-box">
                <input
                  type="text"
                  placeholder="Search projects..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="filter-categories">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    className={`filter-btn ${category === cat ? 'active' : ''}`}
                    onClick={() => setCategory(cat)}
                  >
                    {cat === 'all' ? 'All Projects' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div className="new-project">
              <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                + New Project
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="projects-section">
        <div className="container">
          {error && (
            <div style={{ background: '#fee', color: '#c33', padding: '1rem', borderRadius: '4px', marginBottom: '1rem' }}>
              {error}
            </div>
          )}
          {loading ? (
            <div className="loading-state">Loading projects...</div>
          ) : projects.length === 0 ? (
            <div className="empty-state">No projects found matching your criteria.</div>
          ) : (
            <div className="projects-grid">
              {projects.map((project) => (
                <ProjectCard 
                  key={project._id} 
                  project={project} 
                  onViewDetails={(project) => {
                    setSelectedProject(project);
                    setShowDetailModal(true);
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {showModal && (
        <NewProjectModal onClose={() => setShowModal(false)} onSuccess={loadProjects} />
      )}

      {showDetailModal && selectedProject && (
        <ProjectDetailModal 
          project={selectedProject}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedProject(null);
          }}
          onApplySuccess={loadProjects}
        />
      )}
    </div>
  );
};

const ProjectCard = ({ project, onViewDetails }) => {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="project-card">
      <div className="project-card-header">
        <div className="project-card-header-top">
          <div className="project-tag">Project</div>
          <div className="project-deadline">Due: {formatDate(project.deadline)}</div>
        </div>
        <h3 className="project-card-title">{project.title}</h3>
      </div>
      <div className="project-card-body">
        <p className="project-description">{project.description}</p>
        <div className="project-skills">
          {project.requiredSkills?.map((skill, index) => (
            <span key={index} className="skill-tag">
              {skill}
            </span>
          ))}
        </div>
        <div className="project-meta">
          <div className="project-meta-item">
            Team size: {project.teamSize}
          </div>
          <div className="project-meta-item">
            Status: {project.status}
          </div>
        </div>
      </div>
      <div className="project-card-footer">
        <div className="project-footer-content">
          <div className="project-creator">
            <span>{project.createdBy?.name || 'Unknown'}</span>
          </div>
          <button 
            className="btn btn-outline" 
            onClick={() => onViewDetails(project)}
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  );
};

const NewProjectModal = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    teamSize: 1,
    deadline: '',
    requiredSkills: [],
    commitmentLevel: 'medium'
  });
  const [skillInput, setSkillInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/projects', formData);
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error creating project:', error);
      setError(error.response?.data?.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  const addSkill = () => {
    if (skillInput.trim() && !formData.requiredSkills.includes(skillInput.trim())) {
      setFormData({
        ...formData,
        requiredSkills: [...formData.requiredSkills, skillInput.trim()]
      });
      setSkillInput('');
    }
  };

  const removeSkill = (skill) => {
    setFormData({
      ...formData,
      requiredSkills: formData.requiredSkills.filter((s) => s !== skill)
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create New Project</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        {error && (
          <div style={{ background: '#fee', color: '#c33', padding: '0.75rem', borderRadius: '4px', margin: '1rem' }}>
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Project Title*</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Description*</label>
            <textarea
              required
              rows="4"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Category*</label>
            <select
              required
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              <option value="">Select a category</option>
              <option value="web">Web Development</option>
              <option value="mobile">Mobile App Development</option>
              <option value="design">UI/UX Design</option>
              <option value="data">Data Science</option>
              <option value="ai">AI/Machine Learning</option>
              <option value="game">Game Development</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="form-group">
            <label>Required Skills*</label>
            <div className="skills-input-container">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                placeholder="Add skills"
              />
              <button type="button" onClick={addSkill}>Add</button>
            </div>
            <div className="skills-tags">
              {formData.requiredSkills.map((skill, index) => (
                <span key={index} className="skill-tag">
                  {skill}
                  <button type="button" onClick={() => removeSkill(skill)}>×</button>
                </span>
              ))}
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Team Size*</label>
              <input
                type="number"
                min="1"
                required
                value={formData.teamSize}
                onChange={(e) => setFormData({ ...formData, teamSize: parseInt(e.target.value) })}
              />
            </div>
            <div className="form-group">
              <label>Deadline*</label>
              <input
                type="date"
                required
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Creating...' : 'Create Project'}
          </button>
        </form>
      </div>
    </div>
  );
};

const ProjectDetailModal = ({ project, onClose, onApplySuccess }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [applicationStatus, setApplicationStatus] = useState(null);
  const [projectData, setProjectData] = useState(project);

  useEffect(() => {
    loadProjectDetails();
    checkApplicationStatus();
  }, [project._id]);

  const loadProjectDetails = async () => {
    try {
      const response = await api.get(`/projects/${project._id}`);
      setProjectData(response.data);
    } catch (error) {
      console.error('Error loading project details:', error);
    }
  };

  const checkApplicationStatus = async () => {
    try {
      const response = await api.get(`/projects/${project._id}`);
      const projectData = response.data;
      
      // Check if user is already a member
      const isMember = projectData.currentMembers?.some(
        (member) => member._id === user._id || member === user._id
      );
      
      if (isMember) {
        setApplicationStatus('member');
        return;
      }

      // Check if user has applied
      if (projectData.applications && projectData.applications.length > 0) {
        // We need to check applications - this would require a separate endpoint
        // For now, we'll check on apply
        setApplicationStatus(null);
      }
    } catch (error) {
      console.error('Error checking application status:', error);
    }
  };

  const handleApply = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await api.post(`/projects/${project._id}/apply`, {
        message: `I'm interested in joining this project!`
      });
      setSuccess('Application submitted successfully!');
      setApplicationStatus('applied');
      onApplySuccess();
    } catch (error) {
      console.error('Error applying to project:', error);
      const errorMsg = error.response?.data?.message || 'Failed to apply to project';
      setError(errorMsg);
      
      if (errorMsg.includes('already applied') || errorMsg.includes('already a member')) {
        setApplicationStatus('applied');
      }
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const isOwner = projectData.createdBy?._id === user._id || projectData.createdBy === user._id;
  const isMember = projectData.currentMembers?.some(
    (member) => member._id === user._id || member === user._id
  );
  const canApply = !isOwner && !isMember && applicationStatus !== 'applied';

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{projectData.title}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          {error && (
            <div style={{ background: '#fee', color: '#c33', padding: '0.75rem', borderRadius: '4px', marginBottom: '1rem' }}>
              {error}
            </div>
          )}
          
          {success && (
            <div style={{ background: '#efe', color: '#3c3', padding: '0.75rem', borderRadius: '4px', marginBottom: '1rem' }}>
              {success}
            </div>
          )}

          <div className="project-detail-content">
            <div className="project-detail-header">
              <div className="project-creator-info">
                <img
                  src={projectData.createdBy?.avatar || `https://ui-avatars.com/api/?name=${projectData.createdBy?.name}`}
                  alt={projectData.createdBy?.name}
                  className="creator-avatar"
                />
                <div>
                  <div className="creator-name">{projectData.createdBy?.name || 'Unknown'}</div>
                  <div className="project-posted-date">
                    Posted {formatDate(projectData.createdAt)}
                  </div>
                </div>
              </div>
              <div className="project-detail-category">
                {projectData.category?.charAt(0).toUpperCase() + projectData.category?.slice(1)}
              </div>
            </div>

            <div className="project-detail-description">
              <h3>Description</h3>
              <p>{projectData.description}</p>
            </div>

            {projectData.requiredSkills && projectData.requiredSkills.length > 0 && (
              <div className="project-detail-description">
                <h3>Required Skills</h3>
                <div className="detail-skills">
                  {projectData.requiredSkills.map((skill, index) => (
                    <span key={index} className="skill-tag">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="project-detail-grid">
              <div className="project-detail-col">
                <div className="project-detail-info">
                  <div className="info-item">
                    <div>
                      <h4>Team Size</h4>
                      <p>{projectData.currentMembers?.length || 0} / {projectData.teamSize} members</p>
                    </div>
                  </div>
                  <div className="info-item">
                    <div>
                      <h4>Status</h4>
                      <p>{projectData.status || 'open'}</p>
                    </div>
                  </div>
                  <div className="info-item">
                    <div>
                      <h4>Deadline</h4>
                      <p>{formatDate(projectData.deadline)}</p>
                    </div>
                  </div>
                  {projectData.commitmentLevel && (
                    <div className="info-item">
                      <div>
                        <h4>Commitment Level</h4>
                        <p>{projectData.commitmentLevel}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {projectData.currentMembers && projectData.currentMembers.length > 0 && (
              <div className="project-detail-description">
                <h3>Team Members</h3>
                <div className="team-members-list" style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '1rem' }}>
                  {projectData.currentMembers.map((member) => (
                    <div key={member._id || member} className="team-member-card" style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.5rem',
                      background: '#f5f5f5',
                      borderRadius: '8px'
                    }}>
                      <img
                        src={member.avatar || `https://ui-avatars.com/api/?name=${member.name}`}
                        alt={member.name}
                        style={{ width: '32px', height: '32px', borderRadius: '50%' }}
                      />
                      <span style={{ fontSize: '0.875rem' }}>{member.name || member}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="project-detail-actions">
              {isOwner ? (
                <button className="btn btn-outline btn-lg" disabled>
                  Your Project
                </button>
              ) : isMember ? (
                <button className="btn btn-outline btn-lg" disabled>
                  You're a Member
                </button>
              ) : applicationStatus === 'applied' ? (
                <button className="btn btn-outline btn-lg" disabled>
                  Application Submitted
                </button>
              ) : (
                <button 
                  className="btn btn-primary btn-lg" 
                  onClick={handleApply}
                  disabled={loading || !canApply}
                >
                  {loading ? 'Applying...' : 'Apply to Join'}
                </button>
              )}
              <button 
                className="btn btn-outline btn-lg"
                onClick={() => {
                  // Navigate to messages with project creator
                  window.location.href = `/messages`;
                }}
              >
                Contact Creator
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Projects;
