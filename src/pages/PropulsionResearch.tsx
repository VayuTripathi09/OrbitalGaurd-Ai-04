import { useState, useMemo } from 'react';
import { Sliders, FileText, Zap, Compass, RotateCcw, AlertOctagon } from 'lucide-react';

interface PropulsionSystem {
  id: string;
  name: string;
  category: 'chemical' | 'electric' | 'nuclear' | 'theoretical';
  isp: string; 
  thrust: string; 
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
    equations: ['F = ṁ v_e + (p_e - p_a) A_e', 'I_sp = v_e / g_0'],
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
    equations: ['F = ṁ v_e = √[(2 M_i P_e I_b) / q_e]', 'v_e = √[(2 q_e V_a) / M_i]'],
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
    equations: ['v_e = √[(2 R_u T_c) / M̄]', 'I_sp ∝ √[T_c / M]'],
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
    equations: ['ds² = -c² dt² + [dx - v_s(t) f(r_s) dt]² + dy² + dz²', 'E ≈ - [v² c² R²] / G'],
    description: 'A mathematical solution to the Einstein field equations that compresses space-time in front of a spacecraft while expanding it behind, allowing effective superluminal speed without local velocity limits. Violates standard energy conditions.',
    citations: [
      'Alcubierre, M. (1994). "The warp drive: hyper-fast travel within general relativity."',
      'NASA Technical Reports Server (NTRS) - Warp Field Mechanics: 101'
    ]
  }
];

