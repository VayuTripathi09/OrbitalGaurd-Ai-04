import { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, Stars, Line, Html, Trail } from '@react-three/drei';
import * as THREE from 'three';
import { useOrbitalStore, type TelemetryData } from '../store/store';
import { propagateSatellite } from '../utils/orbitPropagator';
import { Database, Sun, Loader2 } from 'lucide-react';

const Earth = () => {
  const earthRef = useRef<THREE.Mesh>(null);
  const colorMap = useLoader(THREE.TextureLoader, 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_atmos_2048.jpg');
  const { playback } = useOrbitalStore();
  
  useFrame(() => {
    if (earthRef.current && !playback.isPaused) {
      // Rotate earth based on playback speed (very slow matching of physical timeframe)
      earthRef.current.rotation.y += 0.0002 * playback.speed;
    }
  });

  return (
    <mesh ref={earthRef}>
      <sphereGeometry args={[2, 64, 64]} />
      <meshStandardMaterial map={colorMap} roughness={0.6} />
      {/* Atmosphere Glow */}
      <mesh>
        <sphereGeometry args={[2.08, 32, 32]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.12} side={THREE.BackSide} />
      </mesh>
    </mesh>
  );
};

const DebrisCloud = () => {
  const count = 3000;
  const { playback } = useOrbitalStore();
  const pointsRef = useRef<THREE.Points>(null);

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const colorThreat = new THREE.Color('#ff003c');
    const colorNormal = new THREE.Color('#88ccff');

    for (let i = 0; i < count; i++) {
      // Random position in a spherical shell representing orbital debris density (LEO & MEO)
      const r = 2.15 + Math.random() * 1.8;
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos(2 * Math.random() - 1);
      
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);

      const isThreat = Math.random() > 0.96;
      const finalColor = isThreat ? colorThreat : colorNormal;
      col[i * 3] = finalColor.r;
      col[i * 3 + 1] = finalColor.g;
      col[i * 3 + 2] = finalColor.b;
    }
    return [pos, col];
  }, []);

  useFrame(() => {
    if (pointsRef.current && !playback.isPaused) {
      pointsRef.current.rotation.y += 0.0004 * playback.speed;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.012} vertexColors transparent opacity={0.4} sizeAttenuation />
    </points>
  );
};

const RealOrbitPath = ({ sat, color }: { sat: TelemetryData; color: string }) => {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<any>(null);

  // Generate orbit line points using SGP4 over one orbital period (~100 mins)
  const points = useMemo(() => {
    if (!sat.tle) return [];
    const pts = [];
    const baseDate = new Date();
    const periodMinutes = 100;
    const segments = 48; // balanced for performance

    for (let i = 0; i <= segments; i++) {
      const offsetMinutes = (i / segments) * periodMinutes;
      const date = new Date(baseDate.getTime() + offsetMinutes * 60 * 1000);
      const prop = propagateSatellite(sat.tle.line1, sat.tle.line2, date, 2.0);
      if (prop) {
        pts.push(new THREE.Vector3(prop.x, prop.y, prop.z));
      }
    }
    return pts;
  }, [sat.tle]);

  if (!sat.x || !sat.y || !sat.z || points.length === 0) return null;

  const category = sat.altitude < 1000 ? 'LEO' : sat.altitude < 20000 ? 'MEO' : 'GEO';

  return (
    <group>
      {/* Keplerian SGP4 Orbit Path */}
      <Line 
        points={points} 
        color={hovered ? '#ffffff' : color} 
        lineWidth={hovered ? 1.5 : 0.8} 
        transparent 
        opacity={hovered ? 0.7 : 0.2} 
        dashed={true}
        dashScale={60}
        dashSize={1}
      />

      {/* Real-time propagated satellite node */}
      <Trail
        width={1.2}
        color={color}
        length={15}
        decay={1.2}
        target={meshRef}
      >
        <mesh 
          ref={meshRef}
          position={[sat.x, sat.y, sat.z]}
          onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
          onPointerOut={() => setHovered(false)}
        >
          <sphereGeometry args={[hovered ? 0.08 : 0.04, 16, 16]} />
          <meshBasicMaterial color={hovered ? '#ffffff' : color} />
          {hovered && (
            <Html distanceFactor={10} position={[0, 0.2, 0]} center zIndexRange={[100, 0]}>
              <div className="bg-black/90 border border-neonCyan p-3 rounded text-xs font-orbitron text-neonCyan whitespace-nowrap shadow-glow-cyan pointer-events-none min-w-[170px] select-none">
                <div className="font-bold border-b border-neonCyan/30 mb-2 pb-1 flex justify-between items-center gap-4">
                  <span className="text-[12px] text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.8)] max-w-[100px] truncate">{sat.name}</span>
                  <span className="text-black bg-neonCyan px-1.5 py-0.5 rounded text-[8px] font-bold">{category}</span>
                </div>
                <div className="text-slate-300 flex justify-between"><span>ALT:</span> <span className="font-mono">{sat.altitude.toFixed(0)} km</span></div>
                <div className="text-slate-300 flex justify-between"><span>VEL:</span> <span className="font-mono">{sat.velocity.toFixed(2)} km/s</span></div>
                <div className="text-slate-300 flex justify-between"><span>LAT:</span> <span className="font-mono">{(sat.latitude ?? 0).toFixed(2)}°</span></div>
                <div className="text-slate-300 flex justify-between"><span>LON:</span> <span className="font-mono">{(sat.longitude ?? 0).toFixed(2)}°</span></div>
                <div className="text-slate-300 flex justify-between"><span>INC:</span> <span className="font-mono">{(sat.inclination ?? 0).toFixed(1)}°</span></div>
              </div>
            </Html>
          )}
        </mesh>
      </Trail>
    </group>
  );
};

