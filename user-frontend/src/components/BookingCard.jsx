import React from 'react';
import { Calendar, MapPin, Wrench, ShieldCheck, CheckCircle2, MessageSquare, Clock, XCircle, ChevronRight } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { motion } from 'framer-motion';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const vendorIcon = L.divIcon({
  className: 'custom-vendor-marker',
  html: `<div style="background-color: #2563EB; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 6px rgba(37,99,235,0.4);"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10]
});

const BookingCard = ({ booking, onCancelClick, onReviewClick, onPayNowClick, isPaying, onChatClick, liveVendorLocation }) => {
  const formatDate = (dateString) => {
    const options = { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  const getStatusInfo = (status) => {
    switch (status) {
      case 'pending': return { label: 'Pending Confirmation', color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-500', icon: Clock, step: 1, borderColor: 'border-l-blue-500' };
      case 'accepted': return { label: 'Partner Assigned', color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-500', icon: ShieldCheck, step: 2, borderColor: 'border-l-emerald-500' };
      case 'in_progress': return { label: 'Service In Progress', color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-500', icon: Wrench, step: 3, pulse: true, borderColor: 'border-l-amber-500' };
      case 'completed': return { label: 'Completed', color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-500', icon: CheckCircle2, step: 4, borderColor: 'border-l-emerald-500' };
      case 'cancelled': 
      case 'rejected': return { label: status === 'cancelled' ? 'Cancelled' : 'Declined', color: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-500', icon: XCircle, step: 0, borderColor: 'border-l-rose-500' };
      default: return { label: 'Unknown', color: 'text-slate-600', bg: 'bg-slate-50', border: 'border-slate-500', icon: Clock, step: 0, borderColor: 'border-l-slate-300' };
    }
  };

  const statusInfo = getStatusInfo(booking.status);
  const StatusIcon = statusInfo.icon;
  const isOngoing = ['pending', 'accepted', 'in_progress'].includes(booking.status);
  const shortId = `#BK-${booking._id.slice(-4).toUpperCase()}`;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white border-y border-r border-l-4 border-slate-200 rounded-2xl ${statusInfo.borderColor} p-4 sm:p-5 shadow-xs hover:shadow-md transition-all duration-200`}
    >
      {/* Header */}
      <div className="flex justify-between items-start gap-3 pb-3 mb-3 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-base font-extrabold text-slate-900 leading-snug">{booking.service?.name || 'Home Service'}</h3>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold flex items-center gap-1 ${statusInfo.bg} ${statusInfo.color}`}>
              <StatusIcon size={10} className={statusInfo.pulse ? 'animate-pulse' : ''} /> {statusInfo.label}
            </span>
          </div>
          <p className="text-[11px] font-medium text-slate-500">ID: <span className="font-bold text-slate-700">{shortId}</span></p>
        </div>
        
        <div className="text-right bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100 shrink-0">
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Amount</p>
          <p className="text-lg font-black text-slate-900">₹{booking.price}</p>
        </div>
      </div>

      {/* Grid Specs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 mb-4 text-xs font-medium text-slate-600 bg-slate-50/70 p-3 rounded-xl border border-slate-100">
        <div className="flex items-center gap-2">
          <Calendar size={14} className="text-[#2563EB] shrink-0" />
          <span className="truncate text-slate-800 font-bold">{formatDate(booking.scheduledDateTime)}</span>
        </div>

        <div className="flex items-center gap-2">
          <MapPin size={14} className="text-[#2563EB] shrink-0" />
          <span className="truncate text-slate-800 font-bold">{booking.address?.street}, {booking.address?.city}</span>
        </div>

        <div className="flex items-center gap-2">
          <ShieldCheck size={14} className="text-[#2563EB] shrink-0" />
          <span className="truncate text-slate-800 font-bold">{booking.vendor?.name || 'Assigned Pro'}</span>
        </div>

        <div className="flex items-center gap-2">
          <CreditCardIcon size={14} className="text-[#2563EB] shrink-0" />
          <span className="text-slate-800 font-bold">
            {booking.paymentMethod === 'cash' ? 'Cash' : 'Online'} ({booking.paymentStatus || 'PENDING'})
          </span>
        </div>
      </div>

      {/* Progress Stepper & OTP */}
      {(booking.status !== 'cancelled' && booking.status !== 'rejected') && (
        <div className="bg-slate-50 rounded-xl p-3 mb-4 border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
          
          <div className="flex-1 w-full relative px-2">
            <div className="absolute top-2.5 left-4 right-4 h-1 bg-slate-200 rounded-full z-0"></div>
            <div 
              className="absolute top-2.5 left-4 h-1 bg-[#2563EB] rounded-full z-0 transition-all duration-500 ease-in-out"
              style={{ width: statusInfo.step === 1 ? '15%' : statusInfo.step === 2 ? '50%' : statusInfo.step === 3 ? '85%' : '100%', maxWidth: 'calc(100% - 2rem)' }}
            ></div>
            
            <div className="flex justify-between relative z-10">
              {['Pending', 'Assigned', 'Started', 'Done'].map((stepLabel, idx) => {
                const stepNum = idx + 1;
                const isActive = statusInfo.step >= stepNum;
                return (
                  <div key={stepNum} className="flex flex-col items-center gap-1">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors ${
                      isActive ? 'bg-[#2563EB] text-white' : 'bg-white text-slate-400 border border-slate-200'
                    }`}>
                      {statusInfo.step > stepNum ? <CheckCircle2 size={10} /> : stepNum}
                    </div>
                    <span className={`text-[9px] font-bold ${isActive ? 'text-slate-800' : 'text-slate-400'}`}>{stepLabel}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {booking.currentOtp && (
            <div className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 flex items-center gap-2 shrink-0">
              <span className="text-[10px] text-slate-500 font-extrabold uppercase">{booking.currentOtpType === 'start' ? 'Start' : 'Done'} OTP:</span>
              <span className="font-mono font-black text-sm text-[#2563EB] tracking-wider">{booking.currentOtp}</span>
            </div>
          )}
        </div>
      )}

      {/* Live Map Preview */}
      {booking.status === 'in_progress' && booking.bookingLocation && booking.bookingLocation.coordinates && (
        <div className="w-full mb-4 h-36 rounded-xl overflow-hidden border border-slate-200 relative z-0">
          <MapContainer 
            center={{ lat: booking.bookingLocation.coordinates[1], lng: booking.bookingLocation.coordinates[0] }} 
            zoom={14} 
            style={{ height: '100%', width: '100%' }}
            zoomControl={false}
          >
            <TileLayer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />
            <Marker position={{ lat: booking.bookingLocation.coordinates[1], lng: booking.bookingLocation.coordinates[0] }} icon={DefaultIcon} />
            {liveVendorLocation && <Marker position={liveVendorLocation} icon={vendorIcon} />}
          </MapContainer>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2 pt-1">
        {booking.paymentMethod === 'online' && booking.paymentStatus !== 'paid' && !['cancelled', 'rejected'].includes(booking.status) && onPayNowClick && (
          <button 
            onClick={() => onPayNowClick(booking)}
            disabled={isPaying}
            className="flex-1 md:flex-none bg-[#2563EB] hover:bg-blue-600 text-white font-extrabold px-4 py-2 rounded-xl text-xs transition-all shadow-xs flex items-center justify-center gap-1.5"
          >
            {isPaying ? 'Processing...' : 'Pay Online'}
          </button>
        )}

        {!['completed', 'cancelled', 'rejected'].includes(booking.status) && onChatClick && (
          <button 
            onClick={() => onChatClick(booking)}
            className="flex-1 md:flex-none bg-[#EFF6FF] hover:bg-blue-100 text-[#2563EB] font-bold px-4 py-2 rounded-xl text-xs transition-all border border-blue-200/50 flex items-center justify-center gap-1.5"
          >
            <MessageSquare size={14} /> Chat
          </button>
        )}

        {booking.status === 'completed' && (
          <button 
            onClick={() => onReviewClick(booking._id)}
            className="flex-1 md:flex-none bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2 rounded-xl text-xs transition-all"
          >
            Rate Experience
          </button>
        )}

        {isOngoing && (
          <button 
            onClick={() => onCancelClick(booking._id)}
            className="flex-1 md:flex-none bg-white border border-slate-200 hover:border-rose-200 hover:bg-rose-50 text-slate-600 hover:text-rose-600 font-bold px-4 py-2 rounded-xl text-xs transition-all"
          >
            Cancel
          </button>
        )}
      </div>

    </motion.div>
  );
};

const CreditCardIcon = ({ size, className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="20" height="14" x="2" y="5" rx="2" />
    <line x1="2" x2="22" y1="10" y2="10" />
  </svg>
);

export default BookingCard;
