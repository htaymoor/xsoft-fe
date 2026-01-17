import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import { FaChartLine, FaChartBar, FaChartPie, FaSync, FaCalendarAlt, FaDownload, FaExchangeAlt, FaCrystalBall, FaTachometerAlt, FaCog, FaGripVertical, FaEdit } from 'react-icons/fa';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, ComposedChart, ScatterChart, Scatter } from 'recharts';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import axios from 'axios';

interface KPI {
  total_sales: number;
  total_sales_count: number;
  total_revenue: number;
  total_profit: number;
  total_customers: number;
  total_products: number;
  low_stock_products: number;
  inventory_value: number;
}

interface TrendData {
  date: string;
  revenue: number;
  sales_count: number;
}

interface TopItem {
  name?: string;
  id?: number;
  total_quantity?: number;
  total_revenue: number;
  sales_count?: number;
  customer?: { name: string };
}

interface ComparativeData {
  date: string;
  current_revenue: number;
  current_sales_count: number;
  previous_revenue: number;
  previous_sales_count: number;
  revenue_growth: number;
  sales_growth: number;
}

interface PredictiveData {
  date: string;
  revenue: number;
  sales_count: number;
  forecasted_revenue?: number;
}

interface RealtimeData {
  realtime_kpis: {
    total_sales: number;
    total_sales_count: number;
    average_order_value: number;
  };
  hourly_data: Array<{
    hour: number;
    sales: number;
    count: number;
  }>;
  top_products: Array<{
    name: string;
    total_quantity: number;
    total_revenue: number;
  }>;
  recent_sales: Array<{
    id: number;
    total_amount: number;
    customer_name: string;
    created_at: string;
  }>;
  last_updated: string;
}

interface DashboardWidget {
  id: string;
  type: 'kpi' | 'chart' | 'table';
  title: string;
  size: 'small' | 'medium' | 'large';
  visible: boolean;
}

interface SortableWidgetProps {
  id: string;
  children: React.ReactNode;
  isCustomizing: boolean;
}

const SortableWidget: React.FC<SortableWidgetProps> = ({ id, children, isCustomizing }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="relative">
      {isCustomizing && (
        <div
          {...attributes}
          {...listeners}
          className="absolute top-2 right-2 z-10 cursor-move bg-gray-200 p-1 rounded"
        >
          <FaGripVertical className="text-gray-600" />
        </div>
      )}
      {children}
    </div>
  );
};

