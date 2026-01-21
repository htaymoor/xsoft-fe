import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { fetchSales } from '../store/slices/saleSlice';
import { fetchPurchaseOrders } from '../store/slices/purchaseOrderSlice';

const RecentActivities = () => {
  const dispatch = useDispatch();
  const sales = useSelector((state: any) => state.sales.sales);
  const purchaseOrders = useSelector((state: any) => state.purchaseOrders.purchaseOrders);

  useEffect(() => {
    if (sales.length === 0) {
      dispatch(fetchSales());
    }
    if (purchaseOrders.length === 0) {
      dispatch(fetchPurchaseOrders());
    }
  }, [dispatch, sales.length, purchaseOrders.length]);

  // Combine and sort recent activities
  const activities = [
    ...sales.slice(-5).map((sale: any) => ({
      time: new Date(sale.created_at).toLocaleString(),
      activity: `Sale #${sale.invoice_number} created`,
      user: sale.creator?.name || 'Unknown',
      status: sale.status,
    })),
    ...purchaseOrders.slice(-5).map((po: any) => ({
      time: new Date(po.created_at).toLocaleString(),
      activity: `Purchase Order #${po.id} created`,
      user: 'System', // Assuming no user for PO
      status: po.status,
    })),
  ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 10);

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Recent Activities</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Time</TableHead>
              <TableHead>Activity</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {activities.map((activity, index) => (
              <TableRow key={index}>
                <TableCell>{activity.time}</TableCell>
                <TableCell>{activity.activity}</TableCell>
                <TableCell>{activity.user}</TableCell>
                <TableCell>{activity.status}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default RecentActivities;