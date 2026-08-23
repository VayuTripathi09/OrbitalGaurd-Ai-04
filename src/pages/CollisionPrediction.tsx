import { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Line } from '@react-three/drei';
import * as THREE from 'three';
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ShieldAlert, Cpu, AlertOctagon, Rocket, Zap } from 'lucide-react';

const AvoidanceSimulation = ({ executing }: { executing: boolean }) => {
  const satRef = useRef<THREE.Mesh>(null);
  const debrisRef = useRef<THREE.Mesh>(null);
  const exhaustRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() % 6; // 6-second loop
    
    // Reset positions
    if (satRef.current) {
      satRef.current.position.set(-3 + t, 0, 0); // Moving right
      
      // Maneuver Logic
      if (executing && t > 2 && t < 4) {
        // Delta-V burn: Shift Z to dodge
        satRef.current.position.z = THREE.MathUtils.lerp(satRef.current.position.z, 1.2, 0.08);
      } else if (t < 2) {
        satRef.current.position.z = 0;
      }
    }
    
    if (debrisRef.current) {
      debrisRef.current.position.set(3 - t, 0, 0); // Moving left
    }

    if (exhaustRef.current) {
      exhaustRef.current.visible = executing && t > 2 && t < 3.5;
      exhaustRef.current.scale.setScalar(Math.random() * 0.4 + 0.6);
    }
  });

  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[5, 5, 5]} intensity={1.5} color="#ffffff" />
      <pointLight position={[-5, -5, -2]} intensity={0.4} color="#0ea5e9" />
      
      {/* Target Satellite - Realistic metallic finish */}
      <mesh ref={satRef}>
        <sphereGeometry args={[0.18, 24, 24]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.3} metalness={0.8} />
        {/* Professional Blue Thruster Exhaust */}
        <mesh ref={exhaustRef} position={[0, 0, -0.28]}>
          <coneGeometry args={[0.08, 0.35, 12]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.65} />
        </mesh>
      </mesh>

      {/* Incoming Debris - Shaded asteroid-like stone */}
      <mesh ref={debrisRef}>
        <dodecahedronGeometry args={[0.14, 0]} />
        <meshStandardMaterial color="#64748b" roughness={0.9} metalness={0.05} />
      </mesh>

      {/* Flight Paths */}
      <Line points={[[-5, 0, 0], [5, 0, 0]]} color="#ef4444" transparent opacity={0.15} dashed dashSize={0.2} dashScale={1.5} />
      <Line points={[[-5, 0, 1.2], [0, 0, 1.2], [0, 0, 0]]} color="#0ea5e9" transparent opacity={0.2} dashed dashSize={0.2} dashScale={1.5} />
      
      <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI/2} />
    </>
  );
};

