import React from 'react';
import { cn } from '@/lib/utils';

interface ToggleProps {
  pressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  className?: string;
  disabled?: boolean;
  children: React.ReactNode;
}

export const Toggle: React.FC<ToggleProps> = ({
  pressed = false,
  onPressedChange,
  className,
  disabled = false,
  children,
}) => {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={() => !disabled && onPressedChange?.(!pressed)}
      className={cn(
        'inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
        pressed ? 'bg-accent text-accent-foreground' : 'hover:bg-accent hover:text-accent-foreground',
        className
      )}
    >
      {children}
    </button>
  );
};