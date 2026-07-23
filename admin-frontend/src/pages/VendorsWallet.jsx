import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { ArrowLeft, Wallet, TrendingUp, TrendingDown, AlertCircle, ShieldAlert, CheckCircle2, Search, ExternalLink, IndianRupee } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import AdminLayout from '../components/AdminLayout';

const VendorsWallet = () => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterDues, setFilterDues] = useState('all'); // 'all' | 'dues' | 'blocked' | 'clean'

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/vendors?limit=100');
      if (res.data.success) {
        setVendors(res.data.data);
      }
    } catch (error) {
      console.error('Error fetching vendor wallets:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredVendors = vendors.filter(vendor => {
    const matchesSearch = 
      vendor.name?.toLowerCase().includes(search.toLowerCase()) ||
      vendor.email?.toLowerCase().includes(search.toLowerCase()) ||
      vendor.phone?.includes(search);

    if (!matchesSearch) return false;

    if (filterDues === 'dues') return (vendor.walletBalance || 0) < 0;
    if (filterDues === 'blocked') return (vendor.walletBalance || 0) < -200;
    if (filterDues === 'clean') return (vendor.walletBalance || 0) >= 0;

    return true;
  });

  // Calculate summary totals
  const totalVendorBalance = vendors.reduce((sum, v) => sum + (v.walletBalance || 0), 0);
  const totalGrossEarnings = vendors.reduce((sum, v) => sum + (v.grossEarnings || 0), 0);
  const totalCommissionDeducted = vendors.reduce((sum, v) => sum + (v.totalCommissionDeducted || 0), 0);
  const blockedVendorsCount = vendors.filter(v => (v.walletBalance || 0) < -200).length;

  return (
    <AdminLayout>
      <div className="space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/" className="w-10 h-10 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-500 hover:text-black hover:shadow-md hover:border-slate-300 transition-all">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <Wallet className="h-6 w-6 text-[#2563EB]" /> Vendor Wallets & Platform Dues
              </h1>
              <p className="text-xs font-medium text-slate-500">
                Track partner wallet balances, dues status (-₹200 limit rule), gross revenue, and commission deductions.
              </p>
            </div>
          </div>
        </div>

        {/* Financial Summary Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1">Total Gross Earnings</span>
            <h3 className="text-2xl font-black text-slate-900">₹{totalGrossEarnings.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            <p className="text-[11px] text-slate-500 font-medium mt-1">Total revenue processed for vendors</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1">Total Platform Commission</span>
            <h3 className="text-2xl font-black text-[#2563EB]">₹{totalCommissionDeducted.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            <p className="text-[11px] text-slate-500 font-medium mt-1">Commission collected into admin pool</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1">Net Vendors Float</span>
            <h3 className={`text-2xl font-black ${totalVendorBalance < 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
              ₹{totalVendorBalance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-[11px] text-slate-500 font-medium mt-1">Combined wallet balance across partners</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1">Dues Blocked Partners</span>
            <h3 className="text-2xl font-black text-rose-600">{blockedVendorsCount}</h3>
            <p className="text-[11px] text-slate-500 font-medium mt-1">Blocked from accepting new jobs (&lt; -₹200 balance)</p>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search vendor by name, email, phone..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-[#2563EB] transition-all"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
            <button
              onClick={() => setFilterDues('all')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
                filterDues === 'all' ? 'bg-[#2563EB] text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Partners ({vendors.length})
            </button>

            <button
              onClick={() => setFilterDues('dues')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
                filterDues === 'dues' ? 'bg-amber-500 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Dues Pending ({vendors.filter(v => (v.walletBalance || 0) < 0).length})
            </button>

            <button
              onClick={() => setFilterDues('blocked')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
                filterDues === 'blocked' ? 'bg-rose-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Blocked (&lt; -₹200) ({blockedVendorsCount})
            </button>

            <button
              onClick={() => setFilterDues('clean')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
                filterDues === 'clean' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              No Dues ({vendors.filter(v => (v.walletBalance || 0) >= 0).length})
            </button>
          </div>
        </div>

        {/* Vendors Financial Table */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-extrabold text-slate-500 uppercase tracking-wider">Partner Vendor</th>
                  <th className="px-6 py-4 text-left text-xs font-extrabold text-slate-500 uppercase tracking-wider">Wallet Balance</th>
                  <th className="px-6 py-4 text-left text-xs font-extrabold text-slate-500 uppercase tracking-wider">Dues & Acceptance Status</th>
                  <th className="px-6 py-4 text-left text-xs font-extrabold text-slate-500 uppercase tracking-wider">Gross Revenue</th>
                  <th className="px-6 py-4 text-left text-xs font-extrabold text-slate-500 uppercase tracking-wider">Commission Deducted</th>
                  <th className="px-6 py-4 text-left text-xs font-extrabold text-slate-500 uppercase tracking-wider">Net Earnings</th>
                  <th className="px-6 py-4 text-right text-xs font-extrabold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center text-slate-400 text-xs font-bold">
                      <div className="w-8 h-8 border-4 border-[#2563EB] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                      Loading Vendor Wallet Records...
                    </td>
                  </tr>
                ) : filteredVendors.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center text-slate-400 text-xs font-bold">
                      No vendor wallet records match the filter.
                    </td>
                  </tr>
                ) : (
                  filteredVendors.map(vendor => {
                    const balance = vendor.walletBalance || 0;
                    const isBlocked = balance < -200;
                    const hasDues = balance < 0;

                    return (
                      <tr key={vendor._id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Link to={`/vendors/${vendor._id}`} className="flex items-center gap-3 group">
                            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#2563EB] to-indigo-600 text-white flex items-center justify-center font-black text-sm shadow-sm group-hover:scale-105 transition-transform">
                              {vendor.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="text-xs font-black text-slate-900 group-hover:text-[#2563EB] transition-colors">{vendor.name}</div>
                              <div className="text-[10px] text-slate-400 font-medium">{vendor.email} • {vendor.phone}</div>
                            </div>
                          </Link>
                        </td>

                        {/* Wallet Balance (Formatted to 2 Decimals) */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className={`text-sm font-black flex items-center gap-1 ${
                            isBlocked ? 'text-rose-600' : hasDues ? 'text-amber-600' : 'text-emerald-600'
                          }`}>
                            ₹{balance.toFixed(2)}
                            {hasDues ? <TrendingDown size={16} /> : <TrendingUp size={16} />}
                          </div>
                        </td>

                        {/* Dues & Acceptance Status */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          {isBlocked ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-100 text-rose-700 border border-rose-200 animate-pulse">
                              <ShieldAlert size={12} /> Blocked (&lt; -₹200 limit)
                            </span>
                          ) : hasDues ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">
                              <AlertCircle size={12} /> Dues Pending (₹{Math.abs(balance).toFixed(2)})
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
                              <CheckCircle2 size={12} /> Clean / No Dues
                            </span>
                          )}
                        </td>

                        {/* Gross Revenue */}
                        <td className="px-6 py-4 whitespace-nowrap text-xs font-extrabold text-slate-900">
                          ₹{(vendor.grossEarnings || 0).toFixed(2)}
                          <span className="text-[10px] text-slate-400 block font-normal">{vendor.totalJobsCompleted || 0} jobs</span>
                        </td>

                        {/* Commission Deducted */}
                        <td className="px-6 py-4 whitespace-nowrap text-xs font-extrabold text-blue-600">
                          ₹{(vendor.totalCommissionDeducted || 0).toFixed(2)}
                        </td>

                        {/* Net Earnings */}
                        <td className="px-6 py-4 whitespace-nowrap text-xs font-extrabold text-emerald-600">
                          ₹{(vendor.netEarnings || 0).toFixed(2)}
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 whitespace-nowrap text-right text-xs font-bold">
                          <Link 
                            to={`/vendors/${vendor._id}`} 
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#2563EB] text-slate-700 hover:text-white transition-colors"
                          >
                            Audit Profile <ExternalLink size={12} />
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </AdminLayout>
  );
};

export default VendorsWallet;
