import { motion } from 'framer-motion';
import { Play, Maximize2, ExternalLink } from 'lucide-react';

const MEDIA_ITEMS = [
  {
    id: 1,
    title: 'Kessler Syndrome Sector Simulation',
    category: 'Debris Propagation',
    image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800&auto=format&fit=crop',
    duration: '02:45'
  },
  {
    id: 2,
    title: 'Solar Flare Impact on LEO Sector',
    category: 'Space Weather',
    image: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?q=80&w=800&auto=format&fit=crop',
    duration: '01:15'
  },
  {
    id: 3,
    title: 'Active Debris Removal (ADR) Replay',
    category: 'Mission Footage',
    image: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=800&auto=format&fit=crop',
    duration: '05:30'
  },
  {
    id: 4,
    title: 'Lunar Gateway Orbit Ingestion',
    category: 'Future Scope',
    image: 'https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?q=80&w=800&auto=format&fit=crop',
    duration: '04:20'
  },
  {
    id: 5,
    title: 'ISS Evasive Maneuver Telemetry Replay',
    category: 'Historical Data',
    image: 'https://images.unsplash.com/photo-1446776899648-aa78eefe8ed0?q=80&w=800&auto=format&fit=crop',
    duration: '01:50'
  },
  {
    id: 6,
    title: 'Geomagnetic Field Shift Logs',
    category: 'Space Weather',
    image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=800&auto=format&fit=crop',
    duration: '03:10'
  }
];

export const MediaCenter = () => {
  return (
    <div className="h-full w-full overflow-y-auto scrollbar-thin p-2 select-none">
      <div className="flex justify-between items-end mb-6 border-b border-slate-800/60 pb-4 shrink-0">
        <div>
          <h1 className="text-xl font-orbitron font-bold text-slate-100">
            Mission Logs & Media Archive
          </h1>
          <p className="text-slate-400 font-mono text-[10px]">HISTORICAL CONJUNCTION FOOTAGE & SIMULATION RENDERS</p>
        </div>
        <div className="flex gap-2 text-[10px] font-orbitron">
          <button className="font-semibold text-slate-300 bg-slate-850 hover:bg-slate-800 px-3 py-1.5 rounded transition-colors border border-slate-800 cursor-pointer">
            ALL RECORDS
          </button>
          <button className="font-semibold text-neonCyan bg-slate-800/55 hover:bg-slate-750 px-3 py-1.5 rounded transition-colors border border-slate-700 cursor-pointer">
            SIMULATIONS
          </button>
          <button className="font-semibold text-slate-450 hover:text-white transition-colors px-3 py-1.5 cursor-pointer">
            RAW FOOTAGE
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-20 select-text">
        {MEDIA_ITEMS.map((item, index) => (
          <motion.div 
            key={item.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.3 }}
            whileHover={{ y: -3 }}
            className="group relative rounded-lg overflow-hidden border border-slate-850 bg-[#0e1322]/80 hover:border-slate-700 transition-all duration-150 cursor-pointer shadow-sm"
          >
            <div className="aspect-video w-full relative overflow-hidden bg-slate-950">
              <div className="absolute inset-0 bg-slate-950/30 group-hover:bg-transparent transition-colors z-10" />
              <img 
                src={item.image} 
                alt={item.title} 
                className="w-full h-full object-cover scale-100 group-hover:scale-102 transition-transform duration-500"
              />
              <div className="absolute inset-0 flex items-center justify-center z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <div className="bg-slate-900/90 p-3 rounded-full border border-slate-755 shadow-md">
                  <Play className="text-neonCyan translate-x-0.5" size={20} />
                </div>
              </div>
              <div className="absolute bottom-2.5 right-2.5 z-20 bg-slate-950/80 px-2 py-0.5 rounded text-[9px] font-mono text-slate-300 border border-slate-800">
                {item.duration}
              </div>
            </div>
            <div className="p-4 border-t border-slate-850 bg-slate-900/10">
              <div className="text-[9px] font-mono font-bold text-neonCyan mb-1 uppercase tracking-wider">{item.category}</div>
              <h3 className="text-sm font-semibold text-slate-200 mb-3 line-clamp-1">{item.title}</h3>
              <div className="flex justify-between items-center text-slate-500 border-t border-slate-850/50 pt-2.5 mt-1 select-none">
                <button className="hover:text-neonCyan transition-colors cursor-pointer" title="External link"><ExternalLink size={13}/></button>
                <button className="hover:text-white transition-colors cursor-pointer" title="Maximize view"><Maximize2 size={13}/></button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
