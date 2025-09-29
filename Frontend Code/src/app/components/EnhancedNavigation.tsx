'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavLink {
  href: string;
  label: string;
  analyticsId: string;
  description?: string;
}

const NAV_LINKS: NavLink[] = [
  {
    href: '/homeowners',
    label: 'For Homeowners',
    analyticsId: 'nav_homeowners',
    description: 'Post jobs and find trusted traders'
  },
  {
    href: '/traders',
    label: 'For Traders',
    analyticsId: 'nav_traders',
    description: 'Find work and grow your business'
  },
  {
    href: '/pricing',
    label: 'Pricing',
    analyticsId: 'nav_pricing',
    description: 'Simple, transparent pricing'
  }
];

const DASHBOARD_LINKS: NavLink[] = [
  {
    href: '/homeowners/dashboard',
    label: 'My Jobs',
    analyticsId: 'nav_homeowner_dashboard',
    description: 'Manage your job postings'
  },
  {
    href: '/traders/dashboard',
    label: 'Dashboard',
    analyticsId: 'nav_trader_dashboard',
    description: 'Access trader tools and leads'
  }
];

export default function EnhancedNavigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const rawPathname = usePathname();
  const pathname = rawPathname || '/';
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close menu when route changes
  useEffect(() => {
    setIsOpen(false);
    setFocusedIndex(-1);
  }, [pathname]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return;

      const allLinks = [...NAV_LINKS, ...DASHBOARD_LINKS];
      
      switch (event.key) {
        case 'Escape':
          setIsOpen(false);
          setFocusedIndex(-1);
          buttonRef.current?.focus();
          break;
        case 'ArrowDown':
          event.preventDefault();
          setFocusedIndex((prev) => 
            prev < allLinks.length - 1 ? prev + 1 : 0
          );
          break;
        case 'ArrowUp':
          event.preventDefault();
          setFocusedIndex((prev) => 
            prev > 0 ? prev - 1 : allLinks.length - 1
          );
          break;
        case 'Home':
          event.preventDefault();
          setFocusedIndex(0);
          break;
        case 'End':
          event.preventDefault();
          setFocusedIndex(allLinks.length - 1);
          break;
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setFocusedIndex(-1);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
    setFocusedIndex(-1);
  };

  const handleLinkClick = () => {
    setIsOpen(false);
    setFocusedIndex(-1);
  };

  const isActiveLink = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <nav className="nav relative" ref={menuRef}>
      {/* Brand */}
      <Link 
        href="/" 
        className="nav-brand text-xl font-bold text-gray-900 hover:text-blue-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded" 
        data-analytics-id="nav_home"
      >
        <span className="sr-only">Mancunian Trades Post - </span>
        Mancunian Trades Post
      </Link>
      
      {/* Desktop Navigation Links */}
      <div className="hidden md:flex items-center space-x-1">
        {NAV_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`nav-link px-3 py-2 rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
              isActiveLink(link.href)
                ? 'bg-blue-100 text-blue-700'
                : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
            }`}
            data-analytics-id={link.analyticsId}
            aria-current={isActiveLink(link.href) ? 'page' : undefined}
          >
            {link.label}
          </Link>
        ))}
        
        {/* Dashboard Links */}
        <div className="h-6 w-px bg-gray-300 mx-2" aria-hidden="true" />
        
        {DASHBOARD_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`nav-link px-3 py-2 rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
              isActiveLink(link.href)
                ? 'bg-blue-100 text-blue-700'
                : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
            }`}
            data-analytics-id={link.analyticsId}
            aria-current={isActiveLink(link.href) ? 'page' : undefined}
          >
            {link.label}
          </Link>
        ))}
      </div>

      {/* Actions */}
      <div className="nav-actions flex items-center space-x-3">        
        <div className="hidden md:flex items-center space-x-2">
          <Link 
            href="/auth/login" 
            className="btn-ghost px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2" 
            data-analytics-id="nav_login"
          >
            Sign In
          </Link>
          <Link 
            href="/auth/register" 
            className="btn-secondary px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2" 
            data-analytics-id="nav_register"
          >
            Get Started
          </Link>
        </div>
        
        {/* Mobile menu button */}
        <button
          ref={buttonRef}
          className="mobile-menu-toggle md:hidden p-2 rounded-md text-gray-700 hover:text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
          onClick={toggleMenu}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
        >
          <svg 
            className={`w-6 h-6 transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`} 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            {isOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      <div 
        id="mobile-menu"
        className={`absolute top-full left-0 right-0 md:hidden bg-white border border-gray-200 rounded-lg shadow-lg mt-2 z-50 transition-all duration-200 transform origin-top ${
          isOpen 
            ? 'scale-100 opacity-100 pointer-events-auto' 
            : 'scale-95 opacity-0 pointer-events-none'
        }`}
        role="menu"
        aria-orientation="vertical"
        aria-labelledby="mobile-menu-button"
      >
        <div className="py-2">
          {/* Mobile Navigation Links */}
          <div className="px-2">
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-3 py-2">
              Navigation
            </div>
            {NAV_LINKS.map((link, index) => (
              <Link
                key={link.href}
                href={link.href}
                className={`mobile-nav-link block px-3 py-3 rounded-md text-base transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset ${
                  isActiveLink(link.href)
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                    : `text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white ${
                        focusedIndex === index ? 'bg-gray-50 dark:bg-gray-800' : ''
                      }`
                }`}
                data-analytics-id={link.analyticsId}
                onClick={handleLinkClick}
                role="menuitem"
                tabIndex={focusedIndex === index ? 0 : -1}
              >
                <div className="font-medium">{link.label}</div>
                {link.description && (
                  <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {link.description}
                  </div>
                )}
              </Link>
            ))}
          </div>

          <div className="border-t border-gray-200 dark:border-gray-700 my-2" />

          {/* Dashboard Links */}
          <div className="px-2">
            <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider px-3 py-2">
              Dashboard
            </div>
            {DASHBOARD_LINKS.map((link, index) => {
              const adjustedIndex = index + NAV_LINKS.length;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`mobile-nav-link block px-3 py-3 rounded-md text-base transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset ${
                    isActiveLink(link.href)
                      ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                      : `text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white ${
                          focusedIndex === adjustedIndex ? 'bg-gray-50 dark:bg-gray-800' : ''
                        }`
                  }`}
                  data-analytics-id={link.analyticsId}
                  onClick={handleLinkClick}
                  role="menuitem"
                  tabIndex={focusedIndex === adjustedIndex ? 0 : -1}
                >
                  <div className="font-medium">{link.label}</div>
                  {link.description && (
                    <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      {link.description}
                    </div>
                  )}
                </Link>
              );
            })}
          </div>

          <div className="border-t border-gray-200 dark:border-gray-700 my-2" />

          {/* Mobile Actions */}
          <div className="px-2 pb-2">
            <div className="space-y-2">              
              <Link
                href="/auth/login"
                className="block w-full px-3 py-2 text-center text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                data-analytics-id="nav_login_mobile"
                onClick={handleLinkClick}
              >
                Sign In
              </Link>
              
              <Link
                href="/auth/register"
                className="block w-full px-3 py-2 text-center text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                data-analytics-id="nav_register_mobile"
                onClick={handleLinkClick}
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}