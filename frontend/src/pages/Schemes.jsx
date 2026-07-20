import React, { useEffect, useState } from 'react';

const API_BASE = 'http://127.0.0.1:8003';

const Schemes = () => {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchSchemes(); }, []);

  const fetchSchemes = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      const res = await fetch(`${API_BASE}/api/schemes?${params.toString()}`);
      const json = await res.json();
      setItems(json || []);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-black mb-6">Scheme Information Portal</h1>
      <div className="mb-6 flex gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search schemes" className="flex-grow p-2 rounded-lg bg-slate-900 border border-slate-800" />
        <button onClick={fetchSchemes} className="px-4 py-2 bg-emerald-600 rounded-lg">Search</button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {items.map(s => (
          <div key={s.id} className="p-4 bg-slate-900 border border-slate-800 rounded-lg">
            <div className="flex justify-between">
              <div>
                <h3 className="text-lg font-black">{s.title}</h3>
                <div className="text-sm text-slate-400">{s.code}</div>
                <p className="text-slate-300 mt-2">{s.description}</p>
              </div>
              <div className="text-right text-sm text-slate-400">
                <div>{s.geo_scope}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Schemes;
