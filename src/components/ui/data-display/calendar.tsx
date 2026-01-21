import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '../button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CalendarProps {
  value?: Date;
  onChange?: (date: Date) => void;
  className?: string;
}

export const Calendar: React.FC<CalendarProps> = ({
  value,
  onChange,
  className,
}) => {
  const [currentMonth, setCurrentMonth] = useState(value ? new Date(value.getFullYear(), value.getMonth()) : new Date());

  const daysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const firstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const handleDateClick = (day: number) => {
    const selectedDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    onChange?.(selectedDate);
  };

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const renderCalendar = () => {
    const days = daysInMonth(currentMonth);
    const firstDay = firstDayOfMonth(currentMonth);
    const calendarDays = [];

    // Previous month days
    for (let i = 0; i < firstDay; i++) {
      calendarDays.push(<div key={`prev-${i}`} className="text-gray-400 p-2"></div>);
    }

    // Current month days
    for (let day = 1; day <= days; day++) {
      const isSelected = value && value.getDate() === day && value.getMonth() === currentMonth.getMonth() && value.getFullYear() === currentMonth.getFullYear();
      const isToday = new Date().toDateString() === new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day).toDateString();
      calendarDays.push(
        <button
          key={day}
          onClick={() => handleDateClick(day)}
          className={cn(
            'w-8 h-8 rounded hover:bg-accent hover:text-accent-foreground text-center',
            isSelected && 'bg-primary text-primary-foreground',
            isToday && 'border border-primary'
          )}
        >
          {day}
        </button>
      );
    }

    return calendarDays;
  };

  return (
    <div className={cn('border rounded-md p-4', className)}>
      <div className="flex items-center justify-between mb-4">
        <Button variant="ghost" size="sm" onClick={handlePrevMonth}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="font-medium">
          {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </span>
        <Button variant="ghost" size="sm" onClick={handleNextMonth}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
          <div key={day} className="font-medium text-muted-foreground p-2">
            {day}
          </div>
        ))}
        {renderCalendar()}
      </div>
    </div>
  );
};