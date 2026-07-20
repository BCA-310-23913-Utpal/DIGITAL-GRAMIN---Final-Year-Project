import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import useAuthStore from '../../store/authStore';

const AdminLogin = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const res = await fetch(`http://127.0.0.1:8003/api/auth/login?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`, {
        method: 'POST'
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setAuth(data.user, data.access_token);
        navigate('/admin/dashboard');
      } else {
        setError(data.detail || 'Login failed');
      }
    } catch (err) {
      setError('Network error: Could not connect to authentication server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-[#0b1120] px-4">
      <div className="glass-card w-full max-w-md p-8 border border-slate-800 rounded-3xl">
        <div className="text-center mb-8">
          <ShieldCheck size={48} className="mx-auto text-emerald-500 mb-4" />
          <h2 className="text-3xl font-black text-white mb-2 tracking-tight">Officer Portal</h2>
          <p className="text-slate-400 font-medium">Secure access for Gram Vikas Administrators</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Officer ID / Username</label>
            <input 
              type="text" 
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. rampur_admin" 
              className="w-full bg-slate-900 border border-slate-700/50 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Secure Password</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••" 
              className="w-full bg-slate-900 border border-slate-700/50 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-black py-4 rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex justify-center items-center uppercase tracking-widest text-sm"
          >
            {loading ? 'Authenticating...' : 'Enter Command Center'}
          </button>
        </form>
        
        <div className="mt-8 pt-6 border-t border-slate-800/50 text-center">
          <p className="text-[10px] text-slate-600 font-bold uppercase tracking-wider">
            Unauthorized access is strictly prohibited under the IT Act 2000. All activities are logged for auditing.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
