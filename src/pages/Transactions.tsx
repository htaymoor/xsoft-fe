import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTransactions, deleteTransaction } from '../store/slices/transactionSlice';
import type { RootState, AppDispatch } from '../store';
import { FaPlus, FaSearch, FaEye, FaTrash } from 'react-icons/fa';

interface JournalEntry {
  id: number;
  transaction_id: number;
  account_id: number;
  debit: number;
  credit: number;
  account?: {
    id: number;
    code: string;
    name: string;
    type: string;
  };
}

interface Transaction {
  id: number;
  transaction_date: string;
  description: string;
  reference_type?: string;
  reference_id?: number;
  created_by: number;
  journalEntries: JournalEntry[];
  creator?: {
    id: number;
    name: string;
  };
  total_debit?: number;
  total_credit?: number;
  created_at: string;
  updated_at: string;
}

const Transactions = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { transactions, loading, error } = useSelector((state: RootState) => state.transactions);

  const [searchTerm, setSearchTerm] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [viewingTransaction, setViewingTransaction] = useState<Transaction | null>(null);

  useEffect(() => {
    dispatch(fetchTransactions());
  }, [dispatch]);

  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = transaction.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          transaction.reference_type?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDateFrom = !dateFrom || new Date(transaction.transaction_date) >= new Date(dateFrom);
    const matchesDateTo = !dateTo || new Date(transaction.transaction_date) <= new Date(dateTo);
    return matchesSearch && matchesDateFrom && matchesDateTo;
  });

  const handleView = (transaction: Transaction) => {
    setViewingTransaction(transaction);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      await dispatch(deleteTransaction(id));
    }
  };

  const handleModalClose = () => {
    setViewingTransaction(null);
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Transactions</h1>
        <button
          onClick={() => alert('Transaction creation form will be implemented')}
          className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 flex items-center gap-2"
        >
          <FaPlus /> New Transaction
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <div className="relative">
              <FaSearch className="absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search by description or reference..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
          <div>
            <input
              type="date"
              placeholder="From date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div>
            <input
              type="date"
              placeholder="To date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Reference
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Debit Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Credit Total
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTransactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(transaction.transaction_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {transaction.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {transaction.reference_type && transaction.reference_id
                      ? `${transaction.reference_type} #${transaction.reference_id}`
                      : '-'
                    }
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${transaction.journalEntries.reduce((sum, entry) => sum + entry.debit, 0).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${transaction.journalEntries.reduce((sum, entry) => sum + entry.credit, 0).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => handleView(transaction)}
                      className="text-blue-600 hover:text-blue-900 mr-4"
                    >
                      <FaEye />
                    </button>
                    <button
                      onClick={() => handleDelete(transaction.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredTransactions.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No transactions found.
          </div>
        )}
      </div>

      {/* Transaction Details Modal */}
      {viewingTransaction && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Transaction Details
                </h3>
                <button
                  onClick={handleModalClose}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <strong>Date:</strong> {new Date(viewingTransaction.transaction_date).toLocaleDateString()}
                </div>
                <div>
                  <strong>Created by:</strong> {viewingTransaction.creator?.name || 'Unknown'}
                </div>
                <div className="col-span-2">
                  <strong>Description:</strong> {viewingTransaction.description}
                </div>
                {viewingTransaction.reference_type && viewingTransaction.reference_id && (
                  <div className="col-span-2">
                    <strong>Reference:</strong> {viewingTransaction.reference_type} #{viewingTransaction.reference_id}
                  </div>
                )}
              </div>

              <div className="mb-4">
                <h4 className="font-medium mb-2">Journal Entries</h4>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Account</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Debit</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Credit</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {viewingTransaction.journalEntries.map((entry) => (
                        <tr key={entry.id}>
                          <td className="px-4 py-2 text-sm">
                            {entry.account?.code} - {entry.account?.name}
                          </td>
                          <td className="px-4 py-2 text-sm">
                            {entry.debit > 0 ? `$${entry.debit.toFixed(2)}` : '-'}
                          </td>
                          <td className="px-4 py-2 text-sm">
                            {entry.credit > 0 ? `$${entry.credit.toFixed(2)}` : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50">
                      <tr>
                        <td className="px-4 py-2 text-sm font-medium">Total</td>
                        <td className="px-4 py-2 text-sm font-medium">
                          ${viewingTransaction.journalEntries.reduce((sum, entry) => sum + entry.debit, 0).toFixed(2)}
                        </td>
                        <td className="px-4 py-2 text-sm font-medium">
                          ${viewingTransaction.journalEntries.reduce((sum, entry) => sum + entry.credit, 0).toFixed(2)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;