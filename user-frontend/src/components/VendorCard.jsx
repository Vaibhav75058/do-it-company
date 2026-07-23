import React from 'react';
import { Star, MapPin, CheckCircle2, Clock, ShieldCheck, ChevronRight, Info } from 'lucide-react';
import { motion } from 'framer-motion';

const VendorCard = ({ vendor, serviceId, locationName, onBookClick, onDetailsClick }) => {
  // Find price for this specific service
  const servicePrice = vendor.services?.find(s => s.service === serviceId || s.service?._id === serviceId)?.price || 299;
  
  // Specialization pills
  const specializations = ["Verified Pro", "On-Time Guarantee", "Top Rated"];

  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className="bg-white border border-slate-200 rounded-[20px] p-5 shadow-sm hover:shadow-xl hover:border-[#2563EB]/40 transition-all duration-300 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 group"
    >
      
      <div className="flex items-start gap-5 flex-1">
        {/* Avatar Circle */}
        <div className="relative">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#EFF6FF] to-blue-50 border-2 border-white shadow-md flex items-center justify-center shrink-0 text-2xl font-black text-[#2563EB]">
            {vendor.name.charAt(0).toUpperCase()}
          </div>
          {vendor.kycStatus === 'approved' && (
            <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow-sm">
              <CheckCircle2 size={16} className="text-emerald-500 fill-emerald-100" />
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-bold text-lg text-slate-900 leading-tight">{vendor.name}</h3>
          </div>
          
          <div className="flex items-center gap-1.5 mt-1 text-sm text-slate-500 font-medium mb-3">
            <div className="flex items-center gap-1 bg-amber-50 px-1.5 py-0.5 rounded text-amber-700">
              <Star size={12} className="fill-amber-500 text-amber-500 shrink-0" />
              <span className="font-bold">{vendor.rating > 0 ? vendor.rating : '4.9'}</span>
            </div>
            <span className="text-xs">({vendor.ratingCount || 12})</span>
            <span className="text-slate-300 mx-1">•</span>
            <MapPin size={14} className="text-slate-400 shrink-0" />
            <span className="text-xs truncate max-w-[120px] sm:max-w-none">{locationName ? `Near ${locationName.split(',')[0]}` : 'Nearby Area'}</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {specializations.map((spec, i) => (
              <span key={i} className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
                {spec}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-4 pt-4 md:pt-0 border-t border-slate-100 md:border-none">
        <div className="flex flex-col items-start md:items-end w-full md:w-auto">
          <div className="flex items-center justify-between w-full md:w-auto md:justify-end mb-3 md:mb-1">
             <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5 ${vendor.availability?.isAvailable ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${vendor.availability?.isAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></span>
                {vendor.availability?.isAvailable ? 'Available Now' : 'Offline'}
              </span>
          </div>
          <div className="flex items-center md:items-end gap-2 md:flex-col md:gap-0">
             <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider mb-0.5">Starting at</p>
             <p className="text-2xl font-black text-slate-900">₹{servicePrice}</p>
          </div>
        </div>

        <div className="flex gap-2 w-full md:w-auto">
          <button 
            type="button"
            onClick={onDetailsClick}
            className="bg-slate-100 hover:bg-[#EFF6FF] text-slate-700 hover:text-[#2563EB] font-bold px-4 py-2.5 rounded-xl text-sm flex items-center justify-center gap-1.5 transition-all border border-slate-200 hover:border-blue-200 shrink-0"
          >
            <Info size={16} className="text-[#2563EB]" /> Details
          </button>
          <button 
            type="button"
            onClick={onBookClick}
            className="bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:from-[#1D4ED8] hover:to-[#1E40AF] text-white font-extrabold px-5 py-2.5 rounded-xl text-sm flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-md shadow-blue-500/20 shrink-0"
          >
            Book Now <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default VendorCard;
