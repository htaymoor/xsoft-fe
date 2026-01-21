import React, { createContext, useContext } from 'react';
import { cn } from '@/lib/utils';
import { Toggle } from './toggle';

interface ToggleGroupContextType {
  value?: string[];
  onValueChange?: (value: string[]) => void;
  type?: 'single' | 'multiple';
}

const ToggleGroupContext = createContext<ToggleGroupContextType>({});

interface ToggleGroupProps {
  value?: string[];
  onValueChange?: (value: string[]) => void;
  type?: 'single' | 'multiple';
  className?: string;
  children: React.ReactNode;
}

interface ToggleGroupItemProps {
  value: string;
  className?: string;
  children: React.ReactNode;
}

export const ToggleGroup: React.FC<ToggleGroupProps> = ({
  value = [],
  onValueChange,
  type = 'single',
  className,
  children,
}) => {
  return (
    <ToggleGroupContext.Provider value={{ value, onValueChange, type }}>
      <div className={cn('flex items-center justify-center gap-1', className)}>
        {children}
      </div>
    </ToggleGroupContext.Provider>
  );
};

export const ToggleGroupItem: React.FC<ToggleGroupItemProps> = ({
  value,
  className,
  children,
}) => {
  const { value: groupValue = [], onValueChange, type } = useContext(ToggleGroupContext);
  const pressed = groupValue.includes(value);

  const handlePressedChange = (newPressed: boolean) => {
    if (type === 'single') {
      onValueChange?.(newPressed ? [value] : []);
    } else {
      if (newPressed) {
        onValueChange?.([...groupValue, value]);
      } else {
        onValueChange?.(groupValue.filter(v => v !== value));
      }
    }
  };

  return (
    <Toggle
      pressed={pressed}
      onPressedChange={handlePressedChange}
      className={className}
    >
      {children}
    </Toggle>
  );
};