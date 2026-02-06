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
        category: "mobile",
        specialization: "Mobile App Development",
        requirements: "Experience with e-commerce platforms, knowledge of payment gateways, and a portfolio showing previous mobile app development work.",
        commitment: "medium",
        createdDate: "2023-10-05"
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
        category: "web",
        specialization: "Web Development",
        requirements: "Strong portfolio of web design work, experience with modern CSS frameworks, and knowledge of performance optimization techniques.",
        commitment: "low",
        createdDate: "2023-10-12"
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
        category: "data",
        specialization: "Data Science",
        requirements: "Experience with data visualization libraries, statistical analysis, and creating interactive dashboards. Knowledge of Python data processing is essential.",
        commitment: "medium",
        createdDate: "2023-09-28"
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
        category: "data",
        specialization: "Data Science",
        requirements: "Familiarity with social media APIs, experience with data visualization, and knowledge of social media metrics and KPIs.",
        commitment: "medium",
        createdDate: "2023-10-08"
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
        category: "mobile",
        specialization: "Mobile App Development",
        requirements: "Experience with health and fitness app development, knowledge of health tracking APIs, and understanding of UX principles for fitness applications.",
        commitment: "high",
        createdDate: "2023-09-15"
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
        category: "design",
        specialization: "UI/UX Design",
        requirements: "Strong portfolio of SaaS design work, experience with user research and testing, and the ability to create high-fidelity prototypes.",
        commitment: "medium",
        createdDate: "2023-10-01"
    },
    {
        id: 7,
        title: "AI-Powered Study Assistant",
        description: "Building an AI assistant that helps students organize study materials and create personalized study plans based on their learning style and goals.",
        skills: ["Python", "Machine Learning", "NLP", "React"],
        deadline: "2024-01-25",
        teamSize: 4,
        createdBy: {
            name: "Richard Lee",
            avatar: "https://randomuser.me/api/portraits/men/7.jpg"
        },
        category: "ai",
        specialization: "AI/Machine Learning",
        requirements: "Experience with NLP and conversational AI, understanding of educational psychology, and ability to develop user-friendly interfaces for educational tools.",
        commitment: "high",
        createdDate: "2023-09-22"
    },
    {
        id: 8,
        title: "Sustainable Energy Dashboard",
        description: "Creating a real-time dashboard to monitor campus energy usage and suggest conservation methods using IoT sensors and data analytics.",
        skills: ["IoT", "Data Visualization", "JavaScript", "Python"],
        deadline: "2024-02-15",
        teamSize: 5,
        createdBy: {
            name: "Taylor Morgan",
            avatar: "https://randomuser.me/api/portraits/men/8.jpg"
        },
        category: "data",
        specialization: "Data Science",
        requirements: "Knowledge of IoT systems, experience with real-time data processing, and interest in sustainable technology and energy conservation.",
        commitment: "medium",
        createdDate: "2023-10-10"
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
    const detailModal = document.getElementById('project-detail-modal');
    const modalClose = document.getElementById('modal-close');
    const detailClose = document.getElementById('detail-close');
    const newProjectForm = document.getElementById('new-project-form');
    const skillsInput = document.getElementById('project-skills');
    const addSkillBtn = document.getElementById('add-skill-btn');
    const skillsTags = document.getElementById('skills-tags');
    
    // If we're on the projects page or dashboard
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
        
        // Close detail modal
        if (detailClose && detailModal) {
            detailClose.addEventListener('click', function() {
                detailModal.classList.remove('active');
            });
            
            // Close detail modal when clicking outside
            window.addEventListener('click', function(e) {
                if (e.target === detailModal) {
                    detailModal.classList.remove('active');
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
                const specializationInput = document.getElementById('project-specialization');
                const requirementsInput = document.getElementById('project-requirements');
                const commitmentInput = document.getElementById('commitment-level');
                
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
                    category: specializationInput.value,
                    specialization: specializationInput.options[specializationInput.selectedIndex].text,
                    requirements: requirementsInput.value || "No specific requirements provided.",
                    commitment: commitmentInput.value,
                    createdDate: new Date().toISOString().split('T')[0]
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
    
    // If we're on the dashboard page, also load dashboard projects
    const dashboardProjects = document.getElementById('dashboard-projects');
    if (dashboardProjects) {
        // Take only 2 projects for the dashboard
        const userProjects = projects.slice(0, 2);
        userProjects.forEach(project => {
            project.createdBy = {
                name: "Jordan Taylor",
                avatar: "https://randomuser.me/api/portraits/men/32.jpg"
            };
            const projectCard = createProjectCard(project);
            dashboardProjects.appendChild(projectCard);
        });
    }
    
    // Initialize tabs on dashboard and profile pages
    const tabButtons = document.querySelectorAll('.tab-btn');
    if (tabButtons.length > 0) {
        tabButtons.forEach(button => {
            button.addEventListener('click', function() {
                const tabName = this.getAttribute('data-tab');
                const tabContents = document.querySelectorAll('.tab-content');
                
                // Remove active class from all buttons and contents
                tabButtons.forEach(btn => btn.classList.remove('active'));
                tabContents.forEach(content => content.classList.remove('active'));
                
                // Add active class to clicked button and corresponding content
                this.classList.add('active');
                document.getElementById(`${tabName}-tab`).classList.add('active');
            });
        });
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
    card.setAttribute('data-project-id', project.id);
    
    // Format date
    const deadlineDate = new Date(project.deadline);
    const formattedDate = deadlineDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    
    card.innerHTML = `
        <div class="project-card-header">
            <div class="project-card-header-top">
                <div class="project-tag">${project.specialization || project.category}</div>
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
                <button class="btn btn-outline view-details-btn">View Details</button>
            </div>
        </div>
    `;
    
    // Initialize Feather icons within the card
    setTimeout(() => {
        if (typeof feather !== 'undefined') {
            feather.replace(card.querySelectorAll('[data-feather]'));
        }
    }, 0);
    
    // Add event listener to view details button
    setTimeout(() => {
        const detailBtn = card.querySelector('.view-details-btn');
        if (detailBtn) {
            detailBtn.addEventListener('click', () => {
                openProjectDetails(project);
            });
        }
    }, 0);
    
    return card;
}

// Function to open project details
function openProjectDetails(project) {
    const detailModal = document.getElementById('project-detail-modal');
    if (!detailModal) return;
    
    // Format date
    const deadlineDate = new Date(project.deadline);
    const formattedDeadline = deadlineDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    
    const createdDate = new Date(project.createdDate);
    const formattedCreatedDate = createdDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    
    // Set the content
    document.getElementById('detail-title').textContent = project.title;
    document.getElementById('detail-creator-avatar').src = project.createdBy.avatar;
    document.getElementById('detail-creator-name').textContent = project.createdBy.name;
    document.getElementById('detail-created-date').textContent = formattedCreatedDate;
    document.getElementById('detail-category').textContent = project.specialization || project.category;
    document.getElementById('detail-description').textContent = project.description;
    
    // Skills
    const skillsContainer = document.getElementById('detail-skills');
    skillsContainer.innerHTML = '';
    project.skills.forEach(skill => {
        const skillTag = document.createElement('span');
        skillTag.className = 'skill-tag';
        skillTag.textContent = skill;
        skillsContainer.appendChild(skillTag);
    });
    
    // Other details
    document.getElementById('detail-requirements').textContent = project.requirements || "No specific requirements provided.";
    document.getElementById('detail-team-size').textContent = project.teamSize;
    document.getElementById('detail-deadline').textContent = formattedDeadline;
    
    let commitmentText = "Medium (5-10 hours/week)";
    if (project.commitment === "low") {
        commitmentText = "Low (0-5 hours/week)";
    } else if (project.commitment === "high") {
        commitmentText = "High (10+ hours/week)";
    }
    document.getElementById('detail-commitment').textContent = commitmentText;
    document.getElementById('detail-specialization').textContent = project.specialization || project.category;
    
    // Show the modal
    detailModal.classList.add('active');
    
    // Initialize Feather icons within the modal
    if (typeof feather !== 'undefined') {
        feather.replace(detailModal.querySelectorAll('[data-feather]'));
    }
}
