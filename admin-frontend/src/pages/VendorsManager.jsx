import React, { useState, useEffect } from 'react';
import { fetchAdminVendors, toggleVendorBlock } from '../services/api';
import api from '../services/api'; // for delete
import { Link } from 'react-router-dom';
import { ArrowLeft, Ban, CheckCircle, Trash2, Search, ShieldAlert, FileText, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeInUp, staggerContainer, hoverLift, tapShrink } from '../utils/animations';
import AdminLayout from '../components/AdminLayout';

const VendorsManager = () => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const cachedVendors = JSON.parse(localStorage.getItem('admin_vendors_cache') || '[]');
  const [vendors, setVendors] = useState(cachedVendors);
  const [loading, setLoading] = useState(cachedVendors.length === 0);

  const loadVendors = async () => {
    if (vendors.length === 0 || page !== 1 || search !== '') setLoading(true);
    try {
      const res = await api.get(`/admin/vendors?page=${page}&limit=10&search=${search}`);
      if (res.data.success) {
        setVendors(res.data.data);
        setTotalPages(res.data.pagination.pages);
        if (page === 1 && search === '') {
          localStorage.setItem('admin_vendors_cache', JSON.stringify(res.data.data));
        }
      }
    } catch (error) {
      console.error('Failed to fetch vendors:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVendors();
  }, [page, search]);

  const handleToggleBlock = async (vendorId, currentStatus) => {
    if (!window.confirm(`Are you sure you want to ${currentStatus ? 'UNBLOCK' : 'BLOCK'} this vendor?`)) return;
    try {
      const res = await toggleVendorBlock(vendorId, !currentStatus);
      if (res.success) {
        setVendors(vendors.map(v => v._id === vendorId ? { ...v, isBlocked: res.data.isBlocked } : v));
      }
    } catch (error) {
      alert('Failed to toggle block status');
    }
  };

  const deleteVendor = async (vendorId) => {
    if (!window.confirm('Are you sure you want to PERMANENTLY DELETE this vendor?')) return;
    try {
      const res = await api.delete(`/admin/vendors/${vendorId}`);
      if (res.data.success) {
        setVendors(vendors.filter(v => v._id !== vendorId));
      }
    } catch (error) {
      alert('Failed to delete vendor');
    }
  };

  const getKycBadge = (status) => {
    switch (status) {
      case 'approved': return <span className="bg-emerald-50 text-emerald-600 border border-emerald-100 px-2 py-0.5 rounded font-black text-[9px] uppercase tracking-wider">Approved</span>;
      case 'rejected': return <span className="bg-rose-50 text-rose-600 border border-rose-100 px-2 py-0.5 rounded font-black text-[9px] uppercase tracking-wider">Rejected</span>;
      case 'pending': return <span className="bg-amber-50 text-amber-600 border border-amber-100 px-2 py-0.5 rounded font-black text-[9px] uppercase tracking-wider animate-pulse">Pending Review</span>;
      default: return <span className="bg-slate-50 text-slate-500 border border-slate-200 px-2 py-0.5 rounded font-black text-[9px] uppercase tracking-wider">Incomplete</span>;
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/" className="w-10 h-10 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-500 hover:text-black hover:shadow-md hover:border-slate-300 transition-all">
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Partner Directory</h1>
              <p className="text-xs font-medium text-slate-500">Monitor vendor network and manage KYC status</p>
            </div>
          </div>
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link to="/kyc" className="bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100 hover:border-blue-300 px-5 py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 shadow-sm">
              <FileText size={16} /> Open KYC Queue <ChevronRight size={14} />
            </Link>
          </motion.div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden"
        >
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-50/50">
            <h2 className="text-lg font-bold text-slate-800">Vendor Directory</h2>
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Search by name, email, phone..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-20 text-slate-500 flex flex-col items-center">
              <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
              <span className="font-medium">Loading partner database...</span>
            </div>
          ) : vendors.length === 0 ? (
            <div className="text-center py-20 text-slate-400 font-semibold text-sm">
              No partners found matching your search.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-wider">Partner Details</th>
                    <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-wider">KYC Status</th>
                    <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-wider">Account</th>
                    <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <AnimatePresence>
                    {vendors.map((vendor) => (
                      <motion.tr 
                        key={vendor._id} 
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="hover:bg-blue-50/30 transition-colors group"
                      >
                        <td className="px-6 py-4">
                          <Link to={`/vendors/${vendor._id}`} className="block hover:opacity-80">
                            <div className="font-extrabold text-sm text-blue-600 hover:underline">{vendor.name}</div>
                            <div className="text-[10px] text-slate-400 font-semibold mt-1">ID: {vendor._id}</div>
                          </Link>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-slate-700">{vendor.email}</div>
                          <div className="text-xs text-slate-500 mt-1">+91 {vendor.phone}</div>
                        </td>
                        <td className="px-6 py-4">
                          {getKycBadge(vendor.kycStatus)}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${
                            vendor.isBlocked 
                              ? 'bg-rose-50 text-rose-600 border border-rose-100' 
                              : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                          }`}>
                            {vendor.isBlocked ? <Ban size={10} /> : <CheckCircle size={10} />}
                            {vendor.isBlocked ? 'Blocked' : 'Active'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <motion.button
                              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                              onClick={() => handleToggleBlock(vendor._id, vendor.isBlocked)}
                              className={`p-2 rounded-lg transition-colors ${
                                vendor.isBlocked 
                                  ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-100' 
                                  : 'bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-100'
                              }`}
                              title={vendor.isBlocked ? "Unblock Vendor" : "Block Vendor"}
                            >
                              {vendor.isBlocked ? <CheckCircle size={16} /> : <ShieldAlert size={16} />}
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                              onClick={() => deleteVendor(vendor._id)}
                              className="p-2 bg-slate-50 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 hover:border-rose-100 rounded-lg transition-colors"
                              title="Delete Partner"
                            >
                              <Trash2 size={16} />
                            </motion.button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!loading && totalPages > 1 && (
            <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
              <span className="text-xs font-semibold text-slate-500">
                Page <span className="text-slate-900">{page}</span> of <span className="text-slate-900">{totalPages}</span>
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-50 transition-colors shadow-sm"
                >
                  Previous
                </button>
                <button
                  disabled={page === totalPages}
                  onClick={() => setPage(page + 1)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-50 transition-colors shadow-sm"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AdminLayout>
  );
};

export default VendorsManager;
