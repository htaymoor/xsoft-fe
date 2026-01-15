import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUsers } from '../store/slices/userSlice';
import type { RootState, AppDispatch } from '../store';
import type { User } from '../store/slices/userSlice';
import UserList from '../components/UserList';
import UserForm from '../components/UserForm';
import RolePermissionManagement from '../components/RolePermissionManagement';
import { FaPlus, FaUsersCog } from 'react-icons/fa';

const Users = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { users, loading, error } = useSelector((state: RootState) => state.users);
  const { user: currentUser } = useSelector((state: RootState) => state.auth);

  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'users' | 'roles'>('users');

  useEffect(() => {
    if (activeTab === 'users') {
      dispatch(fetchUsers());
    }
  }, [dispatch, activeTab]);

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setShowUserForm(true);
  };

  const handleFormClose = () => {
    setShowUserForm(false);
    setEditingUser(null);
  };

  // Check if current user is admin
  const isAdmin = currentUser?.roles.some(role => role.name === 'admin');

  if (!isAdmin) {
    return (
      <div className="p-6">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p>You don't have permission to access this page. Admin access required.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
      </div>

      {/* Tab Navigation */}
      <div className="mb-6">
        <nav className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('users')}
            className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'users'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <FaUsersCog className="inline mr-2" />
            Users
          </button>
          <button
            onClick={() => setActiveTab('roles')}
            className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'roles'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <FaUsersCog className="inline mr-2" />
            Roles & Permissions
          </button>
        </nav>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {activeTab === 'users' && (
        <>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Users</h2>
            <button
              onClick={() => setShowUserForm(true)}
              className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 flex items-center gap-2"
            >
              <FaPlus /> Add User
            </button>
          </div>

          <UserList
            users={users}
            onEdit={handleEditUser}
            loading={loading}
          />

          {/* User Form Modal */}
          {showUserForm && (
            <UserForm
              user={editingUser}
              onClose={handleFormClose}
            />
          )}
        </>
      )}

      {activeTab === 'roles' && (
        <RolePermissionManagement />
      )}
    </div>
  );
};

export default Users;