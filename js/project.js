// Sample projects data
const projects = [
    {
        id: 1,
        title: "E-commerce Mobile App",
        description: "Building a cross-platform e-commerce application with React Native and a Node.js backend. Looking for developers with experience in mobile development and payment gateway integration.",
        skills: ["React Native", "Node.js", "MongoDB", "Payment Integration"],
        deadline: "2023-12-15",
        teamSize: 4,
        createdBy: {
            name: "Alex Thompson",
            avatar: "https://randomuser.me/api/portraits/men/1.jpg"
        },
        category: "mobile"
    },
    {
        id: 2,
        title: "Portfolio Website Redesign",
        description: "Seeking a UI/UX designer and front-end developer to help redesign my personal portfolio website with a modern, minimalist approach. Focus on responsive design and performance optimization.",
        skills: ["UI/UX Design", "HTML/CSS", "JavaScript", "Responsive Design"],
        deadline: "2023-11-20",
        teamSize: 2,
        createdBy: {
            name: "Emma Wilson",
            avatar: "https://randomuser.me/api/portraits/women/2.jpg"
        },
        category: "web"
    },
    {
        id: 3,
        title: "Data Visualization Dashboard",
        description: "Creating an interactive dashboard for visualizing complex datasets. Need expertise in data visualization libraries and backend integration with Python.",
        skills: ["D3.js", "React", "Python", "Data Analysis"],
        deadline: "2023-12-30",
        teamSize: 3,
        createdBy: {
            name: "Marcus Johnson",
            avatar: "https://randomuser.me/api/portraits/men/3.jpg"
        },
        category: "data"
    },
    {
        id: 4,
        title: "Social Media Analytics Tool",
        description: "Developing a tool to analyze social media engagement and provide actionable insights. Looking for developers with experience in API integration and data analysis.",
        skills: ["API Integration", "JavaScript", "Data Analysis", "Front-end Development"],
        deadline: "2024-01-15",
        teamSize: 3,
        createdBy: {
            name: "Sophia Chen",
            avatar: "https://randomuser.me/api/portraits/women/4.jpg"
        },
        category: "data"
    },
    {
        id: 5,
        title: "Mobile Fitness App",
        description: "Creating a fitness tracking application with workout plans, nutrition tracking, and progress visualizations. Seeking developers with experience in mobile app development and health/fitness applications.",
        skills: ["iOS", "Android", "Swift", "Kotlin", "Health APIs"],
        deadline: "2024-02-01",
        teamSize: 4,
        createdBy: {
            name: "David Miller",
            avatar: "https://randomuser.me/api/portraits/men/5.jpg"
        },
        category: "mobile"
    },
    {
        id: 6,
        title: "UX/UI Redesign for SaaS Platform",
        description: "Comprehensive redesign of an existing SaaS platform to improve user experience, increase engagement, and modernize the visual language.",
        skills: ["UI Design", "UX Research", "Figma", "Prototyping"],
        deadline: "2023-12-10",
        teamSize: 2,
        createdBy: {
            name: "Olivia Parker",
            avatar: "https://randomuser.me/api/portraits/women/6.jpg"
        },
        category: "design"
    }
];

// Initialize project-related features when DOM is loaded
document.addEventListener("DOMContentLoaded", function() {
    // Projects page initialization
    const projectsGrid = document.getElementById('projects-grid');
    const projectSearch = document.getElementById('project-search');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const newProjectBtn = document.getElementById('new-project-btn');
    const modal = document.getElementById('new-project-modal');
    const modalClose = document.getElementById('modal-close');
    const newProjectForm = document.getElementById('new-project-form');
    const skillsInput = document.getElementById('project-skills');
    const addSkillBtn = document.getElementById('add-skill-btn');
    const skillsTags = document.getElementById('skills-tags');
    
    // If we're on the projects page
    if (projectsGrid) {
        // Load all projects initially
        loadProjects(projects);
        
        // Search functionality
        if (projectSearch) {
            projectSearch.addEventListener('input', filterProjects);
        }
        
        // Category filter
        if (filterButtons) {
            filterButtons.forEach(button => {
                button.addEventListener('click', function() {
                    // Remove active class from all buttons
                    filterButtons.forEach(btn => btn.classList.remove('active'));
                    
                    // Add active class to clicked button
                    this.classList.add('active');
                    
                    // Filter projects
                    filterProjects();
                });
            });
        }
        
        // New project modal
        if (newProjectBtn && modal) {
            newProjectBtn.addEventListener('click', function() {
                modal.classList.add('active');
            });
        }
        
        // Close modal
        if (modalClose && modal) {
            modalClose.addEventListener('click', function() {
                modal.classList.remove('active');
            });
            
            // Close modal when clicking outside
            window.addEventListener('click', function(e) {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        }
        
        // Handle skills input
        let currentSkills = [];
        
        if (skillsInput && addSkillBtn && skillsTags) {
            // Add skill on button click
            addSkillBtn.addEventListener('click', function() {
                addSkill();
            });
            
            // Add skill on Enter key
            skillsInput.addEventListener('keydown', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                }
            });
            
            // Add skill function
            function addSkill() {
                const skill = skillsInput.value.trim();
                if (skill && !currentSkills.includes(skill)) {
                    currentSkills.push(skill);
                    renderSkills();
                    skillsInput.value = '';
                }
            }
            
            // Render skills tags
            function renderSkills() {
                skillsTags.innerHTML = '';
                currentSkills.forEach(skill => {
                    const tag = document.createElement('div');
                    tag.className = 'skill-tag';
                    tag.innerHTML = `
                        ${skill}
                        <button type="button" data-skill="${skill}">&times;</button>
                    `;
                    skillsTags.appendChild(tag);
                });
                
                // Add event listeners to remove buttons
                const removeButtons = skillsTags.querySelectorAll('button');
                removeButtons.forEach(button => {
                    button.addEventListener('click', function() {
                        const skillToRemove = this.getAttribute('data-skill');
                        currentSkills = currentSkills.filter(skill => skill !== skillToRemove);
                        renderSkills();
                    });
                });
            }
        }
        
        // Handle form submission
        if (newProjectForm) {
            newProjectForm.addEventListener('submit', function(e) {
                e.preventDefault();
                
                const titleInput = document.getElementById('project-title');
                const descriptionInput = document.getElementById('project-description');
                const teamSizeInput = document.getElementById('team-size');
                const deadlineInput = document.getElementById('deadline');
                
                // Create new project object
                const newProject = {
                    id: projects.length + 1,
                    title: titleInput.value,
                    description: descriptionInput.value,
                    skills: currentSkills,
                    deadline: deadlineInput.value,
                    teamSize: parseInt(teamSizeInput.value),
                    createdBy: {
                        name: "Current User",
                        avatar: "https://randomuser.me/api/portraits/men/32.jpg"
                    },
                    category: "web" // Default category
                };
                
                // Add to projects array
                projects.unshift(newProject);
                
                // Reload projects
                loadProjects(projects);
                
                // Reset form
                newProjectForm.reset();
                currentSkills = [];
                renderSkills();
                
                // Close modal
                modal.classList.remove('active');
                
                // Show success message
                alert('Project created successfully!');
            });
        }
    }
});

