import type { HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'low' | 'moderate' | 'high' | 'draft' | 'saved' | 'approved' | 'pending' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md';
  dot?: boolean;
}

export function Badge(
  { className, variant = 'default', size = 'md', dot, children, ...props }: BadgeProps
) {
  const variants = {
    default: 'bg-surface-100 text-surface-700 border border-surface-200',
    low: 'bg-green-50 text-green-700 border border-green-200',
    moderate: 'bg-amber-50 text-amber-700 border border-amber-200',
    high: 'bg-red-50 text-red-700 border border-red-200',
    draft: 'bg-surface-100 text-surface-600 border border-surface-200',
    saved: 'bg-blue-50 text-blue-700 border border-blue-200',
    approved: 'bg-green-50 text-green-700 border border-green-200',
    pending: 'bg-amber-50 text-amber-700 border border-amber-200',
    success: 'bg-green-50 text-green-700 border border-green-200',
    warning: 'bg-amber-50 text-amber-700 border border-amber-200',
    danger: 'bg-red-50 text-red-700 border border-red-200',
    info: 'bg-blue-50 text-blue-700 border border-blue-200',
  };
  
  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-0.5 text-xs',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium border',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-full',
            variant === 'low' && 'bg-green-500',
            variant === 'moderate' && 'bg-amber-500',
            variant === 'high' && 'bg-red-500',
            variant === 'approved' && 'bg-green-500',
            variant === 'pending' && 'bg-amber-500',
            variant === 'draft' && 'bg-surface-400',
            variant === 'saved' && 'bg-blue-500',
            variant === 'success' && 'bg-green-500',
            variant === 'warning' && 'bg-amber-500',
            variant === 'danger' && 'bg-red-500',
            variant === 'info' && 'bg-blue-500',
            variant === 'default' && 'bg-surface-400',
          )}
        />
      )}
      {children}
    </span>
  );
}