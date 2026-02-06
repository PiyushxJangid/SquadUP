// UI helper functions
document.addEventListener("DOMContentLoaded", function() {
    // Add scroll effect to navbar
    const navbar = document.querySelector('.navbar');
    
    if (navbar) {
        window.addEventListener('scroll', function() {
            if (window.scrollY > 50) {
                navbar.style.boxShadow = 'var(--shadow-md)';
            } else {
                navbar.style.boxShadow = 'var(--shadow-sm)';
            }
        });
    }
    
    // Add click listeners to navbar links for smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href').substring(1);
            
            if (targetId) {
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    e.preventDefault();
                    
                    window.scrollTo({
                        top: targetElement.offsetTop - 70, // Offset for navbar
                        behavior: 'smooth'
                    });
                    
                    // Close mobile menu if open
                    const menu = document.querySelector('.navbar-menu');
                    if (menu.classList.contains('active')) {
                        menu.classList.remove('active');
                    }
                }
            }
        });
    });
    
    // Add animation classes to elements when they come into view
    const animateElements = document.querySelectorAll('.feature-card, .step, .testimonial-card, .project-card');
    
    if (animateElements.length > 0) {
        // Check if element is in viewport
        function isInViewport(element) {
            const rect = element.getBoundingClientRect();
            return (
                rect.top <= (window.innerHeight || document.documentElement.clientHeight) * 0.85 &&
                rect.bottom >= 0
            );
        }
        
        // Add animation class when element is in viewport
        function animateOnScroll() {
            animateElements.forEach(element => {
                if (isInViewport(element) && !element.classList.contains('animate')) {
                    element.classList.add('animate');
                    element.style.opacity = '1';
                    element.style.transform = 'translateY(0)';
                }
            });
        }
        
        // Set initial styles
        animateElements.forEach(element => {
            element.style.opacity = '0';
            element.style.transform = 'translateY(20px)';
            element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        });
        
        // Check on load and scroll
        window.addEventListener('load', animateOnScroll);
        window.addEventListener('scroll', animateOnScroll);
    }
});
