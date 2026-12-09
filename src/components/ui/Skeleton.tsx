import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular' | 'card';
  width?: string | number;
  height?: string | number;
  lines?: number;
}

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, variant = 'text', width, height, lines = 1, ...props }, ref) => {
    const baseStyle = 'animate-pulse bg-surface-200 rounded';
    
    const variants = {
      text: 'h-4',
      circular: 'rounded-full',
      rectangular: 'rounded-lg',
      card: 'rounded-xl',
    };

    if (variant === 'text' && lines > 1) {
      return (
        <div ref={ref} className={cn('space-y-2', className)} {...props}>
          {Array.from({ length: lines }).map((_, i) => (
            <div
              key={i}
              className={cn(baseStyle, variants[variant])}
              style={{
                width: i === lines - 1 ? (width || '60%') : (width || '100%'),
              }}
            />
          ))}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(baseStyle, variants[variant], className)}
        style={{
          width: width || (variant === 'circular' ? undefined : '100%'),
          height: height || (variant === 'text' ? undefined : '100%'),
        }}
        {...props}
      />
    );
  }
);

Skeleton.displayName = 'Skeleton';

export function CardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-surface-200 shadow-card overflow-hidden p-6 animate-pulse space-y-4">
      <div className="flex items-center gap-4">
        <div className="animate-pulse w-12 h-12 rounded-full bg-surface-200" />
        <div className="flex-1 space-y-2">
          <div className="animate-pulse h-4 w-1/4 bg-surface-200 rounded" />
          <div className="animate-pulse h-3 w-1/3 bg-surface-200 rounded" />
        </div>
      </div>
      <div className="animate-pulse h-24 w-full bg-surface-200 rounded-xl" />
      <div className="flex gap-4">
        <div className="animate-pulse flex-1 h-4 bg-surface-200 rounded" />
        <div className="animate-pulse flex-1 h-4 bg-surface-200 rounded" />
        <div className="animate-pulse flex-1 h-4 bg-surface-200 rounded" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5, columns = 4 }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-surface-200 bg-white">
      <table className="w-full text-sm" role="table">
        <thead>
          <tr className="bg-surface-50 border-b border-surface-200">
            {Array.from({ length: columns }).map((_, i) => (
              <th key={i} scope="col" className="px-4 py-3">
                <div className="animate-pulse h-4 w-3/4 bg-surface-200 rounded" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-100">
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <tr key={rowIndex}>
              {Array.from({ length: columns }).map((_, colIndex) => (
                <td key={colIndex} className="px-4 py-3">
                  <div className="animate-pulse h-4 w-3/4 bg-surface-200 rounded" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ListSkeleton({ items = 5 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: items }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-4 bg-white rounded-xl border border-surface-200">
          <div className="animate-pulse w-12 h-12 rounded-full bg-surface-200" />
          <div className="flex-1 space-y-2">
            <div className="animate-pulse h-4 w-1/2 bg-surface-200 rounded" />
            <div className="animate-pulse h-3 w-1/3 bg-surface-200 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}