import React, { useState } from 'react';
import { 
  ShieldAlert, Users, FolderKanban, Activity, Map as MapIcon, Siren, 
  FileText, Database, Network, ChevronRight, BarChart3, 
  LayoutDashboard, Search, Bell, Settings, LogOut, Filter, 
  ArrowUpRight, TrendingUp, Clock, Menu, X
} from 'lucide-react';
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';

import useAuthStore from '../store/authStore';

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/admin');
  };

  const getInitials = (name) => name ? name.split('_').map(n => n[0]).join('').toUpperCase() : 'AD';

  return (
    <div className="flex h-screen bg-[#030712] text-slate-200 overflow-hidden font-sans">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#0b1120] border-r border-slate-800 flex flex-col 
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 border-b border-slate-800 flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center font-black text-white shadow-lg shadow-emerald-500/20">GV</div>
              <span className="font-black text-lg tracking-tighter text-white uppercase">{user?.name?.split('_')[0] || 'Digital'} OS</span>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-2 text-slate-400 hover:text-white">
              <X size={20} />
            </button>
          </div>
          <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mt-1 opacity-70">
            {user?.role?.replace('_', ' ') || 'Administrator'}
          </p>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto custom-scrollbar">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-3 mb-2 mt-4">Main Menu</p>
          <NavButton to="/admin/dashboard" active={isActive('/admin/dashboard')} icon={<LayoutDashboard size={18} />} label="Overview" />
          <NavButton to="/admin/complaints" active={isActive('/admin/complaints')} icon={<FileText size={18} />} label="Complaints" />
          <NavButton to="/admin/analytics" active={isActive('/admin/analytics')} icon={<BarChart3 size={18} />} label="Analytics" />
          
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-3 mb-2 mt-6">Operation Rooms</p>
          <Link to="/admin/performance" className={`flex items-center space-x-3 px-3 py-2 rounded-xl transition group ${isActive('/admin/performance') ? 'bg-emerald-400/10 text-emerald-400' : 'text-slate-500 hover:bg-slate-800/50'}`}>
             <div className={`p-1.5 rounded-lg group-hover:bg-emerald-400/20 ${isActive('/admin/performance') ? 'bg-emerald-400/20' : 'bg-emerald-400/10'}`}><TrendingUp size={18} /></div>
             <span className="font-black text-xs uppercase tracking-wider">Performance Rankings</span>
          </Link>

          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-3 mb-2 mt-6">Administrative</p>
          <NavButton to="/admin/employees" active={isActive('/admin/employees')} icon={<Users size={18} />} label="Employees" />
          <NavButton to="/admin/departments" active={isActive('/admin/departments')} icon={<Database size={18} />} label="Departments" />
          <NavButton to="/admin/infrastructure" active={isActive('/admin/infrastructure')} icon={<Network size={18} />} label="Infrastructure" />
        </nav>

        <div className="p-4 border-t border-slate-800 bg-[#0b1120]">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-3 py-2 rounded-xl text-slate-500 hover:text-white hover:bg-red-500/10 transition group"
          >
            <LogOut size={18} className="group-hover:text-red-400" />
            <span className="font-bold text-sm">Logout Session</span>
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col overflow-hidden w-full">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-800 bg-[#0b1120]/50 backdrop-blur-xl flex items-center justify-between px-4 lg:px-8 z-10 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="p-2 text-slate-400 hover:text-white lg:hidden bg-slate-900 border border-slate-800 rounded-xl"
            >
              <Menu size={20} />
            </button>
            <div className="hidden sm:flex items-center bg-slate-900 border border-slate-800 rounded-2xl px-4 py-2 w-64 xl:w-96 group focus-within:border-emerald-500/50 transition-all">
              <Search className="text-slate-500 mr-3" size={18} />
              <input 
                type="text" 
                placeholder="Search Central Database..." 
                className="bg-transparent border-none text-sm w-full focus:ring-0 placeholder-slate-600"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Live Node: {user?.name || 'Local'}</span>
            </div>
            <button className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-white transition-all relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-[#0b1120]"></span>
            </button>
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center font-black text-white border border-white/10 shadow-lg shrink-0">
              {getInitials(user?.name)}
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto custom-scrollbar bg-[#030712]">
           <div className="max-w-[1600px] mx-auto">
             <Outlet />
           </div>
        </main>
      </div>
    </div>
  );
};

const NavButton = ({ to, active, icon, label }) => (
  <Link 
    to={to}
    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${
      active 
        ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
        : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/50'
    }`}
  >
    {icon}
    <span className={`font-bold text-sm tracking-tight ${active ? '' : 'opacity-80'}`}>{label}</span>
  </Link>
);

export default AdminLayout;
