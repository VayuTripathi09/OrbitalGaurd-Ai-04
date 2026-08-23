import { useState, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Trail } from '@react-three/drei';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Focus, Sliders, Activity, Zap, Moon } from 'lucide-react';

const EarthSandbox = () => {
  return (
    <mesh>
      {/* Sleek, clean coordinate grid earth shell */}
      <sphereGeometry args={[2, 28, 28]} />
      <meshStandardMaterial color="#475569" wireframe={true} transparent opacity={0.15} />
      <mesh>
        <sphereGeometry args={[1.96, 32, 32]} />
        <meshStandardMaterial color="#080c16" roughness={0.9} metalness={0.1} />
      </mesh>
    </mesh>
  );
};

const SatelliteSandbox = ({ drag, radiation, j2, multibody, onAltitudeUpdate }: any) => {
  const meshRef = useRef<any>(null);
  
  // Physics State
  const state = useRef({
    radius: 4.0,
    angle: 0,
    inclination: 0.5,
    speed: 0.02
  });

  useFrame(() => {
    if (!meshRef.current) return;
    
    // Apply Physics
    if (drag > 0) {
      state.current.radius -= (drag / 100) * 0.005;
      if (state.current.radius < 2.05) state.current.radius = 2.05; 
    }

    if (radiation > 0) {
      state.current.inclination += (Math.sin(state.current.angle) * (radiation / 100)) * 0.006;
    }
    
    if (j2 > 0) {
      state.current.speed = 0.02 + (j2 / 10) * 0.01;
    }

    if (multibody) {
      state.current.radius += Math.sin(state.current.angle * 2) * 0.04; 
    }

    state.current.angle += state.current.speed;
    
    const x = Math.cos(state.current.angle) * state.current.radius;
    const z = Math.sin(state.current.angle) * state.current.radius;
    const y = Math.sin(state.current.angle) * state.current.radius * Math.sin(state.current.inclination);

    meshRef.current.position.set(x, y, z);
    onAltitudeUpdate(state.current.radius);
  });

  return (
    <Trail width={1.2} color="#0ea5e9" length={80} decay={1.8} target={meshRef}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshBasicMaterial color="#0ea5e9" />
      </mesh>
    </Trail>
  );
};

