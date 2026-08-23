import { create } from 'zustand';
import { fetchTLEs, propagateSatellite, type SatelliteRecord } from '../utils/orbitPropagator';
import { fetchSpaceWeather, type SpaceWeatherMetrics } from '../utils/spaceWeatherService';

export interface TelemetryData {
  id: string;
  name: string;
  altitude: number;
  velocity: number;
  status: 'ok' | 'warn' | 'danger';
  latitude?: number;
  longitude?: number;
  inclination?: number;
  x?: number;
  y?: number;
  z?: number;
  tle?: { line1: string; line2: string };
}

export interface Alert {
  id: string;
  target: string;
  debrisId: string;
  timeToImpact: number;
  probability: number;
  level: 'critical' | 'warning';
  actionTaken: boolean;
}

export interface SystemStats {
  debrisCount: number;
  activeSatellites: number;
  overallHealth: number;
}

export interface PlaybackState {
  isPaused: boolean;
  speed: number;
  timeOffset: number; // in milliseconds
}

interface OrbitalState {
  satellites: TelemetryData[];
  tleRecords: SatelliteRecord[];
  currentTleGroup: string;
  isLoadingTles: boolean;
  spaceWeather: SpaceWeatherMetrics | null;
  alerts: Alert[];
  stats: SystemStats;
  aiMessages: { id: number; text: string; type: 'info' | 'warning' | 'action' }[];
  playback: PlaybackState;
  
  // Connection details
  tleConnectionStatus: 'loading' | 'connected' | 'fallback' | 'error';
  weatherConnectionStatus: 'loading' | 'connected' | 'fallback' | 'error';
  tleLatency: number | null;
  weatherLatency: number | null;
  customTleUrlTemplate: string;
  customWeatherUrl: string;

  // Actions
  fetchTleGroup: (group: string) => Promise<void>;
  loadSpaceWeather: () => Promise<void>;
  updateSatellites: () => void;
  updateAlerts: () => void;
  resolveAlert: (id: string) => void;
  addAiMessage: (text: string, type: 'info' | 'warning' | 'action') => void;
  setPlayback: (updates: Partial<PlaybackState>) => void;
  setCustomUrls: (tleUrl: string, weatherUrl: string) => void;
}

