import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchServices } from '../services/api';
import { Wrench, CheckCircle2, AlertCircle, ChevronLeft, Save } from 'lucide-react';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer, tapShrink } from '../utils/animations';

const ServiceConfig = () => {
  const { vendor, saveServices, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [servicesList, setServicesList] = useState([]);
  const [offeredServices, setOfferedServices] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const loadServicesData = async () => {
      try {
        const res = await fetchServices();
        if (res.success) {
          setServicesList(res.data);
          
          if (vendor?.services) {
            const mapped = vendor.services.map(s => ({
              service: s.service?._id || s.service,
              price: s.price
            }));
            setOfferedServices(mapped);
          }
        }
      } catch (err) {
        setError('Failed to fetch services list.');
      } finally {
        setLoading(false);
      }
    };

    loadServicesData();
  }, [vendor, isAuthenticated]);

  const handleToggleService = (serviceId, defaultPrice) => {
    const exists = offeredServices.find(s => s.service === serviceId);
    if (exists) {
      setOfferedServices(offeredServices.filter(s => s.service !== serviceId));
    } else {
      setOfferedServices([...offeredServices, { service: serviceId, price: defaultPrice }]);
    }
  };

  const handlePriceChange = (serviceId, priceVal) => {
    setOfferedServices(
      offeredServices.map(s => {
        if (s.service === serviceId) {
          return { ...s, price: Math.max(0, parseInt(priceVal) || 0) };
        }
        return s;
      })
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitLoading(true);

    const res = await saveServices(offeredServices);
    setSubmitLoading(false);
    if (res.success) {
      setSuccess('Service catalog and pricing updated successfully!');
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } else {
      setError(res.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFBFC]">
        <div className="w-8 h-8 border-4 border-[#2563EB] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFBFC] flex flex-col font-sans">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-[#E2E8F0] shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-4 flex justify-between items-center">
          <span className="font-black text-xl tracking-tight text-[#0F172A] cursor-pointer flex items-center gap-1.5" onClick={() => navigate('/')}>
            Do It <span className="bg-[#2563EB] text-white px-2 py-0.5 rounded-lg text-sm">Partner</span>
          </span>

          <div className="flex items-center gap-6 text-sm font-semibold text-[#64748B]">
            <button onClick={() => navigate('/')} className="hover:text-[#0F172A] transition-colors cursor-pointer">Dashboard</button>
            <button onClick={() => navigate('/profile')} className="hover:text-[#0F172A] transition-colors cursor-pointer">Profile</button>
            <button onClick={logout} className="text-[#E11D48] hover:text-[#BE123C] transition-colors cursor-pointer">Logout</button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-10">
        <button 
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 text-sm font-bold text-[#64748B] hover:text-[#0F172A] mb-8 cursor-pointer transition-colors"
        >
          <ChevronLeft size={18} /> Back to Dashboard
        </button>

        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-8">
          <div>
            <motion.h1 variants={fadeInUp} className="text-3xl lg:text-4xl font-black text-[#0F172A] leading-tight">Configure Services</motion.h1>
            <motion.p variants={fadeInUp} className="text-[#64748B] mt-2 font-medium">Select the services you offer and set your custom billing rates.</motion.p>
          </div>

          {error && (
            <motion.div variants={fadeInUp} className="bg-[#E11D48]/10 border border-[#E11D48]/20 text-[#E11D48] p-4 rounded-xl flex gap-3 items-start text-sm font-semibold">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}

          {success && (
            <motion.div variants={fadeInUp} className="bg-[#059669]/10 border border-[#059669]/20 text-[#059669] p-4 rounded-xl flex gap-3 items-start text-sm font-semibold">
              <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
              <span>{success}</span>
            </motion.div>
          )}

          <motion.form variants={fadeInUp} onSubmit={handleSubmit} className="space-y-8">
            <div className="bg-white border border-[#E2E8F0] rounded-[24px] p-6 lg:p-8 shadow-sm space-y-6">
              <div className="flex items-center gap-3 border-b border-[#E2E8F0] pb-4">
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                  <Wrench size={20} />
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">Service Catalog</h3>
              </div>

              {servicesList.length === 0 ? (
                <p className="text-[#94A3B8] text-sm font-medium py-4 text-center">No services available in the system catalog.</p>
              ) : (
                <div className="grid gap-4">
                  {servicesList.map((srv) => {
                    const offered = offeredServices.find(s => s.service === srv._id);
                    return (
                      <div 
                        key={srv._id} 
                        className={`p-4 rounded-2xl border transition-all ${offered ? 'border-[#2563EB] bg-[#EFF6FF]/50 shadow-sm' : 'border-[#E2E8F0] hover:border-[#CBD5E1] bg-white'}`}
                      >
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                          <div className="flex items-start gap-4">
                            <div className="pt-1">
                              <input
                                type="checkbox"
                                id={`srv-${srv._id}`}
                                checked={!!offered}
                                onChange={() => handleToggleService(srv._id, srv.basePrice)}
                                className="w-5 h-5 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB] cursor-pointer"
                              />
                            </div>
                            <label htmlFor={`srv-${srv._id}`} className="cursor-pointer select-none">
                              <span className="font-bold text-base text-[#0F172A] block">{srv.name}</span>
                              <span className="text-sm text-[#64748B] mt-1 block leading-relaxed">{srv.description}</span>
                              <span className="text-xs font-bold text-[#94A3B8] block mt-2">Platform Base: ₹{srv.basePrice}</span>
                            </label>
                          </div>

                          {offered && (
                            <div className="flex items-center gap-3 w-full sm:w-auto bg-white p-2 rounded-xl border border-[#E2E8F0] shadow-sm ml-[36px] sm:ml-0 shrink-0">
                              <span className="text-[11px] text-[#64748B] font-bold uppercase tracking-wider pl-2">Your Rate</span>
                              <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0F172A] font-bold">₹</span>
                                <input
                                  type="number"
                                  value={offered.price}
                                  onChange={(e) => handlePriceChange(srv._id, e.target.value)}
                                  min={0}
                                  className="bg-[#FAFBFC] border border-[#E2E8F0] rounded-lg pl-7 pr-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] w-28 font-black transition-all"
                                  required
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <motion.button
              variants={tapShrink}
              whileHover="hover"
              whileTap="tap"
              type="submit"
              disabled={submitLoading}
              className="w-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:from-[#1D4ED8] hover:to-[#1e40af] text-white font-bold py-4 rounded-xl text-sm flex items-center justify-center gap-2 transition-all shadow-md disabled:opacity-70 cursor-pointer"
            >
              {submitLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <><Save size={18} /> Save Configurations</>
              )}
            </motion.button>
          </motion.form>
        </motion.div>
      </main>
    </div>
  );
};

export default ServiceConfig;
