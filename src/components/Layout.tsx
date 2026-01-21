import { useState } from 'react';
import { Link, useNavigate, Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import type { RootState, AppDispatch } from '../store';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from './ui/dropdown-menu';
import { User, Settings, LogOut, Search, Bell, Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Select } from './ui/select';
import Footer from './Footer';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [language, setLanguage] = useState('en');
  const { user } = useSelector((state: RootState) => state.auth);
  const { theme, toggleTheme } = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/login');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Implement search functionality
    console.log('Searching for:', searchQuery);
  };

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', roles: ['admin', 'manager', 'staff'] },
    { name: 'POS', path: '/pos', roles: ['admin', 'manager', 'staff'] },
    { name: 'Products', path: '/products', roles: ['admin', 'manager', 'staff'] },
    { name: 'Categories', path: '/categories', roles: ['admin', 'manager'] },
    { name: 'Warehouses', path: '/warehouses', roles: ['admin', 'manager'] },
    { name: 'Sales', path: '/sales', roles: ['admin', 'manager', 'staff'] },
    { name: 'Customers', path: '/customers', roles: ['admin', 'manager', 'staff'] },
    { name: 'Coupons', path: '/coupons', roles: ['admin', 'manager'] },
    { name: 'Sale Returns', path: '/sale-returns', roles: ['admin', 'manager', 'staff'] },
    { name: 'Purchase Orders', path: '/purchase-orders', roles: ['admin', 'manager'] },
    { name: 'Purchase Invoices', path: '/purchase-invoices', roles: ['admin', 'manager'] },
    { name: 'Purchase Returns', path: '/purchase-returns', roles: ['admin', 'manager'] },
    { name: 'Suppliers', path: '/suppliers', roles: ['admin', 'manager'] },
    { name: 'Supplier Payments', path: '/supplier-payments', roles: ['admin', 'manager'] },
    { name: 'Accounts', path: '/accounts', roles: ['admin', 'manager'] },
    { name: 'Transactions', path: '/transactions', roles: ['admin', 'manager'] },
    { name: 'Financial Reports', path: '/financial-reports', roles: ['admin', 'manager'] },
    { name: 'Users', path: '/users', roles: ['admin'] },
    { name: 'Backups', path: '/backups', roles: ['admin'] },
    { name: 'Settings', path: '/settings', roles: ['admin'] },
    { name: 'Reports', path: '/reports', roles: ['admin', 'manager'] },
  ];

  const userRoles = user?.roles.map(r => r.name) || [];
  const visibleMenuItems = menuItems.filter(item =>
    item.roles.some(role => userRoles.includes(role))
  );

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75"></div>
        </div>
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
        <div className="flex items-center justify-center h-16 bg-indigo-600">
          <h1 className="text-white text-xl font-bold">XSoft POS</h1>
        </div>
        <nav className="mt-8">
          <div className="px-4 space-y-2">
            {visibleMenuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md"
                onClick={() => setSidebarOpen(false)}
              >
                {item.name}
              </Link>
            ))}
          </div>
        </nav>
      </div>

      {/* Top bar */}
      <div className="lg:ml-64 bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between flex-wrap gap-4 px-4 sm:px-6 py-4">
          <div className="flex items-center space-x-4 flex-1 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700"
              aria-label="Open sidebar"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4">
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="relative hidden sm:block">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-48 lg:w-64"
                  aria-label="Search"
                />
              </div>
            </form>

            {/* Notification Icon */}
            <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
              <Bell className="h-5 w-5" />
              {/* Notification badge */}
              <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full text-xs flex items-center justify-center text-white">
                3
              </span>
            </Button>

            {/* Language Selector */}
            <Select value={language} onChange={(e) => setLanguage(e.target.value)} className="hidden md:block">
              <option value="en">EN</option>
              <option value="ur">UR</option>
              <option value="es">ES</option>
            </Select>

            {/* Dark Mode Toggle */}
            <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </Button>

            {/* User Profile Dropdown */}
            <DropdownMenu
              trigger={
                <Button variant="ghost" size="icon" aria-label="User menu">
                  <User className="h-5 w-5" />
                </Button>
              }
            >
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => navigate('/profile')}>
                  <User className="h-4 w-4 mr-2" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/settings')}>
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Page content */}
        <main className="flex-1 p-6 bg-white dark:bg-gray-800">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default Layout;