// Function to load projects into the grid
function loadProjects(projectsToShow) {
    const projectsGrid = document.getElementById('projects-grid');
    const noProjectsMessage = document.getElementById('no-projects-message');
    
    if (!projectsGrid) return;
    
    // Clear existing projects
    projectsGrid.innerHTML = '';
    
    if (projectsToShow.length === 0) {
        // Show no projects message
        if (noProjectsMessage) {
            noProjectsMessage.classList.remove('hidden');
        }
    } else {
        // Hide no projects message
        if (noProjectsMessage) {
            noProjectsMessage.classList.add('hidden');
        }
        
        // Add projects to grid
        projectsToShow.forEach(project => {
            const projectCard = createProjectCard(project);
            projectsGrid.appendChild(projectCard);
        });
    }
}

// Function to filter projects based on search and category
function filterProjects() {
    const searchQuery = document.getElementById('project-search').value.toLowerCase();
    const activeCategory = document.querySelector('.filter-btn.active').getAttribute('data-category');
    
    // Filter projects based on search query and category
    const filteredProjects = projects.filter(project => {
        // Check if project matches search query
        const matchesSearch = project.title.toLowerCase().includes(searchQuery) || 
                               project.description.toLowerCase().includes(searchQuery) ||
                               project.skills.some(skill => skill.toLowerCase().includes(searchQuery));
        
        // Check if project matches category
        const matchesCategory = activeCategory === 'all' || project.category === activeCategory;
        
        // Return true if both conditions are met
        return matchesSearch && matchesCategory;
    });
    
    // Load filtered projects
    loadProjects(filteredProjects);
}

// Function to create a project card
function createProjectCard(project) {
    const card = document.createElement('div');
    card.className = 'project-card';
    
    // Format date
    const deadlineDate = new Date(project.deadline);
    const formattedDate = deadlineDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    
    card.innerHTML = `
        <div class="project-card-header">
            <div class="project-card-header-top">
                <div class="project-tag">Project</div>
                <div class="project-deadline">
                    <i data-feather="clock"></i>
                    <span>${formattedDate}</span>
                </div>
            </div>
            <h3 class="project-card-title">${project.title}</h3>
        </div>
        
        <div class="project-card-body">
            <p class="project-description">${project.description}</p>
            
            <div class="project-skills">
                ${project.skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
            </div>
            
            <div class="project-meta">
                <div class="project-meta-item">
                    <i data-feather="users"></i>
                    <span>Team size: ${project.teamSize}</span>
                </div>
                <div class="project-meta-item">
                    <i data-feather="calendar"></i>
                    <span>Due: ${formattedDate}</span>
                </div>
            </div>
        </div>
        
        <div class="project-card-footer">
            <div class="project-footer-content">
                <div class="project-creator">
                    <img src="${project.createdBy.avatar}" alt="${project.createdBy.name}">
                    <span>${project.createdBy.name}</span>
                </div>
                <a href="#" class="btn btn-outline">View Details</a>
            </div>
        </div>
    `;
    
    // Initialize Feather icons within the card
    setTimeout(() => {
        if (typeof feather !== 'undefined') {
            feather.replace(card.querySelectorAll('[data-feather]'));
        }
    }, 0);
    
    return card;
}
