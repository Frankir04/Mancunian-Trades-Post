'use client';

import { AppProps } from 'next/app';
import ErrorBoundary from '@/components/ErrorBoundary';
import { useState, useEffect } from 'react';

// CSS imports
import '@/styles/globals.css';

export default function App({ Component, pageProps }: AppProps) {
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <ErrorBoundary>
      <Component {...pageProps} />
    </ErrorBoundary>
  );
}