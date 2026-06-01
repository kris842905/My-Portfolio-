/* ==========================================================================
   FUTURISTIC 3D DEVELOPER PORTFOLIO - CORE APPLICATION LOGIC
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize UI Elements
    initNavbar();
    initMobileMenu();
    initSystemTime();
    initContactForm();

    // 2. Load Animations
    initScrollAnimations();
    initCard3DTilt();
});

/* ==========================================================================
   1. NAVBAR & MOB MENU INTERACTIONS
   ========================================================================== */
function initNavbar() {
    const navbar = document.querySelector('.navbar');
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    // Add scroll class to navbar
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Active link switching based on section coordinates
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        if (currentSectionId) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${currentSectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });

    // Smooth navigation clicks
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                // Close mobile menu if active
                const mobileMenu = document.querySelector('.nav-links');
                const menuToggle = document.getElementById('menu-toggle');
                mobileMenu.classList.remove('active');
                menuToggle.classList.remove('active');

                window.scrollTo({
                    top: targetSection.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
}

function initMobileMenu() {
    const menuToggle = document.getElementById('menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            navLinks.classList.toggle('active');
        });
    }
}

/* ==========================================================================
   2. SYSTEM CLOCK
   ========================================================================== */
function initSystemTime() {
    const timeDisplay = document.getElementById('system-time');
    
    function updateClock() {
        const now = new Date();
        const hrs = String(now.getUTCHours()).padStart(2, '0');
        const mins = String(now.getUTCMinutes()).padStart(2, '0');
        const secs = String(now.getUTCSeconds()).padStart(2, '0');
        
        if (timeDisplay) {
            timeDisplay.textContent = `SYS TIME UTC: ${hrs}:${mins}:${secs}`;
        }
    }
    
    updateClock();
    setInterval(updateClock, 1000);
}

/* ==========================================================================
   3. GSAP SCROLL-TRIGGERED ANIMATIONS
   ========================================================================== */
function initScrollAnimations() {
    // 1. Hero Entry Sequence (Runs immediately on load, does not require ScrollTrigger)
    if (typeof gsap !== 'undefined') {
        const heroTimeline = gsap.timeline();
        heroTimeline.from('#hero-badge', { opacity: 0, y: -20, duration: 0.6, ease: 'back.out(1.7)' })
                    .from('#hero-title', { opacity: 0, scale: 0.95, y: 30, duration: 0.8, ease: 'power4.out' }, '-=0.3')
                    .from('#hero-subtitle', { opacity: 0, y: 15, duration: 0.6, ease: 'power3.out' }, '-=0.4')
                    .from('.hero-description', { opacity: 0, y: 15, duration: 0.6, ease: 'power3.out' }, '-=0.4')
                    .from('.hero-buttons', { opacity: 0, y: 20, duration: 0.6, ease: 'power3.out' }, '-=0.3')
                    .from('.navbar', { opacity: 0, y: -30, duration: 0.8, ease: 'power3.out' }, '-=0.6')
                    .from('.social-sidebar', { opacity: 0, x: -30, duration: 0.8, ease: 'power3.out' }, '-=0.6')
                    .from('#scroll-indicator', { opacity: 0, y: 20, duration: 0.6, ease: 'power3.out' }, '-=0.4');
    }

    // 2. Skills Tab Filters setup
    initSkillsFilters();

    // 3. Native Intersection Observer for high-performance scroll transitions
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -50px 0px', // trigger slightly inside viewport
        threshold: 0.1 // 10% visible
    };

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                // Specific trigger for statistics count-up
                if (entry.target.id === 'about') {
                    animateCounters();
                }
                
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe section headers, cards, timeline milestones, and contact panel
    const animElements = document.querySelectorAll('.animate-on-scroll, #about');
    animElements.forEach(el => {
        scrollObserver.observe(el);
    });
}

/* ==========================================================================
   4. STATS ANIMATED COUNTERS
   ========================================================================== */
