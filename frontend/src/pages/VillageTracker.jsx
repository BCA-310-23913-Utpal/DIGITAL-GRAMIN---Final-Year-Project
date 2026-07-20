import React, { useEffect, useState } from 'react';
import useRegionStore from '../store/regionStore';

const API_BASE = 'http://127.0.0.1:8003';

const VillageTracker = () => {
  const { selectedRegion } = useRegionStore();
  const [dev, setDev] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedRegion && selectedRegion.id) fetchData(selectedRegion.id);
  }, [selectedRegion]);

  const fetchData = async (villageId) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/village?village_id=${villageId}`);
      const json = await res.json();
      if (Array.isArray(json) && json.length > 0) {
        setDev(json[0]);
        setProjects(json[0].projects || []);
      } else {
        setDev(null);
        setProjects([]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!selectedRegion) return (
    <div className="max-w-4xl mx-auto p-8">
      <h2 className="text-2xl font-bold">Select a village first</h2>
      <p className="text-slate-500 mt-4">Use the area selector to pick a village to view tracker data.</p>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-black mb-4">Village Development Tracker — {selectedRegion.name}</h1>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="col-span-2 bg-slate-900 p-6 rounded-2xl border border-slate-800">
            <h3 className="text-xl font-black mb-4">Snapshot</h3>
            {!dev ? (
              <p className="text-slate-400">No development snapshot available for this village.</p>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <Stat label="Population" value={dev.population || '—'} />
                <Stat label="Households" value={dev.households || '—'} />
                <Stat label="Schools" value={dev.schools || '—'} />
                <Stat label="Health Centers" value={dev.health_centers || '—'} />
                <Stat label="Water Points" value={dev.water_points || '—'} />
                <Stat label="Electrified" value={dev.electrified ? 'Yes' : 'No'} />
                <div className="col-span-2">
                  <h4 className="text-sm text-slate-400 uppercase tracking-widest mb-2">Notes</h4>
                  <p className="text-slate-300">{dev.notes || 'No notes'}</p>
                </div>
              </div>
            )}
          </div>

          <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
            <h3 className="text-xl font-black mb-4">Projects</h3>
            {projects.length === 0 ? (
              <p className="text-slate-400">No projects found for this village.</p>
            ) : (
              <div className="space-y-4">
                {projects.map(p => (
                  <div key={p.id} className="p-3 border border-slate-800 rounded-lg">
                    <div className="flex justify-between">
                      <strong className="text-white">{p.title}</strong>
                      <span className="text-sm text-slate-400">{p.status}</span>
                    </div>
                    <p className="text-slate-400 text-sm mt-2 line-clamp-3">{p.description}</p>
                    <div className="text-[11px] text-slate-500 mt-2">Budget: {p.budget || '—'}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const Stat = ({ label, value }) => (
  <div className="bg-slate-800/40 p-4 rounded-lg">
    <p className="text-[10px] text-slate-400 uppercase tracking-widest">{label}</p>
    <p className="text-lg font-black text-white mt-2">{value}</p>
  </div>
);

export default VillageTracker;
