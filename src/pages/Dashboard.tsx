import { Breadcrumb } from '../components/ui/breadcrumb';
import OverviewCards from '../components/OverviewCards';
import RecentActivities from '../components/RecentActivities';
import QuickActions from '../components/QuickActions';
import SupportSection from '../components/SupportSection';
import SelectorsSection from '../components/SelectorsSection';
import { useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { fetchSales } from '../store/slices/saleSlice';
import { fetchCustomers } from '../store/slices/customerSlice';
import type { AppDispatch } from '../store';

const Dashboard = () => {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    dispatch(fetchSales());
    dispatch(fetchCustomers());
  }, [dispatch]);

  return (
    <div>
      <Breadcrumb items={[{ label: 'Dashboard' }]} className="mb-6" />
      <OverviewCards />
      <RecentActivities />
      <QuickActions />
      <SupportSection />
      <SelectorsSection />
    </div>
  );
};

export default Dashboard;