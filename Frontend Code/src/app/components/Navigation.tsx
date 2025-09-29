'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { prefetchOnHover } from '../../lib/performance';

// Simple auth hook for navigation
function useSimpleAuth() {
  const [user, setUser] = useState<any>(null);
  
  useEffect(() => {
    // Check for auth state
    const checkAuth = () => {
      try {
        const authToken = typeof window !== 'undefined' ? localStorage.getItem('auth-token') : null;
        const userData = typeof window !== 'undefined' ? localStorage.getItem('user-data') : null;
        
        if (authToken && userData) {
          setUser(JSON.parse(userData));
        } else {
          setUser(null);
        }
      } catch (error) {
        setUser(null);
      }
    };

    checkAuth();
    
    // Listen for auth changes
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  const logout = () => {
    localStorage.removeItem('auth-token');
    localStorage.removeItem('user-data');
    setUser(null);
    window.location.href = '/';
  };

  return { user, isAuthenticated: !!user, logout };
}

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname() || '/';
  const { user, isAuthenticated, logout } = useSimpleAuth();

  // Optimized scroll handler with throttling

  // Optimized scroll handler with throttling
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setIsScrolled(window.scrollY > 20);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Enhanced mobile menu handling
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const nav = document.querySelector('.nav-container');
      if (nav && !nav.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscKey);
      document.body.style.overflow = 'hidden'; // Prevent background scroll
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
        document.removeEventListener('keydown', handleEscKey);
        document.body.style.overflow = 'unset';
      };
    }
  }, [isOpen]);

  // Optimized link hover handler
  const handleLinkHover = useCallback((url: string) => {
    prefetchOnHover(url);
  }, []);

  // Memoized navigation data
  const navigationLinks = useMemo(() => [
    { href: '/homeowners', label: 'Homeowners', icon: '🏠' },
    { href: '/traders', label: 'Traders', icon: '🔨' },
    { href: '/pricing', label: 'Pricing', icon: '💰' },
    { href: '/about', label: 'About', icon: 'ℹ️' }
  ], []);

  // Debug navigation clicks
  const handleLinkClick = useCallback((href: string, label: string) => {
    console.log(`Navigation clicked: ${label} -> ${href}`);
  }, []);

  const userLinks = useMemo(() => [
    { href: '/homeowners/dashboard', label: 'My Jobs', role: 'homeowner' },
    { href: '/trader/dashboard', label: 'Dashboard', role: 'trader' },
    { href: '/settings', label: 'Settings', role: 'both' }
  ], []);

  const traderToolsLinks = useMemo(() => [
    { href: '/trader/quote-builder', label: 'Quote Builder', icon: '📄' },
    { href: '/trader/lead-quality', label: 'Lead Quality', icon: '🎯' },
    { href: '/trader/payments', label: 'Billing', icon: '💳' }
  ], []);

  // Optimized menu toggle
  const toggleMenu = useCallback(() => {
    setIsOpen(prev => !prev);
  }, []);

  return (
    <nav className={`nav-container ${isScrolled ? 'scrolled' : ''}`} aria-label="Main">
      {/* Skip link moved to layout */}
      <div className="nav-wrapper">
        {/* Brand */}
        <Link 
          href="/" 
          className="nav-brand" 
          data-analytics-id="nav_home"
          data-testid="nav-brand"
          onMouseEnter={() => handleLinkHover('/')}
          aria-label="Mancunian Trades Post - Home"
        >
          <span className="brand-icon">⚡</span>
          <span className="brand-text">Mancunian</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="nav-center">
          <div 
            className="nav-links desktop-only" 
            data-testid="desktop-nav" 
            role="menubar" 
            aria-label="Main Menu">
            {navigationLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link ${pathname === link.href ? 'active' : ''}`}
                data-testid={`nav-${link.label.toLowerCase()}`}
                data-analytics-id={`nav_${link.label.toLowerCase()}`}
                onMouseEnter={() => handleLinkHover(link.href)}
                onClick={() => handleLinkClick(link.href, link.label)}
                role="menuitem"
                aria-current={pathname === link.href ? 'page' : undefined}
                style={{ pointerEvents: 'auto', cursor: 'pointer' }}
              >
                <span className="link-icon" aria-hidden="true">{link.icon}</span>
                <span className="link-text">{link.label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="nav-actions">
          {/* User Dashboard Links (Desktop) */}
          <div className="user-links desktop-only">
            {userLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link compact ${pathname.startsWith(link.href.split('/').slice(0, 3).join('/')) ? 'active' : ''}`}
                data-analytics-id={`nav_${link.label.toLowerCase().replace(' ', '_')}`}
                onMouseEnter={() => handleLinkHover(link.href)}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Trader Tools (Desktop) - Show when on trader pages */}
          {pathname.startsWith('/trader') && (
            <div className="trader-tools desktop-only">
              {traderToolsLinks.map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className={`nav-link tool ${pathname === tool.href ? 'active' : ''}`}
                  data-analytics-id={`nav_tool_${tool.label.toLowerCase().replace(' ', '_')}`}
                  onMouseEnter={() => handleLinkHover(tool.href)}
                >
                  <span className="tool-icon">{tool.icon}</span>
                  <span className="tool-text">{tool.label}</span>
                </Link>
              ))}
            </div>
          )}

          <div className="action-divider desktop-only"></div>

          {/* Auth Actions */}
          <div className="auth-actions">
            {user ? (
              // Authenticated user menu
              <div className="user-menu">
                <div className="user-info">
                  <span className="user-name">{user.name}</span>
                  <span className="user-role">{user.role}</span>
                </div>
                <button 
                  onClick={logout}
                  className="btn-ghost compact logout-btn"
                  data-analytics-id="nav_logout"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              // Guest menu
              <>
                <Link 
                  href="/auth/login" 
                  className="btn-ghost compact" 
                  data-analytics-id="nav_login"
                  onMouseEnter={() => handleLinkHover('/auth/login')}
                >
                  Sign In
                </Link>
                <Link 
                  href="/auth/register" 
                  className="btn-primary compact" 
                  data-analytics-id="nav_register"
                  onMouseEnter={() => handleLinkHover('/auth/register')}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            className="mobile-menu-toggle" 
            onClick={toggleMenu}
            aria-label="Toggle menu"
            aria-expanded={isOpen}
            data-testid="mobile-menu-button"
          >
            <div className={`hamburger ${isOpen ? 'active' : ''}`}>
              <span></span>
              <span></span>
              <span></span>
            </div>
          </button>
        </div>

        {/* Mobile Navigation */}
        <div 
          className={`mobile-nav ${isOpen ? 'open' : ''}`} 
          data-testid="mobile-nav"
          data-state={isOpen ? 'open' : 'closed'}
        >
          <div className="mobile-nav-content animate-fade-in-down" data-testid="mobile-menu">
                {/* Main Navigation */}
            <div className="mobile-section" role="menu" aria-label="Main Menu">
              <div className="mobile-section-title" role="presentation">Navigation</div>
              {navigationLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`mobile-nav-link ${pathname === link.href ? 'active' : ''}`}
                  onClick={() => setIsOpen(false)}
                  data-analytics-id={`mobile_nav_${link.label.toLowerCase()}`}
                  data-testid="mobile-nav-link"
                  role="menuitem"
                  aria-current={pathname === link.href ? 'page' : undefined}
                >
                  <span className="mobile-link-icon" aria-hidden="true">{link.icon}</span>
                  <span className="mobile-link-text">{link.label}</span>
                </Link>
              ))}
            </div>            {/* User Dashboard */}
            <div className="mobile-section">
              <div className="mobile-section-title">Dashboard</div>
              {userLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`mobile-nav-link ${pathname.startsWith(link.href.split('/').slice(0, 3).join('/')) ? 'active' : ''}`}
                  onClick={() => setIsOpen(false)}
                  data-analytics-id={`mobile_nav_${link.label.toLowerCase().replace(' ', '_')}`}
                >
                  <span className="mobile-link-text">{link.label}</span>
                </Link>
              ))}
            </div>

            {/* Trader Tools */}
            {pathname.startsWith('/trader') && (
              <div className="mobile-section">
                <div className="mobile-section-title">Trader Tools</div>
                {traderToolsLinks.map((tool) => (
                  <Link
                    key={tool.href}
                    href={tool.href}
                    className={`mobile-nav-link ${pathname === tool.href ? 'active' : ''}`}
                    onClick={() => setIsOpen(false)}
                    data-analytics-id={`mobile_nav_tool_${tool.label.toLowerCase().replace(' ', '_')}`}
                  >
                    <span className="mobile-link-icon">{tool.icon}</span>
                    <span className="mobile-link-text">{tool.label}</span>
                  </Link>
                ))}
              </div>
            )}

            {/* Auth Actions */}
            <div className="mobile-auth">
              {isAuthenticated ? (
                <div className="mobile-user-section">
                  <div className="mobile-user-info">
                    <span className="mobile-user-name">Welcome, {user?.name || 'User'}</span>
                    <span className="mobile-user-email">{user?.email}</span>
                  </div>
                  <button 
                    onClick={() => {
                      logout();
                      setIsOpen(false);
                    }}
                    className="btn-ghost mobile-btn" 
                    data-analytics-id="mobile_nav_logout"
                    data-testid="mobile-logout-button"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <>
                  <Link 
                    href="/auth/login" 
                    className="btn-ghost mobile-btn" 
                    onClick={() => setIsOpen(false)}
                    data-analytics-id="mobile_nav_login"
                    data-testid="mobile-login-link"
                  >
                    Sign In
                  </Link>
                  <Link 
                    href="/auth/register" 
                    className="btn-primary mobile-btn" 
                    onClick={() => setIsOpen(false)}
                    data-analytics-id="mobile_nav_register"
                    data-testid="mobile-register-link"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Mobile Backdrop */}
          <div 
            className="mobile-backdrop"
            onClick={() => setIsOpen(false)}
          ></div>
        </div>
      </div>
    </nav>
  );
}