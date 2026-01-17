import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAccounts, deleteAccount } from '../store/slices/accountSlice';
import type { RootState, AppDispatch } from '../store';
import AccountForm from '../components/AccountForm';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';

interface Account {
  id: number;
  code: string;
  name: string;
  type: 'asset' | 'liability' | 'equity' | 'income' | 'expense';
  parent_id?: number;
  is_active: boolean;
  description?: string;
  parent?: Account;
  children?: Account[];
  balance?: number;
  created_at: string;
  updated_at: string;
}

const Accounts = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { accounts, loading, error } = useSelector((state: RootState) => state.accounts);

  const [showForm, setShowForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);

  useEffect(() => {
    dispatch(fetchAccounts());
  }, [dispatch]);

  const handleEdit = (account: Account) => {
    setEditingAccount(account);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this account?')) {
      await dispatch(deleteAccount(id));
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingAccount(null);
  };

  const renderAccountTree = (account: Account, level = 0): React.ReactElement => {
    return (
      <div key={account.id}>
        <tr className="border-b">
          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900" style={{ paddingLeft: `${level * 20 + 24}px` }}>
            {level > 0 && '└─'} {account.code}
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
            {account.name}
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">
            {account.type}
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
            {account.description}
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
            {account.parent?.name}
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
            {account.is_active ? 'Active' : 'Inactive'}
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
            {account.balance ? `$${account.balance.toFixed(2)}` : '-'}
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
            <button
              onClick={() => handleEdit(account)}
              className="text-indigo-600 hover:text-indigo-900 mr-4"
            >
              <FaEdit />
            </button>
            <button
              onClick={() => handleDelete(account.id)}
              className="text-red-600 hover:text-red-900"
            >
              <FaTrash />
            </button>
          </td>
        </tr>
        {account.children?.map(child => renderAccountTree(child, level + 1))}
      </div>
    );
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Chart of Accounts</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 flex items-center gap-2"
        >
          <FaPlus /> Add Account
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Accounts Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Code
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Parent Account
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Balance
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {accounts.filter(acc => !acc.parent_id).map(account => renderAccountTree(account))}
            </tbody>
          </table>
        </div>
        {accounts.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No accounts found.
          </div>
        )}
      </div>

      {/* Account Form Modal */}
      {showForm && (
        <AccountForm
          account={editingAccount}
          accounts={accounts}
          onClose={handleFormClose}
        />
      )}
    </div>
  );
};

export default Accounts;