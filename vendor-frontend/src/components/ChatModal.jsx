import React, { useState, useEffect, useRef } from 'react';
import { X, Send, MessageSquare } from 'lucide-react';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { getMessages } from '../services/api';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { SocketContext } from '../context/SocketContext';

const ChatModal = ({ isOpen = true, onClose, booking }) => {
  const { vendor } = useAuth();
  const { socket } = React.useContext(SocketContext);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen && booking) {
      setLoading(true);
      getMessages(booking._id)
        .then(res => {
          if (res.success) {
            setMessages(res.data);
          }
          setLoading(false);
        })
        .catch(err => {
          console.error("Error fetching messages", err);
          setLoading(false);
        });

      if (socket) {
        if (socket.connected) {
           socket.emit('join_booking_room', { bookingId: booking._id });
        } else {
           socket.on('connect', () => {
             socket.emit('join_booking_room', { bookingId: booking._id });
           });
        }

        const messageListener = (msg) => {
          setMessages(prev => [...prev, msg]);
        };

        socket.on('new_message', messageListener);

        return () => {
          socket.off('new_message', messageListener);
        };
      }
    }
  }, [isOpen, booking, socket]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket) return;

    socket.emit('send_message', { bookingId: booking._id, content: newMessage.trim() });
    setNewMessage('');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-0 sm:items-end sm:justify-end sm:pr-8 sm:pb-8 pointer-events-none">
        
        {/* Backdrop for mobile, invisible on desktop to allow underlying interactions if desired, but we make it blocking */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-sm pointer-events-auto"
          onClick={onClose}
        />

        <motion.div 
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ type: "spring", bounce: 0, duration: 0.4 }}
          className="bg-white rounded-[24px] shadow-2xl w-full max-w-[400px] flex flex-col h-[600px] max-h-[85vh] relative z-10 pointer-events-auto border border-[#E2E8F0] overflow-hidden"
        >
          {/* Header */}
          <div className="bg-[#0F172A] text-white p-4 lg:p-5 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-md border border-white/10">
                <MessageSquare size={18} className="text-white" />
              </div>
              <div>
                <h3 className="font-bold text-sm tracking-wide">{booking?.user?.name || 'Customer'}</h3>
                <p className="text-xs text-[#94A3B8] font-medium mt-0.5 truncate max-w-[200px]">Booking: {booking?.service?.name || 'Service'}</p>
              </div>
            </div>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 text-[#94A3B8] hover:text-white hover:bg-white/10 transition-colors">
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 bg-[#FAFBFC] space-y-4">
            {loading ? (
              <div className="flex justify-center items-center h-full">
                <div className="w-6 h-6 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center text-[#94A3B8] h-full flex flex-col items-center justify-center">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm border border-[#E2E8F0] mb-4">
                  <MessageSquare size={24} className="text-[#CBD5E1]" />
                </div>
                <p className="text-sm font-medium">No messages yet.</p>
                <p className="text-xs mt-1">Start the conversation with {booking?.user?.name}</p>
              </div>
            ) : (
              messages.map((msg, idx) => {
                const isMine = msg.senderModel === 'Vendor';
                return (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={idx} 
                    className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[85%] px-4 py-2.5 rounded-[20px] shadow-sm ${
                      isMine 
                        ? 'bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white rounded-tr-sm' 
                        : 'bg-white border border-[#E2E8F0] text-[#0F172A] rounded-tl-sm'
                    }`}>
                      <p className="text-sm leading-relaxed">{msg.content}</p>
                      <p className={`text-[10px] mt-1.5 text-right font-medium ${isMine ? 'text-white/70' : 'text-[#94A3B8]'}`}>
                        {format(new Date(msg.createdAt), 'hh:mm a')}
                      </p>
                    </div>
                  </motion.div>
                );
              })
            )}
            <div ref={messagesEndRef} className="h-2" />
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="p-4 bg-white border-t border-[#E2E8F0] shrink-0">
            <div className="flex gap-2 items-center bg-[#FAFBFC] border border-[#E2E8F0] rounded-full p-1.5 pr-2 focus-within:ring-2 focus-within:ring-[#2563EB]/20 focus-within:border-[#2563EB] transition-all">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 bg-transparent px-4 py-2 text-sm text-[#0F172A] focus:outline-none placeholder-[#94A3B8]"
              />
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="submit" 
                disabled={!newMessage.trim()}
                className="w-10 h-10 rounded-full bg-[#2563EB] text-white flex items-center justify-center hover:bg-[#1D4ED8] transition-colors disabled:opacity-50 disabled:hover:bg-[#2563EB] shrink-0"
              >
                <Send size={16} className="ml-0.5" />
              </motion.button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ChatModal;
