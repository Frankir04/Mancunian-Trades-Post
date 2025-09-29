'use client';

import { ReactNode, useEffect } from 'react';
import { useRouter } from 'next/router';

interface AccessibilityWrapperProps {
  children: ReactNode;
}

export function AccessibilityWrapper({ children }: AccessibilityWrapperProps) {
  const router = useRouter();

  useEffect(() => {
    // Skip to main content functionality
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab' && e.altKey) {
        e.preventDefault();
        const main = document.querySelector('main');
        if (main) {
          main.focus();
          main.scrollIntoView();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    // Announce route changes
    const handleRouteChange = (url: string) => {
      const announcement = document.getElementById('route-announcer');
      if (announcement) {
        announcement.textContent = `Navigated to ${url.split('/').pop() || 'home'} page`;
      }
    };

    router.events.on('routeChangeComplete', handleRouteChange);
    return () => router.events.off('routeChangeComplete', handleRouteChange);
  }, [router]);

  return (
    <>
      {/* Skip to main content link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-4 focus:bg-white focus:text-black"
      >
        Skip to main content
      </a>

      {/* Route change announcer */}
      <div
        id="route-announcer"
        role="alert"
        aria-live="polite"
        className="sr-only"
      />

      {/* Main content */}
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}