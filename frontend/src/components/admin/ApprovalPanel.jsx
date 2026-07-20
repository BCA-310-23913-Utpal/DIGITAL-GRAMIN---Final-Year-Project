import React, { useState } from 'react';
import { ShieldCheck, XCircle, Wrench, CheckCircle } from 'lucide-react';

const ApprovalPanel = ({ complaintId, currentStatus, onStatusChange }) => {
  const [loading, setLoading] = useState(false);

  const updateStatus = async (newStatus, description) => {
    setLoading(true);
    try {
      const response = await fetch(`http://127.0.0.1:8003/api/complaints/${complaintId}/status?status=${newStatus}&performed_by=2&description=${encodeURIComponent(description)}`, {
        method: 'PATCH'
      });
      if (response.ok) {
        const updated = await response.json();
        onStatusChange(updated);
      }
    } catch (error) {
      console.error("Error updating status:", error);
    } finally {
      setLoading(false);
    }
  };

  const getActions = () => {
    switch (currentStatus) {
      case 'PENDING':
        return [
          { label: 'Approve & Assign', status: 'APPROVED', icon: <ShieldCheck />, color: 'bg-green-600', desc: 'Complaint verified and approved for action.' },
          { label: 'Reject Complaint', status: 'REJECTED', icon: <XCircle />, color: 'bg-red-600', desc: 'Complaint rejected after initial review.' }
        ];
      case 'APPROVED':
        return [
          { label: 'Create Work Order', status: 'WORK_ORDER_CREATED', icon: <Wrench />, color: 'bg-blue-600', desc: 'Technical team assigned and work order issued.' }
        ];
      case 'WORK_ORDER_CREATED':
        return [
          { label: 'Mark Resolved', status: 'RESOLVED', icon: <CheckCircle />, color: 'bg-emerald-600', desc: 'Field work completed and verified by team.' }
        ];
      default:
        return [];
    }
  };

  const actions = getActions();

  if (actions.length === 0) return (
    <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700 text-center">
      <p className="text-sm text-slate-400">No pending actions for current state: <span className="font-bold text-slate-200">{currentStatus}</span></p>
    </div>
  );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {actions.map((action) => (
        <button
          key={action.status}
          disabled={loading}
          onClick={() => updateStatus(action.status, action.desc)}
          className={`${action.color} hover:brightness-110 text-white p-4 rounded-2xl flex items-center justify-between transition-all group disabled:opacity-50`}
        >
          <div className="flex items-center gap-3">
            <span className="p-2 bg-white/20 rounded-lg group-hover:scale-110 transition-transform">
              {React.cloneElement(action.icon, { size: 20 })}
            </span>
            <div className="text-left">
              <span className="block font-bold">{action.label}</span>
              <span className="text-[10px] text-white/70 block uppercase tracking-tighter">Transition to {action.status}</span>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
};

export default ApprovalPanel;
