import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchVendorBookings } from '../services/api';
import { updateVendorProfile } from '../services/api';
import { User, Mail, Phone, MapPin, Star, DollarSign, ShieldCheck, ChevronLeft, LogOut, ToggleLeft, ToggleRight, Edit3 } from 'lucide-react';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer, tapShrink } from '../utils/animations';

const Profile = () => {
  const { vendor, updateProfile, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [earnings, setEarnings] = useState(0);
  const [completedBookings, setCompletedBookings] = useState([]);
  
  const [isLive, setIsLive] = useState(false);
  const [updatingAvailability, setUpdatingAvailability] = useState(false);

  const [radiusKm, setRadiusKm] = useState(10);
  const [isEditingRadius, setIsEditingRadius] = useState(false);
  const [updatingRadius, setUpdatingRadius] = useState(false);

  const [isEditingPublicInfo, setIsEditingPublicInfo] = useState(false);
  const [description, setDescription] = useState('');
  const [experience, setExperience] = useState('');
  const [updatingPublicInfo, setUpdatingPublicInfo] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (vendor) {
      setIsLive(vendor.availability?.isAvailable || false);
      if (vendor.serviceRadiusKm) setRadiusKm(vendor.serviceRadiusKm);
      setDescription(vendor.description || '');
      setExperience(vendor.experience || '');
      loadDashboardStats();
      loadReviewsReceived();
    }
  }, [vendor, isAuthenticated]);

  const loadDashboardStats = async () => {
    try {
      const res = await fetchVendorBookings();
      if (res.success) {
        const completed = res.data.filter(b => b.status === 'completed');
        setCompletedBookings(completed);
        const sum = completed.reduce((total, b) => total + (b.price || 0), 0);
        setEarnings(sum);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadReviewsReceived = async () => {
    setLoadingReviews(true);
    try {
      const token = localStorage.getItem('doit_vendor_token');
      const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const res = await fetch(`${baseURL}/reviews/vendor`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success) {
        setReviews(data.data);
      }
    } catch (err) {
      console.error('Failed to load reviews:', err);
    } finally {
      setLoadingReviews(false);
    }
  };

  const handleToggleAvailability = async () => {
    setUpdatingAvailability(true);
    const nextState = !isLive;
    const res = await updateProfile({ isAvailable: nextState });
    setUpdatingAvailability(false);
    if (res.success) {
      setIsLive(nextState);
    } else {
      alert(res.message || 'Failed to update availability.');
    }
  };

  const handleUpdateRadius = async () => {
    setUpdatingRadius(true);
    const res = await updateProfile({ serviceRadiusKm: radiusKm });
    setUpdatingRadius(false);
    if (res.success) {
    if (res.success) {
      setIsEditingRadius(false);
    } else {
      alert(res.message || 'Failed to update radius.');
    }
  };

  const handleUpdatePublicInfo = async () => {
    setUpdatingPublicInfo(true);
    const res = await updateVendorProfile({ description, experience });
    setUpdatingPublicInfo(false);
    if (res.success) {
      setIsEditingPublicInfo(false);
      updateProfile(res.data); // Update context
    } else {
      alert(res.message || 'Failed to update public info.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFBFC] flex flex-col font-sans">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-[#E2E8F0] shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <span className="font-black text-xl tracking-tight text-[#0F172A] cursor-pointer flex items-center gap-1.5" onClick={() => navigate('/')}>
            Do It <span className="bg-[#2563EB] text-white px-2 py-0.5 rounded-lg text-sm">Partner</span>
          </span>

          <div className="flex items-center gap-6 text-sm font-semibold text-[#64748B]">
            <button onClick={() => navigate('/')} className="hover:text-[#0F172A] transition-colors cursor-pointer">Dashboard</button>
            <button onClick={() => navigate('/services')} className="hover:text-[#0F172A] transition-colors cursor-pointer">Services Config</button>
            <button onClick={logout} className="text-[#E11D48] hover:text-[#BE123C] transition-colors flex items-center gap-1.5 cursor-pointer">
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-10">
        <button 
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 text-sm font-bold text-[#64748B] hover:text-[#0F172A] mb-8 cursor-pointer transition-colors"
        >
          <ChevronLeft size={18} /> Back to Dashboard
        </button>

        <motion.div variants={staggerContainer} initial="hidden" animate="visible">
          <motion.h1 variants={fadeInUp} className="text-3xl lg:text-4xl font-black text-[#0F172A] leading-tight mb-8">Partner Profile</motion.h1>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            <motion.div variants={fadeInUp} className="lg:col-span-4 space-y-6">
              {/* Profile Card */}
              <div className="bg-white border border-[#E2E8F0] p-8 rounded-[24px] shadow-sm text-center relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-[#EFF6FF] to-transparent"></div>
                <div className="relative z-10">
                  <div className="w-24 h-24 rounded-full bg-white border-4 border-white shadow-md flex items-center justify-center text-[#2563EB] mx-auto mb-4 bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE]">
                    <User size={40} />
                  </div>
                  
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <h3 className="font-black text-xl text-[#0F172A]">{vendor?.name}</h3>
                    {vendor?.kycStatus === 'approved' && (
                      <ShieldCheck size={20} className="text-[#059669]" />
                    )}
                  </div>
                  <p className="text-sm text-[#64748B] font-medium">Do It Partner</p>

                  <div className="border-t border-[#E2E8F0] mt-8 pt-6 space-y-4 text-left text-sm font-medium text-[#64748B]">
                    <div className="flex items-center gap-3">
                      <Mail size={16} className="text-[#94A3B8]" />
                      <span>{vendor?.email}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone size={16} className="text-[#94A3B8]" />
                      <span>+91 {vendor?.phone}</span>
                    </div>
                    {vendor?.location?.coordinates && (
                      <div className="flex items-start gap-3">
                        <MapPin size={16} className="text-[#94A3B8] shrink-0 mt-0.5" />
                        <span className="leading-relaxed">
                          [{vendor.location.coordinates[0].toFixed(4)}, {vendor.location.coordinates[1].toFixed(4)}]
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Public Details */}
              <div className="bg-white border border-[#E2E8F0] p-6 rounded-[24px] shadow-sm space-y-4">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Public Details</h4>
                  {!isEditingPublicInfo && (
                    <button onClick={() => setIsEditingPublicInfo(true)} className="text-xs text-[#2563EB] font-bold flex items-center gap-1 cursor-pointer">
                      <Edit3 size={12} /> Edit
                    </button>
                  )}
                </div>
                
                {!isEditingPublicInfo ? (
                  <div className="space-y-4">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#94A3B8] block mb-1">About Me</span>
                      <p className="text-sm text-[#0F172A] font-medium leading-relaxed bg-[#FAFBFC] p-3 rounded-xl border border-[#E2E8F0]">
                        {vendor?.description || <span className="text-slate-400 italic">No description provided. Add one to attract more customers.</span>}
                      </p>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#94A3B8] block mb-1">Experience</span>
                      <p className="text-sm text-[#0F172A] font-bold">
                        {vendor?.experience || <span className="text-slate-400 italic font-medium">Not specified</span>}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 bg-[#FAFBFC] p-4 rounded-xl border border-[#E2E8F0]">
                    <div>
                      <label className="text-xs font-bold text-[#0F172A] block mb-1.5">About Me</label>
                      <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Tell customers about your expertise..."
                        rows={3}
                        className="w-full px-3 py-2 text-sm rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] resize-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#0F172A] block mb-1.5">Experience</label>
                      <input
                        type="text"
                        value={experience}
                        onChange={(e) => setExperience(e.target.value)}
                        placeholder="e.g. 5 Years"
                        className="w-full px-3 py-2 text-sm rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                      />
                    </div>
                    <div className="flex gap-3 pt-2">
                      <button onClick={() => { setIsEditingPublicInfo(false); setDescription(vendor?.description || ''); setExperience(vendor?.experience || ''); }} className="flex-1 text-sm text-[#64748B] font-bold cursor-pointer py-2 border border-[#E2E8F0] rounded-xl hover:bg-slate-50 transition-colors">
                        Cancel
                      </button>
                      <button onClick={handleUpdatePublicInfo} disabled={updatingPublicInfo} className="flex-1 text-sm bg-[#2563EB] text-white py-2 rounded-xl font-bold cursor-pointer hover:bg-blue-700 transition-colors shadow-sm">
                        {updatingPublicInfo ? 'Saving...' : 'Save Details'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Service Settings */}
              <div className="bg-white border border-[#E2E8F0] p-6 rounded-[24px] shadow-sm space-y-4">
                <h4 className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Service Range</h4>
                
                <div className="bg-[#FAFBFC] p-4 rounded-xl border border-[#E2E8F0]">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-bold text-[#0F172A]">Radius (km)</span>
                    {!isEditingRadius ? (
                      <button onClick={() => setIsEditingRadius(true)} className="text-xs text-[#2563EB] font-bold cursor-pointer">
                        Edit
                      </button>
                    ) : (
                      <div className="flex gap-3">
                        <button onClick={() => { setIsEditingRadius(false); setRadiusKm(vendor?.serviceRadiusKm || 10); }} className="text-xs text-[#64748B] font-bold cursor-pointer">
                          Cancel
                        </button>
                        <button onClick={handleUpdateRadius} disabled={updatingRadius} className="text-xs bg-[#2563EB] text-white px-3 py-1 rounded-lg font-bold cursor-pointer">
                          {updatingRadius ? '...' : 'Save'}
                        </button>
                      </div>
                    )}
                  </div>
                  
                  {!isEditingRadius ? (
                    <p className="text-xl font-black text-[#2563EB]">{vendor?.serviceRadiusKm || 10} km</p>
                  ) : (
                    <div className="flex flex-col gap-2 mt-2">
                      <input 
                        type="range" min="5" max="25" step="1"
                        value={radiusKm}
                        onChange={(e) => setRadiusKm(e.target.value)}
                        className="w-full accent-[#2563EB] cursor-pointer"
                      />
                      <div className="flex justify-between text-xs text-[#94A3B8] font-bold mt-1">
                        <span>5km</span>
                        <span className="text-[#2563EB]">{radiusKm}km</span>
                        <span>25km</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Availability */}
              <div className="bg-white border border-[#E2E8F0] p-6 rounded-[24px] shadow-sm">
                <h4 className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider mb-4">Duty Status</h4>
                <div className={`flex justify-between items-center p-4 rounded-xl border transition-colors ${isLive ? 'bg-[#059669]/5 border-[#059669]/20' : 'bg-[#FAFBFC] border-[#E2E8F0]'}`}>
                  <div>
                    <span className="text-sm font-bold text-[#0F172A] block">Go Live</span>
                    <span className={`text-xs mt-1 block font-medium ${isLive ? 'text-[#059669]' : 'text-[#64748B]'}`}>
                      {isLive ? 'Accepting nearby jobs' : 'Currently Offline'}
                    </span>
                  </div>
                  <button onClick={handleToggleAvailability} disabled={updatingAvailability} className="cursor-pointer transition-transform active:scale-95 focus:outline-none">
                    {isLive ? <ToggleRight size={44} className="text-[#059669]" /> : <ToggleLeft size={44} className="text-[#94A3B8]" />}
                  </button>
                </div>
              </div>
            </motion.div>

            <motion.div variants={fadeInUp} className="lg:col-span-8 space-y-8">
              
              <div className="bg-white border border-[#E2E8F0] p-6 lg:p-8 rounded-[24px] shadow-sm">
                <h3 className="text-lg font-bold text-[#0F172A] mb-6 flex items-center gap-3 border-b border-[#E2E8F0] pb-4">
                  <div className="w-8 h-8 rounded-lg bg-[#059669]/10 text-[#059669] flex items-center justify-center">
                    <DollarSign size={18} />
                  </div>
                  Completed Job Payouts
                </h3>

                {completedBookings.length === 0 ? (
                  <div className="text-center py-12 bg-[#FAFBFC] rounded-xl border border-[#E2E8F0] border-dashed">
                    <p className="text-[#64748B] text-sm font-medium">No payouts yet. Complete jobs to start earning.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {completedBookings.map((b) => (
                      <div key={b._id} className="flex justify-between items-center bg-[#FAFBFC] px-5 py-4 rounded-xl border border-[#E2E8F0]">
                        <div>
                          <span className="font-bold text-sm text-[#0F172A] block">{b.service?.name}</span>
                          <span className="text-xs text-[#64748B] mt-1 block">Client: {b.user?.name}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-black text-[#059669] text-base block">+₹{b.price}</span>
                          <span className="text-[10px] text-[#94A3B8] font-bold uppercase tracking-wider block mt-1">Paid</span>
                        </div>
                      </div>
                    ))}
                    <div className="flex justify-between items-center font-black text-lg pt-4 border-t border-[#E2E8F0] mt-4">
                      <span className="text-[#0F172A]">Total Lifetime Payouts</span>
                      <span className="text-[#2563EB] text-2xl">₹{earnings}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-white border border-[#E2E8F0] p-6 lg:p-8 rounded-[24px] shadow-sm">
                <h3 className="text-lg font-bold text-[#0F172A] mb-6 flex items-center gap-3 border-b border-[#E2E8F0] pb-4">
                  <div className="w-8 h-8 rounded-lg bg-[#F59E0B]/10 text-[#F59E0B] flex items-center justify-center">
                    <Star size={18} className="fill-[#F59E0B]" />
                  </div>
                  Customer Reviews ({reviews.length})
                </h3>

                {loadingReviews ? (
                  <div className="flex justify-center items-center py-12">
                    <div className="w-8 h-8 border-3 border-[#2563EB] border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : reviews.length === 0 ? (
                  <div className="text-center py-12 bg-[#FAFBFC] rounded-xl border border-[#E2E8F0] border-dashed">
                    <p className="text-[#64748B] text-sm font-medium">No reviews received from customers yet.</p>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {reviews.map((r) => (
                      <div key={r._id} className="p-5 border border-[#E2E8F0] rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-center mb-3">
                          <span className="font-bold text-sm text-[#0F172A]">{r.user?.name || 'Customer'}</span>
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star key={star} size={14} className={star <= r.rating ? 'text-[#F59E0B] fill-[#F59E0B]' : 'text-[#E2E8F0]'} />
                            ))}
                          </div>
                        </div>
                        <p className="text-[#64748B] text-sm leading-relaxed">"{r.comment}"</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </motion.div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default Profile;
