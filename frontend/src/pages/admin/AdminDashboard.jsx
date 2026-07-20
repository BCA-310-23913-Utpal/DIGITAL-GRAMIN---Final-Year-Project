import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShieldAlert, Users, FolderKanban, Activity, Map as MapIcon, Siren, 
  FileText, ChevronRight, BarChart3, ArrowUpRight, TrendingUp, Clock,
  Filter, Search, User, Phone, MapPin, Tag, Fingerprint
} from 'lucide-react';
import { io } from 'socket.io-client';
import { 
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell 
} from 'recharts';

import Timeline from '../../components/admin/Timeline';
import InternalNotes from '../../components/admin/InternalNotes';
import ApprovalPanel from '../../components/admin/ApprovalPanel';

import { useStore } from '../../store/useStore';

const COLORS = ['#0ea5e9', '#6366f1', '#f59e0b', '#ef4444', '#10b981'];

const STATUS_STYLES = {
  PENDING:           'bg-amber-500/10 text-amber-400 border-amber-500/20',
  APPROVED:          'bg-slate-900 text-white border-slate-900',
  WORK_ORDER_CREATED:'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  IN_PROGRESS:       'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
  RESOLVED:          'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  VERIFIED:          'bg-green-500/10 text-green-400 border-green-500/20',
  REJECTED:          'bg-red-500/10 text-red-400 border-red-500/20',
};

