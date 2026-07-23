import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import TestimonialsMarqueeSection from '../components/TestimonialsMarqueeSection';
import { Star, ThumbsUp, ShieldCheck } from 'lucide-react';

const ReviewsPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FDE8D9] via-[#F4F7FB] to-[#D5EAFA] flex flex-col">
      <Navbar />

      <main className="flex-1 w-full pt-0">
        <TestimonialsMarqueeSection />

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="bg-gradient-to-br from-[#EFF6FF] to-white p-8 md:p-12 rounded-3xl border border-[#2563EB]/20 shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="space-y-3 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 text-amber-400">
                {[...Array(5)].map((_, i) => <Star key={i} size={24} className="fill-amber-400" />)}
                <span className="text-slate-900 font-extrabold text-2xl ml-2">4.9 / 5.0</span>
              </div>
              <h3 className="text-2xl font-bold text-[#0F172A]">Over 15,000+ Happy Customers Served</h3>
              <p className="text-slate-600 text-sm font-medium">98% of customers rate our verified home service professionals 5 stars for quality, punctuality, and behavior.</p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
                <ShieldCheck size={28} className="text-[#2563EB]" />
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase">Verification</p>
                  <p className="text-sm font-bold text-slate-900">100% Genuine Reviews</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default ReviewsPage;
