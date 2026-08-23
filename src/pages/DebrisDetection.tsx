import { useState, useEffect } from 'react';
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, CartesianGrid, AreaChart, Area, Cell } from 'recharts';
import { Radar, AlertTriangle, Crosshair, Cpu, ShieldAlert } from 'lucide-react';

const DEBRIS_TYPES = [
  { type: 'Fragmentation', percentage: 64, color: '#ef4444' }, // Red
  { type: 'Payloads', percentage: 22, color: '#f59e0b' },      // Amber
  { type: 'Rocket Bodies', percentage: 11, color: '#0ea5e9' },   // Blue
  { type: 'Unknown Anomaly', percentage: 3, color: '#64748b' }   // Slate
];

const INITIAL_FRAGMENTS = [
  { id: 'DEB-8422A', origin: 'Cosmos 2251', alt: 780, risk: 98, status: 'CRITICAL' },
  { id: 'DEB-112B', origin: 'Iridium 33', alt: 778, risk: 92, status: 'HIGH' },
  { id: 'FRAG-X99', origin: 'Unknown', alt: 405, risk: 85, status: 'WARNING' },
  { id: 'DEB-998C', origin: 'Fengyun-1C', alt: 850, risk: 64, status: 'ELEVATED' },
  { id: 'DEB-441A', origin: 'Pegasus HAPS', alt: 600, risk: 42, status: 'MONITORING' },
];