export const PropulsionResearch = () => {
  const [selectedSystem, setSelectedSystem] = useState<PropulsionSystem>(PROPULSION_DATA[3]); 
  
  // Warp Field Sandbox variables
  const [warpSpeed, setWarpSpeed] = useState(1.5); 
  const [bubbleRadius, setBubbleRadius] = useState(25); 
  const [fieldEfficiency, setFieldEfficiency] = useState(85); 
  
  const calculatedMetrics = useMemo(() => {
    const velocityFactor = Math.pow(warpSpeed, 2);
    const radiusFactor = Math.pow(bubbleRadius, 2);
    const jupiterMassesNeeded = (velocityFactor * radiusFactor * 0.005) / (fieldEfficiency / 100);
    const energyRequirementJoules = jupiterMassesNeeded * 1.898e27 * Math.pow(3e8, 2); 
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
    <div className="h-full w-full p-2 flex flex-col gap-5 overflow-y-auto scrollbar-thin select-none">
      
      {/* Page Header */}
      <div className="flex justify-between items-end border-b border-slate-800/60 pb-3.5 shrink-0">
        <div>
          <h1 className="text-xl font-orbitron font-bold text-slate-100">
            Advanced Propulsion Systems
          </h1>
          <p className="text-slate-400 font-mono text-[10px]">COMPARING CHEMICAL, ELECTROSTATIC, NUCLEAR, AND METRIC PROPULSION MODELS</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pb-20">
        
        {/* Left Column: Systems Directory */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="glass-panel border border-slate-800">
            <h2 className="text-xs font-orbitron font-semibold text-slate-200 mb-3.5 flex items-center gap-1.5 border-b border-slate-850 pb-2">
              <Compass size={14} className="text-neonCyan" />
              Systems Directory
            </h2>
            
            <div className="flex flex-col gap-2.5">
              {PROPULSION_DATA.map(sys => (
                <button
                  key={sys.id}
                  onClick={() => setSelectedSystem(sys)}
                  className={`w-full text-left p-3 rounded-md border transition-all cursor-pointer flex flex-col gap-1 ${
                    selectedSystem.id === sys.id 
                      ? 'border-slate-700 bg-slate-800/40' 
                      : 'border-slate-850 bg-slate-900/10 hover:bg-slate-850/45 hover:border-slate-800'
                  }`}
                >
                  <span className="font-orbitron text-xs font-bold text-slate-200">{sys.name}</span>
                  <div className="flex justify-between w-full text-[9px] font-mono uppercase text-slate-500 mt-1 leading-none">
                    <span>Class: <span className="text-slate-350">{sys.category}</span></span>
                    <span>Isp: <span className="text-neonCyan font-semibold">{sys.isp.split(' ')[0]}</span></span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Citations */}
          <div className="glass-panel border border-slate-800 select-text">
            <h2 className="text-xs font-orbitron font-semibold text-slate-200 mb-3.5 flex items-center gap-1.5 border-b border-slate-850 pb-2">
              <FileText size={14} className="text-slate-450" />
              Reference Materials
            </h2>
            <div className="space-y-2.5">
              {selectedSystem.citations.map((cite, index) => (
                <div key={index} className="flex gap-2 text-[10px] font-mono text-slate-500 border-l border-slate-800 pl-2.5 py-0.5">
                  <span className="text-[9px] text-neonCyan font-bold">[{index + 1}]</span>
                  <span>{cite}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic Data Details & Sandbox */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          
          {/* Detailed System Specifications */}
          <div className="glass-panel border border-slate-800">
            <div className="flex justify-between items-center border-b border-slate-850 pb-2.5 mb-3.5">
              <h2 className="text-sm font-orbitron font-bold text-slate-100">
                {selectedSystem.name} Specifications
              </h2>
              <span className="text-[9px] font-mono font-bold bg-slate-800 border border-slate-700 text-slate-300 px-2 py-0.5 rounded uppercase">
                {selectedSystem.category}
              </span>
            </div>

            <p className="text-xs text-slate-405 leading-relaxed mb-4 font-sans select-text">
              {selectedSystem.description}
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 select-text">
              <div className="bg-slate-950/20 border border-slate-850 p-2.5 rounded-md">
                <span className="text-[8.5px] text-slate-500 font-orbitron uppercase">Specific Impulse</span>
                <div className="text-xs font-bold text-neonCyan font-mono mt-0.5">{selectedSystem.isp}</div>
              </div>
              <div className="bg-slate-950/20 border border-slate-850 p-2.5 rounded-md">
                <span className="text-[8.5px] text-slate-500 font-orbitron uppercase">Thrust Level</span>
                <div className="text-xs font-bold text-neonAmber font-mono mt-0.5">{selectedSystem.thrust}</div>
              </div>
              <div className="bg-slate-950/20 border border-slate-850 p-2.5 rounded-md">
                <span className="text-[8.5px] text-slate-500 font-orbitron uppercase">Thrust-to-Weight</span>
                <div className="text-xs font-bold text-slate-200 font-mono mt-0.5">{selectedSystem.thrustToWeight}</div>
              </div>
              <div className="bg-slate-950/20 border border-slate-850 p-2.5 rounded-md">
                <span className="text-[8.5px] text-slate-500 font-orbitron uppercase">Propellant Fuel</span>
                <div className="text-xs font-bold text-slate-350 font-mono mt-0.5 truncate" title={selectedSystem.fuel}>{selectedSystem.fuel}</div>
              </div>
            </div>

            {/* Physics Formulation */}
            <div className="bg-slate-950/25 border border-slate-850 p-3.5 rounded-md select-text">
              <h3 className="text-[10px] font-orbitron font-semibold text-slate-400 mb-2 flex items-center gap-1">
                <Zap size={11} className="text-neonCyan animate-pulse" />
                Mathematical Formulation
              </h3>
              <div className="flex flex-col gap-2 font-mono text-[10px] text-neonCyan bg-slate-900/60 p-2.5 rounded border border-slate-850">
                {selectedSystem.equations.map((eq, i) => (
                  <div key={i} className="flex gap-2">
                    <span className="text-slate-600">[{i+1}]</span>
                    <span>{eq}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Theoretical Field Sandbox */}
          {selectedSystem.category === 'theoretical' && (
            <div className="glass-panel border border-slate-800">
              <div className="flex justify-between items-center border-b border-slate-850 pb-2.5 mb-4">
                <h2 className="text-xs font-orbitron font-bold text-slate-200 flex items-center gap-1.5">
                  <Sliders size={14} className="text-neonCyan" />
                  Alcubierre Metric Warp Field Calculator
                </h2>
                <button 
                  onClick={resetSandbox} 
                  className="text-[9px] font-orbitron border border-slate-800 hover:border-slate-700 text-slate-450 hover:text-white px-2 py-0.5 rounded cursor-pointer transition-colors flex items-center gap-1"
                >
                  <RotateCcw size={10} />
                  Reset Calculations
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 select-text">
                {/* Sliders Input */}
                <div className="md:col-span-6 flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[10px] font-mono text-slate-350 leading-none">
                      <span>Effective Bubble Velocity (v)</span>
                      <span className="text-neonCyan font-bold">{warpSpeed} c</span>
                    </div>
                    <input 
                      type="range" min="0.1" max="10.0" step="0.1" value={warpSpeed}
                      onChange={(e) => setWarpSpeed(Number(e.target.value))}
                      className="w-full accent-neonCyan h-1 cursor-pointer bg-slate-850 rounded"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[10px] font-mono text-slate-350 leading-none">
                      <span>Warp Bubble Radius (R)</span>
                      <span className="text-neonAmber font-bold">{bubbleRadius} m</span>
                    </div>
                    <input 
                      type="range" min="5" max="100" step="1" value={bubbleRadius}
                      onChange={(e) => setBubbleRadius(Number(e.target.value))}
                      className="w-full accent-neonAmber h-1 cursor-pointer bg-slate-850 rounded"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[10px] font-mono text-slate-350 leading-none">
                      <span>Field Geometry Efficiency (η)</span>
                      <span className="text-emerald-450 font-bold">{fieldEfficiency}%</span>
                    </div>
                    <input 
                      type="range" min="20" max="100" step="5" value={fieldEfficiency}
                      onChange={(e) => setFieldEfficiency(Number(e.target.value))}
                      className="w-full accent-emerald-500 h-1 cursor-pointer bg-slate-850 rounded"
                    />
                  </div>
                </div>

                {/* Physics Calculator Output */}
                <div className="md:col-span-6 bg-slate-950/20 border border-slate-850 p-4 rounded-md flex flex-col gap-3 justify-center select-text font-mono text-[10px]">
                  <div className="border-b border-slate-850 pb-2">
                    <span className="text-[8.5px] text-slate-500 font-orbitron uppercase">Required Negative Mass</span>
                    <div className="text-sm font-bold text-rose-450 mt-0.5">
                      -{calculatedMetrics.negativeMass} <span className="text-[9px] text-slate-500 font-sans">M<sub>jupiter</sub></span>
                    </div>
                  </div>

                  <div className="border-b border-slate-850 pb-2">
                    <span className="text-[8.5px] text-slate-500 font-orbitron uppercase">Equivalent Field Energy</span>
                    <div className="text-xs font-semibold text-slate-200 mt-0.5">
                      {calculatedMetrics.energyJoules} <span className="text-[9px] text-slate-500 font-sans">Joules</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[8.5px] text-slate-500 font-orbitron uppercase">Spacetime Shear stress</span>
                    <div className="text-xs font-semibold text-neonCyan mt-0.5">
                      {calculatedMetrics.stress} <span className="text-[9px] text-slate-500 font-sans">GN/m²</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Warning Alert */}
              <div className="mt-5 flex items-start gap-3 bg-rose-950/15 border border-rose-900/40 p-3 rounded-md text-[10px] text-slate-400 leading-relaxed font-sans select-text">
                <AlertOctagon size={14} className="text-rose-500 shrink-0 mt-0.5 animate-pulse" />
                <div>
                  <strong className="text-slate-200 font-semibold">Relativistic Boundary Constraint:</strong> Structuring a warp bubble metric of <span className="text-rose-400 font-bold font-mono">{warpSpeed}c</span> requires active negative energy density equivalent to <span className="text-rose-400 font-bold font-mono">-{calculatedMetrics.negativeMass}</span> times the mass of Jupiter. Under standard quantum conditions, this exceeds the total energy yield of the observable universe.
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
