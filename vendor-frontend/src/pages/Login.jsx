import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer, hoverLift, tapShrink } from '../utils/animations';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    <div className="min-h-screen bg-[#FAFBFC] flex font-sans">
      {/* Left Panel - Brand/Marketing */}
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
          <div className="w-16 h-16 flex items-center justify-center overflow-hidden rounded-2xl bg-white/10 backdrop-blur-md mb-6 border border-white/10">
            <img src="/logo.png" alt="Do It Company Logo" className="w-full h-full object-contain p-2" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-black text-white leading-tight">
            Empower your<br />
            service business.
          </h1>
          <p className="mt-6 text-[#94A3B8] text-lg max-w-md font-medium leading-relaxed">
            Join thousands of professionals growing their business with Do It Partner platform.
          </p>
        </div>

        <div className="relative z-10 bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-[20px] max-w-md">
          <div className="flex items-center gap-4 mb-4">
            <div className="flex -space-x-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-[#0F172A] bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] flex items-center justify-center text-white text-xs font-bold">
                  P{i}
                </div>
              ))}
            </div>
            <div className="text-sm">
              <div className="text-white font-bold">5.0 ★ Rating</div>
              <div className="text-[#94A3B8]">from 10k+ partners</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Right Panel - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
        <motion.div 
          className="w-full max-w-md space-y-8"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={fadeInUp} className="text-center lg:text-left">
            <div className="lg:hidden w-16 h-16 flex items-center justify-center overflow-hidden rounded-2xl bg-[#0F172A] mb-6 mx-auto">
              <img src="/logo.png" alt="Do It Company Logo" className="w-full h-full object-contain p-2" />
            </div>
            <h2 className="text-3xl font-black text-[#0F172A]">Welcome back</h2>
            <p className="text-[#64748B] mt-2 font-medium">Log in to your partner console to manage jobs.</p>
          </motion.div>

          {displayError && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#E11D48]/10 border border-[#E11D48]/20 text-[#E11D48] p-4 rounded-xl flex gap-3 items-start text-sm font-semibold"
            >
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{displayError}</span>
            </motion.div>
          )}

          <motion.form variants={fadeInUp} onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-[#64748B] uppercase tracking-wider mb-2">Partner Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="partner@doitcompany.com"
                className="w-full bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl px-4 py-3.5 text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] text-sm transition-all shadow-sm"
                required
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-bold text-[#64748B] uppercase tracking-wider">Password</label>
                <Link to="#" className="text-xs font-bold text-[#2563EB] hover:text-[#1D4ED8]">Forgot?</Link>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl px-4 py-3.5 text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] text-sm transition-all shadow-sm"
                required
              />
            </div>

            <motion.button
              variants={tapShrink}
              whileHover="hover"
              whileTap="tap"
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:from-[#1D4ED8] hover:to-[#1e40af] text-white font-bold py-4 rounded-xl text-sm transition-all shadow-md disabled:opacity-70 flex items-center justify-center mt-2"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                'Log In to Dashboard'
              )}
            </motion.button>
          </motion.form>

          <motion.div variants={fadeInUp} className="text-center text-sm text-[#64748B] font-medium pt-4">
            New to Do It Company?{' '}
            <Link to="/signup" className="text-[#2563EB] hover:text-[#1D4ED8] font-bold">
              Apply as a partner
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
