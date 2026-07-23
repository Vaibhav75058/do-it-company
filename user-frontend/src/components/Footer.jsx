import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Heart, ShieldCheck, Sparkles, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#0B132B] pt-20 pb-12 border-t border-slate-800/80 font-sans text-slate-300 relative overflow-hidden">
      {/* Dynamic Ambient Background Glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#2563EB]/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Animated Top Glow Border */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#2563EB] to-transparent shadow-[0_0_15px_#2563EB]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <div className="flex flex-col lg:flex-row justify-between items-start gap-12 mb-16">
          {/* Logo & Brand Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-sm"
          >
            <Link to="/" className="flex items-center gap-3 group w-fit mb-5">
              <motion.div 
                whileHover={{ scale: 1.1 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="w-12 h-12 flex items-center justify-center overflow-hidden rounded-2xl bg-[#0F172A] shadow-lg border border-slate-700/80 p-0.5 shrink-0"
              >
                <img src="/logo.png" alt="Do It Company Logo" className="w-full h-full object-contain" />
              </motion.div>
              <span className="font-extrabold text-2xl text-white tracking-tight leading-none group-hover:text-[#EFF6FF] transition-colors">
                Do It <br/>
                <span className="text-sm tracking-widest uppercase text-[#2563EB] font-bold">Company</span>
              </span>
            </Link>
            
            <p className="text-slate-400 text-sm leading-relaxed font-medium mb-6">
              Expert home services at your fingertips. Bringing background-verified professionals to your doorstep with just a few clicks.
            </p>

            <div className="flex items-center gap-3 bg-slate-900/80 border border-slate-800 p-3 rounded-2xl w-fit">
              <ShieldCheck className="text-[#2563EB] shrink-0" size={20} />
              <span className="text-xs font-bold text-slate-300">100% Quality Guaranteed</span>
            </div>
          </motion.div>

          {/* Links Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-8 lg:gap-16 flex-1 w-full lg:w-auto">
            {/* Company */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <h3 className="text-white font-extrabold text-base mb-6 tracking-wider uppercase text-xs text-[#2563EB]">Company</h3>
              <ul className="space-y-3.5 text-sm font-semibold text-slate-400">
                {[
                  { name: 'About us', path: '/about' },
                  { name: 'Terms & conditions', path: '/terms' },
                  { name: 'Privacy policy', path: '/privacy' }
                ].map((item, idx) => (
                  <li key={idx}>
                    <Link 
                      to={item.path} 
                      className="hover:text-white hover:translate-x-2 transition-all duration-300 flex items-center gap-1.5 group w-fit"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] opacity-0 group-hover:opacity-100 transition-opacity" />
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Customers */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <h3 className="text-white font-extrabold text-base mb-6 tracking-wider uppercase text-xs text-[#2563EB]">Customers</h3>
              <ul className="space-y-3.5 text-sm font-semibold text-slate-400">
                <li>
                  <Link to="/reviews" className="hover:text-white hover:translate-x-2 transition-all duration-300 flex items-center gap-1.5 group w-fit">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] opacity-0 group-hover:opacity-100 transition-opacity" />
                    Reviews
                  </Link>
                </li>
                <li>
                  <Link to="/" onClick={() => window.scrollTo({ top: 600, behavior: 'smooth' })} className="hover:text-white hover:translate-x-2 transition-all duration-300 flex items-center gap-1.5 group w-fit">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] opacity-0 group-hover:opacity-100 transition-opacity" />
                    Categories near you
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white hover:translate-x-2 transition-all duration-300 flex items-center gap-1.5 group w-fit">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] opacity-0 group-hover:opacity-100 transition-opacity" />
                    Contact us
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white hover:translate-x-2 transition-all duration-300 flex items-center gap-1.5 group w-fit">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] opacity-0 group-hover:opacity-100 transition-opacity" />
                    Help Center
                  </Link>
                </li>
              </ul>
            </motion.div>

            {/* Partners & Connect */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="col-span-2 md:col-span-1"
            >
              <h3 className="text-white font-extrabold text-base mb-6 tracking-wider uppercase text-xs text-[#2563EB]">Partners</h3>
              <ul className="space-y-3.5 text-sm font-semibold text-slate-400 mb-8">
                <li>
                  <a href="https://doit-vendor.vercel.app" target="_blank" rel="noreferrer" className="hover:text-white hover:translate-x-2 transition-all duration-300 flex items-center gap-1 group w-fit">
                    Register as professional <ArrowUpRight size={14} className="opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </a>
                </li>
                <li>
                  <a href="https://doit-admin.vercel.app" target="_blank" rel="noreferrer" className="hover:text-white hover:translate-x-2 transition-all duration-300 flex items-center gap-1 group w-fit">
                    Admin Console <ArrowUpRight size={14} className="opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </a>
                </li>
              </ul>

              <div>
                <h3 className="text-white font-extrabold text-xs tracking-wider uppercase mb-4 text-[#2563EB]">Connect With Us</h3>
                <div className="flex items-center gap-3">
                  {[
                    { label: 'X', url: 'https://twitter.com' },
                    { label: 'f', url: 'https://facebook.com' },
                    { label: 'In', url: 'https://instagram.com' },
                    { label: 'Li', url: 'https://linkedin.com' }
                  ].map((social, idx) => (
                    <motion.a 
                      key={idx} 
                      href={social.url} 
                      target="_blank" 
                      rel="noreferrer"
                      whileHover={{ scale: 1.15, y: -3 }}
                      whileTap={{ scale: 0.9 }}
                      className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-300 hover:bg-[#2563EB] hover:border-[#2563EB] hover:text-white hover:shadow-[0_0_20px_rgba(37,99,235,0.6)] transition-all font-bold text-xs"
                    >
                      {social.label}
                    </motion.a>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-800/80 pt-8 flex flex-col items-center justify-center text-center gap-2">
          <p className="text-xs text-slate-500 font-medium">
            &copy; {new Date().getFullYear()} Do It Company Limited. All rights reserved.
          </p>
          <p className="text-xs text-slate-500 font-medium flex items-center gap-1 justify-center">
            Made with <Heart size={12} className="text-rose-500 fill-rose-500 animate-pulse" /> for Indian Homes
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
