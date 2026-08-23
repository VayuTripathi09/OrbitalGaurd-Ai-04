# 🛰️ OrbitalGuard AI

![OrbitalGuard Banner](public/assets/banner.png)

> **Cinematic Space Situational Awareness, Real-time Orbital Tracking & AI-Driven Collision Avoidance Engine**

---

## 🌌 Project Overview
**OrbitalGuard AI** is a state-of-the-art, high-fidelity 3D orbital simulation and space situational awareness (SSA) intelligence engine. The application visualizes and tracks satellites and space debris in real-time using standard Keplerian elements and SGP4 orbital propagation models. By combining interactive 3D rendering with live environmental telemetry (such as NOAA space weather data and CelesTrak orbital streams), OrbitalGuard AI offers flight dynamics and debris monitoring dashboards designed for mission planning and threat mitigations.

---

## ⚠️ Problem Statement
Space debris is one of the most critical challenges facing the future of spaceflight and orbital operations. With over **100 million pieces of anthropogenic debris** orbiting Earth, the risk of catastrophic hypervelocity collisions (the Kessler Syndrome) is growing exponentially. 

Operators need tools that can:
1. **Track and visualize** active satellites and debris clouds in high-fidelity 3D.
2. **Predict conjunction events** and potential collision vectors in advance.
3. **Maneuver proactively** by calculating optimal thruster-burn/evasion vectors using real-time orbital mathematics.
4. **Monitor space weather** (geomagnetic storms, solar radiation) which increases upper-atmosphere density, causing drag and unpredictable orbital decay.

OrbitalGuard AI addresses these needs through an integrated, client-side visual intelligence dashboard.

---

## 🚀 Key Features

*   **Interactive 3D Globe Visualizer**: High-performance rendering of the Earth with day/night cycles, atmospheric glow, starfields, and real-time orbit overlays using Three.js and `@react-three/fiber`.
*   **Keplerian SGP4 Propagation**: Live mathematical propagation of satellite locations based on real, live-fetched Two-Line Element (TLE) datasets.
*   **Real-time Data Streams Config**: Dynamic integration with CelesTrak for live satellite catalogs (e.g. Space Stations, GPS, Starlink, Weather Satellites) and NOAA Space Weather Prediction Center (SWPC) for Kp index tracking.
*   **Collision Risk Assessment**: Continuous monitoring of orbital paths, triggering visual alerts for close conjunctions with detailed time-to-closest-approach (TCA) and miss-distance statistics.
*   **Physics Decay Sandbox**: Interactive simulation controls to apply environmental perturbations like atmospheric drag, solar radiation pressure, Earth's oblate J2 gravity anomaly, and lunar/solar gravity wells.
*   **AI Copilot Intelligence**: A holographic AI operator that digests live telemetry, alerts operators to impending conjunctions, and verifies evasive maneuver vectors.
*   **Interactive Timeline & Telemetry Scrubber**: Play, pause, rewind, or speed up simulation runs while plotting live altitude charts and sensor logs.

---

## 🤖 AI/ML & Decision Intelligence
The integrated **AI Copilot** acts as a decision support system for orbital operations:
1.  **Threat Prioritization**: Filters and prioritizes conjunction events based on risk indexes, calculating collision probability from relative velocities and position vectors.
2.  **Maneuver Verification**: When an operator clicks "Simulate Maneuver", the AI engine calculates the delta-V required to clear the debris cloud and models the post-burn orbit using SGP4, reducing collision probability to 0%.
3.  **Space Weather Synthesis**: Evaluates NOAA Kp-index telemetry. When Kp index levels indicate geomagnetic storms, the AI automatically alerts the operator to expect increased atmospheric density, thermospheric heating, and heightened drag.

---

## 🛠️ Technology Stack
*   **Core Architecture**: React 19 SPA (Single Page Application) + TypeScript
*   **3D Engine & Graphics**: Three.js, React Three Fiber (`@react-three/fiber`), React Three Drei (`@react-three/drei`)
*   **Mathematical Physics**: `satellite.js` (JavaScript implementation of SGP4/SDP4 propagation models)
*   **Data Visualization**: Recharts (for live altitude/telemetry logging and risk charts)
*   **State Management**: Zustand (for centralized, performant telemetry and control state)
*   **Styling**: CSS Variables + Tailwind CSS (v4)
*   **Animations**: Framer Motion
*   **Build Tool**: Vite (v8)

---

## 📐 Project Architecture
OrbitalGuard AI is structured as a client-side serverless intelligence application, minimizing latency by performing mathematical calculations directly in the user's browser.

