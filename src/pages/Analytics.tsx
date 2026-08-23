import { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Activity, ShieldAlert, Cpu, Server, Database } from 'lucide-react';

export const Analytics = () => {
  const chartData = useMemo(() => {
    return Array.from({ length: 24 }, (_, i) => ({
      hour: `${String(i).padStart(2, '0')}:00`,
      queries: Math.floor(Math.random() * 400 + 800),
      conjunctions: Math.floor(Math.random() * 5 + 1),
    }));
  }, []);

  const sensorStats = [
    { name: 'USSPACECOM Radar Net', status: 'Online', latency: '42ms', load: '14%' },
    { name: 'ESA Space Debris Office', status: 'Online', latency: '68ms', load: '22%' },
    { name: 'JAXA SSA Tracker', status: 'Online', latency: '120ms', load: '8%' },
    { name: 'Saber Astronautics Hub', status: 'Degraded', latency: '340ms', load: '45%' },
  ];

  return (
    <div className="h-full w-full p-2 flex flex-col gap-6 overflow-y-auto scrollbar-thin">
      {/* Header */}
      <div className="flex items-center gap-4 border-b border-slate-800/60 pb-4 shrink-0">
        <Activity size={32} className="text-neonCyan" />
        <div>
          <h1 className="text-2xl font-orbitron text-white">SYSTEM PERFORMANCE & SSA ANALYTICS</h1>
          <p className="text-slate-400 font-mono text-xs">GLOBAL SENSOR TELEMETRY & SYSTEM COMPILATIONS</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 shrink-0">
        <div className="glass-panel">
          <span className="text-[10px] text-slate-500 font-orbitron">TOTAL CONJUNCTIONS LOGGED</span>
          <div className="text-2xl font-bold font-mono text-slate-100 mt-1">452,109</div>
        </div>
        <div className="glass-panel">
          <span className="text-[10px] text-slate-500 font-orbitron">EVASIVE MANEUVERS CALLED</span>
          <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">42</div>
        </div>
        <div className="glass-panel">
          <span className="text-[10px] text-slate-500 font-orbitron">AVERAGE RESOLUTION TIME</span>
          <div className="text-2xl font-bold font-mono text-neonCyan mt-1">1.8ms</div>
        </div>
        <div className="glass-panel">
          <span className="text-[10px] text-slate-500 font-orbitron">NETWORK TRACKING LATENCY</span>
          <div className="text-2xl font-bold font-mono text-neonAmber mt-1">82ms</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-20">
        {/* Analytics charts */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="glass-panel h-[320px] relative">
            <h2 className="text-sm font-orbitron text-slate-350 mb-4 flex items-center gap-2">
              <Cpu size={16} className="text-neonCyan" />
              Sensor Query Velocity (24 Hours)
            </h2>
            <div className="absolute top-14 left-4 right-4 bottom-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorQueries" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                  <XAxis dataKey="hour" stroke="rgba(255,255,255,0.3)" fontSize={10} />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f1422', border: '1px solid #1c2333', borderRadius: '6px' }}
                    itemStyle={{ color: '#0ea5e9', fontFamily: 'IBM Plex Mono' }}
                    labelStyle={{ color: '#fff', fontSize: '11px', fontFamily: 'Inter' }}
                  />
                  <Area type="monotone" dataKey="queries" stroke="#0ea5e9" strokeWidth={1.5} fillOpacity={1} fill="url(#colorQueries)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-panel h-[280px] relative">
            <h2 className="text-sm font-orbitron text-slate-350 mb-4 flex items-center gap-2">
              <ShieldAlert size={16} className="text-neonRed" />
              Detected Conjunction Events By Hour
            </h2>
            <div className="absolute top-14 left-4 right-4 bottom-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                  <XAxis dataKey="hour" stroke="rgba(255,255,255,0.3)" fontSize={10} />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f1422', border: '1px solid #1c2333', borderRadius: '6px' }}
                    itemStyle={{ color: '#ef4444', fontFamily: 'IBM Plex Mono' }}
                    labelStyle={{ color: '#fff', fontSize: '11px' }}
                  />
                  <Bar dataKey="conjunctions" fill="#ef4444" opacity={0.85} radius={[2, 2, 0, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Global Sensor Net status */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="glass-panel flex-1">
            <h2 className="text-sm font-orbitron text-slate-350 mb-4 flex items-center gap-2">
              <Server size={16} className="text-neonCyan" />
              Sensor Grid Diagnostics
            </h2>
            <div className="flex flex-col gap-3">
              {sensorStats.map((sensor) => (
                <div key={sensor.name} className="border border-slate-800/80 p-3 rounded-md bg-slate-900/20">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="font-orbitron font-semibold text-xs text-slate-200">{sensor.name}</span>
                    <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded ${
                      sensor.status === 'Online' ? 'bg-emerald-500/10 text-emerald-450 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-450 border border-amber-500/20'
                    }`}>{sensor.status}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-500">
                    <div>LATENCY: <span className="text-slate-300">{sensor.latency}</span></div>
                    <div>LOAD: <span className="text-slate-300">{sensor.load}</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel shrink-0 bg-[#0e1423]/90">
            <h2 className="text-xs font-orbitron text-slate-400 mb-3 flex items-center gap-2">
              <Database size={14} className="text-slate-400" />
              Data Source Aggregations
            </h2>
            <div className="text-[11px] text-slate-400 space-y-2 leading-relaxed">
              <p>TLE catalogues are pooled from <strong className="text-slate-300">CelesTrak (NORAD)</strong>, updated in real time. Dynamic drag metrics integrate solar flux telemetry from the <strong className="text-slate-300">NOAA Space Weather Prediction Center</strong>.</p>
              <p>Conjunction analysis calculates closest points of approach (CPA) using a vectorized Keplerian SGP4 propagation solver.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
