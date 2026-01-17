import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchSettings,
  updateSettings,
  fetchModules,
  updateModules,
  fetchBusinessRules,
  updateBusinessRules,
  fetchSecuritySettings,
  updateSecuritySettings,
  fetchPerformanceSettings,
  updatePerformanceSettings,
  fetchIntegrationSettings,
  updateIntegrationSettings,
  fetchUserPreferences,
  updateUserPreferences
} from '../store/slices/settingsSlice';
import type { RootState, AppDispatch } from '../store';
import { FaSave, FaDownload, FaTrash, FaUndo } from 'react-icons/fa';
import hardwareService from '../services/HardwareService';

interface ValidationErrors {
  vat_rate?: string;
  company_email?: string;
  smtp_host?: string;
  smtp_port?: string;
  currency?: string;
  timezone?: string;
}

const Settings = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    settings,
    modules,
    businessRules,
    security,
    performance,
    integrations,
    userPreferences,
    loading,
    error
  } = useSelector((state: RootState) => state.settings);

  const [activeTab, setActiveTab] = useState('general');
   const [formData, setFormData] = useState<Record<string, any>>({});
   const [saving, setSaving] = useState(false);
   const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
   const [hardwareConfig, setHardwareConfig] = useState(hardwareService.getConfig());
   const [backups, setBackups] = useState<any[]>([]);
   const [backupLoading, setBackupLoading] = useState(false);

  useEffect(() => {
    dispatch(fetchSettings());
    dispatch(fetchModules());
    dispatch(fetchBusinessRules());
    dispatch(fetchSecuritySettings());
    dispatch(fetchPerformanceSettings());
    dispatch(fetchIntegrationSettings());
    dispatch(fetchUserPreferences());
  }, [dispatch]);

  useEffect(() => {
    setFormData(settings);
  }, [settings]);

  useEffect(() => {
    if (activeTab === 'backup') {
      fetchBackups();
    }
  }, [activeTab]);

  const handleInputChange = (key: string, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleNestedInputChange = (parentKey: string, childKey: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [parentKey]: {
        ...prev[parentKey],
        [childKey]: value
      }
    }));
  };

  const handleHardwareChange = (key: keyof typeof hardwareConfig, value: boolean | number | string) => {
    const newConfig = { ...hardwareConfig, [key]: value };
    setHardwareConfig(newConfig);
    hardwareService.updateConfig(newConfig);
  };

  const validateForm = (): boolean => {
    const errors: ValidationErrors = {};

    // General validations
    const vatRate = parseFloat(formData.vat_rate || '0');
    if (isNaN(vatRate) || vatRate < 0 || vatRate > 100) {
      errors.vat_rate = 'VAT rate must be a number between 0 and 100';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.company_email && !emailRegex.test(formData.company_email)) {
      errors.company_email = 'Please enter a valid email address';
    }

    // Email validations
    if (formData.email_smtp?.host && !formData.email_smtp.host.trim()) {
      errors.smtp_host = 'SMTP host is required';
    }
    if (formData.email_smtp?.port && (isNaN(parseInt(formData.email_smtp.port)) || parseInt(formData.email_smtp.port) <= 0)) {
      errors.smtp_port = 'SMTP port must be a valid number';
    }

    // System validations
    if (formData.currency && !formData.currency.trim()) {
      errors.currency = 'Currency is required';
    }
    if (formData.timezone && !formData.timezone.trim()) {
      errors.timezone = 'Timezone is required';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    setSaving(true);
    try {
      await dispatch(updateSettings(formData));
    } finally {
      setSaving(false);
    }
  };

  const fetchBackups = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/backups', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      setBackups(data);
    } catch (error) {
      console.error('Failed to fetch backups', error);
    }
  };

  const createBackup = async () => {
    setBackupLoading(true);
    try {
      const token = localStorage.getItem('token');
      await fetch('/api/backups', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchBackups();
    } catch (error) {
      console.error('Failed to create backup', error);
    } finally {
      setBackupLoading(false);
    }
  };

  const downloadBackup = (filename: string) => {
    const token = localStorage.getItem('token');
    window.open(`/api/backups/${filename}/download`, '_blank');
  };

  const deleteBackup = async (filename: string) => {
    if (!confirm('Are you sure you want to delete this backup?')) return;
    try {
      const token = localStorage.getItem('token');
      await fetch(`/api/backups/${filename}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchBackups();
    } catch (error) {
      console.error('Failed to delete backup', error);
    }
  };

  const restoreBackup = async (filename: string) => {
    if (!confirm('Are you sure you want to restore from this backup? This will overwrite current data.')) return;
    try {
      const token = localStorage.getItem('token');
      await fetch(`/api/backups/${filename}/restore`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Backup restored successfully');
    } catch (error) {
      console.error('Failed to restore backup', error);
    }
  };

  const moduleList = [
    { key: 'module_sales', label: 'Sales Module' },
    { key: 'module_purchase', label: 'Purchase Module' },
    { key: 'module_inventory', label: 'Inventory Module' },
    { key: 'module_accounting', label: 'Accounting Module' },
    { key: 'module_pos', label: 'Point of Sale' },
    { key: 'module_reports', label: 'Reports Module' },
    { key: 'module_backup', label: 'Backup Module' },
    { key: 'module_fbr_integration', label: 'FBR Integration' },
  ];

  if (loading && Object.keys(settings).length === 0) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  const tabs = [
    { id: 'general', label: 'General' },
    { id: 'modules', label: 'Modules' },
    { id: 'business-rules', label: 'Business Rules' },
    { id: 'security', label: 'Security' },
    { id: 'performance', label: 'Performance' },
    { id: 'integrations', label: 'Integrations' },
    { id: 'user-preferences', label: 'User Preferences' },
    { id: 'email', label: 'Email' },
    { id: 'notifications', label: 'Notifications' },
    { id: 'system', label: 'System' },
    { id: 'api', label: 'API Keys' },
    { id: 'hardware', label: 'Hardware' },
    { id: 'backup', label: 'Backup' },
  ];

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">System Settings</h1>
        <button
          onClick={handleSubmit}
          disabled={saving}
          className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 flex items-center gap-2 disabled:opacity-50"
        >
          <FaSave /> {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* General Tab */}
        {activeTab === 'general' && (
          <>
            {/* Company Information */}
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Company Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Company Name</label>
                  <input
                    type="text"
                    value={formData.company_name || ''}
                    onChange={(e) => handleInputChange('company_name', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">VAT Rate (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.vat_rate || ''}
                    onChange={(e) => handleInputChange('vat_rate', e.target.value)}
                    className={`mt-1 block w-full border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 ${
                      validationErrors.vat_rate ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {validationErrors.vat_rate && (
                    <p className="mt-1 text-sm text-red-600">{validationErrors.vat_rate}</p>
                  )}
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">Company Address</label>
                  <textarea
                    value={formData.company_address || ''}
                    onChange={(e) => handleInputChange('company_address', e.target.value)}
                    rows={3}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Phone</label>
                  <input
                    type="tel"
                    value={formData.company_phone || ''}
                    onChange={(e) => handleInputChange('company_phone', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <input
                    type="email"
                    value={formData.company_email || ''}
                    onChange={(e) => handleInputChange('company_email', e.target.value)}
                    className={`mt-1 block w-full border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 ${
                      validationErrors.company_email ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {validationErrors.company_email && (
                    <p className="mt-1 text-sm text-red-600">{validationErrors.company_email}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Advanced System Settings */}
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Advanced System Settings</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Currency</label>
                  <input
                    type="text"
                    value={formData.currency || ''}
                    onChange={(e) => handleInputChange('currency', e.target.value)}
                    className={`mt-1 block w-full border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 ${
                      validationErrors.currency ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {validationErrors.currency && (
                    <p className="mt-1 text-sm text-red-600">{validationErrors.currency}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Timezone</label>
                  <input
                    type="text"
                    value={formData.timezone || ''}
                    onChange={(e) => handleInputChange('timezone', e.target.value)}
                    className={`mt-1 block w-full border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 ${
                      validationErrors.timezone ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {validationErrors.timezone && (
                    <p className="mt-1 text-sm text-red-600">{validationErrors.timezone}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Language</label>
                  <select
                    value={formData.language || 'en'}
                    onChange={(e) => handleInputChange('language', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="en">English</option>
                    <option value="ur">Urdu</option>
                    <option value="ar">Arabic</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Date Format</label>
                  <select
                    value={formData.date_format || 'Y-m-d'}
                    onChange={(e) => handleInputChange('date_format', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="Y-m-d">YYYY-MM-DD</option>
                    <option value="d/m/Y">DD/MM/YYYY</option>
                    <option value="m/d/Y">MM/DD/YYYY</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Time Format</label>
                  <select
                    value={formData.time_format || 'H:i:s'}
                    onChange={(e) => handleInputChange('time_format', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="H:i:s">24-hour (HH:MM:SS)</option>
                    <option value="h:i:s A">12-hour (HH:MM:SS AM/PM)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Fiscal Year Start (MM-DD)</label>
                  <input
                    type="text"
                    placeholder="01-01"
                    value={formData.fiscal_year_start || ''}
                    onChange={(e) => handleInputChange('fiscal_year_start', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {/* Modules Tab */}
        {activeTab === 'modules' && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Module Enablement</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {moduleList.map((module) => (
                <div key={module.key} className="flex items-center">
                  <input
                    type="checkbox"
                    id={module.key}
                    checked={modules[module.key] || false}
                    onChange={(e) => {
                      const updatedModules = { ...modules, [module.key]: e.target.checked };
                      dispatch(updateModules(updatedModules));
                    }}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <label htmlFor={module.key} className="ml-2 block text-sm text-gray-900">
                    {module.label}
                  </label>
                </div>
              ))}
            </div>
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> Changing module settings may require system restart and can affect application functionality.
                Some modules have dependencies that must be enabled first.
              </p>
            </div>
          </div>
        )}

        {/* Business Rules Tab */}
        {activeTab === 'business-rules' && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Business Rules Configuration</h2>
            <div className="space-y-6">
              {/* Tax Rates */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3">Tax Rates (%)</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Standard Rate</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      value={businessRules?.tax_rates?.standard || ''}
                      onChange={(e) => {
                        const updatedRules = {
                          ...businessRules,
                          tax_rates: {
                            ...businessRules?.tax_rates,
                            standard: parseFloat(e.target.value) || 0
                          }
                        };
                        dispatch(updateBusinessRules(updatedRules));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Reduced Rate</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      value={businessRules?.tax_rates?.reduced || ''}
                      onChange={(e) => {
                        const updatedRules = {
                          ...businessRules,
                          tax_rates: {
                            ...businessRules?.tax_rates,
                            reduced: parseFloat(e.target.value) || 0
                          }
                        };
                        dispatch(updateBusinessRules(updatedRules));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Zero Rate</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      value={businessRules?.tax_rates?.zero || ''}
                      onChange={(e) => {
                        const updatedRules = {
                          ...businessRules,
                          tax_rates: {
                            ...businessRules?.tax_rates,
                            zero: parseFloat(e.target.value) || 0
                          }
                        };
                        dispatch(updateBusinessRules(updatedRules));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Discount Policies */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3">Discount Policies</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Max Discount (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      value={businessRules?.discount_policies?.max_discount_percent || ''}
                      onChange={(e) => {
                        const updatedRules = {
                          ...businessRules,
                          discount_policies: {
                            ...businessRules?.discount_policies,
                            max_discount_percent: parseFloat(e.target.value) || 0
                          }
                        };
                        dispatch(updateBusinessRules(updatedRules));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Approval Required Above (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      value={businessRules?.discount_policies?.require_approval_above || ''}
                      onChange={(e) => {
                        const updatedRules = {
                          ...businessRules,
                          discount_policies: {
                            ...businessRules?.discount_policies,
                            require_approval_above: parseFloat(e.target.value) || 0
                          }
                        };
                        dispatch(updateBusinessRules(updatedRules));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="auto_apply_loyalty"
                      checked={businessRules?.discount_policies?.auto_apply_loyalty || false}
                      onChange={(e) => {
                        const updatedRules = {
                          ...businessRules,
                          discount_policies: {
                            ...businessRules?.discount_policies,
                            auto_apply_loyalty: e.target.checked
                          }
                        };
                        dispatch(updateBusinessRules(updatedRules));
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="auto_apply_loyalty" className="ml-2 block text-sm text-gray-900">
                      Auto-apply loyalty discounts
                    </label>
                  </div>
                </div>
              </div>

              {/* Inventory Thresholds */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3">Inventory Thresholds</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Low Stock Warning</label>
                    <input
                      type="number"
                      min="0"
                      value={businessRules?.inventory_thresholds?.low_stock_warning || ''}
                      onChange={(e) => {
                        const updatedRules = {
                          ...businessRules,
                          inventory_thresholds: {
                            ...businessRules?.inventory_thresholds,
                            low_stock_warning: parseInt(e.target.value) || 0
                          }
                        };
                        dispatch(updateBusinessRules(updatedRules));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Critical Stock Alert</label>
                    <input
                      type="number"
                      min="0"
                      value={businessRules?.inventory_thresholds?.critical_stock_alert || ''}
                      onChange={(e) => {
                        const updatedRules = {
                          ...businessRules,
                          inventory_thresholds: {
                            ...businessRules?.inventory_thresholds,
                            critical_stock_alert: parseInt(e.target.value) || 0
                          }
                        };
                        dispatch(updateBusinessRules(updatedRules));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="auto_reorder"
                      checked={businessRules?.inventory_thresholds?.auto_reorder || false}
                      onChange={(e) => {
                        const updatedRules = {
                          ...businessRules,
                          inventory_thresholds: {
                            ...businessRules?.inventory_thresholds,
                            auto_reorder: e.target.checked
                          }
                        };
                        dispatch(updateBusinessRules(updatedRules));
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="auto_reorder" className="ml-2 block text-sm text-gray-900">
                      Auto-reorder when low
                    </label>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Reorder Quantity</label>
                    <input
                      type="number"
                      min="0"
                      value={businessRules?.inventory_thresholds?.reorder_quantity || ''}
                      onChange={(e) => {
                        const updatedRules = {
                          ...businessRules,
                          inventory_thresholds: {
                            ...businessRules?.inventory_thresholds,
                            reorder_quantity: parseInt(e.target.value) || 0
                          }
                        };
                        dispatch(updateBusinessRules(updatedRules));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Terms */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3">Payment Terms</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Default Due Days</label>
                    <input
                      type="number"
                      min="0"
                      value={businessRules?.payment_terms?.default_due_days || ''}
                      onChange={(e) => {
                        const updatedRules = {
                          ...businessRules,
                          payment_terms: {
                            ...businessRules?.payment_terms,
                            default_due_days: parseInt(e.target.value) || 0
                          }
                        };
                        dispatch(updateBusinessRules(updatedRules));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Late Payment Fee (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={businessRules?.payment_terms?.late_payment_fee || ''}
                      onChange={(e) => {
                        const updatedRules = {
                          ...businessRules,
                          payment_terms: {
                            ...businessRules?.payment_terms,
                            late_payment_fee: parseFloat(e.target.value) || 0
                          }
                        };
                        dispatch(updateBusinessRules(updatedRules));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Grace Period Days</label>
                    <input
                      type="number"
                      min="0"
                      value={businessRules?.payment_terms?.grace_period_days || ''}
                      onChange={(e) => {
                        const updatedRules = {
                          ...businessRules,
                          payment_terms: {
                            ...businessRules?.payment_terms,
                            grace_period_days: parseInt(e.target.value) || 0
                          }
                        };
                        dispatch(updateBusinessRules(updatedRules));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Security Settings</h2>
            <div className="space-y-6">
              {/* Password Policy */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3">Password Policy</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Minimum Length</label>
                    <input
                      type="number"
                      min="4"
                      max="128"
                      value={security?.password_policy?.min_length || ''}
                      onChange={(e) => {
                        const updatedSecurity = {
                          ...security,
                          password_policy: {
                            ...security?.password_policy,
                            min_length: parseInt(e.target.value) || 8
                          }
                        };
                        dispatch(updateSecuritySettings(updatedSecurity));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Maximum Age (days)</label>
                    <input
                      type="number"
                      min="0"
                      value={security?.password_policy?.max_age_days || ''}
                      onChange={(e) => {
                        const updatedSecurity = {
                          ...security,
                          password_policy: {
                            ...security?.password_policy,
                            max_age_days: parseInt(e.target.value) || 90
                          }
                        };
                        dispatch(updateSecuritySettings(updatedSecurity));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="require_uppercase"
                      checked={security?.password_policy?.require_uppercase || false}
                      onChange={(e) => {
                        const updatedSecurity = {
                          ...security,
                          password_policy: {
                            ...security?.password_policy,
                            require_uppercase: e.target.checked
                          }
                        };
                        dispatch(updateSecuritySettings(updatedSecurity));
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="require_uppercase" className="ml-2 block text-sm text-gray-900">
                      Require uppercase letters
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="require_lowercase"
                      checked={security?.password_policy?.require_lowercase || false}
                      onChange={(e) => {
                        const updatedSecurity = {
                          ...security,
                          password_policy: {
                            ...security?.password_policy,
                            require_lowercase: e.target.checked
                          }
                        };
                        dispatch(updateSecuritySettings(updatedSecurity));
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="require_lowercase" className="ml-2 block text-sm text-gray-900">
                      Require lowercase letters
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="require_numbers"
                      checked={security?.password_policy?.require_numbers || false}
                      onChange={(e) => {
                        const updatedSecurity = {
                          ...security,
                          password_policy: {
                            ...security?.password_policy,
                            require_numbers: e.target.checked
                          }
                        };
                        dispatch(updateSecuritySettings(updatedSecurity));
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="require_numbers" className="ml-2 block text-sm text-gray-900">
                      Require numbers
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="require_symbols"
                      checked={security?.password_policy?.require_symbols || false}
                      onChange={(e) => {
                        const updatedSecurity = {
                          ...security,
                          password_policy: {
                            ...security?.password_policy,
                            require_symbols: e.target.checked
                          }
                        };
                        dispatch(updateSecuritySettings(updatedSecurity));
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="require_symbols" className="ml-2 block text-sm text-gray-900">
                      Require symbols
                    </label>
                  </div>
                </div>
              </div>

              {/* Session Management */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3">Session Management</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Session Timeout (minutes)</label>
                    <input
                      type="number"
                      min="5"
                      max="1440"
                      value={security?.session_timeout || ''}
                      onChange={(e) => {
                        const updatedSecurity = {
                          ...security,
                          session_timeout: parseInt(e.target.value) || 480
                        };
                        dispatch(updateSecuritySettings(updatedSecurity));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Max Login Attempts</label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={security?.max_login_attempts || ''}
                      onChange={(e) => {
                        const updatedSecurity = {
                          ...security,
                          max_login_attempts: parseInt(e.target.value) || 5
                        };
                        dispatch(updateSecuritySettings(updatedSecurity));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Lockout Duration (minutes)</label>
                    <input
                      type="number"
                      min="1"
                      max="1440"
                      value={security?.lockout_duration || ''}
                      onChange={(e) => {
                        const updatedSecurity = {
                          ...security,
                          lockout_duration: parseInt(e.target.value) || 30
                        };
                        dispatch(updateSecuritySettings(updatedSecurity));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Audit Logging */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3">Audit Logging</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="audit_enabled"
                      checked={security?.audit_logging?.enabled || false}
                      onChange={(e) => {
                        const updatedSecurity = {
                          ...security,
                          audit_logging: {
                            ...security?.audit_logging,
                            enabled: e.target.checked
                          }
                        };
                        dispatch(updateSecuritySettings(updatedSecurity));
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="audit_enabled" className="ml-2 block text-sm text-gray-900">
                      Enable audit logging
                    </label>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Retention Period (days)</label>
                    <input
                      type="number"
                      min="1"
                      max="3650"
                      value={security?.audit_logging?.retention_days || ''}
                      onChange={(e) => {
                        const updatedSecurity = {
                          ...security,
                          audit_logging: {
                            ...security?.audit_logging,
                            retention_days: parseInt(e.target.value) || 365
                          }
                        };
                        dispatch(updateSecuritySettings(updatedSecurity));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Two-Factor Authentication */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3">Two-Factor Authentication</h3>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="tfa_enabled"
                      checked={security?.two_factor_auth?.enabled || false}
                      onChange={(e) => {
                        const updatedSecurity = {
                          ...security,
                          two_factor_auth: {
                            ...security?.two_factor_auth,
                            enabled: e.target.checked
                          }
                        };
                        dispatch(updateSecuritySettings(updatedSecurity));
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="tfa_enabled" className="ml-2 block text-sm text-gray-900">
                      Enable two-factor authentication
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="tfa_required_admins"
                      checked={security?.two_factor_auth?.required_for_admins || false}
                      onChange={(e) => {
                        const updatedSecurity = {
                          ...security,
                          two_factor_auth: {
                            ...security?.two_factor_auth,
                            required_for_admins: e.target.checked
                          }
                        };
                        dispatch(updateSecuritySettings(updatedSecurity));
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="tfa_required_admins" className="ml-2 block text-sm text-gray-900">
                      Required for administrators
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Performance Tab */}
        {activeTab === 'performance' && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Performance Settings</h2>
            <div className="space-y-6">
              {/* Caching */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3">Caching</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="cache_enabled"
                      checked={performance?.caching?.enabled || false}
                      onChange={(e) => {
                        const updatedPerformance = {
                          ...performance,
                          caching: {
                            ...performance?.caching,
                            enabled: e.target.checked
                          }
                        };
                        dispatch(updatePerformanceSettings(updatedPerformance));
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="cache_enabled" className="ml-2 block text-sm text-gray-900">
                      Enable caching
                    </label>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Cache TTL (seconds)</label>
                    <input
                      type="number"
                      min="60"
                      max="86400"
                      value={performance?.caching?.ttl || ''}
                      onChange={(e) => {
                        const updatedPerformance = {
                          ...performance,
                          caching: {
                            ...performance?.caching,
                            ttl: parseInt(e.target.value) || 3600
                          }
                        };
                        dispatch(updatePerformanceSettings(updatedPerformance));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Pagination */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3">Pagination</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Default Page Size</label>
                    <input
                      type="number"
                      min="5"
                      max="100"
                      value={performance?.pagination?.default_limit || ''}
                      onChange={(e) => {
                        const updatedPerformance = {
                          ...performance,
                          pagination: {
                            ...performance?.pagination,
                            default_limit: parseInt(e.target.value) || 25
                          }
                        };
                        dispatch(updatePerformanceSettings(updatedPerformance));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Maximum Page Size</label>
                    <input
                      type="number"
                      min="50"
                      max="1000"
                      value={performance?.pagination?.max_limit || ''}
                      onChange={(e) => {
                        const updatedPerformance = {
                          ...performance,
                          pagination: {
                            ...performance?.pagination,
                            max_limit: parseInt(e.target.value) || 100
                          }
                        };
                        dispatch(updatePerformanceSettings(updatedPerformance));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Data Retention */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3">Data Retention</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Logs Retention (days)</label>
                    <input
                      type="number"
                      min="1"
                      max="3650"
                      value={performance?.data_retention?.logs_days || ''}
                      onChange={(e) => {
                        const updatedPerformance = {
                          ...performance,
                          data_retention: {
                            ...performance?.data_retention,
                            logs_days: parseInt(e.target.value) || 90
                          }
                        };
                        dispatch(updatePerformanceSettings(updatedPerformance));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Backups Retention (days)</label>
                    <input
                      type="number"
                      min="1"
                      max="3650"
                      value={performance?.data_retention?.backups_days || ''}
                      onChange={(e) => {
                        const updatedPerformance = {
                          ...performance,
                          data_retention: {
                            ...performance?.data_retention,
                            backups_days: parseInt(e.target.value) || 365
                          }
                        };
                        dispatch(updatePerformanceSettings(updatedPerformance));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Temp Files Cleanup (hours)</label>
                    <input
                      type="number"
                      min="1"
                      max="168"
                      value={performance?.data_retention?.temp_files_hours || ''}
                      onChange={(e) => {
                        const updatedPerformance = {
                          ...performance,
                          data_retention: {
                            ...performance?.data_retention,
                            temp_files_hours: parseInt(e.target.value) || 24
                          }
                        };
                        dispatch(updatePerformanceSettings(updatedPerformance));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Optimization */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3">Optimization</h3>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="compress_responses"
                      checked={performance?.optimization?.compress_responses || false}
                      onChange={(e) => {
                        const updatedPerformance = {
                          ...performance,
                          optimization: {
                            ...performance?.optimization,
                            compress_responses: e.target.checked
                          }
                        };
                        dispatch(updatePerformanceSettings(updatedPerformance));
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="compress_responses" className="ml-2 block text-sm text-gray-900">
                      Compress HTTP responses
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="lazy_loading"
                      checked={performance?.optimization?.lazy_loading || false}
                      onChange={(e) => {
                        const updatedPerformance = {
                          ...performance,
                          optimization: {
                            ...performance?.optimization,
                            lazy_loading: e.target.checked
                          }
                        };
                        dispatch(updatePerformanceSettings(updatedPerformance));
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="lazy_loading" className="ml-2 block text-sm text-gray-900">
                      Enable lazy loading
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="query_optimization"
                      checked={performance?.optimization?.query_optimization || false}
                      onChange={(e) => {
                        const updatedPerformance = {
                          ...performance,
                          optimization: {
                            ...performance?.optimization,
                            query_optimization: e.target.checked
                          }
                        };
                        dispatch(updatePerformanceSettings(updatedPerformance));
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="query_optimization" className="ml-2 block text-sm text-gray-900">
                      Enable query optimization
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Integrations Tab */}
        {activeTab === 'integrations' && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Integration Settings</h2>
            <div className="space-y-6">
              {/* FBR Integration */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3">FBR Integration</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="fbr_enabled"
                      checked={integrations?.fbr?.enabled || false}
                      onChange={(e) => {
                        const updatedIntegrations = {
                          ...integrations,
                          fbr: {
                            ...integrations?.fbr,
                            enabled: e.target.checked
                          }
                        };
                        dispatch(updateIntegrationSettings(updatedIntegrations));
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="fbr_enabled" className="ml-2 block text-sm text-gray-900">
                      Enable FBR integration
                    </label>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">API URL</label>
                    <input
                      type="url"
                      value={integrations?.fbr?.api_url || ''}
                      onChange={(e) => {
                        const updatedIntegrations = {
                          ...integrations,
                          fbr: {
                            ...integrations?.fbr,
                            api_url: e.target.value
                          }
                        };
                        dispatch(updateIntegrationSettings(updatedIntegrations));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Timeout (seconds)</label>
                    <input
                      type="number"
                      min="5"
                      max="300"
                      value={integrations?.fbr?.timeout || ''}
                      onChange={(e) => {
                        const updatedIntegrations = {
                          ...integrations,
                          fbr: {
                            ...integrations?.fbr,
                            timeout: parseInt(e.target.value) || 30
                          }
                        };
                        dispatch(updateIntegrationSettings(updatedIntegrations));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Gateway */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3">Payment Gateway</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="payment_enabled"
                      checked={integrations?.payment_gateway?.enabled || false}
                      onChange={(e) => {
                        const updatedIntegrations = {
                          ...integrations,
                          payment_gateway: {
                            ...integrations?.payment_gateway,
                            enabled: e.target.checked
                          }
                        };
                        dispatch(updateIntegrationSettings(updatedIntegrations));
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="payment_enabled" className="ml-2 block text-sm text-gray-900">
                      Enable payment gateway
                    </label>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Provider</label>
                    <select
                      value={integrations?.payment_gateway?.provider || 'stripe'}
                      onChange={(e) => {
                        const updatedIntegrations = {
                          ...integrations,
                          payment_gateway: {
                            ...integrations?.payment_gateway,
                            provider: e.target.value
                          }
                        };
                        dispatch(updateIntegrationSettings(updatedIntegrations));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="stripe">Stripe</option>
                      <option value="paypal">PayPal</option>
                      <option value="razorpay">Razorpay</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Webhook URL</label>
                    <input
                      type="url"
                      value={integrations?.payment_gateway?.webhook_url || ''}
                      onChange={(e) => {
                        const updatedIntegrations = {
                          ...integrations,
                          payment_gateway: {
                            ...integrations?.payment_gateway,
                            webhook_url: e.target.value
                          }
                        };
                        dispatch(updateIntegrationSettings(updatedIntegrations));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="test_mode"
                      checked={integrations?.payment_gateway?.test_mode || false}
                      onChange={(e) => {
                        const updatedIntegrations = {
                          ...integrations,
                          payment_gateway: {
                            ...integrations?.payment_gateway,
                            test_mode: e.target.checked
                          }
                        };
                        dispatch(updateIntegrationSettings(updatedIntegrations));
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="test_mode" className="ml-2 block text-sm text-gray-900">
                      Test mode
                    </label>
                  </div>
                </div>
              </div>

              {/* SMS Gateway */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3">SMS Gateway</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="sms_enabled"
                      checked={integrations?.sms_gateway?.enabled || false}
                      onChange={(e) => {
                        const updatedIntegrations = {
                          ...integrations,
                          sms_gateway: {
                            ...integrations?.sms_gateway,
                            enabled: e.target.checked
                          }
                        };
                        dispatch(updateIntegrationSettings(updatedIntegrations));
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="sms_enabled" className="ml-2 block text-sm text-gray-900">
                      Enable SMS gateway
                    </label>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Provider</label>
                    <select
                      value={integrations?.sms_gateway?.provider || 'twilio'}
                      onChange={(e) => {
                        const updatedIntegrations = {
                          ...integrations,
                          sms_gateway: {
                            ...integrations?.sms_gateway,
                            provider: e.target.value
                          }
                        };
                        dispatch(updateIntegrationSettings(updatedIntegrations));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="twilio">Twilio</option>
                      <option value="africastalking">Africa's Talking</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Webhook URL</label>
                    <input
                      type="url"
                      value={integrations?.sms_gateway?.webhook_url || ''}
                      onChange={(e) => {
                        const updatedIntegrations = {
                          ...integrations,
                          sms_gateway: {
                            ...integrations?.sms_gateway,
                            webhook_url: e.target.value
                          }
                        };
                        dispatch(updateIntegrationSettings(updatedIntegrations));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Email Service */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3">Email Service</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="email_enabled"
                      checked={integrations?.email_service?.enabled || false}
                      onChange={(e) => {
                        const updatedIntegrations = {
                          ...integrations,
                          email_service: {
                            ...integrations?.email_service,
                            enabled: e.target.checked
                          }
                        };
                        dispatch(updateIntegrationSettings(updatedIntegrations));
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="email_enabled" className="ml-2 block text-sm text-gray-900">
                      Enable email service
                    </label>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Provider</label>
                    <select
                      value={integrations?.email_service?.provider || 'smtp'}
                      onChange={(e) => {
                        const updatedIntegrations = {
                          ...integrations,
                          email_service: {
                            ...integrations?.email_service,
                            provider: e.target.value
                          }
                        };
                        dispatch(updateIntegrationSettings(updatedIntegrations));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="smtp">SMTP</option>
                      <option value="sendgrid">SendGrid</option>
                      <option value="mailgun">Mailgun</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* User Preferences Tab */}
        {activeTab === 'user-preferences' && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">User Preferences</h2>
            <div className="space-y-6">
              {/* Theme and Layout */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3">Appearance</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Theme</label>
                    <select
                      value={userPreferences?.theme || 'light'}
                      onChange={(e) => {
                        const updatedPreferences = {
                          ...userPreferences,
                          theme: e.target.value
                        };
                        dispatch(updateUserPreferences(updatedPreferences));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="light">Light</option>
                      <option value="dark">Dark</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Dashboard Layout</label>
                    <select
                      value={userPreferences?.dashboard_layout || 'grid'}
                      onChange={(e) => {
                        const updatedPreferences = {
                          ...userPreferences,
                          dashboard_layout: e.target.value
                        };
                        dispatch(updateUserPreferences(updatedPreferences));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="grid">Grid</option>
                      <option value="list">List</option>
                      <option value="compact">Compact</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Items Per Page</label>
                    <input
                      type="number"
                      min="5"
                      max="100"
                      value={userPreferences?.items_per_page || ''}
                      onChange={(e) => {
                        const updatedPreferences = {
                          ...userPreferences,
                          items_per_page: parseInt(e.target.value) || 25
                        };
                        dispatch(updateUserPreferences(updatedPreferences));
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Notifications */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3">Notifications</h3>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="email_notifications"
                      checked={userPreferences?.notifications?.email || false}
                      onChange={(e) => {
                        const updatedPreferences = {
                          ...userPreferences,
                          notifications: {
                            ...userPreferences?.notifications,
                            email: e.target.checked
                          }
                        };
                        dispatch(updateUserPreferences(updatedPreferences));
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="email_notifications" className="ml-2 block text-sm text-gray-900">
                      Email notifications
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="browser_notifications"
                      checked={userPreferences?.notifications?.browser || false}
                      onChange={(e) => {
                        const updatedPreferences = {
                          ...userPreferences,
                          notifications: {
                            ...userPreferences?.notifications,
                            browser: e.target.checked
                          }
                        };
                        dispatch(updateUserPreferences(updatedPreferences));
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="browser_notifications" className="ml-2 block text-sm text-gray-900">
                      Browser notifications
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="sound_notifications"
                      checked={userPreferences?.notifications?.sound || false}
                      onChange={(e) => {
                        const updatedPreferences = {
                          ...userPreferences,
                          notifications: {
                            ...userPreferences?.notifications,
                            sound: e.target.checked
                          }
                        };
                        dispatch(updateUserPreferences(updatedPreferences));
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="sound_notifications" className="ml-2 block text-sm text-gray-900">
                      Sound notifications
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Email Tab */}
        {activeTab === 'email' && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Email Configuration</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">SMTP Host</label>
                <input
                  type="text"
                  value={formData.email_smtp?.host || ''}
                  onChange={(e) => handleNestedInputChange('email_smtp', 'host', e.target.value)}
                  className={`mt-1 block w-full border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 ${
                    validationErrors.smtp_host ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {validationErrors.smtp_host && (
                  <p className="mt-1 text-sm text-red-600">{validationErrors.smtp_host}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">SMTP Port</label>
                <input
                  type="number"
                  value={formData.email_smtp?.port || ''}
                  onChange={(e) => handleNestedInputChange('email_smtp', 'port', e.target.value)}
                  className={`mt-1 block w-full border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 ${
                    validationErrors.smtp_port ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {validationErrors.smtp_port && (
                  <p className="mt-1 text-sm text-red-600">{validationErrors.smtp_port}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Encryption</label>
                <select
                  value={formData.email_smtp?.encryption || 'tls'}
                  onChange={(e) => handleNestedInputChange('email_smtp', 'encryption', e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="tls">TLS</option>
                  <option value="ssl">SSL</option>
                  <option value="none">None</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Username</label>
                <input
                  type="text"
                  value={formData.email_smtp?.username || ''}
                  onChange={(e) => handleNestedInputChange('email_smtp', 'username', e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Password</label>
                <input
                  type="password"
                  value={formData.email_smtp?.password || ''}
                  onChange={(e) => handleNestedInputChange('email_smtp', 'password', e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">From Address</label>
                <input
                  type="email"
                  value={formData.email_smtp?.from_address || ''}
                  onChange={(e) => handleNestedInputChange('email_smtp', 'from_address', e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">From Name</label>
                <input
                  type="text"
                  value={formData.email_smtp?.from_name || ''}
                  onChange={(e) => handleNestedInputChange('email_smtp', 'from_name', e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Notification Preferences</h2>
            <div className="space-y-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="email_alerts"
                  checked={formData.notifications?.email_alerts || false}
                  onChange={(e) => handleNestedInputChange('notifications', 'email_alerts', e.target.checked)}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="email_alerts" className="ml-2 block text-sm text-gray-900">
                  Enable Email Alerts
                </label>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Low Stock Threshold</label>
                <input
                  type="number"
                  min="0"
                  value={formData.notifications?.low_stock_threshold || ''}
                  onChange={(e) => handleNestedInputChange('notifications', 'low_stock_threshold', parseInt(e.target.value) || 0)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="payment_reminders"
                  checked={formData.notifications?.payment_reminders || false}
                  onChange={(e) => handleNestedInputChange('notifications', 'payment_reminders', e.target.checked)}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="payment_reminders" className="ml-2 block text-sm text-gray-900">
                  Payment Reminders
                </label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="system_updates"
                  checked={formData.notifications?.system_updates || false}
                  onChange={(e) => handleNestedInputChange('notifications', 'system_updates', e.target.checked)}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="system_updates" className="ml-2 block text-sm text-gray-900">
                  System Update Notifications
                </label>
              </div>
            </div>
          </div>
        )}

        {/* System Tab */}
        {activeTab === 'system' && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">System Parameters</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Currency</label>
                <input
                  type="text"
                  value={formData.currency || ''}
                  onChange={(e) => handleInputChange('currency', e.target.value)}
                  className={`mt-1 block w-full border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 ${
                    validationErrors.currency ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {validationErrors.currency && (
                  <p className="mt-1 text-sm text-red-600">{validationErrors.currency}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Timezone</label>
                <input
                  type="text"
                  value={formData.timezone || ''}
                  onChange={(e) => handleInputChange('timezone', e.target.value)}
                  className={`mt-1 block w-full border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 ${
                    validationErrors.timezone ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {validationErrors.timezone && (
                  <p className="mt-1 text-sm text-red-600">{validationErrors.timezone}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Fiscal Year Start (MM-DD)</label>
                <input
                  type="text"
                  placeholder="01-01"
                  value={formData.fiscal_year_start || ''}
                  onChange={(e) => handleInputChange('fiscal_year_start', e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* API Keys Tab */}
        {activeTab === 'api' && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">API Key Management</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">FBR API Key</label>
                <input
                  type="password"
                  value={formData.api_key_fbr || ''}
                  onChange={(e) => handleInputChange('api_key_fbr', e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Payment Gateway API Key</label>
                <input
                  type="password"
                  value={formData.api_key_payment_gateway || ''}
                  onChange={(e) => handleInputChange('api_key_payment_gateway', e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">SMS API Key</label>
                <input
                  type="password"
                  value={formData.api_key_sms || ''}
                  onChange={(e) => handleInputChange('api_key_sms', e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div className="text-sm text-gray-600">
                <p><strong>Note:</strong> API keys are encrypted and stored securely.</p>
              </div>
            </div>
          </div>
        )}

        {/* Hardware Tab */}
        {activeTab === 'hardware' && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Hardware Configuration</h2>
            <div className="space-y-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="enableBarcodeScanner"
                  checked={hardwareConfig.enableBarcodeScanner}
                  onChange={(e) => handleHardwareChange('enableBarcodeScanner', e.target.checked)}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="enableBarcodeScanner" className="ml-2 block text-sm text-gray-900">
                  Enable Barcode Scanner
                </label>
              </div>

              {hardwareConfig.enableBarcodeScanner && (
                <div className="ml-6 space-y-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Scanner Type</label>
                    <select
                      value={hardwareConfig.barcodeScannerType}
                      onChange={(e) => handleHardwareChange('barcodeScannerType', e.target.value as 'keyboard' | 'webusb' | 'camera')}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="keyboard">Keyboard Wedge (default)</option>
                      <option value="webusb">WebUSB Direct Connection</option>
                      <option value="camera">Camera Scanning</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="enableReceiptPrinter"
                  checked={hardwareConfig.enableReceiptPrinter}
                  onChange={(e) => handleHardwareChange('enableReceiptPrinter', e.target.checked)}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="enableReceiptPrinter" className="ml-2 block text-sm text-gray-900">
                  Enable Receipt Printer (uses Web Serial API for ESC/POS printers)
                </label>
              </div>

              {hardwareConfig.enableReceiptPrinter && (
                <div className="ml-6 space-y-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Printer Baud Rate</label>
                    <select
                      value={hardwareConfig.printerBaudRate}
                      onChange={(e) => handleHardwareChange('printerBaudRate', parseInt(e.target.value))}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value={9600}>9600</option>
                      <option value={19200}>19200</option>
                      <option value={38400}>38400</option>
                      <option value={57600}>57600</option>
                      <option value={115200}>115200</option>
                    </select>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="autoPrintReceipts"
                      checked={hardwareConfig.autoPrintReceipts}
                      onChange={(e) => handleHardwareChange('autoPrintReceipts', e.target.checked)}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="autoPrintReceipts" className="ml-2 block text-sm text-gray-900">
                      Automatically print receipts after sales
                    </label>
                  </div>
                </div>
              )}

              <div className="text-sm text-gray-600">
                <p><strong>Note:</strong> Hardware settings are saved locally and applied immediately.</p>
                <p>Barcode scanner detects rapid keyboard input (typically 8-18 characters).</p>
                <p>Receipt printer requires Web Serial API support and ESC/POS compatible printers.</p>
              </div>
            </div>
          </div>
        )}

        {/* Backup Tab */}
        {activeTab === 'backup' && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Backup Management</h2>
            <div className="mb-4">
              <button
                onClick={createBackup}
                disabled={backupLoading}
                className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 flex items-center gap-2 disabled:opacity-50"
              >
                {backupLoading ? 'Creating...' : 'Create Backup'}
              </button>
            </div>
            <div className="space-y-2">
              {backups.map((backup) => (
                <div key={backup.filename} className="flex items-center justify-between p-4 border border-gray-200 rounded-md">
                  <div>
                    <p className="font-medium">{backup.filename}</p>
                    <p className="text-sm text-gray-600">
                      Size: {(backup.size / 1024 / 1024).toFixed(2)} MB | Created: {new Date(backup.created_at * 1000).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => downloadBackup(backup.filename)}
                      className="bg-green-600 text-white px-3 py-1 rounded-md hover:bg-green-700 flex items-center gap-1"
                    >
                      <FaDownload /> Download
                    </button>
                    <button
                      onClick={() => restoreBackup(backup.filename)}
                      className="bg-yellow-600 text-white px-3 py-1 rounded-md hover:bg-yellow-700 flex items-center gap-1"
                    >
                      <FaUndo /> Restore
                    </button>
                    <button
                      onClick={() => deleteBackup(backup.filename)}
                      className="bg-red-600 text-white px-3 py-1 rounded-md hover:bg-red-700 flex items-center gap-1"
                    >
                      <FaTrash /> Delete
                    </button>
                  </div>
                </div>
              ))}
              {backups.length === 0 && (
                <p className="text-gray-600">No backups found.</p>
              )}
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default Settings;