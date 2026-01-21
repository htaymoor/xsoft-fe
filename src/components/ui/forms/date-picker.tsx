import React, { useState, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '../button';
import { Input } from '../input';

interface DatePickerProps {
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  value,
  onChange,
  placeholder = 'Select date',
  className,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(value ? new Date(value.getFullYear(), value.getMonth()) : new Date());
  const inputRef = useRef<HTMLInputElement>(null);

  const daysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const firstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const handleDateClick = (day: number) => {
    const selectedDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    onChange?.(selectedDate);
    setIsOpen(false);
  };

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const formatDate = (date: Date | undefined) => {
    if (!date) return '';
    return date.toLocaleDateString();
  };

  const renderCalendar = () => {
    const days = daysInMonth(currentMonth);
    const firstDay = firstDayOfMonth(currentMonth);
    const calendarDays = [];

    // Previous month days
    for (let i = 0; i < firstDay; i++) {
      calendarDays.push(<div key={`prev-${i}`} className="text-gray-400"></div>);
    }

    // Current month days
    for (let day = 1; day <= days; day++) {
      const isSelected = value && value.getDate() === day && value.getMonth() === currentMonth.getMonth() && value.getFullYear() === currentMonth.getFullYear();
      calendarDays.push(
        <button
          key={day}
          onClick={() => handleDateClick(day)}
          className={cn(
            'w-8 h-8 rounded hover:bg-accent hover:text-accent-foreground',
            isSelected && 'bg-primary text-primary-foreground'
          )}
        >
          {day}
        </button>
      );
    }

    return calendarDays;
  };

  return (
    <div className={cn('relative', className)}>
      <Input
        ref={inputRef}
        value={formatDate(value)}
        placeholder={placeholder}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        readOnly
        disabled={disabled}
        className="cursor-pointer"
      />
      {isOpen && (
        <div className="absolute z-50 mt-1 bg-popover border border-border rounded-md shadow-md p-4">
          <div className="flex items-center justify-between mb-4">
            <Button variant="ghost" size="sm" onClick={handlePrevMonth}>
              ‹
            </Button>
            <span className="font-medium">
              {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </span>
            <Button variant="ghost" size="sm" onClick={handleNextMonth}>
              ›
            </Button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-sm">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
              <div key={day} className="font-medium text-muted-foreground">
                {day}
              </div>
            ))}
            {renderCalendar()}
          </div>
        </div>
      )}
    </div>
  );
};