import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSalesReport, fetchInventoryReport } from '../store/slices/reportSlice';
import type { RootState, AppDispatch } from '../store';
import { FaChartBar, FaBox, FaFileAlt, FaDownload, FaWrench, FaChartLine } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import CustomReportBuilder from '../components/CustomReportBuilder';
import AnalyticsDashboard from '../components/AnalyticsDashboard';

const Reports = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { salesReport, inventoryReport, loading, error } = useSelector((state: RootState) => state.reports);

  const [activeTab, setActiveTab] = useState<'sales' | 'inventory' | 'analytics' | 'custom'>('analytics');
  const [salesStartDate, setSalesStartDate] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]);
  const [salesEndDate, setSalesEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [salesGroupBy, setSalesGroupBy] = useState<'date' | 'customer' | 'product'>('date');
  const [inventoryType, setInventoryType] = useState<'stock_levels' | 'low_stock' | 'valuation' | 'movement'>('stock_levels');
  const [inventoryStartDate, setInventoryStartDate] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]);
  const [inventoryEndDate, setInventoryEndDate] = useState(new Date().toISOString().split('T')[0]);

  // Export options state
  const [showExportOptions, setShowExportOptions] = useState(false);
  const [exportFormat, setExportFormat] = useState<'pdf' | 'excel' | 'csv'>('pdf');
  const [selectedBranding, setSelectedBranding] = useState<string>('');
  const [compressExport, setCompressExport] = useState(false);
  const [bulkExport, setBulkExport] = useState(false);
  const [chunkSize, setChunkSize] = useState(1000);
  const [maxRecords, setMaxRecords] = useState(50000);
  const [exportBrandingOptions, setExportBrandingOptions] = useState<any[]>([]);

  const handleGenerateSalesReport = () => {
    dispatch(fetchSalesReport({ startDate: salesStartDate, endDate: salesEndDate, groupBy: salesGroupBy }));
  };

  const handleGenerateInventoryReport = () => {
    dispatch(fetchInventoryReport({
      type: inventoryType,
      startDate: inventoryType === 'movement' ? inventoryStartDate : undefined,
      endDate: inventoryType === 'movement' ? inventoryEndDate : undefined
    }));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  // Load export branding options
  const loadExportBranding = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/exports/branding`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setExportBrandingOptions(data);
      }
    } catch (error) {
      console.error('Failed to load branding options:', error);
    }
  };

  // Handle export with options
  const handleExportWithOptions = (type: string, params: any = {}) => {
    const exportParams = {
      ...params,
      branding_id: selectedBranding || undefined,
      compress: compressExport,
      bulk: bulkExport,
      ...(bulkExport && {
        chunkSize,
        maxRecords,
      }),
    };

    exportReport(type, exportFormat, exportParams);
    setShowExportOptions(false);
  };

  const exportReport = async (type: string, format: string, params: any = {}) => {
    try {
      const token = localStorage.getItem('token');
      const queryParams = new URLSearchParams();

      // Add date parameters if they exist
      if (params.startDate) queryParams.append('start_date', params.startDate);
      if (params.endDate) queryParams.append('end_date', params.endDate);
      if (params.groupBy) queryParams.append('group_by', params.groupBy);
      if (params.type) queryParams.append('type', params.type);

      // Add new export parameters
      if (params.brandingId) queryParams.append('branding_id', params.brandingId);
      if (params.compress) queryParams.append('compress', '1');
      if (params.bulk) queryParams.append('bulk', '1');
      if (params.chunkSize) queryParams.append('chunk_size', params.chunkSize.toString());
      if (params.maxRecords) queryParams.append('max_records', params.maxRecords.toString());

      const url = `${import.meta.env.VITE_API_URL}/reports/${type}/export/${format}?${queryParams.toString()}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Export failed');
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;

      // Determine file extension
      let extension = format;
      if (format === 'excel') extension = 'xlsx';
      if (params.compress) extension += '.zip';

      link.download = `${type}_report_${new Date().toISOString().split('T')[0]}.${extension}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);

      alert('Export completed successfully!');
    } catch (error) {
      console.error('Export error:', error);
      alert(`Export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('sales')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'sales'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <FaChartBar className="inline mr-2" />
            Sales Reports
          </button>
          <button
            onClick={() => setActiveTab('inventory')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'inventory'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <FaBox className="inline mr-2" />
            Inventory Reports
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'analytics'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <FaChartLine className="inline mr-2" />
            Analytics Dashboard
          </button>
          <button
            onClick={() => setActiveTab('custom')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'custom'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <FaWrench className="inline mr-2" />
            Custom Reports
          </button>
          <Link
            to="/financial-reports"
            className={`py-2 px-1 border-b-2 font-medium text-sm border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300`}
          >
            <FaFileAlt className="inline mr-2" />
            Financial Reports
          </Link>
        </nav>
      </div>

      {/* Sales Reports Tab */}
      {activeTab === 'sales' && (
        <div>
          <div className="bg-white p-4 rounded-lg shadow mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Start Date</label>
                <input
                  type="date"
                  value={salesStartDate}
                  onChange={(e) => setSalesStartDate(e.target.value)}
                  className="mt-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">End Date</label>
                <input
                  type="date"
                  value={salesEndDate}
                  onChange={(e) => setSalesEndDate(e.target.value)}
                  className="mt-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Group By</label>
                <select
                  value={salesGroupBy}
                  onChange={(e) => setSalesGroupBy(e.target.value as 'date' | 'customer' | 'product')}
                  className="mt-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 w-full"
                >
                  <option value="date">Date</option>
                  <option value="customer">Customer</option>
                  <option value="product">Product</option>
                </select>
              </div>
              <div className="flex items-end">
                <button
                  onClick={handleGenerateSalesReport}
                  disabled={loading}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:opacity-50 w-full"
                >
                  {loading ? 'Generating...' : 'Generate Report'}
                </button>
              </div>
            </div>
          </div>

          {salesReport && (
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-lg shadow">
                  <div className="text-2xl font-bold text-green-600">{formatCurrency(salesReport.summary.total_sales)}</div>
                  <div className="text-sm text-gray-600">Total Sales</div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                  <div className="text-2xl font-bold text-blue-600">{salesReport.data.length}</div>
                  <div className="text-sm text-gray-600">Records</div>
                </div>
                {salesReport.summary.total_quantity && (
                  <div className="bg-white p-4 rounded-lg shadow">
                    <div className="text-2xl font-bold text-purple-600">{salesReport.summary.total_quantity}</div>
                    <div className="text-sm text-gray-600">Total Quantity</div>
                  </div>
                )}
              </div>

              {/* Chart */}
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-lg font-medium mb-4">Sales Chart</h3>
                <ResponsiveContainer width="100%" height={300}>
                  {salesGroupBy === 'date' ? (
                    <LineChart data={salesReport.data}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip formatter={(value) => formatCurrency(value as number)} />
                      <Legend />
                      <Line type="monotone" dataKey="total_amount" stroke="#8884d8" name="Total Amount" />
                    </LineChart>
                  ) : (
                    <BarChart data={salesReport.data.slice(0, 10)}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey={salesGroupBy === 'customer' ? 'customer.name' : 'product.name'} />
                      <YAxis />
                      <Tooltip formatter={(value) => formatCurrency(value as number)} />
                      <Legend />
                      <Bar dataKey="total_amount" fill="#8884d8" name="Total Amount" />
                    </BarChart>
                  )}
                </ResponsiveContainer>
              </div>

              {/* Data Table */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Sales Data</h3>
                    <button
                      onClick={() => {
                        loadExportBranding();
                        setShowExportOptions(true);
                      }}
                      className="bg-indigo-600 text-white px-3 py-1 rounded text-sm hover:bg-indigo-700"
                    >
                      <FaDownload className="inline mr-1" /> Export
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          {salesGroupBy === 'date' && <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>}
                          {salesGroupBy === 'customer' && <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>}
                          {salesGroupBy === 'product' && <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>}
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Amount</th>
                          {salesGroupBy === 'date' && <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sales Count</th>}
                          {salesGroupBy === 'product' && <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>}
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {salesReport.data.map((item, index) => (
                          <tr key={index}>
                            {salesGroupBy === 'date' && <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.date}</td>}
                            {salesGroupBy === 'customer' && <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.customer?.name}</td>}
                            {salesGroupBy === 'product' && <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.product?.name}</td>}
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{formatCurrency(item.total_amount)}</td>
                            {salesGroupBy === 'date' && <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.sale_count}</td>}
                            {salesGroupBy === 'product' && <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.total_quantity}</td>}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Inventory Reports Tab */}
      {activeTab === 'inventory' && (
        <div>
          <div className="bg-white p-4 rounded-lg shadow mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Report Type</label>
                <select
                  value={inventoryType}
                  onChange={(e) => setInventoryType(e.target.value as 'stock_levels' | 'low_stock' | 'valuation' | 'movement')}
                  className="mt-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 w-full"
                >
                  <option value="stock_levels">Stock Levels</option>
                  <option value="low_stock">Low Stock Alerts</option>
                  <option value="valuation">Inventory Valuation</option>
                  <option value="movement">Stock Movement</option>
                </select>
              </div>
              {inventoryType === 'movement' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Start Date</label>
                    <input
                      type="date"
                      value={inventoryStartDate}
                      onChange={(e) => setInventoryStartDate(e.target.value)}
                      className="mt-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">End Date</label>
                    <input
                      type="date"
                      value={inventoryEndDate}
                      onChange={(e) => setInventoryEndDate(e.target.value)}
                      className="mt-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 w-full"
                    />
                  </div>
                </>
              )}
              <div className="flex items-end">
                <button
                  onClick={handleGenerateInventoryReport}
                  disabled={loading}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:opacity-50 w-full"
                >
                  {loading ? 'Generating...' : 'Generate Report'}
                </button>
              </div>
            </div>
          </div>

          {inventoryReport && (
            <div className="space-y-6">
              {/* Summary Cards */}
              {inventoryReport.type === 'valuation' && inventoryReport.summary && (
                <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                  <div className="bg-white p-4 rounded-lg shadow">
                    <div className="text-2xl font-bold text-green-600">{formatCurrency(inventoryReport.summary?.total_inventory_value || 0)}</div>
                    <div className="text-sm text-gray-600">Total Inventory Value</div>
                  </div>
                </div>
              )}

              {/* Chart */}
              {inventoryReport.type === 'stock_levels' && (
                <div className="bg-white p-4 rounded-lg shadow">
                  <h3 className="text-lg font-medium mb-4">Stock Levels Overview</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={inventoryReport.data.slice(0, 5).map((item, index) => ({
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
                        {inventoryReport.data.slice(0, 5).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Data Table */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">
                      {inventoryReport.type === 'stock_levels' && 'Stock Levels'}
                      {inventoryReport.type === 'low_stock' && 'Low Stock Alerts'}
                      {inventoryReport.type === 'valuation' && 'Inventory Valuation'}
                      {inventoryReport.type === 'movement' && 'Stock Movement'}
                    </h3>
                    <button
                      onClick={() => {
                        loadExportBranding();
                        setShowExportOptions(true);
                      }}
                      className="bg-indigo-600 text-white px-3 py-1 rounded text-sm hover:bg-indigo-700"
                    >
                      <FaDownload className="inline mr-1" /> Export
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                          {inventoryReport.type === 'stock_levels' && (
                            <>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            </>
                          )}
                          {inventoryReport.type === 'low_stock' && (
                            <>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Current Stock</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Min Level</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Shortage</th>
                            </>
                          )}
                          {inventoryReport.type === 'valuation' && (
                            <>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unit Cost</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Value</th>
                            </>
                          )}
                          {inventoryReport.type === 'movement' && (
                            <>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sold</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Purchased</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Net Movement</th>
                            </>
                          )}
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {inventoryReport.data.map((item, index) => (
                          <tr key={index}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.product?.name}</td>
                            {inventoryReport.type === 'stock_levels' && (
                              <>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.total_stock}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                    item.status === 'low' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                                  }`}>
                                    {item.status}
                                  </span>
                                </td>
                              </>
                            )}
                            {inventoryReport.type === 'low_stock' && (
                              <>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.current_stock}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.min_stock_level}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600">{item.shortage}</td>
                              </>
                            )}
                            {inventoryReport.type === 'valuation' && (
                              <>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.total_stock}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{formatCurrency(item.unit_cost || 0)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{formatCurrency(item.total_value || 0)}</td>
                              </>
                            )}
                            {inventoryReport.type === 'movement' && (
                              <>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.sold_quantity}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.purchased_quantity}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.net_movement}</td>
                              </>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Analytics Dashboard Tab */}
      {activeTab === 'analytics' && (
        <div>
          <AnalyticsDashboard />
        </div>
      )}

      {/* Custom Reports Tab */}
      {activeTab === 'custom' && (
        <div>
          <CustomReportBuilder />
        </div>
      )}

      {/* Export Options Modal */}
      {showExportOptions && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Export Options</h3>

              <div className="space-y-4">
                {/* Format Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Format</label>
                  <div className="space-x-4">
                    {['pdf', 'excel', 'csv'].map((format) => (
                      <label key={format} className="inline-flex items-center">
                        <input
                          type="radio"
                          value={format}
                          checked={exportFormat === format}
                          onChange={(e) => setExportFormat(e.target.value as 'pdf' | 'excel' | 'csv')}
                          className="form-radio"
                        />
                        <span className="ml-2 capitalize">{format}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Branding Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Branding Template</label>
                  <select
                    value={selectedBranding}
                    onChange={(e) => setSelectedBranding(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="">Default</option>
                    {exportBrandingOptions.map((branding) => (
                      <option key={branding.id} value={branding.id}>
                        {branding.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Compression */}
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={compressExport}
                    onChange={(e) => setCompressExport(e.target.checked)}
                    className="form-checkbox"
                  />
                  <label className="ml-2 text-sm text-gray-700">Compress file (ZIP)</label>
                </div>

                {/* Bulk Export Options */}
                {(activeTab === 'sales' || activeTab === 'inventory') && (
                  <div className="border-t pt-4">
                    <div className="flex items-center mb-2">
                      <input
                        type="checkbox"
                        checked={bulkExport}
                        onChange={(e) => setBulkExport(e.target.checked)}
                        className="form-checkbox"
                      />
                      <label className="ml-2 text-sm font-medium text-gray-700">Bulk Export (for large datasets)</label>
                    </div>

                    {bulkExport && (
                      <div className="space-y-2 ml-6">
                        <div>
                          <label className="block text-sm text-gray-600">Chunk Size</label>
                          <input
                            type="number"
                            value={chunkSize}
                            onChange={(e) => setChunkSize(Number(e.target.value))}
                            className="w-full px-3 py-1 border border-gray-300 rounded text-sm"
                            min="100"
                            max="10000"
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-gray-600">Max Records</label>
                          <input
                            type="number"
                            value={maxRecords}
                            onChange={(e) => setMaxRecords(Number(e.target.value))}
                            className="w-full px-3 py-1 border border-gray-300 rounded text-sm"
                            min="1000"
                            max="100000"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-2 mt-6">
                <button
                  onClick={() => setShowExportOptions(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    const params: any = {};
                    if (activeTab === 'sales') {
                      params.startDate = salesStartDate;
                      params.endDate = salesEndDate;
                      params.groupBy = salesGroupBy;
                    } else if (activeTab === 'inventory') {
                      params.type = inventoryType;
                      if (inventoryType === 'movement') {
                        params.startDate = inventoryStartDate;
                        params.endDate = inventoryEndDate;
                      }
                    }
                    handleExportWithOptions(activeTab, params);
                  }}
                  className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700"
                >
                  Export
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;