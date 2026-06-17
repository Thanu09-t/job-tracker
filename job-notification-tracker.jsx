import React, { useState } from 'react';

// ============================================
// JOB NOTIFICATION TRACKER - ROUTE SKELETON
// Elevate UI System Implementation
// ============================================

const JobNotificationTracker = () => {
  const [currentRoute, setCurrentRoute] = useState('/dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const routes = [
    { path: '/', label: 'Home' },
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/saved', label: 'Saved' },
    { path: '/digest', label: 'Digest' },
    { path: '/settings', label: 'Settings' },
    { path: '/proof', label: 'Proof' }
  ];

  const renderPage = () => {
    const pageNames = {
      '/': 'Home',
      '/dashboard': 'Dashboard',
      '/saved': 'Saved Notifications',
      '/digest': 'Daily Digest',
      '/settings': 'Settings',
      '/proof': 'Proof of Completion'
    };

    return (
      <div style={{
        padding: '64px 40px',
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        <h1 style={{
          fontFamily: "'Crimson Pro', serif",
          fontSize: '42px',
          fontWeight: '600',
          lineHeight: '1.2',
          letterSpacing: '-0.02em',
          marginBottom: '16px',
          color: '#111111'
        }}>
          {pageNames[currentRoute]}
        </h1>
        <p style={{
          fontSize: '16px',
          color: '#666666',
          lineHeight: '1.7'
        }}>
          This section will be built in the next step.
        </p>
      </div>
    );
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#F7F6F3',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif"
    }}>
      {/* Top Navigation Bar */}
      <nav style={{
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #D4D2CC',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{
          maxWidth: '1600px',
          margin: '0 auto',
          padding: '0 40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '64px'
        }}>
          {/* Logo/Brand */}
          <div style={{
            fontSize: '15px',
            fontWeight: '600',
            letterSpacing: '-0.01em',
            color: '#111111'
          }}>
            Job Notification Tracker
          </div>

          {/* Desktop Navigation */}
          <div style={{
            display: 'flex',
            gap: '40px',
            '@media (maxWidth: 768px)': {
              display: 'none'
            }
          }} className="desktop-nav">
            {routes.slice(1).map(route => (
              <button
                key={route.path}
                onClick={() => setCurrentRoute(route.path)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '15px',
                  fontWeight: '500',
                  color: currentRoute === route.path ? '#8B0000' : '#111111',
                  cursor: 'pointer',
                  padding: '8px 0',
                  position: 'relative',
                  transition: 'color 180ms ease-in-out',
                  fontFamily: 'inherit'
                }}
                onMouseEnter={(e) => {
                  if (currentRoute !== route.path) {
                    e.target.style.color = '#8B0000';
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentRoute !== route.path) {
                    e.target.style.color = '#111111';
                  }
                }}
              >
                {route.label}
                {currentRoute === route.path && (
                  <div style={{
                    position: 'absolute',
                    bottom: '-17px',
                    left: 0,
                    right: 0,
                    height: '2px',
                    backgroundColor: '#8B0000'
                  }} />
                )}
              </button>
            ))}
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              display: 'none',
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              padding: '8px',
              color: '#111111'
            }}
            className="mobile-menu-button"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div style={{
            backgroundColor: '#FFFFFF',
            borderTop: '1px solid #D4D2CC',
            padding: '16px 40px'
          }} className="mobile-nav">
            {routes.slice(1).map(route => (
              <button
                key={route.path}
                onClick={() => {
                  setCurrentRoute(route.path);
                  setMobileMenuOpen(false);
                }}
                style={{
                  display: 'block',
                  width: '100%',
                  textAlign: 'left',
                  background: 'none',
                  border: 'none',
                  fontSize: '15px',
                  fontWeight: '500',
                  color: currentRoute === route.path ? '#8B0000' : '#111111',
                  cursor: 'pointer',
                  padding: '12px 0',
                  borderBottom: '1px solid #F7F6F3',
                  fontFamily: 'inherit'
                }}
              >
                {route.label}
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* Page Content */}
      {renderPage()}

      {/* Responsive Styles */}
      <style>{`
        @media (max-width: 768px) {
          .desktop-nav {
            display: none !important;
          }
          .mobile-menu-button {
            display: block !important;
          }
        }
        @media (min-width: 769px) {
          .mobile-nav {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default JobNotificationTracker;
