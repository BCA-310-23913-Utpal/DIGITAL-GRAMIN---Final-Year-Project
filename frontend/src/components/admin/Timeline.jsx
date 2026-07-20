import React from 'react';
import { CheckCircle2, Clock, AlertCircle, MessageSquare, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const Timeline = ({ timeline }) => {
  const getIcon = (action) => {
    if (action.includes('Submitted')) return <Clock className="w-5 h-5 text-blue-400" />;
    if (action.includes('Approved')) return <CheckCircle2 className="w-5 h-5 text-green-400" />;
    if (action.includes('Violation')) return <AlertCircle className="w-5 h-5 text-red-400" />;
    if (action.includes('Note')) return <MessageSquare className="w-5 h-5 text-amber-400" />;
    return <ArrowRight className="w-5 h-5 text-slate-400" />;
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white mb-4">Activity Timeline</h3>
      <div className="relative border-l-2 border-slate-700 ml-3 space-y-8 pb-4">
        {timeline && timeline.map((item, index) => (
          <motion.div 
            key={item.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="relative pl-8"
          >
            {/* Dot */}
            <div className="absolute -left-[11px] bg-slate-900 border-2 border-slate-700 rounded-full p-1 z-10">
              {getIcon(item.action)}
            </div>
            
            <div className="bg-slate-800/50 border border-slate-700 p-4 rounded-xl hover:bg-slate-800 transition-colors">
              <div className="flex justify-between items-start mb-1">
                <h4 className="font-medium text-slate-200">{item.action}</h4>
                <span className="text-xs text-slate-500">
                  {new Date(item.timestamp).toLocaleString()}
                </span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                {item.description}
              </p>
              {item.performed_by_id && (
                <div className="mt-2 text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                  Action by ID: {item.performed_by_id}
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Timeline;
