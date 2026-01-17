import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPurchaseReturns, updatePurchaseReturn, deletePurchaseReturn } from '../store/slices/purchaseReturnSlice';
import type { RootState, AppDispatch } from '../store';
import { FaPlus, FaSearch, FaEye, FaEdit, FaTrash } from 'react-icons/fa';

interface PurchaseReturn {
  id: number;
  purchase_order_id: number;
  return_date: string;
  reason?: string;
  total_return_amount: number;
  status: 'pending' | 'processed';
  purchaseOrder?: {
    id: number;
    supplier?: {
      id: number;
      name: string;
    };
  };
  purchaseReturnItems?: Array<{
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

const PurchaseReturns = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { purchaseReturns, loading, error } = useSelector((state: RootState) => state.purchaseReturns);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'processed'>('all');
  const [showForm, setShowForm] = useState(false);
  const [viewingReturn, setViewingReturn] = useState<PurchaseReturn | null>(null);

  useEffect(() => {
    dispatch(fetchPurchaseReturns());
  }, [dispatch]);

  const filteredReturns = purchaseReturns.filter(returnItem => {
    const matchesSearch = returnItem.purchaseOrder?.supplier?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || returnItem.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleView = (returnItem: PurchaseReturn) => {
    setViewingReturn(returnItem);
  };

  const handleProcess = async (id: number) => {
    if (window.confirm('Are you sure you want to process this return?')) {
      await dispatch(updatePurchaseReturn({ id, data: { status: 'processed' } }));
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this return?')) {
      await dispatch(deletePurchaseReturn(id));
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setViewingReturn(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'processed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Purchase Returns</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 flex items-center gap-2"
        >
          <FaPlus /> New Purchase Return
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="relative">
              <FaSearch className="absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search by supplier..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="processed">Processed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Purchase Returns Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Return #
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Supplier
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
                <tr key={returnItem.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    #{returnItem.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {returnItem.purchaseOrder?.supplier?.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(returnItem.return_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${returnItem.total_return_amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(returnItem.status)}`}>
                      {returnItem.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => handleView(returnItem)}
                      className="text-blue-600 hover:text-blue-900 mr-4"
                    >
                      <FaEye />
                    </button>
                    {returnItem.status === 'pending' && (
                      <button
                        onClick={() => handleProcess(returnItem.id)}
                        className="text-green-600 hover:text-green-900 mr-4"
                      >
                        <FaEdit />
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
              ))}
            </tbody>
          </table>
        </div>
        {filteredReturns.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No purchase returns found.
          </div>
        )}
      </div>

      {/* Purchase Return Form Modal - Placeholder for now */}
      {showForm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                New Purchase Return
              </h3>
              <p className="text-sm text-gray-500">Purchase return form will be implemented here.</p>
              <div className="flex justify-end mt-4">
                <button
                  onClick={handleFormClose}
                  className="px-4 py-2 bg-gray-300 text-gray-900 rounded-md hover:bg-gray-400"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Purchase Return View Modal */}
      {viewingReturn && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Purchase Return Details - #{viewingReturn.id}
                </h3>
                <button
                  onClick={handleFormClose}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <strong>Supplier:</strong> {viewingReturn.purchaseOrder?.supplier?.name}
                </div>
                <div>
                  <strong>Return Date:</strong> {new Date(viewingReturn.return_date).toLocaleDateString()}
                </div>
                <div>
                  <strong>Status:</strong> <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(viewingReturn.status)}`}>{viewingReturn.status}</span>
                </div>
                <div>
                  <strong>Created by:</strong> {viewingReturn.creator?.name}
                </div>
              </div>

              <div className="mb-4">
                <h4 className="font-medium mb-2">Items</h4>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Qty Returned</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Reason</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {viewingReturn.purchaseReturnItems?.map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-2 text-sm">{item.product?.name}</td>
                          <td className="px-4 py-2 text-sm">{item.quantity_returned}</td>
                          <td className="px-4 py-2 text-sm">${item.unit_price.toFixed(2)}</td>
                          <td className="px-4 py-2 text-sm">${item.total_price.toFixed(2)}</td>
                          <td className="px-4 py-2 text-sm">{item.reason || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="text-right">
                <strong>Total Return Amount:</strong> ${viewingReturn.total_return_amount.toFixed(2)}
              </div>

              {viewingReturn.reason && (
                <div className="mt-4">
                  <strong>Reason:</strong> {viewingReturn.reason}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PurchaseReturns;