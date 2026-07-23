import React from 'react';
import { motion } from 'framer-motion';
import { 
  Sparkles, 
  Wrench, 
  Zap, 
  Paintbrush, 
  Hammer, 
  Trees, 
  Wind, 
  Scissors, 
  Grid 
} from 'lucide-react';

const categoryMeta = {
  "clean": {
    bg: "bg-[#FEF9C3]",
    color: "text-[#854D0E]",
    icon: Sparkles,
    desc: "Regular Upkeep, Deep Cleaning, And Sanitizing Services To Keep Your Home Spotless."
  },
  "sanitiz": {
    bg: "bg-[#FEF9C3]",
    color: "text-[#854D0E]",
    icon: Sparkles,
    desc: "Regular Upkeep, Deep Cleaning, And Sanitizing Services To Keep Your Home Spotless."
  },
  "plumb": {
    bg: "bg-[#FCE7F3]",
    color: "text-[#9D174D]",
    icon: Wrench,
    desc: "Fast Leak Fixes, Pipe Installations, And Bathroom Repairs By Certified Experts."
  },
  "electric": {
    bg: "bg-[#E0F2FE]",
    color: "text-[#0369A1]",
    icon: Zap,
    desc: "Wiring, Fixture Installation, And Appliance Setup To Keep Your Home Powered Safely."
  },
  "light": {
    bg: "bg-[#E0F2FE]",
    color: "text-[#0369A1]",
    icon: Zap,
    desc: "Wiring, Fixture Installation, And Appliance Setup To Keep Your Home Powered Safely."
  },
  "paint": {
    bg: "bg-[#FFEDD5]",
    color: "text-[#C2410C]",
    icon: Paintbrush,
    desc: "Transform Your Space With Professional Interior And Exterior Painting Solutions."
  },
  "renovat": {
    bg: "bg-[#FFEDD5]",
    color: "text-[#C2410C]",
    icon: Paintbrush,
    desc: "Transform Your Space With Professional Interior And Exterior Painting Solutions."
  },
  "handyman": {
    bg: "bg-[#CCFBF1]",
    color: "text-[#0F766E]",
    icon: Hammer,
    desc: "Small Repairs, Furniture Assembly, And Odd Jobs — Done Quickly And Reliably."
  },
  "garden": {
    bg: "bg-[#DCFCE7]",
    color: "text-[#15803D]",
    icon: Trees,
    desc: "Lawn Care, Garden Maintenance, And Landscape Design For A Beautiful Outdoor."
  },
  "landscape": {
    bg: "bg-[#DCFCE7]",
    color: "text-[#15803D]",
    icon: Trees,
    desc: "Lawn Care, Garden Maintenance, And Landscape Design For A Beautiful Outdoor."
  },
  "ac": {
    bg: "bg-[#F3E8FF]",
    color: "text-[#7E22CE]",
    icon: Wind,
    desc: "Complete Inspection, AC Servicing, And Major Appliance Fixes At Home."
  },
  "appliance": {
    bg: "bg-[#F3E8FF]",
    color: "text-[#7E22CE]",
    icon: Wind,
    desc: "Complete Inspection, AC Servicing, And Major Appliance Fixes At Home."
  },
  "salon": {
    bg: "bg-[#FCE7F3]",
    color: "text-[#BE185D]",
    icon: Scissors,
    desc: "Professional Haircut, Grooming, And Salon Treatments Right In Your Home."
  }
};

const CategoryCard = ({ category, onClick, isAllServices }) => {
  if (isAllServices) {
    return (
      <motion.div
        whileHover={{ y: -10, scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        onClick={onClick}
        className="group cursor-pointer bg-white rounded-[28px] p-6 border border-slate-100/90 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_20px_40px_rgba(37,99,235,0.12)] hover:border-[#2563EB]/40 transition-all duration-300 flex flex-col items-center justify-between text-center h-[300px] w-full"
      >
        <div className="w-14 h-14 rounded-full bg-[#EEF2FF] text-[#2563EB] flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-115 group-hover:rotate-6 shadow-sm">
          <Grid size={24} />
        </div>
        
        <div className="flex-1 flex flex-col justify-center">
          <h3 className="font-extrabold text-[#0F172A] text-lg md:text-xl mb-2 group-hover:text-[#2563EB] transition-colors">
            All Services
          </h3>
          <p className="text-slate-500 text-xs leading-relaxed font-medium px-2">
            Explore Our Full Catalog Of 50+ Trusted Home & Beauty Services.
          </p>
        </div>

        <button className="w-full py-3 mt-4 rounded-full bg-[#2563EB] text-white font-bold text-xs md:text-sm group-hover:bg-[#1D4ED8] transition-all duration-300 shadow-md shadow-blue-500/20 group-hover:shadow-lg group-hover:shadow-blue-500/30">
          Explore All
        </button>
      </motion.div>
    );
  }

  // Helper to match category to metadata
  const getMeta = (name) => {
    if (!name) return categoryMeta["clean"];
    const lower = name.toLowerCase();
    for (const key in categoryMeta) {
      if (lower.includes(key)) return categoryMeta[key];
    }
    return categoryMeta["clean"];
  };

  const meta = getMeta(category ? category.name : '');
  const IconComponent = meta.icon;

  return (
    <motion.div
      whileHover={{ y: -10, scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      onClick={onClick}
      className="group cursor-pointer bg-white rounded-[28px] p-6 border border-slate-100/90 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_20px_40px_rgba(37,99,235,0.12)] hover:border-[#2563EB]/40 transition-all duration-300 flex flex-col items-center justify-between text-center h-[300px] w-full"
    >
      {/* Icon Circle */}
      <div className={`w-14 h-14 rounded-full ${meta.bg} ${meta.color} flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-115 group-hover:rotate-6 shadow-sm`}>
        {category && (category.image || category.icon) && typeof (category.image || category.icon) === 'string' && ((category.image || category.icon).startsWith('http') || (category.image || category.icon).startsWith('/')) ? (
          <img src={category.image || category.icon} alt={category.name} className="w-8 h-8 object-contain" />
        ) : (
          <IconComponent size={24} />
        )}
      </div>

      {/* Typography */}
      <div className="flex-1 flex flex-col justify-center">
        <h3 className="font-extrabold text-[#0F172A] text-lg md:text-xl mb-2 group-hover:text-[#2563EB] transition-colors">
          {category.name}
        </h3>
        <p className="text-slate-500 text-xs leading-relaxed font-medium px-1 line-clamp-3">
          {category.description || meta.desc}
        </p>
      </div>

      {/* Button */}
      <button 
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (onClick) onClick();
        }}
        className="w-full py-3 mt-4 rounded-full bg-[#F8FAFC] group-hover:bg-[#0F172A] text-slate-800 group-hover:text-white font-bold text-xs md:text-sm transition-all duration-300 border border-slate-100 shadow-sm group-hover:shadow-md"
      >
        Get Started
      </button>
    </motion.div>
  );
};

export default CategoryCard;
