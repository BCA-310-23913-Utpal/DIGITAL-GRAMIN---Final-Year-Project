import React from 'react';

const StatusModal = ({ open, onClose, ticket }) => {
  if (!open || !ticket) return null;

  const status = ticket.status || '';
  const badgeClasses = () => {
    const s = status.toString().toUpperCase();
    if (s === 'PENDING') return 'px-3 py-1 rounded-full bg-gray-100 text-slate-700 text-sm font-black';
    if (s === 'APPROVED' || s === 'RESOLVED' || s === 'VERIFIED') return 'px-3 py-1 rounded-full bg-slate-900 text-white text-sm font-black';
    if (s === 'IN_PROGRESS' || s === 'WORK_ORDER_CREATED') return 'px-3 py-1 rounded-full bg-amber-500 text-black text-sm font-black';
    if (s === 'REJECTED') return 'px-3 py-1 rounded-full bg-red-500 text-white text-sm font-black';
    return 'px-3 py-1 rounded-full bg-slate-100 text-slate-800 text-sm font-black';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative bg-white max-w-2xl w-full rounded-2xl shadow-xl p-6 z-10">
        <header className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">{ticket.ticket_id}</h2>
            <p className="text-sm text-slate-500">{ticket.category} · Submitted {ticket.created_at ? new Date(ticket.created_at).toLocaleString() : '—'}</p>
          </div>
          <div className="text-right">
            <div className={badgeClasses()}>{status}</div>
          </div>
        </header>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="text-sm font-black text-slate-600 uppercase mb-2">Location</h3>
            <p className="text-sm text-slate-700">{ticket.location || 'Not specified'}</p>

            <h3 className="text-sm font-black text-slate-600 uppercase mt-4 mb-2">Description</h3>
            <p className="text-sm text-slate-700 whitespace-pre-wrap">{ticket.description}</p>
          </div>

          <div>
            <h3 className="text-sm font-black text-slate-600 uppercase mb-2">Citizen</h3>
            <p className="text-sm text-slate-700">{ticket.citizen_name || '—'} · {ticket.citizen_phone || ''}</p>

            <h3 className="text-sm font-black text-slate-600 uppercase mt-4 mb-2">Timeline</h3>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {(ticket.timeline || []).map((t) => (
                <div key={(t && (t.id || t.timestamp)) || Math.random()} className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  {typeof t === 'string' ? (
                    <div className="text-sm text-slate-700">{t}</div>
                  ) : (
                    <>
                      <div className="text-xs text-slate-500">{t.timestamp ? new Date(t.timestamp).toLocaleString() : ''}</div>
                      <div className="text-sm font-bold text-slate-700">{t.action}</div>
                      {t.description && <div className="text-sm text-slate-600 mt-1">{t.description}</div>}
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <a 
            href={`http://127.0.0.1:8003/api/reports/complaint/${encodeURIComponent(ticket.ticket_id)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm tracking-wide transition-all shadow-md inline-flex items-center gap-2"
          >
            Download PDF Report
          </a>
          <button onClick={onClose} className="px-5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 font-bold">Close</button>
        </div>
      </div>
    </div>
  );
};

export default StatusModal;
