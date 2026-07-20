import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { 
  Users, FolderKanban, MessageSquareWarning, 
  BarChart3, Settings, Plus, Search, 
  MapPin, UserCheck, TrendingUp, ShieldCheck
} from 'lucide-react';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const user = useStore(state => state.user);

  return (
    <div className="flex min-h-screen bg-slate-50">
      
      {/* Sidebar */}
      <aside className="w-64 bg-gov-dark text-white flex flex-col sticky top-0 h-screen shadow-2xl">
        <div className="p-6 border-b border-white/10 flex items-center gap-3">
          <div className="w-8 h-8 bg-gov-accent rounded flex items-center justify-center font-black text-gov-dark">AD</div>
          <div>
            <h2 className="text-sm font-black uppercase tracking-tighter">Bihar Admin</h2>
            <p className="text-[10px] text-gov-light opacity-60 font-bold uppercase tracking-widest">Command Center</p>
          </div>
        </div>

        <nav className="flex-1 py-6">
          <SidebarLink active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon={<BarChart3 size={18}/>} label="Analytics" />
          <SidebarLink active={activeTab === 'employees'} onClick={() => setActiveTab('employees')} icon={<Users size={18}/>} label="Employees" />
          <SidebarLink active={activeTab === 'projects'} onClick={() => setActiveTab('projects')} icon={<FolderKanban size={18}/>} label="All Projects" />
          <SidebarLink active={activeTab === 'complaints'} onClick={() => setActiveTab('complaints')} icon={<MessageSquareWarning size={18}/>} label="Complaints" />
        </nav>

        <div className="p-6 border-t border-white/10 bg-black/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gov-blue rounded-full flex items-center justify-center font-black border border-white/20">SA</div>
            <div>
              <p className="text-xs font-black uppercase tracking-widest leading-none mb-1">{user?.name}</p>
              <p className="text-[9px] text-gov-light opacity-50 font-bold uppercase tracking-widest">Super Admin</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <header>
              <h1 className="text-3xl font-black text-slate-800 tracking-tight">State Overview</h1>
              <p className="text-slate-500 font-medium">Monitoring governance performance across all 38 districts.</p>
            </header>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard label="Total Projects" value="1,284" icon={<FolderKanban />} color="blue" trend="+12" />
              <StatCard label="Live Employees" value="452" icon={<UserCheck />} color="emerald" trend="+5" />
              <StatCard label="Pending Grievances" value="89" icon={<MessageSquareWarning />} color="red" trend="-8" urgent />
              <StatCard label="State Efficiency" value="94.2%" icon={<TrendingUp />} color="amber" trend="+2.4" />
            </div>

            {/* Recent Activity Table */}
            <div className="gov-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-sm font-black uppercase tracking-widest text-slate-800">Recent Employee Actions</h3>
                <button className="text-xs font-black text-gov-blue uppercase tracking-widest hover:underline">Export Report</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 font-black uppercase tracking-widest">
                      <th className="pb-4">Officer</th>
                      <th className="pb-4">Action</th>
                      <th className="pb-4">Target Region</th>
                      <th className="pb-4">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="font-bold text-slate-700 divide-y divide-slate-50">
                    <ActionRow name="Sanjeev Kumar" action="Created Project" region="Patna / Barh" time="10 mins ago" />
                    <ActionRow name="Anjali Sinha" action="Resolved Complaint" region="Gaya / Bodh Gaya" time="45 mins ago" />
                    <ActionRow name="Rajesh Pandey" action="Updated Scheme" region="Darbhanga" time="1 hour ago" />
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'employees' && <EmployeeManagement />}

      </main>
    </div>
  );
};

// --- Sub-components ---

