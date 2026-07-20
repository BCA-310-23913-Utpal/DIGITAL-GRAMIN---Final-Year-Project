import React, { useState } from 'react';
import { Zap, Droplets, Home as HomeIcon } from 'lucide-react';

const Bills = () => {
  const [activeTab, setActiveTab] = useState('electricity');

  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-white mb-3 tracking-tight">Pay Utility Bills</h1>
        <p className="text-slate-400 text-lg">Conveniently pay your village electricity, water, and property taxes.</p>
      </div>

      <div className="flex justify-center space-x-4 mb-8">
        <button 
          onClick={() => setActiveTab('electricity')}
          className={`flex items-center space-x-2 px-6 py-3 rounded-full font-medium transition ${activeTab === 'electricity' ? 'bg-[#0ea5e9] text-white shadow-lg shadow-[#0ea5e9]/20' : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-700/50'}`}
        >
          <Zap size={18} />
          <span>Electricity</span>
        </button>
        <button 
          onClick={() => setActiveTab('water')}
          className={`flex items-center space-x-2 px-6 py-3 rounded-full font-medium transition ${activeTab === 'water' ? 'bg-[#0ea5e9] text-white shadow-lg shadow-[#0ea5e9]/20' : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-700/50'}`}
        >
          <Droplets size={18} />
          <span>Water</span>
        </button>
        <button 
          onClick={() => setActiveTab('property')}
          className={`flex items-center space-x-2 px-6 py-3 rounded-full font-medium transition ${activeTab === 'property' ? 'bg-[#0ea5e9] text-white shadow-lg shadow-[#0ea5e9]/20' : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-700/50'}`}
        >
          <HomeIcon size={18} />
          <span>Property Tax</span>
        </button>
      </div>

      <div className="glass-card p-8">
        <h2 className="text-2xl font-bold text-white mb-6 tracking-tight">
          {activeTab === 'electricity' && 'Pay Electricity Bill'}
          {activeTab === 'water' && 'Pay Water Bill'}
          {activeTab === 'property' && 'Pay Property Tax'}
        </h2>
        
        <form className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-200 mb-2">Consumer Number</label>
            <input 
              type="text" 
              placeholder="Enter your ID" 
              className="w-full bg-slate-900/50 border border-slate-700/50 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9] transition"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-200 mb-2">Amount (₹)</label>
            <input 
              type="number" 
              placeholder="Enter amount" 
              className="w-full bg-slate-900/50 border border-slate-700/50 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9] transition"
            />
          </div>

          <button 
            type="submit" 
            className="w-full bg-[#0ea5e9] hover:bg-[#0284c7] text-white font-semibold py-3 px-4 rounded-lg shadow-lg hover:shadow-xl transition-all active:scale-[0.98]"
          >
            Proceed to Pay
          </button>
        </form>
      </div>
    </div>
  );
};

export default Bills;
