import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, CheckCircle2, User, Mail, Phone, Lock } from 'lucide-react';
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
      navigate('/');
    }
  };

  const displayError = localError || authError;

  return (
    <div className="min-h-screen bg-white flex font-sans">
      {/* Left Side - Brand & Feature Showcase */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] relative flex-col justify-between p-12 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#2563EB]/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl" />

        {/* Brand */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center overflow-hidden rounded-xl bg-white shadow-lg p-1">
            <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" />
          </div>
          <span className="font-extrabold text-2xl tracking-tight text-white flex items-center gap-1.5">
            Do It <span className="text-[#2563EB]">Company</span>
          </span>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-md my-auto space-y-6">
          <span className="text-xs font-bold text-[#2563EB] uppercase tracking-widest bg-[#2563EB]/10 px-4 py-1.5 rounded-full border border-[#2563EB]/20">
            Join Thousands of Homeowners
          </span>
          <h1 className="font-black text-4xl text-white leading-tight">
            Book trusted experts for your home in seconds.
          </h1>
          <div className="space-y-4 pt-2">
            {[
              "Instant booking with 500+ verified professionals",
              "Transparent upfront pricing — no hidden costs",
              "100% Quality & On-Time Service Guarantee"
            ].map((text, idx) => (
              <div key={idx} className="flex items-center gap-3 text-sm font-semibold text-slate-300">
                <CheckCircle2 size={18} className="text-[#2563EB] shrink-0" />
                {text}
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-400 font-medium">
          &copy; {new Date().getFullYear()} Do It Company. All rights reserved.
        </div>
      </div>

      {/* Right Side - Signup Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-[#FAFBFC]">
        <motion.div 
          className="w-full max-w-md bg-white p-8 md:p-10 rounded-3xl border border-slate-100 shadow-xl"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {/* Mobile Logo */}
          <motion.div variants={fadeInUp} className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 flex items-center justify-center overflow-hidden rounded-xl bg-[#0F172A] p-1.5 shadow-md">
              <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" />
            </div>
            <span className="font-extrabold text-2xl tracking-tight text-slate-900">
              Do It <span className="text-[#2563EB]">Company</span>
            </span>
          </motion.div>

          <motion.div variants={fadeInUp} className="mb-6">
            <h2 className="text-3xl font-extrabold text-slate-900 mb-1">Create Account</h2>
            <p className="text-slate-500 text-sm font-medium">Sign up to start booking verified home services</p>
          </motion.div>

          {displayError && (
            <motion.div variants={fadeInUp} className="bg-rose-50 border border-rose-200 text-rose-600 p-4 rounded-xl flex gap-3 items-start text-sm mb-6 font-semibold">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{displayError}</span>
            </motion.div>
          )}

          <motion.form variants={fadeInUp} onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Full Name</label>
              <div className="relative">
                <User size={18} className="absolute left-4 top-3.5 text-slate-400" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] focus:bg-white transition-all text-sm font-medium"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Email Address</label>
              <div className="relative">
                <Mail size={18} className="absolute left-4 top-3.5 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john@example.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] focus:bg-white transition-all text-sm font-medium"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Phone Number (10 Digits)</label>
              <div className="relative">
                <Phone size={18} className="absolute left-4 top-3.5 text-slate-400" />
                <input
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] focus:bg-white transition-all text-sm font-medium"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Password</label>
              <div className="relative">
                <Lock size={18} className="absolute left-4 top-3.5 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] focus:bg-white transition-all text-sm font-medium"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:from-[#1D4ED8] hover:to-[#1E40AF] text-white font-bold py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-blue-500/25 active:scale-98 flex items-center justify-center gap-2 mt-2"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                'Create Account'
              )}
            </button>
          </motion.form>

          <motion.div variants={fadeInUp} className="mt-6 text-center">
            <p className="text-slate-500 text-sm font-medium">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-[#2563EB] hover:underline">
                Log In
              </Link>
            </p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default Signup;
