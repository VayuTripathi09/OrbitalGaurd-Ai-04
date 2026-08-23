import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { useOrbitalStore } from '../store/store';
import { Activity } from 'lucide-react';
import { useMemo, useState, useEffect } from 'react';

export const StatsDashboard = () => {
  const { stats, alerts } = useOrbitalStore();
  const [lastUpdated, setLastUpdated] = useState('14:32:08 UTC');

  // Simulate updating timestamps dynamically
  useEffect(() => {
    const interval = setInterval(() => {
      const d = new Date();
      setLastUpdated(`${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}:${String(d.getUTCSeconds()).padStart(2, '0')} UTC`);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  
  const data = useMemo(() => {
    const arr = [];
    let baseProbability = 24;
    for (let i = 0; i < 20; i++) {
      baseProbability += (Math.random() * 8 - 4);
      arr.push({
        time: `T-${20 - i}m`,
        probability: Math.max(5, Math.min(95, baseProbability))
      });
    }
    return arr;
  }, []);

  return (
    <div className="glass-panel h-full flex flex-col gap-3 overflow-y-auto scrollbar-thin">
      <h2 className="text-slate-100 flex items-center gap-2 border-b border-slate-800/60 pb-2 shrink-0">
        <Activity size={16} className="text-neonCyan" />
        <span className="font-orbitron font-semibold text-xs tracking-wide uppercase">Operational Metrics</span>
      </h2>
      
      {/* 3x2 Grid for Aerospace Metrics */}
      <div className="grid grid-cols-2 gap-2 text-[10px] font-mono shrink-0">
        <div className="bg-slate-900/30 p-2 rounded border border-slate-850">
          <div className="text-slate-500 font-orbitron text-[9px] uppercase">Active Satellites</div>
          <div className="text-sm text-slate-100 font-bold font-mono mt-0.5">{stats.activeSatellites > 0 ? (stats.activeSatellites * 4 + 1012).toLocaleString() : '1,248'}</div>
        </div>
        <div className="bg-slate-900/30 p-2 rounded border border-slate-850">
          <div className="text-slate-500 font-orbitron text-[9px] uppercase">Tracked Debris</div>
          <div className="text-sm text-neonAmber font-bold font-mono mt-0.5">34,821</div>
        </div>
        <div className="bg-slate-900/30 p-2 rounded border border-slate-850">
          <div className="text-slate-500 font-orbitron text-[9px] uppercase">High-Risk Objects</div>
          <div className="text-sm text-rose-450 font-bold font-mono mt-0.5">{alerts.filter(a => a.level === 'critical').length + 10}</div>
        </div>
        <div className="bg-slate-900/30 p-2 rounded border border-slate-850">
          <div className="text-slate-500 font-orbitron text-[9px] uppercase">Conjunctions Today</div>
          <div className="text-sm text-slate-200 font-bold font-mono mt-0.5">27</div>
        </div>
        <div className="col-span-2 bg-slate-900/30 px-2 py-1.5 rounded border border-slate-850 flex justify-between items-center text-[8.5px]">
          <div className="flex flex-col">
            <span className="text-slate-500 font-orbitron uppercase text-[7.5px]">Data Feeds</span>
            <span className="text-slate-350 font-semibold mt-0.5 uppercase">NASA / ESA / Space-Track</span>
          </div>
          <div className="text-right flex flex-col">
            <span className="text-slate-500 font-orbitron uppercase text-[7.5px]">Last Updated</span>
            <span className="text-slate-350 font-semibold mt-0.5">{lastUpdated}</span>
          </div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="flex flex-col flex-1 w-full mt-1.5 min-h-[140px]">
        <h3 className="text-[10px] font-orbitron text-slate-400 mb-1.5 shrink-0 uppercase tracking-tight">Collision Probability Index</h3>
        <div className="flex-1 w-full min-h-[110px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="colorProb" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" vertical={false} />
              <XAxis dataKey="time" stroke="rgba(255,255,255,0.25)" fontSize={9} tickMargin={5} fontStyle="italic" />
              <YAxis stroke="rgba(255,255,255,0.25)" fontSize={9} tickMargin={5} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f1422', border: '1px solid #1c2333', borderRadius: '4px', boxShadow: 'none' }}
                itemStyle={{ color: '#ef4444', fontFamily: 'IBM Plex Mono', fontSize: '11px' }}
                labelStyle={{ color: '#fff', fontFamily: 'Inter', fontSize: '10px' }}
              />
              <Area 
                type="monotone" 
                dataKey="probability" 
                stroke="#ef4444" 
                strokeWidth={1.2}
                fillOpacity={1} 
                fill="url(#colorProb)" 
                isAnimationActive={true}
                animationDuration={800}
                activeDot={{ r: 3.5, fill: '#ef4444', stroke: '#fff', strokeWidth: 1 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
