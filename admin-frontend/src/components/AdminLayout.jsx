import React, { useState, useContext, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  LayoutDashboard, Users, Store, Layers, Wrench, CalendarCheck, 
  ShieldAlert, Wallet, TrendingUp, MessageSquare, LogOut, ChevronLeft, 
  ChevronRight, Search, Bell, ShieldCheck, Sparkles, Activity, Menu, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/users', label: 'Users Manager', icon: Users },
  { path: '/vendors', label: 'Partners & Vendors', icon: Store },
  { path: '/categories', label: 'Service Categories', icon: Layers },
  { path: '/services', label: 'Services Catalog', icon: Wrench },
  { path: '/bookings', label: 'Bookings Control', icon: CalendarCheck },
  { path: '/kyc', label: 'KYC Approvals', icon: ShieldAlert },
  { path: '/wallets', label: 'Vendor Wallets', icon: Wallet },
  { path: '/commission', label: 'Commission Reports', icon: TrendingUp },
  { path: '/contacts', label: 'Customer Inquiries', icon: MessageSquare, badge: 'New' },
];

const AdminLayout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { admin, logout } = useContext(AuthContext);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="h-screen w-screen bg-[#F8FAFC] flex font-sans text-slate-900 overflow-hidden">
      
      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* SIDEBAR NAVIGATION */}
      <aside 
        className={`fixed lg:static top-0 left-0 h-screen z-50 bg-[#0F172A] text-white flex flex-col transition-all duration-300 ease-in-out border-r border-slate-800 shadow-2xl shrink-0
          ${mobileMenuOpen ? 'translate-x-0 w-72' : '-translate-x-full lg:translate-x-0'} 
          ${collapsed ? 'lg:w-20' : 'lg:w-72'}
        `}
      >
        {/* Brand Header */}
        <div className="h-20 flex items-center px-4 md:px-5 border-b border-slate-800 relative">
          <Link to="/" className="flex items-center gap-3 overflow-hidden w-full">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#2563EB] to-indigo-600 flex items-center justify-center overflow-hidden shadow-lg shadow-blue-500/20 shrink-0">
              <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" />
            </div>
            {(!collapsed || mobileMenuOpen) && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="whitespace-nowrap">
                <span className="font-black text-xl tracking-tight text-white block leading-none">
                  Do It <span className="text-[#2563EB]">Admin</span>
                </span>
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block mt-1">Enterprise Suite</span>
              </motion.div>
            )}
          </Link>

          {/* Desktop Toggle - Floating */}
          <button 
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex absolute -right-4 top-6 w-8 h-8 rounded-full bg-slate-800 border-4 border-[#F8FAFC] hover:bg-slate-700 text-slate-300 items-center justify-center transition-colors shrink-0 z-50 shadow-sm"
          >
            {collapsed ? <ChevronRight size={14} strokeWidth={3} /> : <ChevronLeft size={14} strokeWidth={3} />}
          </button>

          {/* Mobile Close */}
          <button 
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center shrink-0 ml-auto transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Menu */}
        <div className="flex-1 overflow-y-auto py-6 px-3 space-y-1.5 custom-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3.5 px-4 py-3 rounded-2xl text-xs font-bold transition-all group relative ${
                  isActive 
                    ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-600/30' 
                    : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <Icon size={20} className={`${isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-400'} shrink-0 transition-colors`} />
                
                {(!collapsed || mobileMenuOpen) && (
                  <span className="truncate flex-1 tracking-wide font-extrabold">{item.label}</span>
                )}

                {(!collapsed || mobileMenuOpen) && item.badge && (
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-rose-500 text-white animate-pulse">
                    {item.badge}
                  </span>
                )}

                {/* Tooltip for Collapsed Sidebar (Desktop Only) */}
                {(collapsed && !mobileMenuOpen) && (
                  <div className="absolute left-full ml-3 px-3 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-xl whitespace-nowrap shadow-xl border border-slate-700 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                    {item.label}
                  </div>
                )}
              </Link>
            );
          })}
        </div>

        {/* Footer User Info */}
        <div className="p-4 border-t border-slate-800">
          <div className={`flex items-center gap-3 ${(collapsed && !mobileMenuOpen) ? 'justify-center' : 'justify-between'}`}>
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#2563EB] to-indigo-600 text-white flex items-center justify-center font-black text-sm shrink-0 border border-blue-400/30">
                {admin?.name ? admin.name.charAt(0).toUpperCase() : 'A'}
              </div>
              {(!collapsed || mobileMenuOpen) && (
                <div className="truncate">
                  <p className="text-xs font-black text-white truncate">{admin?.name || 'Super Admin'}</p>
                  <p className="text-[10px] text-emerald-400 font-bold flex items-center gap-1 mt-0.5">
                    <ShieldCheck size={12} /> Root Access
                  </p>
                </div>
              )}
            </div>

            {(!collapsed || mobileMenuOpen) && (
              <button 
                onClick={logout}
                title="Logout"
                className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition-colors shrink-0"
              >
                <LogOut size={18} />
              </button>
            )}
          </div>
        </div>

      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 h-screen overflow-y-auto flex flex-col min-w-0">
        
        {/* Top Header Bar */}
        <header className="h-20 bg-white border-b border-slate-200/80 sticky top-0 z-40 px-4 md:px-6 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <button 
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu size={24} />
            </button>
            <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Enterprise Node Online
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link 
              to="/contacts" 
              className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 relative transition-colors"
              title="Customer Inquiries"
            >
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping"></span>
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full"></span>
            </Link>

            <div className="h-8 w-px bg-slate-200 hidden sm:block"></div>

            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-black text-slate-900">{admin?.name || 'Administrator'}</p>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Control Hub</p>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center font-black text-sm shadow-md">
                {admin?.name ? admin.name.charAt(0).toUpperCase() : 'A'}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 md:p-8 lg:p-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

    </div>
  );
};

export default AdminLayout;
