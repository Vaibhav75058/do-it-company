import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { ArrowLeft, Edit, Trash2, Plus } from 'lucide-react';
import AdminLayout from '../components/AdminLayout';

const CategoryCRUD = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('');
  const [iconFile, setIconFile] = useState(null);
  const [commissionPercent, setCommissionPercent] = useState('');
  const [editingId, setEditingId] = useState(null);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get('/categories');
      if (res.data.success) {
        setCategories(res.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('description', description);
      if (icon) formData.append('icon', icon);
      if (iconFile) formData.append('iconFile', iconFile);
      if (commissionPercent !== '') formData.append('commissionPercent', commissionPercent);

      if (editingId) {
        await api.put(`/categories/${editingId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await api.post('/categories', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      setName('');
      setDescription('');
      setIcon('');
      setIconFile(null);
      setCommissionPercent('');
      setEditingId(null);
      fetchCategories();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save category');
    }
  };

  const handleEdit = (cat) => {
    setEditingId(cat._id);
    setName(cat.name);
    setDescription(cat.description);
    setIcon(cat.icon || '');
    setIconFile(null);
    setCommissionPercent(cat.commissionPercent || 10);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      fetchCategories();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete category');
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link to="/" className="w-10 h-10 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-500 hover:text-black hover:shadow-md hover:border-slate-300 transition-all">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Service Categories</h1>
            <p className="text-xs font-medium text-slate-500">Add, edit, or configure platform commission rates per category</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow mb-8">
          <h2 className="text-lg font-medium mb-4">{editingId ? 'Edit Category' : 'Add New Category'}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Name</label>
              <input required type="text" value={name} onChange={e => setName(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea required value={description} onChange={e => setDescription(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" rows="2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Category Image</label>
              <input type="file" accept="image/*" onChange={e => setIconFile(e.target.files[0])} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white" />
              <p className="text-xs text-gray-500 mt-1">Or use text icon name (e.g. Sparkles):</p>
              <input type="text" value={icon} onChange={e => setIcon(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Commission %</label>
              <input required type="number" min="0" max="100" value={commissionPercent} onChange={e => setCommissionPercent(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700">
                {editingId ? 'Update Category' : <><Plus className="h-4 w-4" /> Add Category</>}
              </button>
              {editingId && (
                <button type="button" onClick={() => { setEditingId(null); setName(''); setDescription(''); setIcon(''); setIconFile(null); setCommissionPercent(''); }} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          {loading ? (
            <div className="p-6 text-center text-gray-500">Loading...</div>
          ) : (
            <ul className="divide-y divide-gray-200">
              {categories.map(cat => (
                <li key={cat._id} className="p-6 flex justify-between items-center hover:bg-gray-50">
                  <div className="flex items-center gap-4">
                    {cat.icon && (cat.icon.startsWith('/') || cat.icon.startsWith('http')) ? (
                      <div className="w-16 h-16 rounded overflow-hidden bg-gray-100 flex-shrink-0">
                        <img src={cat.icon.startsWith('http') ? cat.icon : `http://${window.location.hostname}:5000${cat.icon}`} alt={cat.name} className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded bg-gray-100 flex items-center justify-center flex-shrink-0 text-gray-400">
                        {cat.icon || 'Icon'}
                      </div>
                    )}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">{cat.name}</h3>
                      <p className="text-sm text-gray-500">{cat.description}</p>
                      <div className="mt-2 text-sm text-gray-500">
                        <span className="bg-purple-50 text-purple-700 px-2 rounded">Commission: {cat.commissionPercent}%</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => handleEdit(cat)} className="text-blue-600 hover:text-blue-900">
                      <Edit className="h-5 w-5" />
                    </button>
                    <button onClick={() => handleDelete(cat._id)} className="text-red-600 hover:text-red-900">
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </li>
              ))}
              {categories.length === 0 && <li className="p-6 text-center text-gray-500">No categories found.</li>}
            </ul>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default CategoryCRUD;
