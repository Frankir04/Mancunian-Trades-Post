import React from 'react';

export interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical';
}

export function Separator({ 
  className = '', 
  orientation = 'horizontal',
  ...props 
}: SeparatorProps) {
  const orientationClasses = {
    horizontal: 'h-px w-full',
    vertical: 'w-px h-full'
  };

  return (
    <div 
      className={`bg-gray-200 ${orientationClasses[orientation]} ${className}`}
      {...props}
    />
  );
}