import React, { useState } from 'react';
import { biharData } from '../data/biharData';
import { useStore } from '../store/useStore';
import { Landmark, MapPin, Building2, ChevronRight, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

const Landing = () => {
  const [district, setDistrict] = useState('');
  const [block, setBlock] = useState('');
  const [village, setVillage] = useState('');
  
  const setSelectedRegion = useStore((state) => state.setSelectedRegion);

  const availableBlocks = biharData.find(d => d.district === district)?.blocks || [];
  const availableVillages = availableBlocks.find(b => b.name === block)?.villages || [];

  const handleProceed = () => {
    if (district && block && village) {
      setSelectedRegion({ district, block, village });
    }
  };

  return (
    <div className="min-h-screen bg-gov-light flex flex-col">
      {/* Mini Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gov-blue rounded flex items-center justify-center font-black text-white">BR</div>
          <h1 className="text-sm font-black uppercase tracking-tight text-slate-800">Bihar Governance Portal</h1>
        </div>
        <Link to="/admin/login" className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-gov-blue flex items-center gap-2">
          <ShieldCheck size={14} /> Officer Login
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-4xl w-full grid md:grid-cols-2 bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200">
          
          <div className="bg-gov-blue p-10 flex flex-col justify-center text-white relative">
            <div className="absolute top-0 right-0 p-8 opacity-10"><Landmark size={120} /></div>
            <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center mb-8 shadow-xl">
              <img src="https://upload.wikimedia.org/wikipedia/commons/e/e9/Seal_of_Bihar.svg" alt="Bihar Seal" className="w-14" />
            </div>
            <h1 className="text-4xl font-black mb-4 uppercase tracking-tighter leading-none">Government of Bihar</h1>
            <p className="text-gov-light opacity-80 text-sm font-medium leading-relaxed mb-8">
              Decentralized Public Governance & Transparency Platform for Rural and Urban Administration.
            </p>
            
            <div className="space-y-4">
              <Feature icon={<Building2 />} text="Real-time Infrastructure Monitoring" />
              <Feature icon={<MapPin />} text="Localized Public Grievance Desk" />
            </div>
          </div>

          <div className="p-10 lg:p-14">
            <h2 className="text-3xl font-black text-slate-800 mb-8 tracking-tight">Select Location</h2>

            <div className="space-y-6">
              <LocationDropdown label="District" value={district} onChange={(v) => { setDistrict(v); setBlock(''); setVillage(''); }} options={biharData.map(d => d.district)} />
              <LocationDropdown label="Block" value={block} onChange={(v) => { setBlock(v); setVillage(''); }} options={availableBlocks.map(b => b.name)} disabled={!district} />
              <LocationDropdown label="Village / City" value={village} onChange={setVillage} options={availableVillages} disabled={!block} />

              <button 
                onClick={handleProceed}
                disabled={!village}
                className="w-full gov-button-primary py-5 flex items-center justify-center gap-3 mt-10 disabled:opacity-50 disabled:cursor-not-allowed text-base tracking-widest"
              >
                Access Dashboard <ChevronRight size={20} />
              </button>
            </div>

            <div className="mt-12 text-center">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed">
                Official Portal · Digital Bihar Mission<br/>Empowering citizens with localized data.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Feature = ({ icon, text }) => (
  <div className="flex items-center gap-4 bg-white/10 p-4 rounded-2xl border border-white/5">
    <div className="text-gov-accent">{icon}</div>
    <span className="text-xs font-black uppercase tracking-wider">{text}</span>
  </div>
);

const LocationDropdown = ({ label, value, onChange, options, disabled }) => (
  <div>
    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 px-1">{label}</label>
    <select 
      className="gov-input bg-slate-50 border-slate-200 disabled:opacity-30 disabled:cursor-not-allowed font-bold text-slate-700"
      disabled={disabled}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">Choose {label}</option>
      {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
    </select>
  </div>
);

export default Landing;
