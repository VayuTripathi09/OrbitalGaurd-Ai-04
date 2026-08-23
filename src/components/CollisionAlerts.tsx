import { useEffect } from 'react';
import { useOrbitalStore } from '../store/store';
import { ShieldAlert, AlertTriangle, Play, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const CollisionAlerts = () => {
  const { alerts, updateAlerts, resolveAlert } = useOrbitalStore();

  useEffect(() => {
    const interval = setInterval(updateAlerts, 1000);
    return () => clearInterval(interval);
  }, [updateAlerts]);

  return (
    <div className="glass-panel h-full flex flex-col">
      <h2 className="text-slate-100 flex items-center gap-2 border-b border-slate-800/60 pb-2 shrink-0">
        <ShieldAlert size={16} className="text-rose-500" />
        <span className="font-orbitron font-semibold text-xs tracking-wide uppercase">Collision Risk Assessment</span>
      </h2>
      
      <div className="flex-1 overflow-y-auto mt-3 pr-1 space-y-3.5 scrollbar-thin">
        <AnimatePresence>
          {alerts.map(alert => {
            const isCritical = alert.level === 'critical';
            const riskColorClass = isCritical 
              ? 'border-l-2 border-rose-500' 
              : 'border-l-2 border-amber-500';
            
            const badgeColorClass = isCritical
              ? 'bg-rose-500/10 text-rose-450 border border-rose-500/20'
              : 'bg-amber-500/10 text-amber-450 border border-amber-500/20';

            // Custom mock miss distance based on object to look realistic
            const missDistance = alert.probability > 80 ? '12.4 m' : '342 m';

            return (
              <motion.div 
                key={alert.id}
                layout
                initial={{ opacity: 0, scale: 0.96, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className={`bg-slate-900/35 border border-slate-850 p-3 rounded-r-md ${riskColorClass} flex flex-col gap-2.5 transition-all`}
              >
                {/* Header */}
                <div className="flex justify-between items-start">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-orbitron font-bold text-xs text-slate-100 flex items-center gap-1.5">
                      {isCritical && <AlertTriangle size={12} className="text-rose-500" />}
                      {alert.target}
                    </span>
                    <span className="text-[9px] font-mono text-slate-500">
                      DEBRIS REF: <span className="text-slate-350">{alert.debrisId}</span>
                    </span>
                  </div>
                  <div className="text-right flex flex-col items-end gap-1">
                    <span className="text-[10px] font-mono font-bold text-slate-200 bg-slate-900 border border-slate-850 px-1.5 py-0.5 rounded">
                      T-{alert.timeToImpact}s
                    </span>
                    <span className={`text-[8px] font-bold font-mono px-1 rounded uppercase tracking-wider ${badgeColorClass}`}>
                      {alert.level}
                    </span>
                  </div>
                </div>

                {/* Technical data table */}
                <div className="grid grid-cols-3 gap-2 border-y border-slate-850 py-1.5 text-[9px] font-mono text-slate-500">
                  <div>
                    <div className="text-slate-500 uppercase text-[7.5px]">PROBABILITY</div>
                    <div className={`text-[10px] font-bold mt-0.5 ${isCritical ? 'text-rose-400' : 'text-amber-400'}`}>
                      {alert.probability.toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 uppercase text-[7.5px]">MISS DISTANCE</div>
                    <div className="text-[10px] font-bold text-slate-250 mt-0.5">
                      {missDistance}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 uppercase text-[7.5px]">RISK STATUS</div>
                    <div className={`text-[10px] font-bold mt-0.5 ${alert.actionTaken ? 'text-emerald-450' : isCritical ? 'text-rose-400' : 'text-amber-400'}`}>
                      {alert.actionTaken ? 'NOMINAL' : alert.level.toUpperCase()}
                    </div>
                  </div>
                </div>
                
                {/* Actions Panel */}
                <div className="flex gap-2">
                  {!alert.actionTaken ? (
                    <>
                      <button 
                        onClick={() => resolveAlert(alert.id)}
                        className="flex-1 py-1 px-2 bg-slate-800 hover:bg-slate-750 text-neonCyan border border-slate-700 text-[10px] font-orbitron font-semibold uppercase rounded cursor-pointer transition-colors flex items-center justify-center gap-1"
                      >
                        <Play size={10} className="fill-current" />
                        Simulate Maneuver
                      </button>
                      <button 
                        className="px-2 py-1 bg-slate-900/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-850 text-[10px] font-orbitron font-semibold uppercase rounded cursor-pointer transition-colors"
                        title="Review Event Details"
                      >
                        Review
                      </button>
                    </>
                  ) : (
                    <div className="w-full text-center py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-455 text-[10px] font-orbitron font-semibold uppercase rounded select-none flex items-center justify-center gap-1">
                      <Info size={11} />
                      Evading - Maneuver Plotted (0% Risk)
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}

          {alerts.length === 0 && (
            <div className="text-center py-8 text-xs font-mono text-slate-500">
              No immediate collision conflicts detected in this sweep.
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
