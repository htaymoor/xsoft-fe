import { useState } from 'react';
import { Link, useNavigate, Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import type { RootState, AppDispatch } from '../store';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/login');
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
    <div className="min-h-screen bg-gray-100">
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

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <div className="bg-white shadow-sm border-b">
          <div className="flex items-center justify-between h-16 px-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <div className="flex items-center space-x-4">
              <Link
                to="/profile"
                className="text-gray-700 hover:text-gray-900"
              >
                {user?.name}
              </Link>
              <button
                onClick={handleLogout}
                className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;