
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { PlantStats } from '../types';

interface StatCardsProps {
  stats: PlantStats[];
}

export const StatCards: React.FC<StatCardsProps> = ({ stats }) => {
  const totalScans = stats.reduce((acc, curr) => acc + curr.count, 0);
  const totalDiseased = stats.reduce((acc, curr) => acc + curr.diseased, 0);
  const healthRate = totalScans > 0 ? Math.round(((totalScans - totalDiseased) / totalScans) * 100) : 100;

  return (
    <div id="analytics" className="space-y-8 scroll-mt-32">
      <div className="flex flex-col">
        <h2 className="text-2xl font-bold text-slate-900 font-outfit tracking-tight">Eco-Metrics Dashboard</h2>
        <p className="text-sm text-slate-500">Real-time insights from your diagnostic history</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50/50 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110" />
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Diagnostic Volume</p>
          <div className="flex items-baseline gap-2">
            <p className="text-4xl font-bold text-slate-900 font-outfit">{totalScans}</p>
            <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">Scans</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50/50 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110" />
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Bio-Vitality Index</p>
          <div className="flex items-baseline gap-2">
            <p className="text-4xl font-bold text-emerald-600 font-outfit">{healthRate}%</p>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Healthy</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-50/50 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110" />
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Species Diversity</p>
          <div className="flex items-baseline gap-2">
            <p className="text-4xl font-bold text-slate-900 font-outfit">{stats.length}</p>
            <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">Taxa</span>
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h3 className="text-lg font-bold text-slate-900 font-outfit">Health Distribution</h3>
            <p className="text-sm text-slate-500">Comparative analysis of species and conditions</p>
          </div>
          <div className="flex gap-4">
             <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-xs font-medium text-slate-600">Healthy</span>
             </div>
             <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-400" />
                <span className="text-xs font-medium text-slate-600">Affected</span>
             </div>
          </div>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="6 6" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{fontSize: 12, fontWeight: 500, fill: '#64748b'}}
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{fontSize: 12, fontWeight: 500, fill: '#64748b'}}
              />
              <Tooltip 
                cursor={{fill: '#f8fafc', radius: 8}} 
                contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '12px'}}
              />
              <Bar dataKey="healthy" name="Healthy Samples" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} barSize={40} />
              <Bar dataKey="diseased" name="Affected Samples" stackId="a" fill="#fb7185" radius={[6, 6, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
