import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSupplierPayments, deleteSupplierPayment } from '../store/slices/supplierPaymentSlice';
import type { RootState, AppDispatch } from '../store';
import { FaPlus, FaSearch, FaEye, FaTrash } from 'react-icons/fa';

interface SupplierPayment {
  id: number;
  supplier_id: number;
  purchase_order_id?: number;
  payment_date: string;
  amount: number;
  payment_method: string;
  reference_number?: string;
  notes?: string;
  supplier?: {
    id: number;
    name: string;
  };
  purchaseOrder?: {
    id: number;
  };
  creator?: {
    id: number;
    name: string;
  };
}

const SupplierPayments = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { supplierPayments, loading, error } = useSelector((state: RootState) => state.supplierPayments);

  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [viewingPayment, setViewingPayment] = useState<SupplierPayment | null>(null);

  useEffect(() => {
    dispatch(fetchSupplierPayments());
  }, [dispatch]);

  const filteredPayments = supplierPayments.filter(payment =>
    payment.supplier?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    payment.reference_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    payment.payment_method.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleView = (payment: SupplierPayment) => {
    setViewingPayment(payment);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this payment?')) {
      await dispatch(deleteSupplierPayment(id));
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setViewingPayment(null);
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Supplier Payments</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 flex items-center gap-2"
        >
          <FaPlus /> New Payment
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Search */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="relative">
          <FaSearch className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search by supplier, reference, or method..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Supplier Payments Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Payment #
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Supplier
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Method
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Reference
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPayments.map((payment) => (
                <tr key={payment.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    #{payment.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {payment.supplier?.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(payment.payment_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${payment.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {payment.payment_method}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {payment.reference_number || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => handleView(payment)}
                      className="text-blue-600 hover:text-blue-900 mr-4"
                    >
                      <FaEye />
                    </button>
                    <button
                      onClick={() => handleDelete(payment.id)}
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
        {filteredPayments.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No supplier payments found.
          </div>
        )}
      </div>

      {/* Supplier Payment Form Modal - Placeholder for now */}
      {showForm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                New Supplier Payment
              </h3>
              <p className="text-sm text-gray-500">Supplier payment form will be implemented here.</p>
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

      {/* Supplier Payment View Modal */}
      {viewingPayment && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-2xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Payment Details - #{viewingPayment.id}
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
                  <strong>Supplier:</strong> {viewingPayment.supplier?.name}
                </div>
                <div>
                  <strong>Payment Date:</strong> {new Date(viewingPayment.payment_date).toLocaleDateString()}
                </div>
                <div>
                  <strong>Amount:</strong> ${viewingPayment.amount.toFixed(2)}
                </div>
                <div>
                  <strong>Payment Method:</strong> {viewingPayment.payment_method}
                </div>
                <div>
                  <strong>Reference Number:</strong> {viewingPayment.reference_number || 'Not provided'}
                </div>
                <div>
                  <strong>Created by:</strong> {viewingPayment.creator?.name}
                </div>
              </div>

              {viewingPayment.purchaseOrder && (
                <div className="mb-4">
                  <strong>Purchase Order:</strong> #{viewingPayment.purchaseOrder.id}
                </div>
              )}

              {viewingPayment.notes && (
                <div className="mt-4">
                  <strong>Notes:</strong> {viewingPayment.notes}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupplierPayments;