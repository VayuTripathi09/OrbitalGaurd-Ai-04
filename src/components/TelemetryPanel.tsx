import { useEffect } from 'react';
import { useOrbitalStore } from '../store/store';
import { Satellite, Activity } from 'lucide-react';

export const TelemetryPanel = () => {
  const { satellites, updateSatellites } = useOrbitalStore();

  useEffect(() => {
    const interval = setInterval(updateSatellites, 1500);
    return () => clearInterval(interval);
  }, [updateSatellites]);

  return (
    <div className="glass-panel h-full flex flex-col">
      <h2 className="text-slate-100 flex items-center gap-2 border-b border-slate-800/60 pb-2 shrink-0">
        <Activity size={16} className="text-neonCyan animate-pulse" />
        <span className="font-orbitron font-semibold text-xs tracking-wide uppercase">Active Satellite Telemetry</span>
      </h2>
      
      <div className="flex-1 overflow-y-auto mt-3 pr-1 space-y-2.5 scrollbar-thin">
        {satellites.map(sat => (
          <div 
            key={sat.id} 
            className="bg-slate-900/35 border border-slate-850 p-2.5 rounded flex justify-between items-center transition-all duration-150 hover:bg-slate-800/40 hover:border-slate-750"
          >
            <div className="flex flex-col gap-0.5">
              <span className="font-orbitron font-semibold text-xs text-slate-200 flex items-center gap-1.5">
                <Satellite size={12} className="text-slate-500" />
                {sat.name}
              </span>
              <span className="text-[10px] font-mono text-slate-500">
                ALT: <span className="text-slate-350">{sat.altitude.toFixed(1)} km</span> | VEL: <span className="text-slate-350">{sat.velocity.toFixed(3)} km/s</span>
              </span>
            </div>
            
            {/* Flat Status Indicators */}
            <div className="flex items-center gap-2">
              <span className="text-[8px] font-mono text-slate-500 bg-slate-900 border border-slate-850 px-1 py-0.5 rounded">
                ID:{sat.id}
              </span>
              <div 
                className={`w-2 h-2 rounded-full ${
                  sat.status === 'ok' ? 'bg-emerald-500' :
                  sat.status === 'warn' ? 'bg-amber-500 animate-pulse' :
                  'bg-rose-500 animate-pulse'
                }`} 
                title={`Status: ${sat.status}`}
              />
            </div>
          </div>
        ))}

        {satellites.length === 0 && (
          <div className="text-center py-8 text-xs font-mono text-slate-500">
            No active objects tracked in current sector.
          </div>
        )}
      </div>
    </div>
  );
};
