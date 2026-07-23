import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';
import { SocketContext } from '../context/SocketContext';
import AdminLayout from '../components/AdminLayout';

const KYCQueue = () => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  const { socket } = useContext(SocketContext);

  const fetchPendingKYC = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/vendors?status=pending&limit=50`);
      if (res.data.success) {
        setVendors(res.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch pending KYC:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingKYC();
  }, []);

  useEffect(() => {
    if (socket) {
      const handleNewKyc = (newVendor) => {
        setVendors(prev => [newVendor, ...prev.filter(v => v._id !== newVendor._id)]);
      };
      socket.on('new_vendor_kyc', handleNewKyc);
      return () => {
        socket.off('new_vendor_kyc', handleNewKyc);
      };
    }
  }, [socket]);

  const handleReview = async (id, status) => {
    try {
      const res = await api.put(`/admin/vendors/${id}/kyc`, { status });
      if (res.data.success) {
        setVendors(vendors.filter(v => v._id !== id));
      }
    } catch (error) {
      alert(`Failed to ${status} KYC`);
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
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">KYC Approvals Queue</h1>
            <p className="text-xs font-medium text-slate-500">Review vendor ID proofs, licenses, and approve/reject applications</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-10 text-gray-500">Loading pending approvals...</div>
        ) : vendors.length === 0 ? (
          <div className="text-center py-10 text-gray-500">
            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
            <p className="text-xl">All caught up!</p>
            <p>There are no pending KYC requests at the moment.</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {vendors.map(vendor => (
              <div key={vendor._id} className="border rounded-lg p-6 flex flex-col md:flex-row justify-between items-start md:items-center">
                <div>
                  <Link to={`/vendors/${vendor._id}`} className="hover:opacity-80">
                    <h3 className="text-lg font-bold text-indigo-600 hover:underline">{vendor.name}</h3>
                  </Link>
                  <div className="text-sm text-gray-500 mt-1">
                    <p><strong>Email:</strong> {vendor.email}</p>
                    <p><strong>Phone:</strong> {vendor.phone}</p>
                    <p><strong>Location:</strong> [{vendor.location.coordinates[0]}, {vendor.location.coordinates[1]}]</p>
                    <div className="mt-3 space-y-2">
                      <p className="text-sm font-semibold text-gray-700">Documents:</p>
                      <div className="flex gap-4">
                        {vendor.kycDocs?.idProof ? (
                          <a href={vendor.kycDocs.idProof} target="_blank" rel="noopener noreferrer" className="text-xs bg-blue-50 text-blue-600 px-3 py-1.5 rounded-full hover:bg-blue-100 flex items-center gap-1">
                            📄 Govt ID Proof
                          </a>
                        ) : (
                          <span className="text-xs bg-gray-100 text-gray-500 px-3 py-1.5 rounded-full">No ID Proof</span>
                        )}
                        {vendor.kycDocs?.certification ? (
                          <a href={vendor.kycDocs.certification} target="_blank" rel="noopener noreferrer" className="text-xs bg-purple-50 text-purple-600 px-3 py-1.5 rounded-full hover:bg-purple-100 flex items-center gap-1">
                            📜 Trade License
                          </a>
                        ) : (
                          <span className="text-xs bg-gray-100 text-gray-500 px-3 py-1.5 rounded-full">No Trade License</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex gap-4 mt-4 md:mt-0">
                  <button
                    onClick={() => handleReview(vendor._id, 'rejected')}
                    className="flex items-center gap-2 px-4 py-2 border border-red-600 text-red-600 rounded hover:bg-red-50"
                  >
                    <XCircle className="h-4 w-4" /> Reject
                  </button>
                  <button
                    onClick={() => handleReview(vendor._id, 'approved')}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    <CheckCircle className="h-4 w-4" /> Approve
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default KYCQueue;
