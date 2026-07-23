import React from 'react';
import Navbar from '../components/Navbar';
import { motion } from 'framer-motion';
import { ShieldCheck, Award, Users, Clock, Star, CheckCircle2, Code, GraduationCap } from 'lucide-react';
import { fadeInUp, staggerContainer } from '../utils/animations';

const AboutPage = () => {
  const stats = [
    { value: '15K+', label: 'Homes Served', icon: Users },
    { value: '500+', label: 'Certified Pros', icon: Award },
    { value: '95%', label: 'On-Time Service', icon: Clock },
    { value: '4.9/5', label: 'Customer Rating', icon: Star },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FDE8D9] via-[#F4F7FB] to-[#D5EAFA] flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 w-full">
        {/* Hero Header */}
        <section className="w-full bg-gradient-to-br from-[#FDE8D9] via-[#F4F7FB] to-[#D5EAFA] pt-24 pb-16 md:pt-20 md:pb-24 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
            <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="max-w-3xl mx-auto space-y-4">
              <motion.span variants={fadeInUp} className="text-xs font-bold text-[#2563EB] uppercase tracking-widest bg-[#EFF6FF] px-4 py-1.5 rounded-full border border-[#2563EB]/20">
                About Do It Company
              </motion.span>
              <motion.h1 variants={fadeInUp} className="text-4xl md:text-5xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
                Reliable Home Services, Brought Straight To Your Doorstep.
              </motion.h1>
              <motion.p variants={fadeInUp} className="text-slate-600 text-base md:text-lg font-medium leading-relaxed">
                We are on a mission to redefine home services with background-verified experts, upfront transparent pricing, and an unwavering commitment to quality.
              </motion.p>
            </motion.div>
          </div>
        </section>

        {/* Stats Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20 mb-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {stats.map((stat, idx) => (
              <div key={idx} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 text-center flex flex-col items-center justify-center">
                <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mb-3">
                  <stat.icon size={22} />
                </div>
                <h3 className="text-3xl font-extrabold text-[#0F172A]">{stat.value}</h3>
                <p className="text-xs md:text-sm font-semibold text-slate-500 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Founder & Leadership Section (Clean Open Flow, No Outer Box) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            
            {/* Founder Image */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-64 h-80 sm:w-72 sm:h-96 rounded-3xl overflow-hidden shadow-2xl border-4 border-white group bg-slate-100">
                <img 
                  src="/founder.png" 
                  alt="Vaibhav Sharma - Founder & Director" 
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-center">
                  <span className="text-xs font-extrabold uppercase tracking-widest text-[#2563EB] bg-white px-3.5 py-1.5 rounded-full shadow-md">
                    Founder & Director
                  </span>
                </div>
              </div>
            </div>

            {/* Founder Details */}
            <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#0F172A]">
                Vaibhav Sharma
              </h2>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <span className="bg-white border border-slate-200 text-[#2563EB] px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm">
                  <Code size={16} /> Software Engineer
                </span>
                <span className="bg-white border border-slate-200 text-indigo-600 px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm">
                  <GraduationCap size={16} /> Master of Computer Applications (MCA)
                </span>
              </div>

              <p className="text-slate-600 text-base md:text-lg leading-relaxed font-medium pt-2">
                "Our mission is to empower households across India by combining world-class technology with verified professional talent. We are committed to building a transparent, safe, and dependable platform for all home care needs."
              </p>

              <div className="pt-4 border-t border-slate-200/80 flex items-center justify-center lg:justify-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#0F172A] p-1.5 shadow-md overflow-hidden flex items-center justify-center shrink-0">
                  <img src="/logo.png" alt="Do It Company Logo" className="w-full h-full object-contain" />
                </div>
                <div>
                  <span className="font-extrabold text-lg text-[#0F172A] tracking-tight leading-none block">
                    Do It <span className="text-[#2563EB]">Company</span>
                  </span>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">Founder & Managing Director</p>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* Mission & Guarantees */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 mb-20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <span className="text-xs font-bold text-[#2563EB] uppercase tracking-widest">Why We Stand Out</span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-[#0F172A] tracking-tight">
                Built On Trust, Convenience, And Professional Excellence.
              </h2>
              <p className="text-slate-600 text-base font-medium leading-relaxed">
                Every service professional in our network undergoes thorough background verification and skill tests. We believe in complete transparency — no hidden fees, no last-minute surprises.
              </p>
              <div className="space-y-3 pt-2">
                {[
                  "100% Background-Verified Professionals",
                  "Upfront & Clear Fixed Pricing",
                  "On-Time Arrival Guarantee",
                  "Dedicated 24/7 Customer Support Team"
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <CheckCircle2 size={18} className="text-[#2563EB] shrink-0" />
                    <span className="text-slate-800 font-bold text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#EFF6FF] to-white p-8 md:p-12 rounded-3xl border border-[#2563EB]/20 shadow-xl space-y-6">
              <div className="w-14 h-14 bg-[#2563EB] text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                <ShieldCheck size={28} />
              </div>
              <h3 className="text-2xl font-bold text-[#0F172A]">Our Quality Guarantee</h3>
              <p className="text-slate-600 text-sm leading-relaxed font-medium">
                If you're not completely satisfied with our service, our team will revisit and resolve the issue free of charge. Your satisfaction is our top priority.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default AboutPage;
