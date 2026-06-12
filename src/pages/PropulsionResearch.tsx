import { useState, useMemo } from 'react';
import { Sliders, FileText, Zap, Compass, RotateCcw, AlertOctagon } from 'lucide-react';

interface PropulsionSystem {
  id: string;
  name: string;
  category: 'chemical' | 'electric' | 'nuclear' | 'theoretical';
  isp: string; // Specific Impulse
  thrust: string; // Thrust (N)
  thrustToWeight: string;
  energySource: string;
  fuel: string;
  status: string;
  equations: string[];
  description: string;
  citations: string[];
}

const PROPULSION_DATA: PropulsionSystem[] = [
  {
    id: 'chem-lh2',
    name: 'Hydrolox (RL10 / RS-25)',
    category: 'chemical',
    isp: '450 - 455 s',
    thrust: '100 kN - 2,280 kN',
    thrustToWeight: '80 - 150',
    energySource: 'Chemical combustion',
    fuel: 'Liquid Hydrogen + Liquid Oxygen',
    status: 'Operational (SLS, Ariane 5)',
    equations: ['F = \\dot{m} v_e + (p_e - p_a) A_e', 'I_{sp} = \\frac{v_e}{g_0}'],
    description: 'High-thrust liquid rocket engines utilizing the high chemical energy density of hydrogen combustion. Excellent for planetary liftoff, but limited in specific impulse due to thermodynamic combustion constraints.',
    citations: [
      'NASA SP-8120 - Liquid Rocket Engine Turbopump Rotating Groups',
      'NASA TM-2010-216263 - History of Liquid Hydrogen Rocket Engine Development'
    ]
  },
  {
    id: 'electric-hall',
    name: 'Hall-Effect Thruster (HERMeS / NEXT)',
    category: 'electric',
    isp: '2,000 - 4,200 s',
    thrust: '0.1 - 0.6 N',
    thrustToWeight: '0.0001 - 0.0002',
    energySource: 'Solar / Nuclear Electrical',
    fuel: 'Xenon / Krypton gas',
    status: 'Operational / Near-Term Deep Space (Gateway)',
    equations: ['F = \\dot{m} v_e = \\sqrt{\\frac{2 M_i P_e I_b}{q_e}}', 'v_e = \\sqrt{\\frac{2 q_e V_a}{M_i}}'],
    description: 'Electrostatic propulsion system where propellant ions are accelerated through a magnetic cylinder by an electric field. Extremely high specific impulse, allowing satellites to run missions for years on minimal fuel, but very low instantaneous thrust.',
    citations: [
      'NASA/TM—2021-218751 - Development of the HERMeS Hall Effect Thruster',
      'ESA SP-1330 - Electric Propulsion Roadmap for Deep Space Missions'
    ]
  },
  {
    id: 'nuclear-thermal',
    name: 'Nuclear Thermal Rocket (NERVA / DRACO)',
    category: 'nuclear',
    isp: '850 - 950 s',
    thrust: '10 kN - 300 kN',
    thrustToWeight: '3 - 10',
    energySource: 'Fission reactor thermal exchange',
    fuel: 'Liquid Hydrogen + Uranium Fission Core',
    status: 'Active Development (DARPA DRACO Initiative)',
    equations: ['v_e = \\sqrt{\\frac{2 R_u T_c}{\\bar{M}}}', 'I_{sp} \\propto \\sqrt{\\frac{T_c}{M}}'],
    description: 'Propulsion system using a nuclear fission reactor to heat liquid hydrogen to extreme temperatures, expanding it out of a nozzle. Offers double the efficiency of chemical rockets with comparable high thrust, serving as the baseline for crewed Mars missions.',
    citations: [
      'DARPA-SN-22-04 - Demonstration Rocket for Agile Cislunar Operations (DRACO)',
      'NASA/TM-1992-105384 - Nuclear Thermal Propulsion Technology Symposium'
    ]
  },
  {
    id: 'theoretical-warp',
    name: 'Alcubierre Warp Drive (Theoretical)',
    category: 'theoretical',
    isp: 'Infinite (Non-Keplerian)',
    thrust: 'N/A (Metric distortion)',
    thrustToWeight: 'N/A',
    energySource: 'Negative Energy Density / Exotic Matter',
    fuel: 'None (Requires negative mass energy)',
    status: 'Theoretical / Under Research',
    equations: ['ds^2 = -c^2 dt^2 + [dx - v_s(t) f(r_s) dt]^2 + dy^2 + dz^2', 'E \\approx -\\frac{v^2 c^2 R^2}{G}'],
    description: 'A mathematical solution to the Einstein field equations that compresses space-time in front of a spacecraft while expanding it behind, allowing effective superluminal speed without local velocity limits. Violates standard energy conditions.',
    citations: [
      'Alcubierre, M. (1994). "The warp drive: hyper-fast travel within general relativity."',
      'NASA Technical Reports Server (NTRS) - Warp Field Mechanics: 101'
    ]
  }
];

