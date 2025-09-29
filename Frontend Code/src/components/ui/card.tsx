import * as React from "react"
import { cn } from "@/lib/utils"

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass' | 'elevated' | 'manchester' | 'minimal';
  hoverable?: boolean;
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', hoverable = false, ...props }, ref) => {
    const baseClasses = "rounded-xl transition-all duration-300 group relative overflow-hidden";
    
    const variantClasses = {
      default: "bg-gray-900 border border-gray-800 text-gray-100 shadow-lg",
      
      glass: "bg-black/40 border border-white/10 text-gray-100 backdrop-blur-md shadow-xl",
      
      elevated: "bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 text-gray-100 shadow-2xl shadow-black/50",
      
      manchester: "bg-gradient-to-br from-gray-900 via-gray-800 to-yellow-900/20 border border-yellow-500/20 text-gray-100 shadow-xl shadow-yellow-500/10",
      
      minimal: "bg-transparent border-0 text-gray-100"
    };

    const hoverClasses = hoverable ? {
      default: "hover:shadow-xl hover:border-gray-700 hover:-translate-y-1 hover:scale-[1.02]",
      glass: "hover:bg-black/50 hover:border-white/20 hover:shadow-2xl hover:-translate-y-1",
      elevated: "hover:shadow-3xl hover:shadow-black/60 hover:-translate-y-2 hover:scale-[1.02]",
      manchester: "hover:shadow-2xl hover:shadow-yellow-500/20 hover:border-yellow-400/30 hover:-translate-y-1",
      minimal: "hover:bg-white/5"
    } : {};

    return (
      <div
        ref={ref}
        className={cn(
          baseClasses,
          variantClasses[variant],
          hoverable && hoverClasses[variant],
          className
        )}
        {...props}
      >
        {/* Subtle gradient overlay for enhanced depth */}
        {variant !== 'minimal' && (
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent pointer-events-none" />
        )}
        
        {/* Manchester variant glow effect */}
        {variant === 'manchester' && (
          <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 via-transparent to-yellow-600/5 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        )}
        
        {props.children}
      </div>
    )
  }
)
Card.displayName = "Card"

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex flex-col space-y-2 p-6", className)} {...props} />
))
CardHeader.displayName = "CardHeader"

const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn("text-xl font-bold leading-tight tracking-tight bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent", className)}
    {...props}
  />
))
CardTitle.displayName = "CardTitle"

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-gray-400 leading-relaxed", className)}
    {...props}
  />
))
CardDescription.displayName = "CardDescription"

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
))
CardContent.displayName = "CardContent"

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex items-center justify-between p-6 pt-0 border-t border-gray-800", className)} {...props} />
))
CardFooter.displayName = "CardFooter"

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }
export type { CardProps }