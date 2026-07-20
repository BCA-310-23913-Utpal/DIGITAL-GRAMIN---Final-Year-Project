import React, { useState } from 'react';
import { biharData } from '../data/biharData';
import { useStore } from '../store/useStore';
import { Landmark, MapPin, Building2, ChevronRight } from 'lucide-react';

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
    <div className="min-h-screen bg-gov-light flex items-center justify-center p-4">
      <div className="max-w-4xl w-full grid md:grid-cols-2 bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
        
        {/* Left Side: Branding */}
        <div className="bg-gov-blue p-8 flex flex-col justify-center text-white">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mb-6">
            <img src="https://upload.wikimedia.org/wikipedia/commons/e/e9/Seal_of_Bihar.svg" alt="Bihar Seal" className="w-14" />
          </div>
          <h1 className="text-3xl font-black mb-2 uppercase tracking-tight">Bihar Governance</h1>
          <p className="text-gov-light opacity-80 text-sm mb-8">Operating System for Rural Administration & Public Welfare</p>
          
          <div className="space-y-4">
            <div className="flex items-center gap-3 bg-white/10 p-3 rounded-lg">
              <Landmark className="text-gov-accent" size={20} />
              <span className="text-sm font-medium">Real-time Project Tracking</span>
            </div>
            <div className="flex items-center gap-3 bg-white/10 p-3 rounded-lg">
              <MapPin className="text-gov-accent" size={20} />
              <span className="text-sm font-medium">Localized Governance</span>
            </div>
          </div>
        </div>

        {/* Right Side: Selection */}
        <div className="p-8 lg:p-12">
          <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            Select Your Location
          </h2>

          <div className="space-y-6">
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">District</label>
              <select 
                className="gov-input bg-slate-50"
                value={district}
                onChange={(e) => { setDistrict(e.target.value); setBlock(''); setVillage(''); }}
              >
                <option value="">Choose District</option>
                {biharData.map(d => <option key={d.district} value={d.district}>{d.district}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Block</label>
              <select 
                className="gov-input bg-slate-50 disabled:opacity-50"
                disabled={!district}
                value={block}
                onChange={(e) => { setBlock(e.target.value); setVillage(''); }}
              >
                <option value="">Choose Block</option>
                {availableBlocks.map(b => <option key={b.name} value={b.name}>{b.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Village / Ward</label>
              <select 
                className="gov-input bg-slate-50 disabled:opacity-50"
                disabled={!block}
                value={village}
                onChange={(e) => setVillage(e.target.value)}
              >
                <option value="">Choose Village</option>
                {availableVillages.map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>

            <button 
              onClick={handleProceed}
              disabled={!village}
              className="w-full gov-button-primary py-4 flex items-center justify-center gap-2 mt-8 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-gov-blue/20"
            >
              Access Dashboard <ChevronRight size={20} />
            </button>
          </div>

          <div className="mt-12 text-center">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed">
              Official Portal of the Government of Bihar.<br/>Built for transparency and accountability.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;
