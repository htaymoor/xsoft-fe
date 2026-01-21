import React from 'react';
import { cn } from '@/lib/utils';

interface CodeEditorProps {
  value?: string;
  onChange?: (value: string) => void;
  language?: string;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  rows?: number;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value = '',
  onChange,
  language = 'javascript',
  placeholder = 'Write code here...',
  className,
  disabled = false,
  rows = 10,
}) => {
  return (
    <div className={cn('border border-input rounded-md', className)}>
      <div className="flex items-center justify-between p-2 border-b border-input bg-muted">
        <span className="text-sm font-medium">{language}</span>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        rows={rows}
        className="w-full p-3 border-none resize-none focus:outline-none font-mono text-sm"
        style={{ whiteSpace: 'pre' }}
      />
    </div>
  );
};