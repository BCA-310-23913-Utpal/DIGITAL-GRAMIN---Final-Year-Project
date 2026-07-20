import React, { useEffect, useState } from 'react';
import useRegionStore from '../store/regionStore';

const API_BASE = 'http://127.0.0.1:8003';

const Announcements = () => {
  const { selectedRegion } = useRegionStore();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAnnouncements();
  }, [selectedRegion]);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedRegion && selectedRegion.hierarchy) {
        const h = selectedRegion.hierarchy;
        if (h.state) params.set('state_id', h.state.id);
        if (h.district) params.set('district_id', h.district.id);
        if (h.block) params.set('block_id', h.block.id);
        if (h.panchayat) params.set('panchayat_id', h.panchayat.id);
        if (selectedRegion.type === 'village') params.set('village_id', selectedRegion.id);
      }
      const res = await fetch(`${API_BASE}/api/announcements?${params.toString()}`);
      const json = await res.json();
      setItems(json || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-black mb-6">Announcements</h1>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="space-y-4">
          {items.length === 0 && <p className="text-slate-500">No announcements available.</p>}
          {items.map((a) => (
            <div key={a.id} className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-black text-white">{a.title}</h3>
                  <p className="text-slate-400 text-sm mt-2">{a.body}</p>
                </div>
                <div className="text-right text-xs text-slate-500">
                  <div>{a.publish_at ? new Date(a.publish_at).toLocaleString() : ''}</div>
                  {a.pinned && <div className="text-amber-400 font-black mt-2">Pinned</div>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Announcements;
