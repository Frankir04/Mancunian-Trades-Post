'use client';

import { useEffect } from 'react';
import { initWebVitals, addResourceHints } from '../../lib/performance';

export default function PerformanceMonitor() {
  useEffect(() => {
    // Initialize performance monitoring
    initWebVitals();
    addResourceHints();

    // Preload critical routes
    const criticalRoutes = ['/homeowners', '/traders', '/pricing', '/auth/login', '/auth/register'];
    
    const preloadRoutes = () => {
      criticalRoutes.forEach(route => {
        const link = document.createElement('link');
        link.rel = 'prefetch';
        link.href = route;
        document.head.appendChild(link);
      });
    };

    // Preload routes after initial render
    const timer = setTimeout(preloadRoutes, 2000);

    // Service Worker registration for caching
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js').catch(console.warn);
    }

    return () => clearTimeout(timer);
  }, []);

  return null;
}