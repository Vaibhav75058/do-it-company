import React, { useState, useEffect } from 'react';
import { IndianRupee, ChevronLeft, ChevronRight, TrendingUp, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';

import AdminLayout from '../components/AdminLayout';

const CommissionReport = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Pagination state
  const [page, setPage] = useState(1);
  const limit = 20;

  const fetchCommissionData = async (currentPage) => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/commission-summary?page=${currentPage}&limit=${limit}`);
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch commission summary', error);
      alert('Failed to load commission report');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommissionData(page);
  }, [page]);

  const handleNextPage = () => {
    if (data?.pagination && page < data.pagination.totalPages) {
      setPage(p => p + 1);
    }
  };

  const handlePrevPage = () => {
    if (page > 1) {
      setPage(p => p - 1);
    }
  };

  if (loading && !data) {
    return (
      <AdminLayout>
        <div className="flex justify-center items-center py-20">
          <div className="w-10 h-10 border-4 border-[#2563EB] border-t-transparent rounded-full animate-spin"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-4">
          <Link to="/" className="w-10 h-10 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-500 hover:text-black hover:shadow-md hover:border-slate-300 transition-all">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Commission Reports</h1>
            <p className="text-xs font-medium text-slate-500">Financial revenue overview and partner-wise commission log</p>
          </div>
        </motion.div>

        {/* Global Metric */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}
          className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-8 mb-8 text-white shadow-xl shadow-blue-900/10 relative overflow-hidden"
        >
          <div className="relative z-10">
            <p className="text-blue-100 font-bold uppercase tracking-wider text-sm mb-2 opacity-90">Total Platform Commission Collected</p>
            <div className="text-5xl font-black flex items-center gap-2">
              <IndianRupee size={40} className="opacity-80" />
              {data?.totalCommission?.toLocaleString() || 0}
            </div>
          </div>
          {/* Decorative shapes */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/3"></div>
          <div className="absolute bottom-0 right-1/4 w-32 h-32 bg-white opacity-10 rounded-full translate-y-1/2"></div>
        </motion.div>

        {/* Per-Vendor Breakdown Table */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden"
        >
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h2 className="text-lg font-bold text-slate-800">Commission by Partner</h2>
            <div className="text-sm font-semibold text-slate-500 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm">
              Total Partners: {data?.pagination?.totalVendors || 0}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/30 border-b border-slate-100">
                  <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-wider">Partner Name</th>
                  <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-wider">Contact Info</th>
                  <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-wider text-right">Commission Paid to Platform</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                <AnimatePresence>
                  {data?.vendors?.length > 0 ? (
                    data.vendors.map((v) => (
                      <motion.tr 
                        key={v._id} 
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="hover:bg-blue-50/30 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <Link to={`/vendors/${v._id}`} className="block hover:opacity-80 group">
                            <div className="font-extrabold text-sm text-blue-600 group-hover:underline">{v.vendorName}</div>
                            <div className="text-[10px] text-slate-400 font-semibold mt-1">ID: {v._id}</div>
                          </Link>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-slate-700">{v.vendorEmail}</div>
                          <div className="text-xs text-slate-500 mt-1">+91 {v.vendorPhone}</div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="text-lg font-black text-emerald-600">
                            ₹{v.commissionPaid?.toLocaleString() || 0}
                          </div>
                        </td>
                      </motion.tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3" className="px-6 py-12 text-center text-slate-500 font-medium">
                        No commission data available.
                      </td>
                    </tr>
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {data?.pagination && data.pagination.totalPages > 1 && (
            <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <span className="text-sm text-slate-500 font-semibold">
                Page <span className="text-slate-900">{data.pagination.page}</span> of <span className="text-slate-900">{data.pagination.totalPages}</span>
              </span>
              <div className="flex gap-2">
                <button 
                  onClick={handlePrevPage} 
                  disabled={page === 1}
                  className="p-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 hover:text-black disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                >
                  <ChevronLeft size={20} />
                </button>
                <button 
                  onClick={handleNextPage} 
                  disabled={page === data.pagination.totalPages}
                  className="p-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 hover:text-black disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AdminLayout>
  );
};

export default CommissionReport;
