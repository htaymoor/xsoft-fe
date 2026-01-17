import React, { useState, useEffect } from 'react';
import { FaPlus, FaTrash, FaEye, FaSave, FaPlay, FaDownload } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import { fetchCustomReports, saveCustomReport, loadCustomReport, deleteCustomReport } from '../store/slices/reportSlice';

interface Field {
  key: string;
  label: string;
  type: 'string' | 'number' | 'date';
}

interface Filter {
  field: string;
  operator: string;
  value: any;
}

interface SortOption {
  field: string;
  direction: 'asc' | 'desc';
}

const CustomReportBuilder: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { customReports, loading } = useSelector((state: RootState) => state.reports);

  const [selectedEntity, setSelectedEntity] = useState<'sales' | 'products' | 'customers' | 'suppliers' | 'purchase_orders' | 'purchase_invoices' | 'transactions' | 'accounts'>('sales');
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [filters, setFilters] = useState<Filter[]>([]);
  const [groupBy, setGroupBy] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption[]>([]);
  const [aggregations, setAggregations] = useState<any[]>([]);
  const [chartType, setChartType] = useState<string>('');
  const [chartConfig, setChartConfig] = useState<any>({});
  const [isTemplate, setIsTemplate] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [reportName, setReportName] = useState('');
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  const entities = {
    sales: [
      { key: 'id', label: 'ID', type: 'number' as const },
      { key: 'sale_date', label: 'Sale Date', type: 'date' as const },
      { key: 'total_amount', label: 'Total Amount', type: 'number' as const },
      { key: 'vat_amount', label: 'VAT Amount', type: 'number' as const },
      { key: 'customer.name', label: 'Customer Name', type: 'string' as const },
      { key: 'customer.email', label: 'Customer Email', type: 'string' as const },
    ],
    products: [
      { key: 'id', label: 'ID', type: 'number' as const },
      { key: 'name', label: 'Name', type: 'string' as const },
      { key: 'sku', label: 'SKU', type: 'string' as const },
      { key: 'cost_price', label: 'Cost Price', type: 'number' as const },
      { key: 'selling_price', label: 'Selling Price', type: 'number' as const },
      { key: 'min_stock_level', label: 'Min Stock Level', type: 'number' as const },
      { key: 'category.name', label: 'Category', type: 'string' as const },
    ],
    customers: [
      { key: 'id', label: 'ID', type: 'number' as const },
      { key: 'name', label: 'Name', type: 'string' as const },
      { key: 'email', label: 'Email', type: 'string' as const },
      { key: 'phone', label: 'Phone', type: 'string' as const },
      { key: 'address', label: 'Address', type: 'string' as const },
    ],
    suppliers: [
      { key: 'id', label: 'ID', type: 'number' as const },
      { key: 'name', label: 'Name', type: 'string' as const },
      { key: 'email', label: 'Email', type: 'string' as const },
      { key: 'phone', label: 'Phone', type: 'string' as const },
      { key: 'address', label: 'Address', type: 'string' as const },
    ],
    purchase_orders: [
      { key: 'id', label: 'ID', type: 'number' as const },
      { key: 'order_date', label: 'Order Date', type: 'date' as const },
      { key: 'total_amount', label: 'Total Amount', type: 'number' as const },
      { key: 'status', label: 'Status', type: 'string' as const },
      { key: 'supplier.name', label: 'Supplier Name', type: 'string' as const },
    ],
    purchase_invoices: [
      { key: 'id', label: 'ID', type: 'number' as const },
      { key: 'invoice_date', label: 'Invoice Date', type: 'date' as const },
      { key: 'total_amount', label: 'Total Amount', type: 'number' as const },
      { key: 'vat_amount', label: 'VAT Amount', type: 'number' as const },
      { key: 'supplier.name', label: 'Supplier Name', type: 'string' as const },
    ],
    transactions: [
      { key: 'id', label: 'ID', type: 'number' as const },
      { key: 'transaction_date', label: 'Transaction Date', type: 'date' as const },
      { key: 'amount', label: 'Amount', type: 'number' as const },
      { key: 'type', label: 'Type', type: 'string' as const },
      { key: 'account.name', label: 'Account Name', type: 'string' as const },
    ],
    accounts: [
      { key: 'id', label: 'ID', type: 'number' as const },
      { key: 'name', label: 'Name', type: 'string' as const },
      { key: 'code', label: 'Code', type: 'string' as const },
      { key: 'type', label: 'Type', type: 'string' as const },
      { key: 'balance', label: 'Balance', type: 'number' as const },
    ],
  };

  const operators = {
    string: ['equals', 'not_equals', 'contains', 'starts_with', 'ends_with'],
    number: ['equals', 'not_equals', 'greater_than', 'less_than', 'between'],
    date: ['equals', 'greater_than', 'less_than', 'between'],
  };

  useEffect(() => {
    dispatch(fetchCustomReports());
  }, [dispatch]);

  const handleFieldToggle = (fieldKey: string) => {
    setSelectedFields(prev =>
      prev.includes(fieldKey)
        ? prev.filter(f => f !== fieldKey)
        : [...prev, fieldKey]
    );
  };

  const handleAddFilter = () => {
    setFilters([...filters, { field: '', operator: 'equals', value: '' }]);
  };

  const handleFilterChange = (index: number, key: keyof Filter, value: any) => {
    const newFilters = [...filters];
    newFilters[index] = { ...newFilters[index], [key]: value };
    setFilters(newFilters);
  };

  const handleRemoveFilter = (index: number) => {
    setFilters(filters.filter((_, i) => i !== index));
  };

  const handleAddSort = () => {
    setSortBy([...sortBy, { field: '', direction: 'asc' }]);
  };

  const handleSortChange = (index: number, key: keyof SortOption, value: any) => {
    const newSortBy = [...sortBy];
    newSortBy[index] = { ...newSortBy[index], [key]: value };
    setSortBy(newSortBy);
  };

  const handleRemoveSort = (index: number) => {
    setSortBy(sortBy.filter((_, i) => i !== index));
  };

  const handleAddAggregation = () => {
    setAggregations([...aggregations, { field: '', function: 'SUM', alias: '' }]);
  };

  const handleAggregationChange = (index: number, key: string, value: any) => {
    const newAggregations = [...aggregations];
    newAggregations[index] = { ...newAggregations[index], [key]: value };
    setAggregations(newAggregations);
  };

  const handleRemoveAggregation = (index: number) => {
    setAggregations(aggregations.filter((_, i) => i !== index));
  };

  const handlePreview = async () => {
    try {
      const response = await fetch('/api/reports/custom', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          entity: selectedEntity,
          selected_fields: selectedFields,
          filters,
          group_by: groupBy,
          sort_by: sortBy,
          aggregations,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setPreviewData(data.data);
        setShowPreview(true);
      }
    } catch (error) {
      console.error('Preview failed:', error);
    }
  };

  const handleSave = () => {
    if (!reportName.trim()) {
      alert('Please enter a report name');
      return;
    }

    dispatch(saveCustomReport({
      name: reportName,
      entity: selectedEntity,
      selected_fields: selectedFields,
      filters,
      group_by: groupBy,
      sort_by: sortBy,
      aggregations,
      chart_type: chartType,
      chart_config: chartConfig,
      is_template: isTemplate,
      is_favorite: isFavorite,
    }));
  };

  const handleLoadReport = (report: any) => {
    setReportName(report.name);
    setSelectedEntity(report.entity);
    setSelectedFields(report.selected_fields);
    setFilters(report.filters || []);
    setGroupBy(report.group_by || '');
    setSortBy(report.sort_by || []);
    setAggregations(report.aggregations || []);
    setChartType(report.chart_type || '');
    setChartConfig(report.chart_config || {});
    setIsTemplate(report.is_template || false);
    setIsFavorite(report.is_favorite || false);
  };

  const handleDeleteReport = (id: number) => {
    if (confirm('Are you sure you want to delete this report?')) {
      dispatch(deleteCustomReport(id));
    }
  };

  const exportCustomReport = async (format: string) => {
    try {
      const queryParams = new URLSearchParams();

      const url = `${import.meta.env.VITE_API_URL}/reports/custom/export/${format}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          entity: selectedEntity,
          selected_fields: selectedFields,
          filters,
          group_by: groupBy,
          sort_by: sortBy,
          aggregations,
        }),
      });

      if (!response.ok) {
        throw new Error('Export failed');
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `custom_report_${new Date().toISOString().split('T')[0]}.${format === 'pdf' ? 'pdf' : format === 'excel' ? 'xlsx' : 'csv'}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error('Export error:', error);
      alert('Export failed. Please try again.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Custom Report Builder</h2>

        {/* Entity Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Entity</label>
          <select
            value={selectedEntity}
            onChange={(e) => setSelectedEntity(e.target.value as any)}
            className="border border-gray-300 rounded-md px-3 py-2 w-full"
          >
            <option value="sales">Sales</option>
            <option value="products">Products</option>
            <option value="customers">Customers</option>
            <option value="suppliers">Suppliers</option>
            <option value="purchase_orders">Purchase Orders</option>
            <option value="purchase_invoices">Purchase Invoices</option>
            <option value="transactions">Transactions</option>
            <option value="accounts">Accounts</option>
          </select>
        </div>

        {/* Field Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Fields</label>
          <div className="grid grid-cols-2 gap-2">
            {entities[selectedEntity].map((field) => (
              <label key={field.key} className="flex items-center">
                <input
                  type="checkbox"
                  checked={selectedFields.includes(field.key)}
                  onChange={() => handleFieldToggle(field.key)}
                  className="mr-2"
                />
                {field.label}
              </label>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium text-gray-700">Filters</label>
            <button
              onClick={handleAddFilter}
              className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
            >
              <FaPlus className="inline mr-1" /> Add Filter
            </button>
          </div>
          {filters.map((filter, index) => (
            <div key={index} className="flex items-center space-x-2 mb-2">
              <select
                value={filter.field}
                onChange={(e) => handleFilterChange(index, 'field', e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-sm"
              >
                <option value="">Select Field</option>
                {entities[selectedEntity].map((field) => (
                  <option key={field.key} value={field.key}>{field.label}</option>
                ))}
              </select>
              <select
                value={filter.operator}
                onChange={(e) => handleFilterChange(index, 'operator', e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-sm"
              >
                {filter.field && operators[entities[selectedEntity].find(f => f.key === filter.field)?.type || 'string'].map((op) => (
                  <option key={op} value={op}>{op.replace('_', ' ')}</option>
                ))}
              </select>
              <input
                type="text"
                value={filter.value}
                onChange={(e) => handleFilterChange(index, 'value', e.target.value)}
                placeholder="Value"
                className="border border-gray-300 rounded px-2 py-1 text-sm flex-1"
              />
              <button
                onClick={() => handleRemoveFilter(index)}
                className="bg-red-500 text-white px-2 py-1 rounded text-sm hover:bg-red-600"
              >
                <FaTrash />
              </button>
            </div>
          ))}
        </div>

        {/* Group By */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Group By</label>
          <select
            value={groupBy}
            onChange={(e) => setGroupBy(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 w-full"
          >
            <option value="">No Grouping</option>
            {entities[selectedEntity].map((field) => (
              <option key={field.key} value={field.key}>{field.label}</option>
            ))}
          </select>
        </div>

        {/* Sort By */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium text-gray-700">Sort By</label>
            <button
              onClick={handleAddSort}
              className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
            >
              <FaPlus className="inline mr-1" /> Add Sort
            </button>
          </div>
          {sortBy.map((sort, index) => (
            <div key={index} className="flex items-center space-x-2 mb-2">
              <select
                value={sort.field}
                onChange={(e) => handleSortChange(index, 'field', e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-sm"
              >
                <option value="">Select Field</option>
                {entities[selectedEntity].map((field) => (
                  <option key={field.key} value={field.key}>{field.label}</option>
                ))}
              </select>
              <select
                value={sort.direction}
                onChange={(e) => handleSortChange(index, 'direction', e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-sm"
              >
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
              </select>
              <button
                onClick={() => handleRemoveSort(index)}
                className="bg-red-500 text-white px-2 py-1 rounded text-sm hover:bg-red-600"
              >
                <FaTrash />
              </button>
            </div>
          ))}
        </div>

        {/* Aggregations */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium text-gray-700">Aggregations</label>
            <button
              onClick={handleAddAggregation}
              className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
            >
              <FaPlus className="inline mr-1" /> Add Aggregation
            </button>
          </div>
          {aggregations.map((agg, index) => (
            <div key={index} className="flex items-center space-x-2 mb-2">
              <select
                value={agg.function}
                onChange={(e) => handleAggregationChange(index, 'function', e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-sm"
              >
                <option value="SUM">SUM</option>
                <option value="COUNT">COUNT</option>
                <option value="AVG">AVG</option>
                <option value="MIN">MIN</option>
                <option value="MAX">MAX</option>
              </select>
              <select
                value={agg.field}
                onChange={(e) => handleAggregationChange(index, 'field', e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-sm"
              >
                <option value="">Select Field</option>
                {entities[selectedEntity].filter(f => f.type === 'number').map((field) => (
                  <option key={field.key} value={field.key}>{field.label}</option>
                ))}
              </select>
              <input
                type="text"
                value={agg.alias}
                onChange={(e) => handleAggregationChange(index, 'alias', e.target.value)}
                placeholder="Alias (optional)"
                className="border border-gray-300 rounded px-2 py-1 text-sm flex-1"
              />
              <button
                onClick={() => handleRemoveAggregation(index)}
                className="bg-red-500 text-white px-2 py-1 rounded text-sm hover:bg-red-600"
              >
                <FaTrash />
              </button>
            </div>
          ))}
        </div>

        {/* Chart Type */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Chart Type</label>
          <select
            value={chartType}
            onChange={(e) => setChartType(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 w-full"
          >
            <option value="">No Chart</option>
            <option value="bar">Bar Chart</option>
            <option value="line">Line Chart</option>
            <option value="pie">Pie Chart</option>
            <option value="area">Area Chart</option>
          </select>
        </div>

        {/* Report Options */}
        <div className="mb-4">
          <div className="flex space-x-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={isTemplate}
                onChange={(e) => setIsTemplate(e.target.checked)}
                className="mr-2"
              />
              Save as Template
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={isFavorite}
                onChange={(e) => setIsFavorite(e.target.checked)}
                className="mr-2"
              />
              Mark as Favorite
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="flex space-x-2">
          <button
            onClick={handlePreview}
            disabled={loading}
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50"
          >
            <FaEye className="inline mr-2" /> Preview
          </button>
          <div className="flex space-x-2">
            <input
              type="text"
              value={reportName}
              onChange={(e) => setReportName(e.target.value)}
              placeholder="Report Name"
              className="border border-gray-300 rounded px-3 py-2"
            />
            <button
              onClick={handleSave}
              disabled={loading}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
            >
              <FaSave className="inline mr-2" /> Save
            </button>
          </div>
        </div>
      </div>

      {/* Saved Reports */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium mb-4">Saved Reports</h3>
        <div className="space-y-2">
          {customReports.map((report: any) => (
            <div key={report.id} className="flex justify-between items-center p-3 border rounded">
              <div>
                <div className="font-medium flex items-center">
                  {report.name}
                  {report.is_favorite && <span className="ml-2 text-yellow-500">★</span>}
                  {report.is_template && <span className="ml-2 text-blue-500">T</span>}
                </div>
                <div className="text-sm text-gray-600">{report.entity}</div>
              </div>
              <div className="space-x-2">
                <button
                  onClick={() => handleLoadReport(report)}
                  className="bg-gray-500 text-white px-3 py-1 rounded text-sm hover:bg-gray-600"
                >
                  Load
                </button>
                <button
                  onClick={() => handleDeleteReport(report.id)}
                  className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Preview */}
      {showPreview && (
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium">Preview</h3>
            <div className="flex space-x-2">
              <button
                onClick={() => exportCustomReport('pdf')}
                className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 flex items-center"
              >
                <FaDownload className="mr-1" /> PDF
              </button>
              <button
                onClick={() => exportCustomReport('excel')}
                className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 flex items-center"
              >
                <FaDownload className="mr-1" /> Excel
              </button>
              <button
                onClick={() => exportCustomReport('csv')}
                className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 flex items-center"
              >
                <FaDownload className="mr-1" /> CSV
              </button>
              <button
                onClick={() => setShowPreview(false)}
                className="text-gray-500 hover:text-gray-700 px-3 py-1"
              >
                Close
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {selectedFields.map((field) => (
                    <th key={field} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {entities[selectedEntity].find(f => f.key === field)?.label || field}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {previewData.slice(0, 10).map((row, index) => (
                  <tr key={index}>
                    {selectedFields.map((field) => (
                      <td key={field} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {JSON.stringify(row[field])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {previewData.length > 10 && (
            <div className="mt-4 text-sm text-gray-600">
              Showing first 10 rows of {previewData.length} total rows
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CustomReportBuilder;