import React, { useState, useEffect, useContext } from 'react';
import { useAuth } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import { Wallet as WalletIcon, TrendingUp, TrendingDown, ArrowLeft, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer, tapShrink } from '../utils/animations';

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const Wallet = () => {
  const { vendor, refreshProfile } = useAuth();
  const { socket } = useContext(SocketContext);
  
  const [topupAmount, setTopupAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [loadingTx, setLoadingTx] = useState(true);
  const [earnings, setEarnings] = useState({ grossEarnings: 0, commissionPaid: 0, netEarnings: 0 });

  const fetchTransactions = async () => {
    try {
      setLoadingTx(true);
      const [txRes, earnRes] = await Promise.all([
        api.get('/payments/wallet/transactions'),
        api.get('/vendors/earnings-summary')
      ]);
      if (txRes.data.success) {
        setTransactions(txRes.data.data);
      }
      if (earnRes.data.success) {
        setEarnings(earnRes.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch transactions', error);
    } finally {
      setLoadingTx(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  useEffect(() => {
    if (socket) {
      const handleWalletUpdate = () => {
        refreshProfile();
        fetchTransactions();
      };
      socket.on('wallet_updated', handleWalletUpdate);
      return () => {
        socket.off('wallet_updated', handleWalletUpdate);
      };
    }
  }, [socket, refreshProfile]);

  const handleTopup = async () => {
    const amount = Number(topupAmount);
    if (!amount || amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      const res = await loadRazorpayScript();
      if (!res) {
        alert('Razorpay SDK failed to load. Are you online?');
        return;
      }

      const orderRes = await api.post('/payments/wallet/create-order', { amount });
      const orderData = orderRes.data.data;

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_xxxxxx',
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Vendor Wallet Top-up',
        description: 'Add funds to your wallet to accept more jobs',
        order_id: orderData.orderId,
        handler: async function (response) {
          try {
            const verifyRes = await api.post('/payments/wallet/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              amount: amount
            });

            if (verifyRes.data.success) {
              setTopupAmount('');
              refreshProfile();
              fetchTransactions();
            }
          } catch (err) {
            alert(err.response?.data?.message || 'Payment verification failed');
          }
        },
        prefill: {
          name: vendor?.name || '',
          contact: vendor?.phone || ''
        },
        theme: {
          color: '#2563EB',
        },
      };

      const paymentObject = new window.Razorpay(options);
      
      paymentObject.on('payment.failed', function (response){
        console.error("[Top-up Frontend] Razorpay payment failed response:", response.error);
      });

      paymentObject.open();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to initiate topup');
    } finally {
      setLoading(false);
    }
  };

  const balance = vendor?.walletBalance || 0;
  const isNegative = balance < 0;

  return (
    <div className="min-h-screen bg-[#FAFBFC] p-6 lg:p-10 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link to="/" className="text-[#64748B] hover:text-[#0F172A] transition-colors bg-white p-2 rounded-xl shadow-sm border border-[#E2E8F0]">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-2xl lg:text-3xl font-black text-[#0F172A] flex items-center gap-3">
            Wallet & Earnings
          </h1>
        </div>

        <motion.div variants={staggerContainer} initial="hidden" animate="visible">
          {/* Earnings Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <motion.div variants={fadeInUp} className="bg-white rounded-[24px] p-6 shadow-sm border border-[#E2E8F0]">
              <p className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider mb-3">Gross Earnings</p>
              <div className="text-3xl font-black text-[#0F172A]">
                ₹{Number(earnings.grossEarnings || 0).toFixed(2)}
              </div>
              <p className="text-xs text-[#64748B] mt-2 font-medium">Total job value</p>
            </motion.div>
            
            <motion.div variants={fadeInUp} className="bg-white rounded-[24px] p-6 shadow-sm border border-[#E2E8F0]">
              <p className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider mb-3">Commission Paid</p>
              <div className="text-3xl font-black text-[#E11D48]">
                -₹{Number(earnings.commissionPaid || 0).toFixed(2)}
              </div>
              <p className="text-xs text-[#64748B] mt-2 font-medium">Platform fees</p>
            </motion.div>
            
            <motion.div variants={fadeInUp} className="bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] rounded-[24px] p-6 shadow-md border border-[#1D4ED8]/20">
              <p className="text-xs font-bold text-white/80 uppercase tracking-wider mb-3">Net Earnings</p>
              <div className="text-3xl font-black text-white">
                ₹{Number(earnings.netEarnings || 0).toFixed(2)}
              </div>
              <p className="text-xs text-white/80 mt-2 font-medium">Your take-home</p>
            </motion.div>
          </div>

          {/* Wallet Balance & Top-up */}
          <motion.div variants={fadeInUp} className="bg-white rounded-[24px] p-8 shadow-sm border border-[#E2E8F0] mb-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-10">
              <div className="text-center md:text-left">
                <p className="text-sm font-bold text-[#94A3B8] uppercase tracking-wider mb-4">Available Balance</p>
                <div className={`text-5xl font-black flex items-center justify-center md:justify-start gap-3 ${isNegative ? 'text-[#E11D48]' : 'text-[#059669]'}`}>
                  ₹{Number(Math.abs(balance)).toFixed(2)}
                  {isNegative ? <TrendingDown size={36} /> : <TrendingUp size={36} />}
                </div>
                {isNegative && (
                  <div className="mt-4 bg-[#E11D48]/10 border border-[#E11D48]/20 text-[#E11D48] px-5 py-3 rounded-xl text-sm font-semibold max-w-md">
                    Your balance is negative. Clear dues (₹{Number(Math.abs(balance)).toFixed(2)}) to accept new jobs.
                  </div>
                )}
              </div>

              <div className="w-full md:w-auto bg-[#FAFBFC] p-6 rounded-2xl border border-[#E2E8F0] min-w-[320px]">
                <h3 className="font-bold text-[#0F172A] mb-4 flex items-center gap-2">
                  <WalletIcon size={18} className="text-[#2563EB]" /> Add Funds
                </h3>
                <div className="flex flex-col gap-4">
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0F172A] font-black">₹</span>
                    <input 
                      type="number" 
                      placeholder="Enter amount"
                      value={topupAmount}
                      onChange={(e) => setTopupAmount(e.target.value)}
                      className="w-full pl-9 pr-4 py-3 rounded-xl border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] font-bold text-[#0F172A] transition-all bg-white shadow-sm"
                    />
                  </div>
                  <div className="flex gap-2">
                    {[500, 1000, 2000].map(amt => (
                      <button key={amt} onClick={() => setTopupAmount(amt)} className="flex-1 py-2 bg-white border border-[#E2E8F0] rounded-lg text-xs font-bold text-[#64748B] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors shadow-sm">
                        +₹{amt}
                      </button>
                    ))}
                  </div>
                  <motion.button 
                    variants={tapShrink}
                    whileHover="hover"
                    whileTap="tap"
                    onClick={handleTopup}
                    disabled={loading || !topupAmount}
                    className="w-full bg-[#0F172A] hover:bg-[#1e293b] text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-md disabled:opacity-50 mt-2"
                  >
                    {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <><Plus size={18} /> Top-up Wallet</>}
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Transaction History Section */}
          <motion.div variants={fadeInUp} className="bg-white rounded-[24px] p-8 shadow-sm border border-[#E2E8F0]">
            <h2 className="text-xl font-bold text-[#0F172A] mb-6">Transaction History</h2>
            
            {loadingTx ? (
              <div className="flex justify-center items-center py-12">
                <div className="w-8 h-8 border-3 border-[#2563EB] border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : transactions.length === 0 ? (
              <div className="text-center text-[#64748B] py-12 bg-[#FAFBFC] rounded-2xl border border-[#E2E8F0] border-dashed font-medium text-sm">
                No transactions found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px]">
                  <thead>
                    <tr className="text-left text-xs font-bold text-[#94A3B8] uppercase tracking-wider border-b border-[#E2E8F0]">
                      <th className="pb-4 pr-4 font-bold">Date & Time</th>
                      <th className="pb-4 px-4 font-bold">Type</th>
                      <th className="pb-4 px-4 font-bold">Reason</th>
                      <th className="pb-4 pl-4 text-right font-bold">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {transactions.map((tx) => (
                      <tr key={tx._id} className="hover:bg-[#FAFBFC] transition-colors group">
                        <td className="py-4 pr-4">
                          <div className="text-sm font-bold text-[#0F172A]">
                            {new Date(tx.createdAt).toLocaleDateString()}
                          </div>
                          <div className="text-xs text-[#64748B] font-medium mt-0.5">
                            {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`inline-flex px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${
                            tx.type === 'credit' 
                              ? 'bg-[#059669]/10 text-[#059669] border border-[#059669]/20' 
                              : 'bg-[#E11D48]/10 text-[#E11D48] border border-[#E11D48]/20'
                          }`}>
                            {tx.type}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="text-sm font-bold text-[#0F172A] capitalize">
                            {tx.reason === 'commission_deduction' ? 'Commission Deduction' : tx.reason === 'online_payment_credit' ? 'Online Job Payout' : 'Wallet Top-up'}
                          </div>
                          {tx.booking && (
                            <div className="text-xs text-[#64748B] font-medium mt-1">
                              Booking ID: {tx.booking._id.slice(-6).toUpperCase()}
                            </div>
                          )}
                          {tx.referenceId && tx.reason === 'topup' && (
                            <div className="text-xs text-[#64748B] font-medium mt-1">
                              Ref: {tx.referenceId}
                            </div>
                          )}
                        </td>
                        <td className={`py-4 pl-4 text-right font-black text-base ${
                          tx.type === 'credit' ? 'text-[#059669]' : 'text-[#E11D48]'
                        }`}>
                          {tx.type === 'credit' ? '+' : '-'}₹{Number(tx.amount || 0).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>

        </motion.div>
      </div>
    </div>
  );
};

export default Wallet;
