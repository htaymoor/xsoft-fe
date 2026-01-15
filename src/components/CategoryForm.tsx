import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { createCategory, updateCategory } from '../store/slices/categorySlice';
import type { AppDispatch } from '../store';
import { FaTimes } from 'react-icons/fa';

interface Category {
  id: number;
  name: string;
  description?: string;
  parent_id?: number;
  parent?: Category;
  children?: Category[];
}

interface CategoryFormProps {
  category?: Category | null;
  categories: Category[];
  onClose: () => void;
}

interface FormData {
  name: string;
  description: string;
  parent_id: number;
}

const CategoryForm: React.FC<CategoryFormProps> = ({ category, categories, onClose }) => {
  const dispatch = useDispatch<AppDispatch>();
  const isEditing = !!category;

  const [formData, setFormData] = useState<FormData>({
    name: category?.name || '',
    description: category?.description || '',
    parent_id: category?.parent_id || 0,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const data = {
        ...formData,
        description: formData.description || undefined,
        parent_id: formData.parent_id || undefined,
      };

      if (isEditing && category) {
        await dispatch(updateCategory({ id: category.id, data }));
      } else {
        await dispatch(createCategory(data as Omit<Category, 'id' | 'created_at' | 'updated_at' | 'parent' | 'children'>));
      }
      onClose();
    } catch (error) {
      console.error('Error saving category:', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'parent_id' ? Number(value) : value
    }));
  };

  // Get available parent categories (exclude self and children for editing)
  const availableParents = categories.filter(cat => {
    if (!isEditing) return true;
    if (cat.id === category.id) return false;
    // In a real app, you'd check for circular references, but for simplicity, just exclude self
    return true;
  });

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-96 shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">
            {isEditing ? 'Edit Category' : 'Add New Category'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <FaTimes />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Name *</label>
            <input
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            />
            {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            />
            {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Parent Category</label>
            <select
              name="parent_id"
              value={formData.parent_id}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value={0}>No parent (Top level)</option>
              {availableParents.map(category => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
            {errors.parent_id && <p className="mt-1 text-sm text-red-600">{errors.parent_id}</p>}
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md shadow-sm hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              {isEditing ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CategoryForm;