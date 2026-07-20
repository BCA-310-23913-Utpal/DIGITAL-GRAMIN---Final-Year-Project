import React, { useEffect, useState } from 'react';

const API_BASE = 'http://127.0.0.1:8003';

const Transparency = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchLogs(); }, []);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/transparency`);
      const json = await res.json();
      setLogs(json || []);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-black mb-6">Transparency Dashboard</h1>
      {loading ? <p>Loading...</p> : (
        <div className="space-y-3">
          {logs.map(l => (
            <div key={l.id} className="p-3 bg-slate-900 border border-slate-800 rounded-md">
              <div className="text-sm text-slate-400">{l.timestamp}</div>
              <div className="font-black">{l.action} — {l.entity_type} {l.entity_id}</div>
              <div className="text-slate-300 mt-1">{l.details}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Transparency;
