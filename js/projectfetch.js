// Function to fetch projects from the API
async function fetchProjectsFromAPI() {
    try {
      const response = await fetch('http://localhost:5000/api/projects');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching projects:', error);
      // Return mock data if API fails
      return projects;
    }
  }
  
  // Sample projects data (you can replace this with your actual data)
  let projects = [
      {
          id: 1,
          title: 'AI-Powered Study Assistant',
          description: 'Building an AI assistant that helps students organize study materials and create personalized study plans.',
          skills: ['Python', 'Machine Learning', 'NLP'],
          deadline: 'May 15, 2023',
          teamSize: 4,
          currentTeamSize: 2,
          progress: 25,
          status: 'In Progress',
          createdDate: 'Feb 10, 2023',
          createdBy: {
              id: 'user1',
              name: 'Alex Kim',
              avatar: 'https://randomuser.me/api/portraits/men/4.jpg',
              university: 'Stanford University'
          }
      },
      {
          id: 2,
          title: 'Campus Navigation App',
          description: 'A mobile app to help students navigate campus buildings, find classrooms, and locate amenities.',
          skills: ['React Native', 'UX Design', 'Backend'],
          deadline: 'April 22, 2023',
          teamSize: 3,
          currentTeamSize: 3,
          progress: 40,
          status: 'In Progress',
          createdDate: 'Feb 15, 2023',
          createdBy: {
              id: 'user2',
              name: 'Jamie Scott',
              avatar: 'https://randomuser.me/api/portraits/women/5.jpg',
              university: 'Stanford University'
          }
      },
      {
          id: 3,
          title: 'Sustainable Energy Dashboard',
          description: 'Creating a real-time dashboard to monitor campus energy usage and suggest conservation methods.',
          skills: ['Data Viz', 'JavaScript', 'Solar Tech'],
          deadline: 'June 10, 2023',
          teamSize: 5,
          currentTeamSize: 2,
          progress: 15,
          status: 'Just Started',
          createdDate: 'Mar 1, 2023',
          createdBy: {
              id: 'user3',
              name: 'Taylor Morgan',
              avatar: 'https://randomuser.me/api/portraits/men/6.jpg',
              university: 'UC Berkeley'
          }
      }
  ];
  
  // Function to load projects into the grid
  function loadProjects(projects) {
      const projectsGrid = document.getElementById('projects-grid');
      if (!projectsGrid) return;
  
      projectsGrid.innerHTML = ''; // Clear existing projects
  
      projects.forEach(project => {
          const projectCard = document.createElement('div');
          projectCard.className = 'project-card';
          projectCard.innerHTML = `
              <img src="https://via.placeholder.com/150" alt="${project.title}">
              <h3>${project.title}</h3>
              <p>${project.description}</p>
              <div class="skills">${project.skills.map(skill => `<span>${skill}</span>`).join('')}</div>
              <p>Deadline: ${project.deadline}</p>
              <p>Team Size: ${project.teamSize}</p>
              <p>Status: ${project.status}</p>
              <a href="#">Learn More</a>
          `;
          projectsGrid.appendChild(projectCard);
      });
  }
  
  // Function to filter projects by skill
  function filterProjects(skill) {
      const filteredProjects = projects.filter(project => project.skills.includes(skill));
      loadProjects(filteredProjects);
  }
  
  // Function to sort projects by date
  function sortProjectsByDate() {
      const sortedProjects = [...projects].sort((a, b) => new Date(b.createdDate) - new Date(a.createdDate));
      loadProjects(sortedProjects);
  }
  
  // Function to search projects by title or description
  function searchProjects(searchTerm) {
      const searchedProjects = projects.filter(project =>
          project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          project.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
      loadProjects(searchedProjects);
  }
  
  // Event listener for DOMContentLoaded to initialize the page
  document.addEventListener("DOMContentLoaded", async function() {
      // Projects page initialization
      const projectsGrid = document.getElementById('projects-grid');
      const filterSelect = document.getElementById('filter-select');
      const sortButton = document.getElementById('sort-button');
      const searchInput = document.getElementById('search-input');
  
      // New project form modal
      const newProjectModal = document.getElementById('newProjectModal');
      const newProjectForm = document.getElementById('newProjectForm');
      const openModalBtn = document.getElementById('openModalBtn');
      const closeModalBtn = document.querySelector('#newProjectModal .close');
  
      // Modal open and close functionality
      if (openModalBtn && newProjectModal && closeModalBtn) {
          openModalBtn.addEventListener('click', () => {
              newProjectModal.style.display = 'block';
          });
  
          closeModalBtn.addEventListener('click', () => {
              newProjectModal.style.display = 'none';
          });
  
          window.addEventListener('click', (event) => {
              if (event.target == newProjectModal) {
                  newProjectModal.style.display = 'none';
              }
          });
      }
    
    // If we're on the projects page or dashboard
    if (projectsGrid) {
      // Load projects from API
      try {
        const apiProjects = await fetchProjectsFromAPI();
        // If successful, replace our mock projects
        if (apiProjects && apiProjects.length > 0) {
          projects.splice(0, projects.length, ...apiProjects);
        }
      } catch (error) {
        console.error('Error loading projects from API:', error);
        // Continue with mock data
      }
      
      // Load all projects initially
      loadProjects(projects);
      
          // Filter projects by category
          if (filterSelect) {
              filterSelect.addEventListener('change', (e) => {
                  const selectedSkill = e.target.value;
                  if (selectedSkill === 'all') {
                      loadProjects(projects);
                  } else {
                      filterProjects(selectedSkill);
                  }
              });
          }
  
          // Sort projects by date
          if (sortButton) {
              sortButton.addEventListener('click', () => {
                  sortProjectsByDate();
              });
          }
  
          // Search projects
          if (searchInput) {
              searchInput.addEventListener('input', (e) => {
                  const searchTerm = e.target.value;
                  searchProjects(searchTerm);
              });
          }
    }
    
      // Form submission handler
      if (newProjectForm) {
          newProjectForm.addEventListener('submit', async function(e) {
              e.preventDefault();
  
              const title = document.getElementById('projectTitle').value;
              const description = document.getElementById('projectDescription').value;
              const skills = document.getElementById('projectSkills').value.split(',').map(skill => skill.trim());
              const deadline = document.getElementById('projectDeadline').value;
              const teamSize = parseInt(document.getElementById('projectTeamSize').value);
  
              // Create new project object
              const newProject = {
                  title: title,
                  description: description,
                  skills: skills,
                  deadline: deadline,
                  teamSize: teamSize,
                  currentTeamSize: 1,
                  progress: 0,
                  status: 'Just Started',
                  createdDate: new Date().toLocaleDateString(),
                  createdBy: {
                      id: 'user4',
                      name: 'New User',
                      avatar: 'https://randomuser.me/api/portraits/men/7.jpg',
                      university: 'Some University'
                  }
              };
      
          // Try to create project via API
          const createdProject = await createProjectViaAPI(newProject);
          
          if (createdProject) {
            // Use the returned project from API
            projects.unshift(createdProject);
          } else {
            // Fallback to local data if API fails
            projects.unshift(newProject);
          }
  
              loadProjects(projects);
  
              // Reset form fields
              newProjectForm.reset();
  
              // Close the modal
              newProjectModal.style.display = 'none';
          });
      }
  });
  
  // Function to create a new project via API
  async function createProjectViaAPI(projectData) {
    try {
      const response = await fetch('http://localhost:5000/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(projectData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error creating project:', error);
      return null;
    }
  }
  
  // Update the form submission handler to use the API
  if (newProjectForm) {
    newProjectForm.addEventListener('submit', async function(e) {
      e.preventDefault();
      
      const title = document.getElementById('projectTitle').value;
      const description = document.getElementById('projectDescription').value;
      const skills = document.getElementById('projectSkills').value.split(',').map(skill => skill.trim());
      const deadline = document.getElementById('projectDeadline').value;
      const teamSize = parseInt(document.getElementById('projectTeamSize').value);
      
      // Create new project object
      const newProject = {
        title: title,
        description: description,
        skills: skills,
        deadline: deadline,
        teamSize: teamSize,
        currentTeamSize: 1,
        progress: 0,
        status: 'Just Started',
        createdDate: new Date().toLocaleDateString(),
        createdBy: {
          id: 'user4',
          name: 'New User',
          avatar: 'https://randomuser.me/api/portraits/men/7.jpg',
          university: 'Some University'
        }
      };
      
      // Try to create project via API
      const createdProject = await createProjectViaAPI(newProject);
      
      if (createdProject) {
        // Use the returned project from API
        projects.unshift(createdProject);
      } else {
        // Fallback to local data if API fails
        projects.unshift(newProject);
      }
      
      // Reload projects
      loadProjects(projects);
      
          // Reset form fields
          newProjectForm.reset();
  
          // Close the modal
          newProjectModal.style.display = 'none';
    });
  }