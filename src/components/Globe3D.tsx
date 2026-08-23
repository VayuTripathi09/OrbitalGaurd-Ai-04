import { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, Stars, Line, Html, Trail } from '@react-three/drei';
import * as THREE from 'three';
import { useOrbitalStore, type TelemetryData } from '../store/store';
import { propagateSatellite } from '../utils/orbitPropagator';
import { Database, Sun, Loader2, Wifi, X, Link, RefreshCw, HelpCircle, ZoomIn, ZoomOut, RotateCcw, Maximize } from 'lucide-react';

const Earth = () => {
  const earthRef = useRef<THREE.Mesh>(null);
  const colorMap = useLoader(THREE.TextureLoader, 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_atmos_2048.jpg');
  const { playback } = useOrbitalStore();
  
  useFrame(() => {
    if (earthRef.current && !playback.isPaused) {
      earthRef.current.rotation.y += 0.0001 * playback.speed;
    }
  });

  return (
    <mesh ref={earthRef}>
      <sphereGeometry args={[2, 64, 64]} />
      <meshStandardMaterial map={colorMap} roughness={0.65} metalness={0.1} />
      {/* Subtle Atmosphere Glow */}
      <mesh>
        <sphereGeometry args={[2.03, 32, 32]} />
        <meshBasicMaterial color="#0ea5e9" transparent opacity={0.06} side={THREE.BackSide} />
      </mesh>
    </mesh>
  );
};

const DebrisCloud = () => {
  const count = 2500;
  const { playback } = useOrbitalStore();
  const pointsRef = useRef<THREE.Points>(null);

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const colorThreat = new THREE.Color('#ef4444'); // Muted red
    const colorNormal = new THREE.Color('#475569'); // Sleek slate gray

    for (let i = 0; i < count; i++) {
      const r = 2.15 + Math.random() * 1.6;
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos(2 * Math.random() - 1);
      
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);

      const isThreat = Math.random() > 0.97;
      const finalColor = isThreat ? colorThreat : colorNormal;
      col[i * 3] = finalColor.r;
      col[i * 3 + 1] = finalColor.g;
      col[i * 3 + 2] = finalColor.b;
    }
    return [pos, col];
  }, []);

  useFrame(() => {
    if (pointsRef.current && !playback.isPaused) {
      pointsRef.current.rotation.y += 0.0002 * playback.speed;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.007} vertexColors transparent opacity={0.35} sizeAttenuation />
    </points>
  );
};

