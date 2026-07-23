import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer, hoverLift, tapShrink } from '../utils/animations';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    const result = await login(email, password);
    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden font-sans">
      {/* Background Ornaments */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
      <div className="absolute top-[20%] right-[-10%] w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
      <div className="absolute bottom-[-20%] left-[20%] w-96 h-96 bg-blue-800 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>

      <motion.div 
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="sm:mx-auto sm:w-full sm:max-w-md relative z-10"
      >
        <motion.div variants={fadeInUp} className="flex flex-col items-center">
          <div className="w-16 h-16 flex items-center justify-center overflow-hidden rounded-2xl bg-white shadow-xl shadow-blue-900/20 mb-6">
            <img src="/logo.png" alt="Do It Company Logo" className="w-full h-full object-contain p-2" />
          </div>
          <h2 className="text-3xl font-black text-white flex items-center gap-2 justify-center">
            Do It <span className="bg-blue-600 text-white px-3 py-1 rounded-lg text-xl shadow-lg shadow-blue-500/30">Control</span>
          </h2>
        </motion.div>
        <motion.p variants={fadeInUp} className="mt-3 text-center text-sm font-medium text-slate-400">
          Secure access for authorized personnel only
        </motion.p>
      </motion.div>

      <motion.div 
        variants={fadeInUp}
        initial="initial"
        animate="animate"
        className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10"
      >
        <div className="bg-white/10 backdrop-blur-xl py-10 px-6 shadow-2xl sm:rounded-3xl sm:px-10 border border-white/10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-rose-500/10 border-l-4 border-rose-500 p-4 rounded-r-lg"
              >
                <p className="text-sm font-medium text-rose-200">{error}</p>
              </motion.div>
            )}
            
            <div>
              <label className="block text-sm font-semibold text-slate-300">Admin ID</label>
              <div className="mt-2 relative">
                <input
                  type="text"
                  required
                  className="appearance-none block w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white shadow-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-slate-800 transition-all sm:text-sm"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your admin ID"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-300">Password</label>
              <div className="mt-2 relative">
                <input
                  type="password"
                  required
                  className="appearance-none block w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white shadow-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-slate-800 transition-all sm:text-sm"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
            </div>

            <motion.div variants={hoverLift} whileTap="tap" className="pt-2">
              <button
                type="submit"
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-lg shadow-blue-600/30 text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500 transition-all"
              >
                Sign in to Dashboard
              </button>
            </motion.div>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