export const OrbitalSimulation = () => {
  const [drag, setDrag] = useState(0);
  const [radiation, setRadiation] = useState(0);
  const [j2, setJ2] = useState(1);
  const [multibody, setMultibody] = useState(false);
  
  const [altitudeData, setAltitudeData] = useState<any[]>(Array.from({ length: 20 }, (_, i) => ({ time: i, alt: 800 })));
  const altRef = useRef(800);

  const handleAltitudeUpdate = (radius: number) => {
    // 2.0 earth radius = 0km, 4.0 = 800km
    const km = ((radius - 2.0) * 400);
    altRef.current = km;
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setAltitudeData(prev => {
        const newData = [...prev.slice(1)];
        newData.push({
          time: newData[newData.length - 1].time + 1,
          alt: Math.max(0, altRef.current)
        });
        return newData;
      });
    }, 500);
    return () => clearInterval(interval);
  }, []);

  const resetSim = () => {
    setDrag(0);
    setRadiation(0);
    setJ2(1);
    setMultibody(false);
  };

  const isDecaying = drag > 50 && altRef.current < 200;

  return (
    <div className="h-full w-full flex flex-col gap-5 p-2 overflow-y-auto scrollbar-thin select-none">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/60 pb-3.5 shrink-0">
        <div className="flex items-center gap-3.5">
          <Focus size={28} className="text-neonCyan animate-pulse" />
          <div>
            <h1 className="text-xl font-orbitron font-bold text-slate-100">
              Orbital Simulation Sandbox
            </h1>
            <p className="text-slate-400 font-mono text-[10px]">CUSTOM PHYSICS DECAY & PERTURBATION RUNTIME</p>
          </div>
        </div>
        <button 
          onClick={resetSim} 
          className="border border-slate-700 bg-slate-900/30 text-slate-300 hover:text-white hover:bg-slate-850 px-3.5 py-1.5 font-orbitron text-xs font-semibold rounded cursor-pointer transition-colors"
        >
          Reset Parameters
        </button>
      </div>

      <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-5 min-h-[600px] pb-20">
        
        {/* Left Col: Physics Controls */}
        <div className="xl:col-span-4 flex flex-col gap-5">
          <div className="glass-panel flex-1 border border-slate-800">
            <h2 className="text-xs font-orbitron font-semibold text-slate-200 mb-5 flex items-center gap-1.5 border-b border-slate-850 pb-2">
              <Sliders size={14} className="text-neonCyan" />
              Environmental Variables
            </h2>
            
            <div className="flex flex-col gap-6.5 mt-2 select-text">
              {/* Drag */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between font-mono text-xs text-slate-350 leading-none">
                  <span>Atmospheric Drag</span>
                  <span className={drag > 50 ? 'text-rose-400 font-bold' : 'text-neonCyan font-bold'}>{drag}%</span>
                </div>
                <input 
                  type="range" min="0" max="100" value={drag} 
                  onChange={(e) => setDrag(Number(e.target.value))}
                  className="w-full accent-neonCyan h-1 cursor-pointer bg-slate-850 rounded"
                />
                <p className="text-[9px] text-slate-500 leading-normal">Increases thermospheric drag torque, driving rapid orbital decay.</p>
              </div>

              {/* Radiation */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between font-mono text-xs text-slate-350 leading-none">
                  <span>Solar Radiation Pressure</span>
                  <span className="text-neonAmber font-bold">{radiation}%</span>
                </div>
                <input 
                  type="range" min="0" max="100" value={radiation} 
                  onChange={(e) => setRadiation(Number(e.target.value))}
                  className="w-full accent-neonAmber h-1 cursor-pointer bg-slate-850 rounded"
                />
                <p className="text-[9px] text-slate-500 leading-normal">Simulates photon pressure shifts on satellite surface area.</p>
              </div>

              {/* J2 Gravity */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between font-mono text-xs text-slate-350 leading-none">
                  <span>Earth J2 Bulge Multiplier</span>
                  <span className="text-slate-100 font-bold">{j2}x</span>
                </div>
                <input 
                  type="range" min="0" max="10" step="0.1" value={j2} 
                  onChange={(e) => setJ2(Number(e.target.value))}
                  className="w-full accent-slate-400 h-1 cursor-pointer bg-slate-850 rounded"
                />
                <p className="text-[9px] text-slate-500 leading-normal">Compensates gravity fields for non-spherical oblate Earth shapes.</p>
              </div>

              {/* Multi-body */}
              <div className="border border-slate-850 p-3 rounded bg-slate-950/20 flex justify-between items-center mt-2 select-none">
                <div className="flex flex-col gap-0.5">
                  <div className="font-orbitron font-semibold text-slate-200 text-xs flex items-center gap-1.5">
                    <Moon size={12} className="text-slate-500" />
                    Third-Body Gravities
                  </div>
                  <div className="text-[9px] text-slate-500 leading-tight">Apply Lunar and Solar gravitational wells.</div>
                </div>
                <button 
                  onClick={() => setMultibody(!multibody)}
                  className={`px-3 py-1 font-orbitron text-[10px] font-semibold border rounded transition-all cursor-pointer ${
                    multibody 
                      ? 'bg-slate-800 border-slate-700 text-neonCyan' 
                      : 'border-slate-850 hover:border-slate-800 text-slate-500'
                  }`}
                >
                  {multibody ? 'ENABLED' : 'DISABLED'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Sandbox & Telemetry */}
        <div className="xl:col-span-8 flex flex-col gap-5">
          
          {/* 3D Sandbox */}
          <div className="glass-panel h-[430px] p-0 overflow-hidden relative border border-slate-800">
            <div className="absolute top-4 left-4 z-10 font-orbitron font-semibold text-xs text-slate-250 flex items-center gap-1.5">
              <Zap size={14} className="text-neonCyan animate-pulse" />
              REAL-TIME ORBITAL PROPAGATION RUNTIME
            </div>
            {isDecaying && (
              <div className="absolute bottom-4 right-4 z-10 text-rose-500 font-mono font-bold text-[9px] tracking-wider animate-pulse uppercase">
                ALERT: CRITICAL ALTITUDE DECAY PLOTTED
              </div>
            )}
            <Canvas camera={{ position: [0, 4.5, 7.5], fov: 45 }}>
              <ambientLight intensity={0.22} />
              <pointLight position={[10, 10, 10]} intensity={1.5} color="#ffffff" />
              <pointLight position={[-10, -10, -5]} intensity={0.4} color="#0ea5e9" />
              <Stars radius={100} depth={50} count={2000} factor={3} saturation={0} fade />
              
              <EarthSandbox />
              
              <SatelliteSandbox 
                key={drag === 0 && radiation === 0 && j2 === 1 && !multibody ? 'reset' : 'sim'} 
                drag={drag} 
                radiation={radiation} 
                j2={j2} 
                multibody={multibody} 
                onAltitudeUpdate={handleAltitudeUpdate} 
              />
              <OrbitControls enablePan={false} maxDistance={12} minDistance={3} autoRotate={!isDecaying} autoRotateSpeed={0.2} />
            </Canvas>
          </div>

          {/* Telemetry Chart */}
          <div className="glass-panel h-[200px] relative border border-slate-800">
            <h2 className="text-xs font-orbitron font-semibold text-slate-200 mb-2 flex items-center gap-1.5">
              <Activity size={14} className={isDecaying ? 'text-rose-500 animate-pulse' : 'text-neonCyan'} />
              Satellite Altitude Telemetry Log (Real-time)
            </h2>
            <div className="absolute top-10 left-4 right-4 bottom-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={altitudeData} margin={{ top: 5, right: 0, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAlt" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={isDecaying ? '#ef4444' : '#0ea5e9'} stopOpacity={0.15}/>
                      <stop offset="95%" stopColor={isDecaying ? '#ef4444' : '#0ea5e9'} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" vertical={false} />
                  <XAxis dataKey="time" hide />
                  <YAxis domain={[0, 950]} stroke="rgba(255,255,255,0.3)" fontSize={9} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f1422', border: `1px solid #1c2333`, borderRadius: '4px' }}
                    itemStyle={{ color: isDecaying ? '#ef4444' : '#0ea5e9', fontFamily: 'IBM Plex Mono', fontSize: '10px' }}
                    labelStyle={{ display: 'none' }}
                  />
                  <Area type="monotone" dataKey="alt" stroke={isDecaying ? '#ef4444' : '#0ea5e9'} strokeWidth={1.2} fillOpacity={1} fill="url(#colorAlt)" isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