const RealOrbitPath = ({ sat, color }: { sat: TelemetryData; color: string }) => {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<any>(null);

  const points = useMemo(() => {
    if (!sat.tle) return [];
    const pts = [];
    const baseDate = new Date();
    const periodMinutes = 100;
    const segments = 40;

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
      <Line 
        points={points} 
        color={hovered ? '#ffffff' : color} 
        lineWidth={hovered ? 1.0 : 0.4} 
        transparent 
        opacity={hovered ? 0.6 : 0.1} 
        dashed={true}
        dashScale={80}
        dashSize={0.8}
      />

      <Trail
        width={0.8}
        color={color}
        length={12}
        decay={1.5}
        target={meshRef}
      >
        <mesh 
          ref={meshRef}
          position={[sat.x, sat.y, sat.z]}
          onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
          onPointerOut={() => setHovered(false)}
        >
          <sphereGeometry args={[hovered ? 0.045 : 0.02, 16, 16]} />
          <meshBasicMaterial color={hovered ? '#ffffff' : color} />
          {hovered && (
            <Html distanceFactor={10} position={[0, 0.15, 0]} center zIndexRange={[100, 0]}>
              <div className="bg-[#0b0e1a] border border-slate-800 p-2.5 rounded text-[10px] font-mono text-slate-300 whitespace-nowrap shadow-lg select-none min-w-[160px] backdrop-blur-md pointer-events-none">
                <div className="font-orbitron font-semibold text-[11px] border-b border-slate-800 mb-1.5 pb-1 flex justify-between items-center gap-4">
                  <span className="text-slate-100 max-w-[90px] truncate">{sat.name}</span>
                  <span className="text-[8px] bg-slate-800 border border-slate-700 text-slate-400 px-1 py-0.5 rounded font-bold">{category}</span>
                </div>
                <div className="flex justify-between gap-4"><span>ALTITUDE:</span> <span className="text-slate-200">{sat.altitude.toFixed(0)} km</span></div>
                <div className="flex justify-between gap-4"><span>VELOCITY:</span> <span className="text-slate-200">{sat.velocity.toFixed(2)} km/s</span></div>
                <div className="flex justify-between gap-4"><span>LATITUDE:</span> <span className="text-slate-200">{(sat.latitude ?? 0).toFixed(2)}°</span></div>
                <div className="flex justify-between gap-4"><span>LONGITUDE:</span> <span className="text-slate-200">{(sat.longitude ?? 0).toFixed(2)}°</span></div>
                <div className="flex justify-between gap-4"><span>INCLINATION:</span> <span className="text-slate-200">{(sat.inclination ?? 0).toFixed(1)}°</span></div>
              </div>
            </Html>
          )}
        </mesh>
      </Trail>
    </group>
  );
};

export const Globe3D = () => {
  const { 
    satellites, 
    currentTleGroup, 
    fetchTleGroup, 
    isLoadingTles, 
    spaceWeather,
    tleConnectionStatus,
    weatherConnectionStatus,
    tleLatency,
    weatherLatency,
    customTleUrlTemplate,
    customWeatherUrl,
    setCustomUrls
  } = useOrbitalStore();
  
  const [showCatalogMenu, setShowCatalogMenu] = useState(false);
  const [showConnectionPanel, setShowConnectionPanel] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetKey, setResetKey] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<any>(null);

  const [tempTleUrl, setTempTleUrl] = useState('');
  const [tempWeatherUrl, setTempWeatherUrl] = useState('');

  useEffect(() => {
    if (showConnectionPanel) {
      setTempTleUrl(customTleUrlTemplate);
      setTempWeatherUrl(customWeatherUrl);
    }
  }, [showConnectionPanel, customTleUrlTemplate, customWeatherUrl]);

  const catalogGroups = [
    { id: 'stations', name: 'Space Stations' },
    { id: 'visual', name: 'Visible Satellites' },
    { id: 'gps-ops', name: 'GPS Constellation' },
    { id: 'starlink', name: 'Starlink (Subset)' },
    { id: 'weather', name: 'Weather Satellites' }
  ];

  const handleZoom = (zoomIn: boolean) => {
    if (controlsRef.current) {
      const step = zoomIn ? 0.8 : 1.25;
      controlsRef.current.object.position.multiplyScalar(step);
      controlsRef.current.update();
    }
  };

  const handleResetView = () => {
    setResetKey(prev => prev + 1);
  };

  const handleFullscreen = () => {
    if (containerRef.current) {
      if (!document.fullscreenElement) {
        containerRef.current.requestFullscreen().catch((err) => {
          console.error(`Error attempting to enable full-screen mode: ${err.message}`);
        });
      } else {
        document.exitFullscreen();
      }
    }
  };

  return (
    <div ref={containerRef} className="w-full h-full min-h-[400px] relative rounded-lg overflow-hidden border border-slate-800 bg-[#040710] flex flex-col select-none">
      
      {/* Floating HUD Controller */}
      <div className="absolute top-4 left-4 z-20 flex gap-2">
        <div className="relative">
          <button 
            onClick={() => { setShowCatalogMenu(!showCatalogMenu); setShowConnectionPanel(false); }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#090f1d]/90 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 text-[10px] font-orbitron font-semibold text-slate-200 rounded transition-all uppercase cursor-pointer shadow-sm"
          >
            <Database size={11} className="text-neonCyan" />
            Catalog: {catalogGroups.find(g => g.id === currentTleGroup)?.name}
          </button>
          
          {showCatalogMenu && (
            <div className="absolute top-full left-0 mt-1 bg-[#0b0f1d] border border-slate-800 p-1.5 rounded flex flex-col gap-1 w-44 shadow-lg backdrop-blur-md z-30 animate-fade-in">
              {catalogGroups.map(group => (
                <button
                  key={group.id}
                  onClick={() => {
                    fetchTleGroup(group.id);
                    setShowCatalogMenu(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 text-[10px] font-orbitron transition-all rounded cursor-pointer ${
                    currentTleGroup === group.id 
                      ? 'bg-slate-800 text-neonCyan font-bold' 
                      : 'text-slate-400 hover:text-slate-255 hover:bg-slate-850/50'
                  }`}
                >
                  {group.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <button 
          onClick={() => { setShowConnectionPanel(!showConnectionPanel); setShowCatalogMenu(false); }}
          className={`flex items-center gap-1.5 px-3 py-1.5 bg-[#090f1d]/90 border text-[10px] font-orbitron font-semibold rounded transition-all uppercase cursor-pointer shadow-sm ${
            showConnectionPanel 
              ? 'border-slate-700 bg-slate-800 text-neonCyan' 
              : 'border-slate-800 hover:border-slate-700 text-slate-300'
          }`}
        >
          <Wifi size={11} className={tleConnectionStatus === 'connected' && weatherConnectionStatus === 'connected' ? 'text-emerald-450' : 'text-neonAmber'} />
          Data Streams
        </button>
      </div>

      {/* Floating Toolbar Controls */}
      <div className="absolute top-16 left-4 z-20 flex flex-col gap-1.5 bg-[#090f1d]/90 border border-slate-800 p-1 rounded shadow-sm">
        <button 
          onClick={() => handleZoom(true)}
          className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors cursor-pointer"
          title="Zoom In"
        >
          <ZoomIn size={13} />
        </button>
        <button 
          onClick={() => handleZoom(false)}
          className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors cursor-pointer"
          title="Zoom Out"
        >
          <ZoomOut size={13} />
        </button>
        <button 
          onClick={() => setAutoRotate(!autoRotate)}
          className={`p-1.5 rounded transition-all cursor-pointer ${autoRotate ? 'text-neonCyan bg-slate-800/60' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
          title="Toggle Auto-Rotate"
        >
          <RefreshCw size={13} />
        </button>
        <button 
          onClick={handleResetView}
          className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors cursor-pointer"
          title="Reset Camera"
        >
          <RotateCcw size={13} />
        </button>
        <button 
          onClick={handleFullscreen}
          className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors cursor-pointer border-t border-slate-800/80 mt-1 pt-1.5"
          title="Fullscreen Toggle"
        >
          <Maximize size={13} />
        </button>
      </div>

      {/* Floating Scientific Legend */}
      <div className="absolute bottom-16 right-4 z-20 bg-[#090f1d]/90 border border-slate-800 p-3 rounded flex flex-col gap-1.5 shadow-md text-[9px] font-mono max-w-[140px] backdrop-blur-md">
        <div className="font-orbitron font-semibold text-slate-400 border-b border-slate-850 pb-1 mb-1 uppercase tracking-tight">ORBITAL LEGEND</div>
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#0ea5e9]" />
          <span className="text-slate-350">ACTIVE SATELLITE</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          <span className="text-slate-350">ALERT: WARNING</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
          <span className="text-slate-350">ALERT: CRITICAL</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded bg-slate-600" />
          <span className="text-slate-350">DEBRIS POINT</span>
        </div>
      </div>

      {/* Loading Overlay */}
      {isLoadingTles && (
        <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm z-30 flex flex-col gap-2 items-center justify-center pointer-events-none">
          <Loader2 size={32} className="text-neonCyan animate-spin" />
          <div className="font-orbitron text-xs text-slate-300 tracking-wider uppercase">Loading Keplerian TLE Records...</div>
        </div>
      )}

      {/* Space Weather HUD Widget */}
      {spaceWeather && (
        <div className="absolute bottom-16 left-4 z-20 bg-[#090f1d]/90 border border-slate-800 p-3 rounded flex flex-col gap-1 shadow-md text-[10px] font-mono max-w-[185px] backdrop-blur-md">
          <div className="font-orbitron text-[10px] text-slate-400 border-b border-slate-850 pb-1 flex items-center gap-1.5 uppercase font-semibold">
            <Sun size={12} className={spaceWeather.status === 'storm' ? 'text-neonRed animate-pulse' : 'text-neonAmber'} />
            NOAA space weather
          </div>
          <div className="flex justify-between gap-4 mt-1">
            <span className="text-slate-500">Kp Index:</span>
            <span className={`font-bold ${
              spaceWeather.status === 'storm' ? 'text-neonRed' : spaceWeather.status === 'active' ? 'text-neonAmber' : 'text-neonCyan'
            }`}>
              {spaceWeather.kpRecent}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-500">Solar Wind:</span>
            <span className="text-slate-300">{spaceWeather.solarWindSpeed} km/s</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-500">Solar Flux:</span>
            <span className="text-slate-300">{spaceWeather.solarFlux} SFU</span>
          </div>
        </div>
      )}

      {/* Connection / Sources Settings Panel */}
      {showConnectionPanel && (
        <div className="absolute top-16 right-4 bottom-16 w-80 z-40 bg-[#0b0f1d]/95 border border-slate-800 rounded-lg p-4 shadow-lg backdrop-blur-md flex flex-col gap-4 overflow-y-auto select-text scrollbar-thin">
          <div className="flex justify-between items-center border-b border-slate-800/80 pb-2">
            <div>
              <h2 className="text-xs font-bold text-white font-orbitron uppercase">Telemetry Sources config</h2>
              <p className="text-[8px] font-mono text-slate-500">Configure client-side feed streams</p>
            </div>
            <button 
              onClick={() => setShowConnectionPanel(false)}
              className="text-slate-450 hover:text-white hover:bg-slate-800 p-1 rounded cursor-pointer transition-colors"
            >
              <X size={13} />
            </button>
          </div>

          {/* Form Section */}
          <div className="flex flex-col gap-3">
            <h3 className="text-[9px] text-slate-300 font-orbitron flex items-center gap-1.5 uppercase font-semibold">
              <Link size={11} className="text-neonCyan" />
              API Endpoints Config
            </h3>
            
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-[9px] font-mono">
                <span className="text-slate-400">TLE CATALOG TEMPLATE</span>
                <span className={`px-1.5 py-0.5 rounded text-[7px] font-bold uppercase ${
                  tleConnectionStatus === 'connected' ? 'bg-emerald-500/10 text-emerald-450 border border-emerald-500/20' :
                  tleConnectionStatus === 'fallback' ? 'bg-amber-500/10 text-amber-450 border border-amber-500/20 font-bold' :
                  tleConnectionStatus === 'error' ? 'bg-red-500/10 text-red-450 border border-red-500/20' :
                  'bg-blue-500/10 text-blue-450 border border-blue-500/20'
                }`}>
                  {tleConnectionStatus === 'connected' ? `Live (${tleLatency}ms)` :
                   tleConnectionStatus === 'fallback' ? 'CORS Fallback' :
                   tleConnectionStatus === 'error' ? 'Error' : 'Syncing'}
                </span>
              </div>
              <input 
                type="text"
                placeholder="Default: CelesTrak API"
                value={tempTleUrl}
                onChange={(e) => setTempTleUrl(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-[10px] font-mono text-neonCyan focus:border-neonCyan outline-none"
              />
              <span className="text-[8px] text-slate-500 leading-tight">
                Must include <code className="bg-slate-850 px-1 rounded text-slate-400">{'{group}'}</code> template variable.
              </span>
            </div>

            <div className="flex flex-col gap-1.5 mt-1">
              <div className="flex justify-between items-center text-[9px] font-mono">
                <span className="text-slate-400">SPACE WEATHER SOURCE</span>
                <span className={`px-1.5 py-0.5 rounded text-[7px] font-bold uppercase ${
                  weatherConnectionStatus === 'connected' ? 'bg-emerald-500/10 text-emerald-450 border border-emerald-500/20' :
                  weatherConnectionStatus === 'fallback' ? 'bg-amber-500/10 text-amber-450 border border-amber-500/20 font-bold' :
                  weatherConnectionStatus === 'error' ? 'bg-red-500/10 text-red-450 border border-red-500/20' :
                  'bg-blue-500/10 text-blue-450 border border-blue-500/20'
                }`}>
                  {weatherConnectionStatus === 'connected' ? `Live (${weatherLatency}ms)` :
                   weatherConnectionStatus === 'fallback' ? 'CORS Fallback' :
                   weatherConnectionStatus === 'error' ? 'Error' : 'Syncing'}
                </span>
              </div>
              <input 
                type="text"
                placeholder="Default: NOAA Planetary K-Index API"
                value={tempWeatherUrl}
                onChange={(e) => setTempWeatherUrl(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-[10px] font-mono text-neonCyan focus:border-neonCyan outline-none"
              />
              <span className="text-[8px] text-slate-500 leading-tight">
                NOAA SWPC planetary k-index JSON endpoint.
              </span>
            </div>

            <div className="flex gap-2 mt-2">
              <button
                onClick={() => {
                  setCustomUrls(tempTleUrl, tempWeatherUrl);
                }}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-neonCyan border border-slate-700 px-2 py-1 rounded text-[10px] font-orbitron transition-all cursor-pointer uppercase flex items-center justify-center gap-1 font-bold shadow-sm"
              >
                <RefreshCw size={10} />
                Save & Connect
              </button>
              <button
                onClick={() => {
                  setTempTleUrl('');
                  setTempWeatherUrl('');
                  setCustomUrls('', '');
                }}
                className="bg-transparent hover:bg-slate-850 text-slate-400 hover:text-white border border-slate-800 px-2 py-1 rounded text-[10px] font-orbitron transition-all cursor-pointer uppercase"
              >
                Reset Default
              </button>
            </div>
          </div>

          {/* Guide Section */}
          <div className="flex flex-col gap-2 mt-1 border-t border-slate-800 pt-3 select-text">
            <h3 className="text-[10px] text-white font-orbitron flex items-center gap-1.5 uppercase font-bold">
              <HelpCircle size={12} className="text-neonAmber" />
              Localhost Real-Time Setup
            </h3>
            
            <p className="text-[9px] text-slate-450 leading-relaxed">
              When running on <code className="bg-slate-850 px-1 rounded text-slate-350">localhost</code>, browsers block requests to external APIs due to <strong className="text-slate-300">CORS policies</strong>. To resolve this and access real-time data:
            </p>

            <div className="flex flex-col gap-2 text-[9px] text-slate-350">
              <div className="bg-slate-900/30 border border-slate-850 p-2 rounded flex flex-col gap-1">
                <span className="text-neonCyan font-bold block">Option 1: Vite Proxy Config (Best)</span>
                Add this to your <code className="text-neonAmber font-bold font-mono">vite.config.ts</code>:
                <pre className="bg-slate-950 p-1.5 rounded text-[7.5px] font-mono text-slate-450 mt-0.5 overflow-x-auto select-all max-h-[85px] leading-tight border border-slate-900">
{`server: {
  proxy: {
    '/celestrak': {
      target: 'https://celestrak.org',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\\/celestrak/, '/NORAD/elements/gp.php')
    },
    '/noaa-weather': {
      target: 'https://services.swpc.noaa.gov',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\\/noaa-weather/, '/products/noaa-planetary-k-index.json')
    }
  }
}`}
                </pre>
                Then, set TLE Source to:
                <code className="bg-slate-950 text-[7.5px] px-1 py-0.5 rounded text-neonCyan block break-all select-all font-mono">/celestrak?GROUP={'{group}'}&FORMAT=tle</code>
                And set Space Weather Source to:
                <code className="bg-slate-950 text-[7.5px] px-1 py-0.5 rounded text-neonCyan block break-all select-all font-mono">/noaa-weather</code>
              </div>

              <div className="bg-slate-900/30 border border-slate-850 p-2 rounded">
                <span className="text-neonCyan font-bold block mb-1">Option 2: CORS Extension (Easiest)</span>
                Install a browser extension like <span className="text-white font-semibold">"Allow CORS: Access-Control-Allow-Origin"</span> in Chrome/Edge. Toggle it <strong className="text-emerald-450">ON</strong>, and click "Save & Connect" above.
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 w-full h-full relative">
        <Canvas key={resetKey} camera={{ position: [0, 2.5, 7.5], fov: 42 }}>
          <ambientLight intensity={0.18} />
          <directionalLight position={[10, 5, 5]} intensity={2.6} color="#ffffff" />
          <pointLight position={[-10, -5, -5]} color="#0ea5e9" intensity={0.4} />
          
          <Stars radius={100} depth={50} count={2500} factor={3} saturation={0} fade speed={0.2} />
          
          <Earth />
          <DebrisCloud />
          
          {satellites.map((sat, index) => {
            const isAlertTarget = sat.status !== 'ok';
            const color = isAlertTarget 
              ? (sat.status === 'danger' ? '#ef4444' : '#f59e0b') 
              : (index % 3 === 0 ? '#0ea5e9' : index % 3 === 1 ? '#10b981' : '#8b5cf6');
            return (
              <RealOrbitPath 
                key={sat.id} 
                sat={sat} 
                color={color} 
              />
            );
          })}
          
          <OrbitControls 
            ref={controlsRef}
            enablePan={false} 
            enableZoom={true} 
            minDistance={2.8} 
            maxDistance={15} 
            autoRotate={autoRotate && !isLoadingTles} 
            autoRotateSpeed={0.15} 
          />
        </Canvas>
      </div>
    </div>
  );
};
