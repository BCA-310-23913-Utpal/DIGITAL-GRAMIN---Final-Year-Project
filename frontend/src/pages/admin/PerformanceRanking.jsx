import React, { useState, useEffect } from 'react';
import { Trophy, TrendingUp, TrendingDown, Minus, Award, MapPin, ChevronLeft } from 'lucide-react';
import { motion } from 'framer-motion';

const PerformanceRanking = () => {
  const [rankings, setRankings] = useState([]);

  useEffect(() => {
    const fetchRankings = async () => {
      try {
        const res = await fetch('http://127.0.0.1:8003/api/admin/rankings');
        if (res.ok) {
          const data = await res.json();
          setRankings(data);
        }
      } catch (err) { console.error(err); }
    };
    fetchRankings();
  }, []);

  const getTrendIcon = (trend) => {
    if (trend === 'up') return <TrendingUp className="text-emerald-500" size={16} />;
    if (trend === 'down') return <TrendingDown className="text-red-500" size={16} />;
    return <Minus className="text-slate-500" size={16} />;
  };

  return (
    <div className="p-4 lg:p-8 animate-in fade-in duration-500">
      <div className="mb-10">
        <h1 className="text-3xl lg:text-4xl font-black tracking-tight text-white mb-2">Performance Analytics</h1>
        <p className="text-slate-400 text-sm">Citizen Trust Score & Departmental Efficiency Ranking</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-6 lg:p-8 shadow-xl">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <Trophy className="text-amber-400" size={24} />
                <h2 className="text-lg font-bold text-white">Top Performing Village Sectors</h2>
              </div>
            </div>

            <div className="space-y-4">
              {rankings.map((dept, index) => (
                <motion.div 
                  key={dept.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-4 lg:p-6 bg-slate-900/30 border border-slate-800/50 rounded-2xl hover:border-slate-700 transition-all group"
                >
                  <div className="flex items-center gap-4 lg:gap-6">
                    <span className={`text-xl lg:text-2xl font-black ${index === 0 ? 'text-amber-400' : index === 1 ? 'text-slate-300' : index === 2 ? 'text-amber-700' : 'text-slate-600'}`}>
                      #{index + 1}
                    </span>
                    <div>
                      <h3 className="font-bold text-base lg:text-lg text-white">{dept.village}</h3>
                      <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                        <MapPin size={10} /> Sector {index + 1} • {dept.name}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 lg:gap-8">
                    <div className="text-right">
                      <div className="text-[9px] text-slate-600 font-black uppercase tracking-widest leading-none mb-1">Trust Score</div>
                      <div className="text-xl lg:text-2xl font-black text-white">{dept.score}</div>
                    </div>
                    <div className="p-2 lg:p-3 bg-slate-900 rounded-xl border border-slate-800 group-hover:border-slate-700">
                      {getTrendIcon(dept.trend)}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-6 lg:p-8 text-white relative overflow-hidden group shadow-xl">
            <Award className="absolute -right-4 -bottom-4 w-32 h-32 text-white/10 group-hover:scale-125 transition-transform duration-700" />
            <h3 className="text-xs font-black uppercase tracking-widest mb-1 opacity-80">Best Performance</h3>
            <div className="text-2xl lg:text-3xl font-black mb-6">Water & Sanitation</div>
            <div className="space-y-3">
              <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
                <span className="opacity-70">Efficiency</span>
                <span>94%</span>
              </div>
              <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
                <div className="bg-white w-[94%] h-full rounded-full"></div>
              </div>
            </div>
          </div>

          <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-6 lg:p-8 shadow-xl">
            <h3 className="text-xs font-black text-white mb-6 uppercase tracking-widest">Key KPI Feed</h3>
            <div className="space-y-6">
              <MetricRow label="Avg Response" value="1.4 Days" color="text-emerald-500" />
              <MetricRow label="Citizen Satisfaction" value="4.8/5.0" color="text-amber-400" />
              <MetricRow label="Budget Utilization" value="92.4%" color="text-blue-400" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricRow = ({ label, value, color }) => (
  <div className="flex justify-between items-center">
    <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">{label}</span>
    <span className={`text-sm font-black ${color}`}>{value}</span>
  </div>
);

export default PerformanceRanking;
