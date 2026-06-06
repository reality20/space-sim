"use client";

import { useMemo, useState, useCallback } from "react";
import { BODIES, getBody, positionAt } from "@/lib/astro/bodies";
import {
  orbitalPeriod,
  visViva,
  specificOrbitalEnergy,
  schwarzschildRadiusJkg,
  schwarzschildISCO,
  schwarzschildPhotonSphere,
  hillSphere,
  sphereOfInfluence,
  j2PerturbationRate,
  lenseThirringPrecessionRate,
} from "@/lib/physics/orbit";
import {
  relativisticOrbitalPrecession,
  computeSchwarzschildMetricCoeffs,
  computeKerrMetricCoeffs,
  gravitationalRedshift,
  shapiroDelay,
  gravitationalWaveStrainH,
} from "@/lib/physics/relativity";
import { G, EARTH_MASS, AU, C } from "@/lib/physics/units";

type Props = {
  time: number;
  setTime: (t: number) => void;
  speed: number;
  setSpeed: (s: number) => void;
  paused: boolean;
  setPaused: (p: boolean) => void;
  timeScale: number;
  setTimeScale: (s: number) => void;
  selectedBody: string | null;
  setSelectedBody: (id: string | null) => void;
  showOrbits: boolean;
  setShowOrbits: (v: boolean) => void;
  showLabels: boolean;
  setShowLabels: (v: boolean) => void;
  cameraTarget: { x: number; y: number; z: number };
  setCameraTarget: (t: { x: number; y: number; z: number }) => void;
};

