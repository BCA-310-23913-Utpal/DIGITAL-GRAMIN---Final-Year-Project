import React, { useState } from 'react';
import { RouteIcon as Road, HardHat, IndianRupee, Clock, CheckCircle2, Info, ChevronRight, MapPin, Calendar, Building2 } from 'lucide-react';
import useRegionStore from '../store/regionStore';

const Dashboard = () => {
  const { selectedRegion } = useRegionStore();
  const [selectedProject, setSelectedProject] = useState(null);

  const projects = [
    {
      id: 1,
      title: "Main Village Road Repair",
      status: "Ongoing",
      budget: "₹12 Lakhs",
      description: "Laying down a 2km asphalt road connecting the main highway to the village square. This project aims to improve connectivity and reduce travel time for farmers transporting goods.",
      image: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&q=80",
      location: "East Sector to Square",
      startDate: "March 15, 2026",
      completion: "65%",
      timeline: [
        { date: "March 15", event: "Project Sanctioned & Budget Allocated", done: true },
        { date: "March 20", event: "Material Sourcing & Contractor Assignment", done: true },
        { date: "April 05", event: "Initial Land Leveling & Grading", done: true },
        { date: "May 01", event: "First Layer of Asphalt Paving", done: false },
        { date: "May 20", event: "Final Inspection & Handover", done: false },
      ]
    },
    {
      id: 2,
      title: "Primary School Renovation",
      status: "Completed",
      budget: "₹5 Lakhs",
      description: "Comprehensive repair of the school infrastructure including roof waterproofing, interior/exterior painting, and installation of interactive smart boards for better digital learning.",
      image: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&q=80",
      location: "Sector 2, Education Hub",
      startDate: "January 10, 2026",
      completion: "100%",
      timeline: [
        { date: "Jan 10", event: "Structural Assessment", done: true },
        { date: "Jan 25", event: "Interior Renovation Started", done: true },
        { date: "Feb 15", event: "Smart Class Installation", done: true },
        { date: "March 01", event: "Project Completion Ceremony", done: true },
      ]
    },
    {
      id: 3,
      title: "Water Filtration Plant",
      status: "Planned",
      budget: "₹8 Lakhs",
      description: "Installing a central RO water filtration plant to provide 24/7 clean drinking water access to all 500 households in the village. Includes automated billing and tank monitoring.",
      image: "https://images.unsplash.com/photo-1520694478166-daaaaec95b69?auto=format&fit=crop&q=80",
      location: "Central Water Tank Area",
      startDate: "June 2026",
      completion: "0%",
      timeline: [
        { date: "May 10", event: "Tendering Process", done: false },
        { date: "June 01", event: "Foundation Work", done: false },
        { date: "July 15", event: "Machinery Installation", done: false },
      ]
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 pb-32">
      {!selectedProject ? (
        <>
          <div className="text-center mb-12 mt-6 animate-in fade-in slide-in-from-top-4 duration-700">
            <h1 className="text-4xl lg:text-6xl font-black text-white mb-4 tracking-tighter uppercase">
              {selectedRegion?.name || 'Village'} <span className="text-emerald-500">Dashboard</span>
            </h1>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto font-medium">
              Real-time transparency into development for {selectedRegion?.hierarchy?.panchayat?.name || 'your local area'}, {selectedRegion?.hierarchy?.block?.name}.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            <StatsCard icon={<Road />} value="03" label="Active Projects" color="text-blue-500" />
            <StatsCard icon={<HardHat />} value="01" label="Under Review" color="text-amber-500" />
            <StatsCard icon={<IndianRupee />} value="₹45L+" label="District Fund" color="text-emerald-500" />
          </div>

          <div className="flex items-center justify-between mb-8 border-b border-slate-800 pb-4">
             <h2 className="text-xl font-black text-white uppercase tracking-widest">Public Work Orders</h2>
             <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest bg-slate-900 px-3 py-1 rounded-full">Updated 1h ago</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((project) => (
              <div 
                key={project.id} 
                className="glass-card overflow-hidden group hover:border-blue-500/50 transition-all duration-500 cursor-pointer shadow-xl shadow-black/20"
                onClick={() => setSelectedProject(project)}
              >
                <div className="h-56 bg-slate-700 overflow-hidden relative">
                   <img src={project.image} alt={project.title} className="w-full h-full object-cover group-hover:scale-110 transition duration-1000" />
                   <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60"></div>
                   <div className="absolute top-4 right-4">
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                        project.status === 'Ongoing' ? 'bg-blue-600/20 text-blue-400 border-blue-500/20' :
                        project.status === 'Completed' ? 'bg-emerald-600/20 text-emerald-400 border-emerald-500/20' :
                        'bg-slate-800/80 text-slate-400 border-slate-700'
                      }`}>
                        {project.status}
                      </span>
                   </div>
                </div>
                <div className="p-8">
                  <h3 className="text-2xl font-black text-white leading-tight mb-3 tracking-tighter">{project.title}</h3>
                  <p className="text-slate-400 text-sm mb-8 line-clamp-2 font-medium leading-relaxed">
                    {project.description}
                  </p>
                  <div className="flex justify-between items-center pt-6 border-t border-slate-800/50">
                    <div>
                      <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">Fund Allocation</p>
                      <span className="text-white text-lg font-black">{project.budget}</span>
                    </div>
                    <button className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-lg">
                      <ChevronRight size={20} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        /* PROJECT DETAIL VIEW */
        <div className="animate-in fade-in slide-in-from-bottom-6 duration-700 max-w-5xl mx-auto">
          <button 
            onClick={() => setSelectedProject(null)} 
            className="mb-8 flex items-center gap-3 text-slate-400 hover:text-white transition-all group font-black text-xs uppercase tracking-[0.2em]"
          >
            <div className="p-2 bg-slate-900 rounded-lg group-hover:bg-slate-800"><ChevronRight size={18} className="rotate-180" /></div>
            Back to Archive
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 space-y-10">
              <div className="bg-[#0b1120] border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl">
                <img src={selectedProject.image} className="w-full h-72 object-cover" alt={selectedProject.title} />
                <div className="p-8 lg:p-12">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                    <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Public Infrastructure ID: PRJ-00{selectedProject.id}</span>
                  </div>
                  <h1 className="text-4xl lg:text-5xl font-black text-white mb-6 tracking-tighter leading-none">{selectedProject.title}</h1>
                  <p className="text-slate-400 text-lg leading-relaxed mb-8">
                    {selectedProject.description}
                  </p>
                  
                  <div className="grid grid-cols-2 gap-6 pt-8 border-t border-slate-800">
                    <DetailItem label="Location" value={selectedProject.location} icon={<MapPin size={18} />} />
                    <DetailItem label="Start Date" value={selectedProject.startDate} icon={<Calendar size={18} />} />
                    <DetailItem label="Contractor" value="Panchayat Works Dept." icon={<Building2 size={18} />} />
                    <DetailItem label="Budget" value={selectedProject.budget} icon={<IndianRupee size={18} />} />
                  </div>
                </div>
              </div>

              <div className="bg-[#0b1120] border border-slate-800 rounded-[2.5rem] p-8 lg:p-12">
                 <h3 className="text-xl font-black text-white mb-10 uppercase tracking-widest flex items-center gap-3">
                   <Clock className="text-blue-500" /> Milestone Tracking
                 </h3>
                 <div className="space-y-8 relative">
                    <div className="absolute left-[11px] top-2 bottom-2 w-[2px] bg-slate-800"></div>
                    {selectedProject.timeline.map((item, i) => (
                      <div key={i} className="flex gap-6 relative">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center z-10 ${item.done ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'bg-slate-800'}`}>
                          {item.done && <CheckCircle2 className="text-white" size={14} />}
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{item.date}</p>
                          <p className={`font-bold ${item.done ? 'text-white' : 'text-slate-500'}`}>{item.event}</p>
                        </div>
                      </div>
                    ))}
                 </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-8">
              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2.5rem] p-10 text-white shadow-2xl">
                 <h3 className="text-sm font-black uppercase tracking-widest mb-8 opacity-80">Completion Pulse</h3>
                 <div className="relative w-48 h-48 mx-auto mb-8">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="16" fill="transparent" className="text-white/10" />
                      <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="16" fill="transparent" 
                        strokeDasharray={552}
                        strokeDashoffset={552 - (552 * parseInt(selectedProject.completion)) / 100}
                        className="text-white transition-all duration-1000 ease-out" 
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                       <span className="text-4xl font-black">{selectedProject.completion}</span>
                       <span className="text-[10px] font-black uppercase tracking-widest opacity-70">Progress</span>
                    </div>
                 </div>
                 <div className="bg-white/10 p-4 rounded-2xl flex items-center gap-3">
                    <Info size={20} />
                    <p className="text-xs font-medium leading-relaxed">This data is verified by District Administration and Panchayat Audit Team.</p>
                 </div>
              </div>

              <div className="bg-[#0b1120] border border-slate-800 rounded-[2.5rem] p-8">
                <h3 className="text-sm font-black text-white mb-6 uppercase tracking-widest">Public Impact</h3>
                <div className="space-y-4">
                   <ImpactBadge msg="Affects 1,200+ Citizens" />
                   <ImpactBadge msg="Improves Travel Efficiency by 40%" />
                   <ImpactBadge msg="Safety Standard Certified" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Helper Components ---

const StatsCard = ({ icon, value, label, color }) => (
  <div className="glass-card p-8 flex items-center space-x-6 hover:border-slate-600 transition-all duration-300">
    <div className={`bg-slate-900 p-4 rounded-2xl border border-slate-800 ${color}`}>
      {React.cloneElement(icon, { size: 28 })}
    </div>
    <div>
      <h3 className="text-4xl font-black text-white tracking-tighter">{value}</h3>
      <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">{label}</p>
    </div>
  </div>
);

const DetailItem = ({ label, value, icon }) => (
  <div className="flex items-center gap-3">
    <div className="text-blue-500 opacity-80">{icon}</div>
    <div>
      <p className="text-[9px] text-slate-600 font-black uppercase tracking-widest leading-none mb-1">{label}</p>
      <p className="text-sm text-slate-300 font-bold">{value}</p>
    </div>
  </div>
);

const ImpactBadge = ({ msg }) => (
  <div className="flex items-center gap-3 bg-slate-900/50 p-3 rounded-xl border border-slate-800/50">
    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
    <span className="text-xs font-bold text-slate-400">{msg}</span>
  </div>
);

export default Dashboard;
