
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, ChevronRight, Globe, Building2, Landmark, Home, CheckCircle2 } from 'lucide-react';
import useRegionStore from '../store/regionStore';

const AreaSelection = () => {
  const navigate = useNavigate();
  const setRegion = useRegionStore((state) => state.setRegion);
  
  const [step, setStep] = useState(1);
  const [data, setData] = useState({
    states: [],
    districts: [],
    blocks: [],
    panchayats: [],
    villages: []
  });
  
  const [selection, setSelection] = useState({
    state: null,
    district: null,
    block: null,
    panchayat: null,
    village: null
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStates();
  }, []);

  const fetchStates = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://127.0.0.1:8003/api/regions/states`);
      const json = await res.json();
      setData(prev => ({ ...prev, states: json }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStateSelect = async (state) => {
    setSelection({ state, district: null, block: null, panchayat: null, village: null });
    setStep(2);
    setLoading(true);
    try {
      const res = await fetch(`http://127.0.0.1:8003/api/regions/districts?state_id=${state.id}`);
      const json = await res.json();
      setData(prev => ({ ...prev, districts: json }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDistrictSelect = async (district) => {
    setSelection(prev => ({ ...prev, district, block: null, panchayat: null, village: null }));
    setStep(3);
    setLoading(true);
    try {
      const res = await fetch(`http://127.0.0.1:8003/api/regions/blocks?district_id=${district.id}`);
      const json = await res.json();
      setData(prev => ({ ...prev, blocks: json }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBlockSelect = async (block) => {
    setSelection(prev => ({ ...prev, block, panchayat: null, village: null }));
    setStep(4);
    setLoading(true);
    try {
      const res = await fetch(`http://127.0.0.1:8003/api/regions/panchayats?block_id=${block.id}`);
      const json = await res.json();
      setData(prev => ({ ...prev, panchayats: json }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePanchayatSelect = async (panchayat) => {
    setSelection(prev => ({ ...prev, panchayat, village: null }));
    setStep(5);
    setLoading(true);
    try {
      const res = await fetch(`http://127.0.0.1:8003/api/regions/villages?panchayat_id=${panchayat.id}`);
      const json = await res.json();
      setData(prev => ({ ...prev, villages: json }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleVillageSelect = (village) => {
    const finalRegion = {
      type: 'village',
      id: village.id,
      name: village.name,
      hierarchy: selection
    };
    setRegion(finalRegion);
    navigate('/');
  };

  const steps = [
    { id: 1, label: 'State', icon: Globe, list: data.states, onSelect: handleStateSelect },
    { id: 2, label: 'District', icon: Building2, list: data.districts, onSelect: handleDistrictSelect },
    { id: 3, label: 'Block', icon: Landmark, list: data.blocks, onSelect: handleBlockSelect },
    { id: 4, label: 'Panchayat', icon: MapPin, list: data.panchayats, onSelect: handlePanchayatSelect },
    { id: 5, label: 'Village/Ward', icon: Home, list: data.villages, onSelect: handleVillageSelect }
  ];

  const currentStepData = steps.find(s => s.id === step);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-600 rounded-full blur-[120px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl z-10"
      >
        <header className="text-center mb-12">
          <h1 className="text-5xl font-black text-white mb-4 tracking-tight">
            Gram <span className="text-emerald-400">Vikas</span>
          </h1>
          <p className="text-slate-400 text-lg">Select your region to enter the governance dashboard</p>
        </header>

        {/* Progress Bar */}
        <div className="flex justify-between mb-8 px-4">
          {steps.map(s => {
            const Icon = s.icon;
            return (
              <div key={s.id} className="flex flex-col items-center gap-2">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                  step >= s.id ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400' : 'border-slate-800 text-slate-600'
                }`}>
                  {step > s.id ? <CheckCircle2 className="w-6 h-6" /> : <Icon className="w-5 h-5" />}
                </div>
                <span className={`text-xs font-bold uppercase tracking-wider ${step >= s.id ? 'text-emerald-400' : 'text-slate-600'}`}>
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>

        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            {currentStepData.icon && (
              (() => {
                const StepIcon = currentStepData.icon;
                return <StepIcon className="text-emerald-400" />;
              })()
            )}
            Select {currentStepData.label}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence mode="wait">
              {loading ? (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="col-span-2 py-12 flex flex-col items-center justify-center text-slate-500"
                >
                  <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mb-4" />
                  <p>Fetching {currentStepData.label.toLowerCase()}s...</p>
                </motion.div>
              ) : (
                Array.isArray(currentStepData.list) && currentStepData.list.map((item) => (
                  <motion.button
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.02, backgroundColor: 'rgba(52, 211, 153, 0.1)' }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => currentStepData.onSelect(item)}
                    className="p-6 text-left rounded-2xl border border-slate-800 bg-slate-900 hover:border-emerald-500/50 transition-all group flex justify-between items-center"
                  >
                    <div>
                      <h3 className="text-white font-bold text-lg">{item.name}</h3>
                      <p className="text-slate-500 text-sm font-mono uppercase tracking-tighter">{item.code}</p>
                    </div>
                    <ChevronRight className="text-slate-700 group-hover:text-emerald-400 transition-colors" />
                  </motion.button>
                ))
              )}
            </AnimatePresence>
            
            {!loading && currentStepData.list.length === 0 && (
              <div className="col-span-2 py-12 text-center text-slate-500">
                No data available for this selection.
              </div>
            )}
          </div>

          {step > 1 && (
            <button 
              onClick={() => setStep(step - 1)}
              className="mt-8 text-slate-500 hover:text-white transition-colors text-sm font-medium flex items-center gap-2"
            >
              ← Back to {steps[step - 2].label}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default AreaSelection;
