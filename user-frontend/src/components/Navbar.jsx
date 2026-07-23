import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Clipboard, User, LogOut, Menu, X, ShoppingCart, MapPin, Search, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  
  const [scrolled, setScrolled] = useState(false);
  const [scrollDirection, setScrollDirection] = useState("up");
  const [prevScrollPos, setPrevScrollPos] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollPos = window.scrollY;
      
      if (currentScrollPos > 80) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }

      if (currentScrollPos > prevScrollPos && currentScrollPos > 100) {
        setScrollDirection("down");
      } else {
        setScrollDirection("up");
      }
      
      setPrevScrollPos(currentScrollPos);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [prevScrollPos]);

  return (
    <>
      <motion.nav 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled 
            ? 'bg-white/90 backdrop-blur-md border-b border-slate-200/60 shadow-sm'
            : 'bg-transparent border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
          {/* Logo & Native Text */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-6"
          >
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-9 h-9 flex items-center justify-center overflow-hidden rounded-xl bg-[#0F172A] shadow-md group-hover:shadow-lg transition-all group-hover:scale-105">
                <img 
                  src="/logo.png" 
                  alt="Do It Company Logo" 
                  className="w-full h-full object-contain p-1.5"
                />
              </div>
              <span className="font-bold font-heading text-xl text-slate-900 tracking-tight leading-none group-hover:text-[#2563EB] transition-colors">
                Do It <br/><span className="text-sm tracking-normal text-slate-500 font-medium">Company</span>
              </span>
            </Link>
          </motion.div>

          {/* Center Links */}
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="hidden md:flex items-center gap-8 mx-auto"
          >
            <Link to="/" className="text-sm font-bold text-slate-900 hover:text-blue-600 transition-colors">Home</Link>
            <Link to="/about" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors">About</Link>
            <Link to="/contact" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors">Contact</Link>
          </motion.div>

          {/* Desktop Nav Right Icons */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="hidden md:flex items-center gap-4 text-sm font-semibold text-slate-600"
          >
            <a href="https://doit-vendor.vercel.app" target="_blank" rel="noreferrer" className="hidden lg:flex items-center justify-center px-6 py-2.5 rounded-full bg-[#111827] hover:bg-black text-white font-bold text-sm transition-all active:scale-95 shadow-sm">
              Become a Partner
            </a>

            {isAuthenticated ? (
              <div className="relative">
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 p-1 pr-3 rounded-full bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] border border-blue-500/30 text-white shadow-lg shadow-blue-500/10 hover:shadow-blue-500/25 transition-all group"
                >
                  {/* Avatar circle with glowing ring */}
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#2563EB] to-indigo-500 flex items-center justify-center text-white font-extrabold text-sm shadow-md ring-2 ring-blue-400/40 group-hover:ring-blue-400 transition-all shrink-0">
                    <User size={18} className="text-white" />
                  </div>
                  <span className="text-xs font-extrabold tracking-wide text-white hidden lg:inline">Account</span>
                  <motion.div
                    animate={{ rotate: dropdownOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown size={14} className="text-slate-400 group-hover:text-white transition-colors" />
                  </motion.div>
                </motion.button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 overflow-hidden"
                    >
                      <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">
                        <p className="text-sm font-bold text-slate-900">Welcome User</p>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">Manage your account</p>
                      </div>
                      <div className="py-2">
                        <button 
                          onClick={() => { navigate('/profile'); setDropdownOpen(false); }}
                          className="w-full text-left px-4 py-2.5 text-sm hover:bg-[#EFF6FF] flex items-center gap-3 text-slate-700 hover:text-[#2563EB] transition-colors relative group"
                        >
                          <User size={16} className="text-slate-400 group-hover:text-[#2563EB] transition-colors" /> My Profile
                        </button>
                        <button 
                          onClick={() => { navigate('/my-bookings'); setDropdownOpen(false); }}
                          className="w-full text-left px-4 py-2.5 text-sm hover:bg-[#EFF6FF] flex items-center gap-3 text-slate-700 hover:text-[#2563EB] transition-colors relative group"
                        >
                          <Clipboard size={16} className="text-slate-400 group-hover:text-[#2563EB] transition-colors" /> My Bookings
                        </button>
                      </div>
                      <div className="h-px bg-slate-100 my-1"></div>
                      <button 
                        onClick={() => { logout(); setDropdownOpen(false); }}
                        className="w-full text-left px-4 py-3 text-sm hover:bg-rose-50 flex items-center gap-3 text-rose-600 font-semibold transition-colors mt-1"
                      >
                        <LogOut size={16} /> Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <motion.button 
                whileHover={{ scale: 1.05, boxShadow: '0 8px 25px -5px rgba(37,99,235,0.35)' }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/login')} 
                className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:from-[#1D4ED8] hover:to-[#1E40AF] text-white flex items-center gap-2 font-extrabold text-sm shadow-md shadow-blue-500/20 transition-all"
              >
                <User size={16} className="text-white" /> Log In
              </motion.button>
            )}
          </motion.div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-3">
            <button 
              className="p-2.5 text-slate-700 hover:bg-slate-100 rounded-full transition-colors bg-slate-50 border border-slate-200"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Spacer to prevent content from jumping due to fixed nav */}
      <div className="h-[73px]"></div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-[100] flex">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-md" 
              onClick={() => setMobileMenuOpen(false)}
            ></motion.div>
            <motion.div 
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.4 }}
              className="w-[85%] max-w-sm bg-white/95 backdrop-blur-xl h-full relative flex flex-col shadow-2xl"
            >
              <div className="p-5 border-b border-slate-200/50 flex justify-between items-center bg-white/50">
                <Link to="/" className="flex items-center gap-3" onClick={() => setMobileMenuOpen(false)}>
                  <div className="w-10 h-10 bg-[#0F172A] rounded-xl flex items-center justify-center p-1.5 shadow-md">
                    <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" />
                  </div>
                  <span className="font-black font-heading text-xl text-slate-900">Do It</span>
                </Link>
                <button onClick={() => setMobileMenuOpen(false)} className="p-2.5 text-slate-500 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-6 px-5 flex flex-col gap-3">
                {/* Navigation Links */}
                <div className="flex flex-col gap-1 pb-4 border-b border-slate-100">
                  <Link 
                    to="/" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-3 rounded-xl font-extrabold text-slate-900 hover:bg-[#EFF6FF] hover:text-[#2563EB] transition-colors text-base"
                  >
                    Home
                  </Link>
                  <Link 
                    to="/about" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-3 rounded-xl font-bold text-slate-700 hover:bg-[#EFF6FF] hover:text-[#2563EB] transition-colors text-base"
                  >
                    About Us
                  </Link>
                  <Link 
                    to="/contact" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-3 rounded-xl font-bold text-slate-700 hover:bg-[#EFF6FF] hover:text-[#2563EB] transition-colors text-base"
                  >
                    Contact Us
                  </Link>
                  <Link 
                    to="/reviews" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-3 rounded-xl font-bold text-slate-700 hover:bg-[#EFF6FF] hover:text-[#2563EB] transition-colors text-base"
                  >
                    Customer Reviews
                  </Link>
                </div>

                {isAuthenticated ? (
                  <>
                    <div className="flex items-center gap-4 my-2 p-4 bg-gradient-to-br from-[#EFF6FF] to-white rounded-2xl border border-[#2563EB]/10 shadow-sm">
                      <div className="w-12 h-12 bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md">U</div>
                      <div>
                        <p className="text-base font-bold text-slate-900">Welcome User</p>
                        <p className="text-sm text-slate-500 font-medium">Manage your account</p>
                      </div>
                    </div>
                    
                    <button onClick={() => { navigate('/profile'); setMobileMenuOpen(false); }} className="w-full text-left p-4 rounded-xl flex items-center gap-4 text-sm font-bold hover:bg-[#EFF6FF] hover:text-[#2563EB] text-slate-700 transition-colors border border-transparent hover:border-[#2563EB]/10">
                      <User size={20} className="text-[#2563EB]" /> My Profile
                    </button>
                    <button onClick={() => { navigate('/my-bookings'); setMobileMenuOpen(false); }} className="w-full text-left p-4 rounded-xl flex items-center gap-4 text-sm font-bold hover:bg-[#EFF6FF] hover:text-[#2563EB] text-slate-700 transition-colors border border-transparent hover:border-[#2563EB]/10">
                      <Clipboard size={20} className="text-[#2563EB]" /> My Bookings
                    </button>
                  </>
                ) : (
                  <button 
                    onClick={() => { navigate('/login'); setMobileMenuOpen(false); }} 
                    className="w-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white font-bold p-4 rounded-xl text-base my-2 shadow-lg shadow-[#2563EB]/25"
                  >
                    Login / Sign Up
                  </button>
                )}
                
                <div className="h-px bg-slate-200 my-2"></div>
                
                <a href="https://doit-vendor.vercel.app" target="_blank" rel="noreferrer" className="w-full text-left p-4 rounded-xl flex items-center gap-4 text-sm font-bold hover:bg-slate-50 text-slate-700 transition-colors border border-slate-200">
                  Become a Partner
                </a>
              </div>

              {isAuthenticated && (
                <div className="p-5 border-t border-slate-200/50 bg-slate-50/50">
                  <button 
                    onClick={() => { logout(); setMobileMenuOpen(false); }} 
                    className="w-full text-left p-4 rounded-xl flex items-center justify-center gap-3 text-sm font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors border border-rose-100"
                  >
                    <LogOut size={18} /> Logout
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* About Us Modal */}
      <AnimatePresence>
        {showAboutModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-md" 
              onClick={() => setShowAboutModal(false)}
            ></motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden z-10 flex flex-col"
            >
              {/* Header */}
              <div className="relative p-8 pb-6 border-b border-slate-100 flex items-center justify-between bg-gradient-to-br from-[#FAF5EE]/50 to-white">
                <div>
                  <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">About Do It Company</h2>
                  <p className="text-sm font-semibold text-blue-600 mt-1">Reliable Home Services</p>
                </div>
                <button 
                  onClick={() => setShowAboutModal(false)}
                  className="w-10 h-10 rounded-full bg-white shadow-sm border border-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-50 hover:text-rose-500 transition-colors shrink-0"
                >
                  <X size={20} />
                </button>
              </div>
              
              {/* Content */}
              <div className="p-8 space-y-6 overflow-y-auto max-h-[60vh]">
                <div className="space-y-3">
                  <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2"><MapPin size={18} className="text-blue-500"/> Our Mission</h3>
                  <p className="text-slate-600 leading-relaxed text-sm font-medium">
                    At Do It Company, we aim to bridge the gap between skilled service professionals and homeowners seeking top-tier reliability. From AC repairs to deep cleaning and pest control, we ensure every partner is thoroughly vetted so you can book with total peace of mind.
                  </p>
                </div>
                
                <div className="space-y-3">
                  <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2"><Search size={18} className="text-blue-500"/> Why Choose Us?</h3>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm font-medium text-slate-600">
                    <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0"></div> 100% Background Verified Pros</li>
                    <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0"></div> Upfront, Transparent Pricing</li>
                    <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0"></div> On-Time Service Guarantee</li>
                    <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0"></div> 24/7 Dedicated Support</li>
                  </ul>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
