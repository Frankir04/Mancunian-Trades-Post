/**
 * Mancunian Trades Post - Root Layout Component
 * 
 * This is the main layout component that wraps all pages in the application.
 * It includes global styles, metadata configuration, navigation, and performance monitoring.
 * 
 * Features:
 * - SEO-optimized metadata and structured data
 * - Performance monitoring and analytics
 * - Responsive navigation with accessibility features  
 * - Global error boundaries and loading states
 * - Social media and Open Graph optimization
 * 
 * @author Mancunian Trades Post Development Team
 * @version 2.0.0
 */

import './globals.css';
import './styles/accessibility.css';
import '../styles/navigation-fix.css';
import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import Navigation from './components/Navigation';
import PerformanceMonitor from './components/PerformanceMonitor';
import NavigationFlow from './components/NavigationFlow';
import SkipScript from './components/SkipScript';
import Script from 'next/script';
import { Suspense } from 'react';
import SkipToMain from './components/SkipToMain';

// Import the real AuthProvider
import { AuthProvider } from '../lib/hooks/useAuth';

// Enhanced SEO metadata configuration for maximum search visibility
// Enhanced SEO metadata configuration for maximum search visibility
export const metadata: Metadata = {
  title: {
    default: 'Find Trusted Local Tradesmen in Manchester | Verified & Insured | Mancunian Trades Post',
    template: '%s | Mancunian Trades Post - Manchester Tradespeople',
  },
  description: 'Connect with verified, insured tradespeople in Manchester. Get free quotes from local plumbers, electricians, builders, and more. AI-powered matching, transparent pricing, guaranteed quality work.',
  // Comprehensive keyword targeting for local Manchester trades
  keywords: [
    'Manchester tradesmen', 'local traders Manchester', 'verified tradespeople Manchester', 
    'Manchester builders', 'Manchester plumbers', 'Manchester electricians', 
    'Manchester heating engineers', 'Manchester roofers', 'Manchester painters', 
    'emergency tradesman Manchester', 'home repairs Manchester', 'trusted contractors Manchester', 
    'AI matching tradespeople', 'transparent quotes', 'insured traders'
  ],
  // Enhanced metadata for better search engine understanding
  authors: [{ name: 'Mancunian Trades Post', url: 'https://mancuniantradespost.co.uk' }],
  creator: 'Mancunian Trades Post',
  publisher: 'Mancunian Trades Post',
  category: 'Local Services',
  classification: 'Business Directory',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  ),
  alternates: { 
    canonical: '/',
    languages: {
      'en-GB': '/',
    }
  },
  openGraph: {
    title: 'Find Trusted Local Tradesmen in Manchester | Verified & Insured',
    description: 'Connect with verified, insured tradespeople in Manchester. Get free quotes from local plumbers, electricians, builders, and more. Guaranteed quality work.',
    siteName: 'Mancunian Trades Post',
    type: 'website',
    locale: 'en_GB',
    images: [{ 
      url: '/opengraph-image', 
      width: 1200, 
      height: 630,
      alt: 'Mancunian Trades Post - Find Trusted Local Tradesmen in Manchester'
    }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@MancunianTrades',
    title: 'Find Trusted Local Tradesmen in Manchester | Verified & Insured',
    description: 'Connect with verified, insured tradespeople in Manchester. Get free quotes and guaranteed quality work.',
    images: [{ 
      url: '/twitter-image', 
      width: 1200, 
      height: 630,
      alt: 'Mancunian Trades Post - Manchester Tradespeople'
    }],
  },
  icons: { 
    icon: '/favicon.svg',
    apple: '/apple-icon.png'
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0B122B',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const isTestEnv = process.env.NODE_ENV === 'test';
  return (
    <html lang="en" data-test-env={isTestEnv ? 'true' : undefined}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="dns-prefetch" href="//fonts.googleapis.com" />
        <link rel="dns-prefetch" href="//fonts.gstatic.com" />
        <link rel="preload" href="/favicon.svg" as="image" type="image/svg+xml" />
        <meta name="theme-color" content="#0B122B" />
        <meta name="format-detection" content="telephone=no" />
      </head>
      <body>
        <SkipToMain />
        <Suspense fallback={
          <div style={{height: '70px', background: 'var(--bg)', borderBottom: '1px solid var(--border)'}}></div>
        }>
          <Navigation />
        </Suspense>
        <AuthProvider>
          <main id="main-content" data-testid="main-content" tabIndex={-1}>{children}</main>
        </AuthProvider>
        <SkipScript />
        <PerformanceMonitor />
        <NavigationFlow />
        <Script id="structured-data" type="application/ld+json" strategy="afterInteractive">
          {`
            {
              "@context": "https://schema.org",
              "@type": "LocalBusiness",
              "name": "Mancunian Trades Post",
              "description": "AI-powered marketplace connecting homeowners with verified local tradespeople in Manchester",
              "url": "${process.env.NEXT_PUBLIC_SITE_URL || 'https://mancuniantradespost.com'}",
              "telephone": "+44-161-XXX-XXXX",
              "address": {
                "@type": "PostalAddress",
                "addressLocality": "Manchester",
                "addressRegion": "Greater Manchester",
                "addressCountry": "GB"
              },
              "geo": {
                "@type": "GeoCoordinates",
                "latitude": 53.4808,
                "longitude": -2.2426
              },
              "areaServed": {
                "@type": "City",
                "name": "Manchester"
              },
              "serviceType": "Trade Services Marketplace",
              "hasOfferCatalog": {
                "@type": "OfferCatalog",
                "name": "Trade Services",
                "itemListElement": [
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Plumbing Services"}},
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Electrical Services"}},
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Building Services"}},
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Heating Services"}},
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Roofing Services"}},
                  {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Painting Services"}}
                ]
              },
              "aggregateRating": {
                "@type": "AggregateRating",
                "ratingValue": "4.8",
                "reviewCount": "150+"
              }
            }
          `}
        </Script>
        <Script id="analytics-init" strategy="afterInteractive">
          {`
            (function(){
              if (typeof window === 'undefined') return;
              
              // Analytics click tracking
              document.addEventListener('click', function(e){
                const target = e.target.closest('[data-analytics-id]');
                if (!target) return;
                const id = target.getAttribute('data-analytics-id') || 'unknown';
                const props = {
                  id,
                  path: window.location.pathname,
                  href: target.getAttribute('href') || undefined
                };
                console.debug('[analytics]', 'click', props);
                if (window.plausible) window.plausible('click', { props });
              });

              // Enhanced scroll animations
              document.addEventListener('DOMContentLoaded', function() {
                if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
                
                const observer = new IntersectionObserver((entries) => {
                  entries.forEach(entry => {
                    if (entry.isIntersecting) {
                      entry.target.classList.add('revealed');
                      
                      // Stagger child animations
                      const children = entry.target.querySelectorAll('.step, .service-card, .benefit');
                      children.forEach((child, index) => {
                        setTimeout(() => {
                          child.classList.add('revealed');
                        }, index * 150);
                      });
                    }
                  });
                }, { 
                  threshold: 0.1, 
                  rootMargin: '0px 0px -50px 0px' 
                });

                // Observe all scroll-reveal elements
                document.querySelectorAll('.scroll-reveal').forEach(el => {
                  observer.observe(el);
                });

                // Performance tracking
                window.addEventListener('load', function() {
                  const navigation = performance.getEntriesByType('navigation')[0];
                  if (navigation) {
                    console.debug('[perf]', {
                      load_time: Math.round(navigation.loadEventEnd - navigation.loadEventStart),
                      dom_content_loaded: Math.round(navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart)
                    });
                  }
                });
              });
            })();
          `}
        </Script>
        <footer className="footer">
          <div className="container">
            <div className="footer-content">
              <span>© {new Date().getFullYear()} Mancunian Trades Post</span>
              <span>•</span>
              <Link href="/privacy">Privacy</Link>
              <span>•</span>
              <Link href="/terms">Terms</Link>
              <span>•</span>
              <Link href="/areas">Areas</Link>
              <span>•</span>
              <Link href="/faq">FAQ</Link>
              <span>•</span>
              <Link href="/about">About</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
