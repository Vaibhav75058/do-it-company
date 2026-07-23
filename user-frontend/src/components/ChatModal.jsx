import React, { useState, useEffect, useRef } from 'react';
import { X, Send, User, MessageSquare } from 'lucide-react';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { getMessages } from '../services/api';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

const SOCKET_URL = (import.meta.env.VITE_API_URL || `http://${window.location.hostname}:5000/api`).replace('/api', '');

import { SocketContext } from '../context/SocketContext';

const ChatModal = ({ isOpen = true, onClose, booking }) => {
  const { user } = useAuth();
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

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[300] bg-slate-900/30 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="bg-white sm:rounded-3xl rounded-t-3xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col h-[85vh] sm:h-[600px] border border-white/20"
          >
            {/* Header */}
            <div className="bg-white/80 backdrop-blur-md border-b border-slate-100 p-4 sm:p-5 flex justify-between items-center shrink-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-[#EFF6FF] to-blue-50 text-[#2563EB] rounded-full flex items-center justify-center shadow-sm">
                  <User size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 leading-tight">
                    {booking?.vendor?.name || 'Service Partner'}
                  </h3>
                  <p className="text-[10px] text-slate-500 font-medium">
                    {booking?.service?.name || 'Service'}
                  </p>
                </div>
              </div>
              <button 
                onClick={onClose} 
                className="w-9 h-9 rounded-full bg-slate-50 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-slate-50/50 space-y-4">
              {loading ? (
                <div className="h-full flex flex-col items-center justify-center text-sm text-slate-400 gap-3">
                  <div className="w-6 h-6 border-2 border-slate-200 border-t-[#2563EB] rounded-full animate-spin"></div>
                  Loading conversation...
                </div>
              ) : messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-sm text-slate-500">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4 border border-slate-100">
                    <MessageSquare size={24} className="text-[#2563EB]" />
                  </div>
                  <p className="font-semibold text-slate-700">No messages yet</p>
                  <p className="text-slate-400 mt-1 max-w-[200px]">Say hi to your professional to discuss service details.</p>
                </div>
              ) : (
                messages.map((msg, idx) => {
                  const isMine = msg.senderModel === 'User';
                  return (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={idx} 
                      className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 shadow-sm ${
                        isMine 
                          ? 'bg-gradient-to-br from-[#2563EB] to-blue-600 text-white rounded-br-sm' 
                          : 'bg-white border border-slate-100 text-slate-800 rounded-bl-sm'
                      }`}>
                        <p className="text-[13px] sm:text-sm font-medium leading-relaxed">{msg.content}</p>
                        <p className={`text-[9px] font-semibold mt-1 ${isMine ? 'text-blue-100 text-right' : 'text-slate-400'}`}>
                          {format(new Date(msg.createdAt), 'hh:mm a')}
                        </p>
                      </div>
                    </motion.div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-100 flex gap-3 shrink-0 items-center z-10 pb-6 sm:pb-4">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 bg-slate-50 border border-slate-200 rounded-full px-5 py-3 text-sm font-medium focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
              />
              <button 
                type="submit" 
                disabled={!newMessage.trim()}
                className="w-11 h-11 rounded-full bg-[#2563EB] text-white flex items-center justify-center hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:hover:bg-[#2563EB] shadow-sm shrink-0"
              >
                <Send size={18} className="ml-1" />
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ChatModal;
