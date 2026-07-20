import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { 
  FolderKanban, Search, CreditCard, ScrollText, 
  Lightbulb, MessageSquareWarning, ChevronRight, 
  ExternalLink, FileCheck, Landmark
} from 'lucide-react';
import { Link } from 'react-router-dom';

const UserDashboard = () => {
  const selectedRegion = useStore((state) => state.selectedRegion);
  const [activeTab, setActiveTab] = useState('projects');
  const [searchId, setSearchId] = useState('');

  // Dummy Projects
  const projects = [
    { id: 'BR-PN-001', name: 'Main Road Asphalt Paving', dept: 'Rural Works Dept', date: '2026-03-10', status: 'Ongoing', progress: 65 },
    { id: 'BR-PN-005', name: 'Panchayat School Renovation', dept: 'Education Dept', date: '2026-01-15', status: 'Completed', progress: 100 },
    { id: 'BR-PN-012', name: 'New Water Tank & Pipeline', dept: 'PHED', date: '2026-05-01', status: 'Planned', progress: 10 }
  ];

  // Dummy Schemes
  const schemes = [
    { name: 'Kanya Utthan Yojana', benefit: '₹50,000 for Higher Education', eligibility: 'Girl students from Bihar', docs: 'Marksheet, Aadhaar, Bank Details' },
    { name: 'Saat Nischay - Har Ghar Nal Ka Jal', benefit: '24/7 Clean Drinking Water', eligibility: 'All Rural Households', docs: 'Address Proof' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      
      {/* Welcome Header */}
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-gov-blue font-black uppercase tracking-[0.2em] text-[10px] mb-2">Government Dashboard</p>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">
            Welcome to <span className="text-gov-blue">{selectedRegion.village}</span>
          </h1>
          <p className="text-slate-500 font-medium mt-1">Real-time transparency into local development and services.</p>
        </div>
        <div className="flex gap-2">
          <Link 
            to="/complaint" 
            className="gov-button-primary bg-red-600 hover:bg-red-700 flex items-center gap-2 text-xs py-3 shadow-lg shadow-red-600/20"
          >
            <MessageSquareWarning size={16} /> Raise Grievance
          </Link>
        </div>
      </div>

      {/* Quick Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 mb-8 flex flex-col sm:flex-row items-center gap-4">
        <div className="bg-gov-light p-2 rounded-lg text-gov-blue">
          <Search size={20} />
        </div>
        <div className="flex-1 w-full">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Search by Project/Notice ID</p>
          <input 
            type="text" 
            placeholder="e.g. BR-PN-001" 
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            className="w-full bg-transparent font-bold text-slate-700 focus:outline-none"
          />
        </div>
        <button className="w-full sm:w-auto gov-button-primary px-8">Track</button>
      </div>

      {/* Main Content Tabs */}
      <div className="flex border-b border-slate-200 mb-8 overflow-x-auto no-scrollbar">
        <TabButton active={activeTab === 'projects'} onClick={() => setActiveTab('projects')} label="Ongoing Projects" icon={<FolderKanban size={16} />} />
        <TabButton active={activeTab === 'schemes'} onClick={() => setActiveTab('schemes')} label="Govt Schemes" icon={<Lightbulb size={16} />} />
        <TabButton active={activeTab === 'payments'} onClick={() => setActiveTab('payments')} label="Payments & Taxes" icon={<CreditCard size={16} />} />
        <TabButton active={activeTab === 'land'} onClick={() => setActiveTab('land')} label="Land Records" icon={<ScrollText size={16} />} />
      </div>

      {/* Tab Panels */}
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        {activeTab === 'projects' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map(p => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        )}

        {activeTab === 'schemes' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {schemes.map(s => (
              <SchemeCard key={s.name} scheme={s} />
            ))}
          </div>
        )}

        {activeTab === 'payments' && <PlaceholderPanel title="Payments & Receipts" icon={<FileCheck size={40} />} desc="Check payment status for water bills, property tax, and download official receipts." />}
        {activeTab === 'land' && <PlaceholderPanel title="LPC & Land Records" icon={<Landmark size={40} />} desc="Search your land details using Khata/Khesra number and download certified receipts." />}

      </div>
    </div>
  );
};

// --- Sub-components ---

const TabButton = ({ active, onClick, label, icon }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-2 px-6 py-4 text-sm font-black uppercase tracking-wider transition-all whitespace-nowrap border-b-2 ${
      active ? 'border-gov-blue text-gov-blue' : 'border-transparent text-slate-500 hover:text-slate-800'
    }`}
  >
    {icon} {label}
  </button>
);

const ProjectCard = ({ project }) => (
  <div className="gov-card p-6 relative overflow-hidden group">
    <div className={`absolute top-0 right-0 px-4 py-1 text-[9px] font-black uppercase tracking-widest rounded-bl-lg ${
      project.status === 'Ongoing' ? 'bg-blue-100 text-blue-600' : 
      project.status === 'Completed' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-600'
    }`}>
      {project.status}
    </div>
    
    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{project.id}</p>
    <h3 className="text-lg font-black text-slate-800 leading-tight mb-4 group-hover:text-gov-blue transition-colors">{project.name}</h3>
    
    <div className="space-y-3 mb-6">
      <div className="flex justify-between text-xs">
        <span className="text-slate-500 font-bold uppercase tracking-tighter">Department</span>
        <span className="text-slate-800 font-bold">{project.dept}</span>
      </div>
      <div className="flex justify-between text-xs">
        <span className="text-slate-500 font-bold uppercase tracking-tighter">Start Date</span>
        <span className="text-slate-800 font-bold">{project.date}</span>
      </div>
    </div>

    <div className="pt-4 border-t border-slate-100">
      <div className="flex justify-between items-center mb-2">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Execution Progress</span>
        <span className="text-xs font-black text-gov-blue">{project.progress}%</span>
      </div>
      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
        <div className="bg-gov-blue h-full transition-all duration-1000" style={{ width: `${project.progress}%` }}></div>
      </div>
    </div>
  </div>
);

const SchemeCard = ({ scheme }) => (
  <div className="gov-card p-6 border-l-4 border-l-gov-blue">
    <div className="flex justify-between items-start mb-6">
      <div>
        <h3 className="text-xl font-black text-slate-800 mb-1">{scheme.name}</h3>
        <p className="text-gov-blue text-sm font-bold">{scheme.benefit}</p>
      </div>
      <div className="p-2 bg-gov-light rounded-lg text-gov-blue">
        <ExternalLink size={18} />
      </div>
    </div>

    <div className="grid sm:grid-cols-2 gap-6">
      <div>
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Eligibility</p>
        <p className="text-xs text-slate-700 font-medium">{scheme.eligibility}</p>
      </div>
      <div>
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Required Documents</p>
        <p className="text-xs text-slate-700 font-medium">{scheme.docs}</p>
      </div>
    </div>

    <button className="w-full mt-6 py-2 border border-gov-blue text-gov-blue text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-gov-blue hover:text-white transition-all">
      Apply Online via RTPS Bihar
    </button>
  </div>
);

const PlaceholderPanel = ({ title, icon, desc }) => (
  <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center">
    <div className="w-20 h-20 bg-gov-light rounded-full flex items-center justify-center mx-auto mb-6 text-gov-blue">
      {icon}
    </div>
    <h3 className="text-xl font-black text-slate-800 mb-2">{title}</h3>
    <p className="text-slate-500 text-sm max-w-md mx-auto mb-8 font-medium">{desc}</p>
    <button className="px-8 py-3 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-gov-blue transition-all">
      Authenticate with Bihar UID
    </button>
  </div>
);

export default UserDashboard;
