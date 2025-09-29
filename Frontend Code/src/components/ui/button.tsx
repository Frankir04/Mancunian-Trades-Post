import React from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link' | 'manchester' | 'glow' | 'glass';
  size?: 'default' | 'sm' | 'lg' | 'icon' | 'xl';
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  children: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ 
    className, 
    variant = 'default', 
    size = 'default', 
    loading = false,
    leftIcon,
    rightIcon,
    children,
    disabled,
    ...props 
  }, ref) => {
    const baseClasses = 'inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-250 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 relative overflow-hidden group active:scale-[0.98] hover:scale-[1.02]';
    
    const variantClasses = {
      default: 'bg-yellow-500 text-black hover:bg-yellow-400 focus-visible:ring-yellow-500 shadow-lg hover:shadow-xl hover:shadow-yellow-500/25',
      
      manchester: 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-black hover:from-yellow-300 hover:to-yellow-500 shadow-lg hover:shadow-xl hover:shadow-yellow-500/30 border border-yellow-400/50',
      
      glow: 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-black shadow-lg shadow-yellow-500/30 hover:shadow-xl hover:shadow-yellow-500/50 border border-yellow-400/50 before:absolute before:inset-0 before:bg-gradient-to-r before:from-white/20 before:via-transparent before:to-transparent before:opacity-0 hover:before:opacity-100 before:transition-opacity before:duration-300',
      
      glass: 'bg-white/10 text-white border border-white/20 backdrop-blur-sm hover:bg-white/20 hover:border-white/30 shadow-lg hover:shadow-xl',
      
      destructive: 'bg-red-500 text-white hover:bg-red-600 focus-visible:ring-red-500 shadow-lg hover:shadow-xl hover:shadow-red-500/25',
      
      outline: 'border border-yellow-500/50 bg-transparent text-yellow-400 hover:bg-yellow-500/10 hover:border-yellow-400 hover:text-yellow-300 shadow-sm hover:shadow-lg',
      
      secondary: 'bg-gray-800 text-gray-100 hover:bg-gray-700 border border-gray-700 hover:border-gray-600 shadow-lg hover:shadow-xl',
      
      ghost: 'text-yellow-400 hover:bg-yellow-500/10 hover:text-yellow-300 rounded-lg',
      
      link: 'text-yellow-400 hover:text-yellow-300 underline-offset-4 hover:underline p-0 h-auto font-medium',
    };

    const sizeClasses = {
      default: 'h-11 px-6 py-3 text-sm',
      sm: 'h-9 px-4 py-2 text-sm',
      lg: 'h-12 px-8 py-3 text-base',
      xl: 'h-14 px-10 py-4 text-lg',
      icon: 'h-11 w-11 p-0',
    };

    const isDisabled = disabled || loading;

    return (
      <button
        className={cn(
          baseClasses,
          variantClasses[variant],
          sizeClasses[size],
          isDisabled && 'opacity-50 cursor-not-allowed hover:scale-100 active:scale-100',
          className
        )}
        ref={ref}
        disabled={isDisabled}
        {...props}
      >
        {/* Animated background effect */}
        {(variant === 'manchester' || variant === 'glow') && (
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out" />
        )}
        
        {/* Loading spinner */}
        {loading && (
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
        )}
        
        {/* Left icon */}
        {!loading && leftIcon && (
          <span className="mr-2 flex-shrink-0">{leftIcon}</span>
        )}
        
        {/* Button content */}
        <span className={cn(
          'flex items-center',
          loading && 'opacity-75'
        )}>
          {children}
        </span>
        
        {/* Right icon */}
        {!loading && rightIcon && (
          <span className="ml-2 flex-shrink-0 group-hover:translate-x-0.5 transition-transform duration-200">{rightIcon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button };
export type { ButtonProps };
export default Button;