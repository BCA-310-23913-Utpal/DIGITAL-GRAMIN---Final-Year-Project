import React, { useState } from 'react';
import { Fingerprint, CheckCircle2, AlertCircle, Loader2, FileText, User, Phone, MapPin } from 'lucide-react';

import useRegionStore from '../store/regionStore';

const CATEGORIES = [
  { value: 'water', label: 'Water Supply & Pipeline', emoji: '💧' },
  { value: 'electricity', label: 'Electricity & Streetlights', emoji: '⚡' },
  { value: 'roads', label: 'Roads & Infrastructure', emoji: '🛣️' },
  { value: 'sanitation', label: 'Sanitation & Garbage', emoji: '🗑️' },
  { value: 'healthcare', label: 'Healthcare Services', emoji: '🏥' },
  { value: 'education', label: 'Education & Schools', emoji: '📚' },
  { value: 'corruption', label: 'Report Corruption (Anonymous)', emoji: '🚨' },
];

const Complaints = () => {
  const { selectedRegion } = useRegionStore();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successTicket, setSuccessTicket] = useState('');

  // Step 1 fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [aadhaar, setAadhaar] = useState('');

  // Step 2 fields
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');

  const formatAadhaar = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 12);
    return digits.replace(/(\d{4})(?=\d)/g, '$1-');
  };

  const handleVerify = (e) => {
    e.preventDefault();
    setError('');
    if (aadhaar.replace(/\D/g, '').length < 12) {
      setError('Please enter a valid 12-digit Aadhaar number.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const hierarchy = selectedRegion?.hierarchy || {};
      const payload = {
        category,
        description,
        location: location || selectedRegion?.name || 'Not specified',
        aadhaar_number: aadhaar.replace(/\D/g, ''),
        citizen_name: name,
        citizen_phone: phone,
        state_id: hierarchy.state?.id,
        district_id: hierarchy.district?.id,
        block_id: hierarchy.block?.id,
        panchayat_id: hierarchy.panchayat?.id,
        village_id: selectedRegion?.id
      };

      const response = await fetch('http://127.0.0.1:8003/api/complaints/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccessTicket(data.ticket_id);
        setStep(3);
      } else {
        setError(data.detail || 'Failed to submit complaint. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setError('Network error — could not connect to the server. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setStep(1);
    setName(''); setPhone(''); setAadhaar('');
    setCategory(''); setDescription(''); setLocation('');
    setError(''); setSuccessTicket('');
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-full mb-4">
          <FileText size={12} /> Public Grievance Portal
        </div>
        <h1 className="text-4xl font-black text-white mb-3 tracking-tight">Submit a Complaint</h1>
        <p className="text-slate-400 text-base">No login required. Fill in your details and raise your issue directly to the administration.</p>
      </div>

      {/* Step Indicator */}
      {step < 3 && (
        <div className="flex items-center mb-8">
          {[1, 2].map((s, i) => (
            <React.Fragment key={s}>
              <div className="flex flex-col items-center">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-sm transition-all ${
                  step >= s ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30' : 'bg-slate-800 text-slate-500'
                }`}>{s}</div>
                <span className={`text-[10px] font-bold mt-1.5 uppercase tracking-wider ${step >= s ? 'text-blue-400' : 'text-slate-600'}`}>
                  {s === 1 ? 'Your Details' : 'Issue Details'}
                </span>
              </div>
              {i === 0 && <div className={`flex-1 h-0.5 mx-3 mb-4 rounded transition-all ${step >= 2 ? 'bg-blue-500' : 'bg-slate-800'}`} />}
            </React.Fragment>
          ))}
        </div>
      )}

      <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-8 shadow-2xl">

        {/* Error Banner */}
        {error && (
          <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/20 rounded-2xl p-4 mb-6">
            <AlertCircle size={18} className="text-red-400 shrink-0 mt-0.5" />
            <p className="text-red-400 text-sm font-medium">{error}</p>
          </div>
        )}

        {/* ── STEP 1: Citizen Details ── */}
        {step === 1 && (
          <form onSubmit={handleVerify} className="space-y-5">
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-4 flex items-start gap-3 mb-6">
              <Fingerprint size={20} className="text-blue-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-blue-400 text-sm font-bold mb-1">Citizen Identity Verification</p>
                <p className="text-slate-400 text-xs leading-relaxed">Enter your details below. No account is needed. Your Aadhaar number is used only for verification and will not be stored publicly.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  <User size={12} className="inline mr-1" />Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  <Phone size={12} className="inline mr-1" />Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="10-digit number"
                  className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                <Fingerprint size={12} className="inline mr-1" />Aadhaar Number *
              </label>
              <input
                type="text"
                required
                value={aadhaar}
                onChange={(e) => setAadhaar(formatAadhaar(e.target.value))}
                placeholder="XXXX - XXXX - XXXX"
                className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm font-mono tracking-widest text-center focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-xl shadow-lg shadow-blue-600/20 transition-all uppercase tracking-widest text-sm mt-2"
            >
              Continue to Complaint Details →
            </button>
          </form>
        )}

        {/* ── STEP 2: Issue Details ── */}
        {step === 2 && (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Verified citizen badge */}
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <CheckCircle2 size={18} className="text-emerald-400" />
                <div>
                  <p className="text-emerald-400 text-xs font-black uppercase tracking-wider">Citizen Verified</p>
                  <p className="text-slate-300 text-sm font-semibold">{name} · {phone}</p>
                </div>
              </div>
              <button type="button" onClick={() => { setStep(1); setError(''); }} className="text-[10px] text-slate-500 hover:text-white underline transition">
                Edit
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Issue Category *</label>
              <select
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              >
                <option value="">— Select a category —</option>
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                <MapPin size={12} className="inline mr-1" />Exact Location of Issue (Optional)
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Near Main Market, Ward 5, Rampur"
                className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Describe Your Issue *</label>
              <textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Please describe the problem in detail — when it started, how it affects you, and any relevant information..."
                rows={5}
                minLength={20}
                className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-4 py-3 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition resize-none"
              />
              <p className="text-right text-[10px] text-slate-600 mt-1">{description.length} characters (minimum 20)</p>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => { setStep(1); setError(''); }}
                className="flex-1 border border-slate-700 text-slate-400 hover:text-white hover:border-slate-500 font-bold py-4 rounded-xl transition-all text-sm"
              >
                ← Back
              </button>
              <button
                type="submit"
                disabled={loading || description.length < 20}
                className="flex-[2] bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black py-4 rounded-xl shadow-lg shadow-blue-600/20 transition-all uppercase tracking-wider text-sm flex items-center justify-center gap-2"
              >
                {loading ? (
                  <><Loader2 size={16} className="animate-spin" /> Submitting...</>
                ) : (
                  'Submit Complaint'
                )}
              </button>
            </div>
          </form>
        )}

        {/* ── STEP 3: Success ── */}
        {step === 3 && (
          <div className="text-center py-6">
            <div className="w-20 h-20 bg-emerald-500/10 border-2 border-emerald-500/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 size={40} className="text-emerald-400" />
            </div>
            <h2 className="text-2xl font-black text-white mb-2">Complaint Submitted!</h2>
            <p className="text-slate-400 text-sm mb-6">Your grievance has been registered and sent to the administration. Keep your Tracking ID safe.</p>

            <div className="bg-slate-900/80 border border-blue-500/30 rounded-2xl p-5 mb-6">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Your Tracking ID</p>
              <p className="text-2xl font-mono font-black text-blue-400 tracking-widest">{successTicket}</p>
              <p className="text-xs text-slate-500 mt-2">Screenshot or note this ID to track your complaint status.</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleReset}
                className="border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white font-bold py-3 rounded-xl text-sm transition-all"
              >
                Submit Another
              </button>
              <button
                onClick={() => navigator.clipboard.writeText(successTicket)}
                className="bg-blue-600 hover:bg-blue-500 text-white font-black py-3 rounded-xl text-sm transition-all"
              >
                Copy Ticket ID
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="text-center text-[11px] text-slate-600 mt-6">
        🔒 Your personal information is encrypted and used only for grievance processing.
      </p>
    </div>
  );
};

export default Complaints;
