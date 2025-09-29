'use client';

import { useEffect } from 'react';

export default function InteractiveChips() {
  useEffect(() => {
    const chips = document.querySelectorAll('.interactive-chip');
    
    chips.forEach(chip => {
      chip.addEventListener('click', (e) => {
        const service = (e.target as HTMLElement).dataset.service;
        if (service) {
          // Smooth scroll to job form
          const startSection = document.querySelector('#start');
          if (startSection) {
            startSection.scrollIntoView({ 
              behavior: 'smooth',
              block: 'center'
            });
            
            // Pre-fill the form with selected service
            setTimeout(() => {
              const serviceInput = document.querySelector('input[name="service"]') as HTMLInputElement;
              if (serviceInput) {
                serviceInput.value = service;
                serviceInput.focus();
              }
            }, 800);
          }
        }
      });
      
      // Add ripple effect
      chip.addEventListener('mousedown', (e) => {
        const mouseEvent = e as MouseEvent;
        const rect = chip.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = mouseEvent.clientX - rect.left - size / 2;
        const y = mouseEvent.clientY - rect.top - size / 2;
        
        const ripple = document.createElement('span');
        ripple.style.cssText = `
          position: absolute;
          width: ${size}px;
          height: ${size}px;
          left: ${x}px;
          top: ${y}px;
          background: rgba(255, 209, 0, 0.3);
          border-radius: 50%;
          transform: scale(0);
          animation: ripple 0.6s linear;
          pointer-events: none;
        `;
        
        chip.appendChild(ripple);
        
        setTimeout(() => {
          ripple.remove();
        }, 600);
      });
    });
    
    // Add CSS for ripple animation
    const style = document.createElement('style');
    style.textContent = `
      @keyframes ripple {
        to {
          transform: scale(4);
          opacity: 0;
        }
      }
      .interactive-chip {
        position: relative;
        overflow: hidden;
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return null;
}