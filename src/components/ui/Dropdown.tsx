import { useState, useRef, useEffect } from 'react';
import type { ReactNode, ReactElement, Ref } from 'react';
import { cn } from '../../utils/cn';
import { ChevronDown } from 'lucide-react';
import { Button } from './Button';

export interface DropdownItem {
  label: string;
  value: string;
  icon?: ReactNode;
  disabled?: boolean;
  danger?: boolean;
}

export interface DropdownProps {
  trigger: ReactNode;
  items: DropdownItem[];
  onSelect: (value: string, item: DropdownItem) => void;
  placement?: 'bottom' | 'top' | 'left' | 'right';
  align?: 'start' | 'end';
  disabled?: boolean;
}

export function Dropdown({
  trigger,
  items,
  onSelect,
  placement = 'bottom',
  align = 'start',
  disabled,
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        if (triggerRef.current && !triggerRef.current.contains(event.target as Node)) {
          setIsOpen(false);
        }
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleItemClick = (item: DropdownItem) => {
    if (!item.disabled) {
      onSelect(item.value, item);
      setIsOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      triggerRef.current?.focus();
    }
  };

  const placements = {
    bottom: 'top-full mt-1',
    top: 'bottom-full mb-1',
    left: 'right-full mr-1',
    right: 'left-full ml-1',
  };

  const aligns = {
    start: 'left-0',
    end: 'right-0',
  };

  const triggerElement = typeof trigger === 'object' && trigger !== null && 'props' in trigger && (trigger as ReactElement<{ onClick?: unknown }>).props?.onClick
    ? trigger
    : (
      <Button
        ref={triggerRef as Ref<HTMLButtonElement>}
        variant="outline"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className="w-full justify-between"
      >
        {trigger}
        <ChevronDown className={cn('w-4 h-4 flex-shrink-0', isOpen && 'rotate-180')} />
      </Button>
    );

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      <div ref={triggerRef as Ref<HTMLDivElement>}>
        {triggerElement}
      </div>

      {isOpen && (
        <div
          className={cn(
            'fixed z-50 min-w-[200px] bg-white rounded-xl border border-surface-200 shadow-elevated animate-slide-down',
            'py-1',
            placements[placement],
            aligns[align]
          )}
          role="menu"
          onKeyDown={handleKeyDown}
        >
          {items.map((item) => (
            <button
              key={item.value}
              onClick={() => handleItemClick(item)}
              disabled={item.disabled}
              role="menuitem"
              tabIndex={-1}
              className={cn(
                'w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 transition-colors',
                'focus-visible:outline-none focus-visible:bg-surface-100',
                item.danger ? 'text-red-600 hover:bg-red-50' : 'text-surface-700 hover:bg-surface-50',
                item.disabled && 'opacity-50 cursor-not-allowed'
              )}
            >
              {item.icon && <span className="w-5 h-5 flex-shrink-0">{item.icon}</span>}
              <span className="flex-1">{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: Array<{ label: string; value: string; disabled?: boolean }>;
  placeholder?: string;
  label?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
  name?: string;
  required?: boolean;
}

export function Select({
  value,
  onChange,
  options,
  placeholder,
  label,
  error,
  disabled,
  className,
  name,
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div className={cn('relative w-full', className)} ref={selectRef}>
      {label && <label className="block text-sm font-medium text-surface-700 mb-1.5">{label}</label>}
      {name && <input type="hidden" name={name} value={value} />}
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={cn(
          'w-full flex items-center px-4 py-3 rounded-xl border bg-white text-left transition-all duration-200',
          'focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus-visible:outline-none',
          'disabled:bg-surface-50 disabled:cursor-not-allowed',
          error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : 'border-surface-300',
          value ? 'text-surface-900' : 'text-surface-500'
        )}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="flex-1 truncate">{value ? selectedOption?.label : placeholder}</span>
        <ChevronDown className={cn('w-4 h-4 flex-shrink-0 ml-2 text-surface-400', isOpen && 'rotate-180')} />
      </button>
      {isOpen && (
        <div className="absolute z-50 mt-1 w-full max-h-60 overflow-auto bg-white rounded-xl border border-surface-200 shadow-elevated animate-slide-down py-1">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                onChange(option.value);
                setIsOpen(false);
              }}
              disabled={option.disabled}
              role="option"
              aria-selected={value === option.value}
              className={cn(
                'w-full px-4 py-2.5 text-left text-sm transition-colors',
                'focus-visible:outline-none focus-visible:bg-surface-100',
                value === option.value ? 'bg-primary-50 text-primary-700' : 'text-surface-700 hover:bg-surface-50',
                option.disabled && 'opacity-50 cursor-not-allowed'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
      {error && <p className="mt-1.5 text-sm text-red-600" role="alert">{error}</p>}
    </div>
  );
}