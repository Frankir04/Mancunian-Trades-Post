'use client';

import Navigation from './Navigation';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="skip-link" data-testid="skip-link">
        Skip to content
      </a>
      <Navigation />
      <main id="main" data-testid="main-content">
        {children}
      </main>
    </>
  );
}