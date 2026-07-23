import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const PrivacyPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FDE8D9] via-[#F4F7FB] to-[#D5EAFA] flex flex-col">
      <Navbar />

      <main className="flex-1 w-full">
        <section className="w-full bg-gradient-to-br from-[#FDE8D9] via-[#F4F7FB] to-[#D5EAFA] pt-24 pb-16 md:pt-20 md:pb-20 text-center">
          <div className="max-w-4xl mx-auto px-4">
            <span className="text-xs font-bold text-[#2563EB] uppercase tracking-widest bg-[#EFF6FF] px-4 py-1.5 rounded-full border border-[#2563EB]/20">
              Data Protection
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold text-[#0F172A] tracking-tight mt-4 mb-3">
              Privacy Policy
            </h1>
            <p className="text-slate-600 text-base font-medium">
              How we collect, protect, and use your personal information.
            </p>
          </div>
        </section>

        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="bg-white p-8 md:p-12 rounded-3xl border border-slate-100 shadow-xl space-y-8 text-slate-700 leading-relaxed font-medium">
            <div>
              <h2 className="text-xl font-bold text-[#0F172A] mb-3">1. Information Collection</h2>
              <p className="text-sm">
                We collect essential personal information (such as name, phone number, address, and email) solely to facilitate home service bookings and dispatch verified professionals to your location.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#0F172A] mb-3">2. Data Security & Encryption</h2>
              <p className="text-sm">
                Your personal data is protected using industry-standard SSL encryption and secure servers. We never sell or rent your personal information to third parties.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#0F172A] mb-3">3. Communication</h2>
              <p className="text-sm">
                We use your contact details to send booking updates, service notifications, and essential customer support messages regarding your appointments.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default PrivacyPage;
