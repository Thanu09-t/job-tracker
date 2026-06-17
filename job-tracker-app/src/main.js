import './style.css';
import { routes } from './routes.js';

// ============================================
// APP STATE
// ============================================
let currentRoute = '/';

// ============================================
// ROUTER
// ============================================
function navigateTo(route) {
    currentRoute = route;
    const routeData = routes[route] || routes['/'];

    // Update page title
    document.title = `${routeData.title} - Job Notification Tracker`;

    // Render content
    document.getElementById('routeContent').innerHTML = routeData.render(navigateTo);

    // Run post-render logic (event listeners etc.)
    if (routeData.afterRender) {
        routeData.afterRender(navigateTo);
    }

    // Update active nav states
    updateActiveStates(route);

    // Close mobile menu
    closeMobileMenu();

    // Scroll to top
    window.scrollTo(0, 0);
}

function updateActiveStates(route) {
    document.querySelectorAll('.top-nav__link').forEach((link) => {
        if (link.dataset.route === route) {
            link.classList.add('top-nav__link--active');
        } else {
            link.classList.remove('top-nav__link--active');
        }
    });

    document.querySelectorAll('.top-nav__mobile-link').forEach((link) => {
        if (link.dataset.route === route) {
            link.classList.add('top-nav__mobile-link--active');
        } else {
            link.classList.remove('top-nav__mobile-link--active');
        }
    });
}

function closeMobileMenu() {
    const mobileMenu = document.getElementById('mobileMenu');
    const hamburger = document.getElementById('hamburger');
    if (mobileMenu) mobileMenu.classList.remove('top-nav__mobile-menu--open');
    if (hamburger) hamburger.textContent = '☰';
}

// ============================================
// RENDER SHELL (Navigation)
// ============================================
function renderShell() {
    document.getElementById('app').innerHTML = `
    <nav class="top-nav">
      <div class="top-nav__container">
        <div class="top-nav__brand" id="brand">Job Notification Tracker</div>

        <div class="top-nav__links">
          <button class="top-nav__link" data-route="/dashboard">Dashboard</button>
          <button class="top-nav__link" data-route="/saved">Saved</button>
          <button class="top-nav__link" data-route="/digest">Digest</button>
          <button class="top-nav__link" data-route="/settings">Settings</button>
          <button class="top-nav__link" data-route="/proof">Proof</button>
        </div>

        <button class="top-nav__hamburger" id="hamburger" aria-label="Toggle menu">☰</button>
      </div>

      <div class="top-nav__mobile-menu" id="mobileMenu">
        <button class="top-nav__mobile-link" data-route="/dashboard">Dashboard</button>
        <button class="top-nav__mobile-link" data-route="/saved">Saved</button>
        <button class="top-nav__mobile-link" data-route="/digest">Digest</button>
        <button class="top-nav__mobile-link" data-route="/settings">Settings</button>
        <button class="top-nav__mobile-link" data-route="/proof">Proof</button>
      </div>
    </nav>

    <div id="routeContent"></div>
    <div class="modal-overlay" id="jobModal">
        <div class="modal" id="modalContent"></div>
    </div>
  `;

    document.getElementById('brand').addEventListener('click', () => navigateTo('/'));

    document.querySelectorAll('.top-nav__link, .top-nav__mobile-link').forEach((link) => {
        link.addEventListener('click', (e) => {
            navigateTo(e.currentTarget.dataset.route);
        });
    });

    document.getElementById('hamburger').addEventListener('click', () => {
        const mobileMenu = document.getElementById('mobileMenu');
        const hamburger = document.getElementById('hamburger');
        const isOpen = mobileMenu.classList.contains('top-nav__mobile-menu--open');
        if (isOpen) {
            closeMobileMenu();
        } else {
            mobileMenu.classList.add('top-nav__mobile-menu--open');
            hamburger.textContent = '✕';
        }
    });
}

// ============================================
// INIT
// ============================================
renderShell();
navigateTo('/');
