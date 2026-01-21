import React, { useState, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '../button';
import { Input } from '../input';

interface TimePickerProps {
  value?: string; // HH:MM format
  onChange?: (time: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export const TimePicker: React.FC<TimePickerProps> = ({
  value,
  onChange,
  placeholder = 'Select time',
  className,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [hour, setHour] = useState(value ? parseInt(value.split(':')[0]) : 12);
  const [minute, setMinute] = useState(value ? parseInt(value.split(':')[1]) : 0);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleTimeSelect = () => {
    const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    onChange?.(timeString);
    setIsOpen(false);
  };

  const formatTime = (time: string | undefined) => {
    if (!time) return '';
    return time;
  };

  return (
    <div className={cn('relative', className)}>
      <Input
        ref={inputRef}
        value={formatTime(value)}
        placeholder={placeholder}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        readOnly
        disabled={disabled}
        className="cursor-pointer"
      />
      {isOpen && (
        <div className="absolute z-50 mt-1 bg-popover border border-border rounded-md shadow-md p-4">
          <div className="flex space-x-4">
            <div>
              <label className="block text-sm font-medium mb-2">Hour</label>
              <select
                value={hour}
                onChange={(e) => setHour(parseInt(e.target.value))}
                className="w-full h-32 border border-input rounded px-2 py-1 overflow-y-auto"
              >
                {Array.from({ length: 24 }, (_, i) => (
                  <option key={i} value={i}>
                    {i.toString().padStart(2, '0')}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Minute</label>
              <select
                value={minute}
                onChange={(e) => setMinute(parseInt(e.target.value))}
                className="w-full h-32 border border-input rounded px-2 py-1 overflow-y-auto"
              >
                {Array.from({ length: 60 }, (_, i) => (
                  <option key={i} value={i}>
                    {i.toString().padStart(2, '0')}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <Button onClick={handleTimeSelect}>Select</Button>
          </div>
        </div>
      )}
    </div>
  );
};