export const DebrisDetection = () => {
  const [scatterData, setScatterData] = useState<any[]>([]);
  const [areaData, setAreaData] = useState<any[]>([]);
  const [fragments, setFragments] = useState(INITIAL_FRAGMENTS);

  useEffect(() => {
    // Initial Data
    const sData = Array.from({ length: 50 }, () => ({
      x: Math.random() * 1000 + 300, 
      y: Math.random() * 90 - 45, 
      z: Math.random() * 100, 
      fill: Math.random() > 0.8 ? '#ef4444' : Math.random() > 0.5 ? '#f59e0b' : '#0ea5e9'
    }));
    setScatterData(sData);

    const aData = Array.from({ length: 12 }, (_, i) => ({
      time: `T-${12-i}m`,
      risk: Math.random() * 50 + (i * 2), 
    }));
    setAreaData(aData);

    // Real-Time Update Loop
    const interval = setInterval(() => {
      setScatterData(prev => prev.map(p => ({
        ...p,
        x: Math.max(200, Math.min(1500, p.x + (Math.random() * 20 - 10))), 
        y: Math.max(-45, Math.min(45, p.y + (Math.random() * 2 - 1))), 
        z: Math.max(10, Math.min(200, p.z + (Math.random() * 10 - 5))) 
      })));

      setAreaData(prev => {
        const newData = [...prev];
        const last = newData[newData.length - 1];
        newData.shift();
        
        let newTimeNum = parseInt(last.time.replace(/[^0-9]/g, '')) - 1;
        if (isNaN(newTimeNum)) newTimeNum = 0;
        
        newData.push({
          time: `T-${newTimeNum}m`,
          risk: Math.max(0, Math.min(100, last.risk + (Math.random() * 10 - 4)))
        });
        return newData;
      });

      setFragments(prev => prev.map(f => {
        const newRisk = Math.max(0, Math.min(100, f.risk + Math.floor(Math.random() * 7 - 3)));
        let newStatus = 'MONITORING';
        if (newRisk > 95) newStatus = 'CRITICAL';
        else if (newRisk > 85) newStatus = 'HIGH';
        else if (newRisk > 60) newStatus = 'WARNING';
        else if (newRisk > 40) newStatus = 'ELEVATED';

        return {
          ...f,
          alt: f.alt + Math.floor(Math.random() * 5 - 2),
          risk: newRisk,
          status: newStatus
        };
      }));
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-full w-full flex flex-col gap-5 p-2 select-none">
      {/* Header */}
      <div className="flex items-center gap-3.5 border-b border-slate-800/60 pb-3.5 shrink-0">
        <Radar size={28} className="text-neonCyan animate-pulse" />
        <div>
          <h1 className="text-xl font-orbitron font-bold text-slate-100">
            Space Debris Detection
          </h1>
          <p className="text-slate-400 font-mono text-[10px]">AI-DRIVEN CLUSTERING & HAZARD SCORING MODEL</p>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-5 min-h-0">
        
        {/* Left Col: Heatmap & Charts */}
        <div className="xl:col-span-8 flex flex-col gap-5 min-h-0">
          
          {/* Scatter Risk Heatmap */}
          <div className="glass-panel flex-1 min-h-[300px] relative border border-slate-800">
            <h2 className="text-xs font-orbitron font-semibold text-slate-200 mb-4 flex items-center gap-1.5">
              <Crosshair size={14} className="text-rose-500" />
              Orbital Sector Risk Heatmap (Altitude vs Inclination)
            </h2>
            <div className="absolute top-12 left-4 right-4 bottom-4">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 10, right: 10, bottom: 20, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
                  <XAxis type="number" dataKey="x" name="Altitude" unit="km" stroke="rgba(255,255,255,0.3)" fontSize={9} tickMargin={10} domain={[200, 1500]} fontStyle="italic" />
                  <YAxis type="number" dataKey="y" name="Inclination" unit="°" stroke="rgba(255,255,255,0.3)" fontSize={9} tickMargin={5} fontStyle="italic" />
                  <ZAxis type="number" dataKey="z" range={[8, 120]} name="Hazard Score" />
                  <Tooltip 
                    cursor={{ strokeDasharray: '3 3', stroke: 'rgba(255,255,255,0.1)' }} 
                    contentStyle={{ backgroundColor: '#0f1422', border: '1px solid #1c2333', borderRadius: '4px' }}
                    itemStyle={{ color: '#fff', fontFamily: 'IBM Plex Mono', fontSize: '10px' }}
                  />
                  <Scatter name="Debris Fragments" data={scatterData}>
                    {scatterData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} opacity={0.65} />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Hazard Scoring Trend */}
          <div className="glass-panel h-[230px] relative shrink-0 border border-slate-800">
            <h2 className="text-xs font-orbitron font-semibold text-slate-200 mb-4 flex items-center gap-1.5">
              <ShieldAlert size={14} className="text-neonAmber" />
              Global Kessler Hazard Trend
            </h2>
            <div className="absolute top-12 left-4 right-4 bottom-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={areaData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" vertical={false} />
                  <XAxis dataKey="time" stroke="rgba(255,255,255,0.3)" fontSize={9} tickMargin={5} />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={9} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f1422', border: '1px solid #1c2333', borderRadius: '4px' }}
                    itemStyle={{ color: '#f59e0b', fontFamily: 'IBM Plex Mono', fontSize: '10px' }}
                  />
                  <Area type="monotone" dataKey="risk" stroke="#f59e0b" strokeWidth={1.2} fillOpacity={1} fill="url(#colorRisk)" isAnimationActive={true} animationDuration={600} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Col: Classification & Tracking Feed */}
        <div className="xl:col-span-4 flex flex-col gap-5 min-h-0">
          
          {/* Classification Breakdown */}
          <div className="glass-panel shrink-0 border border-slate-800">
            <h2 className="text-xs font-orbitron font-semibold text-slate-200 mb-3 flex items-center gap-1.5">
              <Cpu size={14} className="text-neonCyan" />
              Debris Classification AI
            </h2>
            <div className="flex flex-col gap-3.5 mt-1">
              {DEBRIS_TYPES.map((item) => (
                <div key={item.type}>
                  <div className="flex justify-between text-[10px] font-mono mb-1">
                    <span className="text-slate-400 font-semibold">{item.type}</span>
                    <span className="text-slate-100 font-bold">{item.percentage}%</span>
                  </div>
                  <div className="w-full bg-slate-900 border border-slate-850 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full" 
                      style={{ width: `${item.percentage}%`, backgroundColor: item.color }} 
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Fragment Tracking Feed */}
          <div className="glass-panel flex-1 overflow-y-auto scrollbar-thin min-h-0 border border-slate-800">
            <h2 className="text-xs font-orbitron font-semibold text-slate-200 mb-3 flex items-center gap-1.5 sticky top-0 bg-[#0e1423] pb-2 z-10 border-b border-slate-850/60">
              <AlertTriangle size={14} className="text-rose-500 animate-pulse" />
              Live Fragment Tracking Feed
            </h2>
            <div className="flex flex-col gap-2.5">
              {fragments.map((frag) => {
                const isCritical = frag.status === 'CRITICAL' || frag.status === 'HIGH';
                const badgeColor = isCritical 
                  ? 'bg-rose-500/10 text-rose-450 border border-rose-500/20' 
                  : frag.status === 'WARNING'
                  ? 'bg-amber-500/10 text-amber-450 border border-amber-500/20'
                  : 'bg-slate-800 text-slate-400';
                
                return (
                  <div key={frag.id} className="border border-slate-850 p-2.5 rounded bg-slate-900/15 hover:border-slate-750 transition-colors select-text group">
                    <div className="flex justify-between items-start mb-1.5">
                      <div className="font-orbitron font-bold text-neonCyan text-xs group-hover:text-slate-100 transition-colors">{frag.id}</div>
                      <div className={`text-[8px] font-bold px-1.5 py-0.5 rounded tracking-wider uppercase ${badgeColor}`}>
                        {frag.status}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-y-1.5 gap-x-2 text-[10px] font-mono text-slate-500 leading-none">
                      <div>ORIGIN: <span className="text-slate-350">{frag.origin}</span></div>
                      <div>ALT: <span className="text-slate-350">{frag.alt} km</span></div>
                      <div className="col-span-2 mt-0.5">
                        HAZARD INDEX: <span className={`font-bold ${frag.risk > 85 ? 'text-rose-400' : 'text-amber-400'}`}>{frag.risk} / 100</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