const SidebarLink = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-6 py-4 text-xs font-black uppercase tracking-widest transition-all border-l-4 ${
      active ? 'bg-white/10 text-gov-accent border-gov-accent' : 'text-gov-light/60 border-transparent hover:text-white hover:bg-white/5'
    }`}
  >
    {icon} {label}
  </button>
);

const StatCard = ({ label, value, icon, color, trend, urgent = false }) => (
  <div className={`gov-card p-6 relative overflow-hidden ${urgent ? 'border-red-200 bg-red-50/30' : ''}`}>
    <div className={`p-3 rounded-xl inline-flex mb-4 ${
      color === 'blue' ? 'bg-blue-100 text-blue-600' :
      color === 'emerald' ? 'bg-emerald-100 text-emerald-600' :
      color === 'red' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'
    }`}>
      {React.cloneElement(icon, { size: 20 })}
    </div>
    <h3 className="text-3xl font-black text-slate-800 tracking-tighter mb-1">{value}</h3>
    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{label}</p>
    <div className={`absolute top-6 right-6 text-[10px] font-black px-2 py-1 rounded-full ${trend.startsWith('+') ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
      {trend}
    </div>
  </div>
);

const ActionRow = ({ name, action, region, time }) => (
  <tr>
    <td className="py-4 flex items-center gap-2">
      <div className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center text-[10px]">{name[0]}</div>
      {name}
    </td>
    <td className="py-4">
      <span className={`px-2 py-0.5 rounded-full text-[9px] uppercase tracking-tighter ${
        action.includes('Created') ? 'bg-blue-100 text-blue-600' : 
        action.includes('Resolved') ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
      }`}>
        {action}
      </span>
    </td>
    <td className="py-4 text-slate-400">{region}</td>
    <td className="py-4 text-slate-400">{time}</td>
  </tr>
);

const EmployeeManagement = () => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">Employee Registry</h1>
          <p className="text-slate-500 font-medium">Add, update, and manage regional governance officers.</p>
        </div>
        <button className="gov-button-primary flex items-center gap-2 shadow-xl shadow-gov-blue/20">
          <Plus size={18} /> Create New Officer ID
        </button>
      </header>

      <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-4">
        <Search className="text-slate-400" size={18} />
        <input type="text" placeholder="Search by name, ID, or district..." className="flex-1 bg-transparent text-sm font-bold focus:outline-none" />
      </div>

      <div className="gov-card overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-400 font-black uppercase tracking-widest">
            <tr>
              <th className="px-6 py-4">Officer Detail</th>
              <th className="px-6 py-4">Assigned Area</th>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="font-bold text-slate-700 divide-y divide-slate-100">
            <EmployeeRow name="Ramesh Kumar" id="EMP-2026-001" area="Patna / Barh" role="Field Officer" status="Active" />
            <EmployeeRow name="Sunita Devi" id="EMP-2026-045" area="Gaya / Bodh Gaya" role="Block Coordinator" status="On Leave" />
            <EmployeeRow name="Vikas Pandey" id="EMP-2026-082" area="Muzaffarpur" role="District Liaison" status="Active" />
          </tbody>
        </table>
      </div>
    </div>
  );
};

const EmployeeRow = ({ name, id, area, role, status }) => (
  <tr className="hover:bg-slate-50/50 transition-colors">
    <td className="px-6 py-4">
      <p className="text-slate-900 font-black">{name}</p>
      <p className="text-[10px] text-slate-400 uppercase tracking-widest">{id}</p>
    </td>
    <td className="px-6 py-4 flex items-center gap-2">
      <MapPin size={12} className="text-gov-blue" /> {area}
    </td>
    <td className="px-6 py-4 text-slate-500">{role}</td>
    <td className="px-6 py-4">
      <span className={`px-2 py-1 rounded text-[9px] uppercase tracking-widest ${
        status === 'Active' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
      }`}>
        {status}
      </span>
    </td>
    <td className="px-6 py-4 text-right">
      <button className="text-gov-blue hover:underline">Edit</button>
    </td>
  </tr>
);

export default AdminDashboard;
