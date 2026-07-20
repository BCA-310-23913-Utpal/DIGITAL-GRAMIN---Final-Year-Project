import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { io } from 'socket.io-client';
import { Shield, Activity, Users, AlertTriangle, Map as MapIcon, Maximize2, Zap, Radio, Clock } from 'lucide-react';

const WarRoom = () => {
  const [metrics, setMetrics] = useState({
    total_complaints: 0,
    pending_approvals: 0,
    sla_violations: 0,
    resolution_rate: 0
  });
  const [alerts, setAlerts] = useState([
    { id: 1, type: 'EMERGENCY', msg: 'Water pipeline burst - Ward 5', village: 'Amla', time: '2m ago' },
    { id: 2, type: 'SLA_BREACH', msg: 'Road repair pending > 72h', village: 'Budhpur', time: '5m ago' }
  ]);

  useEffect(() => {
    const socket = io('http://127.0.0.1:8003');

    socket.on('new_complaint', (data) => {
      setAlerts(prev => [
        { 
          id: Date.now(), 
          type: 'NEW_TICKET', 
          msg: `New ${data.category} ticket received: ${data.ticket_id}`, 
          village: 'System', 
          time: 'Just now' 
        },
        ...prev.slice(0, 9)
      ]);
      fetchMetrics();
    });

    socket.on('status_change', (data) => {
      setAlerts(prev => [
        { 
          id: Date.now(), 
          type: 'STATUS_UPDATE', 
          msg: `Ticket ${data.complaint_id} moved to ${data.status}`, 
          village: 'Admin', 
          time: 'Just now' 
        },
        ...prev.slice(0, 9)
      ]);
      fetchMetrics();
    });

    const fetchMetrics = async () => {
      try {
        const res = await fetch('http://127.0.0.1:8003/api/admin/metrics');
        if (res.ok) {
          const data = await res.json();
          setMetrics(data);
        }
      } catch (err) { console.error(err); }
    };
    
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 15000); 
    
    return () => {
      socket.disconnect();
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="p-4 lg:p-8 space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center animate-pulse">
            <Radio className="text-white" size={20} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tighter uppercase text-white">Live Operations Command</h1>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">District Secure Channel 04</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-8 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Live Tickets" value={metrics.total_complaints} icon={<Activity className="text-blue-400" />} color="border-blue-500/30" />
            <StatCard label="Pending Action" value={metrics.pending_approvals} icon={<Clock className="text-amber-400" />} color="border-amber-500/30" />
            <StatCard label="SLA Violations" value={metrics.sla_violations} icon={<AlertTriangle className="text-red-400" />} color="border-red-500/30" />
            <StatCard label="Efficiency" value={`${metrics.resolution_rate}%`} icon={<Zap className="text-emerald-400" />} color="border-emerald-500/30" />
          </div>

          <div className="relative aspect-video bg-slate-900 rounded-3xl border border-white/10 overflow-hidden group">
             <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
             <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <MapIcon size={48} className="text-slate-700 mx-auto mb-4 group-hover:scale-110 transition-transform duration-700" />
                  <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Tactical GIS Layer Active</p>
                </div>
             </div>
             <div className="absolute top-4 left-4 flex gap-2">
               <div className="px-3 py-1 bg-black/80 backdrop-blur-md rounded-full text-[10px] font-bold border border-white/10">SATELLITE</div>
               <div className="px-3 py-1 bg-blue-600 rounded-full text-[10px] font-bold">INFRASTRUCTURE</div>
             </div>
             
             <PulsingDot top="30%" left="40%" color="bg-red-500" />
             <PulsingDot top="60%" left="70%" color="bg-blue-500" />
             <PulsingDot top="50%" left="20%" color="bg-amber-500" />
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4">
          <div className="bg-slate-900/50 border border-white/10 rounded-3xl p-6 h-full flex flex-col min-h-[400px]">
            <div className="flex items-center gap-2 mb-6">
              <Radio size={16} className="text-red-500 animate-pulse" />
              <h2 className="font-bold uppercase tracking-widest text-xs text-white">Priority Alert Stream</h2>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
              <AnimatePresence>
                {alerts.map((alert) => (
                  <motion.div 
                    key={alert.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="p-4 bg-white/5 border border-white/5 rounded-2xl hover:bg-white/10 transition-all cursor-pointer"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className={`text-[8px] px-2 py-0.5 rounded font-black tracking-tighter ${alert.type === 'EMERGENCY' || alert.type === 'NEW_TICKET' ? 'bg-red-600' : 'bg-amber-600'}`}>
                        {alert.type}
                      </span>
                      <span className="text-[9px] text-slate-500 font-mono">{alert.time}</span>
                    </div>
                    <p className="text-xs font-bold leading-tight text-slate-200">{alert.msg}</p>
                    <div className="mt-2 text-[9px] text-slate-500 font-semibold flex items-center gap-1 uppercase">
                      <Users size={10} /> {alert.village} Sector
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            
            <button className="mt-6 w-full py-4 bg-red-600 rounded-2xl font-black uppercase tracking-widest text-[10px] text-white hover:bg-red-500 transition-all shadow-lg shadow-red-600/20">
              Dispatch Rapid Response
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon, color }) => (
  <div className={`bg-slate-900/40 border ${color} p-4 lg:p-6 rounded-3xl hover:bg-slate-900/60 transition-all group`}>
    <div className="flex justify-between items-start mb-4">
      <div className="p-2 bg-white/5 rounded-xl group-hover:scale-110 transition-transform">{icon}</div>
    </div>
    <div className="text-2xl lg:text-3xl font-black tracking-tighter mb-1 text-white">{value}</div>
    <div className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">{label}</div>
  </div>
);

const PulsingDot = ({ top, left, color }) => (
  <div className="absolute" style={{ top, left }}>
    <div className={`w-2 h-2 ${color} rounded-full z-10`}></div>
    <div className={`absolute -inset-2 ${color} rounded-full animate-ping opacity-40`}></div>
  </div>
);

export default WarRoom;
