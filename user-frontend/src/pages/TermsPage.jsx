import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const TermsPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FDE8D9] via-[#F4F7FB] to-[#D5EAFA] flex flex-col">
      <Navbar />

      <main className="flex-1 w-full">
        <section className="w-full bg-gradient-to-br from-[#FDE8D9] via-[#F4F7FB] to-[#D5EAFA] pt-24 pb-16 md:pt-20 md:pb-20 text-center">
          <div className="max-w-4xl mx-auto px-4">
            <span className="text-xs font-bold text-[#2563EB] uppercase tracking-widest bg-[#EFF6FF] px-4 py-1.5 rounded-full border border-[#2563EB]/20">
              Legal & Policy
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold text-[#0F172A] tracking-tight mt-4 mb-3">
              Terms & Conditions
            </h1>
            <p className="text-slate-600 text-base font-medium">
              Please read these terms carefully before using our platform.
            </p>
          </div>
        </section>

        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="bg-white p-8 md:p-12 rounded-3xl border border-slate-100 shadow-xl space-y-8 text-slate-700 leading-relaxed font-medium">
            <div>
              <h2 className="text-xl font-bold text-[#0F172A] mb-3">1. Acceptance of Terms</h2>
              <p className="text-sm">
                By accessing and using Do It Company's platform, you agree to comply with and be bound by these Terms & Conditions. If you do not agree to these terms, please do not use our services.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#0F172A] mb-3">2. Service Bookings & Cancellations</h2>
              <p className="text-sm">
                Bookings can be made through our web application. Cancellations or rescheduling can be performed free of charge up to 2 hours prior to the scheduled service appointment.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#0F172A] mb-3">3. Professional Conduct & Quality Standard</h2>
              <p className="text-sm">
                All professionals on our platform are independent service providers who have passed background verification. We enforce strict quality standards for all completed work.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#0F172A] mb-3">4. Payments & Refunds</h2>
              <p className="text-sm">
                Payments can be made online via supported payment gateways or cash upon service completion. Refund requests are evaluated case-by-case under our Service Quality Guarantee.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default TermsPage;
