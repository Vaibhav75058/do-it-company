import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchServicesByCategory } from '../services/api';
import { Star, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

const CategorySection = ({ category, selectedLocation, onViewAllClick }) => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const getServices = async () => {
      try {
        const res = await fetchServicesByCategory(category._id, 1, 4);
        if (res.success) {
          setServices(res.data);
        }
      } catch (err) {
        console.error("Failed to load services for category", category.name);
      } finally {
        setLoading(false);
      }
    };
    getServices();
  }, [category._id]);

  if (loading) {
    return (
      <div className="mb-16">
        <div className="h-8 w-64 bg-slate-200 rounded-lg animate-pulse mb-6"></div>
        <div className="flex gap-6 overflow-hidden">
          {[1,2,3,4].map(i => <div key={i} className="min-w-[280px] h-64 rounded-2xl bg-slate-100 animate-pulse"></div>)}
        </div>
      </div>
    );
  }

  if (services.length === 0) return null;

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <motion.section 
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-100px" }}
      className="mb-16 md:mb-24"
    >
      <div className="flex items-center justify-between mb-6 md:mb-8 px-1">
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">{category.name} <span className="text-slate-900 font-extrabold">Services</span></h2>
        <button 
          onClick={() => onViewAllClick ? onViewAllClick(category) : navigate(`/vendors?category=${category._id}&location=${selectedLocation}`)}
          className="group flex items-center gap-2 text-sm font-semibold text-[#2563EB] hover:text-blue-800 transition-colors"
        >
          View All <span className="transform transition-transform group-hover:translate-x-1">→</span>
        </button>
      </div>
      
      <motion.div 
        variants={containerVariants}
        className="grid grid-cols-2 md:flex gap-3 md:gap-6 overflow-x-visible md:overflow-x-auto pb-4 md:pb-8 -mx-1 px-1 md:-mx-4 md:px-4 md:snap-x md:snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      >
        {services.map((service) => (
          <motion.div 
            variants={itemVariants}
            key={service._id}
            onClick={() => navigate(`/vendors?serviceId=${service._id}&location=${selectedLocation}`)}
            className="group relative flex flex-col cursor-pointer w-full md:min-w-[300px] md:w-[300px] md:snap-center shrink-0 rounded-2xl overflow-hidden bg-white border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300"
          >
            <div className="relative w-full aspect-[4/3] overflow-hidden bg-slate-100">
              <img 
                src={service.image ? (service.image.startsWith('http') ? service.image : `http://${window.location.hostname}:5000${service.image}`) : "/images/placeholder_service.jpg"} 
                alt={service.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "https://img.icons8.com/3d-fluency/512/spray.png";
                  e.target.className = "w-1/2 h-1/2 object-contain absolute top-1/4 left-1/4 opacity-50 drop-shadow-sm";
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80" />
              
              <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                <Star size={12} className="fill-amber-400 text-amber-400" />
                <span className="text-xs font-bold text-slate-800">4.8</span>
              </div>
              
              <div className="absolute top-3 right-3 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1 text-white border border-white/20">
                <Clock size={12} />
                <span className="text-xs font-medium">45m</span>
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-4 transform transition-transform duration-300 group-hover:-translate-y-2">
                <h3 className="font-bold text-lg text-white mb-1 line-clamp-1 drop-shadow-md">{service.name}</h3>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white/90 text-sm">₹{service.basePrice}</span>
                  <span className="text-xs font-bold text-white bg-[#2563EB] px-3 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-lg">
                    Book Now
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </motion.section>
  );
};

export default CategorySection;
