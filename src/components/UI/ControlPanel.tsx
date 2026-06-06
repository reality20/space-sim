"use client";

import { useState, useCallback, useMemo } from "react";
import { BODIES, getBody } from "@/lib/astro/bodies";
import { evaluatePressure } from "@/lib/physics/spacecraft";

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
}: {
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
}) {
  const [pressureAlerts, setPressureAlerts] = useState<{ part: string; risk: number }[]>([]);
  const [acceleration, setAcceleration] = useState<number>(0);

  const dateStr = useMemo(() => {
    return new Date(time * 1000).toISOString();
  }, [time]);

  const selectedInfo = useMemo(() => {
    if (!selectedBody) return null;
    const b = getBody(selectedBody);
    if (!b) return null;
    return {
      name: b.name,
      mass: b.mass.toExponential(2),
      radius: b.radius.toExponential(2),
      temperature: b.temperature ?? "N/A",
      luminosity: b.luminosity ? `${(b.luminosity / 3.828e26).toFixed(2)} L☉` : "N/A",
    };
  }, [selectedBody]);

  const focusSelected = useCallback(() => {
    if (selectedBody) {
      const b = getBody(selectedBody);
      if (b) {
        setCameraTarget({ x: 0, y: 0, z: 0 });
      }
    }
  }, [selectedBody, setCameraTarget]);

  const simulateThrust = useCallback(() => {
    setAcceleration((prev) => prev + 10);
  }, []);

  return (
    <div className="absolute top-4 left-4 z-10 max-w-sm bg-black/70 text-white p-3 rounded space-y-2 text-xs">
      <div className="font-bold text-sm border-b border-white/20 pb-1">Spacecraft Simulator</div>

      <div className="flex gap-2 flex-wrap">
        <button
          className={`px-2 py-1 rounded ${paused ? "bg-yellow-600" : "bg-green-600"}`}
          onClick={() => setPaused(!paused)}
        >
          {paused ? "Play" : "Pause"}
        </button>
        <button className="px-2 py-1 rounded bg-blue-600" onClick={() => setTime(0)}>
          Reset Time
        </button>
        <button className="px-2 py-1 rounded bg-purple-600" onClick={simulateThrust}>
          Thrust +10 m/s²
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1">
          <span>Speed: {speed.toFixed(1)}x</span>
          <input
            type="range"
            min="0"
            max="100"
            step="0.1"
            value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            className="w-full"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span>Time Scale: {timeScale.toExponential(1)} s/sim-s</span>
          <input
            type="range"
            min="0"
            max="7"
            step="0.1"
            value={Math.log10(timeScale)}
            onChange={(e) => setTimeScale(Math.pow(10, parseFloat(e.target.value)))}
            className="w-full"
          />
        </label>
      </div>

      <div className="flex gap-2">
        <label className="flex items-center gap-1">
          <input type="checkbox" checked={showOrbits} onChange={(e) => setShowOrbits(e.target.checked)} />
          Orbits
        </label>
        <label className="flex items-center gap-1">
          <input type="checkbox" checked={showLabels} onChange={(e) => setShowLabels(e.target.checked)} />
          Labels
        </label>
      </div>

      <div>
        <span className="font-semibold">Body:</span>{" "}
        <select
          value={selectedBody ?? ""}
          onChange={(e) => setSelectedBody(e.target.value || null)}
          className="bg-black border border-white/30 text-white px-1 rounded"
        >
          <option value="">-- select --</option>
          {BODIES.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
        <button className="ml-2 px-2 py-1 bg-indigo-600 rounded" onClick={focusSelected}>Focus</button>
      </div>

      {selectedInfo && (
        <div className="bg-white/10 p-2 rounded space-y-1">
          <div className="font-semibold">{selectedInfo.name}</div>
          <div>Mass: {selectedInfo.mass} kg</div>
          <div>Radius: {selectedInfo.radius} m</div>
          <div>Temperature: {selectedInfo.temperature} K</div>
          <div>Luminosity: {selectedInfo.luminosity}</div>
        </div>
      )}

      <div className="space-y-1">
        <div className="font-semibold">Time (UTC): {dateStr}</div>
        <div>ΔAcceleration: {acceleration.toFixed(2)} m/s²</div>
      </div>
    </div>
  );
}

export function PhysicsDiagnostics({
  spacecraft,
  onRunDiagnostics,
}: {
  spacecraft: any;
  onRunDiagnostics: () => void;
}) {
  const alerts = evaluatePressure(spacecraft?.parts ?? [], spacecraft?.environment?.externalPressure ?? 0);
  return (
    <div className="absolute bottom-4 left-4 z-10 max-w-sm bg-black/70 text-white p-3 rounded text-xs space-y-2">
      <div className="font-bold text-sm border-b border-white/20 pb-1">Physics Diagnostics</div>
      <div>Fuel remaining: {spacecraft ? `${((spacecraft.fuelMass ?? 0) / 1000).toFixed(2)} t` : "N/A"}</div>
      <div>Dry mass: {spacecraft ? `${((spacecraft.dryMass ?? 0) / 1000).toFixed(2)} t` : "N/A"}</div>
      <div>Inertial mass: {spacecraft ? `${((spacecraft.totalMass ?? 0) / 1000).toFixed(2)} t` : "N/A"}</div>
      <div>Δv remaining: {spacecraft ? `${((spacecraft.maxDeltaV ?? 0) / 1000).toFixed(2)} km/s` : "N/A"}</div>
      <div>Ext. temp: {spacecraft?.environment?.externalTemperature?.toFixed(1) ?? "N/A"} K</div>
      <div>Ext. pressure: {spacecraft?.environment?.externalPressure?.toExponential(2) ?? "N/A"} Pa</div>
      <div>Gravity: {spacecraft?.environment?.localGravity?.length().toFixed(4) ?? "N/A"} m/s²</div>
      <div>Radiation dose rate: {spacecraft?.radiation?.doseRate?.toFixed(4) ?? "N/A"} Sv/hr</div>

      <button className="px-2 py-1 bg-teal-600 rounded" onClick={onRunDiagnostics}>
        Scan Hazards
      </button>

      {alerts.length > 0 ? (
        <div className="bg-red-900/50 p-2 rounded text-red-200">
          <div className="font-semibold">Pressure Alerts</div>
          <ul className="list-disc list-inside">
            {alerts.map((a, i) => (
              <li key={i}>{a.part}: risk {(a.risk * 100).toFixed(0)}%</li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="text-green-300">No critical pressure alerts.</div>
      )}
    </div>
  );
}