function animateCounters() {
    const stats = [
        { id: 'stat-problems', target: 400, suffix: '+' },
        { id: 'stat-cgpa', target: 8.4, suffix: '+', step: 0.1 },
        { id: 'stat-projects', target: 5, suffix: '+' },
        { id: 'stat-commits', target: 100, suffix: '+' }
    ];

    stats.forEach(stat => {
        const el = document.getElementById(stat.id);
        if (!el) return;

        let current = 0;
        const duration = 1500; // ms
        const intervalTime = 30; // ms
        const steps = duration / intervalTime;
        const increment = stat.target / steps;

        const timer = setInterval(() => {
            current += increment;
            if (current >= stat.target) {
                current = stat.target;
                clearInterval(timer);
            }
            
            // Format floats or integers correctly
            if (stat.step) {
                el.textContent = current.toFixed(1) + stat.suffix;
            } else {
                el.textContent = Math.floor(current) + stat.suffix;
            }
        }, intervalTime);
    });
}

/* ==========================================================================
   5. SKILLS FILTERING
   ========================================================================== */
function initSkillsFilters() {
    const tabs = document.querySelectorAll('.tab-btn');
    const cards = document.querySelectorAll('.skill-card');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const category = tab.getAttribute('data-tab');

            cards.forEach(card => {
                const cardCat = card.getAttribute('data-category');
                
                if (category === 'all' || cardCat === category) {
                    card.style.display = 'flex';
                    // Trigger dynamic re-appearance GSAP
                    if (typeof gsap !== 'undefined') {
                        gsap.fromTo(card, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'power2.out' });
                    } else {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    }
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
}

/* ==========================================================================
   6. 3D CARD TILT EFFECT (MOUSE PARALLAX)
   ========================================================================== */
function initCard3DTilt() {
    // Disable cards physics engine on touch mobile environments
    if (window.innerWidth <= 768) return;

    const tiltCards = document.querySelectorAll('.skill-card, .achievement-card, .about-dashboard');

    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            
            // Mouse offsets relative to the card dimensions
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Normalize offsets around 0
            const halfWidth = rect.width / 2;
            const halfHeight = rect.height / 2;
            
            // Compute rotation values (scale variables limits maximum angles)
            const rotX = ((y - halfHeight) / halfHeight) * -12; // tilt limit: 12deg
            const rotY = ((x - halfWidth) / halfWidth) * 12;

            card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.03, 1.03, 1.03)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
        });
    });
}

/* ==========================================================================
   7. CONTACT TRANSMISSION SYSTEM
   ========================================================================== */
function initContactForm() {
    const form = document.getElementById('portfolio-contact-form');
    const responseMsg = document.getElementById('form-response');
    const sendBtn = document.getElementById('btn-send-message');

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            // Cyber console indicators feedback
            if (sendBtn) {
                sendBtn.disabled = true;
                sendBtn.innerHTML = '<span>Transmitting...</span> <i class="fa-solid fa-spinner fa-spin"></i>';
            }
            if (responseMsg) {
                responseMsg.className = 'form-response-msg';
                responseMsg.innerHTML = '<span style="font-family: monospace; color: var(--text-muted);">CONNECTING SATELLITE COMMS NODE...</span>';
            }

            // Simulate satellite signal transmission delay
            setTimeout(() => {
                if (sendBtn) {
                    sendBtn.disabled = false;
                    sendBtn.innerHTML = '<span>Broadcast Transmission</span> <i class="fa-solid fa-paper-plane"></i>';
                }

                if (responseMsg) {
                    responseMsg.className = 'form-response-msg success';
                    responseMsg.innerHTML = '<i class="fa-solid fa-circle-check"></i> TRANSMISSION BROADCAST SUCCESSFUL. DECRYPTED ON TARGET PORT.';
                    form.reset();
                    
                    // Reset labels back to default placeholder state
                    setTimeout(() => {
                        responseMsg.innerHTML = '';
                    }, 5000);
                }
            }, 2200);
        });
    }
}

// Refresh ScrollTrigger calculations after everything is fully loaded on the screen
window.addEventListener('load', () => {
    if (typeof ScrollTrigger !== 'undefined') {
        ScrollTrigger.refresh();
    }
});