export const Globe3D = () => {
  const { satellites, currentTleGroup, fetchTleGroup, isLoadingTles, spaceWeather } = useOrbitalStore();
  const [showCatalogMenu, setShowCatalogMenu] = useState(false);

  const catalogGroups = [
    { id: 'stations', name: 'Space Stations' },
    { id: 'visual', name: 'Visible Satellites' },
    { id: 'gps-ops', name: 'GPS Constellation' },
    { id: 'starlink', name: 'Starlink (Subset)' },
    { id: 'weather', name: 'Weather Satellites' }
  ];

  return (
    <div className="w-full h-full min-h-[400px] relative rounded-lg overflow-hidden border border-white/10 bg-[#02050a] shadow-glass flex flex-col">
      
      {/* Floating HUD Controller - Catalog Selector */}
      <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
        <button 
          onClick={() => setShowCatalogMenu(!showCatalogMenu)}
          className="flex items-center gap-2 px-3 py-1.5 bg-black/80 border border-neonCyan/40 hover:border-neonCyan hover:bg-neonCyan/10 text-xs font-orbitron text-neonCyan rounded shadow-glow-cyan transition-all uppercase"
        >
          <Database size={13} />
          Catalog: {catalogGroups.find(g => g.id === currentTleGroup)?.name}
        </button>
        
        {showCatalogMenu && (
          <div className="bg-black/90 border border-white/15 p-2 rounded flex flex-col gap-1 w-48 shadow-lg backdrop-blur-md animate-fade-in">
            {catalogGroups.map(group => (
              <button
                key={group.id}
                onClick={() => {
                  fetchTleGroup(group.id);
                  setShowCatalogMenu(false);
                }}
                className={`w-full text-left px-2 py-1.5 text-[10px] font-orbitron transition-colors rounded ${
                  currentTleGroup === group.id 
                    ? 'bg-neonCyan/20 text-neonCyan border border-neonCyan/30' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                {group.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Loading Overlay */}
      {isLoadingTles && (
        <div className="absolute inset-0 bg-black/55 backdrop-blur-sm z-30 flex flex-col gap-3 items-center justify-center pointer-events-none">
          <Loader2 size={36} className="text-neonCyan animate-spin" />
          <div className="font-orbitron text-xs text-neonCyan tracking-widest uppercase animate-pulse">Syncing TLE Catalog...</div>
        </div>
      )}

      {/* Space Weather HUD Widget */}
      {spaceWeather && (
        <div className="absolute bottom-16 left-4 z-20 bg-black/85 border border-white/10 p-3 rounded flex flex-col gap-1 shadow-glass text-xs font-mono max-w-[200px]">
          <div className="font-orbitron text-[10px] text-slate-400 border-b border-white/10 pb-1 flex items-center gap-1.5 uppercase">
            <Sun size={12} className={spaceWeather.status === 'storm' ? 'text-neonRed animate-pulse' : 'text-neonAmber'} />
            NOAA space weather
          </div>
          <div className="flex justify-between gap-4 mt-1">
            <span className="text-slate-400">Kp Index:</span>
            <span className={`font-bold ${
              spaceWeather.status === 'storm' ? 'text-neonRed' : spaceWeather.status === 'active' ? 'text-neonAmber' : 'text-neonCyan'
            }`}>
              {spaceWeather.kpRecent}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-400">Solar Wind:</span>
            <span className="text-slate-200">{spaceWeather.solarWindSpeed} km/s</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-400">Solar Flux:</span>
            <span className="text-slate-200">{spaceWeather.solarFlux} SFU</span>
          </div>
        </div>
      )}

      <div className="flex-1 w-full h-full relative">
        <Canvas camera={{ position: [0, 2.5, 7.5], fov: 42 }}>
          <ambientLight intensity={0.15} />
          <directionalLight position={[10, 5, 5]} intensity={2.5} color="#ffffff" />
          <pointLight position={[-10, -5, -5]} color="#00f0ff" intensity={0.6} />
          
          <Stars radius={100} depth={50} count={6000} factor={4} saturation={0} fade speed={0.4} />
          
          <Earth />
          <DebrisCloud />
          
          {/* Render real propagated satellites */}
          {satellites.map((sat, index) => {
            // Pick a color based on status or index
            const isAlertTarget = sat.status !== 'ok';
            const color = isAlertTarget 
              ? (sat.status === 'danger' ? '#ff003c' : '#fcee0a') 
              : (index % 3 === 0 ? '#00f0ff' : index % 3 === 1 ? '#00ff88' : '#a855f7');
            return (
              <RealOrbitPath 
                key={sat.id} 
                sat={sat} 
                color={color} 
              />
            );
          })}
          
          <OrbitControls 
            enablePan={false} 
            enableZoom={true} 
            minDistance={2.8} 
            maxDistance={15} 
            autoRotate={!isLoadingTles} 
            autoRotateSpeed={0.3} 
          />
        </Canvas>
      </div>
    </div>
  );
};