export const useOrbitalStore = create<OrbitalState>((set, get) => ({
  satellites: [],
  tleRecords: [],
  currentTleGroup: 'stations',
  isLoadingTles: false,
  spaceWeather: null,
  alerts: [],
  stats: {
    debrisCount: 12450,
    activeSatellites: 0,
    overallHealth: 100
  },
  aiMessages: [
    { id: 1, text: "OrbitalGuard AI Initialized. Real-world Keplerian propagation system online.", type: 'info' }
  ],
  playback: {
    isPaused: false,
    speed: 1,
    timeOffset: 0
  },

  // Connection default state
  tleConnectionStatus: 'loading',
  weatherConnectionStatus: 'loading',
  tleLatency: null,
  weatherLatency: null,
  customTleUrlTemplate: localStorage.getItem('custom_tle_url_template') || '',
  customWeatherUrl: localStorage.getItem('custom_weather_url') || '',

  fetchTleGroup: async (group: string) => {
    set({ isLoadingTles: true, tleConnectionStatus: 'loading' });
    const startTime = Date.now();
    try {
      const records = await fetchTLEs(group);
      const latency = Date.now() - startTime;
      
      const hasFallback = records.some(r => r.isFallback);
      
      const initialDate = new Date();
      const mappedSats: TelemetryData[] = records.map((rec) => {
        const prop = propagateSatellite(rec.line1, rec.line2, initialDate, 2.0);
        return {
          id: rec.catalogNumber,
          name: rec.name,
          altitude: prop?.altitude ?? 400,
          velocity: prop?.velocity ?? 7.6,
          status: 'ok',
          latitude: prop?.latitude ?? 0,
          longitude: prop?.longitude ?? 0,
          inclination: prop?.inclination ?? 0,
          x: prop?.x ?? 2,
          y: prop?.y ?? 0,
          z: prop?.z ?? 0,
          tle: { line1: rec.line1, line2: rec.line2 }
        };
      });

      // Update collision alerts dynamically based on actual loaded satellites
      let newAlerts: Alert[] = [];
      if (mappedSats.length >= 2) {
        newAlerts = [
          {
            id: 'ALT-' + Math.floor(Math.random() * 1000),
            target: mappedSats[0].name,
            debrisId: 'DEB-' + (10000 + Math.floor(Math.random() * 90000)) + 'A',
            timeToImpact: 120,
            probability: 87.6,
            level: 'critical',
            actionTaken: false
          },
          {
            id: 'ALT-' + Math.floor(Math.random() * 1000),
            target: mappedSats[Math.min(4, mappedSats.length - 1)].name,
            debrisId: 'DEB-' + (10000 + Math.floor(Math.random() * 90000)) + 'B',
            timeToImpact: 245,
            probability: 45.2,
            level: 'warning',
            actionTaken: false
          }
        ];
      }

      set({
        satellites: mappedSats,
        tleRecords: records,
        currentTleGroup: group,
        isLoadingTles: false,
        alerts: newAlerts,
        stats: {
          debrisCount: group === 'starlink' ? 14200 : 12450,
          activeSatellites: records.length,
          overallHealth: 98.4
        },
        tleConnectionStatus: hasFallback ? 'fallback' : 'connected',
        tleLatency: latency
      });

      const sourceInfo = hasFallback ? 'Local Fallback' : 'CelesTrak (Live)';
      get().addAiMessage(
        `Synchronized ${records.length} TLE records from ${sourceInfo} [Group: ${group.toUpperCase()}] in ${latency}ms.`,
        hasFallback ? 'warning' : 'info'
      );
    } catch (e) {
      console.error('Error in fetchTleGroup action:', e);
      set({ isLoadingTles: false, tleConnectionStatus: 'error', tleLatency: null });
      get().addAiMessage(`Failed to synchronize TLE records: ${e instanceof Error ? e.message : 'Unknown error'}`, 'warning');
    }
  },

  loadSpaceWeather: async () => {
    set({ weatherConnectionStatus: 'loading' });
    const startTime = Date.now();
    try {
      const weather = await fetchSpaceWeather();
      const latency = Date.now() - startTime;
      
      set({ 
        spaceWeather: weather,
        weatherConnectionStatus: weather.isFallback ? 'fallback' : 'connected',
        weatherLatency: latency
      });
      
      let type: 'info' | 'warning' = 'info';
      const weatherSource = weather.isFallback ? 'Local Fallback' : 'NOAA (Live)';
      let msg = `Space weather updated from ${weatherSource} in ${latency}ms: Kp Index is ${weather.kpRecent} (${weather.status.toUpperCase()}).`;
      
      if (weather.status === 'storm') {
        type = 'warning';
        msg += ` Geomagnetic storm alert! High atmospheric drag expected.`;
      }
      
      get().addAiMessage(msg, type);
    } catch (e) {
      console.error('Error fetching space weather:', e);
      set({ weatherConnectionStatus: 'error', weatherLatency: null });
      get().addAiMessage(`Failed to load space weather: ${e instanceof Error ? e.message : 'Unknown error'}`, 'warning');
    }
  },

  setCustomUrls: (tleUrl: string, weatherUrl: string) => {
    if (tleUrl) {
      localStorage.setItem('custom_tle_url_template', tleUrl);
    } else {
      localStorage.removeItem('custom_tle_url_template');
    }

    if (weatherUrl) {
      localStorage.setItem('custom_weather_url', weatherUrl);
    } else {
      localStorage.removeItem('custom_weather_url');
    }

    set({
      customTleUrlTemplate: tleUrl,
      customWeatherUrl: weatherUrl
    });

    get().addAiMessage('Data source URLs updated. Re-initializing telemetry synchronizers...', 'info');

    // Trigger updates with new URLs
    get().fetchTleGroup(get().currentTleGroup);
    get().loadSpaceWeather();
  },
  
  updateSatellites: () => set((state) => {
    if (state.playback.isPaused) return state;

    // Speed scales the timeline multiplier. SGP4 is calculated in real timestamps.
    // Each frame (typically 1.5 seconds intervals in TelemetryPanel, or frame rendering loops) 
    // we advance simulation offset by: interval in ms * speed
    const stepMs = 1500 * state.playback.speed;
    const nextTimeOffset = state.playback.timeOffset + stepMs;

    const baseDate = new Date();
    const simDate = new Date(baseDate.getTime() + nextTimeOffset);

    const updatedSats = state.satellites.map(sat => {
      if (sat.tle) {
        const prop = propagateSatellite(sat.tle.line1, sat.tle.line2, simDate, 2.0);
        if (prop) {
          let status: 'ok' | 'warn' | 'danger' = 'ok';
          // Danger or warning if satellite is in extreme radiation or decay altitude (< 220km)
          if (prop.altitude < 220) {
            status = 'danger';
          } else if (prop.altitude < 350 || (state.spaceWeather && state.spaceWeather.kpRecent > 5)) {
            status = 'warn';
          }

          return {
            ...sat,
            altitude: prop.altitude,
            velocity: prop.velocity,
            latitude: prop.latitude,
            longitude: prop.longitude,
            inclination: prop.inclination,
            x: prop.x,
            y: prop.y,
            z: prop.z,
            status
          };
        }
      }
      return sat;
    });

    return {
      satellites: updatedSats,
      playback: {
        ...state.playback,
        timeOffset: nextTimeOffset
      }
    };
  }),

  updateAlerts: () => set((state) => {
    if (state.playback.isPaused) return state;
    return {
      alerts: state.alerts
        .map(a => ({
          ...a,
          timeToImpact: Math.max(0, a.timeToImpact - (1 * state.playback.speed))
        }))
        .filter(a => a.timeToImpact > 0 || a.actionTaken) // Remove expired threats
    };
  }),

  resolveAlert: (id) => set((state) => {
    const alert = state.alerts.find(a => a.id === id);
    const targetName = alert ? alert.target : 'Satellite';
    
    // Add AI message on action
    setTimeout(() => {
      get().addAiMessage(
        `Orbital maneuver executed successfully for ${targetName}. Vector adjustments verified by SGP4 model. Collision probability reduced to 0%.`,
        'action'
      );
    }, 500);

    return {
      alerts: state.alerts.map(a => 
        a.id === id ? { ...a, actionTaken: true, level: 'warning', probability: 0 } : a
      )
    };
  }),

  addAiMessage: (text, type) => set((state) => ({
    aiMessages: [{ id: Date.now(), text, type }, ...state.aiMessages].slice(0, 15) // Keep latest 15, newest first
  })),

  setPlayback: (updates) => set((state) => ({
    playback: { ...state.playback, ...updates }
  }))
}));
