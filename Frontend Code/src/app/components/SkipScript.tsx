'use client';

import Script from 'next/script';

export default function SkipScript() {
  return <Script 
    id="skip-focus-script" 
    strategy="afterInteractive"
    dangerouslySetInnerHTML={{
      __html: `
        window.addEventListener('DOMContentLoaded', () => {
          const skipLink = document.querySelector('[data-testid="skip-link"]');
          const mainContent = document.querySelector('#main-content');

          if (skipLink && mainContent) {
            skipLink.addEventListener('click', (e) => {
              e.preventDefault();
              mainContent.setAttribute('tabindex', '-1');
              mainContent.focus();
              
              // Double-focus after a frame to ensure it works in all browsers
              requestAnimationFrame(() => {
                mainContent.focus();
              });
            });

            // Add blur handler to remove tabindex when focus leaves
            mainContent.addEventListener('blur', () => {
              mainContent.setAttribute('tabindex', '-1');
            });
          }
        });
      `
    }}
  />;
}