import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUser } from './store/slices/authSlice';
import type { RootState, AppDispatch } from './store';
import { ThemeProvider } from './contexts/ThemeContext';
import Login from './components/Login';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import CustomerDisplay from './components/POS/CustomerDisplay';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Products from './pages/Products';
import Categories from './pages/Categories';
import Warehouses from './pages/Warehouses';
import POS from './pages/POS';
import Users from './pages/Users';
import Sales from './pages/Sales';
import Customers from './pages/Customers';
import Coupons from './pages/Coupons';
import SaleReturns from './pages/SaleReturns';
import Suppliers from './pages/Suppliers';
import PurchaseOrders from './pages/PurchaseOrders';
import PurchaseInvoices from './pages/PurchaseInvoices';
import PurchaseReturns from './pages/PurchaseReturns';
import SupplierPayments from './pages/SupplierPayments';
import Accounts from './pages/Accounts';
import Transactions from './pages/Transactions';
import FinancialReports from './pages/FinancialReports';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Backups from './pages/Backups';

function App() {
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, token } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (token && !isAuthenticated) {
      dispatch(fetchUser());
    }
  }, [dispatch, token, isAuthenticated]);

  // Check if this is a customer display window
  if (window.location.hash === '#customer-display') {
    return <CustomerDisplay cart={null} />;
  }

  return (
    <ThemeProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="profile" element={<Profile />} />
            <Route path="products" element={<Products />} />
            <Route path="categories" element={<Categories />} />
            <Route path="warehouses" element={<Warehouses />} />
            <Route path="users" element={<Users />} />
            <Route path="pos" element={<POS />} />
            <Route path="sales" element={<Sales />} />
            <Route path="customers" element={<Customers />} />
            <Route path="coupons" element={<Coupons />} />
            <Route path="sale-returns" element={<SaleReturns />} />
            <Route path="suppliers" element={<Suppliers />} />
            <Route path="purchase-orders" element={<PurchaseOrders />} />
            <Route path="purchase-invoices" element={<PurchaseInvoices />} />
            <Route path="purchase-returns" element={<PurchaseReturns />} />
            <Route path="supplier-payments" element={<SupplierPayments />} />
            <Route path="accounts" element={<Accounts />} />
            <Route path="transactions" element={<Transactions />} />
            <Route path="financial-reports" element={<FinancialReports />} />
            <Route path="reports" element={<Reports />} />
            <Route path="backups" element={<Backups />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
