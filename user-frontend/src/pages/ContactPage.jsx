import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Mail, Phone, MapPin, Send, HelpCircle, CheckCircle2, AlertCircle, User, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { submitContactMessage } from '../services/api';

const ContactPage = () => {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    phone: '', 
    subject: 'General Service Inquiry', 
    message: '' 
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await submitContactMessage(formData);
      if (res.success) {
        setSubmitted(true);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const faqs = [
    { q: "How do I book a service?", a: "Simply select your desired category or service on the homepage, choose a nearby verified professional, and confirm your preferred time slot." },
    { q: "Are the service professionals verified?", a: "Yes! Every professional undergoes rigorous background checks and skill assessments before joining our network." },
    { q: "What if I need to cancel or reschedule?", a: "You can easily reschedule or cancel your booking through the 'My Bookings' tab up to 2 hours before the scheduled time." },
    { q: "What payment methods are supported?", a: "We support Online Payments (UPI, Cards, NetBanking) as well as Cash On Delivery (COD) after service completion." }
  ];

  return (
    <div className="min-h-screen bg-[#FAFBFC] flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 w-full">
        {/* Header */}
        <section className="w-full bg-gradient-to-b from-blue-50/60 to-[#FAFBFC] pt-20 pb-12 text-center border-b border-slate-100">
          <div className="max-w-4xl mx-auto px-4">
            <span className="text-xs font-bold text-[#2563EB] uppercase tracking-widest bg-[#EFF6FF] px-3.5 py-1 rounded-full border border-[#2563EB]/20">
              Help Center & Support
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold text-[#0F172A] tracking-tight mt-3 mb-2">
              We're Here To Help You
            </h1>
            <p className="text-slate-500 text-sm font-medium">
              Have a question or need assistance with your booking? Send us a message directly.
            </p>
          </div>
        </section>

        {/* Contact Form & Info */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Info Cards */}
            <div className="space-y-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                  <Phone size={20} />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Call Support</p>
                  <p className="text-sm font-extrabold text-slate-900">+91 1800-123-4567</p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                  <Mail size={20} />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Email Inquiry</p>
                  <p className="text-sm font-extrabold text-slate-900">support@doitcompany.com</p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                  <MapPin size={20} />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Headquarters</p>
                  <p className="text-sm font-extrabold text-slate-900">New Delhi, India</p>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2 bg-white p-6 md:p-8 rounded-2xl border border-slate-200/80 shadow-xs">
              <h3 className="text-xl font-black text-[#0F172A] mb-1">Send Us A Message</h3>
              <p className="text-xs text-slate-500 font-medium mb-6">Your message will be directly forwarded to our Admin Support Portal.</p>
              
              <AnimatePresence>
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                    className="bg-rose-50 border border-rose-200 text-rose-600 p-3 rounded-xl flex gap-2.5 items-center text-xs mb-5 font-bold"
                  >
                    <AlertCircle size={16} className="shrink-0" />
                    <span>{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {submitted ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-8 rounded-2xl text-center space-y-3"
                >
                  <div className="w-12 h-12 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto shadow-md">
                    <CheckCircle2 size={28} />
                  </div>
                  <h4 className="font-extrabold text-lg">Message Sent To Support Team!</h4>
                  <p className="text-xs text-slate-600 max-w-md mx-auto font-medium">
                    Thank you, <span className="font-bold text-slate-900">{formData.name}</span>. Your message has been received by our admin portal. We will respond back shortly!
                  </p>
                  <button 
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({ name: '', email: '', phone: '', subject: 'General Service Inquiry', message: '' });
                    }}
                    className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2 rounded-xl text-xs transition-all shadow-sm"
                  >
                    Send Another Message
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1 flex items-center gap-1">
                        <User size={12} className="text-[#2563EB]" /> Full Name
                      </label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. Rahul Sharma" 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-[#2563EB] outline-none text-xs font-bold text-slate-800 bg-slate-50/50 focus:bg-white transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1 flex items-center gap-1">
                        <Mail size={12} className="text-[#2563EB]" /> Email Address
                      </label>
                      <input 
                        type="email" 
                        required
                        placeholder="e.g. rahul.sharma@gmail.com" 
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-[#2563EB] outline-none text-xs font-bold text-slate-800 bg-slate-50/50 focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1 flex items-center gap-1">
                        <Phone size={12} className="text-[#2563EB]" /> Phone Number (Optional)
                      </label>
                      <input 
                        type="tel" 
                        maxLength={10}
                        placeholder="e.g. 9876543210" 
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-[#2563EB] outline-none text-xs font-bold text-slate-800 bg-slate-50/50 focus:bg-white transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Subject</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Service Booking Inquiry / Feedback" 
                        value={formData.subject}
                        onChange={(e) => setFormData({...formData, subject: e.target.value})}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-[#2563EB] outline-none text-xs font-bold text-slate-800 bg-slate-50/50 focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1 flex items-center gap-1">
                      <MessageSquare size={12} className="text-[#2563EB]" /> Your Message
                    </label>
                    <textarea 
                      rows={4} 
                      required
                      placeholder="e.g. Hello team, I need assistance regarding AC servicing slot availability in Block B..." 
                      value={formData.message}
                      onChange={(e) => setFormData({...formData, message: e.target.value})}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-[#2563EB] outline-none text-xs font-bold text-slate-800 bg-slate-50/50 focus:bg-white transition-all"
                    />
                  </div>

                  <button 
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-extrabold py-3 rounded-xl text-xs transition-all shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 disabled:opacity-70"
                  >
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <><Send size={16} /> Submit Message</>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* FAQs */}
        <section className="max-w-5xl mx-auto px-4 py-10 border-t border-slate-100">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-extrabold text-[#0F172A]">Frequently Asked Questions</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {faqs.map((faq, i) => (
              <div key={i} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-1.5">
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <HelpCircle size={16} className="text-[#2563EB] shrink-0" /> {faq.q}
                </h4>
                <p className="text-slate-500 text-xs leading-relaxed font-medium pl-6">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default ContactPage;
