/* =========================================
   HILL POINT SCHOOL - MAIN JAVASCRIPT
   Complete Interactive Experience
   ========================================= */

// =========================================
// 1. SMOOTH LOADER
// =========================================
window.addEventListener('load', () => {
    const loader = document.querySelector('.loader');
    setTimeout(() => {
        loader.classList.add('hidden');
        document.body.style.overflow = 'auto';
        // Trigger entrance animations after loader
        setTimeout(initEntranceAnimations, 300);
    }, 2200);
});

// Prevent scroll during loading
document.body.style.overflow = 'hidden';

// =========================================
// 2. CUSTOM CURSOR WITH LIVE CHANGING
// =========================================
const cursor = document.querySelector('.cursor');
const cursorFollower = document.querySelector('.cursor-follower');

let mouseX = 0, mouseY = 0;
let followerX = 0, followerY = 0;

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Main cursor follows instantly
    if (cursor) {
        cursor.style.left = mouseX + 'px';
        cursor.style.top = mouseY + 'px';
    }
});

// Smooth follower with lerp
function animateFollower() {
    const distX = mouseX - followerX;
    const distY = mouseY - followerY;
    
    followerX += distX * 0.15;
    followerY += distY * 0.15;
    
    if (cursorFollower) {
        cursorFollower.style.left = followerX + 'px';
        cursorFollower.style.top = followerY + 'px';
    }
    
    requestAnimationFrame(animateFollower);
}
animateFollower();

// Hover detection on interactive elements
const interactiveElements = document.querySelectorAll('a, button, .glass-card, input, textarea, .carousel-card, .stack-card, .hamburger');

interactiveElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
        cursor?.classList.add('hovered');
        cursorFollower?.classList.add('hovered');
    });
    
    el.addEventListener('mouseleave', () => {
        cursor?.classList.remove('hovered');
        cursorFollower?.classList.remove('hovered');
    });
});

// Click effect
document.addEventListener('mousedown', () => {
    if (cursor) cursor.style.transform = 'translate(-50%, -50%) scale(0.7)';
});

document.addEventListener('mouseup', () => {
    if (cursor) cursor.style.transform = 'translate(-50%, -50%) scale(1)';
});

// Hide cursor on mobile
if ('ontouchstart' in window) {
    cursor?.remove();
    cursorFollower?.remove();
    document.body.style.cursor = 'auto';
}

// =========================================
// 3. LIVE METALLIC PAINT BACKGROUND (Canvas)
// =========================================
const canvas = document.getElementById('metallicCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;

let particles = [];
let canvasMouseX = 0;
let canvasMouseY = 0;

function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

class MetallicParticle {
    constructor() {
        this.reset();
    }
    
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.baseX = this.x;
        this.baseY = this.y;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        // Gold & blue color palette
        const colors = [
            'rgba(212, 175, 55, ',   // Gold
            'rgba(100, 255, 218, ',  // Highlight blue
            'rgba(244, 228, 186, ',  // Light gold
            'rgba(136, 146, 176, '   // Silver
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.alpha = Math.random() * 0.5 + 0.3;
        this.pulse = Math.random() * Math.PI * 2;
    }
    
    update() {
        // Gentle floating motion
        this.x += this.vx;
        this.y += this.vy;
        this.pulse += 0.02;
        
        // Mouse interaction - particles repel from cursor
        const dx = canvasMouseX - this.x;
        const dy = canvasMouseY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const maxDistance = 150;
        
        if (distance < maxDistance) {
            const force = (maxDistance - distance) / maxDistance;
            const angle = Math.atan2(dy, dx);
            this.x -= Math.cos(angle) * force * 2;
            this.y -= Math.sin(angle) * force * 2;
        }
        
        // Boundary wrapping
        if (this.x < 0) this.x = canvas.width;
        if (this.x > canvas.width) this.x = 0;
        if (this.y < 0) this.y = canvas.height;
        if (this.y > canvas.height) this.y = 0;
    }
    
    draw() {
        const pulseAlpha = this.alpha * (0.7 + Math.sin(this.pulse) * 0.3);
        ctx.fillStyle = this.color + pulseAlpha + ')';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Glow effect for larger particles
        if (this.size > 1.5) {
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color + '0.5)';
        }
    }
}

function initParticles() {
    particles = [];
    const particleCount = Math.min(150, Math.floor((canvas.width * canvas.height) / 15000));
    for (let i = 0; i < particleCount; i++) {
        particles.push(new MetallicParticle());
    }
}

function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 120) {
                const alpha = (1 - distance / 120) * 0.15;
                ctx.strokeStyle = `rgba(212, 175, 55, ${alpha})`;
                ctx.lineWidth = 0.5;
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
    }
}

function animateCanvas() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.shadowBlur = 0;
    
    particles.forEach(particle => {
        particle.update();
        particle.draw();
    });
    
    drawConnections();
    requestAnimationFrame(animateCanvas);
}

document.addEventListener('mousemove', (e) => {
    canvasMouseX = e.clientX;
    canvasMouseY = e.clientY;
});

if (canvas) {
    resizeCanvas();
    initParticles();
    animateCanvas();
}

