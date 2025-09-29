'use client';

import { useEffect, useRef } from 'react';

export default function SkipToMain() {
  const skipLinkRef = useRef<HTMLAnchorElement>(null);
  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    // Get reference to main content
    mainRef.current = document.getElementById('main-content');

    const handleClick = (e: MouseEvent) => {
      e.preventDefault();
      if (mainRef.current) {
        mainRef.current.setAttribute('tabindex', '-1');
        mainRef.current.focus();
      }
    };

    if (skipLinkRef.current && mainRef.current) {
      skipLinkRef.current.addEventListener('click', handleClick);
    }

    return () => {
      if (skipLinkRef.current) {
        skipLinkRef.current.removeEventListener('click', handleClick);
      }
    };
  }, []);

  return (
    <a
      href="#main-content"
      ref={skipLinkRef}
      className="skip-link"
      data-testid="skip-link"
    >
      Skip to content
    </a>
  );
}