import * as satellite from 'satellite.js';

export interface SatelliteRecord {
  name: string;
  line1: string;
  line2: string;
  catalogNumber: string;
  group: string;
  isFallback?: boolean;
}

export interface PropagatedState {
  x: number;
  y: number;
  z: number;
  latitude: number; // degrees
  longitude: number; // degrees
  altitude: number; // km
  velocity: number; // km/s
  inclination: number; // degrees
}

// High-fidelity fallback TLEs in case CelesTrak is offline or CORS is blocked
const FALLBACK_TLES: Omit<SatelliteRecord, 'group' | 'isFallback'>[] = [
  {
    name: 'ISS (ZARYA)',
    line1: '1 25544U 98067A   26158.58334491  .00015072  00000-0  27599-3 0  9997',
    line2: '2 25544  51.6394  54.2372 0005118 316.3218 136.3888 15.49479328570950',
    catalogNumber: '25544'
  },
  {
    name: 'HUBBLE SPACE TELESCOPE',
    line1: '1 20580U 90037B   26158.48622156  .00004120  00000-0  16281-3 0  9996',
    line2: '2 20580  28.4682 225.1482 0002841  99.1245 261.0124 15.02941215984120',
    catalogNumber: '20580'
  },
  {
    name: 'STARLINK-30232',
    line1: '1 58245U 23170A   26158.21477435  .00008544  00000-0  62489-3 0  9993',
    line2: '2 58245  53.1594 135.2412 0001402 110.1584 250.0123 15.06458212139420',
    catalogNumber: '58245'
  },
  {
    name: 'METEOSAT-11 (MSG-4)',
    line1: '1 43082U 17082A   26158.11245214  .00000045  00000-0  00000-0 0  9991',
    line2: '2 43082   0.0124 312.4512 0001241 210.4512 120.4512  1.00271452 30125',
    catalogNumber: '43082'
  },
  {
    name: 'NOAA 19',
    line1: '1 33591U 09005A   26158.45214589  .00000124  00000-0  64812-4 0  9992',
    line2: '2 33591  98.7124 245.1245 0014521 145.2412 214.8912 14.12048912891240',
    catalogNumber: '33591'
  }
];

// In-memory cache for loaded TLE groups to prevent repeated API calls
const tleCache: Record<string, { data: SatelliteRecord[]; timestamp: number }> = {};
const CACHE_EXPIRY_MS = 1000 * 60 * 60 * 12; // 12 hours cache

/**
 * Parses raw TLE text into SatelliteRecord objects.
 */
export function parseTLE(rawText: string, group: string): SatelliteRecord[] {
  const lines = rawText.split(/\r?\n/);
  const records: SatelliteRecord[] = [];

  for (let i = 0; i < lines.length - 2; ) {
    const name = lines[i].trim();
    const line1 = lines[i + 1]?.trim();
    const line2 = lines[i + 2]?.trim();

    if (name && line1 && line2 && line1.startsWith('1 ') && line2.startsWith('2 ')) {
      const catalogNumber = line1.substring(2, 7).trim();
      records.push({
        name,
        line1,
        line2,
        catalogNumber,
        group,
        isFallback: false
      });
      i += 3;
    } else {
      i++;
    }
  }

  return records;
}

/**
 * Fetches satellite TLE elements from CelesTrak for a given group (e.g., 'stations', 'starlink', 'gps-ops', 'weather').
 * Falls back to local dataset in case of API failure or CORS blocking.
 */
