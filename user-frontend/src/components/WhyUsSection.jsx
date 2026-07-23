import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';

const carouselImages = [
  {
    url: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800&auto=format&fit=crop",
    alt: "Professional Cleaner"
  },
  {
    url: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&auto=format&fit=crop",
    alt: "AC Technician"
  },
  {
    url: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&auto=format&fit=crop",
    alt: "Plumbing Expert"
  },
  {
    url: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&auto=format&fit=crop",
    alt: "Home Care Specialist"
  }
];

const WhyUsSection = ({ onContactClick }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? carouselImages.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === carouselImages.length - 1 ? 0 : prev + 1));
  };

  const features = [
    "Verified & Skilled Professionals",
    "Transparent Pricing, No Hidden Costs",
    "On-Time Service Guarantee",
    "24/7 Customer Support"
  ];

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        
        {/* Left Card: Image Carousel */}
        <div className="relative w-full h-[380px] md:h-[460px] rounded-[36px] overflow-hidden shadow-sm group">
          <AnimatePresence mode="wait">
            <motion.img
              key={currentIndex}
              src={carouselImages[currentIndex].url}
              alt={carouselImages[currentIndex].alt}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="w-full h-full object-cover"
            />
          </AnimatePresence>

          {/* Left Arrow Button */}
          <button
            type="button"
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 backdrop-blur-md border border-white/40 flex items-center justify-center text-slate-800 shadow-lg hover:bg-white hover:scale-110 active:scale-95 transition-all z-10"
            aria-label="Previous Slide"
          >
            <ChevronLeft size={22} strokeWidth={2.5} />
          </button>

          {/* Right Arrow Button */}
          <button
            type="button"
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 backdrop-blur-md border border-white/40 flex items-center justify-center text-slate-800 shadow-lg hover:bg-white hover:scale-110 active:scale-95 transition-all z-10"
            aria-label="Next Slide"
          >
            <ChevronRight size={22} strokeWidth={2.5} />
          </button>

          {/* Slide Indicator Dots */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10 bg-black/30 backdrop-blur-md px-3 py-1.5 rounded-full">
            {carouselImages.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`transition-all duration-300 rounded-full ${
                  currentIndex === idx ? "w-6 h-2 bg-white" : "w-2 h-2 bg-white/50"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Right Card: Content Box */}
        <div className="bg-[#EAF5ED] rounded-[36px] p-8 md:p-12 flex flex-col justify-between border border-[#D5EADB]/60 shadow-sm">
          <div>
            <h2 className="text-3xl md:text-4xl lg:text-[40px] font-extrabold text-[#0F172A] tracking-tight leading-[1.2] mb-4">
              The Reasons People Count On Us
            </h2>
            <p className="text-slate-600 text-sm md:text-base font-medium leading-relaxed mb-8">
              We're More Than Just A Service Platform — We're Your Trusted Partner For Spotless Homes, Expert Repairs, And Daily Peace Of Mind.
            </p>

            {/* Checklist */}
            <div className="space-y-4 mb-8">
              {features.map((feature, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-slate-900 shadow-sm shrink-0">
                    <Check size={14} strokeWidth={3} />
                  </div>
                  <span className="text-sm md:text-base font-bold text-slate-800">
                    {feature}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Button */}
          <div>
            <button
              type="button"
              onClick={onContactClick}
              className="bg-[#0F172A] hover:bg-black text-white font-bold text-sm md:text-base px-8 py-3.5 rounded-full transition-all duration-300 shadow-md hover:shadow-xl active:scale-95 w-fit"
            >
              Get In Touch
            </button>
          </div>
        </div>

      </div>
    </section>
  );
};

export default WhyUsSection;
