import React from 'react';
import { useStore } from '../store/useStore';
import { ShieldCheck, LogOut, MapPin, Landmark } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const { selectedRegion, clearRegion, user, logout } = useStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        
        <Link to="/" className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gov-blue rounded-xl flex items-center justify-center font-black text-white text-xs shadow-lg shadow-gov-blue/20">
            BR
          </div>
          <div>
            <h1 className="text-sm font-black uppercase tracking-tighter text-slate-800 leading-none">Bihar Portal</h1>
            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">Government of Bihar</p>
          </div>
        </Link>

        {selectedRegion && (
          <div className="hidden md:flex items-center gap-3 bg-gov-light/40 px-4 py-2 rounded-xl border border-gov-blue/10">
            <MapPin size={14} className="text-gov-blue" />
            <span className="text-[10px] font-black text-gov-blue uppercase tracking-widest">
              {selectedRegion.district} · {selectedRegion.block} · {selectedRegion.village}
            </span>
            <button 
              onClick={clearRegion}
              className="text-[9px] font-black text-slate-400 hover:text-red-500 uppercase ml-2 transition-colors"
            >
              Change
            </button>
          </div>
        )}

        <div className="flex items-center gap-6">
          {!user ? (
            <Link 
              to="/admin/login" 
              className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-gov-blue flex items-center gap-2 transition-colors"
            >
              <ShieldCheck size={16} /> Officer Desk
            </Link>
          ) : (
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-[10px] font-black text-gov-blue uppercase tracking-widest leading-none">{user.name}</p>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">{user.role}</p>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2.5 bg-slate-50 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
              >
                <LogOut size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
