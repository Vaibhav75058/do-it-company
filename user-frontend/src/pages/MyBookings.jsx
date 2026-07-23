import React, { useState, useEffect, useContext } from 'react';
import Navbar from '../components/Navbar';
import { useNavigate } from 'react-router-dom';
import { fetchUserBookings, cancelBookingRequest, submitReview } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import BookingCard from '../components/BookingCard';
import ChatModal from '../components/ChatModal';
import { Clipboard, ShieldCheck, Star, AlertCircle, X, ChevronLeft, MessageSquare, KeyRound, Copy, Check, CheckCircle2, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeInUp, staggerContainer } from '../utils/animations';

import { playSound } from '../utils/audioNotification';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Live Tracking state
  const [liveLocations, setLiveLocations] = useState({});
  
  // Chat Modal states
  const [showChatModal, setShowChatModal] = useState(false);
  const [chatBooking, setChatBooking] = useState(null);

  // Removed In-Screen Toast & OTP Notification states

  // Confirmation Modal for Cancellation
  const [cancelModalBookingId, setCancelModalBookingId] = useState(null);

  // Review Modal state
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewBookingId, setReviewBookingId] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  // Sub-Tab Filter for History: 'all' | 'completed' | 'cancelled'
  const [historyTab, setHistoryTab] = useState('all');
  
  const [activeTab, setActiveTab] = useState('ongoing'); // 'ongoing' | 'history'
  const [historySubTab, setHistorySubTab] = useState('completed'); // 'completed' | 'cancelled' | 'all'

  const { isAuthenticated, user } = useAuth();
  const { socket } = useContext(SocketContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    loadBookings();
  }, [isAuthenticated]);

  useEffect(() => {
    if (socket) {
      const handleUpdateBooking = (updatedBooking) => {
        setBookings(prev => prev.map(b => b._id === updatedBooking._id ? updatedBooking : b));
      };

      const handleVendorLocation = ({ bookingId, lat, lng }) => {
        setLiveLocations(prev => ({ ...prev, [bookingId]: { lat, lng } }));
      };

      socket.on('booking_status_update', handleUpdateBooking);
      socket.on('vendor_location_update', handleVendorLocation);

      return () => {
        socket.off('booking_status_update', handleUpdateBooking);
        socket.off('vendor_location_update', handleVendorLocation);
      };
    }
  }, [socket, showChatModal, chatBooking]);

  useEffect(() => {
    if (socket && bookings.length > 0) {
      bookings.forEach(b => {
        if (b.status === 'in_progress' || b.status === 'accepted') {
          socket.emit('join_booking_room', { bookingId: b._id });
        }
      });
    }
  }, [socket, bookings]);

  const loadBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchUserBookings();
      if (res.success) {
        const sorted = res.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setBookings(sorted);
      }
    } catch (err) {
      setError('Failed to fetch bookings.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCancelModal = (bookingId) => {
    setCancelModalBookingId(bookingId);
  };

  const handleConfirmCancel = async () => {
    if (!cancelModalBookingId) return;
    try {
      const res = await cancelBookingRequest(cancelModalBookingId);
      if (res.success) {
        loadBookings();
      }
    } catch (err) {
      setError('Failed to cancel booking.');
    } finally {
      setCancelModalBookingId(null);
    }
  };

  const handleOpenReviewModal = (bookingId) => {
    setReviewBookingId(bookingId);
    setRating(5);
    setComment('');
    setReviewError('');
    setReviewSuccess('');
    setShowReviewModal(true);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');
    setReviewLoading(true);

    try {
      const res = await submitReview({
        bookingId: reviewBookingId,
        rating,
        comment
      });
      if (res.success) {
        setReviewSuccess('Thank you! Review submitted successfully.');
        setTimeout(() => {
          setShowReviewModal(false);
          loadBookings();
        }, 1500);
      }
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setReviewLoading(false);
    }
  };

  const handleOpenChat = (booking) => {
    setChatBooking(booking);
    setShowChatModal(true);
    setChatNotification(null);
  };

  const ongoingBookings = bookings.filter(b => ['pending', 'accepted', 'in_progress'].includes(b.status));
  const completedBookings = bookings.filter(b => b.status === 'completed');
  const cancelledBookings = bookings.filter(b => ['cancelled', 'rejected'].includes(b.status));
  const historyBookings = bookings.filter(b => ['completed', 'cancelled', 'rejected'].includes(b.status));

  const getActiveList = () => {
    if (activeTab === 'ongoing') return ongoingBookings;
    if (historySubTab === 'completed') return completedBookings;
    if (historySubTab === 'cancelled') return cancelledBookings;
    return historyBookings;
  };

  const activeList = getActiveList();

  const emptyText = activeTab === 'ongoing' 
    ? { title: 'No Ongoing Bookings', desc: 'You have no active bookings in progress. Book expert home services now!' }
    : historySubTab === 'completed'
    ? { title: 'No Completed Bookings', desc: 'You have no completed bookings yet.' }
    : historySubTab === 'cancelled'
    ? { title: 'No Cancelled Bookings', desc: 'You have no cancelled or declined bookings.' }
    : { title: 'No Past Bookings', desc: 'Your completed or cancelled bookings will appear here.' };

  return (
    <div className="min-h-screen bg-[#FAFBFC] flex flex-col font-sans relative">
      <Navbar />


      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-8 lg:py-12">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <button 
              onClick={() => window.history.length > 2 ? navigate(-1) : navigate('/')}
              className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#2563EB] mb-2 transition-colors w-fit group"
            >
              <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back
            </button>
            <h1 className="text-3xl md:text-4xl font-extrabold text-[#0F172A] tracking-tight">My Bookings</h1>
          </div>

          {/* Tab Switcher */}
          <div className="bg-slate-100 p-1.5 rounded-2xl flex gap-1 border border-slate-200">
            <button 
              onClick={() => setActiveTab('ongoing')}
              className={`px-5 py-2.5 rounded-xl text-xs font-extrabold transition-all ${activeTab === 'ongoing' ? 'bg-white text-[#2563EB] shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Ongoing ({ongoingBookings.length})
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`px-5 py-2.5 rounded-xl text-xs font-extrabold transition-all ${activeTab === 'history' ? 'bg-white text-[#2563EB] shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
            >
              History ({historyBookings.length})
            </button>
          </div>
        </div>

        {/* History Sub-Tabs: Completed vs Cancelled vs All */}
        {activeTab === 'history' && (
          <div className="flex flex-wrap items-center gap-2 mb-6 bg-slate-100/80 p-1.5 rounded-2xl w-fit border border-slate-200/80">
            <button 
              onClick={() => setHistorySubTab('completed')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                historySubTab === 'completed' 
                  ? 'bg-emerald-600 text-white shadow-xs' 
                  : 'text-slate-600 hover:text-emerald-600'
              }`}
            >
              <CheckCircle2 size={14} /> Completed ({completedBookings.length})
            </button>
            
            <button 
              onClick={() => setHistorySubTab('cancelled')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                historySubTab === 'cancelled' 
                  ? 'bg-rose-600 text-white shadow-xs' 
                  : 'text-slate-600 hover:text-rose-600'
              }`}
            >
              <XCircle size={14} /> Cancelled ({cancelledBookings.length})
            </button>
            
            <button 
              onClick={() => setHistorySubTab('all')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
                historySubTab === 'all' 
                  ? 'bg-slate-900 text-white shadow-xs' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All History ({historyBookings.length})
            </button>
          </div>
        )}

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-600 p-4 rounded-2xl flex gap-3 items-center text-sm mb-6 font-semibold">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1,2].map(i => (
              <div key={i} className="h-48 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : activeList.length > 0 ? (
          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            {activeList.map(booking => (
              <BookingCard 
                key={booking._id} 
                booking={booking} 
                onCancelClick={handleOpenCancelModal}
                onReviewClick={handleOpenReviewModal}
                onChatClick={handleOpenChat}
                liveVendorLocation={liveLocations[booking._id]}
              />
            ))}
          </motion.div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center flex flex-col items-center shadow-sm max-w-md mx-auto my-12">
            <div className="w-16 h-16 bg-[#EFF6FF] rounded-2xl flex items-center justify-center text-[#2563EB] mb-4 shadow-sm">
              <Clipboard size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">{emptyText.title}</h3>
            <p className="text-sm text-slate-500 mb-6 font-medium">
              {emptyText.desc}
            </p>
            <button 
              onClick={() => navigate('/')}
              className="bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:from-[#1D4ED8] hover:to-[#1E40AF] text-white font-extrabold px-6 py-3 rounded-xl text-sm transition-all shadow-md shadow-[#2563EB]/25"
            >
              Explore Services
            </button>
          </div>
        )}
      </main>

      {/* In-Screen Cancel Confirmation Modal (REPLACES BROWSER CONFIRM) */}
      <AnimatePresence>
        {cancelModalBookingId && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 md:p-8 max-w-sm w-full text-center shadow-2xl border border-slate-100"
            >
              <div className="w-14 h-14 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <AlertCircle size={28} />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-2">Cancel Booking?</h3>
              <p className="text-sm text-slate-500 font-medium mb-6">Are you sure you want to cancel this booking request?</p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setCancelModalBookingId(null)}
                  className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-700 font-bold text-sm hover:bg-slate-50 transition-colors"
                >
                  Keep Booking
                </button>
                <button 
                  onClick={handleConfirmCancel}
                  className="flex-1 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm shadow-md shadow-rose-500/20 transition-all"
                >
                  Yes, Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Modal */}
      {showChatModal && chatBooking && (
        <ChatModal 
          isOpen={showChatModal}
          booking={chatBooking}
          onClose={() => {
            setShowChatModal(false);
            setChatBooking(null);
          }}
        />
      )}

      {/* Review Modal */}
      <AnimatePresence>
        {showReviewModal && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative"
            >
              <button 
                onClick={() => setShowReviewModal(false)}
                className="absolute top-6 right-6 text-slate-400 hover:text-slate-900 p-2 rounded-full hover:bg-slate-100 transition-colors"
              >
                <X size={20} />
              </button>

              <h3 className="text-2xl font-black text-slate-900 mb-1">Rate Experience</h3>
              <p className="text-slate-500 text-xs font-medium mb-6">How was your service with the professional?</p>

              {reviewError && (
                <div className="bg-rose-50 text-rose-600 p-3 rounded-xl text-xs font-bold mb-4">
                  {reviewError}
                </div>
              )}

              {reviewSuccess && (
                <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl text-xs font-bold mb-4">
                  {reviewSuccess}
                </div>
              )}

              <form onSubmit={handleReviewSubmit} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Rating</label>
                  <div className="flex gap-2 justify-center py-2 bg-slate-50 rounded-2xl border border-slate-100">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setRating(star)}
                        className="p-1 hover:scale-110 transition-transform"
                      >
                        <Star 
                          size={28} 
                          className={star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'} 
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Feedback Comment</label>
                  <textarea 
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-medium text-slate-900 outline-none focus:border-[#2563EB] focus:bg-white transition-all"
                  ></textarea>
                </div>

                <button 
                  type="submit"
                  disabled={reviewLoading}
                  className="w-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white font-extrabold py-3.5 rounded-xl text-sm transition-all shadow-md shadow-[#2563EB]/25 flex items-center justify-center gap-2"
                >
                  {reviewLoading ? 'Submitting...' : 'Submit Rating'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MyBookings;