export const CollisionPrediction = () => {
  const [executing, setExecuting] = useState(false);

  const probData = [
    { name: 'Impact Probability', value: 98.4, color: '#ef4444' }, // Red
    { name: 'Safe Margin', value: 1.6, color: '#1e293b' }         // Dark Slate
  ];

  const handleManeuver = () => {
    setExecuting(true);
    setTimeout(() => setExecuting(false), 6000);
  };

  return (
    <div className="h-full w-full flex flex-col gap-5 p-2 overflow-y-auto scrollbar-thin select-none">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/60 pb-3.5 shrink-0">
        <div className="flex items-center gap-3.5">
          <AlertOctagon size={28} className="text-rose-500 animate-pulse" />
          <div>
            <h1 className="text-xl font-orbitron font-bold text-slate-100">
              Collision Prediction Engine
            </h1>
            <p className="text-rose-500/80 font-mono text-[10px]">IMMINENT CONJUNCTION IDENTIFIED: Iridium NEXT vs DEB-8422A</p>
          </div>
        </div>
        <div className="font-mono text-xl font-bold text-rose-500 bg-rose-950/20 border border-rose-900/40 px-3 py-1 rounded">
          T-00:01:45
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 min-h-[600px] pb-20">
        
        {/* Left Col: Probability & Radar */}
        <div className="xl:col-span-4 flex flex-col gap-5">
          <div className="glass-panel flex flex-col items-center justify-center relative border border-slate-800">
            <h2 className="text-xs font-orbitron font-semibold text-slate-200 w-full text-left mb-2 flex items-center gap-1.5">
              <Cpu size={14} className="text-neonCyan" />
              AI Impact Probability Analysis
            </h2>
            <div className="w-full h-[230px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={probData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={85}
                    startAngle={180}
                    endAngle={0}
                    dataKey="value"
                    stroke="none"
                  >
                    {probData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center mt-6">
                <span className="text-4xl font-mono text-rose-500 font-bold">
                  98.4%
                </span>
                <span className="text-[9px] font-mono text-slate-500 mt-1 uppercase">Confidence level</span>
              </div>
            </div>
            <div className="w-full grid grid-cols-2 gap-4 mt-2 border-t border-slate-850 pt-3 text-xs font-mono select-text">
              <div>
                <div className="text-slate-550 text-[9px] uppercase font-bold">Miss Distance</div>
                <div className="text-rose-450 font-bold text-base mt-0.5">12.4 m</div>
              </div>
              <div>
                <div className="text-slate-550 text-[9px] uppercase font-bold">Relative Velocity</div>
                <div className="text-slate-200 font-bold text-base mt-0.5">14.2 km/s</div>
              </div>
            </div>
          </div>

          {/* Automated Warnings Feed */}
          <div className="glass-panel flex-1 border border-slate-800 select-text">
            <h2 className="text-xs font-orbitron font-semibold text-slate-200 mb-3 flex items-center gap-1.5">
              <ShieldAlert size={14} className="text-neonAmber" />
              Emergency Console Log
            </h2>
            <div className="flex flex-col gap-2 font-mono text-[10px] leading-relaxed">
              <div className="p-2 bg-rose-950/15 border-l border-rose-500 text-rose-350 rounded-r">
                [CRITICAL] Trajectory intersection verified at LAT 45.20, LON -12.40.
              </div>
              <div className="p-2 bg-amber-950/15 border-l border-amber-500 text-amber-350 rounded-r">
                [WARNING] Target debris object (DEB-8422A) displays chaotic spin rate.
              </div>
              <div className="p-2 bg-slate-900/50 border-l border-neonCyan text-slate-400 rounded-r">
                [SYSTEM] AI plotting optimal evasion burns... 3 options generated.
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Maneuvers & Simulation */}
        <div className="xl:col-span-8 flex flex-col gap-5">
          
          {/* 3D Avoidance Simulation */}
          <div className="glass-panel h-[380px] p-0 overflow-hidden relative border border-slate-800">
            <div className="absolute top-4 left-4 z-10 font-orbitron font-semibold text-xs text-slate-250 flex items-center gap-1.5">
              <Rocket size={14} className="text-neonCyan animate-pulse" />
              EMERGENCY AVOIDANCE PATH SIMULATION
            </div>
            <div className="absolute bottom-4 right-4 z-10 flex items-center gap-2">
               {executing && <span className="text-neonAmber font-mono text-[9px] tracking-wider animate-pulse uppercase">THRUST INJECT ACTIVE...</span>}
            </div>
            <Canvas camera={{ position: [0, 2.5, 4.5], fov: 48 }}>
              <AvoidanceSimulation executing={executing} />
            </Canvas>
          </div>

          {/* Maneuver Suggestions */}
          <div className="glass-panel border border-slate-800">
            <h2 className="text-xs font-orbitron font-semibold text-slate-200 mb-3 flex items-center gap-1.5">
              <Zap size={14} className="text-neonCyan" />
              Automated Collision Evasion Burns
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Option A */}
              <div className="border border-slate-800 hover:border-slate-700 bg-slate-900/20 p-4 rounded-md transition-all">
                <div className="flex justify-between items-start mb-2">
                  <div className="font-orbitron font-bold text-xs text-neonCyan">OPTION A: PROGRADE ENGINE BURN</div>
                  <div className="text-[8px] font-bold bg-neonCyan/15 text-neonCyan px-1.5 py-0.5 rounded border border-neonCyan/20">RECOMMENDED</div>
                </div>
                <div className="font-mono text-[10px] text-slate-400 mb-4 leading-normal select-text">
                  ΔV REQUIREMENT: +1.2 m/s<br/>
                  EST. FUEL MASS COST: 4.2 kg<br/>
                  POST-BURN MISS RADIUS: 1.4 km
                </div>
                <button 
                  onClick={handleManeuver}
                  disabled={executing}
                  className="w-full bg-slate-800 hover:bg-slate-750 text-neonCyan border border-slate-700 py-1.5 rounded font-orbitron text-xs font-semibold uppercase hover:text-white cursor-pointer disabled:opacity-50 transition-colors"
                >
                  {executing ? 'BURNING...' : 'EXECUTE EVASION'}
                </button>
              </div>

              {/* Option B */}
              <div className="border border-slate-850 hover:border-slate-800 bg-slate-950/10 p-4 rounded-md transition-all opacity-80">
                <div className="flex justify-between items-start mb-2">
                  <div className="font-orbitron font-bold text-xs text-slate-400">OPTION B: LATERAL YAW EVASION</div>
                </div>
                <div className="font-mono text-[10px] text-slate-450 mb-4 leading-normal select-text">
                  ΔV REQUIREMENT: 2.8 m/s<br/>
                  EST. FUEL MASS COST: 8.5 kg<br/>
                  POST-BURN MISS RADIUS: 0.8 km
                </div>
                <button className="w-full border border-slate-800 hover:bg-slate-900 text-slate-400 py-1.5 rounded font-orbitron text-xs font-semibold uppercase transition-colors cursor-pointer">
                  SIMULATE VECTOR
                </button>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
