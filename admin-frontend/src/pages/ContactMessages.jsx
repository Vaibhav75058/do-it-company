import React, { useState, useEffect } from 'react';
import { fetchAdminContactMessages, markAdminContactMessageRead, deleteAdminContactMessage } from '../services/api';
import { Mail, Phone, User, Calendar, Trash2, CheckCircle2, Clock, ChevronLeft, AlertCircle, MessageSquare, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeInUp, staggerContainer } from '../utils/animations';
import AdminLayout from '../components/AdminLayout';

const ContactMessages = () => {
  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' | 'unread' | 'read'
  const [actionLoading, setActionLoading] = useState({});

  const navigate = useNavigate();

  useEffect(() => {
    loadMessages();
  }, []);

  const loadMessages = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminContactMessages();
      if (res.success) {
        setMessages(res.data || []);
        setUnreadCount(res.unreadCount || 0);
      }
    } catch (err) {
      setError('Failed to fetch contact inquiries from server.');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id) => {
    setActionLoading(prev => ({ ...prev, [id]: true }));
    try {
      const res = await markAdminContactMessageRead(id);
      if (res.success) {
        setMessages(prev => prev.map(m => m._id === id ? { ...m, status: 'read' } : m));
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error('Mark read error:', err);
    } finally {
      setActionLoading(prev => ({ ...prev, [id]: false }));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    setActionLoading(prev => ({ ...prev, [id]: true }));
    try {
      const res = await deleteAdminContactMessage(id);
      if (res.success) {
        setMessages(prev => prev.filter(m => m._id !== id));
      }
    } catch (err) {
      console.error('Delete message error:', err);
    } finally {
      setActionLoading(prev => ({ ...prev, [id]: false }));
    }
  };

  const filteredMessages = messages.filter(m => {
    if (filter === 'unread') return m.status === 'unread';
    if (filter === 'read') return m.status === 'read';
    return true;
  });

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        
        {/* Sub Header & Filter Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-2">
            <MessageSquare size={20} className="text-[#2563EB]" />
            <span className="text-sm font-extrabold text-slate-900">Filter Inquiries</span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
                filter === 'all' ? 'bg-[#2563EB] text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Messages ({messages.length})
            </button>

            <button
              onClick={() => setFilter('unread')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
                filter === 'unread' ? 'bg-rose-600 text-white shadow-xs' : 'bg-rose-50 text-rose-600 hover:bg-rose-100'
              }`}
            >
              Unread ({unreadCount})
            </button>

            <button
              onClick={() => setFilter('read')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
                filter === 'read' ? 'bg-slate-900 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Read ({messages.length - unreadCount})
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-600 p-4 rounded-2xl flex items-center gap-3 text-xs font-bold">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {/* Messages List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-36 bg-white border border-slate-200/80 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : filteredMessages.length > 0 ? (
          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            {filteredMessages.map(msg => {
              const isUnread = msg.status === 'unread';

              return (
                <motion.div 
                  key={msg._id}
                  variants={fadeInUp}
                  className={`bg-white border rounded-2xl p-5 shadow-xs transition-all relative ${
                    isUnread ? 'border-blue-300 bg-blue-50/20' : 'border-slate-200/80'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-slate-100 mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm text-white shrink-0 ${
                        isUnread ? 'bg-[#2563EB]' : 'bg-slate-700'
                      }`}>
                        {msg.name ? msg.name.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-extrabold text-slate-900">{msg.name}</h3>
                          {isUnread ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-700 uppercase tracking-wider animate-pulse">
                              UNREAD
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 uppercase">
                              READ
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-bold text-[#2563EB]">{msg.subject || 'General Inquiry'}</p>
                      </div>
                    </div>

                    <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                      <Clock size={12} /> {formatDate(msg.createdAt)}
                    </span>
                  </div>

                  {/* Contact Info Pills */}
                  <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-600 mb-3">
                    <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                      <Mail size={14} className="text-[#2563EB]" />
                      <a href={`mailto:${msg.email}`} className="font-bold text-slate-800 hover:text-[#2563EB]">{msg.email}</a>
                    </div>
                    {msg.phone && (
                      <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                        <Phone size={14} className="text-emerald-600" />
                        <a href={`tel:${msg.phone}`} className="font-bold text-slate-800 hover:text-emerald-600">+91 {msg.phone}</a>
                      </div>
                    )}
                  </div>

                  {/* Message Body */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 mb-4 text-xs leading-relaxed text-slate-800 font-medium whitespace-pre-wrap">
                    "{msg.message}"
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-end gap-2">
                    {isUnread && (
                      <button 
                        onClick={() => handleMarkRead(msg._id)}
                        disabled={actionLoading[msg._id]}
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold px-4 py-2 rounded-xl text-xs transition-colors border border-emerald-200 flex items-center gap-1.5"
                      >
                        <CheckCircle2 size={14} /> Mark as Read
                      </button>
                    )}

                    <button 
                      onClick={() => handleDelete(msg._id)}
                      disabled={actionLoading[msg._id]}
                      className="bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold px-4 py-2 rounded-xl text-xs transition-colors border border-rose-200 flex items-center gap-1.5"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center max-w-md mx-auto my-12">
            <MessageSquare size={40} className="text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-extrabold text-slate-900 mb-1">No Inquiries Found</h3>
            <p className="text-xs text-slate-500 font-medium">
              {filter === 'unread' ? 'There are no unread customer messages.' : 'Customer messages sent from the Contact Us page will show up here.'}
            </p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default ContactMessages;
