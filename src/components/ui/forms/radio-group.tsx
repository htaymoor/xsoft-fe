import React, { createContext, useContext } from 'react';
import { cn } from '@/lib/utils';

interface RadioGroupContextType {
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
}

const RadioGroupContext = createContext<RadioGroupContextType>({});

interface RadioGroupProps {
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
  disabled?: boolean;
  children: React.ReactNode;
}

interface RadioGroupItemProps {
  value: string;
  label: string;
  className?: string;
  disabled?: boolean;
}

export const RadioGroup: React.FC<RadioGroupProps> = ({
  value,
  onChange,
  className,
  disabled = false,
  children,
}) => {
  return (
    <RadioGroupContext.Provider value={{ value, onChange, disabled }}>
      <div className={cn('space-y-2', className)} role="radiogroup">
        {children}
      </div>
    </RadioGroupContext.Provider>
  );
};

export const RadioGroupItem: React.FC<RadioGroupItemProps> = ({
  value,
  label,
  className,
  disabled = false,
}) => {
  const { value: groupValue, onChange, disabled: groupDisabled } = useContext(RadioGroupContext);
  const isDisabled = groupDisabled || disabled;

  return (
    <label className={cn('flex items-center space-x-2 cursor-pointer', isDisabled && 'cursor-not-allowed opacity-50', className)}>
      <input
        type="radio"
        value={value}
        checked={groupValue === value}
        onChange={(e) => onChange?.(e.target.value)}
        disabled={isDisabled}
        className="w-4 h-4 text-primary border-gray-300 focus:ring-primary"
      />
      <span className="text-sm">{label}</span>
    </label>
  );
};