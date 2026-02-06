// Document ready function
document.addEventListener("DOMContentLoaded", function() {
    // Initialize mobile menu
    const menuToggle = document.getElementById('navbar-toggle');
    const menu = document.querySelector('.navbar-menu');

    if (menuToggle && menu) {
        menuToggle.addEventListener('click', function() {
            menu.classList.toggle('active');
        });
    }

    // Newsletter form submission
    const newsletterForm = document.getElementById('newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const emailInput = this.querySelector('input[type="email"]');
            if (emailInput && emailInput.value) {
                alert('Thank you for subscribing to our newsletter!');
                emailInput.value = '';
            } else {
                alert('Please enter a valid email address.');
            }
        });
    }

    // Load testimonials if on homepage
    if (document.querySelector('.testimonials-slider')) {
        loadTestimonials();
    }

    // Load featured projects if on homepage
    const featuredProjects = document.getElementById('featured-projects');
    if (featuredProjects) {
        loadFeaturedProjects();
    }

    // Initialize Feather icons
    if (typeof feather !== 'undefined') {
        feather.replace();
    }
});

// Function to load testimonials
function loadTestimonials() {
    const testimonials = [
        {
            text: "SquadUp transformed how I collaborate with developers. I found the perfect team for my startup's MVP, and we're now preparing for our first funding round!",
            name: "Sarah Johnson",
            role: "Founder & CEO",
            image: "https://randomuser.me/api/portraits/women/45.jpg"
        },
        {
            text: "As a freelance developer, finding consistent projects was challenging. Through SquadUp, I've connected with amazing teams and worked on projects that have significantly improved my portfolio.",
            name: "Michael Chen",
            role: "Full-Stack Developer",
            image: "https://randomuser.me/api/portraits/men/32.jpg"
        },
        {
            text: "The quality of talent on SquadUp is impressive. We assembled a diverse team that brought fresh perspectives to our project, resulting in an innovative solution that exceeded our expectations.",
            name: "Jessica Williams",
            role: "Product Manager",
            image: "https://randomuser.me/api/portraits/women/65.jpg"
        }
    ];

    const testimonialsSlider = document.getElementById('testimonials-slider');
    
    testimonials.forEach(testimonial => {
        const testimonialCard = document.createElement('div');
        testimonialCard.className = 'testimonial-card';
        
        testimonialCard.innerHTML = `
            <div class="testimonial-text">
                ${testimonial.text}
            </div>
            <div class="testimonial-author">
                <img src="${testimonial.image}" alt="${testimonial.name}">
                <h4 class="testimonial-name">${testimonial.name}</h4>
                <p class="testimonial-role">${testimonial.role}</p>
            </div>
        `;
        
        testimonialsSlider.appendChild(testimonialCard);
    });
}

// Function to load featured projects
function loadFeaturedProjects() {
    // We'll use a subset of projects from the projects data
    const featuredProjects = projects.slice(0, 3);
    
    const projectsGrid = document.getElementById('featured-projects');
    
    featuredProjects.forEach(project => {
        const projectCard = createProjectCard(project);
        projectsGrid.appendChild(projectCard);
    });
}
