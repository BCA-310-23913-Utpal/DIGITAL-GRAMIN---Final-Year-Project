import React from 'react';
import { useStore } from '../store/useStore';
import { Landmark, User, ShieldCheck, LogOut, MapPin } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const { selectedRegion, clearRegion, user, logout } = useStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gov-blue rounded flex items-center justify-center font-black text-white text-xs">
            BR
          </div>
          <div className="hidden sm:block">
            <h1 className="text-sm font-black uppercase tracking-tighter text-slate-800 leading-none">Bihar Governance</h1>
            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">Official Public Portal</p>
          </div>
        </Link>

        {/* Center: Selected Region */}
        {selectedRegion && (
          <div className="hidden lg:flex items-center gap-2 bg-gov-light/50 px-4 py-1.5 rounded-full border border-gov-blue/10">
            <MapPin size={14} className="text-gov-blue" />
            <span className="text-xs font-bold text-gov-blue uppercase tracking-tight">
              {selectedRegion.district} / {selectedRegion.block} / {selectedRegion.village}
            </span>
            <button 
              onClick={clearRegion}
              className="ml-2 text-[10px] bg-white text-slate-500 hover:text-red-500 font-black px-2 py-0.5 rounded border border-slate-200 transition-colors"
            >
              CHANGE
            </button>
          </div>
        )}

        {/* Right side */}
        <div className="flex items-center gap-4">
          {!user ? (
            <Link 
              to="/admin/login" 
              className="text-xs font-black uppercase tracking-widest text-slate-600 hover:text-gov-blue flex items-center gap-2 transition-colors"
            >
              <ShieldCheck size={16} /> Officer Login
            </Link>
          ) : (
            <div className="flex items-center gap-4">
              <span className="text-xs font-black text-gov-blue uppercase tracking-widest">
                {user.role}: {user.name}
              </span>
              <button 
                onClick={handleLogout}
                className="text-slate-400 hover:text-red-500 transition-colors"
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
