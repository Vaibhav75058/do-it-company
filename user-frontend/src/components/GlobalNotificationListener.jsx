import React, { useEffect, useContext, useState } from 'react';
import { SocketContext } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import { playSound } from '../utils/audioNotification';
import { motion, AnimatePresence } from 'framer-motion';
import { KeyRound, Check, Copy, X, MessageSquare, ExternalLink } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const GlobalNotificationListener = () => {
  const { socket } = useContext(SocketContext);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [otpNotification, setOtpNotification] = useState(null);
  const [chatNotification, setChatNotification] = useState(null);
  const [copiedOtp, setCopiedOtp] = useState(false);

  useEffect(() => {
    if (!socket || !isAuthenticated) return;

    const handleUpdateBooking = (updatedBooking) => {
      if (updatedBooking.status === 'accepted') playSound('accepted');
      else if (updatedBooking.status === 'completed') playSound('completed');
    };

    const handleOtpReceived = ({ bookingId, type, otp }) => {
      playSound('otp');
      setOtpNotification({ bookingId, type, otp });
    };

    const handleNewMessage = (msg) => {
      if (msg.senderModel === 'User') return; // Ignore own messages
      playSound('message');
      
      // If we are on the bookings page, let MyBookings handle it (or we can just show the toast anyway unless the chat modal is open for this exact booking)
      // Since we can't easily know if the modal is open from here, a simple toast is fine.
      setChatNotification({
        bookingId: msg.booking,
        senderName: msg.sender?.name || 'Partner',
        text: msg.content
      });
    };

    socket.on('booking_status_update', handleUpdateBooking);
    socket.on('otp_received', handleOtpReceived);
    socket.on('new_message', handleNewMessage);

    return () => {
      socket.off('booking_status_update', handleUpdateBooking);
      socket.off('otp_received', handleOtpReceived);
      socket.off('new_message', handleNewMessage);
    };
  }, [socket, isAuthenticated]);

  return (
    <>
      {/* OTP Notification Banner */}
      <AnimatePresence>
        {otpNotification && (
          <motion.div 
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.9 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-[99999] max-w-md w-[92%] bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] text-white p-5 rounded-3xl shadow-2xl border-2 border-[#2563EB] flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center shadow-lg shrink-0">
                <KeyRound size={24} />
              </div>
              <div>
                <span className="text-[10px] font-extrabold text-blue-400 uppercase tracking-widest block">
                  Service {otpNotification.type === 'start' ? 'Start' : 'Completion'} OTP
                </span>
                <div className="flex gap-1.5 mt-1">
                  {otpNotification.otp.toString().split('').map((digit, i) => (
                    <span key={i} className="w-7 h-8 bg-white/10 rounded-lg flex items-center justify-center font-mono font-black text-lg text-white border border-white/20">
                      {digit}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(otpNotification.otp);
                  setCopiedOtp(true);
                  setTimeout(() => setCopiedOtp(false), 2000);
                }}
                className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-colors"
                title="Copy OTP"
              >
                {copiedOtp ? <Check size={18} className="text-emerald-400" /> : <Copy size={18} />}
              </button>
              <button 
                onClick={() => setOtpNotification(null)}
                className="p-2.5 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-colors"
              >
                <X size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Notification Banner */}
      <AnimatePresence>
        {chatNotification && (
          <motion.div 
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 50, scale: 0.9 }}
            className="fixed top-24 right-4 md:right-8 z-[99999] max-w-sm w-[90%] bg-white p-4 rounded-2xl shadow-2xl border border-slate-100 flex items-start gap-4 cursor-pointer hover:shadow-xl transition-shadow"
            onClick={() => {
              navigate('/my-bookings');
              setChatNotification(null);
            }}
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0 mt-1">
              <MessageSquare size={20} />
            </div>
            <div className="flex-1 overflow-hidden">
              <div className="flex justify-between items-start mb-1">
                <span className="font-bold text-sm text-slate-900 truncate pr-2">{chatNotification.senderName}</span>
                <span className="text-[10px] font-bold text-blue-500 bg-blue-50 px-2 py-0.5 rounded-md uppercase tracking-wider shrink-0">New Msg</span>
              </div>
              <p className="text-slate-500 text-xs truncate">{chatNotification.text}</p>
            </div>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setChatNotification(null);
              }}
              className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors shrink-0"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default GlobalNotificationListener;
