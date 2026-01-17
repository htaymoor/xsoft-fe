import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaDownload } from 'react-icons/fa';

interface VATReportData {
  period: {
    start_date: string;
    end_date: string;
  };
  vat_collected: number;
  vat_paid: number;
  net_vat: number;
  vat_payable_balance: number;
  vat_receivable_balance: number;
}

const VATReport: React.FC = () => {
  const [reportData, setReportData] = useState<VATReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setMonth(date.getMonth() - 1);
    return date.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);

  const fetchVATReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get('http://localhost:8000/api/reports/vat', {
        params: { start_date: startDate, end_date: endDate },
      });
      setReportData(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch VAT report');
    } finally {
      setLoading(false);
    }
  };

  const exportVATReport = async (format: string) => {
    try {
      const token = localStorage.getItem('token');
      const queryParams = new URLSearchParams({
        start_date: startDate,
        end_date: endDate
      });

      const url = `${import.meta.env.VITE_API_URL}/reports/vat/export/${format}?${queryParams.toString()}`;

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
      link.download = `vat_report_${new Date().toISOString().split('T')[0]}.${format === 'pdf' ? 'pdf' : 'xlsx'}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error('Export error:', error);
      alert('Export failed. Please try again.');
    }
  };

  useEffect(() => {
    fetchVATReport();
  }, [startDate, endDate]);

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">VAT Report</h1>

        {/* Date Filters */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={fetchVATReport}
                disabled={loading}
                className="w-full bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Loading...' : 'Generate Report'}
              </button>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Report Data */}
        {reportData && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">VAT Collected</h3>
                <p className="text-3xl font-bold text-green-600">${reportData.vat_collected.toFixed(2)}</p>
                <p className="text-sm text-gray-600">From sales in the period</p>
              </div>
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">VAT Paid</h3>
                <p className="text-3xl font-bold text-red-600">${reportData.vat_paid.toFixed(2)}</p>
                <p className="text-sm text-gray-600">On purchases in the period</p>
              </div>
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Net VAT</h3>
                <p className={`text-3xl font-bold ${reportData.net_vat >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ${reportData.net_vat.toFixed(2)}
                </p>
                <p className="text-sm text-gray-600">VAT collected minus paid</p>
              </div>
            </div>

            {/* Balances */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">VAT Payable Balance</h3>
                <p className="text-3xl font-bold text-orange-600">${reportData.vat_payable_balance.toFixed(2)}</p>
                <p className="text-sm text-gray-600">Amount owed to tax authorities</p>
              </div>
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">VAT Receivable Balance</h3>
                <p className="text-3xl font-bold text-blue-600">${reportData.vat_receivable_balance.toFixed(2)}</p>
                <p className="text-sm text-gray-600">Amount receivable from tax authorities</p>
              </div>
            </div>

            {/* Period Info */}
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-600">
                Report period: {new Date(reportData.period.start_date).toLocaleDateString()} to {new Date(reportData.period.end_date).toLocaleDateString()}
              </p>
            </div>

            {/* Export Buttons */}
            <div className="flex justify-center space-x-4 mt-6">
              <button
                onClick={() => exportVATReport('pdf')}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center"
              >
                <FaDownload className="mr-2" /> Export PDF
              </button>
              <button
                onClick={() => exportVATReport('excel')}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center"
              >
                <FaDownload className="mr-2" /> Export Excel
              </button>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && !reportData && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Generating VAT report...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VATReport;