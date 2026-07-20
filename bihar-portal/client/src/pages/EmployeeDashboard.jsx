import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { 
  FolderKanban, MessageSquareWarning, 
  Lightbulb, FileCheck, Plus, Search, 
  MapPin, Clock, CheckCircle2, ChevronRight
} from 'lucide-react';

const EmployeeDashboard = () => {
  const [activeTab, setActiveTab] = useState('projects');
  const user = useStore(state => state.user);

  return (
    <div className="flex min-h-screen bg-slate-50">
      
      {/* Sidebar */}
      <aside className="w-64 bg-gov-blue text-white flex flex-col sticky top-0 h-screen shadow-2xl">
        <div className="p-6 border-b border-white/10 flex items-center gap-3">
          <div className="w-8 h-8 bg-white rounded flex items-center justify-center font-black text-gov-blue">EM</div>
          <div>
            <h2 className="text-sm font-black uppercase tracking-tighter">Officer Desk</h2>
            <p className="text-[10px] text-gov-light opacity-60 font-bold uppercase tracking-widest">{user?.block} Block</p>
          </div>
        </div>

        <nav className="flex-1 py-6">
          <SidebarLink active={activeTab === 'projects'} onClick={() => setActiveTab('projects')} icon={<FolderKanban size={18}/>} label="My Projects" />
          <SidebarLink active={activeTab === 'complaints'} onClick={() => setActiveTab('complaints')} icon={<MessageSquareWarning size={18}/>} label="Grievances" />
          <SidebarLink active={activeTab === 'schemes'} onClick={() => setActiveTab('schemes')} icon={<Lightbulb size={18}/>} label="Manage Schemes" />
          <SidebarLink active={activeTab === 'payments'} onClick={() => setActiveTab('payments')} icon={<FileCheck size={18}/>} label="Verify Payments" />
        </nav>

        <div className="p-6 border-t border-white/10 bg-black/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gov-dark rounded-full flex items-center justify-center font-black border border-white/20">RK</div>
            <div>
              <p className="text-xs font-black uppercase tracking-widest leading-none mb-1">{user?.name}</p>
              <p className="text-[9px] text-gov-light opacity-50 font-bold uppercase tracking-widest">Field Officer</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        
        <header className="mb-10 flex justify-between items-end">
          <div>
            <p className="text-gov-blue font-black uppercase tracking-widest text-[10px] mb-2">Regional Operational Desk</p>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight capitalize">
              {activeTab} Management
            </h1>
            <p className="text-slate-500 font-medium">Assigned Area: {user?.district}, {user?.block} Block</p>
          </div>
          {activeTab === 'projects' && (
            <button className="gov-button-primary flex items-center gap-2 shadow-xl shadow-gov-blue/20">
              <Plus size={18} /> Add New Project
            </button>
          )}
        </header>

        {activeTab === 'projects' && <ProjectList />}
        {activeTab === 'complaints' && <ComplaintManager />}
        {activeTab === 'payments' && <PaymentVerifier />}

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

const ProjectList = () => (
  <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <EmployeeProjectCard id="BR-PN-001" name="Main Road Repair" status="Ongoing" progress={65} />
      <EmployeeProjectCard id="BR-PN-008" name="Community Hall" status="Planned" progress={0} />
      <EmployeeProjectCard id="BR-PN-012" name="Village Lighting" status="Ongoing" progress={30} />
    </div>
  </div>
);

const EmployeeProjectCard = ({ id, name, status, progress }) => (
  <div className="gov-card p-6">
    <div className="flex justify-between items-start mb-4">
      <div>
        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{id}</p>
        <h3 className="text-lg font-black text-slate-800">{name}</h3>
      </div>
      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest ${
        status === 'Ongoing' ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-600'
      }`}>{status}</span>
    </div>
    <div className="space-y-4">
      <div>
        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">
          <span>Execution Progress</span>
          <span>{progress}%</span>
        </div>
        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div className="bg-gov-blue h-full" style={{ width: `${progress}%` }}></div>
        </div>
      </div>
      <button className="w-full py-2 bg-slate-50 border border-slate-200 rounded text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-gov-blue hover:text-white transition-all">
        Update Progress
      </button>
    </div>
  </div>
);

const ComplaintManager = () => (
  <div className="gov-card overflow-hidden animate-in fade-in slide-in-from-right-4 duration-500">
    <table className="w-full text-left text-xs">
      <thead className="bg-slate-50 text-slate-400 font-black uppercase tracking-widest">
        <tr>
          <th className="px-6 py-4">Complaint ID</th>
          <th className="px-6 py-4">Public Member</th>
          <th className="px-6 py-4">Issue Type</th>
          <th className="px-6 py-4">Status</th>
          <th className="px-6 py-4 text-right">Actions</th>
        </tr>
      </thead>
      <tbody className="font-bold text-slate-700 divide-y divide-slate-100">
        <ComplaintRow id="BR-GRIEV-2026-1024" name="Suresh Mandal" type="Water Supply" status="Pending" />
        <ComplaintRow id="BR-GRIEV-2026-2150" name="Anita Kumari" type="Electricity" status="Resolved" />
      </tbody>
    </table>
  </div>
);

const ComplaintRow = ({ id, name, type, status }) => (
  <tr className="hover:bg-slate-50/50 transition-colors">
    <td className="px-6 py-4 font-mono text-gov-blue">{id}</td>
    <td className="px-6 py-4">{name}</td>
    <td className="px-6 py-4">{type}</td>
    <td className="px-6 py-4">
      <span className={`px-2 py-1 rounded text-[9px] uppercase tracking-widest ${
        status === 'Pending' ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'
      }`}>
        {status}
      </span>
    </td>
    <td className="px-6 py-4 text-right">
      <button className="text-gov-blue hover:underline">Process →</button>
    </td>
  </tr>
);

const PaymentVerifier = () => (
  <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center animate-in fade-in slide-in-from-right-4 duration-500">
    <div className="w-16 h-16 bg-gov-light rounded-full flex items-center justify-center mx-auto mb-6 text-gov-blue">
      <FileCheck size={32} />
    </div>
    <h3 className="text-xl font-black text-slate-800 mb-2">Payment Verification Engine</h3>
    <p className="text-slate-500 text-sm max-w-sm mx-auto mb-8 font-medium">Scan transaction ID or Land ID to verify official receipt generation and tax clearance.</p>
    <div className="max-w-xs mx-auto flex gap-2">
      <input type="text" placeholder="TXN ID..." className="flex-1 gov-input text-xs font-bold" />
      <button className="gov-button-primary px-4 text-xs">Verify</button>
    </div>
  </div>
);

export default EmployeeDashboard;
