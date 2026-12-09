import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';

export interface Column<T> {
  key: string;
  header: string;
  render?: (row: T, index: number) => ReactNode;
  className?: string;
  headerClassName?: string;
}

export interface TableProps<T> {
  data: T[];
  columns: Column<T>[];
  keyExtractor: (row: T) => string | number;
  emptyMessage?: string;
  emptyIcon?: ReactNode;
  striped?: boolean;
  hoverable?: boolean;
  className?: string;
  onRowClick?: (row: T) => void;
}

export function Table<T>({
  data,
  columns,
  keyExtractor,
  emptyMessage = 'No data available',
  emptyIcon,
  striped = true,
  hoverable = true,
  className,
  onRowClick,
}: TableProps<T>) {
  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
        {emptyIcon && <div className="w-16 h-16 text-surface-300 mb-4">{emptyIcon}</div>}
        <p className="text-lg font-semibold text-surface-900 mb-1">No data found</p>
        <p className="text-surface-500 max-w-sm">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={cn('overflow-x-auto rounded-xl border border-surface-200 bg-white', className)}>
      <table className="w-full text-sm" role="table">
        <thead>
          <tr className="bg-surface-50 border-b border-surface-200">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  'px-4 py-3 text-left font-semibold text-surface-600',
                  column.headerClassName
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-100">
          {data.map((row, rowIndex) => (
            <tr
              key={keyExtractor(row)}
              className={cn(
                hoverable && 'hover:bg-surface-50 transition-colors',
                striped && rowIndex % 2 === 1 && 'bg-surface-50/50',
                onRowClick && 'cursor-pointer'
              )}
              onClick={() => onRowClick?.(row)}
            >
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={cn('px-4 py-3 text-surface-900', column.className)}
                >
                  {column.render ? column.render(row, rowIndex) : String((row as Record<string, unknown>)[column.key] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface SimpleTableProps {
  headers: string[];
  rows: (string | number | ReactNode)[][];
  emptyMessage?: string;
  className?: string;
}

export function SimpleTable({ headers, rows, emptyMessage = 'No data available', className }: SimpleTableProps) {
  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
        <p className="text-lg font-semibold text-surface-900 mb-1">No data found</p>
        <p className="text-surface-500 max-w-sm">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={cn('overflow-x-auto rounded-xl border border-surface-200 bg-white', className)}>
      <table className="w-full text-sm" role="table">
        <thead>
          <tr className="bg-surface-50 border-b border-surface-200">
            {headers.map((header, index) => (
              <th key={index} scope="col" className="px-4 py-3 text-left font-semibold text-surface-600">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-100">
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className={rowIndex % 2 === 1 ? 'bg-surface-50/50' : ''}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="px-4 py-3 text-surface-900">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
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