```mermaid
graph TD
    A[CelesTrak API / Live TLEs] -->|HTTP Fetch / CORS Proxy| C[Zustand Store / State Management]
    B[NOAA SWPC Space Weather API] -->|HTTP Fetch| C
    C -->|Keplerian Elements / TLE Line 1 & 2| D[SGP4 Propagator - satellite.js]
    D -->|Real-time 3D Coordinates x, y, z| E[Globe3D - React Three Fiber]
    D -->|Geodetic coordinates lat, lon, alt, vel| F[Telemetry & Stats Panels]
    C -->|Alert Data & Statuses| G[AI Copilot & Collision Panel]
    H[Physics Sandbox Sliders] -->|Apply Drag / SRP / J2 / Multi-Body| D
    I[Timeline Playback Controls] -->|Time Multipliers| D
```

---

## 💻 Installation & Setup

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (v18 or higher recommended) and npm installed.

### Steps
1.  **Clone the Repository**:
    ```bash
    git clone https://github.com/VayuTripathi09/OrbitalGaurd-Ai-04.git
    cd "OrbitalGuard AI"
    ```

2.  **Install Dependencies**:
    ```bash
    npm install
    ```

3.  **Run Development Server**:
    ```bash
    npm run dev
    ```
    This will start the local Vite development server, usually on `http://localhost:5173`.

4.  **Build for Production**:
    ```bash
    npm run build
    ```
    This will compile the typescript files and output a optimized production bundle into the `dist` folder.

5.  **Preview Production Build**:
    ```bash
    npm run preview
    ```

---

## ⚙️ Environment Variables & CORS Configuration
OrbitalGuard AI fetches live data directly from federal agencies (CelesTrak & NOAA). Because browser security policies (CORS) restrict client-side cross-origin requests, the application includes a flexible configuration panel under **Data Streams** to resolve blocks without requiring a backend:

1.  **CORS Browser Extension (Recommended for Local Dev)**:
    Install a browser extension like "Allow CORS: Access-Control-Allow-Origin" in Chrome/Edge, toggle it ON, and the live feeds will connect immediately.
2.  **Custom API Proxy / Template**:
    If you deploy to production, you can route requests through a reverse proxy. Set the template URLs under the "Data Streams" HUD setting:
    *   **TLE Catalog Template**: `/celestrak?GROUP={group}&FORMAT=tle` (proxied to `https://celestrak.org/NORAD/elements/gp.php`)
    *   **Space Weather Source**: `/noaa-weather` (proxied to `https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json`)

If the external APIs are unreachable or blocked, the system automatically falls back to an offline, high-fidelity satellite telemetry cache containing actual TLE elements for the ISS, Hubble Telescope, Starlink, Meteosat, and NOAA 19.

---

## 🛰️ Debris Tracking & Collision-Risk Predictor Workflow

### 1. Detection and Feed Synchronization
- The system requests the selected TLE catalog from CelesTrak (or local cache).
- Each TLE line is parsed into a catalog number, orbital inclination, right ascension of ascending node (RAAN), eccentricity, argument of perigee, mean anomaly, and mean motion.

### 2. Live Orbit Propagation
- Based on the clock timestamp (adjusted by the timeline multiplier), the SGP4 engine runs on every loaded satellite to output its instantaneous Earth-Centered Inertial (ECI) position.
- These coordinates are mapped to 3D Cartesian coordinates scaled to fit the 3D WebGL viewport, while also calculating altitude, orbital speed, and geodetic latitude/longitude.

### 3. Collision Conjunction Calculation
- The system performs threat assessment scans comparing the active satellite paths with a simulated debris field of 2,500+ tracked objects.
- Close proximity vectors are flagged. If two objects enter the threat sphere (< 50 km boundary in relative orbit), a conjunction alert is registered.
- The `level` is marked `critical` if the closest approach occurs within 150 seconds and probability exceeds 80%.

### 4. Mitigation and Evasive Action
- The operator is notified via visual HUD telemetry and an audio-visual warning list.
- Selecting **"Simulate Maneuver"** executes a mock delta-V burn. The SGP4 model updates with the adjusted parameters, altering the satellite's inclination and semi-major axis, which clears the threat vector and resolves the alert.

---

## 🔮 Future Improvements
*   **GPU-Accelerated Propagation**: Migrate SGP4 math from CPU thread to GPU shaders or WebAssembly to support rendering 50,000+ objects simultaneously at 60fps.
*   **Predictive ML Conjunction Models**: Implement TensorFlow.js models trained on historical conjunction data to predict orbital paths based on solar flare events.
*   **TLE Import/Export CLI**: Support custom TLE file uploads directly from space agencies or text files.
*   **3D Orbit Trail Extrapolations**: High-fidelity orbital path projections that project 24 hours into the future visually on screen.

---

<p align="center">
  Developed with ❤️ for space situational awareness and the safety of orbital spaceflight.
</p>
