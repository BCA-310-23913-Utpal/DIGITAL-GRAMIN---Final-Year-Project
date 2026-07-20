import React, { useEffect, useState } from 'react';

const API_BASE = 'http://127.0.0.1:8003';

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchOverview();
  }, []);

  const fetchOverview = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/analytics/overview`);
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) return <div className="p-8">Loading analytics...</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-black mb-6">Analytics Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card title="Total Complaints" value={data.total_complaints} />
        <Card title="Total Projects" value={data.projects_total} />
        <Card title="Feedback Count" value={data.feedback_summary?.count || 0} />
      </div>

      <section className="mb-8">
        <h3 className="text-xl font-black mb-4">Complaints by Status</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.complaints_by_status.map((c) => (
            <Stat key={c._id} label={c._id} value={c.count} />
          ))}
        </div>
      </section>

      <section>
        <h3 className="text-xl font-black mb-4">Top Complaint Categories</h3>
        <div className="space-y-3">
          {data.complaints_by_category.map((c) => (
            <div key={c._id} className="p-3 bg-slate-900 border border-slate-800 rounded-lg flex justify-between">
              <div>{c._id}</div>
              <div className="font-black">{c.count}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const Card = ({ title, value }) => (
  <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
    <p className="text-sm text-slate-400 uppercase tracking-widest mb-2">{title}</p>
    <div className="text-3xl font-black">{value}</div>
  </div>
);

const Stat = ({ label, value }) => (
  <div className="bg-slate-900 p-4 rounded-lg border border-slate-800 flex justify-between">
    <div className="text-slate-300">{label}</div>
    <div className="font-black">{value}</div>
  </div>
);

export default Analytics;
