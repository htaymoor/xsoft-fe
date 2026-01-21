import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBalanceSheet, fetchIncomeStatement } from '../store/slices/reportSlice';
import type { RootState, AppDispatch } from '../store';
import { FaFileAlt, FaBalanceScale, FaDownload } from 'react-icons/fa';


const FinancialReports = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { balanceSheet, incomeStatement, loading, error } = useSelector((state: RootState) => state.reports);

  const [activeTab, setActiveTab] = useState<'balance-sheet' | 'income-statement'>('balance-sheet');
  const [balanceSheetDate, setBalanceSheetDate] = useState(new Date().toISOString().split('T')[0]);
  const [incomeStartDate, setIncomeStartDate] = useState(new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0]);
  const [incomeEndDate, setIncomeEndDate] = useState(new Date().toISOString().split('T')[0]);

  const handleGenerateBalanceSheet = () => {
    dispatch(fetchBalanceSheet({ date: balanceSheetDate }));
  };

  const handleGenerateIncomeStatement = () => {
    dispatch(fetchIncomeStatement({ startDate: incomeStartDate, endDate: incomeEndDate }));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const exportFinancialReport = async (type: string, format: string, params: any = {}) => {
    try {
      const token = localStorage.getItem('token');
      const queryParams = new URLSearchParams();

      if (params.date) queryParams.append('date', params.date);
      if (params.startDate) queryParams.append('start_date', params.startDate);
      if (params.endDate) queryParams.append('end_date', params.endDate);

      const url = `${import.meta.env.VITE_API_URL}/reports/${type}/export/${format}?${queryParams.toString()}`;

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
      link.download = `${type}_report_${new Date().toISOString().split('T')[0]}.${format === 'pdf' ? 'pdf' : 'xlsx'}`;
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
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Financial Reports</h1>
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
            onClick={() => setActiveTab('balance-sheet')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'balance-sheet'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <FaBalanceScale className="inline mr-2" />
            Balance Sheet
          </button>
          <button
            onClick={() => setActiveTab('income-statement')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'income-statement'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <FaFileAlt className="inline mr-2" />
            Income Statement
          </button>
        </nav>
      </div>

      {/* Balance Sheet Tab */}
      {activeTab === 'balance-sheet' && (
        <div>
          <div className="bg-white p-4 rounded-lg shadow mb-6">
            <div className="flex items-center space-x-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">As of Date</label>
                <input
                  type="date"
                  value={balanceSheetDate}
                  onChange={(e) => setBalanceSheetDate(e.target.value)}
                  className="mt-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={handleGenerateBalanceSheet}
                  disabled={loading}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:opacity-50"
                >
                  {loading ? 'Generating...' : 'Generate Report'}
                </button>
              </div>
            </div>
          </div>

          {balanceSheet && (
            <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Assets */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Assets</h3>
                  <div className="space-y-2">
                    {balanceSheet.assets.map((item) => (
                      <div key={item.account.id} className="flex justify-between">
                        <span className="text-sm text-gray-600">{item.account.name}</span>
                        <span className="text-sm font-medium">{formatCurrency(item.balance)}</span>
                      </div>
                    ))}
                    <div className="border-t pt-2 mt-4">
                      <div className="flex justify-between font-semibold">
                        <span>Total Assets</span>
                        <span>{formatCurrency(balanceSheet.total_assets)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Liabilities */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Liabilities</h3>
                  <div className="space-y-2">
                    {balanceSheet.liabilities.map((item) => (
                      <div key={item.account.id} className="flex justify-between">
                        <span className="text-sm text-gray-600">{item.account.name}</span>
                        <span className="text-sm font-medium">{formatCurrency(item.balance)}</span>
                      </div>
                    ))}
                    <div className="border-t pt-2 mt-4">
                      <div className="flex justify-between font-semibold">
                        <span>Total Liabilities</span>
                        <span>{formatCurrency(balanceSheet.total_liabilities)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Equity */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Equity</h3>
                  <div className="space-y-2">
                    {balanceSheet.equity.map((item) => (
                      <div key={item.account.id} className="flex justify-between">
                        <span className="text-sm text-gray-600">{item.account.name}</span>
                        <span className="text-sm font-medium">{formatCurrency(item.balance)}</span>
                      </div>
                    ))}
                    <div className="border-t pt-2 mt-4">
                      <div className="flex justify-between font-semibold">
                        <span>Total Equity</span>
                        <span>{formatCurrency(balanceSheet.total_equity)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Export Buttons */}
            <div className="mt-6 flex justify-center space-x-4">
              <button
                onClick={() => exportFinancialReport('balance-sheet', 'pdf', { date: balanceSheetDate })}
                className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 flex items-center"
              >
                <FaDownload className="mr-2" /> Export PDF
              </button>
              <button
                onClick={() => exportFinancialReport('balance-sheet', 'excel', { date: balanceSheetDate })}
                className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 flex items-center"
              >
                <FaDownload className="mr-2" /> Export Excel
              </button>
            </div>
            </>
          )}
        </div>
      )}

      {/* Income Statement Tab */}
      {activeTab === 'income-statement' && (
        <div>
          <div className="bg-white p-4 rounded-lg shadow mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Start Date</label>
                <input
                  type="date"
                  value={incomeStartDate}
                  onChange={(e) => setIncomeStartDate(e.target.value)}
                  className="mt-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">End Date</label>
                <input
                  type="date"
                  value={incomeEndDate}
                  onChange={(e) => setIncomeEndDate(e.target.value)}
                  className="mt-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={handleGenerateIncomeStatement}
                  disabled={loading}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:opacity-50"
                >
                  {loading ? 'Generating...' : 'Generate Report'}
                </button>
              </div>
            </div>
          </div>

          {incomeStatement && (
            <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Income */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Income</h3>
                  <div className="space-y-2">
                    {incomeStatement.income.map((item) => (
                      <div key={item.account.id} className="flex justify-between">
                        <span className="text-sm text-gray-600">{item.account.name}</span>
                        <span className="text-sm font-medium">{formatCurrency(item.balance)}</span>
                      </div>
                    ))}
                    <div className="border-t pt-2 mt-4">
                      <div className="flex justify-between font-semibold">
                        <span>Total Income</span>
                        <span>{formatCurrency(incomeStatement.total_income)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Expenses */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Expenses</h3>
                  <div className="space-y-2">
                    {incomeStatement.expenses.map((item) => (
                      <div key={item.account.id} className="flex justify-between">
                        <span className="text-sm text-gray-600">{item.account.name}</span>
                        <span className="text-sm font-medium">{formatCurrency(item.balance)}</span>
                      </div>
                    ))}
                    <div className="border-t pt-2 mt-4">
                      <div className="flex justify-between font-semibold">
                        <span>Total Expenses</span>
                        <span>{formatCurrency(incomeStatement.total_expenses)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Net Income Summary */}
              <div className="bg-white shadow rounded-lg lg:col-span-2">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Summary</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{formatCurrency(incomeStatement.total_income)}</div>
                      <div className="text-sm text-gray-600">Total Income</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">{formatCurrency(incomeStatement.total_expenses)}</div>
                      <div className="text-sm text-gray-600">Total Expenses</div>
                    </div>
                    <div className="text-center">
                      <div className={`text-2xl font-bold ${incomeStatement.net_income >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(incomeStatement.net_income)}
                      </div>
                      <div className="text-sm text-gray-600">Net Income</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Export Buttons */}
            <div className="mt-6 flex justify-center space-x-4">
              <button
                onClick={() => exportFinancialReport('profit-loss', 'pdf', { startDate: incomeStartDate, endDate: incomeEndDate })}
                className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 flex items-center"
              >
                <FaDownload className="mr-2" /> Export PDF
              </button>
              <button
                onClick={() => exportFinancialReport('profit-loss', 'excel', { startDate: incomeStartDate, endDate: incomeEndDate })}
                className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 flex items-center"
              >
                <FaDownload className="mr-2" /> Export Excel
              </button>
            </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default FinancialReports;