const AnalyticsDashboard = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { loading } = useSelector((state: RootState) => state.reports);

  const [kpis, setKpis] = useState<KPI | null>(null);
  const [trends, setTrends] = useState<TrendData[]>([]);
  const [topProducts, setTopProducts] = useState<TopItem[]>([]);
  const [topCustomers, setTopCustomers] = useState<TopItem[]>([]);
  const [inventoryLevels, setInventoryLevels] = useState<any[]>([]);
  const [comparativeData, setComparativeData] = useState<ComparativeData[]>([]);
  const [predictiveData, setPredictiveData] = useState<{ historical_data: PredictiveData[], forecast_data: PredictiveData[], trend_analysis: any } | null>(null);
  const [realtimeData, setRealtimeData] = useState<RealtimeData | null>(null);
  const [startDate, setStartDate] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('monthly');
  const [comparisonType, setComparisonType] = useState<'period_over_period' | 'year_over_year'>('period_over_period');
  const [activeTab, setActiveTab] = useState<'overview' | 'comparative' | 'predictive' | 'realtime' | 'customize'>('overview');
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [drillDownData, setDrillDownData] = useState<any>(null);
  const [showDrillDown, setShowDrillDown] = useState(false);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [widgets, setWidgets] = useState<DashboardWidget[]>([
    { id: 'kpi-cards', type: 'kpi', title: 'Key Performance Indicators', size: 'large', visible: true },
    { id: 'sales-trends', type: 'chart', title: 'Sales Trends', size: 'medium', visible: true },
    { id: 'top-products', type: 'chart', title: 'Top Products', size: 'medium', visible: true },
    { id: 'top-customers', type: 'chart', title: 'Top Customers', size: 'medium', visible: true },
    { id: 'inventory-levels', type: 'chart', title: 'Inventory Levels', size: 'medium', visible: true },
  ]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const fetchAnalyticsData = async () => {
    setRefreshing(true);
    try {
      const requests = [
        axios.get('/api/reports/analytics/kpis', { params: { start_date: startDate, end_date: endDate } }),
        axios.get('/api/reports/analytics/trends', { params: { start_date: startDate, end_date: endDate, period } }),
        axios.get('/api/reports/analytics/top-items', { params: { type: 'products', limit: 10, start_date: startDate, end_date: endDate } }),
        axios.get('/api/reports/analytics/top-items', { params: { type: 'customers', limit: 10, start_date: startDate, end_date: endDate } }),
        axios.get('/api/reports/inventory', { params: { type: 'stock_levels' } }),
      ];

      if (activeTab === 'comparative') {
        requests.push(
          axios.get('/api/reports/analytics/comparative', {
            params: { start_date: startDate, end_date: endDate, period, comparison_type: comparisonType }
          })
        );
      }

      if (activeTab === 'predictive') {
        requests.push(
          axios.get('/api/reports/analytics/predictive', {
            params: { start_date: startDate, end_date: endDate, forecast_period: 3 }
          })
        );
      }

      if (activeTab === 'realtime') {
        requests.push(
          axios.get('/api/reports/analytics/realtime', { params: { timeframe: 'today' } })
        );
      }

      const responses = await Promise.all(requests);

      setKpis(responses[0].data.kpis);
      setTrends(responses[1].data.data);
      setTopProducts(responses[2].data.data);
      setTopCustomers(responses[3].data.data);
      setInventoryLevels(responses[4].data.data.slice(0, 10));

      let responseIndex = 5;
      if (activeTab === 'comparative') {
        setComparativeData(responses[responseIndex].data.data);
        responseIndex++;
      }

      if (activeTab === 'predictive') {
        setPredictiveData(responses[responseIndex].data);
        responseIndex++;
      }

      if (activeTab === 'realtime') {
        setRealtimeData(responses[responseIndex].data);
      }

    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalyticsData();
  }, [startDate, endDate, period, activeTab, comparisonType]);

  // Auto-refresh for real-time data
  useEffect(() => {
    if (autoRefresh && activeTab === 'realtime') {
      const interval = setInterval(() => {
        fetchAnalyticsData();
      }, 30000); // Refresh every 30 seconds

      return () => clearInterval(interval);
    }
  }, [autoRefresh, activeTab]);

  const handleRefresh = () => {
    fetchAnalyticsData();
  };

  const handleDrillDown = async (type: string, params: any) => {
    try {
      let endpoint = '';
      let requestParams = {};

      switch (type) {
        case 'product':
          endpoint = '/api/reports/sales';
          requestParams = {
            group_by: 'product',
            start_date: startDate,
            end_date: endDate,
            product_id: params.id
          };
          break;
        case 'customer':
          endpoint = '/api/reports/sales';
          requestParams = {
            group_by: 'customer',
            start_date: startDate,
            end_date: endDate,
            customer_id: params.id
          };
          break;
        case 'date':
          endpoint = '/api/reports/sales';
          requestParams = {
            start_date: params.date,
            end_date: params.date,
            group_by: 'date'
          };
          break;
        default:
          return;
      }

      const response = await axios.get(endpoint, { params: requestParams });
      setDrillDownData({
        type,
        params,
        data: response.data.data,
        summary: response.data.summary
      });
      setShowDrillDown(true);
    } catch (error) {
      console.error('Error fetching drill-down data:', error);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setWidgets((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);

        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const toggleWidgetVisibility = (widgetId: string) => {
    setWidgets(widgets.map(widget =>
      widget.id === widgetId ? { ...widget, visible: !widget.visible } : widget
    ));
  };

  const exportReport = async (format: string) => {
    try {
      const token = localStorage.getItem('token');
      const queryParams = new URLSearchParams({
        start_date: startDate,
        end_date: endDate,
        period: period,
        tab: activeTab,
        comparison_type: comparisonType
      });

      const url = `${import.meta.env.VITE_API_URL}/reports/analytics/export/${format}?${queryParams.toString()}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Export failed');
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `analytics_${activeTab}_report_${new Date().toISOString().split('T')[0]}.${format === 'pdf' ? 'pdf' : 'xlsx'}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error('Export error:', error);
      alert('Export failed. Please try again.');
    }
  };

  const exportDashboard = async (format: string) => {
    try {
      // For dashboard export, we'll create a comprehensive report
      const dashboardData = {
        tab: activeTab,
        widgets: widgets.filter(w => w.visible),
        kpis: kpis,
        trends: trends,
        topProducts: topProducts,
        topCustomers: topCustomers,
        comparativeData: comparativeData,
        predictiveData: predictiveData,
        realtimeData: realtimeData,
        filters: {
          startDate,
          endDate,
          period,
          comparisonType
        }
      };

      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/reports/dashboard/export/${format}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dashboardData),
      });

      if (!response.ok) {
        throw new Error('Dashboard export failed');
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `dashboard_${activeTab}_${new Date().toISOString().split('T')[0]}.${format === 'pdf' ? 'pdf' : 'xlsx'}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error('Dashboard export error:', error);
      alert('Dashboard export failed. Please try again.');
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex space-x-4 border-b">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-2 px-4 font-medium text-sm ${
              activeTab === 'overview'
                ? 'border-b-2 border-indigo-500 text-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <FaChartLine className="inline mr-2" />
            Overview
          </button>
          <button
            onClick={() => setActiveTab('comparative')}
            className={`py-2 px-4 font-medium text-sm ${
              activeTab === 'comparative'
                ? 'border-b-2 border-indigo-500 text-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <FaExchangeAlt className="inline mr-2" />
            Comparative
          </button>
          <button
            onClick={() => setActiveTab('predictive')}
            className={`py-2 px-4 font-medium text-sm ${
              activeTab === 'predictive'
                ? 'border-b-2 border-indigo-500 text-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <FaCrystalBall className="inline mr-2" />
            Predictive
          </button>
          <button
            onClick={() => setActiveTab('realtime')}
            className={`py-2 px-4 font-medium text-sm ${
              activeTab === 'realtime'
                ? 'border-b-2 border-indigo-500 text-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <FaTachometerAlt className="inline mr-2" />
            Real-time
          </button>
          <button
            onClick={() => setActiveTab('customize')}
            className={`py-2 px-4 font-medium text-sm ${
              activeTab === 'customize'
                ? 'border-b-2 border-indigo-500 text-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <FaEdit className="inline mr-2" />
            Customize
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex flex-wrap gap-4 items-end">
          {(activeTab !== 'realtime') && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="mt-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="mt-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </>
          )}
          {(activeTab === 'overview' || activeTab === 'comparative') && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Period</label>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as 'daily' | 'weekly' | 'monthly')}
                className="mt-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
          )}
          {activeTab === 'comparative' && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Comparison Type</label>
              <select
                value={comparisonType}
                onChange={(e) => setComparisonType(e.target.value as 'period_over_period' | 'year_over_year')}
                className="mt-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="period_over_period">Period over Period</option>
                <option value="year_over_year">Year over Year</option>
              </select>
            </div>
          )}
          {activeTab === 'realtime' && (
            <div className="flex items-center">
              <input
                type="checkbox"
                id="autoRefresh"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor="autoRefresh" className="text-sm font-medium text-gray-700">
                Auto-refresh (30s)
              </label>
            </div>
          )}
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:opacity-50 flex items-center"
          >
            <FaSync className={`mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          {(activeTab === 'overview' || activeTab === 'comparative' || activeTab === 'predictive') && (
            <div className="flex space-x-2">
              <button
                onClick={() => exportReport('pdf')}
                className="bg-red-600 text-white px-3 py-2 rounded-md hover:bg-red-700 flex items-center text-sm"
              >
                <FaDownload className="mr-1" /> PDF
              </button>
              <button
                onClick={() => exportReport('excel')}
                className="bg-green-600 text-white px-3 py-2 rounded-md hover:bg-green-700 flex items-center text-sm"
              >
                <FaDownload className="mr-1" /> Excel
              </button>
              <button
                onClick={() => exportDashboard('pdf')}
                className="bg-purple-600 text-white px-3 py-2 rounded-md hover:bg-purple-700 flex items-center text-sm"
              >
                <FaDownload className="mr-1" /> Dashboard PDF
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={widgets.filter(w => w.visible).map(w => w.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-6">
              {/* KPIs */}
              {widgets.find(w => w.id === 'kpi-cards' && w.visible) && kpis && (
                <SortableWidget id="kpi-cards" isCustomizing={isCustomizing}>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white p-4 rounded-lg shadow">
                      <div className="flex items-center">
                        <FaChartLine className="text-green-500 text-2xl mr-3" />
                        <div>
                          <div className="text-2xl font-bold text-green-600">{formatCurrency(kpis.total_sales)}</div>
                          <div className="text-sm text-gray-600">Total Sales</div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow">
                      <div className="flex items-center">
                        <FaChartBar className="text-blue-500 text-2xl mr-3" />
                        <div>
                          <div className="text-2xl font-bold text-blue-600">{kpis.total_sales_count}</div>
                          <div className="text-sm text-gray-600">Sales Count</div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow">
                      <div className="flex items-center">
                        <FaChartPie className="text-purple-500 text-2xl mr-3" />
                        <div>
                          <div className="text-2xl font-bold text-purple-600">{formatCurrency(kpis.total_profit)}</div>
                          <div className="text-sm text-gray-600">Total Profit</div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow">
                      <div className="flex items-center">
                        <FaCalendarAlt className="text-orange-500 text-2xl mr-3" />
                        <div>
                          <div className="text-2xl font-bold text-orange-600">{formatCurrency(kpis.inventory_value)}</div>
                          <div className="text-sm text-gray-600">Inventory Value</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </SortableWidget>
              )}

              {/* Charts Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Sales Trends */}
                {widgets.find(w => w.id === 'sales-trends' && w.visible) && (
                  <SortableWidget id="sales-trends" isCustomizing={isCustomizing}>
                    <div className="bg-white p-4 rounded-lg shadow">
                      <h3 className="text-lg font-medium mb-4">Sales Trends</h3>
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={trends}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Tooltip formatter={(value) => formatCurrency(value as number)} />
                          <Legend />
                          <Line type="monotone" dataKey="revenue" stroke="#8884d8" name="Revenue" />
                          <Line type="monotone" dataKey="sales_count" stroke="#82ca9d" name="Sales Count" />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </SortableWidget>
                )}

                {/* Top Products */}
                {widgets.find(w => w.id === 'top-products' && w.visible) && (
                  <SortableWidget id="top-products" isCustomizing={isCustomizing}>
                    <div className="bg-white p-4 rounded-lg shadow">
                      <h3 className="text-lg font-medium mb-4">Top Products by Revenue (Click to drill down)</h3>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={topProducts} onClick={(data) => {
                          if (data && data.activeLabel) {
                            const product = topProducts.find(p => p.name === data.activeLabel);
                            if (product) {
                              handleDrillDown('product', { id: product.id, name: product.name });
                            }
                          }
                        }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip formatter={(value) => formatCurrency(value as number)} />
                          <Bar dataKey="total_revenue" fill="#8884d8" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </SortableWidget>
                )}

                {/* Top Customers */}
                {widgets.find(w => w.id === 'top-customers' && w.visible) && (
                  <SortableWidget id="top-customers" isCustomizing={isCustomizing}>
                    <div className="bg-white p-4 rounded-lg shadow">
                      <h3 className="text-lg font-medium mb-4">Top Customers by Revenue</h3>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={topCustomers.map(item => ({ name: item.customer?.name, total_revenue: item.total_revenue }))}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip formatter={(value) => formatCurrency(value as number)} />
                          <Bar dataKey="total_revenue" fill="#82ca9d" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </SortableWidget>
                )}

                {/* Inventory Levels */}
                {widgets.find(w => w.id === 'inventory-levels' && w.visible) && (
                  <SortableWidget id="inventory-levels" isCustomizing={isCustomizing}>
                    <div className="bg-white p-4 rounded-lg shadow">
                      <h3 className="text-lg font-medium mb-4">Top Inventory Items</h3>
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={inventoryLevels.map((item, index) => ({
                              name: item.product?.name,
                              value: item.total_stock,
                              fill: COLORS[index % COLORS.length]
                            }))}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {inventoryLevels.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </SortableWidget>
                )}
              </div>
            </div>
          </SortableContext>
        </DndContext>
      )}

      {activeTab === 'comparative' && (
        <div className="space-y-6">
          {/* Comparative KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {comparativeData.slice(0, 4).map((item, index) => (
              <div key={index} className="bg-white p-4 rounded-lg shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-lg font-bold">{item.date}</div>
                    <div className="text-sm text-gray-600">Current: {formatCurrency(item.current_revenue)}</div>
                    <div className="text-sm text-gray-600">Previous: {formatCurrency(item.previous_revenue)}</div>
                  </div>
                  <div className={`text-lg font-bold ${item.revenue_growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {item.revenue_growth >= 0 ? '+' : ''}{item.revenue_growth}%
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Comparative Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-lg font-medium mb-4">Revenue Comparison</h3>
              <ResponsiveContainer width="100%" height={300}>
                <ComposedChart data={comparativeData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(value as number)} />
                  <Legend />
                  <Bar dataKey="current_revenue" fill="#8884d8" name="Current Period" />
                  <Bar dataKey="previous_revenue" fill="#82ca9d" name="Previous Period" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-lg font-medium mb-4">Growth Rates</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={comparativeData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip formatter={(value) => `${value}%`} />
                  <Legend />
                  <Line type="monotone" dataKey="revenue_growth" stroke="#ff7300" name="Revenue Growth %" />
                  <Line type="monotone" dataKey="sales_growth" stroke="#00ff00" name="Sales Growth %" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'predictive' && predictiveData && (
        <div className="space-y-6">
          {/* Trend Analysis */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-lg font-medium mb-2">Trend Direction</h3>
              <div className="text-2xl font-bold text-blue-600">{predictiveData.trend_analysis.trend}</div>
              <div className="text-sm text-gray-600">Strength: {predictiveData.trend_analysis.strength}%</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-lg font-medium mb-2">Volatility</h3>
              <div className="text-2xl font-bold text-orange-600">{predictiveData.trend_analysis.volatility}%</div>
              <div className="text-sm text-gray-600">Coefficient of variation</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-lg font-medium mb-2">Moving Average</h3>
              <div className="text-2xl font-bold text-green-600">{formatCurrency(predictiveData.trend_analysis.moving_average_recent)}</div>
              <div className="text-sm text-gray-600">Recent 3 months avg</div>
            </div>
          </div>

          {/* Forecast Chart */}
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-medium mb-4">Sales Forecast (Next 3 Months)</h3>
            <ResponsiveContainer width="100%" height={400}>
              <ComposedChart data={[...predictiveData.historical_data, ...predictiveData.forecast_data]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(value as number)} />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#8884d8" name="Historical Revenue" />
                <Line type="monotone" dataKey="forecasted_revenue" stroke="#ff7300" strokeDasharray="5 5" name="Forecasted Revenue" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === 'realtime' && realtimeData && (
        <div className="space-y-6">
          {/* Real-time KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="flex items-center">
                <FaChartLine className="text-green-500 text-2xl mr-3" />
                <div>
                  <div className="text-2xl font-bold text-green-600">{formatCurrency(realtimeData.realtime_kpis.total_sales)}</div>
                  <div className="text-sm text-gray-600">Today's Sales</div>
                </div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="flex items-center">
                <FaChartBar className="text-blue-500 text-2xl mr-3" />
                <div>
                  <div className="text-2xl font-bold text-blue-600">{realtimeData.realtime_kpis.total_sales_count}</div>
                  <div className="text-sm text-gray-600">Today's Transactions</div>
                </div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="flex items-center">
                <FaChartPie className="text-purple-500 text-2xl mr-3" />
                <div>
                  <div className="text-2xl font-bold text-purple-600">{formatCurrency(realtimeData.realtime_kpis.average_order_value)}</div>
                  <div className="text-sm text-gray-600">Avg Order Value</div>
                </div>
              </div>
            </div>
          </div>

          {/* Real-time Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-lg font-medium mb-4">Hourly Sales Today</h3>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={realtimeData.hourly_data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(value as number)} />
                  <Area type="monotone" dataKey="sales" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-lg font-medium mb-4">Top Products Today</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={realtimeData.top_products}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(value as number)} />
                  <Bar dataKey="total_revenue" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Sales */}
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-medium mb-4">Recent Sales</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {realtimeData.recent_sales.map((sale) => (
                    <tr key={sale.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{sale.created_at}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{sale.customer_name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{formatCurrency(sale.total_amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'customize' && (
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium">Customize Dashboard Layout</h3>
              <button
                onClick={() => setIsCustomizing(!isCustomizing)}
                className={`px-4 py-2 rounded-md ${isCustomizing ? 'bg-red-600 text-white' : 'bg-indigo-600 text-white'} hover:opacity-80`}
              >
                {isCustomizing ? 'Done' : 'Edit Layout'}
              </button>
            </div>

            <div className="space-y-4">
              {widgets.map((widget) => (
                <div key={widget.id} className="flex items-center space-x-4 p-3 border rounded">
                  <input
                    type="checkbox"
                    checked={widget.visible}
                    onChange={() => toggleWidgetVisibility(widget.id)}
                    className="rounded"
                  />
                  <span className="flex-1">{widget.title}</span>
                  <select
                    value={widget.size}
                    onChange={(e) => setWidgets(widgets.map(w =>
                      w.id === widget.id ? { ...w, size: e.target.value as 'small' | 'medium' | 'large' } : w
                    ))}
                    className="px-2 py-1 border rounded"
                  >
                    <option value="small">Small</option>
                    <option value="medium">Medium</option>
                    <option value="large">Large</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Drill-down Modal */}
      {showDrillDown && drillDownData && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium">
                  Drill-down: {drillDownData.type === 'product' ? 'Product' : drillDownData.type === 'customer' ? 'Customer' : 'Date'} Details
                </h3>
                <button
                  onClick={() => setShowDrillDown(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FaCog className="text-xl" />
                </button>
              </div>

              <div className="mb-4">
                <h4 className="font-medium">
                  {drillDownData.type === 'product' && `Product: ${drillDownData.params.name}`}
                  {drillDownData.type === 'customer' && `Customer: ${drillDownData.params.name}`}
                  {drillDownData.type === 'date' && `Date: ${drillDownData.params.date}`}
                </h4>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                      {drillDownData.type === 'product' && (
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {drillDownData.data.map((item: any, index: number) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.date || item.sale_date}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatCurrency(item.total_amount || item.total_revenue)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.total_quantity || item.quantity || 1}
                        </td>
                        {drillDownData.type === 'product' && (
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {item.customer?.name || 'N/A'}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {drillDownData.summary && (
                <div className="mt-4 p-4 bg-gray-50 rounded">
                  <h4 className="font-medium mb-2">Summary</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>Total Sales: {formatCurrency(drillDownData.summary.total_sales)}</div>
                    <div>Total Quantity: {drillDownData.summary.total_quantity || 'N/A'}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalyticsDashboard;