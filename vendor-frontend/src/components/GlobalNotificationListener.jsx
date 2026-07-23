import React, { useEffect, useContext, useState } from 'react';
import { SocketContext } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import { playSound } from '../utils/audioNotification';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, BellRing } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const GlobalNotificationListener = () => {
  const { socket } = useContext(SocketContext);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [chatNotification, setChatNotification] = useState(null);
  const [bookingNotification, setBookingNotification] = useState(null);

  useEffect(() => {
    if (!socket || !isAuthenticated) return;

    const handleNewMessage = (msg) => {
      if (msg.senderModel === 'Vendor') return; // Ignore own messages
      playSound('message');
      
      setChatNotification({
        bookingId: msg.booking,
        senderName: msg.sender?.name || 'Customer',
        text: msg.content
      });
    };

    const handleNewBooking = (newBooking) => {
      playSound('booking');
      setBookingNotification({
        id: newBooking._id,
        service: newBooking.service?.name || 'New Service',
        address: newBooking.address?.addressLine1 || 'Customer Address'
      });
    };

    socket.on('new_message', handleNewMessage);
    socket.on('new_booking_request', handleNewBooking);

    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('new_booking_request', handleNewBooking);
    };
  }, [socket, isAuthenticated]);

  return (
    <>
      {/* New Booking Notification Banner */}
      <AnimatePresence>
        {bookingNotification && (
          <motion.div 
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 50, scale: 0.9 }}
            className="fixed top-24 right-4 md:right-8 z-[99999] max-w-sm w-[90%] bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-4 rounded-2xl shadow-2xl flex items-start gap-4 cursor-pointer hover:shadow-xl transition-shadow border border-blue-400"
            onClick={() => {
              navigate('/');
              setBookingNotification(null);
            }}
          >
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0 mt-1">
              <BellRing size={20} className="text-white animate-pulse" />
            </div>
            <div className="flex-1 overflow-hidden">
              <div className="flex justify-between items-start mb-1">
                <span className="font-bold text-sm truncate pr-2">New Booking Request!</span>
                <span className="text-[10px] font-bold bg-white text-blue-600 px-2 py-0.5 rounded-md uppercase tracking-wider shrink-0">New</span>
              </div>
              <p className="text-blue-100 text-xs truncate font-medium">{bookingNotification.service}</p>
              <p className="text-blue-200 text-xs truncate mt-0.5">{bookingNotification.address}</p>
            </div>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setBookingNotification(null);
              }}
              className="p-1 hover:bg-white/20 rounded-lg text-blue-200 hover:text-white transition-colors shrink-0"
            >
              <X size={16} />
            </button>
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
              navigate('/');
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
