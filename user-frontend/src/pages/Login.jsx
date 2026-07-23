import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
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
    <div className="min-h-screen bg-white flex">
      {/* Left Side - Brand & Illustration */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-[#0F172A] to-[#1E293B] relative flex-col justify-between p-12 overflow-hidden">
        {/* Floating decorative blur circles */}
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl"></div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center overflow-hidden rounded-md bg-white">
            <img src="/logo.png" alt="Logo" className="w-full h-full object-contain p-1" />
          </div>
          <span className="font-black font-heading text-2xl tracking-tight text-white flex items-center gap-1.5">
            Do It <span className="text-[#2563EB]">Company</span>
          </span>
        </div>

        <div className="relative z-10 max-w-md mt-20">
          <h1 className="font-black font-heading text-4xl text-white leading-[1.2] mb-6">
            Expert home services, <br/>just a click away.
          </h1>
          <div className="space-y-4">
            {[
              "Verified, background-checked professionals",
              "Transparent pricing with no hidden charges",
              "100% satisfaction guarantee on all services"
            ].map((text, i) => (
              <div key={i} className="flex items-center gap-3 text-sm font-medium text-slate-300">
                <CheckCircle2 size={18} className="text-[#2563EB]" /> {text}
              </div>
            ))}
          </div>
        </div>
        
        <div className="relative z-10 mt-20">
          <div className="flex -space-x-3 mb-3">
            {[1,2,3,4].map(i => (
              <div key={i} className="w-10 h-10 rounded-full border-2 border-[#1E293B] bg-slate-200 overflow-hidden">
                <img src={`https://i.pravatar.cc/100?img=${i+10}`} alt="User" />
              </div>
            ))}
          </div>
          <p className="text-xs font-medium text-slate-400">Join over <span className="text-white font-bold">50,000+</span> happy customers</p>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
        <motion.div 
          className="w-full max-w-md"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={fadeInUp} className="lg:hidden flex items-center gap-3 mb-10">
            <div className="w-10 h-10 flex items-center justify-center overflow-hidden rounded-md bg-black">
              <img src="/logo.png" alt="Logo" className="w-full h-full object-contain p-1" />
            </div>
            <span className="font-black font-heading text-2xl tracking-tight text-slate-900 flex items-center gap-1.5">
              Do It <span className="bg-slate-100 text-[#2563EB] px-2 py-0.5 rounded-lg text-lg">Company</span>
            </span>
          </motion.div>

          <motion.div variants={fadeInUp} className="mb-8">
            <h2 className="text-3xl font-black font-heading text-slate-900 mb-2">Welcome back</h2>
            <p className="text-slate-500 text-sm font-medium">Log in to book trusted home services</p>
          </motion.div>

          {displayError && (
            <motion.div variants={fadeInUp} className="bg-rose-50 border border-rose-200 text-rose-600 p-4 rounded-xl flex gap-3 items-start text-sm mb-6 font-semibold">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{displayError}</span>
            </motion.div>
          )}

          <motion.form variants={fadeInUp} onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@doitcompany.com"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] focus:bg-white transition-all text-sm font-medium"
                required
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Password</label>
                <a href="#" className="text-xs font-bold text-[#2563EB] hover:underline">Forgot?</a>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-12 py-3.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] focus:bg-white transition-all text-sm font-medium"
                  required
                />
                <button 
                  type="button" 
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:from-[#1D4ED8] hover:to-[#1e3a8a] text-white font-bold py-4 rounded-xl text-sm transition-all shadow-lg shadow-[#2563EB]/30 mt-6 disabled:opacity-70 flex items-center justify-center cursor-pointer"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                'Log In'
              )}
            </button>
          </motion.form>

          <motion.div variants={fadeInUp} className="mt-8 text-center text-sm text-slate-500 font-semibold">
            Don't have an account?{' '}
            <Link to="/signup" className="text-[#2563EB] hover:underline">
              Create one now
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
