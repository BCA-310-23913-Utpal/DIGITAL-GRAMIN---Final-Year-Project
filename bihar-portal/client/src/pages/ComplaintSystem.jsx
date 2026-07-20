import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { 
  MessageSquareWarning, User, Phone, 
  MapPin, ClipboardList, CheckCircle2, 
  ArrowLeft, Upload
} from 'lucide-react';
import { Link } from 'react-router-dom';

const ComplaintSystem = () => {
  const selectedRegion = useStore((state) => state.selectedRegion);
  const [submitted, setSubmitted] = useState(false);
  const [complaintId, setComplaintId] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    type: '',
    description: '',
    district: selectedRegion?.district || '',
    block: selectedRegion?.block || '',
    village: selectedRegion?.village || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulate generation of Unique ID: BR-GRIEV-2026-XXXX
    const id = `BR-GRIEV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    setComplaintId(id);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
          <CheckCircle2 size={40} />
        </div>
        <h1 className="text-3xl font-black text-slate-800 mb-2 tracking-tight">Complaint Registered!</h1>
        <p className="text-slate-500 font-medium mb-8">Your grievance has been successfully logged into the Bihar State Grievance Redressal System.</p>
        
        <div className="bg-white border border-gov-blue/20 rounded-2xl p-8 mb-10 shadow-xl shadow-gov-blue/5">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Tracking ID (Keep this safe)</p>
          <p className="text-3xl font-mono font-black text-gov-blue tracking-tighter">{complaintId}</p>
        </div>

        <Link to="/" className="gov-button-primary px-8 py-4 inline-flex items-center gap-2">
          <ArrowLeft size={18} /> Return to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      
      <Link to="/" className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-500 hover:text-gov-blue mb-8 transition-colors">
        <ArrowLeft size={14} /> Cancel & Back
      </Link>

      <div className="mb-10">
        <div className="inline-flex items-center gap-2 bg-red-100 text-red-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-4">
          <MessageSquareWarning size={12} /> Public Grievance Portal
        </div>
        <h1 className="text-4xl font-black text-slate-800 tracking-tight mb-2">Raise Your Issue</h1>
        <p className="text-slate-500 font-medium">Connect directly with your block and district administration for speedy resolution.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Personal Details */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 lg:p-8 space-y-6">
          <h2 className="text-sm font-black uppercase tracking-widest text-gov-blue border-b border-slate-100 pb-4">Personal Details</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2"><User size={12}/> Your Name</label>
              <input 
                type="text" required
                className="gov-input bg-slate-50 border-slate-200"
                placeholder="Enter full name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2"><Phone size={12}/> Mobile Number</label>
              <input 
                type="tel" required
                className="gov-input bg-slate-50 border-slate-200"
                placeholder="10-digit number"
                value={formData.mobile}
                onChange={(e) => setFormData({...formData, mobile: e.target.value})}
              />
            </div>
          </div>
        </section>

        {/* Issue Details */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 lg:p-8 space-y-6">
          <h2 className="text-sm font-black uppercase tracking-widest text-gov-blue border-b border-slate-100 pb-4">Issue Specification</h2>
          
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2"><ClipboardList size={12}/> Complaint Type</label>
              <select 
                required
                className="gov-input bg-slate-50 border-slate-200"
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
              >
                <option value="">Select Category</option>
                <option value="Roads">Roads & Transport</option>
                <option value="Water">Water Supply</option>
                <option value="Electricity">Electricity</option>
                <option value="Education">Education/School</option>
                <option value="Sanitation">Sanitation/Drainage</option>
                <option value="Corruption">Report Corruption</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2"><MapPin size={12}/> Location Tag</label>
              <div className="bg-slate-100 px-4 py-2.5 rounded text-xs font-bold text-slate-600 border border-slate-200">
                {formData.village}, {formData.block}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Description</label>
            <textarea 
              required rows={5}
              className="gov-input bg-slate-50 border-slate-200 resize-none"
              placeholder="Describe your issue in detail..."
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Attachment (Optional)</label>
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center hover:border-gov-blue hover:bg-gov-light/30 transition-all cursor-pointer">
              <Upload size={24} className="mx-auto text-slate-400 mb-2" />
              <p className="text-xs font-bold text-slate-500">Click to upload image or supporting document</p>
              <p className="text-[10px] text-slate-400 mt-1">Maximum 5MB · JPG, PNG, PDF</p>
            </div>
          </div>
        </section>

        <button type="submit" className="w-full gov-button-primary py-5 text-base shadow-xl shadow-gov-blue/30 uppercase tracking-widest">
          Submit Official Grievance
        </button>

      </form>
    </div>
  );
};

export default ComplaintSystem;
