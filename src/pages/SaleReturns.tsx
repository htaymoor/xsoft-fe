import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSaleReturns, updateSaleReturn, deleteSaleReturn } from '../store/slices/saleReturnSlice';
import type { RootState, AppDispatch } from '../store';
import { FaSearch, FaEye, FaCheck, FaTrash } from 'react-icons/fa';

interface SaleReturn {
  id: number;
  sale_id: number;
  return_date: string;
  reason?: string;
  total_return_amount: number;
  status: 'pending' | 'processed';
  sale?: {
    id: number;
    invoice_number: string;
    customer?: {
      id: number;
      name: string;
    };
  };
  saleReturnItems?: Array<{
    id: number;
    product_id: number;
    quantity_returned: number;
    unit_price: number;
    total_price: number;
    reason?: string;
    product?: {
      id: number;
      name: string;
    };
  }>;
  creator?: {
    id: number;
    name: string;
  };
}

const SaleReturns = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { saleReturns, loading, error } = useSelector((state: RootState) => state.saleReturns);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'processed'>('all');
  const [showDetails, setShowDetails] = useState<number | null>(null);

  useEffect(() => {
    dispatch(fetchSaleReturns());
  }, [dispatch]);

  const filteredReturns = saleReturns.filter(returnItem => {
    const matchesSearch = returnItem.sale?.invoice_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         returnItem.sale?.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || returnItem.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleProcess = async (id: number) => {
    if (window.confirm('Are you sure you want to process this return?')) {
      await dispatch(updateSaleReturn({ id, data: { status: 'processed' } }));
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this return?')) {
      await dispatch(deleteSaleReturn(id));
    }
  };

  const toggleDetails = (id: number) => {
    setShowDetails(showDetails === id ? null : id);
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Sale Returns</h1>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <FaSearch className="absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search by invoice number or customer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
          <div className="w-full md:w-48">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'pending' | 'processed')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="processed">Processed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Returns Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Invoice
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Return Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredReturns.map((returnItem) => (
                <>
                  <tr key={returnItem.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {returnItem.sale?.invoice_number}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {returnItem.sale?.customer?.name || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(returnItem.return_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ${returnItem.total_return_amount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        returnItem.status === 'processed'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {returnItem.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => toggleDetails(returnItem.id)}
                        className="text-blue-600 hover:text-blue-900 mr-4"
                      >
                        <FaEye />
                      </button>
                      {returnItem.status === 'pending' && (
                        <button
                          onClick={() => handleProcess(returnItem.id)}
                          className="text-green-600 hover:text-green-900 mr-4"
                        >
                          <FaCheck />
                        </button>
                      )}
                      {returnItem.status === 'pending' && (
                        <button
                          onClick={() => handleDelete(returnItem.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <FaTrash />
                        </button>
                      )}
                    </td>
                  </tr>
                  {showDetails === returnItem.id && (
                    <tr>
                      <td colSpan={6} className="px-6 py-4 bg-gray-50">
                        <div className="text-sm">
                          <div className="mb-2">
                            <strong>Reason:</strong> {returnItem.reason || 'N/A'}
                          </div>
                          <div className="mb-2">
                            <strong>Items:</strong>
                          </div>
                          <div className="ml-4">
                            {returnItem.saleReturnItems?.map((item, index) => (
                              <div key={index} className="mb-1">
                                {item.product?.name} - Qty: {item.quantity_returned} × ${item.unit_price.toFixed(2)} = ${item.total_price.toFixed(2)}
                                {item.reason && ` (${item.reason})`}
                              </div>
                            ))}
                          </div>
                          <div className="mt-2">
                            <strong>Created by:</strong> {returnItem.creator?.name}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
        {filteredReturns.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No sale returns found.
          </div>
        )}
      </div>
    </div>
  );
};

export default SaleReturns;