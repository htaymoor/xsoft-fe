import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '../button';
import { Eye, Edit } from 'lucide-react';

interface MarkdownEditorProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export const MarkdownEditor: React.FC<MarkdownEditorProps> = ({
  value = '',
  onChange,
  placeholder = 'Write in Markdown...',
  className,
  disabled = false,
}) => {
  const [isPreview, setIsPreview] = useState(false);

  const renderMarkdown = (text: string) => {
    // Simple markdown renderer (basic)
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code>$1</code>')
      .replace(/\n/g, '<br>');
  };

  return (
    <div className={cn('border border-input rounded-md', className)}>
      <div className="flex items-center justify-between p-2 border-b border-input">
        <span className="text-sm font-medium">Markdown Editor</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsPreview(!isPreview)}
          disabled={disabled}
        >
          {isPreview ? <Edit className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </Button>
      </div>
      {isPreview ? (
        <div
          className="p-3 min-h-[100px] prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(value) }}
        />
      ) : (
        <textarea
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className="w-full p-3 min-h-[100px] border-none resize-none focus:outline-none"
          style={{ whiteSpace: 'pre-wrap' }}
        />
      )}
    </div>
  );
};