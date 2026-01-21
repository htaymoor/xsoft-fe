import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '../button';
import { ChevronDown } from 'lucide-react';

interface NavigationMenuItem {
  label: string;
  href?: string;
  children?: NavigationMenuItem[];
}

interface NavigationMenuProps {
  items: NavigationMenuItem[];
  className?: string;
}

export const NavigationMenu: React.FC<NavigationMenuProps> = ({
  items,
  className,
}) => {
  const [openMenus, setOpenMenus] = useState<Set<string>>(new Set());

  const toggleMenu = (label: string) => {
    const newOpenMenus = new Set(openMenus);
    if (newOpenMenus.has(label)) {
      newOpenMenus.delete(label);
    } else {
      newOpenMenus.add(label);
    }
    setOpenMenus(newOpenMenus);
  };

  const renderMenuItem = (item: NavigationMenuItem, depth = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isOpen = openMenus.has(item.label);

    return (
      <div key={item.label} className={cn('relative', depth > 0 && 'ml-4')}>
        {hasChildren ? (
          <button
            onClick={() => toggleMenu(item.label)}
            className="flex items-center w-full px-3 py-2 text-left hover:bg-accent hover:text-accent-foreground rounded-md"
          >
            {item.label}
            <ChevronDown className={cn('ml-auto h-4 w-4 transition-transform', isOpen && 'rotate-180')} />
          </button>
        ) : (
          <a
            href={item.href}
            className="block px-3 py-2 hover:bg-accent hover:text-accent-foreground rounded-md"
          >
            {item.label}
          </a>
        )}
        {hasChildren && isOpen && (
          <div className="mt-1 space-y-1">
            {item.children!.map(child => renderMenuItem(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <nav className={cn('space-y-1', className)}>
      {items.map(item => renderMenuItem(item))}
    </nav>
  );
};