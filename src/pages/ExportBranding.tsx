import { useState, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash, FaPalette, FaFileImage } from 'react-icons/fa';

interface BrandingTemplate {
  id: number;
  name: string;
  company_name?: string;
  company_logo_path?: string;
  primary_color: string;
  secondary_color: string;
  font_family: string;
  header_text?: string;
  footer_text?: string;
  include_page_numbers: boolean;
  include_timestamp: boolean;
  include_logo: boolean;
  created_at: string;
}

const ExportBranding = () => {
  const [branding, setBranding] = useState<BrandingTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingBranding, setEditingBranding] = useState<BrandingTemplate | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    company_name: '',
    company_logo_path: '',
    primary_color: '#007bff',
    secondary_color: '#6c757d',
    font_family: 'Arial, sans-serif',
    header_text: '',
    footer_text: '',
    include_page_numbers: true,
    include_timestamp: true,
    include_logo: false,
  });

  useEffect(() => {
    loadBranding();
  }, []);

  const loadBranding = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/exports/branding`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setBranding(data);
      }
    } catch (error) {
      console.error('Failed to load branding:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('token');
      const url = editingBranding
        ? `${import.meta.env.VITE_API_URL}/exports/branding/${editingBranding.id}`
        : `${import.meta.env.VITE_API_URL}/exports/branding`;

      const method = editingBranding ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await loadBranding();
        setShowModal(false);
        resetForm();
      }
    } catch (error) {
      console.error('Failed to save branding:', error);
    }
  };

  const deleteBranding = async (id: number) => {
    if (!confirm('Are you sure you want to delete this branding template?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/exports/branding/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setBranding(branding.filter(item => item.id !== id));
      }
    } catch (error) {
      console.error('Failed to delete branding:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      company_name: '',
      company_logo_path: '',
      primary_color: '#007bff',
      secondary_color: '#6c757d',
      font_family: 'Arial, sans-serif',
      header_text: '',
      footer_text: '',
      include_page_numbers: true,
      include_timestamp: true,
      include_logo: false,
    });
    setEditingBranding(null);
  };

  const openEditModal = (item: BrandingTemplate) => {
    setEditingBranding(item);
    setFormData({
      name: item.name,
      company_name: item.company_name || '',
      company_logo_path: item.company_logo_path || '',
      primary_color: item.primary_color,
      secondary_color: item.secondary_color,
      font_family: item.font_family,
      header_text: item.header_text || '',
      footer_text: item.footer_text || '',
      include_page_numbers: item.include_page_numbers,
      include_timestamp: item.include_timestamp,
      include_logo: item.include_logo,
    });
    setShowModal(true);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Export Branding</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 flex items-center"
        >
          <FaPlus className="mr-2" />
          New Template
        </button>
      </div>

      {/* Branding Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {branding.map((item) => (
          <div key={item.id} className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{item.name}</h3>
              <div className="flex space-x-2">
                <button
                  onClick={() => openEditModal(item)}
                  className="text-indigo-600 hover:text-indigo-900"
                  title="Edit"
                >
                  <FaEdit />
                </button>
                <button
                  onClick={() => deleteBranding(item.id)}
                  className="text-red-600 hover:text-red-900"
                  title="Delete"
                >
                  <FaTrash />
                </button>
              </div>
            </div>

            {item.company_name && (
              <p className="text-sm text-gray-600 mb-2">
                <strong>Company:</strong> {item.company_name}
              </p>
            )}

            <div className="flex items-center space-x-2 mb-3">
              <FaPalette className="text-gray-400" />
              <div className="flex space-x-1">
                <div
                  className="w-4 h-4 rounded border"
                  style={{ backgroundColor: item.primary_color }}
                  title="Primary Color"
                ></div>
                <div
                  className="w-4 h-4 rounded border"
                  style={{ backgroundColor: item.secondary_color }}
                  title="Secondary Color"
                ></div>
              </div>
              <span className="text-sm text-gray-600">{item.font_family}</span>
            </div>

            <div className="text-xs text-gray-500 space-y-1">
              <div>Page Numbers: {item.include_page_numbers ? 'Yes' : 'No'}</div>
              <div>Timestamp: {item.include_timestamp ? 'Yes' : 'No'}</div>
              <div>Logo: {item.include_logo ? 'Yes' : 'No'}</div>
            </div>

            <div className="mt-3 text-xs text-gray-400">
              Created: {new Date(item.created_at).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>

      {branding.length === 0 && (
        <div className="text-center py-12">
          <FaPalette className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No branding templates</h3>
          <p className="mt-1 text-sm text-gray-500">Create your first branding template to customize your exports.</p>
          <button
            onClick={() => setShowModal(true)}
            className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
          >
            Create Template
          </button>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingBranding ? 'Edit Branding Template' : 'Create Branding Template'}
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Template Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Company Name
                    </label>
                    <input
                      type="text"
                      value={formData.company_name}
                      onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Company Logo Path
                  </label>
                  <input
                    type="text"
                    value={formData.company_logo_path}
                    onChange={(e) => setFormData({ ...formData, company_logo_path: e.target.value })}
                    placeholder="storage/logos/company-logo.png"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Path to logo file in storage (leave empty to not include logo)
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Primary Color
                    </label>
                    <input
                      type="color"
                      value={formData.primary_color}
                      onChange={(e) => setFormData({ ...formData, primary_color: e.target.value })}
                      className="w-full h-10 border border-gray-300 rounded-md"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Secondary Color
                    </label>
                    <input
                      type="color"
                      value={formData.secondary_color}
                      onChange={(e) => setFormData({ ...formData, secondary_color: e.target.value })}
                      className="w-full h-10 border border-gray-300 rounded-md"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Font Family
                    </label>
                    <select
                      value={formData.font_family}
                      onChange={(e) => setFormData({ ...formData, font_family: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="Arial, sans-serif">Arial</option>
                      <option value="Helvetica, sans-serif">Helvetica</option>
                      <option value="Times New Roman, serif">Times New Roman</option>
                      <option value="Georgia, serif">Georgia</option>
                      <option value="Verdana, sans-serif">Verdana</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Header Text
                  </label>
                  <textarea
                    value={formData.header_text}
                    onChange={(e) => setFormData({ ...formData, header_text: e.target.value })}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Text to display in the header of exports"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Footer Text
                  </label>
                  <textarea
                    value={formData.footer_text}
                    onChange={(e) => setFormData({ ...formData, footer_text: e.target.value })}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Text to display in the footer of exports"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.include_page_numbers}
                      onChange={(e) => setFormData({ ...formData, include_page_numbers: e.target.checked })}
                      className="form-checkbox"
                    />
                    <label className="ml-2 text-sm text-gray-700">Include Page Numbers</label>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.include_timestamp}
                      onChange={(e) => setFormData({ ...formData, include_timestamp: e.target.checked })}
                      className="form-checkbox"
                    />
                    <label className="ml-2 text-sm text-gray-700">Include Timestamp</label>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.include_logo}
                      onChange={(e) => setFormData({ ...formData, include_logo: e.target.checked })}
                      className="form-checkbox"
                    />
                    <label className="ml-2 text-sm text-gray-700">Include Logo</label>
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      resetForm();
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700"
                  >
                    {editingBranding ? 'Update' : 'Create'} Template
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExportBranding;