import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '../../lib/utils';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items, className }) => {
  return (
    <nav className={cn('flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400', className)}>
      <Link to="/dashboard" className="flex items-center hover:text-gray-900 dark:hover:text-gray-100">
        <Home className="h-4 w-4" />
      </Link>
      {items.map((item, index) => (
        <React.Fragment key={index}>
          <ChevronRight className="h-4 w-4" />
          {item.href ? (
            <Link
              to={item.href}
              className="hover:text-gray-900 dark:hover:text-gray-100"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-gray-900 dark:text-gray-100 font-medium">
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};

export const BreadcrumbItem: React.FC<BreadcrumbItem> = ({ label, href }) => {
  return href ? (
    <Link to={href} className="hover:text-gray-900 dark:hover:text-gray-100">
      {label}
    </Link>
  ) : (
    <span className="text-gray-900 dark:text-gray-100 font-medium">
      {label}
    </span>
  );
};

export const BreadcrumbSeparator: React.FC = () => {
  return <ChevronRight className="h-4 w-4" />;
};