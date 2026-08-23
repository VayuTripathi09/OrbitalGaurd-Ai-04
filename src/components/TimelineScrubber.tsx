import { useOrbitalStore } from '../store/store';
import { Play, Pause, Rewind, FastForward } from 'lucide-react';

export const TimelineScrubber = () => {
  const { playback, setPlayback } = useOrbitalStore();

  const handlePlayPause = () => {
    setPlayback({ isPaused: !playback.isPaused, speed: 1 });
  };

  const handleRewind = () => {
    setPlayback({ isPaused: false, speed: -2 });
  };

  const handleFastForward = () => {
    setPlayback({ isPaused: false, speed: 2 });
  };

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-[#090f1d]/95 border border-slate-800 p-2 flex items-center gap-4.5 z-40 rounded-full shadow-md backdrop-blur-xl max-w-[90%] w-[380px]">
      <div className="flex items-center gap-1.5 px-1">
        <button 
          onClick={handleRewind}
          className={`p-2 rounded-full transition-all cursor-pointer ${playback.speed < 0 ? 'text-neonCyan bg-slate-800/60' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'}`}
          title="Rewind Simulation (-2x)"
        >
          <Rewind size={14} />
        </button>
        <button 
          onClick={handlePlayPause}
          className="p-2.5 rounded-full bg-slate-800 border border-slate-700 text-neonCyan hover:bg-slate-750 hover:text-white hover:scale-105 transition-all shadow-sm cursor-pointer"
          title={playback.isPaused ? "Play Simulation" : "Pause Simulation"}
        >
          {playback.isPaused ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}
        </button>
        <button 
          onClick={handleFastForward}
          className={`p-2 rounded-full transition-all cursor-pointer ${playback.speed > 1 ? 'text-neonCyan bg-slate-800/60' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'}`}
          title="Fast Forward Simulation (2x)"
        >
          <FastForward size={14} />
        </button>
      </div>
      
      <div className="flex-1 flex flex-col gap-0.5 pr-3">
        <div className="flex justify-between text-[8px] font-mono font-semibold text-slate-500 uppercase tracking-tight">
          <span>T-MINUS</span>
          <span className="text-neonCyan font-bold">{playback.isPaused ? 'PAUSED' : `${playback.speed}X STEP`}</span>
          <span>LIVE FEED</span>
        </div>
        <input 
          type="range" 
          min="-100" 
          max="0" 
          defaultValue="0"
          className="w-full accent-neonCyan h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer outline-none"
        />
      </div>
    </div>
  );
};
