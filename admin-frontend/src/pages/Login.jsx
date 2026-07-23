import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Shield, AlertCircle, Mail, Lock, ArrowRight, ShieldCheck, KeyRound } from 'lucide-react';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '../utils/animations';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    const result = await login(email, password);
    setIsLoading(false);
    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] flex flex-col justify-between items-center py-8 px-4 sm:px-6 lg:px-8 relative overflow-hidden font-sans">
      
      {/* Dynamic Background Glow Effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full mix-blend-screen filter blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-indigo-600/20 rounded-full mix-blend-screen filter blur-[120px] pointer-events-none" />

      {/* TOP BRANDING HEADER */}
      <motion.div 
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md text-center pt-6 sm:pt-10 z-10"
      >
        <motion.div variants={fadeInUp} className="flex flex-col items-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center overflow-hidden rounded-2xl bg-white shadow-2xl shadow-blue-500/20 mb-4 border border-white/20 p-2">
            <img src="/logo.png" alt="Do It Company Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2 justify-center tracking-tight">
            Do It <span className="bg-blue-600 text-white px-2.5 py-0.5 rounded-lg text-lg sm:text-xl shadow-lg shadow-blue-500/30">Control</span>
          </h1>
        </motion.div>
        <motion.p variants={fadeInUp} className="mt-2 text-xs sm:text-sm font-semibold text-slate-400">
          Admin Control Center • Authorized Access Only
        </motion.p>
      </motion.div>

      {/* CENTER LOGIN CARD */}
      <motion.div 
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md my-auto py-4 z-10"
      >
        <div className="bg-white/10 backdrop-blur-2xl py-8 px-6 sm:px-10 shadow-2xl rounded-3xl border border-white/15">
          
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/10">
            <Shield size={20} className="text-blue-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Admin Authentication</h3>
          </div>

          {error && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-4 rounded-2xl flex gap-3 items-center text-xs sm:text-sm mb-6 font-semibold backdrop-blur-sm">
              <AlertCircle size={18} className="shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4 sm:space-y-5" onSubmit={handleSubmit}>
            
            {/* Email / Admin ID Input */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Admin ID / Email</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  <Mail size={18} />
                </div>
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@doitcompany.com"
                  className="w-full bg-slate-900/60 border border-white/10 rounded-2xl pl-11 pr-4 py-3.5 sm:py-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-sm font-semibold"
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Security Key / Password</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  <KeyRound size={18} />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-900/60 border border-white/10 rounded-2xl pl-11 pr-4 py-3.5 sm:py-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-sm font-semibold"
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold py-4 rounded-2xl text-sm transition-all shadow-xl shadow-blue-600/30 mt-6 disabled:opacity-70 flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Access Dashboard</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        </div>
      </motion.div>

      {/* FOOTER BADGE */}
      <div className="w-full text-center text-xs text-slate-500 font-semibold flex items-center justify-center gap-1.5 pb-2 z-10">
        <ShieldCheck size={14} className="text-emerald-400" />
        <span>End-to-End Encrypted Admin Session</span>
      </div>

    </div>
  );
};

export default Login;
