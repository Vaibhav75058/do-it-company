import React from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

const reviews = [
  {
    id: 1,
    text: "Quick, reliable, and professional! I booked an AC repair online and within 30 minutes the technician arrived, identified the issue, and fixed it right away.",
    name: "Daniel K.",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop",
    rating: 5
  },
  {
    id: 2,
    text: "The cleaning team exceeded my expectations. They arrived on time, worked with attention to detail, and left my entire home sparkling clean. It honestly feels like I'm living in a brand-new house.",
    name: "Sarah M.",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop",
    rating: 5
  },
  {
    id: 3,
    text: "What I appreciate most is the combination of affordable pricing and trustworthy professionals. They explained everything clearly, charged exactly what was promised.",
    name: "Priya S.",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop",
    rating: 5
  },
  {
    id: 4,
    text: "Booking a plumber was so effortless. They fixed our bathroom leak in no time and even cleaned up after themselves. 10/10 service!",
    name: "Rohan Sharma",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop",
    rating: 5
  },
  {
    id: 5,
    text: "The sofa deep cleaning transformed our living room. It looks and smells completely brand new. Exceptional quality and super polite staff!",
    name: "Ananya Roy",
    avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop",
    rating: 5
  }
];

// Duplicate list for infinite smooth loop
const infiniteReviews = [...reviews, ...reviews, ...reviews];

const TestimonialsMarqueeSection = () => {
  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 overflow-hidden">
      
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="max-w-lg">
          <h2 className="text-3xl md:text-4xl lg:text-[44px] font-extrabold text-[#0F172A] tracking-tight leading-[1.15]">
            Loved By Thousands Of<br />Happy Homeowners
          </h2>
        </div>
        
        <div className="max-w-md">
          <p className="text-sm md:text-base text-slate-500 font-medium leading-relaxed">
            "Every day, families rely on us to handle their cleaning, repairs, and home maintenance needs with care and professionalism — that's why thousands of homeowners continue to choose and recommend our services."
          </p>
        </div>
      </div>

      {/* Auto-scrolling Infinite Marquee */}
      <div className="relative w-full overflow-hidden">
        {/* Soft edge gradients */}
        <div className="absolute top-0 bottom-0 left-0 w-12 bg-gradient-to-r from-[#FAFBFC] to-transparent z-10 pointer-events-none" />
        <div className="absolute top-0 bottom-0 right-0 w-12 bg-gradient-to-l from-[#FAFBFC] to-transparent z-10 pointer-events-none" />

        <motion.div
          className="flex items-center gap-6 w-max"
          animate={{ x: ["0%", "-33.333%"] }}
          transition={{
            repeat: Infinity,
            ease: "linear",
            duration: 25,
          }}
          whileHover={{ animationPlayState: "paused" }}
        >
          {infiniteReviews.map((item, index) => (
            <div
              key={`${item.id}-${index}`}
              className="bg-[#F1F3F5] hover:bg-white rounded-3xl md:rounded-[28px] p-5 md:p-8 border border-slate-200/60 hover:border-slate-300 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between w-[260px] sm:w-[320px] md:w-[400px] shrink-0 min-h-[180px] md:min-h-[260px]"
            >
              {/* Review Text */}
              <p className="text-slate-700 text-xs sm:text-sm md:text-base leading-relaxed font-medium mb-4 md:mb-6">
                "{item.text}"
              </p>

              {/* Author & Rating */}
              <div className="flex items-center gap-3 mt-auto">
                <img
                  src={item.avatar}
                  alt={item.name}
                  className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-sm"
                />
                <div>
                  <h4 className="font-bold text-slate-900 text-sm md:text-base leading-none">
                    {item.name}
                  </h4>
                  <div className="flex items-center gap-1 mt-1">
                    {[...Array(item.rating)].map((_, i) => (
                      <Star key={i} size={13} className="fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>

    </section>
  );
};

export default TestimonialsMarqueeSection;
