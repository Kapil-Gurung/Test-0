// nav.js - Dynamic Navigation Injection

function createNavigation() {
    // Get current page filename
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    // Navigation items
    const navItems = [
        { href: 'index.html', label: 'Home' },
        { href: 'about.html', label: 'About' },
        { href: 'academics.html', label: 'Academics' },
        { href: 'admissions.html', label: 'Admissions' },
        { href: 'research.html', label: 'Research' },
        { href: 'campus.html', label: 'Campus Life' },
        { href: 'contact.html', label: 'Contact' }
    ];
    
    // Build HTML
    const navHTML = `
        <nav class="navbar glass-effect">
            <div class="nav-container">
                <div class="logo">
                    <h2>HILL POINT</h2>
                    <span>School of Excellence</span>
                </div>
                <ul class="nav-links">
                    ${navItems.map(item => `
                        <li>
                            <a href="${item.href}" class="${currentPage === item.href ? 'active' : ''}">
                                ${item.label}
                            </a>
                        </li>
                    `).join('')}
                </ul>
                <div class="hamburger">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        </nav>
    `;
    
    // Inject at the top of body
    document.body.insertAdjacentHTML('afterbegin', navHTML);
    
    // Initialize hamburger menu
    initMobileMenu();
}

function initMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            hamburger.classList.toggle('active');
        });
    }
}

// Run when DOM is ready
document.addEventListener('DOMContentLoaded', createNavigation);
