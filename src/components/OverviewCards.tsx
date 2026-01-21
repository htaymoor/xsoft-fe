import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { TrendingUp, Clock, AlertTriangle, DollarSign } from 'lucide-react';
import { fetchProducts, fetchLowStockAlerts } from '../store/slices/productSlice';

const OverviewCards = () => {
  const dispatch = useDispatch();
  const sales = useSelector((state: any) => state.sales.sales);
  const customers = useSelector((state: any) => state.customers.customers);
  const products = useSelector((state: any) => state.products.products);
  const lowStockProducts = useSelector((state: any) => state.products.lowStockProducts);

  useEffect(() => {
    if (products.length === 0) {
      dispatch(fetchProducts());
    }
    if (lowStockProducts.length === 0) {
      dispatch(fetchLowStockAlerts());
    }
  }, [dispatch, products.length, lowStockProducts.length]);

  // Calculate metrics
  const totalSales = sales.reduce((sum: number, sale: any) => sum + sale.total_amount, 0);
  const totalCustomers = customers.length;
  const totalProducts = products.length;
  const totalOrders = sales.length;
  const revenue = totalSales; // Assuming revenue is total sales
  const profit = totalSales * 0.2; // Placeholder calculation

  // Additional metrics
  const revenueGrowth = 12.5; // Placeholder - could calculate from previous period
  const pendingOrders = sales.filter((sale: any) => sale.status === 'pending').length;
  const lowStockAlerts = lowStockProducts.length;
  const monthlyProfit = profit / 12; // Placeholder

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
      <Card>
        <CardHeader>
          <CardTitle>Total Sales</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">${totalSales.toFixed(2)}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Products</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">{totalProducts}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Customers</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">{totalCustomers}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">{totalOrders}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Revenue</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">${revenue.toFixed(2)}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Profit</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">${profit.toFixed(2)}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5" />
            <span>Revenue Growth</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold text-green-600">+{revenueGrowth}%</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Clock className="h-5 w-5" />
            <span>Pending Orders</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">{pendingOrders}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5" />
            <span>Low Stock Alerts</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold text-red-600">{lowStockAlerts}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <DollarSign className="h-5 w-5" />
            <span>Monthly Profit</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">${monthlyProfit.toFixed(2)}</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default OverviewCards;