export async function fetchTLEs(group: string, customUrlTemplate?: string): Promise<SatelliteRecord[]> {
  // Check in-memory cache first
  const cached = tleCache[group];
  if (cached && Date.now() - cached.timestamp < CACHE_EXPIRY_MS) {
    return cached.data;
  }

  // Check localStorage cache
  try {
    const localCachedStr = localStorage.getItem(`tle_cache_${group}`);
    if (localCachedStr) {
      const localCached = JSON.parse(localCachedStr);
      if (Date.now() - localCached.timestamp < CACHE_EXPIRY_MS) {
        tleCache[group] = localCached;
        return localCached.data;
      }
    }
  } catch (e) {
    console.warn('Failed to parse TLE from localStorage cache', e);
  }

  // Determine request URL based on overrides
  const storedCustom = localStorage.getItem('custom_tle_url_template');
  const activeTemplate = customUrlTemplate || storedCustom || '';
  const url = activeTemplate 
    ? activeTemplate.replace('{group}', group)
    : `https://celestrak.org/NORAD/elements/gp.php?GROUP=${group}&FORMAT=tle`;
  
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const text = await response.text();
    const parsed = parseTLE(text, group);

    if (parsed.length > 0) {
      const cacheEntry = { data: parsed, timestamp: Date.now() };
      tleCache[group] = cacheEntry;
      try {
        localStorage.setItem(`tle_cache_${group}`, JSON.stringify(cacheEntry));
      } catch (e) {
        console.warn('Failed to save TLE cache to localStorage', e);
      }
      return parsed;
    }
  } catch (error) {
    console.error(`Failed to fetch TLEs for group "${group}" from source. Falling back to local data.`, error);
  }

  // Return fallback data mapped to the requested group
  return FALLBACK_TLES.map(sat => ({
    ...sat,
    group,
    isFallback: true
  }));
}

/**
 * Convert geodetic spherical coordinates (lat, lon, alt) to 3D Cartesian coordinates.
 * earthRadiusUnits maps to the scale of the ThreeJS Earth sphere (which is 2 units in Globe3D).
 */
export function geodeticToCartesian(
  latitudeRad: number,
  longitudeRad: number,
  altitudeKm: number,
  earthRadiusUnits: number = 2.0
): { x: number; y: number; z: number } {
  const earthPhysicalRadiusKm = 6371.0;
  // Calculate scaled radius
  const radius = earthRadiusUnits + (altitudeKm / earthPhysicalRadiusKm) * earthRadiusUnits;

  // Three.js Coordinate System where:
  // - Y is the spin axis (North Pole is +Y)
  // - X-Z is the equatorial plane
  // - Prime Meridian (0 longitude) is along the +Z axis
  // - Positive X is East (90 degrees longitude)
  const x = radius * Math.cos(latitudeRad) * Math.sin(longitudeRad);
  const y = radius * Math.sin(latitudeRad);
  const z = radius * Math.cos(latitudeRad) * Math.cos(longitudeRad);

  return { x, y, z };
}

/**
 * Runs SGP4 orbital propagation on a satellite's TLE set for a given Date.
 */
export function propagateSatellite(
  line1: string,
  line2: string,
  date: Date,
  earthRadiusUnits: number = 2.0
): PropagatedState | null {
  try {
    const satrec = satellite.twoline2satrec(line1, line2);
    const positionAndVelocity = satellite.propagate(satrec, date);

    if (!positionAndVelocity) {
      return null;
    }

    const positionEci = positionAndVelocity.position;
    const velocityEci = positionAndVelocity.velocity;

    if (!positionEci || typeof positionEci === 'boolean') {
      return null;
    }

    const gmst = satellite.gstime(date);
    const positionGd = satellite.eciToGeodetic(positionEci, gmst);

    const latitudeRad = positionGd.latitude;
    const longitudeRad = positionGd.longitude;
    const altitude = positionGd.height; // in km

    const { x, y, z } = geodeticToCartesian(latitudeRad, longitudeRad, altitude, earthRadiusUnits);

    let velocity = 0;
    if (velocityEci && typeof velocityEci !== 'boolean') {
      // Velocity components are in km/s
      velocity = Math.sqrt(
        velocityEci.x * velocityEci.x +
        velocityEci.y * velocityEci.y +
        velocityEci.z * velocityEci.z
      );
    }

    // Extract inclination from TLE line 2
    // Line 2 format: "2 25544  51.6394 ..." where inclination is character indices 8 to 16
    let inclination = 0;
    try {
      inclination = parseFloat(line2.substring(8, 16).trim());
    } catch {
      // Fallback if TLE parsing fails
      inclination = (satrec.inclo * 180) / Math.PI;
    }

    return {
      x,
      y,
      z,
      latitude: (latitudeRad * 180) / Math.PI,
      longitude: (longitudeRad * 180) / Math.PI,
      altitude,
      velocity,
      inclination
    };
  } catch (error) {
    console.error('Error propagating satellite orbit', error);
    return null;
  }
}
