import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer, hoverLift, tapShrink } from '../utils/animations';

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
      setLocalError('Please fill in all basic fields.');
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
    <div className="min-h-screen bg-[#FAFBFC] flex font-sans">
      {/* Left Panel */}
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
            Turn your skills<br />
            into earnings.
          </h1>
          <p className="mt-6 text-[#94A3B8] text-lg max-w-md font-medium leading-relaxed">
            Get access to hundreds of local customers needing your professional services every day.
          </p>
        </div>

        <div className="relative z-10 space-y-6">
          {['Guaranteed payouts', 'Flexible working hours', 'Premium customer base'].map((perk, i) => (
            <div key={i} className="flex items-center gap-3 text-white">
              <div className="w-6 h-6 rounded-full bg-[#2563EB] flex items-center justify-center shrink-0">
                <Check size={14} className="text-white" />
              </div>
              <span className="font-semibold">{perk}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Right Panel - Signup Form */}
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
            <h2 className="text-3xl font-black text-[#0F172A]">Create an account</h2>
            <p className="text-[#64748B] mt-2 font-medium">Join as a partner to start receiving jobs.</p>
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
              <label className="block text-xs font-bold text-[#64748B] uppercase tracking-wider mb-2">Company / Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sharma Electricals"
                className="w-full bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl px-4 py-3.5 text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] text-sm transition-all shadow-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#64748B] uppercase tracking-wider mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="partner@example.com"
                className="w-full bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl px-4 py-3.5 text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] text-sm transition-all shadow-sm"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#64748B] uppercase tracking-wider mb-2">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  maxLength={10}
                  className="w-full bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl px-4 py-3.5 text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] text-sm transition-all shadow-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#64748B] uppercase tracking-wider mb-2">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl px-4 py-3.5 text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] text-sm transition-all shadow-sm"
                  required
                />
              </div>
            </div>

            <motion.button
              variants={tapShrink}
              whileHover="hover"
              whileTap="tap"
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:from-[#1D4ED8] hover:to-[#1e40af] text-white font-bold py-4 rounded-xl text-sm transition-all shadow-md disabled:opacity-70 flex items-center justify-center mt-4"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                'Create Partner Account'
              )}
            </motion.button>
          </motion.form>

          <motion.div variants={fadeInUp} className="text-center text-sm text-[#64748B] font-medium pt-4">
            Already registered?{' '}
            <Link to="/login" className="text-[#2563EB] hover:text-[#1D4ED8] font-bold">
              Log in here
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default Signup;
