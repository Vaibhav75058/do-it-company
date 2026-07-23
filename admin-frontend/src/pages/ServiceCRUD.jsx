import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { ArrowLeft, Edit, Trash2, Plus } from 'lucide-react';
import AdminLayout from '../components/AdminLayout';

const ServiceCRUD = () => {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [svcRes, catRes] = await Promise.all([
        api.get('/services'),
        api.get('/categories')
      ]);
      if (svcRes.data.success) setServices(svcRes.data.data);
      if (catRes.data.success) setCategories(catRes.data.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('description', description);
      formData.append('price', price);
      formData.append('duration', duration);
      formData.append('category', categoryId);
      if (imageFile) {
        formData.append('image', imageFile);
      }

      if (editingId) {
        await api.put(`/services/${editingId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await api.post('/services', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      setName('');
      setDescription('');
      setPrice('');
      setDuration('');
      setCategoryId('');
      setImageFile(null);
      setEditingId(null);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save service');
    }
  };

  const handleEdit = (svc) => {
    setEditingId(svc._id);
    setName(svc.name);
    setDescription(svc.description);
    setPrice(svc.price);
    setDuration(svc.duration);
    setCategoryId(svc.category?._id || '');
    setImageFile(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this service?')) return;
    try {
      await api.delete(`/services/${id}`);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete service');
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
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Services Catalog</h1>
            <p className="text-xs font-medium text-slate-500">Configure base pricing, durations, and images for sub-services</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow mb-8">
          <h2 className="text-lg font-medium mb-4">{editingId ? 'Edit Service' : 'Add New Service'}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">Name</label>
                <input required type="text" value={name} onChange={e => setName(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Category</label>
                <select required value={categoryId} onChange={e => setCategoryId(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2">
                  <option value="">Select a category</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea required value={description} onChange={e => setDescription(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" rows="2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Price ($)</label>
                <input required type="number" min="0" value={price} onChange={e => setPrice(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Duration (mins)</label>
                <input required type="number" min="1" value={duration} onChange={e => setDuration(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Service Image</label>
                <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white" />
              </div>
            </div>
            
            <div className="flex gap-2 pt-4">
              <button type="submit" className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700">
                {editingId ? 'Update Service' : <><Plus className="h-4 w-4" /> Add Service</>}
              </button>
              {editingId && (
                <button type="button" onClick={() => { setEditingId(null); setName(''); setDescription(''); setPrice(''); setDuration(''); setCategoryId(''); setImageFile(null); }} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">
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
              {services.map(svc => (
                <li key={svc._id} className="p-6 flex justify-between items-center hover:bg-gray-50">
                  <div className="flex gap-4 items-center">
                    {svc.image && (
                      <div className="w-16 h-16 rounded overflow-hidden bg-gray-100 flex-shrink-0">
                         <img src={svc.image.startsWith('http') ? svc.image : `http://${window.location.hostname}:5000${svc.image}`} alt={svc.name} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">{svc.name}</h3>
                      <p className="text-sm text-gray-500">{svc.description}</p>
                      <div className="mt-2 flex gap-4 text-sm text-gray-500">
                        <span className="bg-gray-100 px-2 rounded">Category: {svc.category?.name || 'Unknown'}</span>
                        <span className="bg-purple-50 text-purple-700 px-2 rounded">${svc.price || svc.basePrice}</span>
                        <span className="bg-blue-50 text-blue-700 px-2 rounded">{svc.duration} mins</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => handleEdit(svc)} className="text-blue-600 hover:text-blue-900">
                      <Edit className="h-5 w-5" />
                    </button>
                    <button onClick={() => handleDelete(svc._id)} className="text-red-600 hover:text-red-900">
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </li>
              ))}
              {services.length === 0 && <li className="p-6 text-center text-gray-500">No services found.</li>}
            </ul>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default ServiceCRUD;
