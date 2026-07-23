import React from 'react';
import { motion } from 'framer-motion';

const BrandLoader = ({ fullScreen = false }) => {
  const containerClasses = fullScreen 
    ? "fixed inset-0 z-[9999] bg-gradient-to-br from-[#FDE8D9] via-[#F4F7FB] to-[#D5EAFA] flex flex-col items-center justify-center" 
    : "w-full h-64 flex flex-col items-center justify-center";

  return (
    <div className={containerClasses}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="flex flex-col items-center"
      >
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-4 mb-8">
          <motion.div 
            animate={{ 
              scale: [1, 1.06, 1],
              boxShadow: [
                "0px 8px 24px -4px rgba(37,99,235,0.2)",
                "0px 12px 32px 0px rgba(37,99,235,0.4)",
                "0px 8px 24px -4px rgba(37,99,235,0.2)"
              ]
            }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            className="w-16 h-16 flex items-center justify-center overflow-hidden rounded-2xl bg-[#0F172A] shadow-xl relative z-10 border border-white/20"
          >
            <img 
              src="/logo.png" 
              alt="Do It Company Logo" 
              className="w-full h-full object-contain p-2"
            />
          </motion.div>
          
          <span className="font-black font-heading text-4xl tracking-tight text-slate-900 flex flex-col leading-none">
            Do It
            <span className="text-[#2563EB] text-xl tracking-wide font-extrabold">Company</span>
          </span>
        </div>
        
        {/* Silky Smooth Progress Bar */}
        <div className="w-52 h-1.5 bg-slate-200/80 rounded-full overflow-hidden relative shadow-inner">
          <motion.div 
            animate={{ 
              x: ["-100%", "100%"]
            }}
            transition={{ 
              duration: 1.4, 
              repeat: Infinity, 
              ease: "easeInOut"
            }}
            className="h-full w-2/3 bg-gradient-to-r from-[#2563EB] via-blue-500 to-[#1D4ED8] rounded-full shadow-[0_0_12px_rgba(37,99,235,0.6)]"
          />
        </div>

        {/* Loading Tagline */}
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="mt-6 text-xs md:text-sm font-bold text-slate-500 tracking-widest uppercase"
        >
          Connecting Quality Services...
        </motion.p>
      </motion.div>
    </div>
  );
};

export default BrandLoader;
