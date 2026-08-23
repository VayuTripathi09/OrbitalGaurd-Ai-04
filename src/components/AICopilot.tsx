import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOrbitalStore } from '../store/store';
import { Cpu, Terminal, Compass, ShieldAlert } from 'lucide-react';

const TypewriterText = ({ text }: { text: string }) => {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    let i = 0;
    setDisplayedText('');
    const intervalId = setInterval(() => {
      setDisplayedText((prev) => prev + text.charAt(i));
      i++;
      if (i >= text.length) clearInterval(intervalId);
    }, 20);
    return () => clearInterval(intervalId);
  }, [text]);

  return <span>{displayedText}</span>;
};

export const AICopilot = () => {
  const { aiMessages, addAiMessage, alerts, resolveAlert } = useOrbitalStore();
  const [input, setInput] = useState('');

  useEffect(() => {
    // Simulate autonomous AI thoughts
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        const thoughts = [
          "Scanning orbital coordinates for LEO sector 7G...",
          "Refining collision avoidance orbital vectors...",
          "Geomagnetic solar flux variations detected. Adjusting atmospheric drag.",
          "Debris cluster debris-delta cataloged. Evaluating conjunction profiles.",
        ];
        addAiMessage(thoughts[Math.floor(Math.random() * thoughts.length)], 'info');
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [addAiMessage]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    addAiMessage(`Operator input: ${input}`, 'info');
    setInput('');
    
    setTimeout(() => {
      addAiMessage("Task acknowledged. Updating spatial parameters.", 'action');
    }, 1000);
  };

  // Check if we have active critical alerts
  const criticalAlert = alerts.find(a => a.level === 'critical');

  const handleSimulate = () => {
    if (criticalAlert) {
      resolveAlert(criticalAlert.id);
    } else {
      addAiMessage("Executing general collision avoidance simulation...", "action");
    }
  };

  return (
    <div className="glass-panel h-full flex flex-col">
      <h2 className="text-slate-100 flex items-center gap-2 border-b border-slate-800/60 pb-2 shrink-0">
        <Cpu size={16} className="text-neonCyan" />
        <span className="font-orbitron font-semibold text-xs tracking-wide uppercase">AI Mission Assistant</span>
      </h2>

      {/* Recommended Action Panel */}
      <div className="bg-slate-900/40 border border-slate-850 p-2.5 rounded-md mt-2.5 shrink-0 flex flex-col gap-2">
        <div className="flex justify-between items-center border-b border-slate-850 pb-1.5">
          <span className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-wider flex items-center gap-1">
            <ShieldAlert size={10} className="text-neonCyan animate-pulse" />
            Recommended Action
          </span>
          <span className="text-[8px] font-mono bg-slate-800 border border-slate-700 px-1 py-0.5 rounded text-slate-400 font-bold">
            {alerts.length} conflicts
          </span>
        </div>
        <div className="text-[10px] text-slate-350 leading-normal">
          {criticalAlert ? (
            <>
              <strong>{criticalAlert.target}</strong> has a significant conjunction with debris <code className="text-rose-400 font-mono font-bold bg-slate-900 px-1 py-0.5 rounded border border-slate-850">{criticalAlert.debrisId}</code>. Risk: <span className="text-rose-400 font-bold">{criticalAlert.probability}%</span>.
            </>
          ) : (
            <>All tracked objects nominal. Orbital space safe. Monitoring standard orbits.</>
          )}
        </div>
        <div className="flex gap-1.5 mt-0.5">
          <button 
            onClick={handleSimulate}
            className="flex-1 py-1 text-[9px] font-semibold font-orbitron uppercase bg-slate-800 border border-slate-700 hover:bg-slate-750 text-neonCyan rounded cursor-pointer transition-colors"
          >
            Simulate
          </button>
          <button 
            onClick={() => addAiMessage("Analyzing trajectories...", "info")}
            className="flex-1 py-1 text-[9px] font-semibold font-orbitron uppercase bg-slate-900 border border-slate-850 hover:bg-slate-800 text-slate-350 rounded cursor-pointer transition-colors"
          >
            Analyze
          </button>
          <button 
            onClick={() => addAiMessage("Plotting evasive maneuver track...", "info")}
            className="flex-1 py-1 text-[9px] font-semibold font-orbitron uppercase bg-slate-900 border border-slate-850 hover:bg-slate-800 text-slate-350 rounded cursor-pointer transition-colors"
          >
            Trajectory
          </button>
        </div>
      </div>

      {/* Terminal logs list */}
      <div className="flex-1 overflow-y-auto my-3 space-y-2 pr-1 scrollbar-thin select-text">
        <AnimatePresence>
          {aiMessages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              className={`p-2 rounded-md border-l border-slate-800/80 text-[10px] font-mono leading-relaxed ${
                msg.type === 'warning' ? 'bg-amber-950/15 border-l-amber-500 text-amber-350' :
                msg.type === 'action' ? 'bg-rose-950/15 border-l-rose-500 text-rose-350' :
                'bg-slate-900/20 border-l-neonCyan text-slate-400'
              }`}
            >
              <Terminal size={9} className="inline mr-1.5 text-slate-500" />
              <TypewriterText text={msg.text} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <form onSubmit={handleSubmit} className="relative mt-auto shrink-0 select-text">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Issue voice or terminal command..."
          className="w-full bg-slate-900/60 border border-slate-800 rounded p-2 pl-7.5 text-xs text-neonCyan focus:outline-none focus:border-slate-700 font-mono placeholder:text-slate-600"
        />
        <Compass size={12} className="absolute left-2.5 top-2.5 text-slate-500" />
      </form>
    </div>
  );
};
