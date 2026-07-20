import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { 
  MessageSquareWarning, User, Phone, 
  MapPin, ClipboardList, CheckCircle2, 
  ArrowLeft, Upload, Loader2, Fingerprint, FileText, RefreshCw
} from 'lucide-react';
import { Link } from 'react-router-dom';
import StatusModal from '../components/StatusModal';

const ComplaintSystem = () => {
  const selectedRegion = useStore((state) => state.selectedRegion);
  const [submitted, setSubmitted] = useState(false);
  const [complaintId, setComplaintId] = useState('');
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [createdTicket, setCreatedTicket] = useState(null);
  const [submitError, setSubmitError] = useState('');

  // Captcha State
  const [num1, setNum1] = useState(0);
  const [num2, setNum2] = useState(0);
  const [captchaInput, setCaptchaInput] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    aadhaar: '',
    type: '',
    description: '',
    district: selectedRegion?.district || '',
    block: selectedRegion?.block || '',
    village: selectedRegion?.village || ''
  });

  useEffect(() => {
    generateCaptcha();
  }, []);

  const generateCaptcha = () => {
    setNum1(Math.floor(Math.random() * 9) + 1);
    setNum2(Math.floor(Math.random() * 9) + 1);
    setCaptchaInput('');
  };

  const formatAadhaar = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 12);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 - ');
  };

  const handleAadhaarChange = (e) => {
    const formatted = formatAadhaar(e.target.value);
    setFormData({ ...formData, aadhaar: formatted });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSubmitError('');

    const aadhaarDigits = formData.aadhaar.replace(/\D/g, '');
    if (aadhaarDigits.length !== 12) {
      setSubmitError('Aadhaar number must be exactly 12 digits.');
      setLoading(false);
      return;
    }

    if (parseInt(captchaInput) !== (num1 + num2)) {
      setSubmitError('Security verification check failed. Please enter the correct sum.');
      setLoading(false);
      return;
    }

    try {
      const payload = {
        category: formData.type || 'general',
        description: formData.description,
        location: formData.village || formData.block || 'Not specified',
        aadhaar_number: aadhaarDigits,
        citizen_name: formData.name,
        citizen_phone: formData.mobile,
        state_id: null,
        district_id: null,
        block_id: null,
        panchayat_id: null,
        village_id: null
      };

      const res = await fetch('http://127.0.0.1:8003/api/complaints/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const json = await res.json();
      if (!res.ok) {
        setSubmitError(json.detail || 'Failed to submit complaint');
      } else {
        const ticket = json;
        setCreatedTicket(ticket);
        setComplaintId(ticket.ticket_id || ticket.ticketId || '');
        setSubmitted(true);
        setModalOpen(true);
      }
    } catch (err) {
      setSubmitError('Network error: could not reach server');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center animate-in zoom-in-95 duration-500">
        <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 shadow-xl shadow-emerald-500/10">
          <CheckCircle2 size={48} />
        </div>
        <h1 className="text-4xl font-black text-slate-800 mb-4 tracking-tight leading-none">Submission Successful</h1>
        <p className="text-slate-500 font-medium mb-10 text-lg">Your grievance has been officially registered. The assigned block officer will review it within 48 business hours.</p>
        
        <div className="bg-white border-2 border-gov-blue/10 rounded-[2.5rem] p-10 mb-12 shadow-2xl shadow-gov-blue/5">
          <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4">Official Tracking ID (Required for follow-up)</p>
          <div className="bg-gov-light/30 py-6 rounded-2xl border border-gov-blue/5">
            <p className="text-4xl font-mono font-black text-gov-blue tracking-tighter">{complaintId}</p>
          </div>
          <p className="text-xs text-slate-400 mt-6 font-bold">A copy of this ticket is generated below. Click to download the receipt.</p>
          
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a 
              href={`http://127.0.0.1:8003/api/complaints/ticket/${encodeURIComponent(complaintId)}/pdf`}
              download
              className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-600/20 transition-all w-full sm:w-auto justify-center"
            >
              <FileText size={16} /> Download PDF Receipt
            </a>
            {createdTicket && (
              <button 
                onClick={() => setModalOpen(true)} 
                className="flex items-center gap-2 px-6 py-3 bg-gov-blue hover:bg-gov-dark text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-gov-blue/20 transition-all w-full sm:w-auto justify-center"
              >
                Track Status Live
              </button>
            )}
          </div>
        </div>

        <StatusModal open={modalOpen} onClose={() => setModalOpen(false)} ticket={createdTicket} />

        <Link to="/" className="gov-button-primary px-10 py-5 inline-flex items-center gap-3 text-sm">
          <ArrowLeft size={20} /> Back to Public Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      
      <Link to="/" className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-gov-blue mb-10 transition-all">
        <ArrowLeft size={14} /> Discard & Return
      </Link>

      <div className="mb-12">
        <div className="inline-flex items-center gap-2 bg-red-50 text-red-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-6 border border-red-100">
          <MessageSquareWarning size={14} /> State Grievance Redressal
        </div>
        <h1 className="text-5xl font-black text-slate-800 tracking-tighter leading-none mb-4">Raise an Official Issue</h1>
        <p className="text-slate-500 font-medium text-lg">Lodge your complaint directly to the Bihar Administration. Every submission is tracked for time-bound resolution.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-10">
        
        {/* Error Banner */}
        {submitError && (
          <div className="p-4 bg-red-50 border border-red-100 text-red-600 text-xs font-black rounded-2xl flex items-center gap-3 animate-pulse">
            <div className="w-1.5 h-1.5 bg-red-600 rounded-full"></div>
            {submitError}
          </div>
        )}

        {/* Personal Details */}
        <section className="bg-white border border-slate-200 rounded-[2rem] p-8 lg:p-12 space-y-8 shadow-sm">
          <div className="flex items-center gap-4 border-b border-slate-50 pb-6">
            <div className="w-10 h-10 bg-gov-light rounded-xl flex items-center justify-center text-gov-blue"><User size={20}/></div>
            <h2 className="text-lg font-black uppercase tracking-tight text-slate-800">1. Citizen Identity</h2>
          </div>
          
          <div className="grid sm:grid-cols-2 gap-8">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 px-1">Full Legal Name</label>
              <input 
                type="text" required
                className="gov-input"
                placeholder="Enter your name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 px-1">Active Mobile Number</label>
              <input 
                type="tel" required
                className="gov-input"
                placeholder="10-digit primary contact"
                value={formData.mobile}
                onChange={(e) => setFormData({...formData, mobile: e.target.value.replace(/\D/g, '').slice(0, 10)})}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 px-1 flex items-center gap-2">
              <Fingerprint size={12} className="text-gov-blue" /> Aadhaar UID Number (12 Digits)
            </label>
            <input 
              type="text" required
              className="gov-input font-mono tracking-widest text-center text-lg"
              placeholder="XXXX - XXXX - XXXX"
              value={formData.aadhaar}
              onChange={handleAadhaarChange}
            />
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-2 px-1">
              Your Aadhaar is verified via RTPS node and stored securely. Masked on public logs.
            </p>
          </div>
        </section>

        {/* Issue Details */}
        <section className="bg-white border border-slate-200 rounded-[2rem] p-8 lg:p-12 space-y-8 shadow-sm">
          <div className="flex items-center gap-4 border-b border-slate-50 pb-6">
            <div className="w-10 h-10 bg-gov-light rounded-xl flex items-center justify-center text-gov-blue"><ClipboardList size={20}/></div>
            <h2 className="text-lg font-black uppercase tracking-tight text-slate-800">2. Grievance Context</h2>
          </div>
          
          <div className="grid sm:grid-cols-2 gap-8">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 px-1">Department Category</label>
              <select 
                required
                className="gov-input"
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
              >
                <option value="">Select Domain</option>
                <option value="Roads">Roads & Connectivity</option>
                <option value="Water">Water Infrastructure</option>
                <option value="Electricity">Power Supply</option>
                <option value="Education">Primary Education</option>
                <option value="Sanitation">Village Sanitation</option>
                <option value="Corruption">Administrative Malpractice</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 px-1">Assigned Jurisdiction</label>
              <div className="bg-slate-50 px-5 py-4 rounded-xl text-xs font-black text-slate-500 border border-slate-200 flex items-center gap-3">
                <MapPin size={14} className="text-gov-blue" />
                {formData.village || 'Not specified'}, {formData.block || 'Not specified'}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 px-1">Detailed Description</label>
            <textarea 
              required rows={6}
              className="gov-input resize-none"
              placeholder="Provide specific details about the issue, including exact location and timeline..."
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 px-1">Evidence Upload (Optional)</label>
            <div className="border-2 border-dashed border-slate-100 rounded-[2rem] p-10 text-center hover:border-gov-blue hover:bg-gov-light/20 transition-all cursor-pointer group">
              <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Upload size={24} className="text-slate-400 group-hover:text-gov-blue" />
              </div>
              <p className="text-sm font-black text-slate-500 uppercase tracking-tight">Upload Supporting Media</p>
              <p className="text-[10px] text-slate-400 mt-2 font-bold uppercase tracking-widest">JPG, PDF · Max 10MB</p>
            </div>
          </div>
        </section>

        {/* Human Verification CAPTCHA */}
        <section className="bg-white border border-slate-200 rounded-[2rem] p-8 lg:p-12 space-y-6 shadow-sm">
          <div className="flex items-center gap-4 border-b border-slate-50 pb-6">
            <div className="w-10 h-10 bg-gov-light rounded-xl flex items-center justify-center text-gov-blue"><Fingerprint size={20}/></div>
            <h2 className="text-lg font-black uppercase tracking-tight text-slate-800">3. Human Verification Shield</h2>
          </div>
          
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wide leading-relaxed">
            Please solve the following security challenge to verify you are a human citizen and prevent spam submissions:
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-6 bg-slate-50 p-6 rounded-2xl border border-slate-200 inline-flex">
            <div className="text-2xl font-mono font-black text-gov-blue tracking-wider select-none bg-white px-6 py-3 rounded-xl border border-slate-200 shadow-sm flex items-center gap-2">
              <span>{num1}</span>
              <span className="text-slate-400">+</span>
              <span>{num2}</span>
              <span className="text-slate-400">=</span>
            </div>
            
            <input 
              type="text" required
              value={captchaInput}
              onChange={(e) => setCaptchaInput(e.target.value.replace(/\D/g, ''))}
              className="gov-input text-center text-xl font-black font-mono w-24 tracking-widest focus:ring-2 focus:ring-gov-blue"
              placeholder="?"
            />
            
            <button 
              type="button" 
              onClick={generateCaptcha} 
              className="p-3 bg-white text-slate-400 hover:text-gov-blue border border-slate-200 rounded-xl hover:shadow-sm transition-all"
              title="Reload Challenge"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </section>

        <button 
          type="submit" 
          disabled={loading}
          className="w-full gov-button-primary py-6 text-base shadow-2xl shadow-gov-blue/30 uppercase tracking-widest flex items-center justify-center gap-4"
        >
          {loading ? (
            <><Loader2 size={24} className="animate-spin" /> Transmitting Data...</>
          ) : (
            'Commit Official Grievance'
          )}
        </button>

      </form>

      <div className="mt-12 text-center p-6 bg-slate-100/50 rounded-3xl border border-slate-200">
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-relaxed">
          Submission of false complaints is a punishable offense under IPC Section 182.<br/>Your digital footprint is being logged for security purposes.
        </p>
      </div>
    </div>
  );
};

export default ComplaintSystem;
