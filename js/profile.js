// Profile page functionality
document.addEventListener("DOMContentLoaded", function() {
    // Tab switching functionality already handled in projects.js
    
    // Handle edit profile button
    const editProfileBtn = document.querySelector('.profile-actions .btn-primary');
    if (editProfileBtn) {
        editProfileBtn.addEventListener('click', function() {
            alert('Edit profile functionality will be implemented here.');
        });
    }
    
    // Populate projects tab dynamically if not already done in HTML
    // Projects are loaded in the inline script in profile.html
    
    // Sample data for user activity (could be expanded later)
    const userActivity = [
        {
            type: 'project_create',
            project: 'AI Study Assistant',
            date: '2023-10-15'
        },
        {
            type: 'connection',
            user: 'Emily Chen',
            date: '2023-10-12'
        },
        {
            type: 'project_join',
            project: 'Campus Navigation App',
            date: '2023-10-05'
        }
    ];
    
    // Function to format dates
    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric' 
        });
    }
});
