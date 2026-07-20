import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, User, Lock, ArrowLeft, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const setAuth = useStore((state) => state.setAuth);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Simulate Auth
    setTimeout(() => {
      if (username === 'admin' && password === 'admin123') {
        setAuth({ name: 'Super Admin', role: 'ADMIN' }, 'fake-jwt-token');
        navigate('/admin/dashboard');
      } else if (username === 'employee' && password === 'emp123') {
        setAuth({ name: 'Ramesh Kumar', role: 'EMPLOYEE', district: 'Patna', block: 'Barh' }, 'fake-jwt-token');
        navigate('/employee/dashboard');
      } else {
        setError('Invalid credentials. Please check your username and password.');
        setLoading(false);
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        
        <Link to="/" className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400 hover:text-gov-blue mb-8 transition-colors">
          <ArrowLeft size={14} /> Back to Public Portal
        </Link>

        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
          <div className="bg-gov-blue p-8 text-center text-white">
            <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/20">
              <ShieldCheck size={32} />
            </div>
            <h1 className="text-2xl font-black uppercase tracking-tight">Officer Portal</h1>
            <p className="text-gov-light opacity-70 text-xs font-bold uppercase tracking-widest mt-1">Authorized Access Only</p>
          </div>

          <form onSubmit={handleLogin} className="p-8 space-y-6">
            {error && (
              <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-xs font-bold rounded-lg text-center animate-shake">
                {error}
              </div>
            )}

            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                <User size={12}/> Officer ID
              </label>
              <input 
                type="text" required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="gov-input bg-slate-50 border-slate-200"
                placeholder="Enter username"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                <Lock size={12}/> Secure Password
              </label>
              <input 
                type="password" required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="gov-input bg-slate-50 border-slate-200"
                placeholder="••••••••"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full gov-button-primary py-4 flex items-center justify-center gap-3 shadow-xl shadow-gov-blue/20 uppercase tracking-widest text-sm"
            >
              {loading ? (
                <><Loader2 size={18} className="animate-spin" /> Authenticating...</>
              ) : (
                'Enter Dashboard'
              )}
            </button>
          </form>

          <div className="px-8 pb-8 text-center">
            <p className="text-[9px] text-slate-400 font-bold uppercase leading-relaxed">
              Protected by Bihar State Data Centre.<br/>All logins are monitored and audited.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
