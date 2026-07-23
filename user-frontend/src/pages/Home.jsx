import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchCategories, fetchServicesByCategory, fetchMostBookedServices } from '../services/api';
import CategoryCard from '../components/CategoryCard';
import CategorySection from '../components/CategorySection';
import BrandLoader from '../components/BrandLoader';
import { Search, MapPin, Star, ShieldCheck, ArrowRight, X, ChevronRight, CheckCircle2, Clock, Users, Award, Zap, ArrowUpRight, Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AllServicesModal from '../components/AllServicesModal';
import TestimonialsMarqueeSection from '../components/TestimonialsMarqueeSection';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeInUp, staggerContainer, scaleIn, slideInLeft, slideInRight, hoverLift, tapShrink, scrollViewport, modalBackdrop, modalContent } from '../utils/animations';

const Home = () => {
  const navigate = useNavigate();
  // Try to load from localStorage first for instant render
  const cachedCat = JSON.parse(localStorage.getItem('doit_categories')) || [];
  const cachedMb = JSON.parse(localStorage.getItem('doit_mostBooked')) || [];

  const [categoriesList, setCategoriesList] = useState(cachedCat);
  const [mostBookedList, setMostBookedList] = useState(cachedMb);
  const [servicesList, setServicesList] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [loading, setLoading] = useState(cachedCat.length === 0 || cachedMb.length === 0);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('New Delhi');
  const [showSubServicePopup, setShowSubServicePopup] = useState(false);
  const [showAllServicesModal, setShowAllServicesModal] = useState(false);
  const animatedServices = [
    "AC Repair & Servicing",
    "Women's Salon & Spa",
    "Men's Haircut & Grooming",
    "Full House Deep Cleaning",
    "Plumbing & Electrician",
    "Wall Painting & Waterproofing",
    "Pest Control & Sanitization",
    "Washing Machine Repair"
  ];

  const [serviceIndex, setServiceIndex] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentService = animatedServices[serviceIndex];
    let timer;

    if (!isDeleting) {
      if (typedText.length < currentService.length) {
        timer = setTimeout(() => {
          setTypedText(currentService.slice(0, typedText.length + 1));
        }, 60);
      } else {
        timer = setTimeout(() => {
          setIsDeleting(true);
        }, 1500);
      }
    } else {
      if (typedText.length > 0) {
        timer = setTimeout(() => {
          setTypedText(currentService.slice(0, typedText.length - 1));
        }, 30);
      } else {
        setIsDeleting(false);
        setServiceIndex((prev) => (prev + 1) % animatedServices.length);
      }
    }

    return () => clearTimeout(timer);
  }, [typedText, isDeleting, serviceIndex]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = searchQuery.trim() || animatedServices[serviceIndex];
    navigate(`/vendors?query=${encodeURIComponent(query)}`);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, mostBookedRes] = await Promise.all([
          fetchCategories(),
          fetchMostBookedServices(4)
        ]);

        if (catRes.success) {
          const catData = Array.isArray(catRes.data) ? catRes.data : (catRes.data?.data || []);
          setCategoriesList(catData);
          localStorage.setItem('doit_categories', JSON.stringify(catData));
        }
        if (mostBookedRes.success) {
          const mbData = Array.isArray(mostBookedRes.data) ? mostBookedRes.data : (mostBookedRes.data?.data || []);
          setMostBookedList(mbData);
          localStorage.setItem('doit_mostBooked', JSON.stringify(mbData));
        }

      } catch (err) {
        setError('Failed to load initial data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleCategorySelect = (category) => {
    if (!category) return;
    setSelectedCategory(category);
    setShowAllServicesModal(true);
  };

  const handleServiceSelect = (serviceId) => {
    setShowSubServicePopup(false);
    navigate(`/vendors?serviceId=${serviceId}`);
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-[#FAFBFC] z-[9999] flex items-center justify-center">
        <BrandLoader fullScreen={false} />
      </div>
    );
  }

  const stats = [
    { value: '15K+', label: 'Homes Served', icon: Users },
    { value: '500+', label: 'Certified Pros', icon: Award },
    { value: '95%', label: 'On-Time Service', icon: Clock },
    { value: '4.9/5', label: 'Customer Rating', icon: Star },
  ];

  const features = [
    { title: 'Verified & Skilled Professionals', desc: 'Every service partner goes through rigorous background verification and skill assessment.', icon: ShieldCheck },
    { title: 'Transparent Pricing', desc: 'Know exactly what you pay. No hidden charges, no surprises — just clear, upfront pricing.', icon: Zap },
    { title: 'On-Time Guarantee', desc: 'We value your time. Our professionals arrive at the scheduled time, every single time.', icon: Clock },
    { title: '24/7 Customer Support', desc: 'Got a question or concern? Our support team is available around the clock to help you.', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FDE8D9] via-[#F4F7FB] to-[#D5EAFA] flex flex-col">
      <Navbar />

      <main className="flex-1 w-full">

        {/* ============================================
            HERO SECTION
            ============================================ */}
        <section className="w-full min-h-[90vh] bg-gradient-to-br from-[#FDE8D9] via-[#F4F7FB] to-[#D5EAFA] relative overflow-hidden flex items-center pt-16 lg:pt-20 pb-8 lg:pb-12">
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-center justify-between">

              {/* Left Column */}
              <motion.div 
                className="w-full lg:w-[55%] space-y-5 md:space-y-6"
                initial="hidden"
                animate="visible"
                variants={staggerContainer}
              >
                <motion.h1 variants={fadeInUp} className="text-4xl md:text-5xl lg:text-[60px] font-extrabold text-[#111827] leading-[1.1] tracking-tight">
                  Reliable Home<br/>Services, Right at<br/>your doorstep
                </motion.h1>

                <motion.p variants={fadeInUp} className="text-base md:text-lg text-slate-600 max-w-lg leading-relaxed font-medium">
                  From Cleaning And Repairs To Expert Maintenance — Book Trusted Professionals With Just A Click.
                </motion.p>

                {/* Search Bar with Far-Left Search Icon & Animated Typewriter Placeholder */}
                <motion.div variants={fadeInUp} className="w-full">
                  <form onSubmit={handleSearchSubmit} className="flex items-center bg-white rounded-full p-2 shadow-[0_8px_30px_rgba(0,0,0,0.08)] max-w-xl border-2 border-white hover:border-[#2563EB]/40 transition-all">
                    <div className="flex items-center flex-1 px-4 py-2 gap-3">
                      <Search size={22} className="text-[#2563EB] shrink-0" />
                      <input 
                        type="text" 
                        placeholder={`Search for "${typedText}"`}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="flex-1 text-sm sm:text-base font-bold text-slate-800 placeholder-slate-400 outline-none bg-transparent w-full"
                      />
                    </div>
                    <button 
                      type="submit"
                      className="bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:from-[#1D4ED8] hover:to-[#1E40AF] text-white px-7 sm:px-8 py-3 rounded-full font-extrabold text-sm transition-all active:scale-95 shadow-md shadow-blue-500/25 shrink-0"
                    >
                      Search
                    </button>
                  </form>
                </motion.div>

                {/* Nearby Providers Button */}
                <motion.div variants={fadeInUp} className="w-full mt-4">
                  <button 
                    onClick={() => navigate(`/vendors?location=${selectedLocation}`)}
                    className="group inline-flex items-center gap-2 px-6 py-3 bg-white text-[#2563EB] border-2 border-[#2563EB]/20 hover:border-[#2563EB] rounded-2xl font-extrabold text-sm transition-all shadow-sm hover:shadow-md"
                  >
                    <MapPin size={18} className="group-hover:animate-bounce" />
                    Find Nearby Service Providers
                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </motion.div>

                {/* Trust Indicators */}
                <motion.div variants={fadeInUp} className="flex items-center gap-4 pt-2">
                  <div className="flex -space-x-3">
                    {['1','2','3','4'].map((num) => (
                      <img key={num} src={`https://i.pravatar.cc/100?img=${parseInt(num) + 10}`} className="w-10 h-10 rounded-full border-2 border-white object-cover shadow-sm" alt="Customer" />
                    ))}
                  </div>
                  <div className="text-sm font-bold text-slate-700 leading-tight">
                    Rated <span className="text-amber-400">⭐</span> 4.9/5 By Our<br />Customers
                  </div>
                </motion.div>
              </motion.div>

              {/* Right Column */}
              <motion.div 
                className="w-full lg:w-[45%] flex justify-center lg:justify-end items-center relative mt-16 lg:mt-0 px-4 sm:px-0"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
              >
                <div className="relative w-full max-w-[280px] sm:max-w-[340px] lg:max-w-[400px] aspect-square rounded-[32px] sm:rounded-[40px] bg-transparent border-[5px] sm:border-[6px] border-white mx-auto lg:mx-0">
                  
                  {/* Image container extending upwards to let the head pop out! */}
                  <div className="absolute bottom-0 left-0 right-0 h-[125%] overflow-hidden rounded-b-[26px] sm:rounded-b-[32px] rounded-t-none flex items-end justify-center pointer-events-none z-10">
                    {/* Worker Image */}
                    <img 
                      src="/hero_worker_new.png" 
                      alt="Professionals" 
                      className="w-[91%] max-w-none h-auto object-contain object-bottom drop-shadow-xl"
                    />
                  </div>

                  {/* Top Left Floating Badge */}
                  <motion.div 
                    animate={{ y: [0, -8, 0] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                    className="absolute -left-4 sm:-left-8 top-16 sm:top-24 z-20 bg-white p-1.5 sm:p-2 pr-3 sm:pr-4 rounded-full shadow-lg flex items-center gap-2 border border-slate-50"
                  >
                    <img src="https://randomuser.me/api/portraits/women/44.jpg" className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover" alt="Anjali Sharma" />
                    <div>
                      <p className="text-[11px] sm:text-xs font-extrabold text-slate-900 leading-none">Anjali Sharma</p>
                      <p className="text-[9px] sm:text-[10px] font-bold text-amber-500 mt-0.5">⭐ 4.9</p>
                    </div>
                  </motion.div>

                  {/* Bottom Right Floating Badge */}
                  <motion.div 
                    animate={{ y: [0, 8, 0] }}
                    transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut", delay: 1 }}
                    className="absolute -right-2 sm:-right-4 bottom-10 sm:bottom-16 z-20 bg-white p-1.5 sm:p-2 pr-3 sm:pr-4 rounded-full shadow-lg flex items-center gap-2 border border-slate-50"
                  >
                    <img src="https://randomuser.me/api/portraits/men/43.jpg" className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover" alt="Rahul Verma" />
                    <div>
                      <p className="text-[11px] sm:text-xs font-extrabold text-slate-900 leading-none">Rahul Verma</p>
                      <p className="text-[9px] sm:text-[10px] font-bold text-amber-500 mt-0.5">⭐ 5.0</p>
                    </div>
                  </motion.div>

                  {/* Top Right Small Avatar */}
                  <motion.div 
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                    className="absolute -top-3 sm:-top-4 right-8 sm:right-12 z-20 bg-white p-1 rounded-full shadow-md"
                  >
                    <img src="https://i.pravatar.cc/100?img=12" className="w-9 h-9 sm:w-12 sm:h-12 rounded-full object-cover border-2 border-white" alt="Avatar" />
                  </motion.div>

                </div>
              </motion.div>

            </div>
          </div>
        </section>
        {/* Lower Content Wrapper with solid clean background */}
        <div className="bg-[#FAFBFC] w-full">
          {/* ============================================
              CATEGORIES SECTION
              ============================================ */}
          <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={scrollViewport}
              variants={staggerContainer}
            >
              {error ? (
                <div className="text-center py-12 text-rose-500 font-semibold text-sm bg-rose-50 rounded-2xl">{error}</div>
              ) : (
                <motion.div variants={staggerContainer} className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-6">
                  <motion.div variants={fadeInUp} className="col-span-2 lg:col-span-2 flex flex-col justify-center pr-4 mb-4 lg:mb-0">
                    <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-gradient-to-r from-[#EFF6FF] to-[#DBEAFE] border border-[#2563EB]/30 text-[#2563EB] text-sm md:text-base font-black tracking-widest uppercase mb-4 w-fit shadow-sm">
                      <Sparkles size={18} className="text-[#2563EB]" />
                      Our Services
                    </div>
                    <h2 className="text-3xl md:text-4xl lg:text-[40px] font-extrabold text-[#0F172A] leading-[1.18] tracking-tight">
                      Select the service you need and let our expert <span className="text-[#2563EB]">Crew</span> handle the rest.
                    </h2>
                  </motion.div>

                  {/* Real Database Categories */}
                  {categoriesList.map((cat) => (
                    <motion.div key={cat._id || cat.id} variants={fadeInUp} className="h-full flex">
                      <CategoryCard 
                        category={cat} 
                        onClick={() => handleCategorySelect(cat)}
                      />
                    </motion.div>
                  ))}

                  {/* End Card: All Services */}
                  <motion.div variants={fadeInUp} className="h-full flex">
                    <CategoryCard 
                      isAllServices={true} 
                      onClick={() => setShowAllServicesModal(true)}
                    />
                  </motion.div>
                </motion.div>
              )}
            </motion.div>
          </section>

          {/* ============================================
              NEARBY PROVIDERS BANNER
              ============================================ */}
          <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={scrollViewport}
              className="w-full bg-gradient-to-r from-[#2563EB] to-[#1E40AF] rounded-3xl p-8 md:p-12 shadow-2xl overflow-hidden relative"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-[#60A5FA]/20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/4 pointer-events-none"></div>
              
              <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="text-center md:text-left text-white max-w-xl">
                  <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-3">Looking for professionals in your area?</h3>
                  <p className="text-blue-100 font-medium md:text-lg">Skip the category search and browse all top-rated verified partners available near you right now.</p>
                </div>
                <button 
                  onClick={() => navigate(`/vendors?location=${selectedLocation}`)}
                  className="bg-white text-[#2563EB] hover:bg-slate-50 px-8 py-4 rounded-2xl font-extrabold text-base md:text-lg shadow-[0_8px_30px_rgba(255,255,255,0.2)] hover:shadow-[0_15px_40px_rgba(255,255,255,0.3)] transition-all flex items-center gap-2 group whitespace-nowrap shrink-0"
                >
                  <MapPin size={22} className="group-hover:animate-bounce" />
                  View All Nearby Providers
                </button>
              </div>
            </motion.div>
          </section>

          {/* ============================================
              TESTIMONIALS AUTO-SCROLLING MARQUEE SECTION
              ============================================ */}
          <TestimonialsMarqueeSection />

        {/* ============================================
            MOST BOOKED SERVICES
            ============================================ */}
        {mostBookedList.length > 0 && (
          <section className="w-full bg-[#F1F5F9] py-16 md:py-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={scrollViewport}
                variants={staggerContainer}
              >
                <motion.div variants={fadeInUp} className="flex items-end justify-between mb-10">
                  <div>
                    <span className="text-xs font-bold text-[#2563EB] uppercase tracking-widest mb-2 block">Popular Services</span>
                    <h2 className="text-3xl md:text-4xl font-extrabold text-[#0F172A] tracking-tight">Most Booked Services</h2>
                  </div>
                </motion.div>

                <motion.div 
                  variants={staggerContainer}
                  className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 md:gap-6"
                >
                  {mostBookedList.map((service) => (
                    <motion.div 
                      key={service._id}
                      variants={fadeInUp}
                      whileHover={hoverLift}
                      whileTap={tapShrink}
                      onClick={() => handleServiceSelect(service._id)}
                      className="bg-white rounded-2xl overflow-hidden cursor-pointer border border-[#E2E8F0] group"
                    >
                      <div className="w-full aspect-[4/3] bg-[#F1F5F9] overflow-hidden relative">
                        <img 
                          src={service.image ? (service.image.startsWith('http') ? service.image : `http://${window.location.hostname}:5000${service.image}`) : "/images/placeholder_service.jpg"} 
                          alt={service.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "https://img.icons8.com/3d-fluency/512/spray.png";
                            e.target.className = "w-1/2 h-1/2 object-contain absolute top-1/4 left-1/4 opacity-50 drop-shadow-sm";
                          }}
                        />
                        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-white/90 backdrop-blur-sm text-xs font-bold text-[#0F172A]">
                          ₹{service.basePrice}
                        </div>
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold text-lg md:text-[15px] text-[#0F172A] mb-2 line-clamp-2 group-hover:text-[#2563EB] transition-colors">{service.name}</h3>
                        <div className="flex items-center gap-2">
                          <div className="flex gap-0.5">
                            {[1,2,3,4,5].map(i => <Star key={i} size={12} className="fill-amber-400 text-amber-400" />)}
                          </div>
                          <span className="text-sm md:text-xs font-semibold text-slate-500">4.86 (477K)</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              </motion.div>
            </div>
          </section>
        )}

        {/* ============================================
            DYNAMIC CATEGORY SECTIONS
            ============================================ */}
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {categoriesList.map(cat => (
            <CategorySection key={cat._id} category={cat} selectedLocation={selectedLocation} onViewAllClick={handleCategorySelect} />
          ))}
        </div>

        {/* ============================================
            STATISTICS SECTION
            ============================================ */}
        <section className="w-full bg-white py-16 md:py-24 border-y border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={scrollViewport}
              variants={staggerContainer}
            >
              <motion.div variants={fadeInUp} className="text-center mb-14">
                <span className="text-xs font-bold text-[#2563EB] uppercase tracking-widest mb-2 block">Trusted by Thousands</span>
                <h2 className="text-3xl md:text-4xl font-extrabold text-[#0F172A] tracking-tight">Numbers That Speak for Themselves</h2>
              </motion.div>

              <motion.div variants={staggerContainer} className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                  <motion.div 
                    key={i}
                    variants={fadeInUp}
                    className="text-center p-6 md:p-8 rounded-2xl bg-[#FAFBFC] border border-[#E2E8F0] hover:border-[#2563EB]/20 hover:shadow-lg transition-all group"
                  >
                    <div className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-3 md:mb-4 bg-[#EFF6FF] rounded-2xl flex items-center justify-center group-hover:bg-[#2563EB] transition-colors">
                      <stat.icon size={20} className="text-[#2563EB] group-hover:text-white transition-colors" />
                    </div>
                    <div className="text-2xl md:text-4xl font-extrabold text-[#0F172A] mb-1">{stat.value}</div>
                    <div className="text-xs md:text-sm font-medium text-slate-500">{stat.label}</div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ============================================
            WHY CHOOSE US
            ============================================ */}
        <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={scrollViewport}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="text-center mb-10 md:mb-14">
              <span className="text-xs font-bold text-[#2563EB] uppercase tracking-widest mb-2 block">Why Choose Us</span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-[#0F172A] tracking-tight">The Reasons People Count On Us</h2>
              <p className="text-slate-500 mt-3 max-w-2xl mx-auto text-sm md:text-base">We're more than just a service company. We're your daily companion for a well-maintained, hassle-free home.</p>
            </motion.div>

            <motion.div variants={staggerContainer} className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
              {features.map((feat, i) => (
                <motion.div 
                  key={i}
                  variants={fadeInUp}
                  whileHover={hoverLift}
                  className="p-4 md:p-7 rounded-2xl bg-white border border-[#E2E8F0] group cursor-default shadow-sm hover:shadow-md transition-all flex flex-col items-center text-center md:items-start md:text-left"
                >
                  <div className="w-10 h-10 md:w-12 md:h-12 mb-3 md:mb-5 bg-[#EFF6FF] rounded-2xl flex items-center justify-center group-hover:bg-[#2563EB] transition-colors">
                    <feat.icon size={20} className="text-[#2563EB] group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="text-sm md:text-base font-bold text-[#0F172A] mb-1.5 md:mb-2">{feat.title}</h3>
                  <p className="text-[11px] md:text-sm text-slate-500 leading-relaxed line-clamp-3 md:line-clamp-none">{feat.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </section>

        {/* ============================================
            CTA BANNER
            ============================================ */}
        <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 md:pb-24">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={scrollViewport}
            variants={fadeInUp}
            className="bg-gradient-to-r from-[#1E40AF] via-[#2563EB] to-[#3B82F6] rounded-3xl p-10 md:p-16 text-center relative overflow-hidden shadow-2xl shadow-blue-500/25 border border-blue-400/20"
          >
            {/* Glowing background shapes */}
            <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white mb-4 tracking-tight">
                Need Help Today? We're Just a Click Away.
              </h2>
              <p className="text-blue-100 text-base md:text-lg mb-8 max-w-xl mx-auto font-medium leading-relaxed">
                Experience service delivery the way it should be — fast, safe, and simple. Book a professional now.
              </p>
              <motion.button 
                whileHover={{ scale: 1.05, boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.3)' }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setShowAllServicesModal(true)}
                className="bg-white hover:bg-slate-50 text-[#2563EB] px-9 py-4 rounded-2xl font-extrabold text-base transition-all shadow-xl inline-flex items-center gap-2"
              >
                Book a Service Now <ArrowUpRight size={18} />
              </motion.button>
            </div>
          </motion.div>
        </section>

        </div>
      </main>

      {/* ============================================
          SUB-SERVICES POPUP MODAL
          ============================================ */}
      <AnimatePresence>
        {showSubServicePopup && selectedCategory && (
          <motion.div 
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
            {...modalBackdrop}
          >
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowSubServicePopup(false)}></div>
            
            <motion.div 
              className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
              {...modalContent}
            >
              <div className="p-6 border-b border-[#E2E8F0] flex justify-between items-center sticky top-0 bg-white/95 backdrop-blur z-10">
                <div>
                  <h3 className="text-2xl font-extrabold text-[#0F172A]">{selectedCategory.name}</h3>
                  <p className="text-sm text-slate-500 font-medium mt-1">Select a service to view nearby professionals</p>
                </div>
                <button 
                  onClick={() => setShowSubServicePopup(false)}
                  className="w-10 h-10 rounded-xl bg-[#F1F5F9] flex items-center justify-center text-slate-500 hover:bg-slate-200 hover:text-slate-900 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 overflow-y-auto flex-1 bg-[#FAFBFC]">
                {servicesLoading ? (
                  <div className="flex flex-col gap-4">
                    {[1,2,3].map(i => (
                      <div key={i} className="h-24 w-full rounded-2xl shimmer-skeleton"></div>
                    ))}
                  </div>
                ) : servicesList.length === 0 ? (
                  <div className="text-center py-12 flex flex-col items-center">
                    <div className="w-16 h-16 bg-[#F1F5F9] rounded-2xl flex items-center justify-center mb-4">
                      <Search size={24} className="text-slate-400" />
                    </div>
                    <h4 className="text-lg font-bold text-[#0F172A] mb-1">No services found</h4>
                    <p className="text-sm text-slate-500">We couldn't find any services in this category.</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {servicesList.map((service) => (
                      <motion.div 
                        key={service._id || service.id} 
                        onClick={() => handleServiceSelect(service._id || service.id)}
                        whileHover={{ scale: 1.01, boxShadow: '0 8px 24px -6px rgba(0,0,0,0.08)' }}
                        whileTap={tapShrink}
                        className="bg-white p-5 border border-[#E2E8F0] rounded-2xl cursor-pointer hover:border-[#2563EB]/30 transition-all flex justify-between items-center group"
                      >
                        <div className="flex-1 pr-4">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold text-[#0F172A] text-base">{service.name}</h4>
                            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Top Rated</span>
                          </div>
                          <p className="text-slate-500 text-xs mt-1 leading-relaxed line-clamp-2">{service.description}</p>
                          
                          <div className="flex items-center gap-4 mt-3">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                              <Star size={14} className="fill-amber-400 text-amber-400" /> 4.8
                            </div>
                            <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
                            <div className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                              <CheckCircle2 size={14} className="text-[#2563EB]" /> {service.duration} mins
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-3 pl-4 border-l border-[#E2E8F0] shrink-0">
                          <span className="text-lg font-extrabold text-[#0F172A]">
                            ₹{service.basePrice}
                          </span>
                          <div className="px-4 py-2 rounded-xl bg-[#EFF6FF] text-[#2563EB] text-xs font-bold group-hover:bg-[#2563EB] group-hover:text-white transition-colors">
                            Add
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ALL SERVICES FULL MODAL */}
      <AnimatePresence>
        {showAllServicesModal && (
          <AllServicesModal 
            categories={categoriesList} 
            selectedLocation={selectedLocation}
            initialCategoryId={selectedCategory ? (selectedCategory._id || selectedCategory.id) : null}
            onClose={() => {
              setShowAllServicesModal(false);
              setSelectedCategory(null);
            }} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Home;
