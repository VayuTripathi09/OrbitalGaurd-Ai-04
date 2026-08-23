import { useState } from 'react';
import { Settings as SettingsIcon, Sliders, Shield, User, Save, RefreshCw } from 'lucide-react';
import { useOrbitalStore } from '../store/store';

export const Settings = () => {
  const { customTleUrlTemplate, customWeatherUrl, setCustomUrls } = useOrbOrbitalStore();
  const [tleUrl, setTleUrl] = useState(customTleUrlTemplate);
  const [weatherUrl, setWeatherUrl] = useState(customWeatherUrl);
  const [safetyThreshold, setSafetyThreshold] = useState('10e-4');
  const [refreshInterval, setRefreshInterval] = useState('30');
  const [gravityModel, setGravityModel] = useState('J2');

  function useOrbOrbitalStore() {
    return useOrbitalStore();
  }

  const handleSaveDataSources = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomUrls(tleUrl, weatherUrl);
  };

  return (
    <div className="h-full w-full p-2 flex flex-col gap-6 overflow-y-auto scrollbar-thin">
      {/* Header */}
      <div className="flex items-center gap-4 border-b border-slate-800/60 pb-4 shrink-0">
        <SettingsIcon size={32} className="text-neonCyan" />
        <div>
          <h1 className="text-2xl font-orbitron text-white">SYSTEM SETTINGS & CONFLICT CONFIG</h1>
          <p className="text-slate-400 font-mono text-xs">CONFIGURE TELEMETRY SOURCES, CONJUNCTION LAWS, AND USER PARAMS</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-20">
        {/* Form elements */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Data streams settings */}
          <div className="glass-panel">
            <h2 className="text-sm font-orbitron text-slate-200 mb-4 flex items-center gap-2">
              <RefreshCw size={16} className="text-neonCyan" />
              API Data Streams Ingestion
            </h2>
            <form onSubmit={handleSaveDataSources} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-mono text-slate-400 uppercase">TLE Catalog URL Template</label>
                <input 
                  type="text"
                  value={tleUrl}
                  onChange={(e) => setTleUrl(e.target.value)}
                  placeholder="CelesTrak default endpoint"
                  className="w-full bg-slate-900/60 border border-slate-800 rounded px-3 py-2 text-xs font-mono text-neonCyan focus:border-neonCyan outline-none"
                />
                <span className="text-[10px] text-slate-500">Includes <code>{'{group}'}</code> path parameter for constellation filter.</span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-mono text-slate-400 uppercase">NOAA Space Weather Endpoint</label>
                <input 
                  type="text"
                  value={weatherUrl}
                  onChange={(e) => setWeatherUrl(e.target.value)}
                  placeholder="NOAA planetary k-index endpoint"
                  className="w-full bg-slate-900/60 border border-slate-800 rounded px-3 py-2 text-xs font-mono text-neonCyan focus:border-neonCyan outline-none"
                />
                <span className="text-[10px] text-slate-500">Used to dynamically recalculate atmospheric drag for LEO satellites.</span>
              </div>

              <button 
                type="submit" 
                className="mt-2 self-start btn-action flex items-center gap-1.5 font-bold"
              >
                <Save size={14} />
                Save API Streams
              </button>
            </form>
          </div>

          {/* Conjunction criteria */}
          <div className="glass-panel">
            <h2 className="text-sm font-orbitron text-slate-200 mb-4 flex items-center gap-2">
              <Shield size={16} className="text-neonRed" />
              Collision Thresholds & Safety Criteria
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-mono text-slate-450 uppercase">Critical Threat Probability</label>
                <select 
                  value={safetyThreshold} 
                  onChange={(e) => setSafetyThreshold(e.target.value)}
                  className="bg-slate-900/60 border border-slate-800 rounded px-3 py-2 text-xs font-mono text-slate-300 outline-none"
                >
                  <option value="10e-3">10⁻³ (High Risk)</option>
                  <option value="10e-4">10⁻⁴ (Standard SSA)</option>
                  <option value="10e-5">10⁻⁵ (Precise Operations)</option>
                  <option value="10e-6">10⁻⁶ (Extreme Safety)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-mono text-slate-450 uppercase">Sensor Poll Interval</label>
                <select 
                  value={refreshInterval} 
                  onChange={(e) => setRefreshInterval(e.target.value)}
                  className="bg-slate-900/60 border border-slate-800 rounded px-3 py-2 text-xs font-mono text-slate-300 outline-none"
                >
                  <option value="10">10 Seconds (Debug)</option>
                  <option value="30">30 Seconds (Default)</option>
                  <option value="60">60 Seconds</option>
                  <option value="300">5 Minutes</option>
                </select>
              </div>
            </div>
          </div>

          {/* Physics variables */}
          <div className="glass-panel">
            <h2 className="text-sm font-orbitron text-slate-200 mb-4 flex items-center gap-2">
              <Sliders size={16} className="text-neonAmber" />
              Orbit Propagation Parameters
            </h2>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-mono text-slate-450 uppercase">Geopotential Gravity Model</label>
                <div className="flex gap-4 mt-1">
                  {['SGP4', 'J2 Anomaly', 'J4 Anomaly', 'High-Precision (HPOP)'].map(model => (
                    <label key={model} className="flex items-center gap-2 text-xs font-mono text-slate-300 cursor-pointer">
                      <input 
                        type="radio" 
                        name="gravity"
                        value={model}
                        checked={gravityModel === model || (model === 'SGP4' && gravityModel === 'J2')}
                        onChange={() => setGravityModel(model)}
                        className="accent-neonCyan"
                      />
                      {model}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* User operator panel */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="glass-panel">
            <h2 className="text-sm font-orbitron text-slate-200 mb-4 flex items-center gap-2">
              <User size={16} className="text-neonCyan" />
              Operator Security Details
            </h2>
            <div className="flex flex-col items-center gap-4 py-4">
              <div className="w-16 h-16 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xl font-bold text-neonCyan font-mono">
                VT
              </div>
              <div className="text-center">
                <div className="font-orbitron font-semibold text-slate-200 text-sm">Vayu Tripathi</div>
                <div className="text-[10px] text-slate-500 font-mono mt-1">OPERATOR ROLE: CONSOLE_OP</div>
                <div className="text-[9px] text-slate-600 font-mono mt-0.5">SSA PERMIT: VALID_SSA_2026</div>
              </div>
            </div>
            <div className="border-t border-slate-800/80 pt-4 text-xs font-mono text-slate-500 space-y-1.5">
              <div className="flex justify-between"><span>SECURITY clearance:</span> <span className="text-slate-300">LEVEL_4</span></div>
              <div className="flex justify-between"><span>TERMINAL ID:</span> <span className="text-slate-300">MC-LEO-88</span></div>
              <div className="flex justify-between"><span>SESSION STATUS:</span> <span className="text-emerald-400">ACTIVE</span></div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
