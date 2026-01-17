import { useEffect, useState } from 'react';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';

interface BankReconciliation {
  id: number;
  bank_account: { name: string };
  statement_date: string;
  statement_balance: number;
  book_balance: number;
  reconciled_balance: number;
  status: string;
}

const BankReconciliation = () => {
  const [reconciliations, setReconciliations] = useState<BankReconciliation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReconciliations();
  }, []);

  const fetchReconciliations = async () => {
    try {
      const response = await fetch('/api/bank-reconciliations');
      const data = await response.json();
      setReconciliations(data);
    } catch (error) {
      console.error('Error fetching reconciliations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this reconciliation?')) {
      try {
        await fetch(`/api/bank-reconciliations/${id}`, { method: 'DELETE' });
        setReconciliations(reconciliations.filter(rec => rec.id !== id));
      } catch (error) {
        console.error('Error deleting reconciliation:', error);
      }
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Bank Reconciliation</h1>
        <button className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 flex items-center gap-2">
          <FaPlus /> New Reconciliation
        </button>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bank Account</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statement Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statement Balance</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Book Balance</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reconciled</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {reconciliations.map(rec => (
              <tr key={rec.id}>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{rec.bank_account.name}</td>
                <td className="px-6 py-4 text-sm text-gray-900">{rec.statement_date}</td>
                <td className="px-6 py-4 text-sm text-gray-900">${rec.statement_balance.toFixed(2)}</td>
                <td className="px-6 py-4 text-sm text-gray-900">${rec.book_balance.toFixed(2)}</td>
                <td className="px-6 py-4 text-sm text-gray-900">${rec.reconciled_balance.toFixed(2)}</td>
                <td className="px-6 py-4 text-sm text-gray-900 capitalize">{rec.status}</td>
                <td className="px-6 py-4 text-right text-sm font-medium">
                  <button className="text-indigo-600 hover:text-indigo-900 mr-4">
                    <FaEdit />
                  </button>
                  <button onClick={() => handleDelete(rec.id)} className="text-red-600 hover:text-red-900">
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BankReconciliation;