import React, { useState, useEffect } from 'react';
import useRegionStore from '../store/regionStore';

const API_BASE = 'http://127.0.0.1:8003';

const Feedback = () => {
  const { selectedRegion } = useRegionStore();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [avg, setAvg] = useState(null);

  useEffect(() => {
    if (selectedRegion) fetchAggregate();
  }, [selectedRegion]);

  const getTarget = () => {
    if (!selectedRegion) return { target_type: 'portal', target_id: 'global' };
    if (selectedRegion.type === 'village') return { target_type: 'village', target_id: String(selectedRegion.id) };
    return { target_type: selectedRegion.type, target_id: String(selectedRegion.id) };
  };

  const fetchAggregate = async () => {
    const t = getTarget();
    try {
      const res = await fetch(`${API_BASE}/api/feedback/aggregate?target_type=${encodeURIComponent(t.target_type)}&target_id=${encodeURIComponent(t.target_id)}`);
      const json = await res.json();
      setAvg(json.avgRating ? Math.round(json.avgRating * 10) / 10 : null);
    } catch (err) {
      console.error(err);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const t = getTarget();
    try {
      const res = await fetch(`${API_BASE}/api/feedback/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target_type: t.target_type,
          target_id: t.target_id,
          rating,
          comment,
          citizen_name: name,
          citizen_phone: phone
        })
      });
      if (res.ok) {
        setSubmitted(true);
        setComment('');
        setName('');
        setPhone('');
        fetchAggregate();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-black mb-4">Feedback & Rating</h1>
      <p className="text-slate-500 mb-6">Share your feedback about local projects or the portal.</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <form onSubmit={submit} className="md:col-span-2 bg-slate-900 p-6 rounded-2xl border border-slate-800">
          <label className="block text-sm text-slate-400 mb-1">Rating</label>
          <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="w-24 mb-4 p-2 rounded-lg bg-slate-800 border border-slate-700">
            {[5,4,3,2,1].map(r => <option key={r} value={r}>{r}</option>)}
          </select>

          <label className="block text-sm text-slate-400 mb-1">Comment</label>
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} className="w-full p-3 mb-4 rounded-lg bg-slate-800 border border-slate-700" rows={4} />

          <label className="block text-sm text-slate-400 mb-1">Your name (optional)</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="w-full p-2 mb-4 rounded-lg bg-slate-800 border border-slate-700" />

          <label className="block text-sm text-slate-400 mb-1">Phone (optional)</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full p-2 mb-6 rounded-lg bg-slate-800 border border-slate-700" />

          <button type="submit" className="px-6 py-2 bg-emerald-600 rounded-lg font-black" disabled={loading}>{loading ? 'Sending...' : 'Submit Feedback'}</button>
          {submitted && <div className="text-emerald-400 mt-4 font-bold">Thank you — your feedback is recorded.</div>}
        </form>

        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
          <h3 className="text-xl font-black mb-4">Current Rating</h3>
          <div className="text-4xl font-black text-white mb-2">{avg ?? '-'}</div>
          <div className="text-sm text-slate-500">Average rating for the selected area</div>
        </div>
      </div>
    </div>
  );
};

export default Feedback;