const AdminDashboard = ({ view = 'overview' }) => {
  const { user } = useStore();
  const [currentView, setCurrentView] = useState(view);
  const [complaints, setComplaints] = useState([]);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [metrics, setMetrics] = useState({
    total_complaints: 0, pending_approvals: 0,
    sla_violations: 0,   resolution_rate: 0
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [loadingComplaints, setLoadingComplaints] = useState(true);

  useEffect(() => { setCurrentView(view); }, [view]);

  // ── Real-time socket ──
  useEffect(() => {
    const socket = io('http://127.0.0.1:8003');

    socket.on('new_complaint', (data) => {
      // Basic client-side filtering for sockets for now
      if (user?.role === 'SUPER_ADMIN' || 
          (user?.panchayat_id && data.panchayat_id === user.panchayat_id) ||
          (user?.block_id && data.block_id === user.block_id)) {
        setComplaints(prev => [data, ...prev]);
        setMetrics(prev => ({ ...prev, total_complaints: prev.total_complaints + 1, pending_approvals: prev.pending_approvals + 1 }));
      }
    });

    socket.on('status_change', (data) => {
      setComplaints(prev =>
        prev.map(c => c.id === data.complaint_id ? { ...c, status: data.status } : c)
      );
      fetchMetrics();
    });

    return () => socket.disconnect();
  }, [user]);

  // ── Helper to build query params ──
  const getRegionParams = () => {
    if (!user) return '';
    const params = new URLSearchParams();
    if (user.state_id) params.append('state_id', user.state_id);
    if (user.district_id) params.append('district_id', user.district_id);
    if (user.block_id) params.append('block_id', user.block_id);
    if (user.panchayat_id) params.append('panchayat_id', user.panchayat_id);
    if (user.village_id) params.append('village_id', user.village_id);
    return params.toString();
  };

  const fetchData = async () => {
    setLoadingComplaints(true);
    try {
      const params = getRegionParams();
      const res = await fetch(`http://127.0.0.1:8003/api/complaints/?${params}`);
      if (res.ok) setComplaints(await res.json());
      await fetchMetrics();
    } catch (err) {
      console.error('Could not fetch complaints:', err);
    } finally {
      setLoadingComplaints(false);
    }
  };

  const fetchMetrics = async () => {
    try {
      const params = getRegionParams();
      const res = await fetch(`http://127.0.0.1:8003/api/admin/metrics?${params}`);
      if (res.ok) setMetrics(await res.json());
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchData(); }, []);

  const fetchFullDetails = async (id) => {
    try {
      // Mark as seen first (best-effort)
      try {
        await fetch(`http://127.0.0.1:8003/api/complaints/${id}/seen?viewer_id=${user?.id || 0}`, { method: 'POST' });
      } catch (_) {}
      const res = await fetch(`http://127.0.0.1:8003/api/complaints/id/${id}`);
      if (res.ok) setSelectedComplaint(await res.json());
      // refresh list to update seen flags
      fetchData();
    } catch (err) { console.error(err); }
  };

  const handleStatusUpdated = (updated) => {
    setComplaints(prev => prev.map(c => c.id === updated.id ? updated : c));
    if (selectedComplaint?.id === updated.id) setSelectedComplaint(updated);
    fetchMetrics();
  };

  // Listen for table quick-update events and apply them to state
  React.useEffect(() => {
    const onUpdated = (e) => {
      const updated = e.detail;
      setComplaints(prev => prev.map(c => c.id === updated.id ? updated : c));
      setSelectedComplaint(prev => (prev && prev.id === updated.id ? updated : prev));
      fetchMetrics();
    };
    const onInspect = (e) => {
      const id = e.detail;
      fetchFullDetails(id);
    };
    window.addEventListener('complaint:updated', onUpdated);
    window.addEventListener('inspect_complaint', onInspect);
    return () => {
      window.removeEventListener('complaint:updated', onUpdated);
      window.removeEventListener('inspect_complaint', onInspect);
    };
  }, []);

  const filteredComplaints = useMemo(() => {
    return complaints.filter(c => {
      const citizenName = c.citizen?.name || '';
      const citizenPhone = c.citizen?.phone_number || '';
      const matchesSearch =
        (c.ticket_id || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.category || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        citizenName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        citizenPhone.includes(searchQuery);
      const matchesFilter = filterStatus === 'ALL' || c.status === filterStatus;
      return matchesSearch && matchesFilter;
    });
  }, [complaints, searchQuery, filterStatus]);

  const chartData = [
    { name: 'Mon', count: 12 }, { name: 'Tue', count: 19 }, { name: 'Wed', count: 15 },
    { name: 'Thu', count: 22 }, { name: 'Fri', count: 30 }, { name: 'Sat', count: 25 },
    { name: 'Sun', count: 18 }
  ];

  const categoryData = useMemo(() => {
    const counts = {};
    complaints.forEach(c => {
      counts[c.category] = (counts[c.category] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [complaints]);

  return (
    <div className="p-4 lg:p-8">
      {selectedComplaint ? (
        /* ── COMPLAINT DETAIL VIEW ── */
        <div className="max-w-6xl mx-auto pb-20">
          <button
            onClick={() => setSelectedComplaint(null)}
            className="mb-8 flex items-center gap-2 text-slate-500 hover:text-white transition-all group"
          >
            <div className="p-2 bg-slate-900 rounded-lg group-hover:bg-slate-800">
              <ChevronRight size={18} className="rotate-180" />
            </div>
            <span className="font-black text-xs uppercase tracking-widest">Return to Dashboard</span>
          </button>

          <div className="grid grid-cols-12 gap-6 lg:gap-8">
            {/* Left: Main info + timeline + approval */}
            <div className="col-span-12 lg:col-span-8 space-y-6">
              {/* Header card */}
              <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-6 lg:p-8 shadow-2xl relative overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em]">
                    Ticket: {selectedComplaint.ticket_id}
                  </span>
                  <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${STATUS_STYLES[selectedComplaint.status] || STATUS_STYLES.PENDING}`}>
                    {selectedComplaint.status}
                  </span>
                </div>

                <h2 className="text-3xl font-black text-white mb-4 tracking-tighter capitalize">
                  {selectedComplaint.category}
                </h2>

                <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-800/50 text-slate-300 leading-relaxed text-sm mb-6">
                  {selectedComplaint.description}
                </div>

                {/* Meta stats */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <DetailStat label="Submitted"    value={new Date(selectedComplaint.created_at).toLocaleDateString('en-IN')} icon={<Clock size={13}/>} />
                  <DetailStat label="Citizen Name" value={selectedComplaint.citizen?.name || `REF-${selectedComplaint.citizen_id}`} icon={<User size={13}/>} />
                  <DetailStat label="Phone"        value={selectedComplaint.citizen?.phone_number || '—'} icon={<Phone size={13}/>} />
                  <DetailStat label="Aadhaar UID"  value={selectedComplaint.citizen?.aadhaar_number ? selectedComplaint.citizen.aadhaar_number.replace(/(\d{4})(?=\d)/g, '$1 - ') : '—'} icon={<Fingerprint size={13}/>} />
                  <DetailStat label="Location"     value={selectedComplaint.location || 'Not specified'} icon={<MapPin size={13}/>} />
                </div>
              </div>

              <Timeline timeline={selectedComplaint.timeline} />

              {/* Admin Decision Panel */}
              <div className="mb-4">
                <ProcessFlow currentStatus={selectedComplaint.status} />
              </div>
              <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-6 lg:p-8 shadow-xl">
                <h3 className="text-sm font-black text-white mb-6 uppercase tracking-widest flex items-center gap-2">
                  <Siren size={18} className="text-red-500" /> Administrative Decision Engine
                </h3>
                <ApprovalPanel
                  complaintId={selectedComplaint.id}
                  currentStatus={selectedComplaint.status}
                  onStatusChange={(updated) => {
                    setSelectedComplaint(updated);
                    // Refresh list too
                    setComplaints(prev => prev.map(c => c.id === updated.id ? { ...c, status: updated.status } : c));
                  }}
                />
              </div>
            </div>

            {/* Right: Notes + sector card */}
            <div className="col-span-12 lg:col-span-4 space-y-6">
              <InternalNotes
                complaintId={selectedComplaint.id}
                notes={selectedComplaint.internal_notes}
                onNoteAdded={(newNote) => setSelectedComplaint({
                  ...selectedComplaint,
                  internal_notes: [...(selectedComplaint.internal_notes || []), newNote]
                })}
              />

              <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-3xl p-6 text-white shadow-xl">
                <div className="flex items-center gap-3 mb-3">
                  <MapIcon size={18} />
                  <h4 className="font-black uppercase tracking-wider text-xs">Sector Tracking</h4>
                </div>
                <p className="text-sm opacity-80 mb-4 leading-relaxed">
                  {selectedComplaint.location
                    ? `Complaint tagged to: ${selectedComplaint.location}`
                    : 'No specific location provided. GIS auto-assigned to default sector.'}
                </p>
                <button className="w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-black uppercase tracking-widest transition-all">
                  View Heatmap Layer
                </button>
              </div>
            </div>
          </div>
        </div>

      ) : (
        /* ── MAIN DASHBOARD VIEWS ── */
        <div className="pb-20">

          {/* ── OVERVIEW ── */}
          {currentView === 'overview' && (
            <div className="space-y-8">
              {/* Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6">
                <MetricCard label="Live Tickets"    value={metrics.total_complaints}              icon={<FileText />}   color="text-blue-500"    trend="+12% vs last week" />
                <MetricCard label="Pending Approval" value={metrics.pending_approvals}            icon={<Activity />}   color="text-amber-500"   trend="Action required" />
                <MetricCard label="SLA Violations"  value={metrics.sla_violations}               icon={<ShieldAlert/>} color="text-rose-500"    trend="Attention needed" urgent />
                <MetricCard label="Efficiency"      value={`${metrics.resolution_rate}%`}        icon={<TrendingUp/>}  color="text-emerald-500" trend="Above target" />
              </div>

              {/* Charts row */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-[#0b1120] border border-slate-800 rounded-3xl p-6 lg:p-8">
                  <h3 className="text-sm font-black text-white uppercase tracking-widest mb-2">Ticket Volume (7-day)</h3>
                  <p className="text-xs text-slate-500 mb-6">Daily complaint submissions across all sectors</p>
                  <div className="h-[260px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%"  stopColor="#0ea5e9" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false}/>
                        <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false}/>
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }} itemStyle={{ color: '#fff', fontSize: '12px' }}/>
                        <Area type="monotone" dataKey="count" stroke="#0ea5e9" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-6">
                  <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6">Category Split</h3>
                  <div className="h-[220px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryData.length ? categoryData : [{name:'No data', value:1}]}
                          innerRadius={60} outerRadius={85} paddingAngle={4} dataKey="value"
                        >
                          {(categoryData.length ? categoryData : [{name:'No data'}]).map((_, i) => (
                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius:'12px' }}/>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2 mt-2">
                    {categoryData.slice(0,4).map((d,i) => (
                      <div key={d.name} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS[i % COLORS.length]}}/>
                          <span className="text-slate-400 capitalize">{d.name}</span>
                        </div>
                        <span className="text-white font-bold">{d.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent complaints mini-table */}
              <div className="bg-[#0b1120] border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
                <div className="p-5 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="font-black text-white uppercase tracking-widest text-xs">Latest Submissions</h3>
                  <span className="text-[10px] text-slate-500">{complaints.length} total</span>
                </div>
                <ComplaintTable
                  complaints={complaints.slice(0, 5)}
                  onSelect={fetchFullDetails}
                  loading={loadingComplaints}
                  user={user}
                  onStatusUpdated={handleStatusUpdated}
                />
              </div>
            </div>
          )}

          {/* ── COMPLAINTS VIEW ── */}
          {currentView === 'complaints' && (
            <div className="space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl lg:text-3xl font-black text-white tracking-tighter">Complaint Registry</h2>
                  <p className="text-slate-500 text-sm mt-1">All citizen grievances — click any row to inspect & act.</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  {/* Search */}
                  <div className="relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"/>
                    <input
                      type="text"
                      placeholder="Search ticket, name, category..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded-xl pl-8 pr-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500 w-56 transition"
                    />
                  </div>
                  {/* Status filter */}
                  <select
                    className="bg-slate-900 border border-slate-800 rounded-xl text-xs font-bold text-slate-300 px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                  >
                    <option value="ALL">ALL STATUS</option>
                    <option value="PENDING">PENDING</option>
                    <option value="APPROVED">APPROVED</option>
                    <option value="IN_PROGRESS">IN PROGRESS</option>
                    <option value="RESOLVED">RESOLVED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                  <button className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-600/20">
                    <Filter size={13}/> Export
                  </button>
                </div>
              </div>

              <div className="bg-[#0b1120] border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
                <ComplaintTable
                  complaints={filteredComplaints}
                  onSelect={fetchFullDetails}
                  loading={loadingComplaints}
                  user={user}
                  onStatusUpdated={handleStatusUpdated}
                />
                {!loadingComplaints && filteredComplaints.length === 0 && (
                  <div className="p-16 text-center">
                    <FileText size={40} className="mx-auto text-slate-700 mb-4"/>
                    <p className="text-slate-500 font-medium">No complaints match your filters.</p>
                    <p className="text-slate-700 text-sm mt-1">Try adjusting the search or status filter.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── ANALYTICS VIEW ── */}
          {currentView === 'analytics' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-6 lg:p-8">
                  <h3 className="text-sm font-black text-white mb-6 uppercase tracking-widest">Category Distribution</h3>
                  <div className="h-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryData.length ? categoryData : [{name:'No data', value:1}]}
                          innerRadius={80} outerRadius={110} paddingAngle={5} dataKey="value"
                        >
                          {(categoryData.length ? categoryData : [{}]).map((_,i) => (
                            <Cell key={i} fill={COLORS[i % COLORS.length]}/>
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor:'#0f172a', border:'1px solid #1e293b', borderRadius:'12px'}}/>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-6 lg:p-8">
                  <h3 className="text-sm font-black text-white mb-6 uppercase tracking-widest">Weekly Trend</h3>
                  <div className="h-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false}/>
                        <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false}/>
                        <YAxis stroke="#64748b" fontSize={11} tickLine={false}/>
                        <Tooltip contentStyle={{ backgroundColor:'#0f172a', border:'1px solid #1e293b', borderRadius:'12px'}}/>
                        <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={3} dot={{ r:4, fill:'#6366f1'}}/>
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ── Sub-components ──

const MetricCard = ({ label, value, icon, color, trend, urgent = false }) => (
  <div className={`bg-[#0b1120] border ${urgent ? 'border-rose-500/30 shadow-[0_0_20px_rgba(244,63,94,0.1)]' : 'border-slate-800'} p-6 rounded-3xl hover:border-slate-700 transition-all group`}>
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 bg-slate-900 rounded-2xl ${color} group-hover:scale-110 transition-transform`}>
        {React.cloneElement(icon, { size: 20 })}
      </div>
    </div>
    <h3 className="text-3xl lg:text-4xl font-black text-white tracking-tighter mb-1">{value}</h3>
    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-3">{label}</p>
    <div className={`text-[10px] font-bold flex items-center gap-1 ${urgent ? 'text-rose-400' : 'text-slate-500'}`}>
      <ArrowUpRight size={11}/> {trend}
    </div>
  </div>
);

const ComplaintTable = ({ complaints, onSelect, loading, onStatusUpdated, user }) => {
  if (loading) {
    return (
      <div className="p-12 text-center">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"/>
        <p className="text-slate-500 text-sm">Loading complaints...</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left min-w-[780px]">
        <thead>
          <tr className="text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] border-b border-slate-800/50 bg-slate-900/20">
            <th className="px-6 py-4">Ticket ID</th>
            <th className="px-6 py-4">Citizen</th>
            <th className="px-6 py-4">Category</th>
            <th className="px-6 py-4">Location</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4">Date</th>
            <th className="px-6 py-4 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/40">
          {complaints.map((c) => (
            <tr key={c.id} className="hover:bg-slate-800/20 transition-colors group cursor-pointer" onClick={() => onSelect(c.id)}>
              <td className="px-6 py-4 font-mono text-xs text-blue-400 font-bold whitespace-nowrap">{c.ticket_id}</td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                    <User size={12} className="text-slate-400"/>
                  </div>
                  <div>
                    <div className="text-xs text-white font-semibold">{c.citizen?.name || '—'}</div>
                    <div className="text-[10px] text-slate-600">{c.citizen?.phone_number || ''}</div>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="text-xs text-white font-semibold capitalize">{c.category}</div>
                <div className="text-[10px] text-slate-600 truncate max-w-[160px] mt-0.5">{c.description}</div>
              </td>
              <td className="px-6 py-4 text-xs text-slate-400 max-w-[120px]">
                <span className="truncate block">{c.location || '—'}</span>
              </td>
              <td className="px-6 py-4">
                {(() => {
                  const seen = c.seen === true;
                  const base = 'text-[10px] px-2.5 py-1 rounded-lg font-black uppercase tracking-wider border whitespace-nowrap';
                  const doneStatuses = ['APPROVED', 'RESOLVED', 'VERIFIED'];
                  if (doneStatuses.includes(c.status)) {
                    return <span className={`${base} bg-slate-900 text-white border-slate-900`}>{c.status}</span>;
                  }
                  if (!seen) {
                    return <span className={`${base} bg-slate-200 text-slate-700 border-slate-300`}>{c.status}</span>;
                  }
                  return <span className={`${base} ${STATUS_STYLES[c.status] || STATUS_STYLES.PENDING}`}>{c.status}</span>;
                })()}
              </td>
              <td className="px-6 py-4 text-xs text-slate-500 whitespace-nowrap">
                {new Date(c.created_at).toLocaleDateString('en-IN')}
              </td>
              <td className="px-6 py-4 text-right">
                <div className="flex items-center justify-end gap-2">
                  <div className="flex gap-2">
                    {c.status === 'PENDING' && (
                      <>
                        <button
                          onClick={(e) => { e.stopPropagation(); quickUpdate(e, c.id, 'APPROVED', 'Quick approve from list', user?.id || 1); }}
                          className="px-2 py-1 bg-emerald-600 text-white rounded-md text-[10px] font-bold"
                        >Approve</button>
                        <button
                          onClick={(e) => { e.stopPropagation(); quickUpdate(e, c.id, 'REJECTED', 'Quick reject from list', user?.id || 1); }}
                          className="px-2 py-1 bg-rose-600 text-white rounded-md text-[10px] font-bold"
                        >Reject</button>
                      </>
                    )}
                    {c.status === 'APPROVED' && (
                      <button
                        onClick={(e) => { e.stopPropagation(); quickUpdate(e, c.id, 'WORK_ORDER_CREATED', 'Work order created from list', user?.id || 1); }}
                        className="px-2 py-1 bg-blue-600 text-white rounded-md text-[10px] font-bold"
                      >Create WO</button>
                    )}
                    {c.status === 'WORK_ORDER_CREATED' && (
                      <button
                        onClick={(e) => { e.stopPropagation(); quickUpdate(e, c.id, 'RESOLVED', 'Marked resolved from list', user?.id || 1); }}
                        className="px-2 py-1 bg-emerald-600 text-white rounded-md text-[10px] font-bold"
                      >Resolve</button>
                    )}
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); onSelect(c.id); }}
                    className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-[10px] font-black text-slate-400 uppercase tracking-wider hover:text-white hover:border-slate-600 transition-all"
                  >
                    Inspect →
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

async function quickUpdate(e, id, newStatus, desc = '', performedBy = 1) {
  // fallback quick updater used inside the table buttons
  try {
    // The 'user' and 'onStatusUpdated' are available via closure in component usage,
    // but when called here as a standalone helper, we fetch directly.
    // To keep it simple, call the API and rely on parent to re-fetch via metrics or sockets.
    const res = await fetch(`http://127.0.0.1:8003/api/complaints/${id}/status?status=${newStatus}&performed_by=${performedBy}&description=${encodeURIComponent(desc)}`, { method: 'PATCH' });
    if (res.ok) {
      // notify via socket or parent refresh; try to read updated object
      const updated = await res.json();
      // Attempt to find a global onStatusUpdated by dispatching a custom event
      window.dispatchEvent(new CustomEvent('complaint:updated', { detail: updated }));
    } else {
      console.error('Status update failed', res.status);
    }
  } catch (err) { console.error(err); }
}

const DetailStat = ({ label, value, icon }) => (
  <div className="flex items-start gap-2.5 bg-slate-900/50 px-4 py-3 rounded-xl border border-slate-800">
    <span className="text-slate-500 mt-0.5 shrink-0">{icon}</span>
    <div className="min-w-0">
      <div className="text-[9px] text-slate-600 font-black uppercase tracking-widest mb-1">{label}</div>
      <div className="text-xs text-slate-200 font-semibold truncate">{value}</div>
    </div>
  </div>
);

export default AdminDashboard;

const ProcessFlow = ({ currentStatus }) => {
  const steps = [
    { key: 'PENDING', label: 'Submitted' },
    { key: 'APPROVED', label: 'Approved' },
    { key: 'WORK_ORDER_CREATED', label: 'Work Order' },
    { key: 'IN_PROGRESS', label: 'In Progress' },
    { key: 'RESOLVED', label: 'Resolved' },
    { key: 'VERIFIED', label: 'Verified' }
  ];

  const idx = steps.findIndex(s => s.key === currentStatus);
  return (
    <div className="flex items-center gap-3 overflow-x-auto py-2">
      {steps.map((s, i) => {
        const done = i < idx;
        const active = i === idx;
        return (
          <div key={s.key} className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs ${done ? 'bg-emerald-600 text-white' : active ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}`}>
              {done ? '✓' : i + 1}
            </div>
            <div className="text-xs">
              <div className={`font-bold ${active ? 'text-white' : 'text-slate-400'}`}>{s.label}</div>
            </div>
            {i < steps.length - 1 && <div className={`w-8 h-[2px] ${i < idx ? 'bg-emerald-600' : 'bg-slate-700'}`} />}
          </div>
        );
      })}
    </div>
  );
};