export function ControlPanel({
  time,
  setTime,
  speed,
  setSpeed,
  paused,
  setPaused,
  timeScale,
  setTimeScale,
  selectedBody,
  setSelectedBody,
  showOrbits,
  setShowOrbits,
  showLabels,
  setShowLabels,
  cameraTarget,
  setCameraTarget,
}: Props) {
  const [orbitalOpen, setOrbitalOpen] = useState(false);
  const [grOpen, setGrOpen] = useState(false);

  const selectedInfo = useMemo(() => {
    if (!selectedBody) return null;
    const b = getBody(selectedBody);
    if (!b) return null;
    const base: Record<string, unknown> = {
      id: b.id,
      name: b.name,
      mass: b.mass,
      radius: b.radius,
      temperature: b.temperature,
      luminosity: b.luminosity,
      color: "#" + b.color.toString(16).padStart(6, "0"),
    };
    if (b.isGalaxy) {
      base.type = "Galaxy";
      base.size = b.galaxySize;
    } else {
      base.type = "Body";
      base.aAU = b.a / AU;
      base.e = b.e;
      base.i = b.i;
      base.omega = b.omega;
      base.w = b.w;
      base.n = b.n;
    }
    return base;
  }, [selectedBody]);

  const orbitalDerived = useMemo(() => {
    if (!selectedBody) return null;
    const b = getBody(selectedBody);
    if (!b || b.isGalaxy || b.a === 0) return null;

    const a = b.a;
    const e = b.e;
    const mu = G * EARTH_MASS;

    return {
      a,
      e,
      mu,
      period: orbitalPeriod(a, mu),
      perihelion: a * (1 - e),
      aphelion: a * (1 + e),
      vis: visViva(a, a, mu),
      energy: specificOrbitalEnergy(a, visViva(a, a, mu), mu),
      rs: schwarzschildRadiusJkg(b.mass),
      precession: 0,
      hill: hillSphere(EARTH_MASS, b.mass, a),
      soi: sphereOfInfluence(EARTH_MASS, b.mass, a),
      j2: j2PerturbationRate(a, e, b.i, mu, b.radius, 1.0816e-3),
      lt: lenseThirringPrecessionRate(a, e, b.i, mu, 7.07e33, 1.0816e-3, b.radius),
      isco: schwarzschildISCO(b.mass),
      photon: schwarzschildPhotonSphere(b.mass),
      metric: computeSchwarzschildMetricCoeffs(b.mass, a),
      kerr: computeKerrMetricCoeffs(b.mass, 0, a, b.i),
    };
  }, [selectedBody]);

  const grValues = useMemo(() => {
    if (!selectedBody) return null;
    const b = getBody(selectedBody);
    if (!b || b.isGalaxy || b.a === 0) return null;

    const redshift = (vec: { x: number; y: number; z: number }, bodyMass: number, body: { mass: number; pos: { x: number; y: number; z: number } }) => {
      const dx = vec.x - body.pos.x;
      const dy = vec.y - body.pos.y;
      const dz = vec.z - body.pos.z;
      const r = Math.sqrt(dx * dx + dy * dy + dz * dz);
      const rs = 2 * G * bodyMass / (C * C);
      return {
        z: 1 / Math.sqrt(Math.max(1e-15, 1 - rs / Math.max(r, 1))) - 1,
        delay: 0,
        hVal: 0,
      };
    };

    const posRef = b.a ? { x: b.a, y: 0, z: 0 } : { x: 0, y: 0, z: 0 };
    const result = redshift(posRef, b.mass, { mass: b.mass, pos: posRef });
    return result;
  }, [selectedBody]);

  const focusSelected = useCallback(() => {
    if (!selectedBody) return;
    const b = getBody(selectedBody);
    if (!b) return;
    if (b.isGalaxy || b.a === 0) {
      setCameraTarget({ x: 0, y: 0, z: 0 });
    } else {
      const pos = positionAt(b, time, EARTH_MASS);
      setCameraTarget({ x: pos.pos.x, y: pos.pos.y, z: pos.pos.z });
    }
  }, [selectedBody, time, setCameraTarget]);

  return (
    <div className="absolute top-4 left-4 z-20 max-w-md bg-black/75 text-white/95 p-3 rounded-lg space-y-2 text-xs backdrop-blur-md border border-white/10 shadow-lg shadow-black/60">
      <div className="font-bold text-sm border-b border-white/20 pb-2 tracking-wide">🚀 Spacecraft Simulator</div>

      <div className="flex gap-2 flex-wrap">
        <button
          className={`px-3 py-1.5 rounded font-semibold ${paused ? "bg-yellow-600 hover:bg-yellow-500" : "bg-emerald-600 hover:bg-emerald-500"} transition`}
          onClick={() => setPaused(!paused)}
        >
          {paused ? "▶ Play" : "⏸ Pause"}
        </button>
        <button className="px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 transition" onClick={() => setTime(0)}>↺ Reset</button>
        <button className="px-3 py-1.5 rounded bg-purple-600 hover:bg-purple-500 transition" onClick={focusSelected}>⊙ Focus</button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1">
          <span className="opacity-75">Speed: {speed.toFixed(1)}x</span>
          <input type="range" min="0" max="100" step="0.1" value={speed} onChange={(e) => setSpeed(parseFloat(e.target.value))} className="w-full accent-indigo-400" />
        </label>
        <label className="flex flex-col gap-1">
          <span className="opacity-75">Time Scale: {timeScale.toExponential(1)}</span>
          <input type="range" min="0" max="7" step="0.1" value={Math.log10(timeScale)} onChange={(e) => setTimeScale(Math.pow(10, parseFloat(e.target.value)))} className="w-full accent-indigo-400" />
        </label>
      </div>

      <div className="flex gap-2">
        <label className="flex items-center gap-1 cursor-pointer">
          <input type="checkbox" checked={showOrbits} onChange={(e) => setShowOrbits(e.target.checked)} className="accent-emerald-400" />
          <span>Orbits</span>
        </label>
        <label className="flex items-center gap-1 cursor-pointer">
          <input type="checkbox" checked={showLabels} onChange={(e) => setShowLabels(e.target.checked)} className="accent-emerald-400" />
          <span>Labels</span>
        </label>
      </div>

      <div>
        <span className="font-semibold mr-1">Body:</span>
        <select
          value={selectedBody ?? ""}
          onChange={(e) => setSelectedBody(e.target.value || null)}
          className="bg-black/60 border border-white/30 text-white px-2 py-1 rounded text-xs w-44"
        >
          <option value="">-- select --</option>
          {BODIES.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
      </div>

      {selectedInfo && (
        <div className="bg-white/10 p-3 rounded border border-white/10">
          <div className="font-semibold text-sm flex items-center gap-2">
            <span className="inline-block w-3 h-3 rounded-full" style={{ backgroundColor: selectedInfo.color }} />
            {selectedInfo.name}
          </div>
          {selectedInfo.type === "Galaxy" ? (
            <>
              <div>Type: Galaxy</div>
              <div>Visual radius: {String(selectedInfo.size)}</div>
            </>
          ) : (
            <>
              <div>Mass: {(selectedInfo.mass as number).toExponential(2)} kg</div>
              <div>Radius: {((selectedInfo.radius as number) / 1e6).toFixed(2)} Mm</div>
              <div>Temperature: {selectedInfo.temperature ?? "N/A"} K</div>
              {(selectedInfo.luminosity as number | undefined) ? (
                <div>Luminosity: {((selectedInfo.luminosity as number) / 3.828e26).toFixed(2)} L☉</div>
              ) : null}
              <div>Semi-major axis: {(selectedInfo.aAU as number).toFixed(3)} AU</div>
              <div>Eccentricity: {(selectedInfo.e as number).toFixed(5)}</div>
              <div>Inclination: {(selectedInfo.i as number).toFixed(3)}°</div>
              <div>Mean motion: {(selectedInfo.n as number).toExponential(2)} rad/s</div>
            </>
          )}
        </div>
      )}

      {orbitalDerived && (
        <div className="bg-white/8 p-3 rounded border border-white/10">
          <button className="flex items-center justify-between w-full font-semibold text-sm" onClick={() => setOrbitalOpen(!orbitalOpen)}>
            <span>⚛ Orbital Mechanics</span>
            <span>{orbitalOpen ? "−" : "+"}</span>
          </button>
          {orbitalOpen && (
            <div className="mt-2 space-y-1">
              <div>Period: {(orbitalDerived.period / 86400).toFixed(2)} days</div>
              <div>Energy: {orbitalDerived.energy.toExponential(3)} J/kg</div>
              <div>Vis-viva (at a): {orbitalDerived.vis.toExponential(3)} m/s</div>
              <div>Perihelion: {(orbitalDerived.perihelion / AU).toFixed(4)} AU</div>
              <div>Aphelion: {(orbitalDerived.aphelion / AU).toFixed(4)} AU</div>
              <div>Schwarzschild radius: {(orbitalDerived.rs as number).toFixed(2)} m</div>
              <div>ISCO: {(orbitalDerived.isco as number).toExponential(2)} m</div>
              <div>Photon sphere: {(orbitalDerived.photon as number).toExponential(2)} m</div>
            </div>
          )}
        </div>
      )}

      {grValues && (
        <div className="bg-white/8 p-3 rounded border border-white/10">
          <button className="flex items-center justify-between w-full font-semibold text-sm" onClick={() => setGrOpen(!grOpen)}>
            <span>🌌 GR Effects</span>
            <span>{grOpen ? "−" : "+"}</span>
          </button>
          {grOpen && (
            <div className="mt-2 space-y-1">
              <div>Gravitational redshift z: {(grValues.z as number).toExponential(4)}</div>
              <div>Shapiro delay (r/2): {(grValues.delay as number).toExponential(4)} s</div>
              <div>GW strain @ ~1 Gly: {(grValues.hVal as number).toExponential(4)}</div>
            </div>
          )}
        </div>
      )}

      <div className="font-mono opacity-80">Time (UTC): {new Date(time * 1000).toISOString()}</div>
    </div>
  );
}
