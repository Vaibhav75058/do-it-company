import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, Eye, EyeOff, Mail, Lock, Sparkles, ArrowRight, ShieldCheck, Briefcase } from 'lucide-react';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '../utils/animations';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, error: authError } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setIsLoading(true);

    if (!email || !password) {
      setLocalError('Please fill in all fields.');
      setIsLoading(false);
      return;
    }

    const res = await login(email, password);
    setIsLoading(false);
    if (res.success) {
      navigate('/');
    }
  };

  const displayError = localError || authError;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row font-sans">
      
      {/* DESKTOP LEFT PANEL (Hidden on Mobile) */}
      <motion.div 
        className="hidden lg:flex w-1/2 bg-[#0F172A] p-12 flex-col justify-between relative overflow-hidden"
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-[20%] -right-[10%] w-[70%] h-[70%] rounded-full bg-gradient-to-br from-[#2563EB]/20 to-transparent blur-3xl" />
          <div className="absolute bottom-[10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-gradient-to-tr from-[#2563EB]/10 to-transparent blur-3xl" />
        </div>
        
        <div className="relative z-10">
          <div className="w-14 h-14 flex items-center justify-center overflow-hidden rounded-2xl bg-white/10 backdrop-blur-md mb-6 border border-white/10 p-2">
            <img src="/logo.png" alt="Do It Company Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-black text-white leading-tight">
            Empower your<br />
            service business.
          </h1>
          <p className="mt-6 text-[#94A3B8] text-lg max-w-md font-medium leading-relaxed">
            Join thousands of service professionals growing their income with Do It Partner platform.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-4 max-w-md">
          <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
            <h4 className="text-2xl font-black text-white">₹45,000+</h4>
            <p className="text-xs text-slate-400 font-medium mt-1">Avg. Monthly Earnings</p>
          </div>
          <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
            <h4 className="text-2xl font-black text-white">100%</h4>
            <p className="text-xs text-slate-400 font-medium mt-1">Direct Weekly Payouts</p>
          </div>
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
              <Briefcase size={12} /> Partner
            </span>
          </div>

          <div className="relative z-10">
            <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">Partner Portal 👋</h2>
            <p className="text-blue-200 text-xs sm:text-sm font-medium mt-1">Log in to view incoming job leads & track payouts</p>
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
              <h2 className="text-3xl font-black font-heading text-slate-900 mb-2">Partner Login</h2>
              <p className="text-slate-500 text-sm font-medium">Access your service provider dashboard</p>
            </motion.div>

            {displayError && (
              <motion.div variants={fadeInUp} className="bg-rose-50 border border-rose-200 text-rose-600 p-4 rounded-2xl flex gap-3 items-center text-xs sm:text-sm mb-6 font-semibold shadow-sm">
                <AlertCircle size={18} className="shrink-0 text-rose-500" />
                <span>{displayError}</span>
              </motion.div>
            )}

            <motion.form variants={fadeInUp} onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
              
              {/* Email Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Registered Email</label>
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

              {/* Password Input */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Password</label>
                  <a href="#" className="text-xs font-bold text-[#2563EB] hover:underline">Forgot?</a>
                </div>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <Lock size={18} />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50/80 border border-slate-200 rounded-2xl pl-11 pr-12 py-3.5 sm:py-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] focus:bg-white transition-all text-sm font-semibold"
                    required
                  />
                  <button 
                    type="button" 
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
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
                    <span>Login to Partner Dashboard</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </motion.form>

            {/* Switch to Partner Registration */}
            <motion.div variants={fadeInUp} className="mt-8 text-center text-xs sm:text-sm text-slate-500 font-semibold bg-slate-50 p-4 rounded-2xl border border-slate-100">
              Want to join as a partner?{' '}
              <Link to="/signup" className="text-[#2563EB] font-bold hover:underline">
                Register as Professional
              </Link>
            </motion.div>
          </motion.div>

          <div className="mt-6 text-center text-[11px] text-slate-400 font-medium flex items-center justify-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-500" />
            <span>Secure Partner Portal • Do It Company</span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