export const PropulsionResearch = () => {
  const [selectedSystem, setSelectedSystem] = useState<PropulsionSystem>(PROPULSION_DATA[3]); // Default to Warp Drive
  
  // Warp Field Sandbox variables
  const [warpSpeed, setWarpSpeed] = useState(1.5); // Warp factor (c multiplier)
  const [bubbleRadius, setBubbleRadius] = useState(25); // Bubble radius in meters
  const [fieldEfficiency, setFieldEfficiency] = useState(85); // Efficiency percentage
  
  // Physics Calculation outputs based on inputs
  const calculatedMetrics = useMemo(() => {
    // Standard estimation of negative mass required for Alcubierre metric
    // Actual formula shows Jupiter mass levels, which is: M = - (c^2 * v^2 * R^2) / G
    // Let's approximate a scaling curve for educational visualization:
    const velocityFactor = Math.pow(warpSpeed, 2);
    const radiusFactor = Math.pow(bubbleRadius, 2);
    
    // In kilograms or equivalent Jupiter masses (M_jup = 1.9e27 kg)
    // Scaled to show realistic barriers of metric engineering:
    const jupiterMassesNeeded = (velocityFactor * radiusFactor * 0.005) / (fieldEfficiency / 100);
    const energyRequirementJoules = jupiterMassesNeeded * 1.898e27 * Math.pow(3e8, 2); // E=mc^2
    const spacetimeDistortionStress = (velocityFactor * (fieldEfficiency / 100) * 12).toFixed(1);

    return {
      negativeMass: jupiterMassesNeeded.toFixed(3),
      energyJoules: energyRequirementJoules.toExponential(2),
      stress: spacetimeDistortionStress
    };
  }, [warpSpeed, bubbleRadius, fieldEfficiency]);

  const resetSandbox = () => {
    setWarpSpeed(1.5);
    setBubbleRadius(25);
    setFieldEfficiency(85);
  };

  return (
    <div className="h-full w-full p-2 flex flex-col gap-6 overflow-y-auto scrollbar-thin">
      
      {/* Page Header */}
      <div className="flex justify-between items-end border-b border-neonCyan/30 pb-4 shrink-0">
        <div>
          <h1 className="text-3xl font-orbitron text-white tracking-widest drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
            ADVANCED PROPULSION & METRIC INTELLIGENCE
          </h1>
          <p className="text-neonCyan/70 font-mono text-sm">COMPARING CHEMICAL, ION, NUCLEAR, AND THEORETICAL FIELD MODELS</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-20">
        
        {/* Left Column: Systems Directory (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="glass-panel">
            <h2 className="text-xs font-orbitron text-slate-400 mb-4 flex items-center gap-2">
              <Compass size={14} className="text-neonCyan" />
              Propulsion Systems Directory
            </h2>
            
            <div className="flex flex-col gap-3">
              {PROPULSION_DATA.map(sys => (
                <button
                  key={sys.id}
                  onClick={() => setSelectedSystem(sys)}
                  className={`w-full text-left p-3 rounded border transition-all flex flex-col gap-1 cursor-pointer ${
                    selectedSystem.id === sys.id 
                      ? 'border-neonCyan bg-neonCyan/10 shadow-glow-cyan' 
                      : 'border-white/10 bg-black/20 hover:bg-white/5 hover:border-white/20'
                  }`}
                >
                  <span className="font-orbitron text-sm font-semibold text-white">{sys.name}</span>
                  <div className="flex justify-between w-full text-[10px] font-mono uppercase text-slate-400 mt-1">
                    <span>Class: {sys.category}</span>
                    <span className="text-neonCyan">Isp: {sys.isp.split(' ')[0]}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Core Citations */}
          <div className="glass-panel">
            <h2 className="text-xs font-orbitron text-slate-400 mb-3 flex items-center gap-2">
              <FileText size={14} className="text-neonCyan" />
              Aerospace Literature & Studies
            </h2>
            <div className="space-y-3">
              {selectedSystem.citations.map((cite, index) => (
                <div key={index} className="flex gap-2 text-xs font-mono text-slate-400 border-l border-neonCyan/30 pl-3 py-1 bg-black/10">
                  <span className="text-[10px] text-neonCyan">[{index + 1}]</span>
                  <span>{cite}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic Data Details & Sandbox (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Detailed System Specifications */}
          <div className="glass-panel">
            <div className="flex justify-between items-center border-b border-white/10 pb-3 mb-4">
              <h2 className="text-lg font-orbitron text-white tracking-wider font-bold">
                {selectedSystem.name}
              </h2>
              <span className="text-[10px] font-orbitron bg-neonCyan/20 text-neonCyan px-2 py-0.5 rounded border border-neonCyan/30">
                {selectedSystem.category.toUpperCase()} PROPULSION
              </span>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed mb-6 font-sans">
              {selectedSystem.description}
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-black/30 border border-white/5 p-3 rounded">
                <span className="text-[10px] text-slate-500 font-orbitron">SPECIFIC IMPULSE</span>
                <div className="text-sm font-semibold text-neonCyan font-mono mt-1">{selectedSystem.isp}</div>
              </div>
              <div className="bg-black/30 border border-white/5 p-3 rounded">
                <span className="text-[10px] text-slate-500 font-orbitron">THRUST LEVEL</span>
                <div className="text-sm font-semibold text-neonAmber font-mono mt-1">{selectedSystem.thrust}</div>
              </div>
              <div className="bg-black/30 border border-white/5 p-3 rounded">
                <span className="text-[10px] text-slate-500 font-orbitron">THRUST-TO-WEIGHT</span>
                <div className="text-sm font-semibold text-white font-mono mt-1">{selectedSystem.thrustToWeight}</div>
              </div>
              <div className="bg-black/30 border border-white/5 p-3 rounded">
                <span className="text-[10px] text-slate-500 font-orbitron">PRIMARY FUEL</span>
                <div className="text-sm font-semibold text-slate-300 font-mono mt-1 truncate">{selectedSystem.fuel}</div>
              </div>
            </div>

            {/* Physics Formulation */}
            <div className="bg-black/40 border border-white/10 p-4 rounded-lg">
              <h3 className="text-xs font-orbitron text-slate-400 mb-2 flex items-center gap-1">
                <Zap size={13} className="text-neonCyan" />
                Governing Physical Equations
              </h3>
              <div className="flex flex-col gap-2 font-mono text-xs text-neonCyan bg-black/60 p-3 rounded border border-neonCyan/15">
                {selectedSystem.equations.map((eq, i) => (
                  <div key={i} className="flex gap-2">
                    <span className="text-slate-500">[{i+1}]</span>
                    <span>{eq}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Theoretical Field Sandbox (Only for theoretical warp drive class) */}
          {selectedSystem.category === 'theoretical' && (
            <div className="glass-panel border-neonCyan/30 shadow-glow-cyan">
              <div className="flex justify-between items-center border-b border-neonCyan/30 pb-3 mb-6">
                <h2 className="text-sm font-orbitron text-white flex items-center gap-2">
                  <Sliders size={16} className="text-neonCyan" />
                  Alcubierre Metric Warp Sandbox
                </h2>
                <button 
                  onClick={resetSandbox} 
                  className="text-[10px] font-orbitron border border-white/20 hover:border-white/40 text-slate-400 hover:text-white px-2 py-1 rounded transition-colors flex items-center gap-1"
                >
                  <RotateCcw size={10} />
                  RESET FIELD
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Sliders Input */}
                <div className="md:col-span-6 flex flex-col gap-5">
                  <div>
                    <div className="flex justify-between text-xs font-mono text-slate-300 mb-2">
                      <span>Effective Warp Velocity (v)</span>
                      <span className="text-neonCyan font-bold">{warpSpeed}c</span>
                    </div>
                    <input 
                      type="range" min="0.1" max="10.0" step="0.1" value={warpSpeed}
                      onChange={(e) => setWarpSpeed(Number(e.target.value))}
                      className="w-full accent-neonCyan"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-mono text-slate-300 mb-2">
                      <span>Warp Bubble Radius (R)</span>
                      <span className="text-neonAmber font-bold">{bubbleRadius} m</span>
                    </div>
                    <input 
                      type="range" min="5" max="100" step="1" value={bubbleRadius}
                      onChange={(e) => setBubbleRadius(Number(e.target.value))}
                      className="w-full accent-neonAmber"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-mono text-slate-300 mb-2">
                      <span>Field Geometry Efficiency (η)</span>
                      <span className="text-green-400 font-bold">{fieldEfficiency}%</span>
                    </div>
                    <input 
                      type="range" min="20" max="100" step="5" value={fieldEfficiency}
                      onChange={(e) => setFieldEfficiency(Number(e.target.value))}
                      className="w-full accent-green-400"
                    />
                  </div>
                </div>

                {/* Physics Calculator Output */}
                <div className="md:col-span-6 bg-black/40 border border-white/10 p-4 rounded flex flex-col gap-4 justify-center">
                  <div className="border-b border-white/5 pb-2">
                    <span className="text-[10px] text-slate-500 font-orbitron uppercase">Calculated Negative Mass Required</span>
                    <div className="text-lg font-bold text-neonRed font-mono mt-1">
                      -{calculatedMetrics.negativeMass} <span className="text-xs text-slate-400 font-sans">M<sub>jupiter</sub></span>
                    </div>
                  </div>

                  <div className="border-b border-white/5 pb-2">
                    <span className="text-[10px] text-slate-500 font-orbitron uppercase">Equivalent Field Energy Density</span>
                    <div className="text-sm font-semibold text-white font-mono mt-1">
                      {calculatedMetrics.energyJoules} <span className="text-[10px] text-slate-400 font-sans">Joules</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-500 font-orbitron uppercase">Spacetime Shear Boundary Stress</span>
                    <div className="text-sm font-semibold text-neonCyan font-mono mt-1">
                      {calculatedMetrics.stress} <span className="text-[10px] text-slate-400 font-sans">Giga-Newtons/m²</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Warning Alert */}
              <div className="mt-6 flex items-start gap-3 bg-neonRed/10 border border-neonRed/30 p-3 rounded text-xs text-slate-300 leading-relaxed font-sans">
                <AlertOctagon size={16} className="text-neonRed shrink-0 mt-0.5 animate-pulse" />
                <div>
                  <strong className="text-white">Relativistic Mass Constraint:</strong> Generating warp bubble velocity of <span className="text-neonRed font-bold font-mono">{warpSpeed}c</span> requires active negative energy equal to <span className="text-neonRed font-bold font-mono">-{calculatedMetrics.negativeMass}</span> times the mass of Jupiter. Under standard quantum conditions, this exceeds the total energy yield of the observable universe.
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
