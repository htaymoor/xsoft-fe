import React, { useState, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '../button';
import { Input } from '../input';

interface ColorPickerProps {
  value?: string;
  onChange?: (color: string) => void;
  className?: string;
  disabled?: boolean;
}

const predefinedColors = [
  '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF',
  '#800000', '#008000', '#000080', '#808000', '#800080', '#008080', '#C0C0C0', '#808080',
];

export const ColorPicker: React.FC<ColorPickerProps> = ({
  value = '#000000',
  onChange,
  className,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleColorSelect = (color: string) => {
    onChange?.(color);
    setIsOpen(false);
  };

  return (
    <div className={cn('relative', className)}>
      <div className="flex items-center space-x-2">
        <div
          className="w-10 h-10 border border-input rounded cursor-pointer"
          style={{ backgroundColor: value }}
          onClick={() => !disabled && setIsOpen(!isOpen)}
        />
        <Input
          ref={inputRef}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder="#000000"
          disabled={disabled}
          className="w-24"
        />
      </div>
      {isOpen && (
        <div className="absolute z-50 mt-2 bg-popover border border-border rounded-md shadow-md p-4">
          <div className="grid grid-cols-4 gap-2 mb-4">
            {predefinedColors.map((color) => (
              <button
                key={color}
                onClick={() => handleColorSelect(color)}
                className="w-8 h-8 border border-gray-300 rounded"
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
          <input
            type="color"
            value={value}
            onChange={(e) => handleColorSelect(e.target.value)}
            className="w-full h-10 border border-input rounded"
          />
        </div>
      )}
    </div>
  );
};