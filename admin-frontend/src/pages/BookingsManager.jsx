import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { ArrowLeft, Clock, CheckCircle, XCircle, Activity, Radio, Phone, User, Calendar, ShieldCheck, RefreshCw } from 'lucide-react';
import { SocketContext } from '../context/SocketContext';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '../components/AdminLayout';

const BookingsManager = () => {
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('live');

  const cachedBookings = JSON.parse(localStorage.getItem('admin_live_bookings_cache') || '[]');
  const [bookings, setBookings] = useState(cachedBookings);
  const [loading, setLoading] = useState(cachedBookings.length === 0);

  const { socket } = useContext(SocketContext);

  const fetchBookings = async () => {
    if (bookings.length === 0 || page !== 1 || statusFilter !== 'live') setLoading(true);
    try {
      const res = await api.get(`/admin/bookings?page=${page}&limit=15&status=${statusFilter}`);
      if (res.data.success) {
        setBookings(res.data.data);
        setTotalPages(res.data.pagination.pages);
        if (page === 1 && statusFilter === 'live') {
          localStorage.setItem('admin_live_bookings_cache', JSON.stringify(res.data.data));
        }
      }
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [page, statusFilter]);

  useEffect(() => {
    if (socket) {
      const handleNewBooking = (newBooking) => {
        if (statusFilter === 'live' || statusFilter === '' || statusFilter === 'pending') {
          setBookings(prev => [newBooking, ...prev]);
        }
      };

      const handleUpdateBooking = (updatedBooking) => {
        setBookings(prev => prev.map(b => b._id === updatedBooking._id ? updatedBooking : b));
      };

      socket.on('new_booking_request', handleNewBooking);
      socket.on('booking_status_update', handleUpdateBooking);

      return () => {
        socket.off('new_booking_request', handleNewBooking);
        socket.off('booking_status_update', handleUpdateBooking);
      };
    }
  }, [socket, statusFilter]);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="h-3.5 w-3.5 text-amber-500 animate-pulse" />;
      case 'accepted': return <CheckCircle className="h-3.5 w-3.5 text-blue-500" />;
      case 'in_progress': return <Activity className="h-3.5 w-3.5 text-indigo-500 animate-spin" />;
      case 'completed': return <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />;
      case 'cancelled': return <XCircle className="h-3.5 w-3.5 text-rose-500" />;
      default: return null;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending': return 'bg-amber-50 text-amber-700 border border-amber-200';
      case 'accepted': return 'bg-blue-50 text-blue-700 border border-blue-200';
      case 'in_progress': return 'bg-indigo-50 text-indigo-700 border border-indigo-200';
      case 'completed': return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'cancelled': return 'bg-rose-50 text-rose-700 border border-rose-200';
      default: return 'bg-slate-50 text-slate-600 border border-slate-200';
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/" className="w-10 h-10 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-500 hover:text-black hover:shadow-md hover:border-slate-300 transition-all">
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <Radio className="h-6 w-6 text-rose-500 animate-pulse" /> Live Bookings Control Stream
              </h1>
              <p className="text-xs font-medium text-slate-500">
                Real-time monitor for ongoing active service requests between customers and partner vendors.
              </p>
            </div>
          </div>

          <button
            onClick={fetchBookings}
            className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh Stream
          </button>
        </div>

        {/* Live Filter Navigation Tabs */}
        <div className="bg-white p-2 rounded-3xl border border-slate-200/80 shadow-xs flex items-center gap-1.5 overflow-x-auto">
          <button
            onClick={() => { setStatusFilter('live'); setPage(1); }}
            className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all flex items-center gap-2 whitespace-nowrap ${
              statusFilter === 'live'
                ? 'bg-rose-500 text-white shadow-md shadow-rose-500/25'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
            ⚡ Active Running Jobs
          </button>

          <button
            onClick={() => { setStatusFilter('pending'); setPage(1); }}
            className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all whitespace-nowrap ${
              statusFilter === 'pending'
                ? 'bg-amber-500 text-white shadow-md shadow-amber-500/25'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            ⏳ Pending Requests
          </button>

          <button
            onClick={() => { setStatusFilter('accepted'); setPage(1); }}
            className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all whitespace-nowrap ${
              statusFilter === 'accepted'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            🛠️ Partner Accepted
          </button>

          <button
            onClick={() => { setStatusFilter('in_progress'); setPage(1); }}
            className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all whitespace-nowrap ${
              statusFilter === 'in_progress'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            🏃 Job In-Progress
          </button>

          <button
            onClick={() => { setStatusFilter('completed'); setPage(1); }}
            className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all whitespace-nowrap ${
              statusFilter === 'completed'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            ✅ Completed History
          </button>

          <button
            onClick={() => { setStatusFilter('cancelled'); setPage(1); }}
            className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all whitespace-nowrap ${
              statusFilter === 'cancelled'
                ? 'bg-slate-800 text-white shadow-md shadow-slate-800/25'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            ❌ Cancelled
          </button>

          <button
            onClick={() => { setStatusFilter(''); setPage(1); }}
            className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all whitespace-nowrap ${
              statusFilter === ''
                ? 'bg-[#2563EB] text-white shadow-md shadow-blue-600/25'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            🌐 All Orders
          </button>
        </div>

        {/* Live Stream Table */}
        <div className="bg-white rounded-3xl shadow-xs border border-slate-200/80 overflow-hidden">
          {loading ? (
            <div className="text-center py-20 text-slate-400 flex flex-col items-center">
              <div className="w-10 h-10 border-4 border-[#2563EB] border-t-transparent rounded-full animate-spin mb-4"></div>
              <span className="font-extrabold text-xs">Streaming live bookings from server...</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50">
                  <tr className="border-b border-slate-200">
                    <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-wider">Service & ID</th>
                    <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-wider">Customer Info</th>
                    <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-wider">Assigned Vendor</th>
                    <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-wider">Live Status</th>
                    <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-wider">OTP Code</th>
                    <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-wider">Amount</th>
                    <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-wider">Date & Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <AnimatePresence>
                    {bookings.map((booking) => (
                      <motion.tr 
                        key={booking._id} 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        exit={{ opacity: 0 }}
                        className="hover:bg-blue-50/40 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="font-black text-xs text-slate-900">{booking.service?.name || 'Home Service'}</div>
                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">ID: {booking._id}</div>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-xs font-black text-slate-900">{booking.user?.name || 'Customer'}</div>
                          <div className="text-[10px] text-slate-500 font-medium">{booking.user?.email || booking.user?.phone || 'N/A'}</div>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          {booking.vendor ? (
                            <div>
                              <div className="text-xs font-black text-slate-900">{booking.vendor.name}</div>
                              <div className="text-[10px] text-slate-500 font-medium">{booking.vendor.phone || booking.vendor.email}</div>
                            </div>
                          ) : (
                            <span className="px-2.5 py-1 rounded-md text-[10px] font-extrabold bg-slate-100 text-slate-500 border border-slate-200 italic">
                              Unassigned (Searching...)
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${getStatusBadge(booking.status)}`}>
                            {getStatusIcon(booking.status)}
                            {booking.status.replace('_', ' ')}
                          </span>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          {booking.otp ? (
                            <span className="font-mono text-xs font-black text-[#2563EB] bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                              {booking.otp}
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-medium">N/A</span>
                          )}
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-xs font-black text-emerald-600">₹{(booking.price || 0).toFixed(2)}</div>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-xs font-extrabold text-slate-700">
                            {new Date(booking.scheduledAt || booking.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>

                  {bookings.length === 0 && (
                    <tr>
                      <td colSpan="7" className="px-6 py-16 text-center text-slate-400 font-bold text-xs">
                        {statusFilter === 'live' 
                          ? 'No active running jobs between customer and vendor right now.' 
                          : 'No bookings match the selected status filter.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
                  <span className="text-xs font-semibold text-slate-500">
                    Page <span className="text-slate-900">{page}</span> of <span className="text-slate-900">{totalPages || 1}</span>
                  </span>
                  <div className="flex gap-2">
                    <button
                      disabled={page === 1}
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-50 transition-colors shadow-xs"
                    >
                      Previous
                    </button>
                    <button
                      disabled={page === totalPages || totalPages === 0}
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-50 transition-colors shadow-xs"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </AdminLayout>
  );
};

export default BookingsManager;
