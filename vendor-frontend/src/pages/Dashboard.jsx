import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import { fetchVendorBookings, acceptBookingRequest, rejectBookingRequest, generateOtp, verifyOtp, markBookingAsPaid } from '../services/api';
import ChatModal from '../components/ChatModal';
import { Clipboard, ShieldAlert, Star, IndianRupee, Briefcase, CheckCircle2, User, Wrench, Settings, MessageSquare, KeyRound, Wallet as WalletIcon, MapPin, LogOut, AlertCircle, X, Bell, Zap, Clock, ShieldCheck, Phone, ChevronRight, Activity, ArrowUpRight, Menu } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeInUp, staggerContainer } from '../utils/animations';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

import { playSound } from '../utils/audioNotification';

const vendorIcon = L.divIcon({
  className: 'custom-vendor-marker',
  html: `<div style="background-color: #2563EB; width: 22px; height: 22px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 6px rgba(0,0,0,0.15);"></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11]
});

const Dashboard = () => {
  const { vendor, logout, refreshProfile, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { socket } = useContext(SocketContext);

  const cachedBookings = JSON.parse(localStorage.getItem('vendor_bookings_cache') || '[]');
  const [bookings, setBookings] = useState(cachedBookings);
  const [loading, setLoading] = useState(cachedBookings.length === 0);
  const [error, setError] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Tab Filtering State ('pending' | 'active' | 'completed' | 'all')
  const [jobTabFilter, setJobTabFilter] = useState('active');

  // High Alert Booking Modal state
  const [highAlertBooking, setHighAlertBooking] = useState(null);

  // OTP Modal states
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpBooking, setOtpBooking] = useState(null);
  const [otpType, setOtpType] = useState('start'); 
  const [otpInput, setOtpInput] = useState('');
  const [otpModalError, setOtpModalError] = useState('');

  // Chat & Toast Notification states
  const [showChatModal, setShowChatModal] = useState(false);
  const [chatBooking, setChatBooking] = useState(null);
  const [chatNotification, setChatNotification] = useState(null);

  // Custom Action Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState({ show: false, title: '', message: '', onConfirm: null });

  // Mobile Menu State
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const [liveCoords, setLiveCoords] = useState(null);
  const watchIdRef = React.useRef(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const openChatModal = (booking) => {
    setChatBooking(booking);
    setShowChatModal(true);
    setChatNotification(null);
  };

  const closeChatModal = () => {
    setShowChatModal(false);
    setChatBooking(null);
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    loadDashboardData();
  }, [isAuthenticated]);

  useEffect(() => {
    const inProgressJobs = bookings.filter(b => b.status === 'in_progress');
    
    if (inProgressJobs.length > 0 && navigator.geolocation) {
      if (watchIdRef.current === null) {
        watchIdRef.current = navigator.geolocation.watchPosition(
          (pos) => {
            const newCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            setLiveCoords(newCoords);
            if (socket) {
              inProgressJobs.forEach(job => {
                socket.emit('vendor_location_update', {
                  bookingId: job._id,
                  lat: newCoords.lat,
                  lng: newCoords.lng
                });
              });
            }
          },
          (err) => console.warn('Geolocation error:', err),
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
      }
    } else {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    }

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [bookings, socket]);

  useEffect(() => {
    if (vendor && vendor.kycStatus !== 'approved') {
      navigate('/kyc');
    }
  }, [vendor, navigate]);

  useEffect(() => {
    if (socket) {
      const handleNewBooking = (newBooking) => {
        playSound('booking');
        setBookings(prev => [newBooking, ...prev.filter(b => b._id !== newBooking._id)]);
        showToast('🔔 New job request received!');
        setJobTabFilter('pending');
        setHighAlertBooking(newBooking);
      };
      
      const handleUpdateBooking = (updatedBooking) => {
        setBookings(prev => prev.map(b => b._id === updatedBooking._id ? updatedBooking : b));
      };

      const handleNewMessage = (msg) => {
        if (msg.senderModel === 'Vendor') return; // Ignore own messages
        playSound('message');
        if (!showChatModal || (chatBooking && chatBooking._id !== msg.booking)) {
          setChatNotification({
            bookingId: msg.booking,
            senderName: msg.sender?.name || 'Customer',
            text: msg.content
          });
        }
      };

      const handleKYCUpdate = () => { refreshProfile(); };
      const handleWalletUpdate = () => { refreshProfile(); };

      socket.on('new_booking_request', handleNewBooking);
      socket.on('booking_status_update', handleUpdateBooking);
      socket.on('new_message', handleNewMessage);
      socket.on('kyc_status_updated', handleKYCUpdate);
      socket.on('wallet_updated', handleWalletUpdate);

      return () => {
        socket.off('new_booking_request', handleNewBooking);
        socket.off('booking_status_update', handleUpdateBooking);
        socket.off('new_message', handleNewMessage);
        socket.off('kyc_status_updated', handleKYCUpdate);
        socket.off('wallet_updated', handleWalletUpdate);
      };
    }
  }, [socket, refreshProfile, showChatModal, chatBooking]);

  const loadDashboardData = async () => {
    if (bookings.length === 0) setLoading(true);
    try {
      const res = await fetchVendorBookings();
      if (res.success) {
        setBookings(res.data);
        localStorage.setItem('vendor_bookings_cache', JSON.stringify(res.data));
      }
      await refreshProfile();
    } catch (err) {
      setError('Failed to fetch dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  const executeAccept = async (id) => {
    setActionLoading(true);
    try {
      const res = await acceptBookingRequest(id);
      if (res.success) {
        playSound('accepted');
        showToast('Job accepted successfully!');
        setJobTabFilter('active');
        loadDashboardData();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed.');
    } finally {
      setActionLoading(false);
      setConfirmModal({ show: false });
    }
  };

  const handleAccept = (id) => {
    if ((vendor?.walletBalance || 0) < -200) {
      showToast(`⚠️ Wallet balance (₹${Number(vendor?.walletBalance || 0).toFixed(2)}) is below -₹200 limit! Please recharge to accept bookings.`);
      return;
    }
    setConfirmModal({
      show: true,
      title: 'Accept Job Order?',
      message: 'Are you sure you want to accept this service request?',
      onConfirm: () => executeAccept(id)
    });
  };

  const executeReject = async (id) => {
    setActionLoading(true);
    try {
      const res = await rejectBookingRequest(id);
      if (res.success) {
        showToast('Job request declined.');
        loadDashboardData();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed.');
    } finally {
      setActionLoading(false);
      setConfirmModal({ show: false });
    }
  };

  const handleReject = (id) => {
    setConfirmModal({
      show: true,
      title: 'Decline Job Order?',
      message: 'Are you sure you want to decline this request?',
      onConfirm: () => executeReject(id)
    });
  };

  const handleGenerateOtp = async (booking, type) => {
    setActionLoading(true);
    try {
      const res = await generateOtp(booking._id, type);
      if (res.success) {
        setOtpBooking(booking);
        setOtpType(type);
        setOtpInput('');
        setOtpModalError('');
        setShowOtpModal(true);
        showToast(`OTP generated and sent to customer's screen!`);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to generate OTP.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setOtpModalError('');
    if (!otpInput || otpInput.length !== 6) {
      setOtpModalError('Please enter the full 6-digit OTP.');
      return;
    }
    setActionLoading(true);
    try {
      const res = await verifyOtp(otpBooking._id, otpType, otpInput);
      if (res.success) {
        playSound(otpType === 'start' ? 'accepted' : 'completed');
        setShowOtpModal(false);
        setOtpBooking(null);
        setOtpInput('');
        showToast(`OTP verified! Job status updated.`);
        loadDashboardData();
      }
    } catch (err) {
      setOtpModalError(err.response?.data?.message || 'Invalid OTP. Please ask customer to verify digits.');
    } finally {
      setActionLoading(false);
    }
  };

  const executeMarkPaid = async (id) => {
    setActionLoading(true);
    try {
      const res = await markBookingAsPaid(id);
      if (res.success) {
        showToast('Payment marked as received!');
        loadDashboardData();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to mark payment.');
    } finally {
      setActionLoading(false);
      setConfirmModal({ show: false });
    }
  };

  const handleMarkPaid = (id) => {
    setConfirmModal({
      show: true,
      title: 'Confirm Cash Received?',
      message: 'Did you collect the full cash payment from the customer?',
      onConfirm: () => executeMarkPaid(id)
    });
  };

  const pendingBookings = bookings.filter(b => b.status === 'pending');
  const activeJobs = bookings.filter(b => ['accepted', 'in_progress'].includes(b.status));
  const completedJobs = bookings.filter(b => b.status === 'completed');

  const getFilteredDisplayJobs = () => {
    if (jobTabFilter === 'pending') return pendingBookings;
    if (jobTabFilter === 'active') return activeJobs;
    if (jobTabFilter === 'completed') return completedJobs;
    return bookings;
  };

  const displayedJobs = getFilteredDisplayJobs();

  return (
    <div className="min-h-screen bg-[#FAFBFC] flex flex-col font-sans relative">
      
      {/* Top Navigation Header - Modern Dark Navy Bar */}
      <header className="bg-[#0F172A] text-white sticky top-0 z-40 shadow-lg border-b border-slate-800 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#2563EB] flex items-center justify-center overflow-hidden shadow-md">
              <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" />
            </div>
            <div>
              <span className="font-extrabold text-lg text-white tracking-tight leading-none block">
                Do It <span className="text-[#2563EB]">Partner</span>
              </span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Vendor Pro Control Center</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Desktop Nav */}
            <div className="hidden sm:flex items-center gap-3">
              <button onClick={() => navigate('/services')} className="flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors">
                <Settings size={14} /> Services
              </button>
              <button onClick={() => navigate('/wallet')} className="flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 transition-colors">
                <WalletIcon size={14} /> Wallet
              </button>
              <button onClick={() => navigate('/profile')} className="flex items-center gap-1.5 text-xs font-extrabold px-3.5 py-1.5 rounded-xl bg-[#2563EB] text-white hover:bg-blue-600 transition-colors shadow-sm">
                <User size={14} /> Profile
              </button>
              <button onClick={logout} className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition-colors">
                <LogOut size={16} />
              </button>
            </div>

            {/* Mobile Hamburger Button */}
            <button 
              className="sm:hidden p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
              onClick={() => setShowMobileMenu(!showMobileMenu)}
            >
              {showMobileMenu ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        <AnimatePresence>
          {showMobileMenu && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="sm:hidden bg-[#1E293B] border-b border-slate-700 overflow-hidden absolute top-16 left-0 right-0 z-50 shadow-xl"
            >
              <div className="flex flex-col p-4 space-y-3">
                <button 
                  onClick={() => { navigate('/services'); setShowMobileMenu(false); }} 
                  className="flex items-center gap-3 text-sm font-bold px-4 py-3 rounded-xl bg-slate-800/50 hover:bg-slate-800 text-slate-200 transition-colors"
                >
                  <Settings size={16} className="text-slate-400" /> Manage Services
                </button>
                <button 
                  onClick={() => { navigate('/wallet'); setShowMobileMenu(false); }} 
                  className="flex items-center gap-3 text-sm font-bold px-4 py-3 rounded-xl bg-slate-800/50 hover:bg-slate-800 text-emerald-400 transition-colors"
                >
                  <WalletIcon size={16} /> Partner Wallet
                </button>
                <button 
                  onClick={() => { navigate('/profile'); setShowMobileMenu(false); }} 
                  className="flex items-center gap-3 text-sm font-extrabold px-4 py-3 rounded-xl bg-[#2563EB]/10 text-[#2563EB] hover:bg-[#2563EB]/20 transition-colors"
                >
                  <User size={16} /> My Profile
                </button>
                <button 
                  onClick={logout} 
                  className="flex items-center gap-3 text-sm font-bold px-4 py-3 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition-colors mt-2 border border-rose-500/20"
                >
                  <LogOut size={16} /> Logout Securely
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Toast Notifications */}
      <AnimatePresence>
        {chatNotification && (
          <motion.div 
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.9 }}
            className="fixed top-20 right-4 z-[99999] max-w-sm bg-[#0F172A] text-white p-4 rounded-2xl shadow-2xl border border-blue-500/30 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#2563EB] flex items-center justify-center text-white shrink-0">
                <MessageSquare size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-blue-400">Message from {chatNotification.senderName}</p>
                <p className="text-xs text-slate-200 line-clamp-1 font-medium mt-0.5">{chatNotification.text}</p>
              </div>
            </div>
            <button 
              onClick={() => {
                const targetBooking = bookings.find(b => b._id === chatNotification.bookingId);
                if (targetBooking) openChatModal(targetBooking);
                else setChatNotification(null);
              }}
              className="px-3 py-1.5 bg-[#2563EB] hover:bg-blue-600 rounded-lg text-xs font-extrabold text-white shrink-0 shadow-md"
            >
              Open
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-[9999] bg-[#0F172A] text-white px-5 py-2.5 rounded-full shadow-2xl border border-blue-500/30 flex items-center gap-2.5 text-xs font-extrabold"
          >
            <Bell size={14} className="text-[#2563EB] animate-bounce" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 lg:py-8 space-y-6">
        
        {/* Partner Welcome & Online Status Banner */}
        <div className="bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] rounded-2xl p-5 md:p-6 text-white border border-slate-800 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#2563EB]/10 rounded-full blur-3xl" />
          
          <div className="relative z-10 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center font-black text-xl shrink-0 shadow-md border border-blue-400/30">
              {vendor?.name ? vendor.name.charAt(0).toUpperCase() : 'P'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold tracking-tight text-white">{vendor?.name || 'Service Partner'}</h1>
                <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                  <ShieldCheck size={12} /> Verified Pro
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Service Radius: <span className="text-slate-200 font-bold">{vendor?.serviceRadius || 10} km</span> • Rating: <span className="text-amber-400 font-bold">4.9 ⭐</span>
              </p>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-3">
            <div className="bg-slate-800/80 backdrop-blur border border-slate-700 px-3.5 py-2 rounded-xl text-xs flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-bold text-slate-200">Online & Ready For Jobs</span>
            </div>
          </div>
        </div>

        {/* Analytics & Earnings KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">New Requests</p>
              <h3 className="text-2xl font-black text-[#0F172A] mt-0.5">{pendingBookings.length}</h3>
              <p className="text-[10px] text-amber-600 font-bold mt-1">Needs Action</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Bell size={20} />
            </div>
          </div>

          <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Jobs</p>
              <h3 className="text-2xl font-black text-[#0F172A] mt-0.5">{activeJobs.length}</h3>
              <p className="text-[10px] text-[#2563EB] font-bold mt-1">In-Progress</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center font-bold">
              <Wrench size={20} />
            </div>
          </div>

          <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Completed Jobs</p>
              <h3 className="text-2xl font-black text-[#0F172A] mt-0.5">{completedJobs.length}</h3>
              <p className="text-[10px] text-emerald-600 font-bold mt-1">Completed</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <CheckCircle2 size={20} />
            </div>
          </div>

          <div 
            onClick={() => navigate('/wallet')}
            className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center justify-between group"
          >
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider group-hover:text-indigo-500 transition-colors">Partner Wallet</p>
              <h3 className={`text-2xl font-black mt-0.5 ${(vendor?.walletBalance || 0) < -200 ? 'text-rose-600' : 'text-[#0F172A]'}`}>
                ₹{Number(vendor?.walletBalance || 0).toFixed(2)}
              </h3>
              <p className={`text-[10px] font-bold mt-1 ${(vendor?.walletBalance || 0) < -200 ? 'text-rose-600 animate-pulse' : 'text-indigo-600'}`}>
                {(vendor?.walletBalance || 0) < -200 ? 'Dues Limit Exceeded!' : 'Click to manage'}
              </p>
            </div>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold transition-transform group-hover:scale-110 ${(vendor?.walletBalance || 0) < -200 ? 'bg-rose-50 text-rose-600' : 'bg-indigo-50 text-indigo-600'}`}>
              <IndianRupee size={20} />
            </div>
          </div>
        </div>

        {/* DUES WARNING BANNER IF WALLET IS BELOW -200 */}
        {(vendor?.walletBalance || 0) < -200 && (
          <div className="bg-gradient-to-r from-rose-600 to-red-700 text-white rounded-2xl p-5 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-rose-500">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                <AlertCircle size={22} className="text-white animate-bounce" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-white">Wallet Dues Exceeded Limit (-₹200.00)</h4>
                <p className="text-xs text-rose-100 font-medium mt-0.5">
                  Your current wallet balance is <span className="font-bold underline">₹{Number(vendor?.walletBalance || 0).toFixed(2)}</span>. You cannot accept new job bookings until you recharge your wallet!
                </p>
              </div>
            </div>
            <button 
              onClick={() => navigate('/wallet')} 
              className="px-5 py-2.5 bg-white text-rose-700 hover:bg-rose-50 font-extrabold text-xs rounded-xl shadow-md shrink-0 transition-all flex items-center gap-1.5"
            >
              <WalletIcon size={14} /> Recharge Wallet Now
            </button>
          </div>
        )}

        {/* CATEGORY & STATUS-WISE JOB TAB FILTER */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-lg font-black text-[#0F172A] tracking-tight">Manage Job Orders</h2>
              <p className="text-xs text-slate-500 font-medium">Categorized view of your service requests & active jobs</p>
            </div>

            {/* Categorized Tab Bar */}
            <div className="flex overflow-x-auto sm:flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200/80 w-full sm:w-auto snap-x [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              <button
                onClick={() => setJobTabFilter('active')}
                className={`flex-none px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 snap-center ${
                  jobTabFilter === 'active' 
                    ? 'bg-[#2563EB] text-white shadow-xs' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Zap size={14} /> Active Jobs ({activeJobs.length})
              </button>

              <button
                onClick={() => setJobTabFilter('pending')}
                className={`flex-none px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 snap-center ${
                  jobTabFilter === 'pending' 
                    ? 'bg-amber-500 text-white shadow-xs' 
                    : 'text-slate-600 hover:text-amber-600'
                }`}
              >
                <Bell size={14} /> New Requests ({pendingBookings.length})
              </button>

              <button
                onClick={() => setJobTabFilter('completed')}
                className={`flex-none px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 snap-center ${
                  jobTabFilter === 'completed' 
                    ? 'bg-emerald-600 text-white shadow-xs' 
                    : 'text-slate-600 hover:text-emerald-600'
                }`}
              >
                <CheckCircle2 size={14} /> Completed ({completedJobs.length})
              </button>

              <button
                onClick={() => setJobTabFilter('all')}
                className={`flex-none px-4 py-1.5 rounded-lg text-xs font-extrabold transition-all snap-center ${
                  jobTabFilter === 'all' 
                    ? 'bg-slate-900 text-white shadow-xs' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All ({bookings.length})
              </button>
            </div>
          </div>

          {/* JOB ORDERS DISPLAY GRID */}
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <div key={i} className="h-28 bg-slate-50 rounded-xl border border-slate-200 animate-pulse"></div>)}
            </div>
          ) : displayedJobs.length === 0 ? (
            <div className="bg-slate-50 border border-slate-200/70 rounded-2xl p-8 text-center max-w-sm mx-auto my-6">
              <Briefcase size={36} className="text-slate-300 mx-auto mb-2" />
              <h3 className="text-sm font-extrabold text-slate-900 mb-1">
                {jobTabFilter === 'pending' ? 'No New Job Requests' : jobTabFilter === 'active' ? 'No Active Jobs Right Now' : 'No Completed Jobs Yet'}
              </h3>
              <p className="text-xs text-slate-500 font-medium">New customer booking requests will automatically trigger an audio chime here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {displayedJobs.map(job => {
                const isPending = job.status === 'pending';
                const isActive = ['accepted', 'in_progress'].includes(job.status);
                const isCompleted = job.status === 'completed';

                return (
                  <div 
                    key={job._id} 
                    className={`bg-white border rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                      isPending ? 'border-amber-300 bg-amber-50/20' : isActive ? 'border-blue-200 bg-blue-50/10' : 'border-slate-200'
                    }`}
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-extrabold text-slate-900">{job.service?.name || 'Service Job'}</h3>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          isPending ? 'bg-amber-100 text-amber-800 animate-pulse' :
                          job.status === 'accepted' ? 'bg-blue-100 text-blue-800' :
                          job.status === 'in_progress' ? 'bg-amber-100 text-amber-800 animate-pulse' :
                          isCompleted ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {job.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-medium text-slate-600 pt-1">
                        <p className="flex items-center gap-1.5">
                          <User size={14} className="text-[#2563EB] shrink-0" />
                          <span className="font-bold text-slate-800">{job.user?.name || 'Customer'} (+91 {job.user?.phone || job.contactPhone})</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <MapPin size={14} className="text-[#2563EB] shrink-0" />
                          <span className="font-bold text-slate-800 truncate">{job.address?.street}, {job.address?.city}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col md:items-end gap-2.5 w-full md:w-auto shrink-0 border-t md:border-t-0 border-slate-100 pt-3 md:pt-0">
                      <div className="flex items-center justify-between md:justify-end gap-3 w-full md:w-auto">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Price</span>
                        <p className="text-xl font-black text-slate-900">₹{job.price}</p>
                      </div>

                      <div className="flex flex-wrap gap-2 w-full md:w-auto">
                        {/* Pending Request Action Buttons */}
                        {isPending && (
                          <>
                            <button 
                              onClick={() => handleReject(job._id)}
                              disabled={actionLoading}
                              className="flex-1 md:flex-none px-4 py-2 rounded-xl border border-slate-200 hover:bg-rose-50 hover:text-rose-600 font-bold text-xs text-slate-600 transition-colors"
                            >
                              Decline
                            </button>
                            <button 
                              onClick={() => handleAccept(job._id)}
                              disabled={actionLoading}
                              className="flex-1 md:flex-none px-5 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:from-[#1D4ED8] hover:to-[#1E40AF] text-white font-extrabold text-xs shadow-sm transition-all"
                            >
                              Accept Order
                            </button>
                          </>
                        )}

                        {/* Chat Button */}
                        {isActive && (
                          <button 
                            onClick={() => openChatModal(job)}
                            className="flex-1 md:flex-none px-4 py-2 bg-[#EFF6FF] text-[#2563EB] hover:bg-blue-100 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 border border-blue-200/60"
                          >
                            <MessageSquare size={14} /> Chat
                          </button>
                        )}

                        {/* Start Job Button (Requires OTP) */}
                        {job.status === 'accepted' && (
                          <button 
                            onClick={() => handleGenerateOtp(job, 'start')}
                            disabled={actionLoading}
                            className="flex-1 md:flex-none px-4 py-2 bg-[#2563EB] hover:bg-blue-600 text-white rounded-xl text-xs font-extrabold transition-all shadow-xs flex items-center justify-center gap-1.5"
                          >
                            <KeyRound size={14} /> Start Job (Enter OTP)
                          </button>
                        )}

                        {/* Complete Job Button (Requires OTP) */}
                        {job.status === 'in_progress' && (
                          <button 
                            onClick={() => handleGenerateOtp(job, 'complete')}
                            disabled={actionLoading}
                            className="flex-1 md:flex-none px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold transition-all shadow-xs flex items-center justify-center gap-1.5"
                          >
                            <CheckCircle2 size={14} /> Complete Job (Enter OTP)
                          </button>
                        )}

                        {/* Cash Paid Toggle */}
                        {job.paymentMethod === 'cash' && job.paymentStatus !== 'paid' && isCompleted && (
                          <button 
                            onClick={() => handleMarkPaid(job._id)}
                            disabled={actionLoading}
                            className="flex-1 md:flex-none px-4 py-2 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-xl text-xs font-bold transition-colors border border-amber-200"
                          >
                            Mark Cash Received
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </main>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {confirmModal.show && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 max-w-sm w-full text-center shadow-2xl border border-slate-100"
            >
              <div className="w-12 h-12 bg-blue-50 text-[#2563EB] rounded-2xl flex items-center justify-center mx-auto mb-3">
                <AlertCircle size={24} />
              </div>
              <h3 className="text-lg font-black text-slate-900 mb-1">{confirmModal.title}</h3>
              <p className="text-xs text-slate-500 font-medium mb-5">{confirmModal.message}</p>
              <div className="flex gap-2.5">
                <button 
                  onClick={() => setConfirmModal({ show: false })}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmModal.onConfirm}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white font-bold text-xs shadow-sm transition-all"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* In-Screen OTP Input Modal */}
      <AnimatePresence>
        {showOtpModal && otpBooking && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl relative border border-slate-100"
            >
              <button 
                onClick={() => setShowOtpModal(false)}
                className="absolute top-5 right-5 text-slate-400 hover:text-slate-900 p-2 rounded-full hover:bg-slate-100 transition-colors"
              >
                <X size={18} />
              </button>

              <div className="w-12 h-12 bg-gradient-to-br from-[#2563EB] to-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-md mb-3">
                <KeyRound size={24} />
              </div>

              <h3 className="text-xl font-black text-slate-900 mb-1">
                Enter {otpType === 'start' ? 'Job Start' : 'Completion'} OTP
              </h3>
              <p className="text-slate-500 text-xs font-medium mb-5">
                Ask customer for the 6-digit OTP displayed on their screen to {otpType === 'start' ? 'begin work' : 'complete work'}.
              </p>

              {otpModalError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-600 p-3 rounded-xl text-xs font-bold mb-4 flex items-center gap-2">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{otpModalError}</span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">6-Digit Verification OTP</label>
                  <input 
                    type="text" 
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit OTP"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-center text-xl font-mono font-black tracking-[0.4em] text-slate-900 outline-none focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10 focus:bg-white transition-all"
                    autoFocus
                  />
                </div>

                <div className="flex gap-2.5 pt-1">
                  <button 
                    onClick={() => setShowOtpModal(false)}
                    className="flex-1 py-3 border border-slate-200 rounded-xl font-bold text-xs text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleVerifyOtp}
                    disabled={actionLoading || otpInput.length !== 6}
                    className="flex-1 py-3 bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:from-[#1D4ED8] hover:to-[#1E40AF] text-white font-extrabold rounded-xl text-xs shadow-sm transition-all disabled:opacity-50"
                  >
                    {actionLoading ? 'Verifying...' : 'Verify OTP'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* High Alert Incoming Booking Request Overlay Modal */}
      <AnimatePresence>
        {highAlertBooking && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[99999] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.85, opacity: 0, y: 20 }} 
              animate={{ scale: 1, opacity: 1, y: 0 }} 
              exit={{ scale: 0.85, opacity: 0, y: 20 }}
              className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative border-4 border-amber-500 shadow-[0_0_50px_rgba(245,158,11,0.4)]"
            >
              <button 
                onClick={() => setHighAlertBooking(null)}
                className="absolute top-5 right-5 text-slate-400 hover:text-slate-900 p-2 rounded-full hover:bg-slate-100 transition-colors"
              >
                <X size={20} />
              </button>

              <div className="flex items-center gap-3 mb-6 bg-gradient-to-r from-amber-500 to-amber-600 text-white p-3.5 rounded-2xl shadow-md animate-pulse">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  <Bell size={24} className="text-white animate-bounce" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full text-white">⚡ URGENT ACTION REQUIRED</span>
                  <h3 className="text-lg font-black text-white leading-tight mt-0.5">NEW JOB REQUEST RECEIVED!</h3>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">Service Requested</span>
                    <h4 className="text-xl font-black text-slate-900 mt-1.5">{highAlertBooking.service?.name || 'Service Job'}</h4>
                    <p className="text-xs font-bold text-slate-500 mt-0.5">Customer: {highAlertBooking.user?.name || 'Customer'}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Price</span>
                    <span className="text-2xl font-black text-slate-900">₹{highAlertBooking.price}</span>
                  </div>
                </div>

                <div className="space-y-2 text-xs font-semibold text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <p className="flex items-center gap-2">
                    <MapPin size={16} className="text-[#2563EB] shrink-0" />
                    <span><strong className="text-slate-900">Location:</strong> {highAlertBooking.address?.street}, {highAlertBooking.address?.city}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Briefcase size={16} className="text-[#2563EB] shrink-0" />
                    <span><strong className="text-slate-900">Payment:</strong> {highAlertBooking.paymentMethod === 'cash' ? 'Cash on Service' : 'Paid Online'}</span>
                  </p>
                </div>

                <div className="flex gap-3 pt-3">
                  <button 
                    onClick={() => {
                      const bId = highAlertBooking._id;
                      setHighAlertBooking(null);
                      handleReject(bId);
                    }}
                    disabled={actionLoading}
                    className="flex-1 py-3.5 rounded-xl border border-slate-300 hover:bg-rose-50 hover:text-rose-600 font-extrabold text-xs text-slate-700 transition-colors"
                  >
                    Decline Order
                  </button>
                  <button 
                    onClick={() => {
                      const bId = highAlertBooking._id;
                      setHighAlertBooking(null);
                      handleAccept(bId);
                    }}
                    disabled={actionLoading}
                    className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-black text-xs shadow-lg shadow-[#2563EB]/30 transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 size={16} /> Accept Order Now
                  </button>
                </div>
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
          onClose={closeChatModal}
        />
      )}

    </div>
  );
};

export default Dashboard;
