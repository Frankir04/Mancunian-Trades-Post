'use client';

import { useEffect } from 'react';
import { debounce } from '../../lib/performance';

export default function NavigationFlow() {
  useEffect(() => {
    // Smooth scroll behavior for all internal links
    const links = document.querySelectorAll('a[href^="#"], a[href^="/"]');
    
    links.forEach(link => {
      link.addEventListener('click', (e) => {
        const href = (e.currentTarget as HTMLAnchorElement).getAttribute('href');
        
        if (href?.startsWith('#')) {
          e.preventDefault();
          const target = document.querySelector(href);
          if (target) {
            target.scrollIntoView({
              behavior: 'smooth',
              block: 'center'
            });
            
            // Update URL without jumping
            history.pushState(null, '', href);
          }
        }
      });
    });

    // Back to top functionality
    const createBackToTop = () => {
      const button = document.createElement('button');
      button.innerHTML = '↑';
      button.className = 'back-to-top';
      button.setAttribute('aria-label', 'Back to top');
      button.style.cssText = `
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        width: 48px;
        height: 48px;
        border-radius: 50%;
        background: var(--primary);
        color: #111317;
        border: none;
        font-size: 1.25rem;
        font-weight: 700;
        cursor: pointer;
        z-index: 50;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        transform: translateY(100px);
        opacity: 0;
        box-shadow: 0 4px 16px rgba(255, 209, 0, 0.3);
      `;
      
      button.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      
      document.body.appendChild(button);
      return button;
    };

    const backToTopBtn = createBackToTop();

    // Show/hide back to top button
    const handleScroll = debounce(() => {
      const scrollY = window.scrollY;
      const shouldShow = scrollY > 400;
      
      if (shouldShow) {
        backToTopBtn.style.transform = 'translateY(0)';
        backToTopBtn.style.opacity = '1';
      } else {
        backToTopBtn.style.transform = 'translateY(100px)';
        backToTopBtn.style.opacity = '0';
      }
    }, 100);

    window.addEventListener('scroll', handleScroll);

    // Add hover effect to back to top button
    backToTopBtn.addEventListener('mouseenter', () => {
      backToTopBtn.style.transform = 'translateY(0) scale(1.1)';
      backToTopBtn.style.boxShadow = '0 6px 20px rgba(255, 209, 0, 0.4)';
    });

    backToTopBtn.addEventListener('mouseleave', () => {
      backToTopBtn.style.transform = 'translateY(0) scale(1)';
      backToTopBtn.style.boxShadow = '0 4px 16px rgba(255, 209, 0, 0.3)';
    });

    // Keyboard navigation enhancement
    const handleKeyboardNav = (e: KeyboardEvent) => {
      // Alt + Home = Go to top
      if (e.altKey && e.key === 'Home') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      
      // Alt + End = Go to bottom
      if (e.altKey && e.key === 'End') {
        e.preventDefault();
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
      }
    };

    document.addEventListener('keydown', handleKeyboardNav);

    // Progressive enhancement for form navigation
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
      const inputs = form.querySelectorAll('input, select, textarea');
      inputs.forEach((input, index) => {
        input.addEventListener('keydown', (e) => {
          const keyEvent = e as KeyboardEvent;
          if (keyEvent.key === 'Enter' && input.tagName !== 'TEXTAREA') {
            e.preventDefault();
            const nextInput = inputs[index + 1] as HTMLElement;
            if (nextInput) {
              nextInput.focus();
            } else {
              // Submit form or focus submit button
              const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]') as HTMLElement;
              if (submitBtn) {
                submitBtn.focus();
              }
            }
          }
        });
      });
    });

    // Add visual indicators for interactive elements
    const addInteractiveIndicators = () => {
      const interactiveElements = document.querySelectorAll('button, a, .chip, .card');
      interactiveElements.forEach(element => {
        element.addEventListener('mouseenter', () => {
          document.body.style.cursor = 'pointer';
        });
        element.addEventListener('mouseleave', () => {
          document.body.style.cursor = 'default';
        });
      });
    };

    addInteractiveIndicators();

    // Cleanup
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('keydown', handleKeyboardNav);
      if (backToTopBtn.parentNode) {
        backToTopBtn.parentNode.removeChild(backToTopBtn);
      }
    };
  }, []);

  return null;
}