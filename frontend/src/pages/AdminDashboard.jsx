import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { 
  Users, FolderKanban, MessageSquareWarning, 
  BarChart3, Settings, Plus, Search, 
  MapPin, UserCheck, TrendingUp, ShieldCheck, ChevronRight, X, Phone, KeyRound, Check
} from 'lucide-react';
import { io } from 'socket.io-client';
import RealAdminDashboard from './admin/AdminDashboard';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const user = useStore(state => state.user);
  
  // Real-time Notification Toast State
  const [notification, setNotification] = useState(null);

  // Officers & Projects State
  const [officers, setOfficers] = useState([]);
  const [loadingOfficers, setLoadingOfficers] = useState(false);
  const [showOfficerModal, setShowOfficerModal] = useState(false);
  const [officerForm, setOfficerForm] = useState({
    name: '', phone: '', aadhaar: '', role: 'FIELD_WORKER', area: '', status: 'Active'
  });
  const [officerError, setOfficerError] = useState('');
  const [officerSuccess, setOfficerSuccess] = useState('');

  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [projectForm, setProjectForm] = useState({
    title: '', description: '', budget: '', village_id: '', status: 'PLANNED', progress: 0
  });
  const [projectError, setProjectError] = useState('');
  const [projectSuccess, setProjectSuccess] = useState('');

  // Socket Connection for Notifications
  useEffect(() => {
    const socket = io('http://127.0.0.1:8003');

    socket.on('new_complaint', (data) => {
      // Basic check for block/panchayat or roles
      if (user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN' || 
          (user?.panchayat_id && data.panchayat_id === user.panchayat_id) ||
          (user?.block_id && data.block_id === user.block_id)) {
        
        // Show live notification toast
        setNotification(data);
        
        // Auto-dismiss after 10 seconds
        setTimeout(() => {
          setNotification(prev => prev && prev.id === data.id ? null : prev);
        }, 10000);
      }
    });

    return () => socket.disconnect();
  }, [user]);

  // Fetch Officers
  const fetchOfficers = async () => {
    setLoadingOfficers(true);
    try {
      const res = await fetch('http://127.0.0.1:8003/api/admin/officers');
      if (res.ok) {
        setOfficers(await res.json());
      }
    } catch (err) {
      console.error('Failed to fetch officers:', err);
    } finally {
      setLoadingOfficers(false);
    }
  };

  // Fetch Projects
  const fetchProjects = async () => {
    setLoadingProjects(true);
    try {
      const res = await fetch('http://127.0.0.1:8003/api/village/projects');
      if (res.ok) {
        setProjects(await res.json());
      }
    } catch (err) {
      console.error('Failed to fetch projects:', err);
    } finally {
      setLoadingProjects(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'employees') {
      fetchOfficers();
    } else if (activeTab === 'projects') {
      fetchProjects();
    }
  }, [activeTab]);

  // Handle Officer Submission
  const handleAddOfficer = async (e) => {
    e.preventDefault();
    setOfficerError('');
    setOfficerSuccess('');
    
    if (!officerForm.name || !officerForm.phone || officerForm.phone.length < 10) {
      setOfficerError('Please provide a valid Name and 10-digit Phone number.');
      return;
    }

    try {
      const res = await fetch('http://127.0.0.1:8003/api/admin/officers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: officerForm.name,
          phone_number: officerForm.phone,
          aadhaar_number: officerForm.aadhaar,
          role: officerForm.role,
          allocated_area: officerForm.area || 'Patna / Barh',
          status: officerForm.status
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setOfficerError(data.detail || 'Failed to create officer ID.');
      } else {
        setOfficerSuccess('Officer ID provisioned successfully!');
        fetchOfficers();
        setOfficerForm({ name: '', phone: '', aadhaar: '', role: 'FIELD_WORKER', area: '', status: 'Active' });
        setTimeout(() => {
          setShowOfficerModal(false);
          setOfficerSuccess('');
        }, 1500);
      }
    } catch (err) {
      setOfficerError('Network error: could not submit to server.');
    }
  };

  // Handle Project Submission
  const handleAddProject = async (e) => {
    e.preventDefault();
    setProjectError('');
    setProjectSuccess('');

    const villageId = parseInt(projectForm.village_id);
    if (!projectForm.title || isNaN(villageId)) {
      setProjectError('Please enter a valid Title and Village ID.');
      return;
    }

    try {
      const res = await fetch(`http://127.0.0.1:8003/api/village/${villageId}/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: projectForm.title,
          description: projectForm.description,
          budget: projectForm.budget ? parseInt(projectForm.budget) : 0,
          status: projectForm.status,
          percent_complete: parseInt(projectForm.progress) || 0
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setProjectError('Failed to create project.');
      } else {
        setProjectSuccess('Work order added successfully!');
        fetchProjects();
        setProjectForm({ title: '', description: '', budget: '', village_id: '', status: 'PLANNED', progress: 0 });
        setTimeout(() => {
          setShowProjectModal(false);
          setProjectSuccess('');
        }, 1500);
      }
    } catch (err) {
      setProjectError('Network error: could not connect to server.');
    }
  };

  // Trigger PDF report download
  const handleDownloadReport = () => {
    // Generate a simple CSV or redirect to download report
    window.open('http://127.0.0.1:8003/api/reports/download/excel', '_blank');
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-[#030712] text-slate-100">
      
      {/* Real-time Toast Notifications */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0b1120] border-2 border-blue-500/50 text-white rounded-[2rem] p-6 shadow-2xl max-w-md animate-in slide-in-from-bottom-5 duration-500 backdrop-blur-xl">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-blue-500/10 text-blue-400 rounded-2xl flex items-center justify-center shrink-0 border border-blue-500/20">
              <MessageSquareWarning size={24} className="animate-pulse" />
            </div>
            <div className="flex-grow">
              <div className="flex items-center justify-between gap-4 mb-1">
                <h4 className="font-black text-xs uppercase tracking-widest text-blue-400">Live Grievance Alert</h4>
                <button onClick={() => setNotification(null)} className="text-slate-500 hover:text-white transition">
                  <X size={16} />
                </button>
              </div>
              <p className="text-xs text-slate-300 font-bold mb-4 leading-relaxed">
                New ticket {notification.ticket_id} ({notification.category}) registered at {notification.location || 'Patna'}.
              </p>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => {
                    setActiveTab('complaints');
                    setTimeout(() => {
                      window.dispatchEvent(new CustomEvent('inspect_complaint', { detail: notification.id }));
                    }, 100);
                    setNotification(null);
                  }}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-600/30"
                >
                  Inspect Live
                </button>
                <button 
                  onClick={() => setNotification(null)}
                  className="px-5 py-2.5 border border-slate-700 hover:border-slate-500 text-slate-400 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar Navigation */}
      <aside className="w-72 bg-[#0b1120] border-r border-slate-800 flex flex-col shrink-0">
        <div className="p-8 border-b border-slate-800 flex items-center gap-4">
          <div className="w-10 h-10 bg-gov-blue rounded-2xl flex items-center justify-center font-black text-white shadow-lg shadow-gov-blue/20">
            BR
          </div>
          <div>
            <h2 className="text-sm font-black uppercase tracking-tight text-white">Bihar Admin Hub</h2>
            <p className="text-[9px] text-emerald-500 font-black uppercase tracking-widest mt-0.5">Live Region Node</p>
          </div>
        </div>

        <nav className="flex-grow py-8 space-y-1">
          <SidebarLink active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon={<BarChart3 size={18}/>} label="Executive Analytics" />
          <SidebarLink active={activeTab === 'complaints'} onClick={() => setActiveTab('complaints')} icon={<MessageSquareWarning size={18}/>} label="Grievance Hub" />
          <SidebarLink active={activeTab === 'projects'} onClick={() => setActiveTab('projects')} icon={<FolderKanban size={18}/>} label="State Work Orders" />
          <SidebarLink active={activeTab === 'employees'} onClick={() => setActiveTab('employees')} icon={<Users size={18}/>} label="Officer Registry" />
        </nav>

        <div className="p-8 border-t border-slate-800 bg-black/20">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center font-black border border-white/10 shadow-lg text-white">
              {user?.name?.[0]?.toUpperCase() || 'AD'}
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-widest leading-none mb-1 text-slate-200">{user?.name || 'Administrator'}</p>
              <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">{user?.role || 'SUPER_ADMIN'}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="flex-grow p-10 overflow-y-auto bg-[#030712]">
        
        {/* TAB 1: EXECUTIVE ANALYTICS */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-3xl font-black tracking-tight text-white">Command Analytics</h1>
                <p className="text-slate-400 text-sm mt-1">Real-time dynamic telemetry synced directly from Bihar Panchayat nodes.</p>
              </div>
              <button 
                onClick={handleDownloadReport}
                className="px-6 py-3.5 bg-gov-blue hover:bg-gov-dark text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-gov-blue/20 transition-all"
              >
                Generate Audit Spreadsheet
              </button>
            </div>
            <RealAdminDashboard view="overview" />
          </div>
        )}

        {/* TAB 2: GRIEVANCE HUB */}
        {activeTab === 'complaints' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-black tracking-tight text-white">Grievance Hub</h1>
              <p className="text-slate-400 text-sm mt-1">Lodge actions, update status codes, add timeline checkpoints, and note audits.</p>
            </div>
            <RealAdminDashboard view="complaints" />
          </div>
        )}

        {/* TAB 3: STATE WORK ORDERS */}
        {activeTab === 'projects' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="flex justify-between items-end">
              <div>
                <h1 className="text-3xl font-black text-white tracking-tight leading-none">State Work Orders</h1>
                <p className="text-slate-400 text-sm mt-2">Centralized tracking of local primary school wings, road asphalt paving, and water pipelines.</p>
              </div>
              <button 
                onClick={() => setShowProjectModal(true)}
                className="gov-button-primary bg-blue-600 hover:bg-blue-500 flex items-center gap-3 px-8 py-4 text-xs shadow-xl shadow-blue-600/20 uppercase tracking-widest font-black"
              >
                <Plus size={16} /> Commission Work Order
              </button>
            </div>

            {loadingProjects ? (
              <div className="p-24 text-center">
                <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-slate-500 text-sm">Syncing works telemetry...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((proj) => (
                  <div key={proj.id || proj._id} className="bg-[#0b1120] border border-slate-800 p-8 rounded-[2rem] hover:border-slate-700 transition group relative overflow-hidden">
                    <div className="absolute top-0 right-0 px-4 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-bl-2xl bg-blue-600 text-white shadow-lg">
                      {proj.status}
                    </div>
                    
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 font-mono">NODE-VL-{proj.village_id || 'PAT'}</p>
                    <h3 className="text-xl font-black text-white leading-tight mb-4 group-hover:text-blue-400 transition">{proj.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed mb-6 font-medium line-clamp-3">{proj.description || 'No description provided for this work order.'}</p>
                    
                    <div className="grid grid-cols-2 gap-6 pt-6 border-t border-slate-800/80 mb-6">
                      <div>
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Approved Budget</p>
                        <p className="text-sm font-black text-emerald-400">₹{proj.budget?.toLocaleString('en-IN') || '—'}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Created Date</p>
                        <p className="text-xs font-bold text-slate-300">{proj.created_at ? new Date(proj.created_at).toLocaleDateString('en-IN') : '—'}</p>
                      </div>
                    </div>

                    <div className="pt-2">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Progress Bar</span>
                        <span className="text-xs font-black text-blue-400">{proj.percent_complete}%</span>
                      </div>
                      <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden p-0.5 border border-slate-800">
                        <div className="bg-blue-600 h-full rounded-full transition-all duration-1000" style={{ width: `${proj.percent_complete}%` }}></div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {projects.length === 0 && (
                  <div className="col-span-full bg-[#0b1120] border-2 border-dashed border-slate-800 rounded-[2rem] p-16 text-center">
                    <FolderKanban size={48} className="mx-auto text-slate-600 mb-4" />
                    <p className="text-slate-400 font-black text-sm uppercase tracking-widest">No Projects Found</p>
                    <p className="text-slate-600 text-xs mt-1">Commission a new work order to begin telemetry tracking.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: OFFICER REGISTRY */}
        {activeTab === 'employees' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="flex justify-between items-end">
              <div>
                <h1 className="text-3xl font-black text-white tracking-tight leading-none">Officer Registry</h1>
                <p className="text-slate-400 text-sm mt-2">Provision new security logins, allocate block jurisdictions, and manage nodes.</p>
              </div>
              <button 
                onClick={() => setShowOfficerModal(true)}
                className="gov-button-primary bg-blue-600 hover:bg-blue-500 flex items-center gap-3 px-8 py-4 text-xs shadow-xl shadow-blue-600/20 uppercase tracking-widest font-black"
              >
                <Plus size={16} /> Provision Officer ID
              </button>
            </div>

            {loadingOfficers ? (
              <div className="p-24 text-center">
                <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-slate-500 text-sm">Loading security index...</p>
              </div>
            ) : (
              <div className="bg-[#0b1120] border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
                <table className="w-full text-left">
                  <thead className="bg-[#0d1527] text-slate-400 font-black uppercase tracking-[0.15em] text-[9px] border-b border-slate-800">
                    <tr>
                      <th className="px-8 py-5">Officer Identity</th>
                      <th className="px-8 py-5">Allocation Node</th>
                      <th className="px-8 py-5">Security Rank</th>
                      <th className="px-8 py-5">Aadhaar Verification</th>
                      <th className="px-8 py-5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs font-semibold text-slate-300 divide-y divide-slate-800/60">
                    {officers.map((off, idx) => (
                      <tr key={off.id || idx} className="hover:bg-slate-800/10 transition-colors">
                        <td className="px-8 py-6 flex items-center gap-4">
                          <div className="w-9 h-9 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center text-[10px] font-black text-slate-400 shrink-0">
                            {off.name?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <p className="text-white font-black text-sm">{off.name}</p>
                            <p className="text-[10px] font-mono text-blue-400 mt-0.5">{off.employee_id || 'FIELD-OFFICER'}</p>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-2 bg-[#030712] px-3.5 py-1.5 rounded-xl border border-slate-800 inline-flex">
                            <MapPin size={12} className="text-blue-500" />
                            <span className="uppercase tracking-widest text-[9px] font-black">{off.allocated_area || 'Bihar HQ'}</span>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-[10px] text-slate-400 uppercase tracking-widest font-black">{off.role?.replace('_', ' ')}</td>
                        <td className="px-8 py-6 text-slate-500 font-mono">
                          {off.aadhaar_number ? `XXXX-XXXX-${off.aadhaar_number.slice(-4)}` : '—'}
                        </td>
                        <td className="px-8 py-6">
                          <span className={`px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest border ${
                            off.status === 'Active' || off.status === 'ACTIVE'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                              : 'bg-red-500/10 text-red-400 border-red-500/20'
                          }`}>
                            {off.status || 'Active'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </main>

      {/* MODAL: PROVISION OFFICER ID */}
      {showOfficerModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-[#0b1120] border border-slate-800 rounded-[2.5rem] p-10 max-w-lg w-full relative shadow-2xl animate-in zoom-in-95 duration-300">
            <button onClick={() => { setShowOfficerModal(false); setOfficerError(''); setOfficerSuccess(''); }} className="absolute top-6 right-6 text-slate-500 hover:text-white transition">
              <X size={20} />
            </button>
            
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-blue-500/10 text-blue-400 rounded-xl flex items-center justify-center border border-blue-500/20"><UserCheck size={20}/></div>
              <h2 className="text-2xl font-black text-white tracking-tight uppercase">Provision Officer</h2>
            </div>
            
            <form onSubmit={handleAddOfficer} className="space-y-6">
              {officerError && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold rounded-xl">{officerError}</div>
              )}
              {officerSuccess && (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold rounded-xl flex items-center gap-2">
                  <Check size={16} /> {officerSuccess}
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Legal Name</label>
                  <input type="text" required value={officerForm.name} onChange={(e) => setOfficerForm({...officerForm, name: e.target.value})} className="w-full bg-[#030712] border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="e.g. Amit Kumar" />
                </div>
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Phone Number</label>
                  <input type="tel" required value={officerForm.phone} onChange={(e) => setOfficerForm({...officerForm, phone: e.target.value.replace(/\D/g, '')})} className="w-full bg-[#030712] border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="10-digit primary contact" />
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Aadhaar UID Number</label>
                <input type="text" required value={officerForm.aadhaar} onChange={(e) => setOfficerForm({...officerForm, aadhaar: e.target.value.replace(/\D/g, '').slice(0,12)})} className="w-full bg-[#030712] border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono tracking-widest text-center" placeholder="12-digit Aadhaar UID" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Jurisdiction Node</label>
                  <input type="text" value={officerForm.area} onChange={(e) => setOfficerForm({...officerForm, area: e.target.value})} className="w-full bg-[#030712] border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="e.g. Patna / Barh" />
                </div>
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Officer Rank</label>
                  <select value={officerForm.role} onChange={(e) => setOfficerForm({...officerForm, role: e.target.value})} className="w-full bg-[#030712] border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500">
                    <option value="FIELD_WORKER">Field Supervisor</option>
                    <option value="VILLAGE_OFFICER">Nodal Officer</option>
                    <option value="DEPT_HEAD">Technical Auditor</option>
                    <option value="DISTRICT_ADMIN">District Registrar</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-xl text-xs font-black uppercase tracking-widest shadow-xl shadow-blue-600/30 transition">
                Provision Officer Key
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: COMMISSION WORK ORDER */}
      {showProjectModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-[#0b1120] border border-slate-800 rounded-[2.5rem] p-10 max-w-lg w-full relative shadow-2xl animate-in zoom-in-95 duration-300">
            <button onClick={() => { setShowProjectModal(false); setProjectError(''); setProjectSuccess(''); }} className="absolute top-6 right-6 text-slate-500 hover:text-white transition">
              <X size={20} />
            </button>
            
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-blue-500/10 text-blue-400 rounded-xl flex items-center justify-center border border-blue-500/20"><FolderKanban size={20}/></div>
              <h2 className="text-2xl font-black text-white tracking-tight uppercase">Commission Work Order</h2>
            </div>
            
            <form onSubmit={handleAddProject} className="space-y-6">
              {projectError && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold rounded-xl">{projectError}</div>
              )}
              {projectSuccess && (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold rounded-xl flex items-center gap-2">
                  <Check size={16} /> {projectSuccess}
                </div>
              )}

              <div>
                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Project Title</label>
                <input type="text" required value={projectForm.title} onChange={(e) => setProjectForm({...projectForm, title: e.target.value})} className="w-full bg-[#030712] border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="e.g. Primary School Asphalt Road" />
              </div>

              <div>
                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Project Description</label>
                <textarea rows={3} value={projectForm.description} onChange={(e) => setProjectForm({...projectForm, description: e.target.value})} className="w-full bg-[#030712] border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none" placeholder="Provide full scope details..." />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Approved Budget (INR)</label>
                  <input type="number" value={projectForm.budget} onChange={(e) => setProjectForm({...projectForm, budget: e.target.value})} className="w-full bg-[#030712] border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="Budget in Rupees" />
                </div>
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Panchayat / Village ID</label>
                  <input type="number" required value={projectForm.village_id} onChange={(e) => setProjectForm({...projectForm, village_id: e.target.value})} className="w-full bg-[#030712] border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="e.g. 1" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Current Status</label>
                  <select value={projectForm.status} onChange={(e) => setProjectForm({...projectForm, status: e.target.value})} className="w-full bg-[#030712] border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500">
                    <option value="PLANNED">Planned</option>
                    <option value="ONGOING">Ongoing</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Percent Complete</label>
                  <input type="number" min="0" max="100" value={projectForm.progress} onChange={(e) => setProjectForm({...projectForm, progress: e.target.value})} className="w-full bg-[#030712] border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="0 to 100" />
                </div>
              </div>

              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-xl text-xs font-black uppercase tracking-widest shadow-xl shadow-blue-600/30 transition">
                Create Work Order
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

const SidebarLink = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-4 px-8 py-4.5 text-[10px] font-black uppercase tracking-[0.2em] transition-all border-l-4 ${
      active 
        ? 'bg-[#0f172a] text-blue-400 border-blue-500 shadow-[inset_4px_0_15px_rgba(59,130,246,0.05)]' 
        : 'text-slate-500 border-transparent hover:text-slate-200 hover:bg-slate-800/10'
    }`}
  >
    <div className={active ? 'text-blue-400' : 'text-slate-500'}>{icon}</div> 
    {label}
  </button>
);

export default AdminDashboard;
