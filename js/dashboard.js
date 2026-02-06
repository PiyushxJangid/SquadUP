// Dashboard functionality
document.addEventListener("DOMContentLoaded", function() {
    // Tab switching functionality already handled in projects.js
    
    // Initialize notification dot click events
    const notifications = document.querySelectorAll('.notification');
    if (notifications) {
        notifications.forEach(notification => {
            notification.addEventListener('click', function() {
                this.classList.remove('unread');
            });
        });
    }
    
    // Sample data to simulate dashboard activity
    const recentActivity = [
        {
            type: 'project_join',
            user: 'Emily Chen',
            project: 'Campus Navigation App',
            time: '2 hours ago'
        },
        {
            type: 'message',
            user: 'Marco Rodriguez',
            message: 'I\'ve pushed the changes to the repository.',
            time: 'Yesterday'
        },
        {
            type: 'deadline',
            project: 'AI Study Assistant',
            daysLeft: 3,
            time: '2 days ago'
        }
    ];
    
    // Function to handle tab content loading
    function loadTabContent(tabName) {
        if (tabName === 'recommended') {
            // Content for recommended tab is already in HTML
        } else if (tabName === 'projects') {
            // Projects are loaded in projects.js
        }
    }
    
    // Update stats dynamically
    function updateStats() {
        // Get stat elements
        const projectsCount = document.querySelector('.stat-value[data-stat="projects"]');
        const connectionsCount = document.querySelector('.stat-value[data-stat="connections"]');
        const messagesCount = document.querySelector('.stat-value[data-stat="messages"]');
        const eventsCount = document.querySelector('.stat-value[data-stat="events"]');
        
        // Update stats if elements exist
        if (projectsCount) projectsCount.textContent = '3';
        if (connectionsCount) connectionsCount.textContent = '12';
        if (messagesCount) messagesCount.textContent = '5';
        if (eventsCount) eventsCount.textContent = '2';
    }
    
    // Update events dynamically
    function updateEvents() {
        const eventsContainer = document.querySelector('.dashboard-widget:nth-child(2) .widget-content');
        if (!eventsContainer) return;
        
        // Sample events data
        const upcomingEvents = [
            {
                title: 'Spring Hackathon 2023',
                date: 'April 15-17, 2023',
                location: 'Main Campus, Building C'
            },
            {
                title: 'AI in Education Workshop',
                date: 'April 22, 2023',
                location: 'Virtual Event'
            },
            {
                title: 'Project Demo Day',
                date: 'May 5, 2023',
                location: 'Innovation Center'
            }
        ];
        
        // Events are already in HTML, but we could update them dynamically here
    }
    
    // Initialize quick actions
    function initQuickActions() {
        const quickActions = document.querySelectorAll('.quick-action');
        if (!quickActions) return;
        
        quickActions.forEach(action => {
            action.addEventListener('click', function(e) {
                // Get the action type from the icon
                const iconName = this.querySelector('i').getAttribute('data-feather');
                
                // Handle different actions
                if (iconName === 'plus') {
                    // Creating new project
                    if (window.location.pathname.includes('projects.html')) {
                        // If already on projects page, just open the modal
                        const modal = document.getElementById('new-project-modal');
                        if (modal) modal.classList.add('active');
                    }
                    // Otherwise, the link will take us to the projects page
                }
            });
        });
    }
    
    // Get active tab and load its content
    const activeTab = document.querySelector('.tab-btn.active');
    if (activeTab) {
        const tabName = activeTab.getAttribute('data-tab');
        loadTabContent(tabName);
    }
    
    // Update dashboard data
    updateStats();
    updateEvents();
    initQuickActions();
    
    // Event listeners for tab buttons already handled in projects.js
});