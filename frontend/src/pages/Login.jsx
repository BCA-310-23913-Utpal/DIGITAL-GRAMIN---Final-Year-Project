import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, User, Lock, ArrowLeft, Loader2, Info } from 'lucide-react';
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

    // Simulated Authentication Flow
    setTimeout(() => {
      if (username === 'admin' && password === 'admin123') {
        setAuth({ name: 'State Administrator', role: 'ADMIN' }, 'mock-jwt-admin');
        navigate('/admin/dashboard');
      } else if (username === 'employee' && password === 'emp123') {
        setAuth({ name: 'Rakesh Kumar', role: 'EMPLOYEE', district: 'Patna', block: 'Barh' }, 'mock-jwt-emp');
        navigate('/employee/dashboard');
      } else {
        setError('Invalid credentials. Access Denied.');
        setLoading(false);
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full animate-in fade-in zoom-in-95 duration-500">
        
        <Link to="/" className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-gov-blue mb-10 transition-colors">
          <ArrowLeft size={14} /> Back to Public Portal
        </Link>

        <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-200 overflow-hidden">
          <div className="bg-gov-blue p-10 text-center text-white relative">
            <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
              <ShieldCheck size={200} className="-ml-10 -mt-10" />
            </div>
            <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-white/20 shadow-xl">
              <ShieldCheck size={40} className="text-white" />
            </div>
            <h1 className="text-3xl font-black uppercase tracking-tighter leading-none">Officer Desk</h1>
            <p className="text-gov-light opacity-70 text-[10px] font-black uppercase tracking-[0.2em] mt-3">Government Node Security</p>
          </div>

          <form onSubmit={handleLogin} className="p-10 space-y-8">
            {error && (
              <div className="p-4 bg-red-50 border border-red-100 text-red-600 text-xs font-black rounded-2xl text-center flex items-center gap-3">
                <div className="w-1.5 h-1.5 bg-red-600 rounded-full animate-ping"></div>
                {error}
              </div>
            )}

            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1 flex items-center gap-2">
                  <User size={12}/> Government ID / Username
                </label>
                <input 
                  type="text" required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="gov-input"
                  placeholder="Officer login handle"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1 flex items-center gap-2">
                  <Lock size={12}/> Security Passphrase
                </label>
                <input 
                  type="password" required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="gov-input"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full gov-button-primary py-5 flex items-center justify-center gap-4 shadow-2xl shadow-gov-blue/30 uppercase tracking-widest text-sm"
            >
              {loading ? (
                <><Loader2 size={20} className="animate-spin" /> Verifying Credentials...</>
              ) : (
                'Secure Access Login'
              )}
            </button>
          </form>

          <div className="px-10 pb-10">
            <div className="bg-slate-50 p-4 rounded-2xl flex items-start gap-3 border border-slate-100">
               <Info size={16} className="text-slate-400 shrink-0 mt-0.5" />
               <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider leading-relaxed">
                 Access is restricted to authorized Bihar Government personnel. Unauthorized attempts are logged via IP tracking.
               </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