window.addEventListener('resize', () => {
    resizeCanvas();
    initParticles();
});

// =========================================
// 4. NAVBAR SCROLL BEHAVIOR
// =========================================
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    if (window.scrollY > 80) {
        navbar?.classList.add('scrolled');
    } else {
        navbar?.classList.remove('scrolled');
    }
});

// =========================================
// 5. MOBILE MENU TOGGLE
// =========================================
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');

hamburger?.addEventListener('click', () => {
    navLinks?.classList.toggle('active');
    hamburger.classList.toggle('active');
});

// Close menu on link click
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks?.classList.remove('active');
        hamburger?.classList.remove('active');
    });
});

// =========================================
// 6. SCROLL-TRIGGERED REVEAL ANIMATIONS
// =========================================
const revealElements = document.querySelectorAll('.glass-card, .stat-card, .carousel-card, .stack-card, .value-card, .research-card, .activity-card, .facility-item, .timeline-item, .step-card, .requirement-card, .lab-card, .housing-card, .curriculum-card, .focus-item');

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            // Stagger animation based on element position
            setTimeout(() => {
                entry.target.style.opacity = '1';
                entry.target.style.transform = entry.target.classList.contains('stack-card') 
                    ? 'translateY(0)' 
                    : 'translateY(0) scale(1)';
            }, index * 80);
            revealObserver.unobserve(entry.target);
        }
    });
}, { 
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
});

revealElements.forEach(element => {
    element.style.opacity = '0';
    element.style.transform = 'translateY(40px)';
    element.style.transition = 'opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1), transform 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
    revealObserver.observe(element);
});

// =========================================
// 7. COUNTER ANIMATION (Stats)
// =========================================
const statNumbers = document.querySelectorAll('.stat-number');

const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const target = parseInt(entry.target.getAttribute('data-target'));
            animateCounter(entry.target, target);
            counterObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

statNumbers.forEach(stat => counterObserver.observe(stat));

function animateCounter(element, target) {
    const duration = 2000;
    const startTime = performance.now();
    const startValue = 0;
    
    function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function for smooth animation
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const currentValue = Math.floor(startValue + (target - startValue) * easeOut);
        
        element.textContent = currentValue.toLocaleString();
        
        if (progress < 1) {
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = target.toLocaleString();
        }
    }
    
    requestAnimationFrame(updateCounter);
}

// =========================================
// 8. PARALLAX EFFECT
// =========================================
const parallaxElements = document.querySelectorAll('.hero-bg, .page-header');

window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    
    parallaxElements.forEach(element => {
        const speed = element.classList.contains('hero-bg') ? 0.5 : 0.3;
        element.style.transform = `translateY(${scrolled * speed}px)`;
    });
}, { passive: true });

// =========================================
// 9. 3D TILT EFFECT ON CARDS
// =========================================
const tiltCards = document.querySelectorAll('.glass-card, .carousel-card, .stack-card, .facility-item');

tiltCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = ((y - centerY) / centerY) * -8;
        const rotateY = ((x - centerX) / centerX) * 8;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(20px) scale(1.02)`;
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0) scale(1)';
        card.style.transition = 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
    });
    
    card.addEventListener('mouseenter', () => {
        card.style.transition = 'transform 0.1s';
    });
});

// =========================================
// 10. STACKING CARDS SCROLL BEHAVIOR
// =========================================
const stackingSection = document.querySelector('.stacking-section');
const stackCards = document.querySelectorAll('.stack-card');

if (stackingSection && stackCards.length > 0) {
    window.addEventListener('scroll', () => {
        const rect = stackingSection.getBoundingClientRect();
        const sectionTop = rect.top;
        const windowHeight = window.innerHeight;
        
        if (sectionTop < windowHeight && sectionTop > -windowHeight) {
            const progress = Math.max(0, Math.min(1, (windowHeight - sectionTop) / windowHeight));
            
            stackCards.forEach((card, index) => {
                const offset = index * 60;
                const scale = 1 - (index * 0.05);
                const translateY = offset + (progress * 20);
                
                card.style.top = `${translateY}px`;
                card.style.transform = `scale(${scale})`;
                card.style.zIndex = stackCards.length - index;
                card.style.opacity = 1 - (index * 0.15);
            });
        }
    }, { passive: true });
}

// =========================================
// 11. FOCUS FRAME AUTO-CHANGER
// =========================================
const focusItems = document.querySelectorAll('.focus-item');
let currentFocus = 0;
let focusInterval;

function changeFocus() {
    if (focusItems.length === 0) return;
    
    focusItems.forEach(item => item.classList.remove('active'));
    currentFocus = (currentFocus + 1) % focusItems.length;
    focusItems[currentFocus].classList.add('active');
    
    // Auto-scroll to active item
    focusItems[currentFocus].scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center'
    });
}

if (focusItems.length > 0) {
    focusInterval = setInterval(changeFocus, 3500);
    
    // Pause on hover
    focusItems.forEach(item => {
        item.addEventListener('mouseenter', () => clearInterval(focusInterval));
        item.addEventListener('mouseleave', () => {
            focusInterval = setInterval(changeFocus, 3500);
        });
    });
}

// =========================================
// 12. ARC CAROUSEL 3D ROTATION
// =========================================
const carouselTrack = document.querySelector('.carousel-track');

if (carouselTrack) {
    let rotation = 0;
    let isHovering = false;
    
    function rotateCarousel() {
        if (!isHovering) {
            rotation += 0.3;
            carouselTrack.style.transform = `rotateY(${rotation}deg) translateZ(-200px)`;
        }
        requestAnimationFrame(rotateCarousel);
    }
    
    rotateCarousel();
    
    carouselTrack.addEventListener('mouseenter', () => isHovering = true);
    carouselTrack.addEventListener('mouseleave', () => isHovering = false);
}

// =========================================
// 13. ENTRANCE ANIMATIONS
// =========================================
function initEntranceAnimations() {
    const heroElements = document.querySelectorAll('.hero-content > *');
    
    heroElements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            element.style.transition = 'opacity 1s cubic-bezier(0.4, 0, 0.2, 1), transform 1s cubic-bezier(0.4, 0, 0.2, 1)';
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, 300 + (index * 200));
    });
}

// =========================================
// 14. FORM HANDLING
// =========================================
const contactForm = document.getElementById('contactForm');

if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Get form data
        const formData = new FormData(contactForm);
        const data = Object.fromEntries(formData);
        
        // Visual feedback
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Sending...';
        submitBtn.disabled = true;
        
        // Simulate submission
        setTimeout(() => {
            submitBtn.textContent = '✓ Message Sent!';
            submitBtn.style.background = 'rgba(100, 255, 218, 0.2)';
            submitBtn.style.borderColor = '#64ffda';
            
            setTimeout(() => {
                contactForm.reset();
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
                submitBtn.style.background = '';
                submitBtn.style.borderColor = '';
            }, 2500);
        }, 1500);
    });
}

// =========================================
// 15. SMOOTH SCROLL FOR ANCHOR LINKS
// =========================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        
        const target = document.querySelector(href);
        if (target) {
            e.preventDefault();
            const offsetTop = target.offsetTop - 80;
            
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// =========================================
// 16. MICRO-INTERACTIONS
// =========================================
// Button ripple effect
const buttons = document.querySelectorAll('.btn-glass, button');

buttons.forEach(button => {
    button.addEventListener('click', function(e) {
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            left: ${x}px;
            top: ${y}px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            transform: scale(0);
            animation: ripple 0.6s ease-out;
            pointer-events: none;
        `;
        
        this.style.position = 'relative';
        this.style.overflow = 'hidden';
        this.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    });
});

// Add ripple keyframe dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(2);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// =========================================
// 17. IMAGE LAZY LOADING WITH FADE-IN
// =========================================
const images = document.querySelectorAll('img');

const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const img = entry.target;
            img.style.opacity = '0';
            img.style.transition = 'opacity 0.8s ease';
            
            if (img.complete) {
                img.style.opacity = '1';
            } else {
                img.addEventListener('load', () => {
                    img.style.opacity = '1';
                });
            }
            
            imageObserver.unobserve(img);
        }
    });
}, { threshold: 0.1 });

images.forEach(img => imageObserver.observe(img));

// =========================================
// 18. KEYBOARD NAVIGATION ENHANCEMENT
// =========================================
document.addEventListener('keydown', (e) => {
    // ESC to close mobile menu
    if (e.key === 'Escape') {
        navLinks?.classList.remove('active');
        hamburger?.classList.remove('active');
    }
});

// =========================================
// 19. PERFORMANCE OPTIMIZATION
// =========================================
// Throttle scroll events
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Apply throttle to heavy scroll handlers
const throttledScroll = throttle(() => {
    // Additional scroll-based logic can go here
}, 100);

window.addEventListener('scroll', throttledScroll, { passive: true });

// =========================================
// 20. CONSOLE BRANDING
// =========================================
console.log('%c🎓 HILL POINT SCHOOL', 'font-size: 24px; font-weight: bold; color: #d4af37; text-shadow: 2px 2px 4px rgba(0,0,0,0.5);');
console.log('%cExcellence in Education Since 1876', 'font-size: 14px; color: #64ffda;');
console.log('%cWebsite crafted with precision and passion.', 'font-size: 12px; color: #8892b0;');

// =========================================
// 21. PAGE VISIBILITY API (Pause animations when tab hidden)
// =========================================
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        if (focusInterval) clearInterval(focusInterval);
    } else {
        if (focusItems.length > 0) {
            focusInterval = setInterval(changeFocus, 3500);
        }
    }
});

// =========================================
// 22. ACCESSIBILITY: REDUCED MOTION SUPPORT
// =========================================
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (prefersReducedMotion.matches) {
    // Disable complex animations for users who prefer reduced motion
    document.querySelectorAll('*').forEach(el => {
        el.style.animationDuration = '0.01s';
        el.style.transitionDuration = '0.01s';
    });
}

// =========================================
// INITIALIZATION COMPLETE
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    console.log('✓ All interactive systems initialized');
});
