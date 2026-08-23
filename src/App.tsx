import { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Globe3D } from './components/Globe3D';
import { TelemetryPanel } from './components/TelemetryPanel';
import { CollisionAlerts } from './components/CollisionAlerts';
import { StatsDashboard } from './components/StatsDashboard';
import { AICopilot } from './components/AICopilot';
import { Sidebar } from './components/Sidebar';
import { TimelineScrubber } from './components/TimelineScrubber';
import { MediaCenter } from './pages/MediaCenter';
import { DebrisDetection } from './pages/DebrisDetection';
import { CollisionPrediction } from './pages/CollisionPrediction';
import { OrbitalSimulation } from './pages/OrbitalSimulation';
import { PropulsionResearch } from './pages/PropulsionResearch';
import { Analytics } from './pages/Analytics';
import { Settings } from './pages/Settings';
import { useOrbitalStore } from './store/store';
import { Compass, Clock, Database } from 'lucide-react';

const Dashboard = () => (
  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 z-10 w-full min-h-[850px] pb-10">
    {/* Left Column: Telemetry & Stats */}
    <div className="lg:col-span-3 flex flex-col gap-4">
      <div className="h-[410px]"><TelemetryPanel /></div>
      <div className="h-[410px]"><StatsDashboard /></div>
    </div>

    {/* Center Column: 3D Globe Visualization */}
    <div className="lg:col-span-6 h-[836px] relative rounded-lg overflow-hidden glass-panel p-0 border border-slate-800">
      <Globe3D />
      {/* Overlay HUD elements */}
      <div className="absolute top-4 right-4 pointer-events-none text-[10px] font-mono text-slate-400 text-right z-10 bg-slate-950/80 p-2.5 rounded border border-slate-850 backdrop-blur-md">
        <div>PROPAGATION MODEL: SGP4</div>
        <div>ORBITAL REFRESH: NOMINAL</div>
        <div>TIME SYNC: GPS/UTC</div>
      </div>
      <TimelineScrubber />
    </div>

    {/* Right Column: AI & Alerts */}
    <div className="lg:col-span-3 flex flex-col gap-4">
      <div className="h-[410px]"><CollisionAlerts /></div>
      <div className="h-[410px]"><AICopilot /></div>
    </div>
  </div>
);

function App() {
  const [time, setTime] = useState(new Date().toUTCString());
  const fetchTleGroup = useOrbitalStore(state => state.fetchTleGroup);
  const loadSpaceWeather = useOrbitalStore(state => state.loadSpaceWeather);
  const tleStatus = useOrbitalStore(state => state.tleConnectionStatus);
  const weatherStatus = useOrbitalStore(state => state.weatherConnectionStatus);

  useEffect(() => {
    fetchTleGroup('stations');
    loadSpaceWeather();
  }, [fetchTleGroup, loadSpaceWeather]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toUTCString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="h-screen w-screen flex relative overflow-hidden bg-bgDark">
      <Sidebar />

      <div className="flex-1 flex flex-col pl-16">
        {/* Header */}
        <header className="flex justify-between items-center border-b border-slate-850 pb-3 pt-3.5 px-6 shadow-sm z-10 bg-[#090f1d]/60 backdrop-blur-md">
          <div className="flex flex-col">
            <h1 className="text-slate-100 text-lg font-bold flex items-center gap-2.5 font-orbitron tracking-tight">
              <Compass size={20} className="text-neonCyan" />
              ORBITAL GUARD AI
              <span className="text-[9px] text-slate-500 font-mono font-normal bg-slate-850 border border-slate-800 px-1.5 py-0.5 rounded ml-1">v3.0</span>
            </h1>
            <p className="text-[10px] text-slate-450 font-sans tracking-wide">
              Space Situational Awareness & Collision Prevention
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Sync metrics */}
            <div className="hidden md:flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 bg-slate-900/50 border border-slate-850 px-2.5 py-1 rounded">
                <Database size={11} className="text-slate-500" />
                TLE: <span className={tleStatus === 'connected' || tleStatus === 'fallback' ? 'text-emerald-450 font-semibold' : 'text-rose-450 font-semibold'}>{tleStatus.toUpperCase()}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 bg-slate-900/50 border border-slate-850 px-2.5 py-1 rounded">
                <Database size={11} className="text-slate-500" />
                WEATHER: <span className={weatherStatus === 'connected' || weatherStatus === 'fallback' ? 'text-emerald-450 font-semibold' : 'text-rose-450 font-semibold'}>{weatherStatus.toUpperCase()}</span>
              </div>
            </div>

            {/* Current clock */}
            <div className="flex items-center gap-2 text-xs font-mono text-slate-350 bg-slate-900/80 border border-slate-850 px-3 py-1.5 rounded">
              <Clock size={13} className="text-slate-500" />
              {time}
            </div>

            {/* Status indicator badge */}
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-1.5 rounded flex items-center gap-1.5 text-xs font-semibold font-orbitron">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              OPERATIONAL
            </div>
          </div>
        </header>
        
        {/* Main Content Area */}
        <main className="flex-1 min-h-0 relative p-4 overflow-y-auto scrollbar-thin scroll-smooth">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/debris" element={<DebrisDetection />} />
            <Route path="/collision" element={<CollisionPrediction />} />
            <Route path="/simulation" element={<OrbitalSimulation />} />
            <Route path="/propulsion" element={<PropulsionResearch />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/media" element={<MediaCenter />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
