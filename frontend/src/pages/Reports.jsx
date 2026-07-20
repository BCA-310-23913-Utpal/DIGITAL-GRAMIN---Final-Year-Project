import React, { useState } from 'react';

const API_BASE = 'http://127.0.0.1:8003';

const Reports = () => {
  const [ticket, setTicket] = useState('');
  const [villageId, setVillageId] = useState('');

  const download = async (url) => {
    window.open(url, '_blank');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-black mb-6">PDF Reports</h1>

      <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 mb-6">
        <h3 className="text-xl font-black mb-3">Complaint Report</h3>
        <input value={ticket} onChange={(e) => setTicket(e.target.value)} placeholder="Ticket ID (e.g. GV-...)" className="w-full p-2 mb-3 rounded-lg bg-slate-800 border border-slate-700" />
        <button onClick={() => download(`${API_BASE}/api/reports/complaint/${encodeURIComponent(ticket)}`)} className="px-4 py-2 bg-emerald-600 rounded-lg">Download PDF</button>
      </div>

      <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
        <h3 className="text-xl font-black mb-3">Village Development Report</h3>
        <input value={villageId} onChange={(e) => setVillageId(e.target.value)} placeholder="Village ID (numeric)" className="w-full p-2 mb-3 rounded-lg bg-slate-800 border border-slate-700" />
        <button onClick={() => download(`${API_BASE}/api/reports/village/${encodeURIComponent(villageId)}`)} className="px-4 py-2 bg-emerald-600 rounded-lg">Download PDF</button>
      </div>
    </div>
  );
};

export default Reports;
