'use client';

import React, { ButtonHTMLAttributes, ReactNode, forwardRef } from 'react';
import { LoadingSpinner } from './LoadingStates';

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  variant?: 'default' | 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger' | 'success';
  size?: 'sm' | 'small' | 'medium' | 'large';
  loading?: boolean;
  loadingText?: string;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  className?: string;
  children: ReactNode;
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ 
    variant = 'primary', 
    size = 'medium', 
    loading = false,
    loadingText,
    startIcon,
    endIcon,
    className = '',
    children,
    disabled,
    asChild = false,
    ...props 
  }, ref) => {
    const baseClasses = 'inline-flex items-center justify-center font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed';
    
    const variantClasses = {
      default: 'bg-blue-600 hover:bg-blue-700 text-white border border-transparent focus:ring-blue-500',
      primary: 'bg-blue-600 hover:bg-blue-700 text-white border border-transparent focus:ring-blue-500',
      secondary: 'bg-gray-600 hover:bg-gray-700 text-white border border-transparent focus:ring-gray-500',
      ghost: 'bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 focus:ring-gray-500',
      outline: 'bg-transparent hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 focus:ring-gray-500',
      danger: 'bg-red-600 hover:bg-red-700 text-white border border-transparent focus:ring-red-500',
      success: 'bg-green-600 hover:bg-green-700 text-white border border-transparent focus:ring-green-500'
    };
    
    const sizeClasses = {
      sm: 'px-3 py-1.5 text-sm gap-1.5',
      small: 'px-3 py-1.5 text-sm gap-1.5',
      medium: 'px-4 py-2 text-sm gap-2',
      large: 'px-6 py-3 text-base gap-2'
    };

    const isDisabled = disabled || loading;
    const displayText = loading && loadingText ? loadingText : children;
    const spinnerSize = size === 'small' || size === 'sm' ? 'small' : 'medium';
    const buttonClasses = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;

    // Handle asChild pattern (render children as the button element)
    if (asChild && React.isValidElement(children)) {
      return React.cloneElement(children, {
        ...children.props,
        className: `${buttonClasses} ${children.props.className || ''}`,
        disabled: isDisabled,
        ref,
        ...props,
      });
    }

    return (
      <button
        ref={ref}
        className={buttonClasses}
        disabled={isDisabled}
        {...props}
      >
        {loading ? (
          <>
            <LoadingSpinner size={spinnerSize} className="mr-2" />
            {displayText}
          </>
        ) : (
          <>
            {startIcon && <span className="flex-shrink-0">{startIcon}</span>}
            {displayText}
            {endIcon && <span className="flex-shrink-0">{endIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger';
  size?: 'sm' | 'small' | 'medium' | 'large';
  loading?: boolean;
  icon: ReactNode;
  className?: string;
  'aria-label': string; // Required for accessibility
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ 
    variant = 'ghost', 
    size = 'medium', 
    loading = false,
    icon,
    className = '',
    disabled,
    ...props 
  }, ref) => {
    const baseClasses = 'inline-flex items-center justify-center rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed';
    
    const variantClasses = {
      primary: 'bg-blue-600 hover:bg-blue-700 text-white focus:ring-blue-500',
      secondary: 'bg-gray-600 hover:bg-gray-700 text-white focus:ring-gray-500',
      ghost: 'bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 focus:ring-gray-500',
      outline: 'bg-transparent hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-600 hover:text-gray-900 dark:hover:text-gray-100 focus:ring-gray-500',
      danger: 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500'
    };
    
    const sizeClasses = {
      sm: 'p-1.5',
      small: 'p-1.5',
      medium: 'p-2',
      large: 'p-3'
    };

    const iconSizeClasses = {
      sm: 'w-4 h-4',
      small: 'w-4 h-4',
      medium: 'w-5 h-5',
      large: 'w-6 h-6'
    };

    const isDisabled = disabled || loading;
    const spinnerSize = size === 'small' ? 'small' : 'medium';

    return (
      <button
        ref={ref}
        className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
        disabled={isDisabled}
        {...props}
      >
        {loading ? (
          <LoadingSpinner size={spinnerSize} />
        ) : (
          <span className={iconSizeClasses[size]}>{icon}</span>
        )}
      </button>
    );
  }
);

IconButton.displayName = 'IconButton';

interface ButtonGroupProps {
  children: ReactNode;
  className?: string;
  orientation?: 'horizontal' | 'vertical';
  spacing?: 'none' | 'small' | 'medium' | 'large';
  size?: 'sm' | 'small' | 'medium' | 'large';
}

export function ButtonGroup({ 
  children, 
  className = '', 
  orientation = 'horizontal',
  spacing = 'small',
  size
}: ButtonGroupProps) {
  const orientationClasses = {
    horizontal: 'flex flex-row',
    vertical: 'flex flex-col'
  };
  
  const spacingClasses = {
    none: 'gap-0',
    small: 'gap-2',
    medium: 'gap-4',
    large: 'gap-6'
  };

  return (
    <div className={`${orientationClasses[orientation]} ${spacingClasses[spacing]} ${className}`}>
      {children}
    </div>
  );
}

// Floating Action Button for mobile interfaces
interface FABProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  icon: ReactNode;
  className?: string;
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  'aria-label': string;
}

export const FAB = forwardRef<HTMLButtonElement, FABProps>(
  ({ 
    icon,
    className = '',
    position = 'bottom-right',
    ...props 
  }, ref) => {
    const baseClasses = 'fixed z-50 w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 flex items-center justify-center';
    
    const positionClasses = {
      'bottom-right': 'bottom-6 right-6',
      'bottom-left': 'bottom-6 left-6',
      'top-right': 'top-6 right-6',
      'top-left': 'top-6 left-6'
    };

    return (
      <button
        ref={ref}
        className={`${baseClasses} ${positionClasses[position]} ${className}`}
        {...props}
      >
        <span className="w-6 h-6">{icon}</span>
      </button>
    );
  }
);

FAB.displayName = 'FAB';