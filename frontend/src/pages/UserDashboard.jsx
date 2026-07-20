import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { 
  FolderKanban, Search, CreditCard, ScrollText, 
  Lightbulb, MessageSquareWarning, ChevronRight, 
  ArrowUpRight, FileCheck, Landmark, Info
} from 'lucide-react';
import { Link } from 'react-router-dom';
import StatusModal from '../components/StatusModal';

const UserDashboard = () => {
  const selectedRegion = useStore((state) => state.selectedRegion);
  const [activeTab, setActiveTab] = useState('projects');
  const [searchId, setSearchId] = useState('');
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [searchResult, setSearchResult] = useState(null);
  const [searchError, setSearchError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  // Sample Projects
  const projects = [
    { id: 'BR-PN-102', name: 'Rural Road Asphalt Paving', dept: 'Rural Works Dept', date: 'Mar 15, 2026', status: 'Ongoing', progress: 65 },
    { id: 'BR-PN-205', name: 'New Primary School Wing', dept: 'Education Dept', date: 'Jan 10, 2026', status: 'Completed', progress: 100 },
    { id: 'BR-PN-098', name: 'Clean Drinking Water Pipeline', dept: 'PHED Bihar', date: 'May 01, 2026', status: 'Planned', progress: 10 }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      
      {/* Header */}
      <div className="mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
            <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Live Regional Node</span>
          </div>
          <h1 className="text-4xl font-black text-slate-800 tracking-tight leading-none mb-2">
            Governance Dashboard: <span className="text-gov-blue">{selectedRegion.village}</span>
          </h1>
          <p className="text-slate-500 font-medium max-w-xl">
            Real-time insights into local infrastructure projects, social welfare schemes, and public services for your community.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/village-tracker" className="gov-button-primary bg-gov-blue hover:bg-gov-dark flex items-center gap-2 text-xs py-4 px-8 shadow-xl shadow-gov-blue/20">
            <FolderKanban size={18} /> Village Development Tracker
          </Link>
          <Link to="/complaint" className="gov-button-primary bg-red-600 hover:bg-red-700 flex items-center gap-2 text-xs py-4 px-8 shadow-xl shadow-red-600/20">
            <MessageSquareWarning size={18} /> Raise Public Grievance
          </Link>
        </div>
      </div>

      {/* Statistics Quick View */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <MiniStat label="Live Projects" value="03" color="blue" />
        <MiniStat label="Funds Allocated" value="₹42L" color="emerald" />
        <MiniStat label="Public Schemes" value="12" color="amber" />
        <MiniStat label="Grievances" value="08" color="slate" />
      </div>

      {/* Global Search Bar */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 mb-10 flex flex-col sm:flex-row items-center gap-6 shadow-sm">
        <div className="flex-1 w-full relative">
          <Search size={18} className="absolute left-0 top-1/2 -translate-y-1/2 text-slate-400" />
          <div className="pl-8">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Verify Project by Notice ID</p>
            <input 
              type="text" 
              placeholder="e.g. BR-PN-102" 
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              className="w-full bg-transparent font-black text-slate-800 placeholder-slate-300 focus:outline-none text-xl tracking-tight"
            />
          </div>
        </div>
        <button
          onClick={async () => {
            const id = searchId.trim();
            setSearchError('');
            setSearchResult(null);
            if (!id) {
              setSearchError('Please enter a notice or ticket ID to track.');
              return;
            }
            setLoadingSearch(true);
            try {
              // 1) Try exact ticket lookup
              const res = await fetch(`http://127.0.0.1:8003/api/complaints/ticket/${encodeURIComponent(id)}`);
              if (res.ok) {
                const json = await res.json();
                setSearchResult(json);
                setModalOpen(true);
              } else {
                // 2) Fallback: fetch recent complaints and try substring match (case-insensitive)
                const listRes = await fetch(`http://127.0.0.1:8003/api/complaints?limit=500`);
                if (!listRes.ok) {
                  const errJson = await listRes.json().catch(() => null);
                  setSearchError(errJson?.detail || 'Ticket not found');
                } else {
                  const allJson = await listRes.json();
                  let list = allJson;
                  if (!Array.isArray(list) && list.value) list = list.value;
                  if (!Array.isArray(list)) list = Array.from(list || []);
                  const q = id.toLowerCase();
                  const matches = list.filter(item => item.ticket_id && item.ticket_id.toLowerCase().includes(q));
                  if (matches.length === 1) {
                    setSearchResult(matches[0]);
                    setModalOpen(true);
                  } else if (matches.length > 1) {
                    setSearchResult(matches[0]);
                    setModalOpen(true);
                    setSearchError(`Multiple matches found (${matches.length}) — showing the first one.`);
                  } else {
                    setSearchError('Ticket not found. Check the ID or try a different prefix.');
                  }
                }
              }
            } catch (err) {
              setSearchError('Network error: could not reach server');
            } finally {
              setLoadingSearch(false);
            }
          }}
          className="w-full sm:w-auto gov-button-primary px-12 py-4"
        >
          {loadingSearch ? 'Checking…' : 'Track Status'}
        </button>
      </div>

      {/* Search Result */}
      {searchError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg max-w-xl">
          {searchError}
        </div>
      )}

      {searchResult && (
        <StatusModal open={modalOpen} onClose={() => setModalOpen(false)} ticket={searchResult} />
      )}
      

      {/* Main Tabs */}
      <div className="flex border-b border-slate-200 mb-10 overflow-x-auto no-scrollbar scroll-smooth">
        <TabButton active={activeTab === 'projects'} onClick={() => setActiveTab('projects')} label="Infrastructure Works" icon={<FolderKanban size={18} />} />
        <TabButton active={activeTab === 'schemes'} onClick={() => setActiveTab('schemes')} label="Social Schemes" icon={<Lightbulb size={18} />} />
        <TabButton active={activeTab === 'payments'} onClick={() => setActiveTab('payments')} label="Payments & Taxes" icon={<CreditCard size={18} />} />
        <TabButton active={activeTab === 'land'} onClick={() => setActiveTab('land')} label="Land Records" icon={<ScrollText size={18} />} />
      </div>

      {/* Content Area */}
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        {activeTab === 'projects' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map(p => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        )}

        {activeTab === 'schemes' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <SchemeCard name="Mukhyamantri Kanya Utthan Yojana" benefit="₹50,000 for Higher Education" eligibility="Girl students of Bihar" docs="Marksheet, Residence, Bank Passbook" />
            <SchemeCard name="Saat Nischay - Har Ghar Nal Ka Jal" benefit="Safe Drinking Water Access" eligibility="All households" docs="No specific docs required" />
          </div>
        )}

        {activeTab === 'payments' && <EmptyState title="Revenue & Tax Portal" desc="Check status of your water bills, professional tax, and download official receipts directly." icon={<FileCheck size={40} />} />}
        {activeTab === 'land' && <EmptyState title="LPC & Land Records" desc="Access your Land Possession Certificate (LPC) and view Jamabandi details using Khata/Khesra." icon={<Landmark size={40} />} />}

      </div>
    </div>
  );
};

const MiniStat = ({ label, value, color }) => (
  <div className="gov-card p-4 flex flex-col items-center justify-center text-center">
    <h3 className={`text-2xl font-black mb-1 ${
      color === 'blue' ? 'text-blue-600' :
      color === 'emerald' ? 'text-emerald-600' :
      color === 'amber' ? 'text-amber-600' : 'text-slate-600'
    }`}>{value}</h3>
    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
  </div>
);

const TabButton = ({ active, onClick, label, icon }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-2 px-8 py-5 text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap border-b-4 ${
      active ? 'border-gov-blue text-gov-blue' : 'border-transparent text-slate-400 hover:text-slate-800'
    }`}
  >
    {icon} {label}
  </button>
);

const ProjectCard = ({ project }) => (
  <div className="gov-card p-8 group relative overflow-hidden">
    <div className={`absolute top-0 right-0 px-5 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-bl-2xl ${
      project.status === 'Ongoing' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 
      project.status === 'Completed' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 'bg-slate-200 text-slate-600'
    }`}>
      {project.status}
    </div>
    
    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-2 group-hover:text-gov-blue/50 transition-colors">{project.id}</p>
    <h3 className="text-xl font-black text-slate-800 leading-none mb-6 group-hover:text-gov-blue transition-colors">{project.name}</h3>
    
    <div className="grid grid-cols-2 gap-6 mb-8 pt-6 border-t border-slate-50">
      <div>
        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Dept</p>
        <p className="text-xs font-bold text-slate-700">{project.dept}</p>
      </div>
      <div>
        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Start Date</p>
        <p className="text-xs font-bold text-slate-700">{project.date}</p>
      </div>
    </div>

    <div className="pt-2">
      <div className="flex justify-between items-center mb-3">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Efficiency Progress</span>
        <span className="text-xs font-black text-gov-blue">{project.progress}%</span>
      </div>
      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden p-0.5 border border-slate-200">
        <div className="bg-gov-blue h-full rounded-full shadow-sm transition-all duration-1000" style={{ width: `${project.progress}%` }}></div>
      </div>
    </div>
  </div>
);

const SchemeCard = ({ name, benefit, eligibility, docs }) => (
  <div className="gov-card p-8 border-l-8 border-l-gov-blue group hover:bg-gov-light/20 transition-all">
    <div className="flex justify-between items-start mb-8">
      <div>
        <h3 className="text-2xl font-black text-slate-800 mb-2 leading-tight">{name}</h3>
        <div className="inline-flex items-center gap-2 bg-gov-blue/10 px-3 py-1 rounded-lg">
          <Info size={14} className="text-gov-blue" />
          <p className="text-gov-blue text-xs font-black uppercase tracking-tight">{benefit}</p>
        </div>
      </div>
      <div className="p-3 bg-slate-900 rounded-2xl text-white shadow-xl shadow-slate-900/10 group-hover:scale-110 transition-transform">
        <ArrowUpRight size={20} />
      </div>
    </div>

    <div className="grid sm:grid-cols-2 gap-8 mb-8">
      <div className="bg-white/50 p-4 rounded-xl border border-slate-100">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Eligibility Criteria</p>
        <p className="text-xs text-slate-700 font-bold leading-relaxed">{eligibility}</p>
      </div>
      <div className="bg-white/50 p-4 rounded-xl border border-slate-100">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Documentation</p>
        <p className="text-xs text-slate-700 font-bold leading-relaxed">{docs}</p>
      </div>
    </div>

    <button className="w-full py-4 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-gov-blue transition-all shadow-xl shadow-slate-900/10">
      Apply Online via RTPS Bihar
    </button>
  </div>
);

const EmptyState = ({ title, desc, icon }) => (
  <div className="bg-white border-2 border-dashed border-slate-200 rounded-[2rem] p-16 text-center shadow-sm">
    <div className="w-24 h-24 bg-gov-light rounded-[2rem] flex items-center justify-center mx-auto mb-8 text-gov-blue shadow-lg shadow-gov-blue/5">
      {icon}
    </div>
    <h3 className="text-2xl font-black text-slate-800 mb-3">{title}</h3>
    <p className="text-slate-500 font-medium max-w-sm mx-auto mb-10">{desc}</p>
    <button className="px-10 py-4 bg-gov-blue text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-gov-dark transition-all shadow-xl shadow-gov-blue/20">
      Verify with Aadhar/UID
    </button>
  </div>
);

export default UserDashboard;
