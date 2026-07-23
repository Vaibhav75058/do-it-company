import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { fetchServicesByCategory } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const getCategoryFallbackImage = (name = "") => {
  const lower = name.toLowerCase();
  if (lower.includes("women") || lower.includes("spa") || lower.includes("salon for women")) return "https://img.icons8.com/3d-fluency/512/spa.png";
  if (lower.includes("men") || lower.includes("massage") || lower.includes("salon for men")) return "https://img.icons8.com/3d-fluency/512/barbershop.png";
  if (lower.includes("clean") || lower.includes("pest")) return "https://img.icons8.com/3d-fluency/512/broom.png";
  if (lower.includes("ac ") || lower.includes("appliance")) return "https://img.icons8.com/3d-fluency/512/air-conditioner.png";
  if (lower.includes("electric") || lower.includes("plumb") || lower.includes("carpent")) return "https://img.icons8.com/3d-fluency/512/wrench.png";
  if (lower.includes("paint") || lower.includes("wall")) return "https://img.icons8.com/3d-fluency/512/paint-roller.png";
  return "https://img.icons8.com/3d-fluency/512/spray.png";
};

const AllServicesModal = ({ categories, onClose, selectedLocation, initialCategoryId }) => {
  const [allServices, setAllServices] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(initialCategoryId || (categories && categories.length > 0 ? (categories[0]._id || categories[0].id) : null));
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const promises = categories.map(cat => fetchServicesByCategory(cat._id, 1, 10));
        const results = await Promise.all(promises);
        
        const servicesMap = {};
        categories.forEach((cat, index) => {
          if (results[index].success) {
            servicesMap[cat._id] = results[index].data;
          }
        });
        setAllServices(servicesMap);
      } catch (err) {
        console.error("Failed to fetch all services:", err);
      } finally {
        setLoading(false);
      }
    };
    
    if (categories && categories.length > 0) {
      fetchAll();
      if (initialCategoryId) {
        setActiveTab(initialCategoryId);
      } else if (!activeTab) {
        setActiveTab(categories[0]._id || categories[0].id);
      }
    }
  }, [categories, initialCategoryId]);

  const modalVariants = {
    hidden: { y: "100%", opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { type: "spring", damping: 25, stiffness: 200 }
    },
    exit: { y: "100%", opacity: 0, transition: { duration: 0.2 } }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center sm:p-4 bg-slate-900/40 backdrop-blur-md">
      
      {/* Modal Container */}
      <motion.div 
        variants={modalVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        className="relative w-full h-[90vh] sm:h-[85vh] max-w-5xl bg-white rounded-t-[2rem] sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden"
      >
        
        {/* Header with Close */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-white z-10 shrink-0">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">All Services</h2>
          <button 
            onClick={onClose}
            className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
          >
            <X size={20} strokeWidth={2.5} />
          </button>
        </div>

        <div className="flex flex-col sm:flex-row flex-1 overflow-hidden">
          {/* Sidebar Tabs */}
          <div className="sm:w-64 bg-slate-50 flex sm:flex-col overflow-x-auto sm:overflow-y-auto border-b sm:border-b-0 sm:border-r border-slate-100 shrink-0 [&::-webkit-scrollbar]:hidden">
            {categories.map(cat => (
              <button
                key={cat._id}
                onClick={() => setActiveTab(cat._id)}
                className={`flex-shrink-0 text-left px-5 py-4 text-sm font-semibold transition-all relative ${
                  activeTab === cat._id 
                    ? 'text-[#2563EB] bg-white' 
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                }`}
              >
                {cat.name}
                {activeTab === cat._id && (
                  <motion.div 
                    layoutId="activeTabIndicator"
                    className="absolute bottom-0 left-0 w-full h-0.5 sm:w-1 sm:h-full sm:top-0 bg-[#2563EB]"
                  />
                )}
              </button>
            ))}
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-6 sm:p-8 bg-white">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="w-10 h-10 border-4 border-slate-200 border-t-[#2563EB] rounded-full animate-spin"></div>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                {categories.map((cat) => {
                  if (cat._id !== activeTab) return null;
                  const catServices = allServices[cat._id] || [];
                  const catImage = getCategoryFallbackImage(cat.name);
                  
                  return (
                    <motion.div 
                      key={cat._id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                    >
                      <h3 className="text-2xl font-bold text-slate-900 mb-8">{cat.name}</h3>
                      
                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4 sm:gap-6">
                        {catServices.map((service, idx) => {
                          let serviceIcon = catImage;
                          const sName = service.name.toLowerCase();
                          
                          if (sName.includes('hair') || sName.includes('cut')) serviceIcon = "https://img.icons8.com/3d-fluency/512/hair-dryer.png";
                          else if (sName.includes('massage') || sName.includes('spa')) serviceIcon = "https://img.icons8.com/3d-fluency/512/spa.png";
                          else if (sName.includes('facial') || sName.includes('makeup')) serviceIcon = "https://img.icons8.com/3d-fluency/512/comb.png";
                          else if (sName.includes('ac ') || sName.includes('repair')) serviceIcon = "https://img.icons8.com/3d-fluency/512/air-conditioner.png";
                          else if (sName.includes('clean') || sName.includes('sofa')) serviceIcon = "https://img.icons8.com/3d-fluency/512/sofa.png";
                          else if (sName.includes('pest') || sName.includes('bug')) serviceIcon = "https://img.icons8.com/3d-fluency/512/bug.png";
                          else if (sName.includes('plumb') || sName.includes('pipe') || sName.includes('water')) serviceIcon = "https://img.icons8.com/3d-fluency/512/washing-machine.png";
                          else if (sName.includes('electric') || sName.includes('switch')) serviceIcon = "https://img.icons8.com/3d-fluency/512/drill.png";
                          else if (sName.includes('paint') || sName.includes('wall')) serviceIcon = "https://img.icons8.com/3d-fluency/512/paint-roller.png";
                          else if (sName.includes('machine') || sName.includes('appliance')) serviceIcon = "https://img.icons8.com/3d-fluency/512/washing-machine.png";
                          else {
                            const fallbacks = [
                              "https://img.icons8.com/3d-fluency/512/spray.png",
                              "https://img.icons8.com/3d-fluency/512/broom.png",
                              "https://img.icons8.com/3d-fluency/512/wrench.png",
                              "https://img.icons8.com/3d-fluency/512/barbershop.png"
                            ];
                            serviceIcon = fallbacks[idx % fallbacks.length];
                          }

                          return (
                            <motion.div 
                              whileHover={{ y: -4, scale: 1.02 }}
                              whileTap={{ scale: 0.95 }}
                              key={service._id} 
                              className="flex flex-col items-center cursor-pointer group"
                              onClick={() => {
                                onClose();
                                navigate(`/vendors?serviceId=${service._id}&location=${selectedLocation}`);
                              }}
                            >
                              <div className="w-full aspect-square max-w-[100px] bg-slate-50 rounded-2xl flex items-center justify-center p-3 sm:p-4 mb-3 border border-slate-100 group-hover:border-[#2563EB]/20 group-hover:bg-[#EFF6FF] transition-colors shadow-sm">
                                <img 
                                  src={serviceIcon} 
                                  alt={service.name} 
                                  className="w-full h-full object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-110"
                                />
                              </div>
                              <span className="text-xs sm:text-sm text-center text-slate-700 font-medium group-hover:text-[#2563EB] transition-colors line-clamp-2">
                                {service.name}
                              </span>
                            </motion.div>
                          );
                        })}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AllServicesModal;
