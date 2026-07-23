import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, User, Mail, Phone, Lock, Sparkles, ArrowRight, ShieldCheck, Briefcase, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '../utils/animations';

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signup, error: authError } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setIsLoading(true);

    if (!name || !email || !phone || !password) {
      setLocalError('Please fill in all fields.');
      setIsLoading(false);
      return;
    }

    if (phone.length !== 10 || isNaN(phone)) {
      setLocalError('Phone number must be exactly 10 digits.');
      setIsLoading(false);
      return;
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      setIsLoading(false);
      return;
    }

    const res = await signup({ name, email, phone, password });
    setIsLoading(false);
    if (res.success) {
      navigate('/kyc');
    }
  };

  const displayError = localError || authError;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row font-sans">
      
      {/* DESKTOP LEFT PANEL */}
      <motion.div 
        className="hidden lg:flex w-1/2 bg-[#0F172A] p-12 flex-col justify-between relative overflow-hidden"
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-[20%] -right-[10%] w-[70%] h-[70%] rounded-full bg-gradient-to-br from-[#2563EB]/20 to-transparent blur-3xl" />
        </div>
        
        <div className="relative z-10">
          <div className="w-14 h-14 flex items-center justify-center overflow-hidden rounded-2xl bg-white/10 backdrop-blur-md mb-6 border border-white/10 p-2">
            <img src="/logo.png" alt="Do It Company Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-black text-white leading-tight">
            Become a Verified<br />
            Do It Partner.
          </h1>
          <p className="mt-6 text-[#94A3B8] text-lg max-w-md font-medium leading-relaxed">
            Get instant customer leads in your locality with 0% advance commission.
          </p>
        </div>

        <div className="relative z-10 space-y-4 max-w-md">
          {[
            "Guaranteed daily job assignments near you",
            "Weekly direct bank transfers & instant payouts",
            "Free partner protection & emergency support"
          ].map((text, i) => (
            <div key={i} className="flex items-center gap-3 text-sm font-medium text-slate-300">
              <CheckCircle2 size={18} className="text-[#2563EB] shrink-0" /> {text}
            </div>
          ))}
        </div>
      </motion.div>

      {/* MOBILE & DESKTOP FORM CONTAINER */}
      <div className="flex-1 flex flex-col justify-between lg:justify-center p-0 sm:p-8 lg:p-12 relative min-h-screen lg:min-h-0">
        
        {/* MOBILE TOP BANNER */}
        <div className="lg:hidden bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#2563EB] pt-12 pb-14 px-6 text-white relative overflow-hidden shrink-0">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 flex items-center justify-between mb-8">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 flex items-center justify-center overflow-hidden rounded-xl bg-white shadow-md p-1">
                <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" />
              </div>
              <span className="font-black text-xl tracking-tight text-white">
                Do It <span className="text-blue-400">Partner</span>
              </span>
            </div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-400/30 px-2.5 py-1 rounded-full flex items-center gap-1">
              <Briefcase size={12} /> Partner Onboarding
            </span>
          </div>

          <div className="relative z-10">
            <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">Register as Partner 🛠️</h2>
            <p className="text-blue-200 text-xs sm:text-sm font-medium mt-1">Start accepting nearby home service jobs today</p>
          </div>
        </div>

        {/* FORM CARD (App Sheet Style on Mobile) */}
        <div className="flex-1 flex flex-col justify-between -mt-6 lg:mt-0 bg-white rounded-t-[32px] lg:rounded-none px-6 pt-8 pb-8 sm:px-10 lg:p-0 shadow-2xl lg:shadow-none border-t border-slate-100 lg:border-none relative z-20">
          <motion.div 
            className="w-full max-w-md mx-auto"
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
          >
            {/* Desktop Header */}
            <motion.div variants={fadeInUp} className="hidden lg:block mb-8">
              <h2 className="text-3xl font-black font-heading text-slate-900 mb-2">Partner Registration</h2>
              <p className="text-slate-500 text-sm font-medium">Create your professional partner account</p>
            </motion.div>

            {displayError && (
              <motion.div variants={fadeInUp} className="bg-rose-50 border border-rose-200 text-rose-600 p-4 rounded-2xl flex gap-3 items-center text-xs sm:text-sm mb-6 font-semibold shadow-sm">
                <AlertCircle size={18} className="shrink-0 text-rose-500" />
                <span>{displayError}</span>
              </motion.div>
            )}

            <motion.form variants={fadeInUp} onSubmit={handleSubmit} className="space-y-4">
              
              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Full Name / Business Name</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <User size={18} />
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Vikram Singh"
                    className="w-full bg-slate-50/80 border border-slate-200 rounded-2xl pl-11 pr-4 py-3.5 sm:py-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] focus:bg-white transition-all text-sm font-semibold"
                    required
                  />
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Email Address</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <Mail size={18} />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="partner@doitcompany.com"
                    className="w-full bg-slate-50/80 border border-slate-200 rounded-2xl pl-11 pr-4 py-3.5 sm:py-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] focus:bg-white transition-all text-sm font-semibold"
                    required
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Phone Number</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <Phone size={18} />
                  </div>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="9876543210"
                    className="w-full bg-slate-50/80 border border-slate-200 rounded-2xl pl-11 pr-4 py-3.5 sm:py-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] focus:bg-white transition-all text-sm font-semibold"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Password</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <Lock size={18} />
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full bg-slate-50/80 border border-slate-200 rounded-2xl pl-11 pr-4 py-3.5 sm:py-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] focus:bg-white transition-all text-sm font-semibold"
                    required
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:from-[#1D4ED8] hover:to-[#1e3a8a] text-white font-extrabold py-4 rounded-2xl text-sm transition-all shadow-xl shadow-[#2563EB]/25 mt-6 disabled:opacity-70 flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Proceed to KYC & Verification</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </motion.form>

            {/* Switch to Login */}
            <motion.div variants={fadeInUp} className="mt-6 text-center text-xs sm:text-sm text-slate-500 font-semibold bg-slate-50 p-4 rounded-2xl border border-slate-100">
              Already registered as Partner?{' '}
              <Link to="/login" className="text-[#2563EB] font-bold hover:underline">
                Log In Here
              </Link>
            </motion.div>
          </motion.div>

          <div className="mt-6 text-center text-[11px] text-slate-400 font-medium flex items-center justify-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-500" />
            <span>Do It Partner Portal • Fast Onboarding</span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Signup;
