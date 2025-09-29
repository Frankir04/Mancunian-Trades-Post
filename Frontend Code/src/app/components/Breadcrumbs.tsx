'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Home } from 'lucide-react';
import styles from './Breadcrumbs.module.css';

interface BreadcrumbItem {
  label: string;
  href: string;
  icon?: React.ReactNode;
}

interface BreadcrumbsProps {
  customItems?: BreadcrumbItem[];
  className?: string;
}

export default function Breadcrumbs({ customItems, className = '' }: BreadcrumbsProps) {
  // Ensure we always work with a string (TypeScript sometimes infers possible null)
  const rawPathname = usePathname();
  const pathname = rawPathname || '/';

  const breadcrumbItems = useMemo(() => {
    if (customItems) {
      return customItems;
    }

    // Generate breadcrumbs from pathname
  const pathSegments = pathname.split('/').filter(Boolean);
    const items: BreadcrumbItem[] = [
      {
        label: 'Home',
        href: '/',
        icon: <Home size={16} />
      }
    ];

    // Build breadcrumbs based on path segments
    let currentPath = '';
    
    pathSegments.forEach((segment, index) => {
      currentPath += `/${segment}`;
      
      // Skip adding the current page as a link
      if (index === pathSegments.length - 1) {
        return;
      }

      let label = segment;
      
      // Custom labels for known paths
      const pathLabels: Record<string, string> = {
        'trader': 'Trader',
        'dashboard': 'Dashboard',
        'quote-builder': 'Quote Builder',
        'lead-quality': 'Lead Quality',
        'payments': 'Billing & Payments',
        'settings': 'Settings',
        'onboarding': 'Getting Started',
        'signup': 'Sign Up',
        'homeowners': 'Homeowners',
        'about': 'About',
        'pricing': 'Pricing',
        'auth': 'Authentication',
        'login': 'Sign In',
        'register': 'Register'
      };

      if (pathLabels[segment]) {
        label = pathLabels[segment];
      } else {
        // Convert kebab-case to title case
        label = segment
          .split('-')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ');
      }

      items.push({
        label,
        href: currentPath
      });
    });

    // Add current page as non-clickable item
    if (pathSegments.length > 0) {
      const currentSegment = pathSegments[pathSegments.length - 1];
      const pathLabels: Record<string, string> = {
        'dashboard': 'Dashboard',
        'quote-builder': 'Quote Builder',
        'lead-quality': 'Lead Quality',
        'payments': 'Billing & Payments',
        'settings': 'Settings',
        'onboarding': 'Getting Started',
        'signup': 'Sign Up'
      };

      let currentLabel = pathLabels[currentSegment] || currentSegment
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');

      items.push({
        label: currentLabel,
        href: pathname
      });
    }

    return items;
  }, [pathname, customItems]);

  // Don't show breadcrumbs on home page or if only one item
  if (pathname === '/' || breadcrumbItems.length <= 1) {
    return null;
  }

  return (
    <nav
      className={`${styles.breadcrumbs} ${className}`.trim()}
      aria-label="Breadcrumb navigation"
      data-testid="breadcrumbs-nav"
    >
      <ol className={styles['breadcrumb-list']} data-testid="breadcrumb-list">
        {breadcrumbItems.map((item, index) => {
          const isLast = index === breadcrumbItems.length - 1;
          return (
            <li
              key={item.href}
              className={styles['breadcrumb-item']}
              data-testid={`breadcrumb-item-${index}`}
            >
              {!isLast ? (
                <>
                  <Link
                    href={item.href}
                    className={styles['breadcrumb-link']}
                    aria-label={`Navigate to ${item.label}`}
                    data-testid={`breadcrumb-link-${index}`}
                  >
                    {item.icon && (
                      <span className={styles['breadcrumb-icon']}>
                        {item.icon}
                      </span>
                    )}
                    <span className={styles['breadcrumb-text']}>{item.label}</span>
                  </Link>
                  <ChevronRight
                    size={14}
                    className={styles['breadcrumb-separator']}
                    aria-hidden="true"
                  />
                </>
              ) : (
                <span
                  className={styles['breadcrumb-current']}
                  aria-current="page"
                  data-testid="breadcrumb-current"
                >
                  {item.icon && (
                    <span className={styles['breadcrumb-icon']}>
                      {item.icon}
                    </span>
                  )}
                  <span className={styles['breadcrumb-text']}>{item.label}</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}