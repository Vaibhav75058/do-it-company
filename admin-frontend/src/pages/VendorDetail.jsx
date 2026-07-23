import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, User, Phone, Mail, MapPin, Wallet, TrendingUp, TrendingDown, CheckCircle, XCircle, FileText, Ban } from 'lucide-react';
import AdminLayout from '../components/AdminLayout';

const VendorDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchVendor = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/vendors/${id}`);
      if (res.data.success) {
        setVendor(res.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch vendor:', error);
      alert('Failed to load vendor details or vendor does not exist.');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendor();
  }, [id]);

  const handleReview = async (status) => {
    if (!window.confirm(`Are you sure you want to ${status.toUpperCase()} this KYC request?`)) return;
    try {
      const res = await api.put(`/admin/vendors/${vendor._id}/kyc`, { status });
      if (res.data.success) {
        alert(`Vendor successfully ${status}`);
        fetchVendor(); // reload
      }
    } catch (error) {
      alert(`Failed to ${status} KYC`);
    }
  };

  const renderKycBadge = (status) => {
    switch (status) {
      case 'approved': return <span className="bg-emerald-50 text-emerald-600 border border-emerald-200 px-3 py-1 rounded-full font-extrabold text-xs uppercase tracking-wider">Approved</span>;
      case 'rejected': return <span className="bg-rose-50 text-rose-600 border border-rose-200 px-3 py-1 rounded-full font-extrabold text-xs uppercase tracking-wider">Rejected</span>;
      case 'pending': return <span className="bg-amber-50 text-amber-600 border border-amber-200 px-3 py-1 rounded-full font-extrabold text-xs uppercase tracking-wider">Pending Approval</span>;
      default: return <span className="bg-slate-50 text-slate-500 border border-slate-200 px-3 py-1 rounded-full font-extrabold text-xs uppercase tracking-wider">Incomplete</span>;
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex justify-center items-center py-20">
          <div className="w-10 h-10 border-4 border-[#2563EB] border-t-transparent rounded-full animate-spin"></div>
        </div>
      </AdminLayout>
    );
  }

  if (!vendor) return null;

  return (
    <AdminLayout>
      <div className="space-y-6">
        
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link to="/vendors" className="w-10 h-10 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-500 hover:text-black hover:shadow-md transition-all">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Partner Profile & Audit</h1>
            <p className="text-xs font-medium text-slate-500">ID: {vendor._id}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Profile Card */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 md:col-span-2">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-2xl font-black">
                  {vendor.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{vendor.name}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    {renderKycBadge(vendor.kycStatus)}
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${
                      vendor.isBlocked 
                        ? 'bg-rose-50 text-rose-600 border border-rose-100' 
                        : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                    }`}>
                      {vendor.isBlocked ? <Ban size={10} /> : <CheckCircle size={10} />}
                      {vendor.isBlocked ? 'Blocked' : 'Active'}
                    </span>
                  </div>
                </div>
              </div>
              
              {vendor.kycStatus === 'pending' && (
                <div className="flex gap-2">
                  <button onClick={() => handleReview('rejected')} className="px-4 py-2 border border-red-200 text-red-600 bg-red-50 hover:bg-red-100 rounded-xl text-xs font-bold transition-colors">
                    Reject
                  </button>
                  <button onClick={() => handleReview('approved')} className="px-4 py-2 border border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-xl text-xs font-bold transition-colors">
                    Approve
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8 border-t border-slate-100 pt-6">
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-slate-400" />
                <span className="text-sm font-medium text-slate-700">{vendor.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-slate-400" />
                <span className="text-sm font-medium text-slate-700">+91 {vendor.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-slate-400" />
                <span className="text-sm font-medium text-slate-700">
                  {vendor.location?.coordinates ? `[${vendor.location.coordinates[0]}, ${vendor.location.coordinates[1]}]` : 'Location not set'}
                </span>
              </div>
            </div>
            
            {vendor.description && (
              <div className="mt-6 pt-6 border-t border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 mb-2">About Vendor</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{vendor.description}</p>
              </div>
            )}
          </div>

          {/* Wallet Card */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Wallet className="h-5 w-5 text-indigo-600" />
              Wallet Balance
            </h3>
            
            <div className={`text-4xl font-black mb-2 flex items-center gap-2 ${
              (vendor.walletBalance || 0) < 0 ? 'text-rose-600' : 'text-emerald-600'
            }`}>
              ₹{(vendor.walletBalance || 0).toFixed(2)}
              {(vendor.walletBalance || 0) < 0 ? <TrendingDown className="h-6 w-6 text-rose-600" /> : <TrendingUp className="h-6 w-6 text-emerald-600" />}
            </div>
            
            {(vendor.walletBalance || 0) < 0 ? (
              <p className="text-xs font-bold text-rose-700 bg-rose-50 p-3.5 rounded-2xl border border-rose-200 mt-4">
                {(vendor.walletBalance || 0) < -200 
                  ? `⛔ Partner is BLOCKED from accepting new jobs because dues (₹${Math.abs(vendor.walletBalance || 0).toFixed(2)}) exceed the maximum allowable limit of -₹200.00.`
                  : `⚠️ Partner has outstanding dues of ₹${Math.abs(vendor.walletBalance || 0).toFixed(2)}. They must recharge to maintain a clean wallet.`
                }
              </p>
            ) : (
              <p className="text-xs font-bold text-emerald-700 bg-emerald-50 p-3.5 rounded-2xl border border-emerald-200 mt-4">
                ✓ Wallet balance is clean and active.
              </p>
            )}
          </div>
          
          {/* KYC Documents */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 md:col-span-3">
            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <FileText className="h-5 w-5 text-indigo-600" />
              KYC Documents
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-slate-200 rounded-2xl p-4">
                <h4 className="text-sm font-bold text-slate-700 mb-3">ID Proof</h4>
                {vendor.kycDocs?.idProof ? (
                  <a href={vendor.kycDocs.idProof} target="_blank" rel="noopener noreferrer" className="inline-block px-4 py-2 bg-indigo-50 text-indigo-700 font-semibold text-sm rounded-xl hover:bg-indigo-100 transition-colors">
                    View ID Proof Document
                  </a>
                ) : (
                  <span className="text-sm text-slate-400 font-medium">Not provided</span>
                )}
              </div>
              
              <div className="border border-slate-200 rounded-2xl p-4">
                <h4 className="text-sm font-bold text-slate-700 mb-3">Trade License / Certification</h4>
                {vendor.kycDocs?.certification ? (
                  <a href={vendor.kycDocs.certification} target="_blank" rel="noopener noreferrer" className="inline-block px-4 py-2 bg-indigo-50 text-indigo-700 font-semibold text-sm rounded-xl hover:bg-indigo-100 transition-colors">
                    View Certificate
                  </a>
                ) : (
                  <span className="text-sm text-slate-400 font-medium">Not provided</span>
                )}
              </div>
            </div>
          </div>
          
          {/* Services Offered */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 md:col-span-3">
            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              Offered Services
            </h3>
            
            {vendor.services?.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {vendor.services.map(s => (
                  <div key={s._id} className="border border-slate-200 p-4 rounded-2xl">
                    <div className="text-xs font-bold text-indigo-600 mb-1">{s.service?.category?.name || 'Category'}</div>
                    <div className="text-sm font-bold text-slate-900 mb-2">{s.service?.name || 'Service Name'}</div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-500">Base: ₹{s.service?.price}</span>
                      <span className="font-bold text-slate-900">Custom: ₹{s.price}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">No services offered yet.</p>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default VendorDetail;
