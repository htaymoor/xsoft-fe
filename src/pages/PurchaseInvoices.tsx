import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPurchaseInvoices } from '../store/slices/purchaseInvoiceSlice';
import type { RootState, AppDispatch } from '../store';
import { FaPlus, FaSearch, FaEye } from 'react-icons/fa';

interface PurchaseInvoice {
  id: number;
  supplier_id: number;
  purchase_order_id?: number;
  invoice_number: string;
  invoice_date: string;
  due_date?: string;
  subtotal: number;
  tax_amount: number;
  vat_amount: number;
  discount_amount: number;
  total_amount: number;
  notes?: string;
  supplier?: {
    id: number;
    name: string;
  };
  purchaseInvoiceItems?: Array<{
    id: number;
    product_id: number;
    quantity: number;
    unit_price: number;
    total_price: number;
    vat_amount: number;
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

const PurchaseInvoices = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { purchaseInvoices, loading, error } = useSelector((state: RootState) => state.purchaseInvoices);

  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [viewingInvoice, setViewingInvoice] = useState<PurchaseInvoice | null>(null);

  useEffect(() => {
    dispatch(fetchPurchaseInvoices());
  }, [dispatch]);

  const filteredInvoices = purchaseInvoices.filter(invoice =>
    invoice.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    invoice.supplier?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleView = (invoice: PurchaseInvoice) => {
    setViewingInvoice(invoice);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setViewingInvoice(null);
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Purchase Invoices</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 flex items-center gap-2"
        >
          <FaPlus /> New Purchase Invoice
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
            placeholder="Search by invoice number or supplier..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Purchase Invoices Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Invoice #
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Supplier
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Due Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredInvoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {invoice.invoice_number}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {invoice.supplier?.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(invoice.invoice_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {invoice.due_date ? new Date(invoice.due_date).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${invoice.total_amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => handleView(invoice)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      <FaEye />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredInvoices.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No purchase invoices found.
          </div>
        )}
      </div>

      {/* Purchase Invoice Form Modal - Placeholder for now */}
      {showForm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                New Purchase Invoice
              </h3>
              <p className="text-sm text-gray-500">Purchase invoice form will be implemented here.</p>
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

      {/* Purchase Invoice View Modal */}
      {viewingInvoice && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Purchase Invoice Details - {viewingInvoice.invoice_number}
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
                  <strong>Supplier:</strong> {viewingInvoice.supplier?.name}
                </div>
                <div>
                  <strong>Invoice Date:</strong> {new Date(viewingInvoice.invoice_date).toLocaleDateString()}
                </div>
                <div>
                  <strong>Due Date:</strong> {viewingInvoice.due_date ? new Date(viewingInvoice.due_date).toLocaleDateString() : 'Not set'}
                </div>
                <div>
                  <strong>Created by:</strong> {viewingInvoice.creator?.name}
                </div>
              </div>

              <div className="mb-4">
                <h4 className="font-medium mb-2">Items</h4>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">VAT</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {viewingInvoice.purchaseInvoiceItems?.map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-2 text-sm">{item.product?.name}</td>
                          <td className="px-4 py-2 text-sm">{item.quantity}</td>
                          <td className="px-4 py-2 text-sm">${item.unit_price.toFixed(2)}</td>
                          <td className="px-4 py-2 text-sm">${item.vat_amount.toFixed(2)}</td>
                          <td className="px-4 py-2 text-sm">${item.total_price.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <strong>Subtotal:</strong> ${viewingInvoice.subtotal.toFixed(2)}
                </div>
                <div>
                  <strong>Tax:</strong> ${viewingInvoice.tax_amount.toFixed(2)}
                </div>
                <div>
                  <strong>VAT:</strong> ${viewingInvoice.vat_amount.toFixed(2)}
                </div>
                <div>
                  <strong>Discount:</strong> ${viewingInvoice.discount_amount.toFixed(2)}
                </div>
                <div className="col-span-2">
                  <strong>Total:</strong> ${viewingInvoice.total_amount.toFixed(2)}
                </div>
              </div>

              {viewingInvoice.notes && (
                <div className="mt-4">
                  <strong>Notes:</strong> {viewingInvoice.notes}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PurchaseInvoices;